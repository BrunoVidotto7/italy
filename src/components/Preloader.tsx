import { type JSX, useEffect, useRef, useState } from 'react';
import { preloadAssets } from '../lib/preloader';
import { prefersReducedMotion } from '../lib/reducedMotion';

export interface PreloaderProps {
  images: readonly { src: string; srcSet: string; sizes: string }[];
  onReady: () => void;
  timeoutMs?: number;
}

type CurtainPhase = 'loading' | 'exiting' | 'done';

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
      aria-label="Carregando o álbum"
      className={[
        'fixed inset-0 z-50 flex flex-col items-center justify-center',
        'bg-[var(--color-parchment)] text-[var(--color-ink)] select-none',
        'transition-[opacity,transform] duration-500 ease-out',
        isExiting ? 'opacity-0 -translate-y-3 pointer-events-none' : 'opacity-100 translate-y-0',
      ].join(' ')}
    >
      <div aria-hidden="true" className="paper-grain absolute inset-0" />

      <div className="relative z-10 flex flex-col items-center gap-6 px-6 text-center">
        <p className="font-hand text-4xl text-[var(--color-ink)]">Arrumando as malas…</p>

        <div className="flex flex-col items-center gap-2">
          <span
            data-testid="preloader-percent"
            className="font-hand text-5xl leading-none tabular-nums text-[var(--color-ink)]"
          >
            {formattedPercent}
          </span>
          <p className="font-hand text-xl text-[var(--color-ink-muted)]">
            {getStatusLabel(clampedPercent)}
          </p>
        </div>
      </div>
    </div>
  );
}
