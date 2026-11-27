import { describe, expect, it } from 'vitest';
import { buildSanPietroSegments, visibleSegmentCount } from '../sanPietroGeometry';

describe('buildSanPietroSegments', () => {
  for (const [width, height] of [
    [400, 300],
    [1440, 900],
  ] as const) {
    it(`keeps every segment inside bounds at ${width}x${height}`, () => {
      const segments = buildSanPietroSegments(width, height);
      expect(segments.length).toBeGreaterThan(40);
      for (const { x1, y1, x2, y2 } of segments) {
        expect(x1).toBeGreaterThanOrEqual(0);
        expect(x1).toBeLessThanOrEqual(width);
        expect(x2).toBeGreaterThanOrEqual(0);
        expect(x2).toBeLessThanOrEqual(width);
        expect(y1).toBeGreaterThanOrEqual(0);
        expect(y1).toBeLessThanOrEqual(height);
        expect(y2).toBeGreaterThanOrEqual(0);
        expect(y2).toBeLessThanOrEqual(height);
      }
    });
  }

  it('contains all four groups', () => {
    const groups = new Set(buildSanPietroSegments(800, 600).map((s) => s.group));
    expect(groups).toEqual(new Set(['dome', 'facade', 'colonnade', 'obelisk']));
  });
});

describe('visibleSegmentCount', () => {
  it('clamps progress to [0,1]', () => {
    expect(visibleSegmentCount(100, -1)).toBe(0);
    expect(visibleSegmentCount(100, 0.5)).toBe(50);
    expect(visibleSegmentCount(100, 2)).toBe(100);
  });
});
