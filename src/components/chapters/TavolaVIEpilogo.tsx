import {
  type CSSProperties,
  type JSX,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import { CHAPTERS } from '../../content/chapters';
import { PERSONAL_CONFIG } from '../../content/personal';
import { prefersReducedMotion } from '../../lib/reducedMotion';
import { type Rect, computeRunawayPosition } from '../../lib/runawayPosition';
import { CHAPTER_IMAGES } from '../../content/chapters';
import { CelebrationCanvas } from '../CelebrationCanvas';
import { BoardingPass } from '../epilogo/BoardingPass';
import { HandwrittenReveal } from '../album/HandwrittenReveal';
import { Polaroid } from '../album/Polaroid';

export interface TavolaVIEpilogoProps {
  onReplay: () => void;
}

interface Point {
  x: number;
  y: number;
}

interface ArenaGeometry {
  arenaWidth: number;
  arenaHeight: number;
  buttonWidth: number;
  buttonHeight: number;
  avoidRect: Rect;
  currentPos: Point;
}

const CHAPTER_VI = CHAPTERS[5];
const DEFAULT_ARENA_WIDTH = 360;
const DEFAULT_ARENA_HEIGHT = 240;
const DEFAULT_BUTTON_WIDTH = 110;
const DEFAULT_BUTTON_HEIGHT = 46;

function measurePositiveRect(el: HTMLElement | null): DOMRect | null {
  if (!el) {
    return null;
  }
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 ? rect : null;
}

function readMeasuredSize(
  rect: DOMRect | null,
  fallbackWidth: number,
  fallbackHeight: number,
): { width: number; height: number } {
  return rect
    ? { width: rect.width, height: rect.height }
    : { width: fallbackWidth, height: fallbackHeight };
}

function toRelativeRect(
  childRect: DOMRect | null,
  arenaRect: DOMRect | null,
  fallback: Rect,
): Rect {
  if (childRect && arenaRect) {
    return {
      x: childRect.left - arenaRect.left,
      y: childRect.top - arenaRect.top,
      width: childRect.width,
      height: childRect.height,
    };
  }
  return fallback;
}

function resolveArenaGeometry(
  arenaEl: HTMLDivElement | null,
  simEl: HTMLButtonElement | null,
  naoEl: HTMLButtonElement | null,
  currentNaoPos: Point | null,
): ArenaGeometry {
  const arenaRect = measurePositiveRect(arenaEl);
  const simRect = measurePositiveRect(simEl);
  const naoRect = measurePositiveRect(naoEl);

  const arenaSize = readMeasuredSize(arenaRect, DEFAULT_ARENA_WIDTH, DEFAULT_ARENA_HEIGHT);
  const simSize = readMeasuredSize(simRect, DEFAULT_BUTTON_WIDTH, DEFAULT_BUTTON_HEIGHT);
  const naoSize = readMeasuredSize(naoRect, DEFAULT_BUTTON_WIDTH, DEFAULT_BUTTON_HEIGHT);

  const avoidRect = toRelativeRect(simRect, arenaRect, {
    x: arenaSize.width / 2 - 120,
    y: arenaSize.height / 2 - simSize.height / 2,
    width: simSize.width,
    height: simSize.height,
  });

  const measuredNaoPos = toRelativeRect(naoRect, arenaRect, {
    x: arenaSize.width / 2 + 16,
    y: arenaSize.height / 2 - naoSize.height / 2,
    width: naoSize.width,
    height: naoSize.height,
  });

  return {
    arenaWidth: arenaSize.width,
    arenaHeight: arenaSize.height,
    buttonWidth: naoSize.width,
    buttonHeight: naoSize.height,
    avoidRect,
    currentPos: currentNaoPos ?? { x: measuredNaoPos.x, y: measuredNaoPos.y },
  };
}

function getDodgeFootnote(dodgeCount: number): string | null {
  if (dodgeCount <= 0) {
    return null;
  }
  const index = (dodgeCount - 1) % PERSONAL_CONFIG.dodgeQuips.length;
  return PERSONAL_CONFIG.dodgeQuips[index];
}

function buildNaoButtonStyle(
  naoPos: Point | null,
  reducedMotion: boolean,
  dodgeCount: number,
): CSSProperties {
  const transitionDuration = reducedMotion ? '0ms' : '260ms';
  const scale = Math.max(0.6, 1 - 0.07 * dodgeCount);
  const base = {
    transform: `scale(${scale})`,
    transitionDuration,
  } as CSSProperties;
  if (naoPos) {
    return { ...base, left: `${naoPos.x}px`, top: `${naoPos.y}px` };
  }
  return { ...base, left: 'calc(50% + 14px)', top: 'calc(50% - 23px)' };
}

function isDuplicateTouchStart(lastTouchTs: number, timeStamp: number): boolean {
  return lastTouchTs >= 0 && Math.abs(timeStamp - lastTouchTs) < 80;
}

function useNaoPressHandlers(onDodge: () => void) {
  const pressStateRef = useRef<{ awaitingClick: boolean; lastTouchPointerTimestamp: number }>({
    awaitingClick: false,
    lastTouchPointerTimestamp: -1,
  });

  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>): void => {
    pressStateRef.current.awaitingClick = true;
    if (event.pointerType === 'touch') {
      pressStateRef.current.lastTouchPointerTimestamp = event.timeStamp;
    }
    onDodge();
  };

  const onPointerCancel = (): void => {
    pressStateRef.current.awaitingClick = false;
  };

  const onTouchStart = (timeStamp: number): void => {
    const lastTouchTs = pressStateRef.current.lastTouchPointerTimestamp;
    pressStateRef.current.lastTouchPointerTimestamp = -1;
    if (isDuplicateTouchStart(lastTouchTs, timeStamp)) {
      return;
    }
    pressStateRef.current.awaitingClick = true;
    onDodge();
  };

  const onClick = (event: ReactMouseEvent<HTMLButtonElement>): void => {
    event.preventDefault();
    const shouldSkipFollowUpClick = pressStateRef.current.awaitingClick && event.detail > 0;
    pressStateRef.current.awaitingClick = false;
    if (!shouldSkipFollowUpClick) {
      onDodge();
    }
  };

  return { onPointerDown, onPointerCancel, onTouchStart, onClick };
}

/**
 * Tavola VI (Epílogo): the album's surprise ending — the runaway "não…" arena,
 * the Sim!!! acceptance with confetti, and the family boarding pass.
 */
const QUESTION_PARTS = (
  <>
    vocês topam conhecer a{' '}
    <u className="text-[var(--color-green-album)] no-underline">
      {PERSONAL_CONFIG.questionHighlight}
    </u>{' '}
    com a gente?
  </>
);

export function TavolaVIEpilogo({ onReplay }: TavolaVIEpilogoProps): JSX.Element {
  const [accepted, setAccepted] = useState(false);
  const [dodgeCount, setDodgeCount] = useState(0);
  const [naoPos, setNaoPos] = useState<Point | null>(null);

  const arenaRef = useRef<HTMLDivElement | null>(null);
  const ticketRef = useRef<HTMLDivElement | null>(null);
  const simButtonRef = useRef<HTMLButtonElement | null>(null);
  const naoButtonRef = useRef<HTMLButtonElement | null>(null);

  const handleDodge = (): void => {
    const geometry = resolveArenaGeometry(
      arenaRef.current,
      simButtonRef.current,
      naoButtonRef.current,
      naoPos,
    );
    const nextPos = computeRunawayPosition({
      arenaWidth: geometry.arenaWidth,
      arenaHeight: geometry.arenaHeight,
      buttonWidth: geometry.buttonWidth,
      buttonHeight: geometry.buttonHeight,
      avoidRect: geometry.avoidRect,
      currentPos: geometry.currentPos,
      padding: 12,
      avoidMargin: 12,
      minMove: 48,
    });

    setNaoPos(nextPos);
    setDodgeCount((count) => count + 1);
  };

  useEffect(() => {
    if (accepted) {
      ticketRef.current?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
    }
  }, [accepted]);

  const footnote = getDodgeFootnote(dodgeCount);
  const naoStyle = buildNaoButtonStyle(naoPos, prefersReducedMotion(), dodgeCount);
  const pressHandlers = useNaoPressHandlers(handleDodge);
  const hoverDodge = (): void => {
    if (typeof window.matchMedia === 'function' && window.matchMedia('(hover: hover)').matches) {
      handleDodge();
    }
  };
  const onDodgeHover = hoverDodge;
  const hoverAllowed = () =>
    typeof window.matchMedia === 'function' && window.matchMedia('(hover: hover)').matches;

  return (
    <section
      id={CHAPTER_VI.slug}
      aria-labelledby="epilogo-heading"
      data-state={accepted ? 'approved' : 'invite'}
      className="album-paper relative flex min-h-[100svh] w-full flex-col px-4 py-10 text-[var(--color-ink-album)] sm:px-8 sm:py-16"
    >
      <div className="relative mx-auto flex w-full max-w-[430px] flex-1 flex-col items-center">
        <div className="grid w-full grid-cols-2 gap-4">
          <Polaroid
            image={CHAPTER_IMAGES.epilogoTrevi}
            alt="Fonte de Trevi"
            size="sm"
            tilt={-8}
            caption="a moedinha"
            dropGroup="epilogo"
          />
          <Polaroid
            image={CHAPTER_IMAGES.epilogoGelato}
            alt="Gelato na rua de Veneza"
            size="sm"
            tilt={6}
            tape="pink"
            caption="gelato todo dia"
            dropGroup="epilogo"
          />
        </div>
        <svg
          aria-hidden="true"
          width="54"
          height="54"
          viewBox="0 0 60 60"
          className="absolute -top-1 left-1/2 -translate-x-1/2"
        >
          <path
            d="M30 5 L35 24 L55 25 L39 36 L45 55 L30 43 L15 55 L21 36 L5 25 L25 24Z"
            fill="#f2c94c"
            stroke="#3b2f22"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>

        <div className="epilogo-note ruled-paper relative mt-6 w-full -rotate-[1.2deg]">
          <span aria-hidden="true" className="tape tape--yellow" />
          <HandwrittenReveal
            as="h2"
            id="epilogo-heading"
            text={PERSONAL_CONFIG.namesLine}
            play={true}
            delayMs={300}
            className="font-hand text-3xl leading-[1.1] text-[var(--color-ink-album)]"
          />
          <HandwrittenReveal
            as="p"
            text={QUESTION_PARTS}
            play={true}
            delayMs={2200}
            durationMs={2000}
            className="font-brush mt-2 text-[clamp(2.2rem,11vw,2.9rem)] leading-[0.95] text-[var(--color-tomato-album)]"
          />
          {!accepted && (
            <div
              ref={arenaRef}
              data-testid="epilogo-arena"
              role="group"
              aria-label="Resposta ao convite para a Itália"
              className="relative mt-3 h-[190px] w-full"
            >
              <button
                ref={simButtonRef}
                data-testid="sim-blob"
                type="button"
                onClick={() => setAccepted(true)}
                className="animate-blob absolute top-[4px] left-0 h-[105px] w-[200px] cursor-pointer"
              >
                <svg
                  viewBox="0 0 230 120"
                  className="absolute inset-0 h-full w-full"
                  aria-hidden="true"
                >
                  <path
                    d="M20 62 C 18 25, 70 12, 118 14 C 170 15, 214 30, 212 62 C 210 96, 160 108, 112 106 C 60 104, 22 96, 20 62Z"
                    fill="#c0392b"
                  />
                  <path
                    className="ring-draw"
                    d="M14 58 C 12 18, 80 4, 125 8 C 180 12, 226 30, 220 66 C 214 104, 150 116, 100 112 C 50 108, 8 92, 18 50"
                    fill="none"
                    stroke="#f2c94c"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="font-brush absolute inset-0 flex items-center justify-center text-5xl text-white">
                  {PERSONAL_CONFIG.simLabel}
                </span>
              </button>
              <span
                aria-hidden="true"
                className="font-hand absolute top-[116px] left-10 -rotate-[5deg] text-3xl text-[var(--color-blue)]"
              >
                {PERSONAL_CONFIG.simHint}
              </span>
              <button
                ref={naoButtonRef}
                data-testid="nao-button"
                type="button"
                onMouseEnter={hoverAllowed() ? onDodgeHover : undefined}
                onPointerDown={pressHandlers.onPointerDown}
                onPointerCancel={pressHandlers.onPointerCancel}
                onTouchStart={(event) => pressHandlers.onTouchStart(event.timeStamp)}
                onClick={pressHandlers.onClick}
                style={naoStyle}
                className="absolute touch-none rounded-full border-2 border-dashed border-[var(--color-ink-muted-album)] bg-[var(--color-note)] min-h-[48px] px-4 py-1 font-body text-lg font-bold text-[var(--color-ink-muted-album)] transition-[left,top,transform] duration-200 whitespace-nowrap select-none cursor-pointer"
              >
                {PERSONAL_CONFIG.naoLabel}
              </button>
              <p
                data-testid="dodge-footnote"
                aria-live="polite"
                className="absolute top-[152px] right-0 left-0 text-center font-body text-lg font-semibold text-[var(--color-tomato-album)] transition-opacity duration-200"
              >
                {footnote ?? ''}
              </p>
            </div>
          )}
        </div>

        {accepted && (
          <>
            <span className="stamp-slam absolute top-[120px] left-1/2 z-10 -translate-x-1/2 rounded-xl border-[5px] border-[var(--color-tomato-album)] px-4 font-brush text-4xl whitespace-nowrap text-[var(--color-tomato-album)] mix-blend-multiply">
              {PERSONAL_CONFIG.stampLabel}
            </span>
            {!prefersReducedMotion() && (
              <div
                className="pointer-events-none absolute inset-0 overflow-hidden"
                aria-hidden="true"
              >
                <CelebrationCanvas />
              </div>
            )}
            <svg aria-hidden="true" viewBox="0 0 110 60" className="plane-fly h-[60px] w-[110px]">
              <path
                d="M5 30 L100 22 L105 30 L100 38Z M45 28 L70 2 L80 2 L65 28Z M45 32 L70 58 L80 58 L65 32Z M10 30 L4 14 L14 14 L24 28Z"
                fill="#fff"
                stroke="#3b2f22"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
            </svg>
          </>
        )}

        <div className="mt-6 grid w-full grid-cols-2 gap-4">
          <Polaroid
            image={CHAPTER_IMAGES.epilogoCarbonara}
            alt="Carbonara no prato"
            size="sm"
            tilt={5}
            caption="carbonara!"
            dropGroup="epilogo"
          />
          <Polaroid
            image={CHAPTER_IMAGES.epilogoCanal}
            alt="Canal de Veneza com igreja ao fundo"
            size="sm"
            tilt={-6}
            tape="green"
            caption="Veneza"
            dropGroup="epilogo"
          />
        </div>
        <svg aria-hidden="true" width="64" height="58" viewBox="0 0 90 80" className="mt-4">
          <path
            d="M45 70 C 10 45, 0 20, 22 12 C 35 8, 43 18, 45 26 C 47 18, 55 8, 68 12 C 90 20, 80 45, 45 70Z"
            fill="none"
            stroke="#c0392b"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>

        {accepted && (
          <div ref={ticketRef} className="epilogo-ticket z-10 mt-6 w-full">
            <BoardingPass pass={PERSONAL_CONFIG.boardingPass} />
            <button type="button" onClick={onReplay} className="btn-sketch mx-auto mt-4 block">
              {PERSONAL_CONFIG.replayLabel}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
