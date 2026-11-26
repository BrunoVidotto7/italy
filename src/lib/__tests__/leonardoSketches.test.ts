import { describe, expect, it } from 'vitest';
import { createRng } from '../handwriting';
import { buildSketch, strokesToPath, subdiv, type SketchName } from '../leonardoSketches';

const NAMES: SketchName[] = ['oct', 'arch', 'golden'];

describe('buildSketch', () => {
  it('oct has 8 apses and labels a, b', () => {
    const sketch = buildSketch('oct', createRng(1));
    expect(sketch.strokes.filter((s) => s.part === 'apse')).toHaveLength(8);
    expect(sketch.labels.map((l) => l.text)).toEqual(['a', 'b']);
  });

  it('arch keystone stroke uses the accent colour', () => {
    const sketch = buildSketch('arch', createRng(2));
    const keystone = sketch.strokes.filter((s) => s.part === 'keystone');
    expect(keystone).toHaveLength(1);
    expect(keystone[0].color).toBe('accent');
    expect(sketch.strokes.filter((s) => s.part === 'voussoir')).toHaveLength(8);
  });

  it('golden has its construction labels including φ', () => {
    const sketch = buildSketch('golden', createRng(3));
    expect(sketch.labels.map((l) => l.text)).toEqual(['a', 'b', 'c', 'd', 'm', 'e', 'φ']);
  });

  it.each(NAMES)('%s: every point and label is finite and inside the 0–200 box', (name) => {
    const sketch = buildSketch(name, createRng(42));
    expect(sketch.strokes.length).toBeGreaterThan(0);
    for (const stroke of sketch.strokes) {
      expect(stroke.points.length).toBeGreaterThan(1);
      for (const [x, y] of stroke.points) {
        expect(Number.isFinite(x) && Number.isFinite(y)).toBe(true);
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(200);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(200);
      }
    }
    for (const label of sketch.labels) {
      expect(label.x).toBeGreaterThanOrEqual(0);
      expect(label.x).toBeLessThanOrEqual(200);
      expect(label.y).toBeGreaterThanOrEqual(0);
      expect(label.y).toBeLessThanOrEqual(200);
    }
  });

  it.each(NAMES)(
    '%s: is deterministic for the same seed and wobbles differently for another',
    (name) => {
      const a = buildSketch(name, createRng(7));
      const b = buildSketch(name, createRng(7));
      const c = buildSketch(name, createRng(8));
      expect(a).toEqual(b);
      expect(a).not.toEqual(c);
    },
  );
});

describe('subdiv', () => {
  it('keeps segments no longer than the step', () => {
    const pts = subdiv(
      [
        [0, 0],
        [10, 0],
        [10, 7],
      ],
      2.5,
    );
    expect(pts[0]).toEqual([0, 0]);
    expect(pts[pts.length - 1]).toEqual([10, 7]);
    for (let i = 1; i < pts.length; i += 1) {
      expect(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])).toBeLessThanOrEqual(
        2.5 + 1e-9,
      );
    }
  });
});

describe('strokesToPath', () => {
  it('serialises a polyline into an SVG path', () => {
    expect(
      strokesToPath([
        [1, 2],
        [3.456, 4],
      ]),
    ).toBe('M1.00 2.00 L3.46 4.00');
    expect(strokesToPath([])).toBe('');
  });
});
