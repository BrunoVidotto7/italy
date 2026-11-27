import { cleanup, createEvent, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PERSONAL_CONFIG } from '../../../content/personal';
import { TavolaVIEpilogo } from '../TavolaVIEpilogo';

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
    stroke: vi.fn(),
    fill: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    strokeStyle: '',
    fillStyle: '',
    lineWidth: 1,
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

describe('TavolaVIEpilogo', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders Act 1 & Act 2 on ceremonial charcoal with reveal copy, itinerary schematic, and Sim/Não buttons', () => {
    const { container } = render(<TavolaVIEpilogo onReplay={vi.fn()} />);

    const section = container.querySelector('#epilogo');
    expect(section).toBeInTheDocument();
    expect(section?.className).toContain('--color-ceremony');

    expect(screen.getByText('A parte que não cabe no álbum')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Regina, Carmen, Brenda e Mario/i }),
    ).toBeInTheDocument();
    for (const paragraph of ['A gente guardou uma surpresa pra vocês no fim do álbum.']) {
      expect(screen.getByText(paragraph)).toBeInTheDocument();
    }

    const schematic = screen.getByTestId('itinerary-schematic-svg');
    expect(schematic).toBeInTheDocument();
    expect(schematic).toHaveTextContent(/Roma & Vaticano/i);
    expect(schematic).toHaveTextContent(/7 dias/i);
    expect(schematic).toHaveTextContent(/Veneza/i);
    expect(schematic).toHaveTextContent(/10 DIAS|10 dias/i);
    expect(schematic).not.toHaveTextContent(/12 dias|8 dias|4 dias/i);

    expect(screen.getByText(PERSONAL_CONFIG.question)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sim!!!' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'não…' })).toBeInTheDocument();
    expect(screen.queryByTestId('projeto-aprovado-plate')).not.toBeInTheDocument();
  });

  it('dodges on mobile pointerDown/touchStart/click, updates the witty footnote, and never triggers rejection', () => {
    render(<TavolaVIEpilogo onReplay={vi.fn()} />);

    const naoButton = screen.getByRole('button', { name: 'não…' });
    const initialLeft = naoButton.style.left;
    const initialTop = naoButton.style.top;

    fireEvent.pointerDown(naoButton);

    expect(naoButton.style.left !== initialLeft || naoButton.style.top !== initialTop).toBe(true);
    expect(naoButton.style.left).toMatch(/px$/);
    expect(naoButton.style.top).toMatch(/px$/);

    const footnote = screen.getByTestId('dodge-footnote');
    expect(footnote).toHaveTextContent(PERSONAL_CONFIG.dodgeQuips[0]);
    expect(screen.queryByTestId('projeto-aprovado-plate')).not.toBeInTheDocument();

    const afterFirstLeft = naoButton.style.left;
    const afterFirstTop = naoButton.style.top;
    fireEvent.click(naoButton);

    expect(naoButton.style.left !== afterFirstLeft || naoButton.style.top !== afterFirstTop).toBe(
      true,
    );
    expect(footnote).toHaveTextContent(PERSONAL_CONFIG.dodgeQuips[1]);
  });

  it('deduplicates combined touch pointerDown -> touchStart -> click(detail=1) to a single dodge and allows keyboard click(detail=0)', () => {
    render(<TavolaVIEpilogo onReplay={vi.fn()} />);

    const naoButton = screen.getByRole('button', { name: 'não…' });
    const footnote = screen.getByTestId('dodge-footnote');

    const pointerDownEvent = createEvent.pointerDown(naoButton, { pointerType: 'touch' });
    Object.defineProperty(pointerDownEvent, 'pointerType', { value: 'touch' });
    fireEvent(naoButton, pointerDownEvent);
    fireEvent.touchStart(naoButton);
    fireEvent.click(naoButton, { detail: 1 });

    expect(footnote).toHaveTextContent(PERSONAL_CONFIG.dodgeQuips[0]);
    expect(screen.queryByTestId('projeto-aprovado-plate')).not.toBeInTheDocument();

    // Keyboard activation (Enter / Space) dispatches click with detail: 0
    fireEvent.click(naoButton, { detail: 0 });
    expect(footnote).toHaveTextContent(PERSONAL_CONFIG.dodgeQuips[1]);
  });

  it('cycles through all dodge footnotes cleanly across repeated dodges and scales Sim presence', () => {
    render(<TavolaVIEpilogo onReplay={vi.fn()} />);

    const naoButton = screen.getByRole('button', { name: 'não…' });
    const simButton = screen.getByRole('button', { name: 'Sim!!!' });
    const footnote = screen.getByTestId('dodge-footnote');

    const count = PERSONAL_CONFIG.dodgeQuips.length;
    for (let i = 0; i < count + 2; i += 1) {
      fireEvent.touchStart(naoButton);
      expect(footnote).toHaveTextContent(PERSONAL_CONFIG.dodgeQuips[i % count]);
    }

    expect(simButton.style.transform).toContain('scale(');
  });

  it('dodges on desktop mouseenter and pointer proximity inside the arena without overlapping Sim', () => {
    render(<TavolaVIEpilogo onReplay={vi.fn()} />);

    const arena = screen.getByTestId('invite-arena');
    const simButton = screen.getByRole('button', { name: 'Sim!!!' });
    const naoButton = screen.getByRole('button', { name: 'não…' });

    vi.spyOn(arena, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 640,
      bottom: 240,
      width: 640,
      height: 240,
      toJSON: () => ({}),
    });
    vi.spyOn(simButton, 'getBoundingClientRect').mockReturnValue({
      x: 200,
      y: 97,
      left: 200,
      top: 97,
      right: 310,
      bottom: 143,
      width: 110,
      height: 46,
      toJSON: () => ({}),
    });
    vi.spyOn(naoButton, 'getBoundingClientRect').mockReturnValue({
      x: 334,
      y: 97,
      left: 334,
      top: 97,
      right: 444,
      bottom: 143,
      width: 110,
      height: 46,
      toJSON: () => ({}),
    });

    // Pointer within 24px of Não triggers proximity dodge
    fireEvent.mouseMove(arena, { clientX: 320, clientY: 120 });

    const footnote = screen.getByTestId('dodge-footnote');
    expect(footnote).toHaveTextContent(PERSONAL_CONFIG.dodgeQuips[0]);
    expect(naoButton.style.left).toMatch(/px$/);

    // Mouse enter also dodges again
    fireEvent.mouseEnter(naoButton);
    expect(footnote).toHaveTextContent(PERSONAL_CONFIG.dodgeQuips[1]);
  });

  it('transitions to Act 3 (Projeto Aprovado) on warm parchment when Sim is clicked and invokes onReplay', () => {
    stubMatchMedia(true);
    const ctx = mockCanvasEnvironment({ width: 1024, height: 720 }, 2);
    const rafSpy = vi.fn(() => 101);
    vi.stubGlobal('requestAnimationFrame', rafSpy);
    const onReplay = vi.fn();

    render(<TavolaVIEpilogo onReplay={onReplay} />);

    fireEvent.click(screen.getByRole('button', { name: 'Sim!!!' }));

    const plate = screen.getByTestId('projeto-aprovado-plate');
    expect(plate).toBeInTheDocument();
    expect(plate.className).toContain('--color-parchment');
    expect(plate.className).not.toMatch(/\bshadow-/);
    expect(screen.getByText(PERSONAL_CONFIG.stampLabel)).toBeInTheDocument();
    expect(screen.getByText(PERSONAL_CONFIG.boardingPass.title)).toBeInTheDocument();
    expect(screen.getByText(/Regina, Carmen, Brenda e Mario/i)).toBeInTheDocument();
    expect(screen.getByText(PERSONAL_CONFIG.senderName)).toBeInTheDocument();
    expect(screen.getByText('18 de fevereiro')).toBeInTheDocument();
    expect(screen.getByText('Roma + Vaticano · 19 a 25 de fevereiro')).toBeInTheDocument();
    expect(screen.getByText('Veneza · 26 a 28 de fevereiro')).toBeInTheDocument();
    expect(screen.getByText('VIAGEM CONFIRMADA')).toBeInTheDocument();

    const quote = screen.getByText('Da Praça São Pedro ao gelato, o melhor da viagem é ir junto.');
    expect(quote).toBeInTheDocument();
    expect(quote).toHaveClass('font-signature');
    const signature = screen.getByText(`— ${PERSONAL_CONFIG.senderName}`);
    expect(signature).toBeInTheDocument();
    expect(signature).toHaveClass('font-signature');

    expect(screen.getByTestId('celebration-canvas')).toBeInTheDocument();
    expect(ctx.stroke).toHaveBeenCalled();
    expect(rafSpy).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Ver o álbum de novo/i }));
    expect(onReplay).toHaveBeenCalledTimes(1);
  });

  it('cleans up CelebrationCanvas animation frame on unmount and handles zero dimensions safely', () => {
    stubMatchMedia(false);
    mockCanvasEnvironment({ width: 800, height: 600 }, 2);

    let nextId = 1;
    const rafSpy = vi.fn<(cb: FrameRequestCallback) => number>(() => nextId++);
    const cancelSpy = vi.fn();
    vi.stubGlobal('requestAnimationFrame', rafSpy);
    vi.stubGlobal('cancelAnimationFrame', cancelSpy);

    const { unmount } = render(<TavolaVIEpilogo onReplay={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sim!!!' }));

    expect(rafSpy).toHaveBeenCalledTimes(1);
    const tick = rafSpy.mock.calls[0]?.[0];
    tick?.(16.6);
    expect(rafSpy).toHaveBeenCalledTimes(2);

    unmount();
    expect(cancelSpy).toHaveBeenCalledWith(2);

    cleanup();
    vi.restoreAllMocks();
    stubMatchMedia(true);
    const zeroCtx = mockCanvasEnvironment({ width: 0, height: 0 }, 2);
    render(<TavolaVIEpilogo onReplay={vi.fn()} />);
    expect(() => fireEvent.click(screen.getByRole('button', { name: 'Sim!!!' }))).not.toThrow();
    expect(zeroCtx.lineTo).not.toHaveBeenCalled();
  });
});
