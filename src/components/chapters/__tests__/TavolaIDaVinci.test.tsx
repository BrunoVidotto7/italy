import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CHAPTERS } from '../../../content/chapters';
import { TavolaIDaVinci } from '../TavolaIDaVinci';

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

function createMockCanvasContext() {
  return {
    clearRect: vi.fn(),
    setTransform: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    arc: vi.fn(),
    rect: vi.fn(),
    stroke: vi.fn(),
    fill: vi.fn(),
    fillText: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    setLineDash: vi.fn(),
    strokeStyle: '',
    fillStyle: '',
    lineWidth: 1,
    font: '',
    textAlign: 'left' as CanvasTextAlign,
    textBaseline: 'alphabetic' as CanvasTextBaseline,
    globalAlpha: 1,
  };
}

function mockCanvasEnvironment(rect: { width: number; height: number }, dpr: number) {
  const ctx = createMockCanvasContext();
  vi.stubGlobal('devicePixelRatio', dpr);
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    ctx as unknown as CanvasRenderingContext2D,
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue({
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    right: rect.width,
    bottom: rect.height,
    width: rect.width,
    height: rect.height,
    toJSON: () => ({}),
  });
  return ctx;
}

describe('TavolaIDaVinci', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders SULLE TRACCE DEL TEMPO, subtitle, coordinates, and canvas element', () => {
    stubMatchMedia(true);
    mockCanvasEnvironment({ width: 1200, height: 800 }, 2);

    const { container } = render(
      <TavolaIDaVinci scrollProgress={0} onStartReading={vi.fn()} />,
    );

    const section = container.querySelector('#da-vinci');
    expect(section).toBeInTheDocument();
    expect(section).toHaveClass('min-h-[100svh]');

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(CHAPTERS[0].italianTitle);
    expect(screen.getByText(CHAPTERS[0].subtitle)).toBeInTheDocument();
    expect(screen.getByText(CHAPTERS[0].coordinates)).toBeInTheDocument();
    expect(container.querySelector('canvas')).toBeInTheDocument();
  });

  it('toggles Malha Áurea aria-pressed and displays the φ = 1.618 annotation', () => {
    stubMatchMedia(true);
    mockCanvasEnvironment({ width: 1000, height: 700 }, 2);

    render(<TavolaIDaVinci scrollProgress={0} onStartReading={vi.fn()} />);

    const toggleButton = screen.getByRole('button', {
      name: /Ativar Malha Áurea · φ 1\.618/i,
    });
    expect(toggleButton).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByText(/φ = 1\.618/i)).not.toBeInTheDocument();

    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/φ = 1\.618/i)).toBeInTheDocument();

    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByText(/φ = 1\.618/i)).not.toBeInTheDocument();
  });

  it('invokes onStartReading when clicking Iniciar Caderno', () => {
    stubMatchMedia(true);
    mockCanvasEnvironment({ width: 1000, height: 700 }, 1);

    const onStartReading = vi.fn();
    render(<TavolaIDaVinci scrollProgress={0} onStartReading={onStartReading} />);

    const ctaButton = screen.getByRole('button', { name: /Iniciar Caderno/i });
    fireEvent.click(ctaButton);
    expect(onStartReading).toHaveBeenCalledTimes(1);
  });

  it('renders statically without a requestAnimationFrame loop under prefers-reduced-motion and clamps DPR to [1, 3]', () => {
    stubMatchMedia(true);
    const ctx = mockCanvasEnvironment({ width: 800, height: 600 }, 4);
    const rafSpy = vi.fn(() => 101);
    vi.stubGlobal('requestAnimationFrame', rafSpy);

    const { container } = render(
      <TavolaIDaVinci scrollProgress={0.25} onStartReading={vi.fn()} />,
    );

    const canvas = container.querySelector('canvas')!;
    expect(canvas.width).toBe(2400);
    expect(canvas.height).toBe(1800);
    expect(ctx.setTransform).toHaveBeenCalledWith(3, 0, 0, 3, 0, 0);
    expect(ctx.stroke).toHaveBeenCalled();
    expect(rafSpy).not.toHaveBeenCalled();
  });

  it('cancels requestAnimationFrame cleanly on unmount under normal motion', () => {
    stubMatchMedia(false);
    const ctx = mockCanvasEnvironment({ width: 900, height: 700 }, 2);

    let nextId = 1;
    const rafSpy = vi.fn<(callback: FrameRequestCallback) => number>(() => nextId++);
    const cancelSpy = vi.fn();
    vi.stubGlobal('requestAnimationFrame', rafSpy);
    vi.stubGlobal('cancelAnimationFrame', cancelSpy);

    const { unmount } = render(
      <TavolaIDaVinci scrollProgress={0} onStartReading={vi.fn()} />,
    );

    expect(rafSpy).toHaveBeenCalledTimes(1);

    // Simulate pointermove and one scheduled animation tick before unmount
    fireEvent.pointerMove(window, { clientX: 600, clientY: 250 });
    const firstCallback = rafSpy.mock.calls[0]?.[0];
    expect(firstCallback).toBeTypeOf('function');
    firstCallback(16.6);
    expect(rafSpy).toHaveBeenCalledTimes(2);
    expect(ctx.moveTo).toHaveBeenCalled();

    for (const [x, y] of ctx.moveTo.mock.calls as Array<[number, number]>) {
      expect(Number.isFinite(x)).toBe(true);
      expect(Number.isFinite(y)).toBe(true);
    }

    unmount();
    expect(cancelSpy).toHaveBeenCalledWith(2);
  });

  it('handles zero-dimension viewport safely without throwing or drawing NaN', () => {
    stubMatchMedia(true);
    const ctx = mockCanvasEnvironment({ width: 0, height: 0 }, 2);

    expect(() =>
      render(<TavolaIDaVinci scrollProgress={0} onStartReading={vi.fn()} />),
    ).not.toThrow();

    expect(ctx.arc).not.toHaveBeenCalled();
    expect(ctx.lineTo).not.toHaveBeenCalled();
  });
});
