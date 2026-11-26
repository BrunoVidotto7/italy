export interface CanvasMetrics {
  width: number;
  height: number;
  dpr: number;
}

const MAX_DEVICE_PIXEL_RATIO = 3;

function clampDpr(rawDpr: number): number {
  if (!Number.isFinite(rawDpr) || rawDpr <= 0) {
    return 1;
  }
  return Math.min(MAX_DEVICE_PIXEL_RATIO, Math.max(1, rawDpr));
}

export function resolveCanvasMetrics(canvas: HTMLCanvasElement): CanvasMetrics | null {
  const rect = canvas.getBoundingClientRect();
  if (!Number.isFinite(rect.width) || !Number.isFinite(rect.height)) {
    return null;
  }
  if (rect.width <= 0 || rect.height <= 0) {
    return null;
  }

  const dpr = clampDpr(typeof window !== 'undefined' ? window.devicePixelRatio : 1);
  const backingWidth = Math.round(rect.width * dpr);
  const backingHeight = Math.round(rect.height * dpr);

  if (canvas.width !== backingWidth) {
    canvas.width = backingWidth;
  }
  if (canvas.height !== backingHeight) {
    canvas.height = backingHeight;
  }

  return { width: rect.width, height: rect.height, dpr };
}

export function observeCanvasResize(canvas: HTMLCanvasElement, redraw: () => void): () => void {
  const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(redraw) : null;
  if (resizeObserver && canvas.parentElement) {
    resizeObserver.observe(canvas.parentElement);
  }

  redraw();
  window.addEventListener('resize', redraw, { passive: true });

  return () => {
    window.removeEventListener('resize', redraw);
    resizeObserver?.disconnect();
  };
}
