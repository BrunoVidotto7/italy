import { act, cleanup, render } from '@testing-library/react';
import { createHash } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CelebrationCanvas } from '../CelebrationCanvas';
import { DaVinciCanvas } from '../DaVinciCanvas';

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

  it('preserves the static polyhedron and golden overlay drawing commands', () => {
    const { container, rerender } = render(
      <DaVinciCanvas showGoldenMesh={false} scrollProgress={0} />,
    );
    const canvas = container.querySelector('canvas')!;
    expect([canvas.width, canvas.height]).toEqual([800, 600]);
    expect(drawingDigest()).toMatchInlineSnapshot(
      `"27af3b23753da914bf753fc4667ef65e9164a851f9fd3810cb38220e49521b5a"`,
    );
    commands.length = 0;

    rerender(<DaVinciCanvas showGoldenMesh scrollProgress={0.6} />);

    expect(drawingDigest()).toMatchInlineSnapshot(
      `"012fa3f722ed137106a02d904a1930869e9d67b3e8d2865fa48e6f6602ee3123"`,
    );
    expect(frames.size).toBe(0);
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
    const { unmount } = render(
      <>
        <DaVinciCanvas showGoldenMesh scrollProgress={0.4} />
        <CelebrationCanvas />
      </>,
    );
    expect(frames.size).toBe(2);
    flushFrame(1000);
    flushFrame(1016);
    expect(drawingDigest()).toMatchInlineSnapshot(
      `"dd9342cc6d901d89e33a8f3106d9aa428b5f3356458b963e0d8ba1730dfcfe68"`,
    );

    unmount();

    expect(frames.size).toBe(0);
    expect(removeListener).toHaveBeenCalledWith('pointermove', expect.any(Function));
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
