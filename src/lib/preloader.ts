import type { ResponsiveImage } from '../content/chapters';

export interface PreloadOptions {
  images: readonly ResponsiveImage[];
  fontsReady?: Promise<unknown>;
  timeoutMs?: number;
  loadImage?: (image: ResponsiveImage) => Promise<void>;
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

function defaultLoadImage(image: ResponsiveImage): Promise<void> {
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
      reject(new Error(`Failed to preload image: ${image.src}`));
    };

    img.sizes = image.sizes;
    img.srcset = image.srcSet;
    img.src = image.src;
  });
}

function getDefaultFontsReady(): Promise<unknown> {
  if (typeof document !== 'undefined' && 'fonts' in document && document.fonts?.ready) {
    return document.fonts.ready;
  }
  return Promise.resolve();
}

async function loadImageOutcome(
  image: ResponsiveImage,
  loadImage: (image: ResponsiveImage) => Promise<void>,
): Promise<boolean> {
  try {
    await loadImage(image);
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
    images,
    fontsReady = getDefaultFontsReady(),
    timeoutMs = DEFAULT_TIMEOUT_MS,
    loadImage = defaultLoadImage,
    onProgress,
  } = options;

  const totalUnits = images.length + 1;
  const state: PreloadState = {
    loaded: 0,
    failed: 0,
    completed: 0,
    settled: false,
    lastPercent: -1,
  };

  emitProgress(state, onProgress, 0);

  const tasks = [
    ...images.map(async (image) => {
      const ok = await loadImageOutcome(image, loadImage);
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

  const timedOut = await Promise.race([Promise.all(tasks).then(() => false), timeoutPromise]);

  clearTimeout(timerId);
  emitProgress(state, onProgress, 100);
  state.settled = true;

  return {
    loaded: state.loaded,
    failed: state.failed,
    timedOut,
  };
}
