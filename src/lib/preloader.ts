export interface PreloadOptions {
  imageUrls: readonly string[];
  fontsReady?: Promise<unknown>;
  timeoutMs?: number;
  loadImage?: (url: string) => Promise<void>;
  onProgress?: (percent: number) => void;
}

export interface PreloadResult {
  loaded: number;
  failed: number;
  timedOut: boolean;
}

interface PreloadState {
  loaded: number;
  failed: number;
  completed: number;
  settled: boolean;
  lastPercent: number;
}

const DEFAULT_TIMEOUT_MS = 5000;

function defaultLoadImage(url: string): Promise<void> {
  if (typeof Image === 'undefined') {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const img = new Image();

    const cleanup = () => {
      img.onload = null;
      img.onerror = null;
    };

    img.onload = () => {
      cleanup();
      resolve();
    };

    img.onerror = () => {
      cleanup();
      reject(new Error(`Failed to preload image: ${url}`));
    };

    img.src = url;
  });
}

function getDefaultFontsReady(): Promise<unknown> {
  if (typeof document !== 'undefined' && 'fonts' in document && document.fonts?.ready) {
    return document.fonts.ready;
  }
  return Promise.resolve();
}

async function loadImageOutcome(
  url: string,
  loadImage: (url: string) => Promise<void>,
): Promise<boolean> {
  try {
    await loadImage(url);
    return true;
  } catch {
    return false;
  }
}

async function settleFonts(fontsReady: Promise<unknown>): Promise<void> {
  try {
    await fontsReady;
  } catch {
    // Font readiness failures must never block entry.
  }
}

function emitProgress(
  state: PreloadState,
  onProgress: ((percent: number) => void) | undefined,
  rawPercent: number,
): void {
  if (state.settled) {
    return;
  }
  const clamped = Math.max(0, Math.min(100, Math.round(rawPercent)));
  if (clamped > state.lastPercent) {
    state.lastPercent = clamped;
    onProgress?.(clamped);
  }
}

function recordUnit(
  state: PreloadState,
  totalUnits: number,
  onProgress: ((percent: number) => void) | undefined,
  imageSuccess?: boolean,
): void {
  if (state.settled) {
    return;
  }
  if (imageSuccess === true) {
    state.loaded += 1;
  } else if (imageSuccess === false) {
    state.failed += 1;
  }
  state.completed += 1;
  emitProgress(state, onProgress, (state.completed / totalUnits) * 100);
}

/**
 * Preloads architectural photography and web fonts concurrently with a safety
 * timeout cap so slow or failed network requests never block entry.
 */
export async function preloadAssets(options: PreloadOptions): Promise<PreloadResult> {
  const {
    imageUrls,
    fontsReady = getDefaultFontsReady(),
    timeoutMs = DEFAULT_TIMEOUT_MS,
    loadImage = defaultLoadImage,
    onProgress,
  } = options;

  const totalUnits = imageUrls.length + 1;
  const state: PreloadState = {
    loaded: 0,
    failed: 0,
    completed: 0,
    settled: false,
    lastPercent: -1,
  };

  emitProgress(state, onProgress, 0);

  const tasks = [
    ...imageUrls.map(async (url) => {
      const ok = await loadImageOutcome(url, loadImage);
      recordUnit(state, totalUnits, onProgress, ok);
    }),
    settleFonts(fontsReady).then(() => {
      recordUnit(state, totalUnits, onProgress);
    }),
  ];

  let timerId: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<boolean>((resolve) => {
    timerId = setTimeout(() => resolve(true), Math.max(0, timeoutMs));
  });

  const timedOut = await Promise.race([
    Promise.all(tasks).then(() => false),
    timeoutPromise,
  ]);

  clearTimeout(timerId);
  emitProgress(state, onProgress, 100);
  state.settled = true;

  return {
    loaded: state.loaded,
    failed: state.failed,
    timedOut,
  };
}
