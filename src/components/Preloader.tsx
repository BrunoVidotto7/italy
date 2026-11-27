import { type JSX, useEffect, useRef, useState } from 'react';
import { preloadAssets } from '../lib/preloader';
import { prefersReducedMotion } from '../lib/reducedMotion';

export interface PreloaderProps {
  images: readonly { src: string; srcSet: string; sizes: string }[];
  onReady: () => void;
  timeoutMs?: number;
}

type CurtainPhase = 'loading' | 'exiting' | 'done';

const COMPASS_RADIUS = 68;
const COMPASS_CIRCUMFERENCE = 2 * Math.PI * COMPASS_RADIUS;
const CURTAIN_EXIT_MS = 500;
const PRELOAD_EVENT = 'codex.preload';

function getStatusLabel(percent: number): string {
  if (percent >= 100) {
    return 'ANDIAMO!';
  }
  if (percent >= 45) {
    return 'ESQUENTANDO O FORNO';
  }
  return 'PREPARANDO AS MALAS';
}

function useAssetPreload(
  images: readonly { src: string; srcSet: string; sizes: string }[],
  timeoutMs: number | undefined,
  onSettled: () => void,
): number {
  const [percent, setPercent] = useState(0);
  const onSettledRef = useRef(onSettled);

  useEffect(() => {
    onSettledRef.current = onSettled;
  }, [onSettled]);

  useEffect(() => {
    let cancelled = false;

    void preloadAssets({
      images,
      timeoutMs,
      onProgress: (nextPercent) => {
        if (!cancelled) {
          setPercent(nextPercent);
        }
      },
    }).then((result) => {
      if (cancelled) {
        return;
      }
      if (result.failed > 0 || result.timedOut) {
        console.warn({
          event: PRELOAD_EVENT,
          outcome: 'degraded',
          cause: result.timedOut ? 'timeout' : 'image_load',
          ...result,
        });
      } else {
        console.info({ event: PRELOAD_EVENT, outcome: 'success', ...result });
      }
      setPercent(100);
      onSettledRef.current();
    });

    return () => {
      cancelled = true;
    };
  }, [images, timeoutMs]);

  return percent;
}

function useCurtainExit(phase: CurtainPhase, onPhaseDone: () => void, onReady: () => void): void {
  const onReadyRef = useRef(onReady);
  const onPhaseDoneRef = useRef(onPhaseDone);
  const readyCalledRef = useRef(false);

  useEffect(() => {
    onReadyRef.current = onReady;
    onPhaseDoneRef.current = onPhaseDone;
  }, [onReady, onPhaseDone]);

  useEffect(() => {
    if (phase === 'done') {
      if (!readyCalledRef.current) {
        readyCalledRef.current = true;
        onReadyRef.current();
      }
      return;
    }

    if (phase !== 'exiting') {
      return;
    }

    const exitTimer = setTimeout(() => {
      onPhaseDoneRef.current();
    }, CURTAIN_EXIT_MS);

    return () => {
      clearTimeout(exitTimer);
    };
  }, [phase]);
}

function CodexCompass({ percent }: { percent: number }): JSX.Element {
  const strokeDashoffset = COMPASS_CIRCUMFERENCE * (1 - percent / 100);

  return (
    <svg
      data-testid="preloader-compass"
      viewBox="0 0 180 180"
      width="180"
      height="180"
      aria-hidden="true"
      className="overflow-visible"
    >
      {/* Outer architectural drafting ring */}
      <circle
        cx="90"
        cy="90"
        r="80"
        fill="none"
        stroke="var(--color-ink)"
        strokeOpacity="0.16"
        strokeWidth="0.75"
        strokeDasharray="2 4"
      />

      {/* Base track for compass progress arc */}
      <circle
        cx="90"
        cy="90"
        r={COMPASS_RADIUS}
        fill="none"
        stroke="var(--color-ink)"
        strokeOpacity="0.18"
        strokeWidth="1"
      />

      {/* Golden-ratio crosshair axes */}
      <line
        x1="90"
        y1="8"
        x2="90"
        y2="172"
        stroke="var(--color-ink)"
        strokeOpacity="0.14"
        strokeWidth="0.75"
      />
      <line
        x1="8"
        y1="90"
        x2="172"
        y2="90"
        stroke="var(--color-ink)"
        strokeOpacity="0.14"
        strokeWidth="0.75"
      />

      {/* Codex drafting compass legs */}
      <g stroke="var(--color-ink)" strokeWidth="1.1" strokeLinecap="round" opacity="0.78">
        <line x1="90" y1="36" x2="64" y2="124" />
        <line x1="90" y1="36" x2="116" y2="124" />
        <path d="M 73 96 A 24 24 0 0 0 107 96" fill="none" stroke="var(--color-sienna)" />
        <circle cx="90" cy="36" r="4" fill="var(--color-parchment)" />
        <line x1="90" y1="26" x2="90" y2="32" />
      </g>

      {/* Animated compass progress arc */}
      <circle
        data-testid="preloader-compass-arc"
        cx="90"
        cy="90"
        r={COMPASS_RADIUS}
        fill="none"
        stroke="var(--color-sienna)"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeDasharray={COMPASS_CIRCUMFERENCE}
        strokeDashoffset={strokeDashoffset}
        transform="rotate(-90 90 90)"
      />
    </svg>
  );
}

/**
 * Full-viewport parchment preloader curtain featuring a drafting-compass arc,
 * tabular progress readout, and smooth curtain lift once assets settle.
 */
export function Preloader({ images, onReady, timeoutMs }: PreloaderProps): JSX.Element | null {
  const [phase, setPhase] = useState<CurtainPhase>('loading');

  const percent = useAssetPreload(images, timeoutMs, () => {
    setPhase(prefersReducedMotion() ? 'done' : 'exiting');
  });

  useCurtainExit(phase, () => setPhase('done'), onReady);

  if (phase === 'done') {
    return null;
  }

  const clampedPercent = Math.max(0, Math.min(100, percent));
  const formattedPercent = String(Math.round(clampedPercent)).padStart(2, '0');
  const isExiting = phase === 'exiting';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Carregando Codex Italiae"
      className={[
        'fixed inset-0 z-50 flex flex-col items-center justify-center',
        'bg-[var(--color-parchment)] text-[var(--color-ink)] select-none',
        'transition-[opacity,transform] duration-500 ease-out',
        isExiting ? 'opacity-0 -translate-y-3 pointer-events-none' : 'opacity-100 translate-y-0',
      ].join(' ')}
    >
      <div aria-hidden="true" className="paper-grain absolute inset-0" />

      <div className="relative z-10 flex flex-col items-center gap-6 px-6 text-center">
        <p className="codex-eyebrow text-[var(--color-ink-muted)]">CODEX · ITALIA</p>

        <CodexCompass percent={clampedPercent} />

        <div className="flex flex-col items-center gap-2">
          <span
            data-testid="preloader-percent"
            className="font-display text-4xl tracking-tight tabular-nums text-[var(--color-ink)]"
          >
            {formattedPercent}
          </span>
          <p className="codex-eyebrow text-[var(--color-ink-muted)]">
            {getStatusLabel(clampedPercent)}
          </p>
        </div>
      </div>
    </div>
  );
}
