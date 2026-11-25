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

/**
 * Preloads architectural photography and web fonts concurrently with a safety
 * timeout cap so slow or failed network requests never block entry.
 */
export function preloadAssets(options: PreloadOptions): Promise<PreloadResult> {
  const {
    imageUrls,
    fontsReady = getDefaultFontsReady(),
    timeoutMs = DEFAULT_TIMEOUT_MS,
    loadImage = defaultLoadImage,
    onProgress,
  } = options;

  const totalUnits = imageUrls.length + 1;
  let loaded = 0;
  let failed = 0;
  let completed = 0;
  let settled = false;
  let lastPercent = -1;

  const emitProgress = (rawPercent: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(rawPercent)));
    if (clamped > lastPercent) {
      lastPercent = clamped;
      onProgress?.(clamped);
    }
  };

  emitProgress(0);

  return new Promise((resolve) => {
    let timerId: ReturnType<typeof setTimeout> | undefined;

    const finalize = (timedOut: boolean) => {
      if (settled) {
        return;
      }
      settled = true;
      if (timerId !== undefined) {
        clearTimeout(timerId);
      }
      emitProgress(100);
      resolve({ loaded, failed, timedOut });
    };

    timerId = setTimeout(() => {
      finalize(true);
    }, Math.max(0, timeoutMs));

    const markUnitComplete = () => {
      if (settled) {
        return;
      }
      completed += 1;
      emitProgress((completed / totalUnits) * 100);
    };

    const imageTasks = imageUrls.map((url) =>
      Promise.resolve()
        .then(() => loadImage(url))
        .then(
          () => {
            if (!settled) {
              loaded += 1;
            }
          },
          () => {
            if (!settled) {
              failed += 1;
            }
          },
        )
        .finally(markUnitComplete),
    );

    const fontTask = Promise.resolve(fontsReady)
      .catch(() => undefined)
      .finally(markUnitComplete);

    void Promise.all([...imageTasks, fontTask]).then(() => {
      finalize(false);
    });
  });
}
