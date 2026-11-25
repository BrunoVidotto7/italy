import { afterEach, describe, expect, it, vi } from 'vitest';
import { preloadAssets } from '../preloader';

describe('preloadAssets', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('reports monotonic progress up to 100 and resolves when images and fonts load', async () => {
    const progress: number[] = [];
    const result = await preloadAssets({
      imageUrls: ['/a.webp', '/b.webp'],
      fontsReady: Promise.resolve(),
      loadImage: async () => {},
      onProgress: (p) => progress.push(p),
    });

    expect(result).toEqual({ loaded: 2, failed: 0, timedOut: false });
    expect(progress[progress.length - 1]).toBe(100);
    expect(progress.every((v, i) => i === 0 || v >= progress[i - 1])).toBe(true);
  });

  it('does not hang when an image fails to load', async () => {
    const progress: number[] = [];
    const result = await preloadAssets({
      imageUrls: ['/ok.webp', '/broken.webp'],
      fontsReady: Promise.resolve(),
      loadImage: async (url) => {
        if (url === '/broken.webp') throw new Error('404');
      },
      onProgress: (p) => progress.push(p),
    });

    expect(result).toEqual({ loaded: 1, failed: 1, timedOut: false });
    expect(progress[progress.length - 1]).toBe(100);
  });

  it('resolves cleanly when imageUrls is empty', async () => {
    const progress: number[] = [];
    const result = await preloadAssets({
      imageUrls: [],
      fontsReady: Promise.resolve(),
      onProgress: (p) => progress.push(p),
    });

    expect(result).toEqual({ loaded: 0, failed: 0, timedOut: false });
    expect(progress[progress.length - 1]).toBe(100);
  });

  it('tolerates rejected fontsReady without failing preloadAssets', async () => {
    const result = await preloadAssets({
      imageUrls: ['/a.webp'],
      fontsReady: Promise.reject(new Error('font error')),
      loadImage: async () => {},
    });

    expect(result).toEqual({ loaded: 1, failed: 0, timedOut: false });
  });

  it('settles cleanly via safety timeout if an asset stalls forever', async () => {
    vi.useFakeTimers();
    const progress: number[] = [];
    const promise = preloadAssets({
      imageUrls: ['/stalled.webp'],
      fontsReady: new Promise(() => {}),
      timeoutMs: 5000,
      loadImage: () => new Promise(() => {}),
      onProgress: (p) => progress.push(p),
    });

    await vi.advanceTimersByTimeAsync(5000);
    const result = await promise;

    expect(result.timedOut).toBe(true);
    expect(progress[progress.length - 1]).toBe(100);
  });

  it('uses default Image loader when loadImage is omitted', async () => {
    const requestedSrcs: string[] = [];

    class MockImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      private _src = '';

      get src() {
        return this._src;
      }

      set src(value: string) {
        this._src = value;
        requestedSrcs.push(value);
        queueMicrotask(() => {
          if (value.includes('fail')) {
            this.onerror?.();
          } else {
            this.onload?.();
          }
        });
      }
    }

    vi.stubGlobal('Image', MockImage);

    const result = await preloadAssets({
      imageUrls: ['/ok.webp', '/fail.webp'],
      fontsReady: Promise.resolve(),
    });

    expect(requestedSrcs).toEqual(['/ok.webp', '/fail.webp']);
    expect(result).toEqual({ loaded: 1, failed: 1, timedOut: false });
  });
});
