import { type JSX, useEffect, useMemo, useRef } from 'react';
import { createRng } from '../../lib/handwriting';
import {
  SKETCH_BOX,
  SKETCH_COLORS,
  type Point,
  type SketchLabel,
  type SketchName,
  buildSketch,
  strokesToPath,
} from '../../lib/leonardoSketches';

/** Pen speed in sketch units per second (the sketch box is 200 units wide). */
export const SKETCH_PEN_SPEED = 125;
const FAST_SPEED_FACTOR = 0.8;
const MIN_STROKE_MS = 280;
const MIN_FAST_STROKE_MS = 110;
const STROKE_PAUSE_MS = 160;
const FAST_STROKE_PAUSE_MS = 60;
const LABEL_FADE_MS = 520;
const LABEL_PAUSE_MS = 200;
const LABEL_OPACITY = 0.9;
const NIB_OPACITY = 0.85;

export const HANDWRITING_FONT = '"Mrs Saint Delafield", cursive';

export interface SketchDrawingProps {
  sketch: SketchName;
  /** Seed of the hand wobble (deterministic geometry). */
  seed: number;
  /** Multiplier of stroke widths, nib and label sizes. */
  strokeScale?: number;
  /** Starts drawing once true. */
  active: boolean;
  /** Renders the finished drawing immediately (reduced motion). */
  instant?: boolean;
  /** Wait before the pen touches the paper. */
  delayMs?: number;
  onDone?: () => void;
}

interface PreparedStroke {
  d: string;
  points: Point[];
  /** Cumulative length at each point. */
  cumulative: number[];
  length: number;
  width: number;
  opacity: number;
  color: string;
  start: number;
  duration: number;
}

interface PreparedLabel extends SketchLabel {
  start: number;
  fontSize: number;
}

interface Timeline {
  strokes: PreparedStroke[];
  labels: PreparedLabel[];
  total: number;
}

function prepareTimeline(name: SketchName, seed: number, strokeScale: number): Timeline {
  const sketch = buildSketch(name, createRng(seed));
  let cursor = 0;
  const strokes = sketch.strokes.map((stroke): PreparedStroke => {
    const cumulative: number[] = [0];
    for (let i = 1; i < stroke.points.length; i += 1) {
      const [ax, ay] = stroke.points[i - 1];
      const [bx, by] = stroke.points[i];
      cumulative.push(cumulative[i - 1] + Math.hypot(bx - ax, by - ay));
    }
    const length = cumulative[cumulative.length - 1] ?? 0;
    const fast = stroke.fast === true;
    const duration = Math.max(
      fast ? MIN_FAST_STROKE_MS : MIN_STROKE_MS,
      (length / SKETCH_PEN_SPEED) * 1000 * (fast ? FAST_SPEED_FACTOR : 1),
    );
    const prepared: PreparedStroke = {
      d: strokesToPath(stroke.points),
      points: stroke.points,
      cumulative,
      length,
      width: stroke.width * strokeScale,
      opacity: stroke.opacity,
      color: SKETCH_COLORS[stroke.color],
      start: cursor,
      duration,
    };
    cursor += duration + (fast ? FAST_STROKE_PAUSE_MS : STROKE_PAUSE_MS);
    return prepared;
  });
  const labels = sketch.labels.map((label): PreparedLabel => {
    const prepared = {
      ...label,
      start: cursor,
      fontSize: (label.text.length > 2 ? 15 : 18) * Math.min(strokeScale, 1.25),
    };
    cursor += LABEL_FADE_MS + LABEL_PAUSE_MS;
    return prepared;
  });
  return { strokes, labels, total: cursor };
}

function pointAtLength(stroke: PreparedStroke, distance: number): Point {
  const { points, cumulative } = stroke;
  if (points.length === 0) return [0, 0];
  for (let i = 1; i < points.length; i += 1) {
    if (cumulative[i] >= distance) {
      const span = cumulative[i] - cumulative[i - 1] || 1;
      const t = (distance - cumulative[i - 1]) / span;
      const [ax, ay] = points[i - 1];
      const [bx, by] = points[i];
      return [ax + (bx - ax) * t, ay + (by - ay) * t];
    }
  }
  return points[points.length - 1];
}

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

/**
 * One of Leonardo's pen studies drawn in real time: every stroke is traced at a
 * constant pen speed with a nib dot following it, then the labels fade in.
 */
export function SketchDrawing({
  sketch,
  seed,
  strokeScale = 1,
  active,
  instant = false,
  delayMs = 0,
  onDone,
}: SketchDrawingProps): JSX.Element {
  const timeline = useMemo(
    () => prepareTimeline(sketch, seed, strokeScale),
    [sketch, seed, strokeScale],
  );
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const labelRefs = useRef<(SVGTextElement | null)[]>([]);
  const nibRef = useRef<SVGCircleElement | null>(null);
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
    const drawn: number[] = timeline.strokes.map(() => -1);
    const labelShown: number[] = timeline.labels.map(() => -1);
    const nib = nibRef.current;

    const frame = (now: number): void => {
      if (startTime === null) startTime = now;
      const elapsed = now - startTime;
      let nibPoint: Point | null = null;

      timeline.strokes.forEach((stroke, index) => {
        const q = clamp01((elapsed - stroke.start) / stroke.duration);
        if (q === drawn[index]) return;
        drawn[index] = q;
        const path = pathRefs.current[index];
        if (!path) return;
        if (q >= 1) {
          path.style.strokeDasharray = 'none';
          path.style.strokeDashoffset = '0';
        } else {
          path.style.strokeDasharray = `${stroke.length} ${stroke.length + 1}`;
          path.style.strokeDashoffset = String(stroke.length * (1 - q));
        }
        if (q > 0 && q < 1) nibPoint = pointAtLength(stroke, stroke.length * q);
      });

      timeline.labels.forEach((label, index) => {
        const q = clamp01((elapsed - label.start) / LABEL_FADE_MS);
        if (q === labelShown[index]) return;
        labelShown[index] = q;
        labelRefs.current[index]?.setAttribute('opacity', (q * LABEL_OPACITY).toFixed(2));
        if (q > 0 && q < 1) nibPoint = [label.x, label.y - 3];
      });

      if (nib) {
        const done = elapsed >= timeline.total;
        nib.setAttribute('opacity', done ? '0' : String(NIB_OPACITY));
        const point = nibPoint as Point | null;
        if (point) {
          nib.setAttribute('cx', point[0].toFixed(2));
          nib.setAttribute('cy', point[1].toFixed(2));
        }
      }

      if (elapsed >= timeline.total) {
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
      nib?.setAttribute('opacity', '0');
    };
  }, [active, instant, delayMs, timeline]);

  return (
    <svg
      viewBox={`0 0 ${SKETCH_BOX} ${SKETCH_BOX}`}
      preserveAspectRatio="xMidYMid meet"
      className="block h-full w-full overflow-visible"
      data-sketch={sketch}
    >
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {timeline.strokes.map((stroke, index) => (
          <path
            key={index}
            ref={(node) => {
              pathRefs.current[index] = node;
            }}
            d={stroke.d}
            stroke={stroke.color}
            strokeWidth={stroke.width.toFixed(2)}
            opacity={stroke.opacity}
            style={
              instant
                ? undefined
                : {
                    strokeDasharray: `${stroke.length} ${stroke.length + 1}`,
                    strokeDashoffset: stroke.length,
                  }
            }
          />
        ))}
      </g>
      {timeline.labels.map((label, index) => (
        <text
          key={index}
          ref={(node) => {
            labelRefs.current[index] = node;
          }}
          x={label.x}
          y={label.y}
          textAnchor="middle"
          fontSize={label.fontSize}
          fill={SKETCH_COLORS.ink}
          opacity={instant ? LABEL_OPACITY : 0}
          style={{ fontFamily: HANDWRITING_FONT }}
        >
          {label.text}
        </text>
      ))}
      <circle
        ref={nibRef}
        r={(1.6 * strokeScale).toFixed(2)}
        fill={SKETCH_COLORS.nib}
        opacity={0}
        data-nib=""
      />
    </svg>
  );
}
