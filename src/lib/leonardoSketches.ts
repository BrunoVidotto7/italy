/**
 * Pure geometry for the Leonardo margin sketches of Tavola I. Every sketch
 * lives in a 200 x 200 box (SVG `viewBox="0 0 200 200"`).
 */

export type Point = [number, number];

export type StrokeColor = 'ink' | 'construction' | 'accent';

export interface Stroke {
  /** Densified, hand-wobbled polyline. */
  points: Point[];
  width: number;
  opacity: number;
  color: StrokeColor;
  /** Short detail strokes drawn faster with shorter pauses. */
  fast?: boolean;
  /** Semantic tag of notable parts (e.g. `apse`, `keystone`). */
  part?: string;
}

export interface SketchLabel {
  x: number;
  y: number;
  text: string;
}

export interface Sketch {
  strokes: Stroke[];
  labels: SketchLabel[];
}

export type SketchName = 'oct' | 'arch' | 'golden';

/** Ink colours of the sketches, matching the approved mockup. */
export const SKETCH_COLORS: Readonly<Record<StrokeColor | 'nib', string>> = {
  ink: '#5a3a1e',
  construction: '#6b4a2b',
  accent: '#9a5b1f',
  nib: '#2e1a0b',
};

/** Side of the square sketch box. */
export const SKETCH_BOX = 200;

type RawStroke = Stroke;
type StrokeExtras = Partial<Omit<Stroke, 'points'>>;

const TAU = Math.PI * 2;

const main = (points: Point[], extra: StrokeExtras = {}): RawStroke => ({
  points,
  width: 0.95,
  opacity: 0.92,
  color: 'ink',
  ...extra,
});
const construction = (points: Point[], extra: StrokeExtras = {}): RawStroke => ({
  points,
  width: 0.5,
  opacity: 0.5,
  color: 'construction',
  ...extra,
});
const accent = (points: Point[], extra: StrokeExtras = {}): RawStroke => ({
  points,
  width: 0.85,
  opacity: 0.95,
  color: 'accent',
  ...extra,
});

/** Polyline approximating a circular arc from angle `a0` to `a1` (radians). */
export function arc(cx: number, cy: number, r: number, a0: number, a1: number): Point[] {
  const n = Math.max(10, Math.ceil((Math.abs(a1 - a0) * r) / 2.5));
  const out: Point[] = [];
  for (let i = 0; i <= n; i += 1) {
    const a = a0 + ((a1 - a0) * i) / n;
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return out;
}

/** Full circle starting at angle `start` (default: top). */
export function circ(cx: number, cy: number, r: number, start = -Math.PI / 2): Point[] {
  return arc(cx, cy, r, start, start + TAU);
}

/** Quadratic Bézier sampled into `n` segments. */
export function quad(a: Point, c: Point, b: Point, n = 26): Point[] {
  const out: Point[] = [];
  for (let i = 0; i <= n; i += 1) {
    const t = i / n;
    const u = 1 - t;
    out.push([
      u * u * a[0] + 2 * u * t * c[0] + t * t * b[0],
      u * u * a[1] + 2 * u * t * c[1] + t * t * b[1],
    ]);
  }
  return out;
}

/** Densifies a polyline so that no segment is longer than `step`. */
export function subdiv(points: readonly Point[], step = 2.5): Point[] {
  if (points.length === 0) return [];
  const out: Point[] = [[points[0][0], points[0][1]]];
  for (let i = 1; i < points.length; i += 1) {
    const a = points[i - 1];
    const b = points[i];
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let k = 1; k <= n; k += 1) {
      out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
    }
  }
  return out;
}

/** Displaces each point along the local normal by a smooth pseudo-random amount (hand tremor). */
export function wobble(points: readonly Point[], rng: () => number, amp = 0.32): Point[] {
  const s1 = rng() * 9;
  const s2 = rng() * 9;
  return points.map((q, i) => {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(points.length - 1, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    const n = amp * (Math.sin(i * 0.33 + s1) * 0.6 + Math.sin(i * 0.87 + s2) * 0.4);
    return [q[0] - (dy / l) * n, q[1] + (dx / l) * n];
  });
}

/** Serialises a polyline into an SVG path `d` attribute. */
export function strokesToPath(points: readonly Point[]): string {
  if (points.length === 0) return '';
  return 'M' + points.map((q) => `${q[0].toFixed(2)} ${q[1].toFixed(2)}`).join(' L');
}

/** Central-plan church (Ms. B): octagon with 8 apses. */
function rawOct(): { strokes: RawStroke[]; labels: SketchLabel[] } {
  const s: RawStroke[] = [];
  const cx = 100;
  const cy = 96;
  const R = 50;
  const v: Point[] = [];
  s.push(construction(circ(cx, cy, 84)));
  for (let k = 0; k < 8; k += 1) {
    const a = Math.PI / 8 + (k * Math.PI) / 4;
    v.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]);
  }
  s.push(main([...v, v[0]], { part: 'octagon' }));
  for (let k = 0; k < 8; k += 1) {
    const a = v[k];
    const b = v[(k + 1) % 8];
    const m: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const tl = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const ux = (b[0] - a[0]) / tl;
    const uy = (b[1] - a[1]) / tl;
    let nx = m[0] - cx;
    let ny = m[1] - cy;
    const nl = Math.hypot(nx, ny);
    nx /= nl;
    ny /= nl;
    const r = tl * 0.36;
    const p: Point[] = [];
    for (let i = 0; i <= 16; i += 1) {
      const th = (Math.PI * i) / 16;
      p.push([
        m[0] - ux * r * Math.cos(th) + nx * r * Math.sin(th),
        m[1] - uy * r * Math.cos(th) + ny * r * Math.sin(th),
      ]);
    }
    s.push(main(p, { part: 'apse' }));
  }
  s.push(construction(circ(cx, cy, R * 0.68)));
  s.push(main(circ(cx, cy, 7)));
  s.push(
    construction([
      [cx - 84, cy],
      [cx + 84, cy],
    ]),
  );
  s.push(
    construction([
      [cx, cy - 84],
      [cx, cy + 84],
    ]),
  );
  for (const p of v) s.push(main(circ(p[0], p[1], 2), { width: 0.8, fast: true, part: 'pier' }));
  return {
    strokes: s,
    labels: [
      { x: cx + 70, y: cy + 4, text: 'a' },
      { x: cx + 5, y: cy - 12, text: 'b' },
    ],
  };
}

/** Arch study: piers, voussoirs, sienna keystone, thrust line and load arrow. */
function rawArch(): { strokes: RawStroke[]; labels: SketchLabel[] } {
  const s: RawStroke[] = [];
  const cx = 100;
  const cy = 118;
  s.push(
    construction([
      [8, 178],
      [192, 178],
    ]),
  );
  for (const x of [30, 48, 152, 170])
    s.push(
      main([
        [x, 178],
        [x, cy],
      ]),
    );
  s.push(
    main([
      [26, cy],
      [52, cy],
    ]),
  );
  s.push(
    main([
      [148, cy],
      [174, cy],
    ]),
  );
  s.push(main(arc(cx, cy, 52, Math.PI, TAU)));
  s.push(main(arc(cx, cy, 70, Math.PI, TAU)));
  for (let k = 1; k < 9; k += 1) {
    const a = Math.PI + (k * Math.PI) / 9;
    s.push(
      main(
        [
          [cx + 52 * Math.cos(a), cy + 52 * Math.sin(a)],
          [cx + 70 * Math.cos(a), cy + 70 * Math.sin(a)],
        ],
        { width: 0.7, fast: true, part: 'voussoir' },
      ),
    );
  }
  const a1 = Math.PI + (4 * Math.PI) / 9;
  const a2 = Math.PI + (5 * Math.PI) / 9;
  s.push(
    accent(
      [
        [cx + 52 * Math.cos(a1), cy + 52 * Math.sin(a1)],
        [cx + 70 * Math.cos(a1), cy + 70 * Math.sin(a1)],
        ...arc(cx, cy, 70, a1, a2).slice(1),
        [cx + 52 * Math.cos(a2), cy + 52 * Math.sin(a2)],
      ],
      { part: 'keystone' },
    ),
  );
  const thrust: Point[] = [
    [39, 178],
    [39, cy],
  ];
  for (let i = 0; i <= 30; i += 1) {
    const t = -1 + (2 * i) / 30;
    thrust.push([cx + t * 61, cy - 61 + 61 * t * t]);
  }
  thrust.push([161, cy], [161, 178]);
  s.push(construction(thrust, { opacity: 0.6, part: 'thrust' }));
  s.push(
    accent(
      [
        [100, 12],
        [100, 40],
      ],
      { part: 'load' },
    ),
  );
  s.push(
    accent(
      [
        [95.5, 33],
        [100, 40],
        [104.5, 33],
      ],
      { part: 'load' },
    ),
  );
  return {
    strokes: s,
    labels: [
      { x: 39, y: 196, text: 'a' },
      { x: 161, y: 196, text: 'b' },
    ],
  };
}

/** Golden-section construction of a rectangle from a square. */
function rawGolden(): { strokes: RawStroke[]; labels: SketchLabel[] } {
  const s: RawStroke[] = [];
  const A: Point = [30, 62];
  const B: Point = [110, 62];
  const C: Point = [110, 142];
  const D: Point = [30, 142];
  const m: Point = [70, 142];
  const r = Math.hypot(40, 80);
  const E: Point = [70 + r, 142];
  s.push(main([A, B, C, D, A], { part: 'square' }));
  s.push(
    construction([
      [70, 58],
      [70, 146],
    ]),
  );
  s.push(construction([m, B]));
  s.push(accent(arc(70, 142, r, Math.atan2(-80, 40), 0), { part: 'swing' }));
  s.push(main([B, [E[0], 62], E]));
  s.push(main([C, E]));
  return {
    strokes: s,
    labels: [
      { x: 23, y: 58, text: 'a' },
      { x: 110, y: 55, text: 'b' },
      { x: 113, y: 157, text: 'c' },
      { x: 23, y: 157, text: 'd' },
      { x: 70, y: 158, text: 'm' },
      { x: E[0] + 3, y: 157, text: 'e' },
      { x: 135, y: 106, text: 'φ' },
    ],
  };
}

const BUILDERS: Readonly<
  Record<SketchName, () => { strokes: RawStroke[]; labels: SketchLabel[] }>
> = {
  oct: rawOct,
  arch: rawArch,
  golden: rawGolden,
};

/**
 * Builds a sketch in the 200 x 200 box. Each stroke is densified (`subdiv`) and
 * given a slight hand wobble driven by the injected `rng` (deterministic when seeded).
 */
export function buildSketch(name: SketchName, rng: () => number): Sketch {
  const raw = BUILDERS[name]();
  return {
    strokes: raw.strokes.map((stroke) => ({
      ...stroke,
      points: wobble(subdiv(stroke.points), rng),
    })),
    labels: raw.labels,
  };
}
