import { afterEach, describe, expect, it, vi } from 'vitest';
import { preloadAssets } from '../preloader';

describe('preloadAssets', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('reports monotonic progress up to 100 and resolves when images and fonts load', async () => {
    const progress: number[] = [];
    const img = (url: string) => ({ src: url, srcSet: `${url} 640w`, sizes: '10px' });
    const result = await preloadAssets({
      images: [img('/a.webp'), img('/b.webp')],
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
    const img = (url: string) => ({ src: url, srcSet: `${url} 640w`, sizes: '10px' });
    const result = await preloadAssets({
      images: [img('/ok.webp'), img('/broken.webp')],
      fontsReady: Promise.resolve(),
      loadImage: async (image) => {
        if (image.src === '/broken.webp') throw new Error('404');
      },
      onProgress: (p) => progress.push(p),
    });

    expect(result).toEqual({ loaded: 1, failed: 1, timedOut: false });
    expect(progress[progress.length - 1]).toBe(100);
  });

  it('resolves cleanly when images is empty', async () => {
    const progress: number[] = [];
    const result = await preloadAssets({
      images: [],
      fontsReady: Promise.resolve(),
      onProgress: (p) => progress.push(p),
    });

    expect(result).toEqual({ loaded: 0, failed: 0, timedOut: false });
    expect(progress[progress.length - 1]).toBe(100);
  });

  it('tolerates rejected fontsReady without failing preloadAssets', async () => {
    const result = await preloadAssets({
      images: [{ src: '/a.webp', srcSet: '/a.webp 640w', sizes: '10px' }],
      fontsReady: Promise.reject(new Error('font error')),
      loadImage: async () => {},
    });

    expect(result).toEqual({ loaded: 1, failed: 0, timedOut: false });
  });

  it('settles cleanly via safety timeout if an asset stalls forever', async () => {
    vi.useFakeTimers();
    const progress: number[] = [];
    const promise = preloadAssets({
      images: [{ src: '/stalled.webp', srcSet: '/stalled.webp 640w', sizes: '10px' }],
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

  it('uses default Image loader and assigns sizes, srcset then src', async () => {
    const order: string[] = [];

    class MockImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;

      set sizes(_v: string) {
        order.push('sizes');
      }

      set srcset(_v: string) {
        order.push('srcset');
      }

      set src(value: string) {
        order.push(`src:${value}`);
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
      images: [
        { src: '/ok.webp', srcSet: '/ok-640.webp 640w', sizes: '10px' },
        { src: '/fail.webp', srcSet: '/fail-640.webp 640w', sizes: '10px' },
      ],
      fontsReady: Promise.resolve(),
    });

    expect(order.slice(0, 3)).toEqual(['sizes', 'srcset', 'src:/ok.webp']);
    expect(order.slice(3)).toEqual(['sizes', 'srcset', 'src:/fail.webp']);
    expect(result).toEqual({ loaded: 1, failed: 1, timedOut: false });
  });
});
