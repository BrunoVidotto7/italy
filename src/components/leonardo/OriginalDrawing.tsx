import { type CSSProperties, type JSX, useEffect, useRef } from 'react';
import { LEONARDO_VITRUVIO_SRC } from '../../content/leonardoMargins';
import { SKETCH_COLORS } from '../../lib/leonardoSketches';

/** Duration of the top-to-bottom reveal of the original drawing. */
export const ORIGINAL_REVEAL_MS = 15000;
const ZIGZAG_TURNS = 13;
const ZIGZAG_AMPLITUDE = 0.36;
const HIDDEN_SWEEP = -10;
const FINAL_SWEEP = 106;
/** Only repaint the mask when the sweep moved at least this much (% of height). */
const MIN_SWEEP_STEP = 0.5;
const FRAME_MS = 16;
const MAX_FRAME_GAP_MS = 250;

export interface OriginalDrawingProps {
  active: boolean;
  instant?: boolean;
  delayMs?: number;
  onDone?: () => void;
}

/** Sweep (top → bottom) intersected with a soft round vignette. */
function maskFor(sweepPct: number): string {
  return (
    `linear-gradient(to bottom,#000 ${(sweepPct - 7).toFixed(1)}%,transparent ${(sweepPct + 5).toFixed(1)}%),` +
    'radial-gradient(circle at 50% 49%,#000 58%,transparent 71%)'
  );
}

function applyMask(img: HTMLImageElement, sweepPct: number): void {
  const mask = maskFor(sweepPct);
  img.style.setProperty('-webkit-mask-image', mask);
  img.style.setProperty('mask-image', mask);
}

/*
 * The image is multiplied onto the hero parchment, so neither it nor any of its
 * wrappers may create an isolated stacking context (no transform, opacity,
 * filter, z-index or isolation on the ancestors). Filter and blend live on the
 * <img> itself.
 */
const IMAGE_STYLE: CSSProperties = {
  position: 'absolute',
  inset: 0,
  margin: 'auto',
  maxWidth: '100%',
  maxHeight: '100%',
  filter: 'grayscale(1) contrast(2.6) brightness(1.18) sepia(.35)',
  mixBlendMode: 'multiply',
  WebkitMaskComposite: 'source-in',
  maskComposite: 'intersect',
  WebkitMaskImage: maskFor(HIDDEN_SWEEP),
  maskImage: maskFor(HIDDEN_SWEEP),
};

const INSTANT_IMAGE_STYLE: CSSProperties = {
  ...IMAGE_STYLE,
  WebkitMaskImage: maskFor(FINAL_SWEEP),
  maskImage: maskFor(FINAL_SWEEP),
};

const NIB_STYLE: CSSProperties = {
  position: 'absolute',
  left: 0,
  top: 0,
  width: 5,
  height: 5,
  margin: '-2.5px 0 0 -2.5px',
  borderRadius: '50%',
  background: SKETCH_COLORS.nib,
  opacity: 0,
  transition: 'opacity .25s',
  pointerEvents: 'none',
};

/**
 * Leonardo's original Vitruvian Man (Accademia scan) revealed top → bottom by a
 * sweeping mask while a nib zig-zags across, as if being drawn on the page.
 */
export function OriginalDrawing({
  active,
  instant = false,
  delayMs = 0,
  onDone,
}: OriginalDrawingProps): JSX.Element {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const nibRef = useRef<HTMLSpanElement | null>(null);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (instant) {
      onDoneRef.current?.();
      return undefined;
    }
    const img = imgRef.current;
    if (!active || !img) return undefined;

    let rafId = 0;
    let timeoutId = 0;
    let startTime: number | null = null;
    let lastNow = 0;
    let lastSweep = Number.NEGATIVE_INFINITY;
    let box: { left: number; top: number; width: number; height: number } | null = null;
    const nib = nibRef.current;

    const frame = (now: number): void => {
      if (typeof document !== 'undefined' && document.hidden) {
        // Hidden tab: do no work; the pause is discounted below once visible again.
        rafId = window.requestAnimationFrame(frame);
        return;
      }
      if (startTime === null) {
        startTime = now;
        box = {
          left: img.offsetLeft,
          top: img.offsetTop,
          width: img.offsetWidth,
          height: img.offsetHeight,
        };
      } else if (now - lastNow > MAX_FRAME_GAP_MS) {
        // Frames stopped (hidden tab, throttling): resume where the pen was.
        startTime += now - lastNow - FRAME_MS;
      }
      lastNow = now;
      const q = Math.min(1, (now - startTime) / ORIGINAL_REVEAL_MS);
      const sweep = q * 112 - 6;
      if (q >= 1 || Math.abs(sweep - lastSweep) >= MIN_SWEEP_STEP) {
        lastSweep = sweep;
        applyMask(img, sweep);
      }
      if (nib && box) {
        const y = Math.min(1, Math.max(0, sweep / 100));
        const x = 0.5 + ZIGZAG_AMPLITUDE * Math.sin(q * Math.PI * 2 * ZIGZAG_TURNS);
        nib.style.transform = `translate(${(box.left + box.width * x).toFixed(1)}px, ${(box.top + box.height * y).toFixed(1)}px)`;
        nib.style.opacity = q >= 1 ? '0' : '1';
      }
      if (q >= 1) {
        onDoneRef.current?.();
        return;
      }
      rafId = window.requestAnimationFrame(frame);
    };

    const begin = (): void => {
      timeoutId = window.setTimeout(() => {
        rafId = window.requestAnimationFrame(frame);
      }, delayMs);
    };

    // Wait for the scan so the pen does not draw over an empty box.
    let removeListeners = (): void => {};
    if (img.complete && img.naturalWidth > 0) {
      begin();
    } else {
      const onSettled = (): void => {
        removeListeners();
        begin();
      };
      img.addEventListener('load', onSettled);
      img.addEventListener('error', onSettled);
      removeListeners = () => {
        img.removeEventListener('load', onSettled);
        img.removeEventListener('error', onSettled);
      };
    }

    return () => {
      removeListeners();
      window.clearTimeout(timeoutId);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (nib) nib.style.opacity = '0';
    };
  }, [active, instant, delayMs]);

  return (
    <>
      <img
        ref={imgRef}
        src={LEONARDO_VITRUVIO_SRC}
        alt=""
        decoding="async"
        draggable={false}
        style={instant ? INSTANT_IMAGE_STYLE : IMAGE_STYLE}
        data-original-drawing=""
      />
      <span ref={nibRef} style={NIB_STYLE} data-nib="" />
    </>
  );
}
