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
import { CelebrationCanvas } from '../CelebrationCanvas';
import { ItinerarySchematic } from '../svg/ItinerarySchematic';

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

const PASS_ROWS = PERSONAL_CONFIG.boardingPass.rows;
const PASS_FLIGHTS = 'Sai de São Paulo em 18 de fevereiro · volta a São Paulo em 1º de março';
const PASS_STATUS = 'VIAGEM CONFIRMADA';
const PASS_QUOTE = 'Da Praça São Pedro ao gelato, o melhor da viagem é ir junto.';
const PASS_EYEBROW = 'A parte que não cabe no álbum';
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

function ActRevealIntro(): JSX.Element {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-8 text-center">
      <p className="codex-eyebrow text-[var(--color-ochre)]">{PASS_EYEBROW}</p>

      <h2
        id="tavola-viii-heading"
        className="font-display text-[clamp(3rem,8vw,5.75rem)] leading-[0.98] tracking-[-0.01em] text-[var(--color-ceremony-text)]"
      >
        {PERSONAL_CONFIG.namesLine}
      </h2>

      <div className="flex max-w-2xl flex-col gap-5 font-serif-italic text-[clamp(1.25rem,2.15vw,1.6rem)] leading-[1.58] text-[var(--color-ceremony-text)]">
        {PASS_PARAGRAPHS.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      <div className="w-full max-w-3xl border border-[var(--color-rule-reverse)] bg-[var(--color-ceremony)]/65 px-4 py-6 sm:px-8">
        <ItinerarySchematic />
      </div>
    </div>
  );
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

function buildNaoButtonStyle(naoPos: Point | null, reducedMotion: boolean): CSSProperties {
  const transitionDuration = reducedMotion ? '0ms' : '260ms';
  if (naoPos) {
    return {
      left: `${naoPos.x}px`,
      top: `${naoPos.y}px`,
      transitionDuration,
    };
  }
  return {
    left: 'calc(50% + 14px)',
    top: 'calc(50% - 23px)',
    transitionDuration,
  };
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
  const naoStyle = buildNaoButtonStyle(naoPos, prefersReducedMotion());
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
        data-testid="invite-arena"
        role="group"
        aria-label="Resposta ao convite para a Itália"
        onMouseMove={handleArenaMouseMove}
        className="relative h-[240px] w-full max-w-[640px] overflow-hidden border border-[var(--color-rule-reverse)] bg-[var(--color-ceremony)]/70"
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
          type="button"
          onClick={onAccept}
          style={{
            left: 'calc(50% - 66px)',
            top: '50%',
            transform: `translate(-50%, -50%) scale(${simScale})`,
          }}
          className="btn-framed-ochre absolute z-10 min-w-[106px]"
        >
          {PERSONAL_CONFIG.simLabel}
        </button>

        <button
          ref={naoButtonRef}
          type="button"
          onMouseEnter={onDodge}
          onPointerDown={pressHandlers.onPointerDown}
          onPointerCancel={pressHandlers.onPointerCancel}
          onTouchStart={(event) => pressHandlers.onTouchStart(event.timeStamp)}
          onClick={pressHandlers.onClick}
          style={naoStyle}
          className="absolute z-10 inline-flex min-w-[106px] touch-none items-center justify-center rounded-[2px] border border-[var(--color-parchment)]/80 bg-transparent px-7 py-3.5 font-sans text-[0.8125rem] leading-none font-medium tracking-[0.08em] uppercase text-[var(--color-ceremony-text)] transition-[left,top,border-color,color] ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[var(--color-ochre)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-ochre)] cursor-pointer"
        >
          {PERSONAL_CONFIG.naoLabel}
        </button>
      </div>

      <p
        data-testid="dodge-footnote"
        aria-live="polite"
        className="min-h-[1.5rem] font-serif-italic text-base text-[var(--color-ochre)]"
      >
        {footnote ?? 'Escolha com o coração.'}
      </p>
    </div>
  );
}

interface PlateField {
  readonly label: string;
  readonly value: string;
}

function buildApprovalFields(): readonly PlateField[] {
  return [
    { label: 'Datas', value: PASS_ROWS[1].value },
    { label: 'Duração', value: `${PERSONAL_CONFIG.totalDays} dias` },
    { label: 'Voos', value: PASS_FLIGHTS },
    {
      label: 'Viajantes',
      value: `${PERSONAL_CONFIG.travellers.slice(0, -1).join(', ')} e ${PERSONAL_CONFIG.travellers[PERSONAL_CONFIG.travellers.length - 1]}`,
    },
    { label: 'Assinatura', value: PERSONAL_CONFIG.senderName },
    { label: 'Fase I', value: PASS_ROWS[2].label + ' · ' + PASS_ROWS[2].value },
    { label: 'Fase II', value: PASS_ROWS[3].label + ' · ' + PASS_ROWS[3].value },
  ];
}

function ActApprovedPlate({ onReplay }: TavolaVIEpilogoProps): JSX.Element {
  const fields = buildApprovalFields();

  return (
    <div className="relative flex w-full items-center justify-center py-4 sm:py-8">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <CelebrationCanvas />
      </div>

      <article
        data-testid="projeto-aprovado-plate"
        aria-label="Postal final Projeto Aprovado"
        className="relative z-10 w-full max-w-3xl border border-[var(--color-ink)] bg-[var(--color-parchment)] p-2.5 text-[var(--color-ink)] sm:p-3.5"
      >
        <div className="flex flex-col gap-7 border border-[var(--color-ink)]/75 px-5 py-8 sm:px-10 sm:py-11">
          {/* Top stamp & title block header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-rule)] pb-5">
            <div className="flex flex-col gap-1.5">
              <span className="codex-eyebrow text-[var(--color-ink-muted)]">
                POSTAL FINAL · QUADRO TÉCNICO
              </span>
              <h2
                id="tavola-viii-heading"
                className="font-display text-[clamp(2rem,4.5vw,3.35rem)] leading-[1.02] tracking-[-0.01em] uppercase text-[var(--color-ink-display)]"
              >
                {PERSONAL_CONFIG.boardingPass.title}
              </h2>
            </div>

            <div className="inline-flex items-center border-2 border-[var(--color-sienna)] px-3.5 py-2 font-sans text-xs font-medium tracking-[0.14em] uppercase text-[var(--color-sienna)]">
              {PERSONAL_CONFIG.stampLabel}
            </div>
          </div>

          {/* Formal architectural specification grid */}
          <dl className="grid grid-cols-1 gap-x-8 gap-y-4 border-b border-[var(--color-rule)] pb-6 sm:grid-cols-2">
            {fields.map((field) => (
              <div
                key={field.label}
                className="flex flex-col gap-1 border-b border-[var(--color-rule-soft)] pb-2.5"
              >
                <dt className="codex-eyebrow text-[var(--color-ink-muted)]">{field.label}</dt>
                <dd className="font-sans text-sm font-medium text-[var(--color-ink)]">
                  {field.value}
                </dd>
              </div>
            ))}
            <div className="flex flex-col gap-1 border-b border-[var(--color-rule-soft)] pb-2.5 sm:col-span-2">
              <dt className="codex-eyebrow text-[var(--color-ink-muted)]">Status</dt>
              <dd className="font-sans text-sm font-medium text-[var(--color-sienna)]">
                {PASS_STATUS}
              </dd>
            </div>
          </dl>

          {/* Personal handwritten closing note & signature */}
          <blockquote className="flex flex-col gap-3 text-center sm:px-4">
            <p className="font-signature text-[clamp(1.15rem,2.1vw,1.45rem)] leading-[1.6] text-[var(--color-ink)]">
              {PASS_QUOTE}
            </p>
            <footer className="font-signature text-lg text-[var(--color-sienna)]">
              — {PERSONAL_CONFIG.senderName}
            </footer>
          </blockquote>

          <div className="flex justify-center pt-2">
            <button type="button" onClick={onReplay} className="btn-framed">
              {PERSONAL_CONFIG.replayLabel}
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}

/**
 * Tavola VI (Epílogo): ceremonial charcoal surprise reveal for the family, bounded
 * runaway "Não" arena safe across desktop & mobile touch, and formal parchment
 * "Projeto Aprovado" architectural title block on acceptance.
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
          <span className="codex-eyebrow text-[var(--color-ochre)]">{CHAPTER_VI.navLabel}</span>
          <span className="codex-eyebrow text-[var(--color-ceremony-text)]/70">
            {CHAPTER_VI.navLabel}
          </span>
        </header>

        {accepted ? (
          <ActApprovedPlate onReplay={onReplay} />
        ) : (
          <div className="my-auto flex flex-col gap-12">
            <ActRevealIntro />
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
          <span className="codex-eyebrow text-[var(--color-ochre)]">
            {PASS_ROWS[1].value} · {PERSONAL_CONFIG.totalDays} DIAS
          </span>
        </footer>
      </div>
    </section>
  );
}
