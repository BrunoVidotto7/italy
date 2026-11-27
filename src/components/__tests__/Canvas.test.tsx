import { act, cleanup, render } from '@testing-library/react';
import { createHash } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CelebrationCanvas } from '../CelebrationCanvas';
import { SanPietroCanvas } from '../SanPietroCanvas';

describe('canvas rendering contracts', () => {
  let commands: unknown[][];
  let frames: Map<number, FrameRequestCallback>;
  let nextFrameId: number;

  beforeEach(() => {
    commands = [];
    frames = new Map();
    nextFrameId = 0;
    const context = new Proxy({} as CanvasRenderingContext2D, {
      get:
        (_, method) =>
        (...args: unknown[]) =>
          commands.push([method, ...args]),
      set: (_, property, value) => {
        commands.push(['set', property, value]);
        return true;
      },
    });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context);
    vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 400,
      height: 300,
    } as DOMRect);
    vi.stubGlobal('devicePixelRatio', 2);
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true })),
    );
    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn((callback: FrameRequestCallback) => {
        const id = ++nextFrameId;
        frames.set(id, callback);
        return id;
      }),
    );
    vi.stubGlobal(
      'cancelAnimationFrame',
      vi.fn((id: number) => frames.delete(id)),
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function drawingDigest(): string {
    return createHash('sha256').update(JSON.stringify(commands)).digest('hex');
  }

  function flushFrame(timestamp: number): void {
    const pending = [...frames.values()];
    frames.clear();
    act(() => pending.forEach((callback) => callback(timestamp)));
  }

  it('draws every San Pietro segment in one pass under reduced motion', () => {
    render(<SanPietroCanvas lit scrollProgress={0} />);
    const strokes = commands.filter((c) => c[0] === 'stroke').length;
    expect(strokes).toBeGreaterThan(40);
    expect(frames.size).toBeLessThanOrEqual(1);
    expect(drawingDigest()).toMatchInlineSnapshot(
      `"62cc8fad8c8c15f039c48a13be8f5bdb7c4b7e6f5451fcf26a611bc41549c9db"`,
    );
  });

  it('preserves the deterministic static celebration', () => {
    render(<CelebrationCanvas />);
    expect(drawingDigest()).toMatchInlineSnapshot(
      `"1b24d65106e83fe5c204c1b41d59fd1670958d7d12940a83dc7b9b2640674825"`,
    );
    expect(frames.size).toBe(0);
  });

  it('preserves moving canvas frames and releases loops and pointer listeners', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: false })),
    );
    const removeListener = vi.spyOn(window, 'removeEventListener');
    vi.spyOn(performance, 'now').mockReturnValue(0);
    const { unmount } = render(
      <>
        <SanPietroCanvas lit={false} scrollProgress={0.4} />
        <CelebrationCanvas />
      </>,
    );
    expect(frames.size).toBe(2);
    flushFrame(1000);
    flushFrame(1016);
    expect(drawingDigest()).toMatchInlineSnapshot(
      `"f728f64327675bf5121093d72ec54cf49ee1c73a79267578c4eaf703e346b41a"`,
    );

    unmount();

    expect(frames.size).toBe(0);
    expect(removeListener).not.toHaveBeenCalledWith('pointermove', expect.any(Function));
  });

  it('waits for the preloader reveal before starting the San Pietro draw loop', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: false })),
    );
    const { rerender } = render(
      <SanPietroCanvas revealed={false} lit={false} scrollProgress={0} />,
    );
    expect(frames.size).toBe(0);
    rerender(<SanPietroCanvas revealed lit={false} scrollProgress={0} />);
    expect(frames.size).toBe(1);
  });

  it('cancels the pending animation frame on unmount', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: false })),
    );
    const { unmount } = render(<SanPietroCanvas lit={false} scrollProgress={0} />);
    expect(frames.size).toBe(1);
    unmount();
    expect(frames.size).toBe(0);
  });

  it('does not draw when the canvas has no visible area', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 0,
      height: 0,
    } as DOMRect);
    render(<CelebrationCanvas />);
    expect(commands).toEqual([]);
  });
});
