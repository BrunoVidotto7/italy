import { act, cleanup, render } from '@testing-library/react';
import { createHash } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CelebrationCanvas } from '../CelebrationCanvas';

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

  it('preserves the deterministic static celebration', () => {
    render(<CelebrationCanvas />);
    expect(drawingDigest()).toMatchInlineSnapshot(
      `"030d249a24bd17235833cd7f0ed5881aed546dd42eb33622b954140d8895d779"`,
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
        <CelebrationCanvas />
      </>,
    );
    expect(frames.size).toBe(1);
    flushFrame(1000);
    flushFrame(1016);
    expect(drawingDigest()).toMatchInlineSnapshot(
      `"48dd81dfcdab2fb852c10cb5fa023dd9bc37c25a122c74dae5df44cb16e165d1"`,
    );

    unmount();

    expect(frames.size).toBe(0);
    expect(removeListener).not.toHaveBeenCalledWith('pointermove', expect.any(Function));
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
