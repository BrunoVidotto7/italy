import { describe, expect, it } from 'vitest';
import {
  RHOMBICUBOCTAHEDRON_EDGES,
  RHOMBICUBOCTAHEDRON_VERTICES,
  buildGoldenSpiralPoints,
  projectPoint3D,
  rotatePoint3D,
} from '../davinciGeometry';

describe('davinciGeometry', () => {
  it('defines a valid Da Vinci rhombicuboctahedron (24 vertices, 48 edges)', () => {
    expect(RHOMBICUBOCTAHEDRON_VERTICES).toHaveLength(24);
    expect(RHOMBICUBOCTAHEDRON_EDGES).toHaveLength(48);

    for (const v of RHOMBICUBOCTAHEDRON_VERTICES) {
      const norm = Math.hypot(v.x, v.y, v.z);
      expect(norm).toBeCloseTo(1, 6);
    }

    const degrees = new Array<number>(24).fill(0);
    const seenEdges = new Set<string>();

    for (const [a, b] of RHOMBICUBOCTAHEDRON_EDGES) {
      expect(a).toBeGreaterThanOrEqual(0);
      expect(a).toBeLessThan(b);
      expect(b).toBeLessThan(24);
      const key = `${a}-${b}`;
      expect(seenEdges.has(key)).toBe(false);
      seenEdges.add(key);
      degrees[a] += 1;
      degrees[b] += 1;
    }

    expect(degrees.every((deg) => deg === 4)).toBe(true);
  });

  it('preserves vector norm under 3D rotations with optional rz', () => {
    const point = { x: 0.4, y: -0.7, z: 0.58 };
    const rotated = rotatePoint3D(point, 0.5, 1.1, 0.25);
    const noZ = rotatePoint3D(point, 0.5, 1.1);

    expect(Math.hypot(rotated.x, rotated.y, rotated.z)).toBeCloseTo(
      Math.hypot(point.x, point.y, point.z),
      6,
    );
    expect(Math.hypot(noZ.x, noZ.y, noZ.z)).toBeCloseTo(
      Math.hypot(point.x, point.y, point.z),
      6,
    );
    expect(rotated.z).toBeCloseTo(noZ.z, 6);
  });

  it('guards against zero or negative viewport dimensions without NaN', () => {
    expect(projectPoint3D({ x: 1, y: 0, z: 0 }, 0, 600, 120)).toBeNull();
    expect(projectPoint3D({ x: 1, y: 0, z: 0 }, 800, 0, 120)).toBeNull();
    expect(projectPoint3D({ x: 1, y: 0, z: 0 }, -100, 600, 120)).toBeNull();
    expect(projectPoint3D({ x: 1, y: 0, z: 0 }, 800, 600, 0)).toBeNull();
    expect(projectPoint3D({ x: Number.NaN, y: 0, z: 0 }, 800, 600, 120)).toBeNull();

    const ok = projectPoint3D(rotatePoint3D({ x: 1, y: 0.5, z: 0 }, 0.4, 0.7), 1000, 800, 140);
    expect(ok).not.toBeNull();
    expect(Number.isFinite(ok!.x)).toBe(true);
    expect(Number.isFinite(ok!.y)).toBe(true);
    expect(Number.isFinite(ok!.depth)).toBe(true);
  });

  it('builds finite golden spiral points for the φ overlay', () => {
    const pts = buildGoldenSpiralPoints(500, 400, 220, 40);
    expect(pts).toHaveLength(40);
    expect(pts.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true);

    const radii = pts.map((p) => Math.hypot(p.x - 500, p.y - 400));
    expect(radii[radii.length - 1]).toBeCloseTo(220, 4);
    for (let i = 1; i < radii.length; i += 1) {
      expect(radii[i]).toBeGreaterThan(radii[i - 1]);
    }

    expect(buildGoldenSpiralPoints(500, 400, 0, 40)).toEqual([]);
    expect(buildGoldenSpiralPoints(500, 400, 220, 0)).toEqual([]);
  });
});
