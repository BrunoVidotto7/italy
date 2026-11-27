import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Preloader } from '../Preloader';

function stubMatchMedia(reducedMotion: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)' ? reducedMotion : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
}

function stubImmediateImages(options?: { failUrls?: string[] }) {
  const failUrls = new Set(options?.failUrls ?? []);
  class MockImage {
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    set src(value: string) {
      queueMicrotask(() => {
        if (failUrls.has(value)) {
          this.onerror?.();
        } else {
          this.onload?.();
        }
      });
    }
  }
  vi.stubGlobal('Image', MockImage);
}

describe('Preloader', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders the Da Vinci compass SVG, tabular 00-100 readout, and status labels', async () => {
    vi.useFakeTimers();
    stubMatchMedia(false);

    let resolveSecond!: () => void;
    let callCount = 0;

    class ControlledImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_value: string) {
        callCount += 1;
        if (callCount === 1) {
          queueMicrotask(() => this.onload?.());
        } else {
          resolveSecond = () => this.onload?.();
        }
      }
    }
    vi.stubGlobal('Image', ControlledImage);

    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const infoSpy = vi.spyOn(console, 'info').mockImplementation(() => {});
    const onReady = vi.fn();
    render(
      <Preloader
        images={[
          { src: '/a.webp', srcSet: '/a.webp 640w', sizes: '10px' },
          { src: '/b.webp', srcSet: '/b.webp 640w', sizes: '10px' },
        ]}
        onReady={onReady}
      />,
    );

    expect(screen.getByTestId('preloader-compass')).toBeInTheDocument();
    expect(screen.getByTestId('preloader-percent')).toHaveTextContent('00');
    expect(screen.getByText('PREPARANDO AS MALAS')).toBeInTheDocument();

    const progressArc = screen.getByTestId('preloader-compass-arc');
    const initialOffset = Number(progressArc.getAttribute('stroke-dashoffset'));
    expect(initialOffset).toBeGreaterThan(0);

    // Flush microtasks for the first image and document.fonts.ready
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(screen.getByText('ESQUENTANDO O FORNO')).toBeInTheDocument();
    const midOffset = Number(progressArc.getAttribute('stroke-dashoffset'));
    expect(midOffset).toBeLessThan(initialOffset);

    await act(async () => {
      resolveSecond();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(screen.getByTestId('preloader-percent')).toHaveTextContent('100');
    expect(screen.getByText('ANDIAMO!')).toBeInTheDocument();
    expect(Number(progressArc.getAttribute('stroke-dashoffset'))).toBeCloseTo(0, 2);
    expect(onReady).not.toHaveBeenCalled();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(600);
    });

    expect(onReady).toHaveBeenCalledTimes(1);
    expect(warnSpy).not.toHaveBeenCalled();
    expect(infoSpy).toHaveBeenCalledWith({
      event: 'codex.preload',
      outcome: 'success',
      loaded: 2,
      failed: 0,
      timedOut: false,
    });
    expect(screen.queryByTestId('preloader-compass')).not.toBeInTheDocument();
  });

  it('exits immediately without waiting for curtain transition when prefers-reduced-motion is reduce', async () => {
    vi.useFakeTimers();
    stubMatchMedia(true);
    stubImmediateImages();

    const onReady = vi.fn();
    render(
      <Preloader
        images={[{ src: '/a.webp', srcSet: '/a.webp 640w', sizes: '10px' }]}
        onReady={onReady}
      />,
    );

    // Advance 0ms to flush microtasks only without advancing past CURTAIN_EXIT_MS (500ms)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });

    expect(onReady).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('preloader-compass')).not.toBeInTheDocument();
  });

  it('completes via safety timeout, logs a single warning, and calls onReady if an asset stalls', async () => {
    vi.useFakeTimers();
    stubMatchMedia(false);

    class StalledImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_value: string) {}
    }
    vi.stubGlobal('Image', StalledImage);

    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const onReady = vi.fn();
    render(
      <Preloader
        images={[{ src: '/stalled.webp', srcSet: '/stalled.webp 640w', sizes: '10px' }]}
        onReady={onReady}
        timeoutMs={1500}
      />,
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1500);
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(600);
    });

    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(warnSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        event: 'codex.preload',
        outcome: 'degraded',
        cause: 'timeout',
        timedOut: true,
      }),
    );
    expect(onReady).toHaveBeenCalledTimes(1);
  });

  it('logs a single warning when one or more images fail to preload', async () => {
    vi.useFakeTimers();
    stubMatchMedia(true);
    stubImmediateImages({ failUrls: ['/broken.webp'] });

    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const onReady = vi.fn();
    render(
      <Preloader
        images={[
          { src: '/ok.webp', srcSet: '/ok.webp 640w', sizes: '10px' },
          { src: '/broken.webp', srcSet: '/broken.webp 640w', sizes: '10px' },
        ]}
        onReady={onReady}
      />,
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });

    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(warnSpy).toHaveBeenCalledWith({
      event: 'codex.preload',
      outcome: 'degraded',
      cause: 'image_load',
      loaded: 1,
      failed: 1,
      timedOut: false,
    });
    expect(onReady).toHaveBeenCalledTimes(1);
  });

  it('cleans up timers on unmount without invoking onReady', async () => {
    vi.useFakeTimers();
    stubMatchMedia(false);
    stubImmediateImages();

    const onReady = vi.fn();
    const { unmount } = render(
      <Preloader
        images={[{ src: '/a.webp', srcSet: '/a.webp 640w', sizes: '10px' }]}
        onReady={onReady}
      />,
    );

    unmount();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(6000);
    });

    expect(onReady).not.toHaveBeenCalled();
  });
});
