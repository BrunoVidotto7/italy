import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createHash } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ALL_PRELOAD_IMAGES, CHAPTERS } from '../content/chapters';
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
  },
}));

vi.mock('../components/chapters/TavolaIIRoma', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../components/chapters/TavolaIIRoma')>();
  return { TavolaIIRoma: vi.fn(actual.TavolaIIRoma) };
});

import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { App } from '../App';
import { TavolaIIRoma } from '../components/chapters/TavolaIIRoma';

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

  it('preserves the complete chapter markup before and after every study interaction', async () => {
    const { container } = await renderReadyApp({ reducedMotion: true });
    const captureChapters = () =>
      Object.fromEntries(
        [...container.querySelectorAll('main > section, main > aside')].map((section) => [
          section.id,
          createHash('sha256').update(section.outerHTML).digest('hex'),
        ]),
      );

    expect(captureChapters()).toMatchInlineSnapshot(`
      {
        "amalfi": "9041236577c292df8fda9e3b475ab741c3c16c89a7808a7864b18fa9bf05db8c",
        "creazione": "c7926420e06bf34d6ab806d5ecb84ba0b7e4191534cd8aae80594eb63165db45",
        "da-vinci": "4fc685fffbb7176bc0a4c69a3d16992de38ead3ebb6f89e590c733e58b025de5",
        "epilogo": "975236e8077ed9e3f82d58371516b4dba856ecfd63295da96db8219a11f3fc2f",
        "napoli": "fe386edf195007b3406df470e43540c56afb35772272424e2c39e6f461d7d420",
        "palermo": "048de713fce7cbb58791af94e7502a7e67b9b0652f21222fc3922085f07db7f5",
        "roma": "aa184fb5af1df7a23900f3445dbd07a69baf4546baa7848a630ca73d3b9d3b6d",
        "sicilia": "3babb5d01005846133dbf6b810f3c53cb83ad567aed2f867e00cc73ae001646d",
        "venezia": "8eb1dc7548f72ed7cf12a43fe4653bf62ab58fe5a9ae4dbb865c1da3b387576b",
      }
    `);

    for (const label of [
      'Ativar Malha Áurea · φ 1.618',
      'II. Jônico',
      'III. Coríntio',
      'II. Fontana di Trevi',
      'III. Trastevere',
      'Traçar Esfera Inscrita',
      'Aproximar o Instante',
      '485°C · Forno a Lenha',
      '90s · Perfeição',
      'Sem Pressa · A Mesa',
      "Ver Abaixo da Linha d'Água",
      'II. Ponte di Rialto',
      'III. Calli & Canais',
      'Linha de Empuxo · Estacas',
      'Curvas de Nível',
      'II. Riserva dello Zingaro',
      'III. Scala dei Turchi',
      'Abrir Nota de Margem',
      'Traçado de Compasso',
      'Sim',
    ]) {
      fireEvent.click(screen.getByRole('button', { name: label }));
    }

    expect(captureChapters()).toMatchInlineSnapshot(`
      {
        "amalfi": "f6d34a11226b9b7b9b3b9de1d1f3a519f3e71e036e6b8db9eaa4ca2f1183b469",
        "creazione": "41f545c1787294df198957bf4462faca949b86050d5a348f824f8b677f1ed317",
        "da-vinci": "90f9f7d323e0684ac0c1eed075ead0c36bf86e9ed810ff6d0c2e9dbade8f1707",
        "epilogo": "bab1036e389bd8834e52b11d61c6fd76f649095ba0c1ff6d1301428972fbf41e",
        "napoli": "a7d6e1c1402dec7957c6920e8e214457b16d2391607d77ea371c6b507c7cba97",
        "palermo": "f067cb8d909a76dafc7928b6eeed8c7f2ccbecd86324883688cd630f74d7eb76",
        "roma": "672d015a40e3996826dfb7fd984c5f9c42d7ab59e51458ecc4c87efd9ef9aa5a",
        "sicilia": "8a3ab2a092707021c8eb777de7e6a8eaf07bba6da87b1b9012a80d86d9dd776f",
        "venezia": "1940ab6f1742ba6c717c869aee4fa38dd86a8b6ae0dcef1b2f2ad613277fe901",
      }
    `);
  });

  it('does not redraw static chapter trees for reading-progress updates', async () => {
    await renderReadyApp({ reducedMotion: true });
    fireEvent.click(screen.getByRole('button', { name: 'III. Coríntio' }));
    const rendersBeforeScroll = vi.mocked(TavolaIIRoma).mock.calls.length;
    const progressTrigger = mocks.capturedScrollTriggers.find(
      (vars) => vars.trigger === screen.getByRole('main'),
    );

    for (const progress of [0.1, 0.2, 0.3]) {
      act(() => {
        (progressTrigger?.onUpdate as (self: { progress: number }) => void)({ progress });
      });
    }

    expect(screen.getByTestId('codex-scroll-progress')).toHaveStyle({ width: '30%' });
    expect(screen.getByRole('button', { name: 'III. Coríntio' })).toHaveAttribute(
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

    expect(screen.getByRole('status', { name: /Carregando Codex Italiae/i })).toBeInTheDocument();
    expect(screen.getByTestId('preloader-compass')).toBeInTheDocument();
    expect(screen.queryByRole('main')).not.toBeInTheDocument();

    await act(async () => {
      resolvePreload({ loaded: ALL_PRELOAD_IMAGES.length, failed: 0, timedOut: false });
      await Promise.resolve();
      await Promise.resolve();
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(600);
    });

    expect(screen.queryByTestId('preloader-compass')).not.toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(mocks.gsapRegisterPluginMock).toHaveBeenCalled();
    expect(mocks.gsapRegisterPluginMock).toHaveBeenCalledWith(ScrollTrigger);
    expect(mocks.gsapContextSpy).toHaveBeenCalledTimes(1);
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

  it('renders all 8 chapter sections in sequence and keeps dot VIII locked initially', async () => {
    const { container } = await renderReadyApp({ withSvgLength: true });

    const main = screen.getByRole('main');
    const sections = Array.from(main.querySelectorAll(':scope > section'));
    expect(sections.map((section) => section.id)).toEqual(CHAPTERS.map((chapter) => chapter.slug));
    expect(container.querySelector('#firenze')).not.toBeInTheDocument();

    const creazioneEl = container.querySelector('#creazione');
    expect(creazioneEl).toBeInTheDocument();
    expect(creazioneEl?.previousElementSibling?.id).toBe('roma');
    expect(creazioneEl?.nextElementSibling?.id).toBe('napoli');

    const header = container.querySelector('header[data-theme]') as HTMLElement;
    expect(header).toBeInTheDocument();
    expect(header).toHaveTextContent('CODEX · ITALIA');
    expect(header).toHaveTextContent('TAVOLA I / VIII');
    expect(header).toHaveAttribute('data-theme', 'light');

    const epilogueDot = screen.getByRole('button', { name: 'VIII · Epílogo' });
    expect(epilogueDot).toBeDisabled();

    // SVG architectural paths are prepared and animated when getTotalLength is supported
    expect(mocks.gsapSetMock).toHaveBeenCalled();
    expect(mocks.gsapToMock).toHaveBeenCalled();

    // Smooth scroll controls wire CTA and unlocked chapter dots
    fireEvent.click(screen.getByRole('button', { name: /Iniciar Caderno/i }));
    expect(mocks.lenisScrollToMock).toHaveBeenCalledWith('#roma');

    fireEvent.click(screen.getByRole('button', { name: 'III · Napoli' }));
    expect(mocks.lenisScrollToMock).toHaveBeenCalledWith('#napoli');

    fireEvent.click(screen.getByRole('button', { name: 'IV · Venezia' }));
    expect(mocks.lenisScrollToMock).toHaveBeenCalledWith('#venezia');

    fireEvent.click(screen.getByRole('button', { name: 'VI · Sicilia' }));
    expect(mocks.lenisScrollToMock).toHaveBeenCalledWith('#sicilia');

    expect(container.querySelector('#da-vinci')).toBeInTheDocument();
    expect(container.querySelector('#sicilia')).toBeInTheDocument();
    expect(container.querySelector('#palermo')).toBeInTheDocument();
    expect(container.querySelector('#epilogo')).toBeInTheDocument();
  });

  it('tracks active chapters via ScrollTrigger, unlocks dot VIII at Palermo, and switches chrome to dark at Epílogo', async () => {
    const { container } = await renderReadyApp();

    const heroEl = container.querySelector('#da-vinci');
    const romaEl = container.querySelector('#roma');
    const palermoEl = container.querySelector('#palermo');
    const epilogoEl = container.querySelector('#epilogo');
    const mainEl = screen.getByRole('main');

    const heroTrigger = mocks.capturedScrollTriggers.find(
      (vars) => vars.trigger === heroEl && typeof vars.onUpdate === 'function',
    );
    const romaTrigger = mocks.capturedScrollTriggers.find(
      (vars) => vars.trigger === romaEl && typeof vars.onEnterBack === 'function',
    );
    const palermoTrigger = mocks.capturedScrollTriggers.find(
      (vars) => vars.trigger === palermoEl && typeof vars.onEnter === 'function',
    );
    const epilogoTrigger = mocks.capturedScrollTriggers.find(
      (vars) => vars.trigger === epilogoEl && typeof vars.onEnter === 'function',
    );
    const globalProgressTrigger = mocks.capturedScrollTriggers.find(
      (vars) => vars.trigger === mainEl && typeof vars.onUpdate === 'function',
    );

    expect(heroTrigger).toBeDefined();
    expect(romaTrigger).toBeDefined();
    expect(palermoTrigger).toBeDefined();
    expect(epilogoTrigger).toBeDefined();
    expect(globalProgressTrigger).toBeDefined();

    act(() => {
      (heroTrigger?.onUpdate as (self: { progress: number }) => void)({ progress: 0.45 });
      (globalProgressTrigger?.onUpdate as (self: { progress: number }) => void)({ progress: 0.72 });
      (palermoTrigger?.onEnter as () => void)();
    });

    const header = container.querySelector('header[data-theme]') as HTMLElement;
    expect(header).toBeInTheDocument();
    expect(header).toHaveTextContent('TAVOLA VII / VIII');
    expect(header).toHaveAttribute('data-theme', 'light');
    expect(screen.getByTestId('codex-scroll-progress')).toHaveStyle({ width: '72%' });

    const epilogueDot = screen.getByRole('button', { name: 'VIII · Epílogo' });
    expect(epilogueDot).toBeEnabled();

    // Scrolling back up to Roma keeps dot VIII permanently unlocked
    act(() => {
      (romaTrigger?.onEnterBack as () => void)();
    });
    expect(header).toHaveTextContent('TAVOLA II / VIII');
    expect(epilogueDot).toBeEnabled();

    act(() => {
      (epilogoTrigger?.onEnter as () => void)();
    });

    expect(header).toHaveTextContent('TAVOLA VIII / VIII');
    expect(header).toHaveAttribute('data-theme', 'dark');

    fireEvent.click(epilogueDot);
    expect(mocks.lenisScrollToMock).toHaveBeenCalledWith('#epilogo');
  });

  it('handles runaway Não dodges and reveals PROJETO APROVADO with Bruno Vidotto and Março 2027 on Sim', async () => {
    await renderReadyApp();

    const naoButton = screen.getByRole('button', { name: 'Não' });
    fireEvent.pointerDown(naoButton);

    const footnote = screen.getByTestId('dodge-footnote');
    expect(footnote).toHaveTextContent(PERSONAL_CONFIG.dodgeFootnotes[0]);
    expect(screen.queryByTestId('projeto-aprovado-plate')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Sim' }));

    const plate = screen.getByTestId('projeto-aprovado-plate');
    expect(plate).toBeInTheDocument();
    expect(screen.getByText('PROJETO APROVADO')).toBeInTheDocument();
    expect(screen.getByText('Bruno Vidotto')).toBeInTheDocument();
    expect(screen.getByText('— Bruno Vidotto')).toBeInTheDocument();
    expect(screen.getByText('Março 2027')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Rever o Caderno/i }));
    expect(mocks.lenisScrollToMock).toHaveBeenCalledWith(0);
  });

  it('skips GSAP motion tweens under prefers-reduced-motion while keeping tracking active and reverting on unmount', async () => {
    const { unmount } = await renderReadyApp({ reducedMotion: true });

    expect(mocks.gsapContextSpy).toHaveBeenCalledTimes(1);
    expect(mocks.gsapFromMock).not.toHaveBeenCalled();
    expect(mocks.gsapFromToMock).not.toHaveBeenCalled();
    expect(mocks.gsapToMock).not.toHaveBeenCalled();
    expect(mocks.scrollTriggerCreateSpy).toHaveBeenCalled();

    unmount();
    expect(mocks.contextRevertMock).toHaveBeenCalledTimes(1);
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
