import { type CSSProperties, type JSX, useEffect, useMemo, useRef, useState } from 'react';
import type { LeonardoText, PercentBox } from '../../content/leonardoMargins';
import {
  type CharJitter,
  type LineStyle,
  breakLines,
  charJitter,
  createRng,
  estimateMaxChars,
  linePauseMs,
  lineStyles,
  writingDurations,
} from '../../lib/handwriting';
import { SKETCH_COLORS } from '../../lib/leonardoSketches';
import { HANDWRITING_FONT } from './SketchDrawing';

const INK_SEPIA = '#4e3119';
const TRANSLATION_COLOR = 'var(--color-sienna)';
const LINE_HEIGHT = 1.08;
const HIDDEN_CLIP = 'inset(-30% 100% -30% 0)';
/** Shortest target line, as a fraction of the longest that fits. */
const MIN_LINE_FRACTION = 0.62;
/** Bounds of the translation font size relative to the note's. */
const MIN_TRANSLATION_EM = 0.62;
const MAX_TRANSLATION_EM = 1;

export interface MirrorNoteProps {
  text: LeonardoText;
  maxLines: number;
  rotationDeg: number;
  /** Placement in percentages of the hero. */
  box: PercentBox;
  fontPx: number;
  /** Width of the block in px, used to break lines. */
  widthPx: number;
  seed: number;
  active: boolean;
  instant?: boolean;
  delayMs?: number;
  onDone?: () => void;
}

interface WrittenLine {
  text: string;
  style: LineStyle;
  chars: CharJitter[];
  start: number;
  duration: number;
}

interface Script {
  lines: WrittenLine[];
  /** Font size of the (full, freely wrapped) translation, in em of the note. */
  translationEm: number;
  total: number;
}

function prepareScript(
  text: LeonardoText,
  maxLines: number,
  widthPx: number,
  fontPx: number,
  seed: number,
): Script {
  const rng = createRng(seed);
  const maxChars = estimateMaxChars(widthPx, fontPx);
  const range: [number, number] = [Math.max(1, Math.round(maxChars * MIN_LINE_FRACTION)), maxChars];
  const italian = breakLines(text.it, range, maxLines, rng);
  const shownChars = italian.reduce((sum, line) => sum + line.length + 1, 0);
  if (shownChars - 1 < text.it.trim().length && italian.length > 0) {
    italian[italian.length - 1] = `${italian[italian.length - 1]}…`;
  }
  // The whole translation is shown; shrink it so it roughly covers the written area.
  const translationEm = Math.min(
    MAX_TRANSLATION_EM,
    Math.max(MIN_TRANSLATION_EM, Math.sqrt(shownChars / Math.max(1, text.pt.length)) * 1.1),
  );
  const styles = lineStyles(italian.length, rng);
  const durations = writingDurations(italian);
  let cursor = 0;
  const lines = italian.map((line, index): WrittenLine => {
    const written: WrittenLine = {
      text: line,
      style: styles[index],
      chars: [...line].map(() => charJitter(rng)),
      start: cursor,
      duration: durations[index],
    };
    cursor += durations[index] + (index < italian.length - 1 ? linePauseMs(rng) : 0);
    return written;
  });
  return { lines, translationEm, total: cursor };
}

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

function isFocusVisible(element: Element): boolean {
  try {
    return element.matches(':focus-visible');
  } catch {
    return true;
  }
}

/**
 * A mirror-written Leonardo passage revealed right → left (as seen) by a nib,
 * with irregular lines and per-character tremor. Hover (mouse) or tap (touch)
 * crossfades to the Portuguese translation, which is also its accessible name.
 * Keyboard: focusable; keyboard focus shows the translation, Enter/Space toggles it.
 */
export function MirrorNote({
  text,
  maxLines,
  rotationDeg,
  box,
  fontPx,
  widthPx,
  seed,
  active,
  instant = false,
  delayMs = 0,
  onDone,
}: MirrorNoteProps): JSX.Element {
  const script = useMemo(
    () => prepareScript(text, maxLines, widthPx, fontPx, seed),
    [text, maxLines, widthPx, fontPx, seed],
  );
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [keyboardShown, setKeyboardShown] = useState(false);
  const lastPointerType = useRef<string>('mouse');
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);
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
    if (!active) return undefined;

    let rafId = 0;
    let startTime: number | null = null;
    const progress: number[] = script.lines.map(() => -1);
    let boxes: { left: number; top: number; width: number; height: number }[] = [];
    const nib = nibRef.current;

    const frame = (now: number): void => {
      if (startTime === null) {
        startTime = now;
        // Line geometry is read once; the nib then only moves via transform.
        boxes = script.lines.map((_, index) => {
          const line = lineRefs.current[index];
          return line
            ? {
                left: line.offsetLeft,
                top: line.offsetTop,
                width: line.offsetWidth,
                height: line.offsetHeight,
              }
            : { left: 0, top: 0, width: 0, height: 0 };
        });
      }
      const elapsed = now - startTime;
      let nibAt: [number, number] | null = null;

      script.lines.forEach((written, index) => {
        const q = Math.min(1, Math.max(0, (elapsed - written.start) / written.duration));
        if (q > 0 && q < 1) {
          const box = boxes[index];
          nibAt = [box.left + box.width * q, box.top + box.height * 0.72];
        }
        if (q === progress[index]) return;
        progress[index] = q;
        const line = lineRefs.current[index];
        if (line)
          line.style.clipPath =
            q >= 1 ? 'none' : `inset(-30% ${((1 - q) * 100).toFixed(2)}% -30% 0)`;
      });

      const done = elapsed >= script.total;
      if (nib) {
        const point = nibAt as [number, number] | null;
        if (point)
          nib.style.transform = `translate(${point[0].toFixed(1)}px, ${point[1].toFixed(1)}px)`;
        nib.style.opacity = done ? '0' : '1';
      }
      if (done) {
        onDoneRef.current?.();
        return;
      }
      rafId = window.requestAnimationFrame(frame);
    };

    const timeoutId = window.setTimeout(() => {
      rafId = window.requestAnimationFrame(frame);
    }, delayMs);

    return () => {
      window.clearTimeout(timeoutId);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (nib) nib.style.opacity = '0';
    };
  }, [active, instant, delayMs, script]);

  const showTranslation = hovered || pinned || keyboardShown;

  return (
    <div
      role="note"
      lang="pt-BR"
      aria-label={text.pt}
      data-show-translation={showTranslation ? 'true' : 'false'}
      tabIndex={0}
      className="pointer-events-auto absolute z-20 cursor-help rounded-xs outline-none select-none focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[rgba(78,49,25,0.45)]"
      style={{
        left: `${box.left}%`,
        top: `${box.top}%`,
        width: `${box.width}%`,
        fontFamily: HANDWRITING_FONT,
        fontSize: `${fontPx}px`,
        color: INK_SEPIA,
        transform: `rotate(${rotationDeg}deg)`,
        transformOrigin: '50% 0',
      }}
      onPointerDown={(event) => {
        lastPointerType.current = event.pointerType;
      }}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setHovered(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') setHovered(false);
      }}
      onFocus={(event) => {
        if (isFocusVisible(event.currentTarget)) setKeyboardShown(true);
      }}
      onBlur={() => setKeyboardShown(false)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          setKeyboardShown((value) => !value);
        }
      }}
      onClick={() => {
        if (lastPointerType.current !== 'mouse') setPinned((value) => !value);
        lastPointerType.current = 'mouse';
      }}
    >
      <div
        aria-hidden="true"
        lang="it"
        data-italian=""
        style={{
          position: 'relative',
          transform: 'scaleX(-1)',
          opacity: showTranslation ? 0 : 1,
          transition: 'opacity .6s',
        }}
      >
        {script.lines.map((written, index) => (
          <div
            key={index}
            ref={(node) => {
              lineRefs.current[index] = node;
            }}
            data-line=""
            style={{
              width: 'fit-content',
              whiteSpace: 'pre',
              lineHeight: LINE_HEIGHT,
              transformOrigin: '0 60%',
              marginLeft: `${written.style.indentPct.toFixed(1)}%`,
              transform: `rotate(${written.style.rotationDeg.toFixed(2)}deg)`,
              opacity: Number(written.style.opacity.toFixed(2)),
              fontSize: `${written.style.sizeFactor.toFixed(2)}em`,
              clipPath: instant ? undefined : HIDDEN_CLIP,
            }}
          >
            {[...written.text].map((char, charIndex) => {
              const jitter = written.chars[charIndex];
              return (
                <span
                  key={charIndex}
                  style={{
                    display: 'inline-block',
                    transform: `translateY(${jitter.dy.toFixed(2)}px) rotate(${jitter.rotationDeg.toFixed(1)}deg)`,
                  }}
                >
                  {char === ' ' ? ' ' : char}
                </span>
              );
            })}
          </div>
        ))}
        <span ref={nibRef} style={NIB_STYLE} data-nib="" />
      </div>
      <div
        aria-hidden="true"
        data-translation=""
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: '100%',
          textAlign: 'right',
          fontSize: `${script.translationEm.toFixed(2)}em`,
          lineHeight: 1.12,
          color: TRANSLATION_COLOR,
          background: 'rgba(216, 203, 184, 0.86)',
          boxShadow: '0 0 14px 10px rgba(216, 203, 184, 0.86)',
          opacity: showTranslation ? 1 : 0,
          transition: 'opacity .6s',
          pointerEvents: 'none',
        }}
      >
        {text.pt}
      </div>
    </div>
  );
}
