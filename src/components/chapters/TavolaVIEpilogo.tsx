import {
  type CSSProperties,
  type JSX,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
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
import { StickyNote } from '../album/StickyNote';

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

const PASS_PARAGRAPHS = ['A gente guardou uma surpresa pra vocês no fim do álbum.'];
const CHAPTER_VI = CHAPTERS[5];
const DEFAULT_ARENA_WIDTH = 360;
const DEFAULT_ARENA_HEIGHT = 240;
const DEFAULT_BUTTON_WIDTH = 110;
const DEFAULT_BUTTON_HEIGHT = 46;
const PROXIMITY_THRESHOLD_PX = 24;

function isPointerNearButton(
  clientX: number,
  clientY: number,
  buttonRect: Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom' | 'width' | 'height'>,
  thresholdPx: number,
): boolean {
  if (buttonRect.width <= 0 || buttonRect.height <= 0) {
    return false;
  }
  const dx = Math.max(buttonRect.left - clientX, 0, clientX - buttonRect.right);
  const dy = Math.max(buttonRect.top - clientY, 0, clientY - buttonRect.bottom);
  return Math.hypot(dx, dy) <= thresholdPx;
}

function getLogicalButtonRect(
  arenaEl: HTMLDivElement,
  naoEl: HTMLButtonElement,
  naoPos: Point | null,
): Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom' | 'width' | 'height'> {
  const arenaRect = arenaEl.getBoundingClientRect();
  const naoRect = naoEl.getBoundingClientRect();

  if (naoPos === null || arenaRect.width <= 0 || naoRect.width <= 0) {
    return naoRect;
  }

  const left = arenaRect.left + naoPos.x;
  const top = arenaRect.top + naoPos.y;
  return {
    left,
    top,
    right: left + naoRect.width,
    bottom: top + naoRect.height,
    width: naoRect.width,
    height: naoRect.height,
  };
}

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

interface ActInviteArenaProps {
  dodgeCount: number;
  naoPos: Point | null;
  onAccept: () => void;
  onDodge: () => void;
  arenaRef: React.RefObject<HTMLDivElement | null>;
  simButtonRef: React.RefObject<HTMLButtonElement | null>;
  naoButtonRef: React.RefObject<HTMLButtonElement | null>;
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

function ActInviteArena({
  dodgeCount,
  naoPos,
  onAccept,
  onDodge,
  arenaRef,
  simButtonRef,
  naoButtonRef,
}: ActInviteArenaProps): JSX.Element {
  const pressHandlers = useNaoPressHandlers(onDodge);
  const simScale = Math.min(1.24, 1 + dodgeCount * 0.04);
  const naoStyle = buildNaoButtonStyle(naoPos, prefersReducedMotion(), dodgeCount);
  const footnote = getDodgeFootnote(dodgeCount);

  const handleArenaMouseMove = (event: ReactMouseEvent<HTMLDivElement>): void => {
    const arenaEl = arenaRef.current;
    const naoEl = naoButtonRef.current;
    if (!arenaEl || !naoEl) {
      return;
    }
    const targetRect = getLogicalButtonRect(arenaEl, naoEl, naoPos);
    if (isPointerNearButton(event.clientX, event.clientY, targetRect, PROXIMITY_THRESHOLD_PX)) {
      onDodge();
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-6 text-center">
      <p className="font-serif-italic text-[clamp(1.6rem,3.4vw,2.45rem)] leading-[1.2] text-[var(--color-ceremony-text)]">
        {PERSONAL_CONFIG.question}
      </p>

      <div
        ref={arenaRef}
        data-testid="epilogo-arena"
        role="group"
        aria-label="Resposta ao convite para a Itália"
        onMouseMove={handleArenaMouseMove}
        className="relative h-[190px] w-full overflow-hidden"
      >
        {/* Subtle drafting corner ticks */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2 left-2 h-2.5 w-2.5 border-t border-l border-[var(--color-ochre)]/45"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2 right-2 h-2.5 w-2.5 border-t border-r border-[var(--color-ochre)]/45"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 left-2 h-2.5 w-2.5 border-b border-l border-[var(--color-ochre)]/45"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2 bottom-2 h-2.5 w-2.5 border-r border-b border-[var(--color-ochre)]/45"
        />

        <button
          ref={simButtonRef}
          data-testid="sim-blob"
          type="button"
          onClick={onAccept}
          style={{
            left: 'calc(50% - 80px)',
            top: '50%',
            transform: `translate(-50%, -50%) scale(${simScale})`,
          }}
          className="btn-blob absolute z-10 min-w-[140px] animate-bob"
        >
          {PERSONAL_CONFIG.simLabel}
        </button>

        <button
          ref={naoButtonRef}
          data-testid="nao-button"
          type="button"
          onMouseEnter={onDodge}
          onPointerDown={pressHandlers.onPointerDown}
          onPointerCancel={pressHandlers.onPointerCancel}
          onTouchStart={(event) => pressHandlers.onTouchStart(event.timeStamp)}
          onClick={pressHandlers.onClick}
          style={naoStyle}
          className="absolute z-10 inline-flex min-w-[90px] touch-none items-center justify-center rounded-lg border-2 border-dashed border-[var(--color-ink-muted)] bg-transparent px-5 py-2.5 font-hand text-base text-[var(--color-ink-muted)] transition-[left,top,transform] ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
        >
          {PERSONAL_CONFIG.naoLabel}
        </button>
      </div>

      <p
        data-testid="dodge-footnote"
        aria-live="polite"
        className="min-h-[1.5rem] font-serif-italic text-base text-[var(--color-sienna)]"
      >
        {footnote ?? 'Escolha com o coração.'}
      </p>
    </div>
  );
}

function ActApprovedPlate({ onReplay }: TavolaVIEpilogoProps): JSX.Element {
  const reduced = prefersReducedMotion();
  return (
    <div className="relative flex w-full flex-col items-center gap-8 py-6">
      {!reduced && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <CelebrationCanvas />
        </div>
      )}
      <span className="stamp stamp--approved relative z-10 -rotate-6 border-4 border-[var(--color-basil)] px-6 py-3 font-brush text-4xl text-[var(--color-basil)]">
        {PERSONAL_CONFIG.stampLabel}
      </span>
      <svg aria-hidden="true" viewBox="0 0 110 60" className="plane-fly relative z-10 h-10 w-20">
        <path
          d="M5 30 L100 22 L105 30 L100 38Z M45 28 L70 2 L80 2 L65 28Z M45 32 L70 58 L80 58 L65 32Z M10 30 L4 14 L14 14 L24 28Z"
          fill="#fff"
          stroke="#3b2f22"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>
      <BoardingPass pass={PERSONAL_CONFIG.boardingPass} />
      <button type="button" onClick={onReplay} className="btn-sketch relative z-10">
        {PERSONAL_CONFIG.replayLabel}
      </button>
    </div>
  );
}

/**
 * Tavola VI (Epílogo): the album's surprise ending — the runaway "não…" arena,
 * the Sim!!! acceptance with confetti, and the family boarding pass.
 */
export function TavolaVIEpilogo({ onReplay }: TavolaVIEpilogoProps): JSX.Element {
  const [accepted, setAccepted] = useState(false);
  const [dodgeCount, setDodgeCount] = useState(0);
  const [naoPos, setNaoPos] = useState<Point | null>(null);

  const arenaRef = useRef<HTMLDivElement | null>(null);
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

  return (
    <section
      id={CHAPTER_VI.slug}
      aria-labelledby="tavola-viii-heading"
      data-state={accepted ? 'approved' : 'invite'}
      className="relative flex min-h-[100svh] w-full flex-col justify-between border-t border-[var(--color-rule-reverse)] bg-[var(--color-ceremony)] px-5 py-24 text-[var(--color-ceremony-text)] transition-colors duration-700 sm:px-8 sm:py-28 lg:px-12"
    >
      <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-between gap-14">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-rule-reverse)] pb-4">
          <span className="codex-eyebrow text-[var(--color-sienna)]">{CHAPTER_VI.navLabel}</span>
          <span className="codex-eyebrow text-[var(--color-ceremony-text)]/70">
            {CHAPTER_VI.navLabel}
          </span>
        </header>

        {accepted ? (
          <ActApprovedPlate onReplay={onReplay} />
        ) : (
          <div className="my-auto flex flex-col gap-12">
            <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-8 text-center">
              <div className="flex flex-wrap items-end justify-center gap-3 sm:gap-5">
                <Polaroid
                  image={CHAPTER_IMAGES.epilogoTrevi}
                  alt="Fontana di Trevi"
                  size="sm"
                  tilt={-5}
                  caption="Trevi"
                  dropGroup="epilogo"
                />
                <Polaroid
                  image={CHAPTER_IMAGES.epilogoGelato}
                  alt="Gelato"
                  size="sm"
                  tilt={4}
                  caption="Gelato!"
                  dropGroup="epilogo"
                />
                <Polaroid
                  image={CHAPTER_IMAGES.epilogoCarbonara}
                  alt="Carbonara"
                  size="sm"
                  tilt={-3}
                  caption="Carbonara"
                  dropGroup="epilogo"
                />
                <Polaroid
                  image={CHAPTER_IMAGES.epilogoCanal}
                  alt="Veneza"
                  size="sm"
                  tilt={5}
                  caption="Veneza"
                  dropGroup="epilogo"
                />
              </div>
              <StickyNote tilt={-1} className="max-w-md">
                <span className="font-hand">{PASS_PARAGRAPHS[0]}</span>
              </StickyNote>
              <HandwrittenReveal
                as="h2"
                id="epilogo-heading"
                text={PERSONAL_CONFIG.namesLine}
                play={true}
                className="font-brush text-[clamp(2.4rem,7vw,4.5rem)] leading-[1] text-[var(--color-ink)]"
              />
            </div>
            <ActInviteArena
              dodgeCount={dodgeCount}
              naoPos={naoPos}
              onAccept={() => setAccepted(true)}
              onDodge={handleDodge}
              arenaRef={arenaRef}
              simButtonRef={simButtonRef}
              naoButtonRef={naoButtonRef}
            />
          </div>
        )}

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-rule-reverse)] pt-4">
          <span className="codex-eyebrow text-[var(--color-ceremony-text)]/60">
            Nossa viagem pra Itália
          </span>
          <span className="codex-eyebrow text-[var(--color-sienna)]">
            {PERSONAL_CONFIG.boardingPass.rows[4].value} · 10 dias
          </span>
        </footer>
      </div>
    </section>
  );
}
