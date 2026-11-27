import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ALL_PRELOAD_IMAGES } from '../content/chapters';
import { PERSONAL_CONFIG } from '../content/personal';

const mocks = vi.hoisted(() => {
  const preloadAssetsMock = vi.fn();

  const lenisOnMock = vi.fn();
  const lenisOffMock = vi.fn();
  const lenisRafMock = vi.fn();
  const lenisScrollToMock = vi.fn();
  const lenisDestroyMock = vi.fn();
  const lenisCtorSpy = vi.fn();

  class MockLenis {
    on = lenisOnMock;
    off = lenisOffMock;
    raf = lenisRafMock;
    scrollTo = lenisScrollToMock;
    destroy = lenisDestroyMock;

    constructor(options: unknown) {
      lenisCtorSpy(options);
    }
  }

  const capturedScrollTriggers: Array<Record<string, unknown>> = [];
  const contextRevertMock = vi.fn();
  const gsapContextSpy = vi.fn();
  const gsapRegisterPluginMock = vi.fn();
  const gsapFromMock = vi.fn();
  const gsapFromToMock = vi.fn();
  const gsapToMock = vi.fn();
  const gsapSetMock = vi.fn();
  const tickerAddMock = vi.fn();
  const tickerRemoveMock = vi.fn();
  const tickerLagSmoothingMock = vi.fn();

  const scrollTriggerCreateSpy = vi.fn();
  const scrollTriggerUpdateMock = vi.fn();
  const scrollTriggerRefreshMock = vi.fn();

  return {
    preloadAssetsMock,
    lenisOnMock,
    lenisOffMock,
    lenisRafMock,
    lenisScrollToMock,
    lenisDestroyMock,
    lenisCtorSpy,
    MockLenis,
    capturedScrollTriggers,
    contextRevertMock,
    gsapContextSpy,
    gsapRegisterPluginMock,
    gsapFromMock,
    gsapFromToMock,
    gsapToMock,
    gsapSetMock,
    tickerAddMock,
    tickerRemoveMock,
    tickerLagSmoothingMock,
    scrollTriggerCreateSpy,
    scrollTriggerUpdateMock,
    scrollTriggerRefreshMock,
  };
});

vi.mock('../lib/preloader', () => ({
  preloadAssets: mocks.preloadAssetsMock,
}));

vi.mock('lenis', () => ({
  default: mocks.MockLenis,
}));

vi.mock('gsap', () => ({
  default: {
    registerPlugin: mocks.gsapRegisterPluginMock,
    context: (callback: () => void, scope?: unknown) => {
      mocks.gsapContextSpy(callback, scope);
      callback();
      return { revert: mocks.contextRevertMock };
    },
    timeline: () => ({
      to: mocks.gsapToMock,
      fromTo: mocks.gsapFromToMock,
      restart: vi.fn(),
      kill: vi.fn(),
    }),
    from: mocks.gsapFromMock,
    fromTo: mocks.gsapFromToMock,
    to: mocks.gsapToMock,
    set: mocks.gsapSetMock,
    ticker: {
      add: mocks.tickerAddMock,
      remove: mocks.tickerRemoveMock,
      lagSmoothing: mocks.tickerLagSmoothingMock,
    },
  },
}));

vi.mock('gsap/ScrollTrigger', () => ({
  ScrollTrigger: {
    create: (vars: Record<string, unknown>) => {
      mocks.scrollTriggerCreateSpy(vars);
      mocks.capturedScrollTriggers.push(vars);
      return { kill: vi.fn(), vars };
    },
    update: mocks.scrollTriggerUpdateMock,
    refresh: mocks.scrollTriggerRefreshMock,
    batch: (targets: unknown, vars: Record<string, unknown>) => {
      mocks.capturedScrollTriggers.push({ ...vars, batchTargets: targets });
      const els = targets as HTMLElement[];
      (vars.onEnter as (b: HTMLElement[]) => void)?.(els);
      return { kill: vi.fn() };
    },
  },
}));

vi.mock('../components/chapters/TavolaIIRoma', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../components/chapters/TavolaIIRoma')>();
  return { TavolaIIRoma: vi.fn(actual.TavolaIIRoma) };
});

import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { App } from '../App';
import { TavolaIIRoma } from '../components/chapters/TavolaIIRoma';

const FORBIDDEN_RE =
  /isabela|zamel|palermo|90 dias|casamento|napoli|amalfi|sic[ií]lia|leonardo|da vinci|vitruv/i;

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

function mockCanvasEnvironment() {
  const ctx = {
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
    translate: vi.fn(),
    rotate: vi.fn(),
    setLineDash: vi.fn(),
    strokeStyle: '',
    fillStyle: '',
    lineWidth: 1,
    font: '',
    textAlign: 'left' as CanvasTextAlign,
    textBaseline: 'alphabetic' as CanvasTextBaseline,
    globalAlpha: 1,
  };

  vi.stubGlobal('devicePixelRatio', 2);
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    ctx as unknown as CanvasRenderingContext2D,
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue({
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    right: 1200,
    bottom: 800,
    width: 1200,
    height: 800,
    toJSON: () => ({}),
  });
}

async function renderReadyApp(options?: { reducedMotion?: boolean; withSvgLength?: boolean }) {
  const reducedMotion = options?.reducedMotion ?? false;
  vi.useFakeTimers();
  stubMatchMedia(reducedMotion);
  mockCanvasEnvironment();

  if (options?.withSvgLength) {
    Object.defineProperty(SVGElement.prototype, 'getTotalLength', {
      configurable: true,
      writable: true,
      value: () => 180,
    });
  }

  mocks.preloadAssetsMock.mockResolvedValue({
    loaded: ALL_PRELOAD_IMAGES.length,
    failed: 0,
    timedOut: false,
  });

  const view = render(<App />);

  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });

  if (!reducedMotion) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(600);
    });
  }

  return view;
}

describe('App integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.capturedScrollTriggers.length = 0;
  });

  afterEach(() => {
    cleanup();
    delete (SVGElement.prototype as { getTotalLength?: unknown }).getTotalLength;
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('sweeps every leftover of the old site from DOM and source', async () => {
    await renderReadyApp({ reducedMotion: true });
    expect(document.body.outerHTML).not.toMatch(FORBIDDEN_RE);
    const main = screen.getByRole('main');
    const sections = Array.from(main.querySelectorAll(':scope > section'));
    expect(sections.map((s) => s.id)).toEqual([
      'fede',
      'roma',
      'vaticano',
      'venezia',
      'tavola',
      'epilogo',
    ]);
  });

  it('keeps every non-test source file free of forbidden words', () => {
    const files = execSync('find src -name "*.ts" -o -name "*.tsx" | grep -v __tests__', {
      cwd: process.cwd(),
      encoding: 'utf8',
    })
      .trim()
      .split('\n');
    for (const file of files) {
      expect(FORBIDDEN_RE.test(readFileSync(file, 'utf8')), `forbidden word in ${file}`).toBe(
        false,
      );
    }
  });

  it('preserves the chapter section set before and after every study interaction', async () => {
    const { container } = await renderReadyApp({ reducedMotion: true });
    const captureChapterIds = () =>
      [...container.querySelectorAll('main > section, main > aside')].map((section) => section.id);

    expect(captureChapterIds()).toEqual([
      'fede',
      'roma',
      'creazione',
      'vaticano',
      'venezia',
      'tavola',
      'epilogo',
    ]);

    for (const label of [
      'Fonte de Trevi',
      'Trastevere',
      'Aproximar as mãos',
      'Ponte di Rialto',
      'Calli e canais',
      'Sim!!!',
    ]) {
      fireEvent.click(screen.getByRole('button', { name: label }));
    }

    expect(captureChapterIds()).toEqual([
      'fede',
      'roma',
      'creazione',
      'vaticano',
      'venezia',
      'tavola',
      'epilogo',
    ]);
  });

  it('does not redraw static chapter trees for reading-progress updates', async () => {
    await renderReadyApp({ reducedMotion: true });
    fireEvent.click(screen.getByRole('button', { name: 'Aproximar as mãos' }));
    const rendersBeforeScroll = vi.mocked(TavolaIIRoma).mock.calls.length;
    const progressTrigger = mocks.capturedScrollTriggers.find(
      (vars) => vars.trigger === screen.getByRole('main'),
    );

    for (const progress of [0.1, 0.2, 0.3]) {
      act(() => {
        (progressTrigger?.onUpdate as (self: { progress: number }) => void)({ progress });
      });
    }

    expect(screen.getByTestId('album-scroll-progress')).toHaveStyle({ width: '30%' });
    expect(screen.getByRole('button', { name: 'Aproximar as mãos' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(vi.mocked(TavolaIIRoma).mock.calls.length).toBe(rendersBeforeScroll);
  });

  it('renders Preloader initially and reveals the full codex once asset preloading completes', async () => {
    vi.useFakeTimers();
    stubMatchMedia(false);
    mockCanvasEnvironment();

    let resolvePreload!: (value: { loaded: number; failed: number; timedOut: boolean }) => void;
    mocks.preloadAssetsMock.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolvePreload = resolve;
        }),
    );

    render(<App />);

    expect(screen.getByRole('status', { name: 'Carregando o álbum' })).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Carregando o álbum' })).toBeInTheDocument();
    expect(screen.queryByRole('main')).not.toBeInTheDocument();

    await act(async () => {
      resolvePreload({ loaded: ALL_PRELOAD_IMAGES.length, failed: 0, timedOut: false });
      await Promise.resolve();
      await Promise.resolve();
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(600);
    });

    expect(screen.queryByRole('status', { name: 'Carregando o álbum' })).not.toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(mocks.gsapRegisterPluginMock).toHaveBeenCalled();
    expect(mocks.gsapRegisterPluginMock).toHaveBeenCalledWith(ScrollTrigger);
    expect(mocks.gsapContextSpy).toHaveBeenCalled();
    expect(mocks.lenisCtorSpy).toHaveBeenCalledTimes(1);
    expect(mocks.gsapFromMock).toHaveBeenCalled();
    expect(mocks.gsapFromToMock).toHaveBeenCalled();

    const leftHandEl = screen.getByTestId('adam-hand-left');
    const rightHandEl = screen.getByTestId('adam-hand-right');
    const creazioneEl = document.querySelector('#creazione');
    expect(mocks.gsapFromToMock).toHaveBeenCalledWith(
      leftHandEl,
      { xPercent: -6 },
      expect.objectContaining({
        xPercent: 0,
        scrollTrigger: expect.objectContaining({ trigger: creazioneEl, scrub: true }),
      }),
    );
    expect(mocks.gsapFromToMock).toHaveBeenCalledWith(
      rightHandEl,
      { xPercent: 6 },
      expect.objectContaining({
        xPercent: 0,
        scrollTrigger: expect.objectContaining({ trigger: creazioneEl, scrub: true }),
      }),
    );
  });

  it('renders the 6-chapter codex in sequence and keeps dot VI locked initially', async () => {
    const { container } = await renderReadyApp({ withSvgLength: true });

    const main = screen.getByRole('main');
    const sections = Array.from(main.querySelectorAll(':scope > section'));
    expect(sections.map((section) => section.id)).toEqual([
      'fede',
      'roma',
      'vaticano',
      'venezia',
      'tavola',
      'epilogo',
    ]);
    expect(container.querySelector('#firenze')).not.toBeInTheDocument();

    const creazioneEl = container.querySelector('#creazione');
    expect(creazioneEl).toBeInTheDocument();
    expect(creazioneEl?.previousElementSibling?.id).toBe('roma');
    expect(creazioneEl?.nextElementSibling?.id).toBe('vaticano');

    const header = container.querySelector('header') as HTMLElement;
    expect(header).toBeInTheDocument();
    expect(header).toHaveTextContent('Nossa viagem pra Itália');

    const epilogueDot = screen.getByRole('button', { name: 'A surpresa' });
    expect(epilogueDot).toBeDisabled();

    // Smooth scroll controls wire CTA and unlocked chapter dots
    fireEvent.click(screen.getByRole('button', { name: /Começar o passeio/i }));
    expect(mocks.lenisScrollToMock).toHaveBeenCalledWith('#roma');

    fireEvent.click(screen.getByRole('button', { name: 'Vaticano' }));
    expect(mocks.lenisScrollToMock).toHaveBeenCalledWith('#vaticano');

    fireEvent.click(screen.getByRole('button', { name: 'Veneza' }));
    expect(mocks.lenisScrollToMock).toHaveBeenCalledWith('#venezia');

    fireEvent.click(screen.getByRole('button', { name: 'Hora de comer!' }));
    expect(mocks.lenisScrollToMock).toHaveBeenCalledWith('#tavola');

    expect(container.querySelector('#fede')).toBeInTheDocument();
    expect(container.querySelector('#roma')).toBeInTheDocument();
    expect(container.querySelector('#venezia')).toBeInTheDocument();
    expect(container.querySelector('#epilogo')).toBeInTheDocument();
  });

  it('tracks active chapters via ScrollTrigger, unlocks dot VI at the Epílogo, and switches chrome to dark', async () => {
    const { container } = await renderReadyApp();

    const romaEl = container.querySelector('#roma');
    const epilogoEl = container.querySelector('#epilogo');
    const mainEl = screen.getByRole('main');

    const romaTrigger = mocks.capturedScrollTriggers.find(
      (vars) => vars.trigger === romaEl && typeof vars.onEnterBack === 'function',
    );
    const epilogoTrigger = mocks.capturedScrollTriggers.find(
      (vars) => vars.trigger === epilogoEl && typeof vars.onEnter === 'function',
    );
    const globalProgressTrigger = mocks.capturedScrollTriggers.find(
      (vars) => vars.trigger === mainEl && typeof vars.onUpdate === 'function',
    );

    expect(romaTrigger).toBeDefined();
    expect(epilogoTrigger).toBeDefined();
    expect(globalProgressTrigger).toBeDefined();

    act(() => {
      (globalProgressTrigger?.onUpdate as (self: { progress: number }) => void)({ progress: 0.72 });
      (epilogoTrigger?.onEnter as () => void)();
    });

    const header = container.querySelector('header') as HTMLElement;
    expect(header).toBeInTheDocument();
    expect(header).toHaveTextContent('Nossa viagem pra Itália');
    expect(screen.getByTestId('album-scroll-progress')).toHaveStyle({ width: '72%' });

    const epilogueDot = screen.getByRole('button', { name: 'A surpresa' });
    expect(epilogueDot).toBeEnabled();

    // Scrolling back up to Roma keeps dot VI permanently unlocked
    act(() => {
      (romaTrigger?.onEnterBack as () => void)();
    });
    expect(header).toHaveTextContent('Nossa viagem pra Itália');
    expect(epilogueDot).toBeEnabled();

    fireEvent.click(epilogueDot);
    expect(mocks.lenisScrollToMock).toHaveBeenCalledWith('#epilogo');
  });

  it('handles runaway não… dodges and reveals APROVADO! with the family boarding pass on Sim!!!', async () => {
    await renderReadyApp();

    const naoButton = screen.getByRole('button', { name: 'não…' });
    fireEvent.pointerDown(naoButton);

    const footnote = screen.getByTestId('dodge-footnote');
    expect(footnote).toHaveTextContent(PERSONAL_CONFIG.dodgeQuips[0]);
    expect(screen.queryByTestId('boarding-pass')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Sim!!!' }));

    const pass = screen.getByTestId('boarding-pass');
    expect(pass).toBeInTheDocument();
    expect(screen.getByText('APROVADO!')).toBeInTheDocument();
    expect(pass).toHaveTextContent('Regina, Carmen, Brenda e Mario');
    expect(pass).toHaveTextContent('18 de fevereiro');
    expect(pass).toHaveTextContent('1º de março, em casa');
    expect(pass).toHaveTextContent('GRU → FCO');

    fireEvent.click(screen.getByRole('button', { name: /Ver o álbum de novo/i }));
    expect(mocks.lenisScrollToMock).toHaveBeenCalledWith(0);
  });

  it('drops photos once with clearProps and skips drops under reduced motion', async () => {
    await renderReadyApp();

    const dropCalls = mocks.gsapFromMock.mock.calls.filter(([el]) =>
      (el as Element).classList?.contains('js-photo-drop'),
    );
    expect(dropCalls.length).toBeGreaterThan(0);
    const batchCfgs = mocks.capturedScrollTriggers.filter((v) => v.batchTargets);
    expect(batchCfgs.length).toBeGreaterThan(0);
    for (const cfg of batchCfgs) {
      expect(cfg.start).toBe('top 85%');
      expect(cfg.once).toBe(true);
    }
    for (const [, vars] of dropCalls) {
      const v = vars as Record<string, unknown>;
      expect(v.clearProps).toBe('transform,opacity');
      expect(String(v.ease)).toMatch(/bounce|back/);
    }
  });

  it('does not drop photos under reduced motion', async () => {
    await renderReadyApp({ reducedMotion: true });
    const dropCalls = mocks.gsapFromMock.mock.calls.filter(([el]) =>
      (el as Element).classList?.contains('js-photo-drop'),
    );
    expect(dropCalls).toHaveLength(0);
    for (const el of document.querySelectorAll('.js-photo-drop')) {
      expect(el.classList.contains('is-dropped')).toBe(true);
    }
  });

  it('uses only album fonts and tokens', () => {
    const indexHtml = readFileSync(join(process.cwd(), 'index.html'), 'utf8');
    expect(indexHtml).not.toMatch(/Bodoni|Cormorant|DM\+Sans|Bad\+Script/);
    expect(indexHtml).toMatch(/Caveat\+Brush/);
    expect(indexHtml).toMatch(/Nunito/);
    const tokens = readFileSync(join(process.cwd(), 'src/styles/tokens.css'), 'utf8');
    expect(tokens).not.toMatch(/Bodoni|Cormorant|--color-gold|--color-ceremony/);
  });

  it('ships the album animation css from the mockups', () => {
    const tokens = readFileSync(join(process.cwd(), 'src/styles/tokens.css'), 'utf8');
    expect(tokens).toMatch(/\.write-on/);
    expect(tokens).toMatch(/@keyframes write-on-draw/);
    expect(tokens).toMatch(/@keyframes bob/);
    expect(tokens).toMatch(/@keyframes stamp-slam/);
    expect(tokens).toMatch(/@keyframes fly2/);
    expect(tokens).toMatch(/@keyframes ring-draw/);
    expect(tokens).toMatch(/prefers-reduced-motion[^{]*\{[^}]*write-on/);
    expect(tokens).toMatch(/html,\s*body \{[^}]*font-family: var\(--font-body\)/);
  });

  it('keeps the family text big enough to read', () => {
    const tokens = readFileSync(join(process.cwd(), 'src/styles/tokens.css'), 'utf8');
    expect(tokens).toMatch(/\.sticky-note \{[^}]*font-family: var\(--font-body\)/);
    expect(tokens).toMatch(/\.sticky-note \{[^}]*font-size: 1\.19rem/);
    expect(tokens).toMatch(/\.sticky-note \{[^}]*line-height: 1\.5/);
    expect(tokens).toMatch(/\.polaroid__caption \{[^}]*font-size: 1\.7rem/);
    expect(tokens).toMatch(/\.polaroid__detail \{[^}]*font-size: 0\.95rem/);
    expect(tokens).toMatch(/\.btn-sketch \{[^}]*min-height: 48px/);
    expect(tokens).toMatch(/\.btn-sketch \{[^}]*font-family: var\(--font-body\)/);
    expect(tokens).toMatch(/\.btn-blob \{[^}]*min-height: 48px/);
    expect(tokens).not.toMatch(/font-size: 0\.[0-8][0-9]*rem/);
  });

  it('has no chic codex vocabulary in text or aria-labels', async () => {
    await renderReadyApp();
    const CHIC_RE =
      /prancha|codex|códice|postal\s+[ivx]+|°\s*\d|\b[ivx]+\.\s|cartografia|estudos visuais|tavola|capella|cappella|creazione|percursos|desenho do álbum|coordenadas/i;
    expect(document.body.textContent ?? '').not.toMatch(CHIC_RE);
    for (const el of document.querySelectorAll('[aria-label]')) {
      expect(el.getAttribute('aria-label') ?? '').not.toMatch(CHIC_RE);
    }
  });

  it('skips GSAP motion tweens under prefers-reduced-motion while keeping tracking active and reverting on unmount', async () => {
    const { unmount } = await renderReadyApp({ reducedMotion: true });

    expect(mocks.gsapContextSpy).toHaveBeenCalled();
    expect(mocks.gsapFromMock).not.toHaveBeenCalled();
    expect(mocks.gsapFromToMock).not.toHaveBeenCalled();
    expect(mocks.gsapToMock).not.toHaveBeenCalled();
    expect(mocks.scrollTriggerCreateSpy).toHaveBeenCalled();

    unmount();
    expect(mocks.contextRevertMock).toHaveBeenCalled();
  });

  it('ignores SVG elements whose getTotalLength() throws during path measurement', async () => {
    vi.useFakeTimers();
    stubMatchMedia(false);
    mockCanvasEnvironment();

    Object.defineProperty(SVGElement.prototype, 'getTotalLength', {
      configurable: true,
      writable: true,
      value: () => {
        throw new Error('SVG geometry unavailable');
      },
    });

    mocks.preloadAssetsMock.mockResolvedValue({
      loaded: ALL_PRELOAD_IMAGES.length,
      failed: 0,
      timedOut: false,
    });

    render(<App />);

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(600);
    });

    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(mocks.gsapSetMock).not.toHaveBeenCalled();
  });
});
