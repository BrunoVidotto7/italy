export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface ProjectedPoint {
  x: number;
  y: number;
  depth: number;
}

export const GOLDEN_RATIO = (1 + Math.sqrt(5)) / 2;

const RHOMBICUBOCTAHEDRON_LONG = 1 + Math.SQRT2;
const PRE_NORMALIZED_EDGE_LENGTH_SQ = 4;
const EDGE_MATCH_EPSILON = 1e-6;
const MIN_PROJECTION_DENOMINATOR = 0.05;
const GOLDEN_SPIRAL_TURNS_RAD = 4.5 * Math.PI;

function buildRawRhombicuboctahedronVertices(): Vec3[] {
  const vertices: Vec3[] = [];

  for (let axis = 0; axis < 3; axis += 1) {
    for (let mask = 0; mask < 8; mask += 1) {
      const sx = mask & 1 ? 1 : -1;
      const sy = mask & 2 ? 1 : -1;
      const sz = mask & 4 ? 1 : -1;

      if (axis === 0) {
        vertices.push({ x: sx * RHOMBICUBOCTAHEDRON_LONG, y: sy, z: sz });
      } else if (axis === 1) {
        vertices.push({ x: sx, y: sy * RHOMBICUBOCTAHEDRON_LONG, z: sz });
      } else {
        vertices.push({ x: sx, y: sy, z: sz * RHOMBICUBOCTAHEDRON_LONG });
      }
    }
  }

  return vertices;
}

function normalizeVec3(v: Vec3): Vec3 {
  const length = Math.hypot(v.x, v.y, v.z) || 1;
  return {
    x: v.x / length,
    y: v.y / length,
    z: v.z / length,
  };
}

function buildNearestNeighborEdges(rawVertices: readonly Vec3[]): [number, number][] {
  const edges: [number, number][] = [];

  for (let i = 0; i < rawVertices.length; i += 1) {
    const a = rawVertices[i];
    for (let j = i + 1; j < rawVertices.length; j += 1) {
      const b = rawVertices[j];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const dz = a.z - b.z;
      const distSq = dx * dx + dy * dy + dz * dz;

      if (Math.abs(distSq - PRE_NORMALIZED_EDGE_LENGTH_SQ) < EDGE_MATCH_EPSILON) {
        edges.push([i, j]);
      }
    }
  }

  return edges;
}

const RAW_RHOMBICUBOCTAHEDRON_VERTICES = buildRawRhombicuboctahedronVertices();

/**
 * Unit-sphere normalized vertices of Leonardo da Vinci's De Divina Proportione
 * rhombicuboctahedron (24 vertices, all permutations of (±1, ±1, ±(1 + √2))).
 */
export const RHOMBICUBOCTAHEDRON_VERTICES: readonly Vec3[] =
  RAW_RHOMBICUBOCTAHEDRON_VERTICES.map(normalizeVec3);

/**
 * 48 nearest-neighbor edge index pairs connecting vertices at pre-normalized distance 2.
 */
export const RHOMBICUBOCTAHEDRON_EDGES: readonly [number, number][] =
  buildNearestNeighborEdges(RAW_RHOMBICUBOCTAHEDRON_VERTICES);

/**
 * Rotates a 3D point around the X, Y, and optional Z axes in radians.
 */
export function rotatePoint3D(p: Vec3, rx: number, ry: number, rz = 0): Vec3 {
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y1 = p.y * cosX - p.z * sinX;
  const z1 = p.y * sinX + p.z * cosX;

  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x2 = p.x * cosY + z1 * sinY;
  const z2 = -p.x * sinY + z1 * cosY;

  if (rz === 0) {
    return { x: x2, y: y1, z: z2 };
  }

  const cosZ = Math.cos(rz);
  const sinZ = Math.sin(rz);
  return {
    x: x2 * cosZ - y1 * sinZ,
    y: x2 * sinZ + y1 * cosZ,
    z: z2,
  };
}

/**
 * Projects a 3D point onto 2D viewport coordinates using perspective projection.
 * Returns null when viewport dimensions, scale, fov, or point coordinates are invalid.
 */
export function projectPoint3D(
  p: Vec3,
  width: number,
  height: number,
  scale: number,
  fov = 4.2,
): ProjectedPoint | null {
  if (
    !Number.isFinite(p.x) ||
    !Number.isFinite(p.y) ||
    !Number.isFinite(p.z) ||
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    !Number.isFinite(scale) ||
    !Number.isFinite(fov)
  ) {
    return null;
  }

  if (width <= 0 || height <= 0 || scale <= 0 || fov <= 0) {
    return null;
  }

  const denominator = fov - p.z;
  if (denominator <= MIN_PROJECTION_DENOMINATOR) {
    return null;
  }

  const perspective = fov / denominator;
  return {
    x: width / 2 + p.x * scale * perspective,
    y: height / 2 - p.y * scale * perspective,
    depth: p.z,
  };
}

/**
 * Generates sample points along a logarithmic golden spiral (growth factor φ per quarter turn)
 * centered at (cx, cy) expanding outward to maxRadius.
 */
export function buildGoldenSpiralPoints(
  cx: number,
  cy: number,
  maxRadius: number,
  steps = 72,
): Array<{ x: number; y: number }> {
  if (
    !Number.isFinite(cx) ||
    !Number.isFinite(cy) ||
    !Number.isFinite(maxRadius) ||
    !Number.isFinite(steps)
  ) {
    return [];
  }

  const count = Math.floor(steps);
  if (maxRadius <= 0 || count < 1) {
    return [];
  }

  const growthRate = (2 * Math.log(GOLDEN_RATIO)) / Math.PI;
  const points: Array<{ x: number; y: number }> = [];

  for (let i = 0; i < count; i += 1) {
    const t = count === 1 ? 1 : i / (count - 1);
    const theta = t * GOLDEN_SPIRAL_TURNS_RAD;
    const radius = maxRadius * Math.exp(growthRate * (theta - GOLDEN_SPIRAL_TURNS_RAD));
    points.push({
      x: cx + radius * Math.cos(theta),
      y: cy + radius * Math.sin(theta),
    });
  }

  return points;
}
