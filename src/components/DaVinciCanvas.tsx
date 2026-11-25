import { type JSX, type RefObject, useEffect, useRef } from 'react';
import {
  GOLDEN_RATIO,
  type ProjectedPoint,
  RHOMBICUBOCTAHEDRON_EDGES,
  RHOMBICUBOCTAHEDRON_VERTICES,
  buildGoldenSpiralPoints,
  projectPoint3D,
  rotatePoint3D,
} from '../lib/davinciGeometry';

export interface DaVinciCanvasProps {
  showGoldenMesh: boolean;
  scrollProgress: number;
}

interface CanvasMetrics {
  width: number;
  height: number;
  dpr: number;
}

interface MotionState {
  elapsed: number;
  lastTimestamp: number | null;
  tiltX: number;
  tiltY: number;
  targetTiltX: number;
  targetTiltY: number;
  goldenReveal: number;
}

interface ScenePose {
  rx: number;
  ry: number;
  rz: number;
  goldenReveal: number;
  scrollFactor: number;
}

const INK_COLOR = '#2c2c2c';
const INK_MUTED_COLOR = '#595855';
const SIENNA_COLOR = '#9a5b1f';
const OCHRE_COLOR = '#d49653';

const STATIC_POSE = { rx: 0.44, ry: 0.64, rz: 0.14 };
const COMPASS_TICK_COUNT = 72;
const MAX_FRAME_DT_SECONDS = 0.05;

function clampDpr(rawDpr: number): number {
  if (!Number.isFinite(rawDpr) || rawDpr <= 0) {
    return 1;
  }
  return Math.min(3, Math.max(1, rawDpr));
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(1, Math.max(0, value));
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function resolveCanvasMetrics(canvas: HTMLCanvasElement): CanvasMetrics | null {
  const rect = canvas.getBoundingClientRect();
  if (!Number.isFinite(rect.width) || !Number.isFinite(rect.height)) {
    return null;
  }
  if (rect.width <= 0 || rect.height <= 0) {
    return null;
  }

  const dpr = clampDpr(typeof window !== 'undefined' ? window.devicePixelRatio : 1);
  const backingWidth = Math.round(rect.width * dpr);
  const backingHeight = Math.round(rect.height * dpr);

  if (canvas.width !== backingWidth) {
    canvas.width = backingWidth;
  }
  if (canvas.height !== backingHeight) {
    canvas.height = backingHeight;
  }

  return { width: rect.width, height: rect.height, dpr };
}

function drawDraftingFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  ringRadius: number,
): void {
  const cx = width / 2;
  const cy = height / 2;
  const outerRadius = ringRadius * 1.12;
  const innerGoldenRadius = ringRadius / GOLDEN_RATIO;
  const squareHalf = ringRadius / Math.SQRT2;
  const axisReach = ringRadius * 1.3;

  ctx.save();
  ctx.strokeStyle = INK_COLOR;

  // Outer compass drafting ring
  ctx.globalAlpha = 0.16;
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.arc(cx, cy, outerRadius, 0, Math.PI * 2);
  ctx.stroke();

  // Main Vitruvian circle
  ctx.globalAlpha = 0.24;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, ringRadius, 0, Math.PI * 2);
  ctx.stroke();

  // Inscribed Vitruvian square
  ctx.globalAlpha = 0.2;
  ctx.beginPath();
  ctx.rect(cx - squareHalf, cy - squareHalf, squareHalf * 2, squareHalf * 2);
  ctx.stroke();

  // Inner φ harmonic circle
  ctx.globalAlpha = 0.14;
  ctx.setLineDash([3, 5]);
  ctx.beginPath();
  ctx.arc(cx, cy, innerGoldenRadius, 0, Math.PI * 2);
  ctx.stroke();

  // Architectural centerlines and 45° construction diagonals
  ctx.setLineDash([]);
  ctx.globalAlpha = 0.11;
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.moveTo(cx - axisReach, cy);
  ctx.lineTo(cx + axisReach, cy);
  ctx.moveTo(cx, cy - axisReach);
  ctx.lineTo(cx, cy + axisReach);
  const diagReach = axisReach * 0.78;
  ctx.moveTo(cx - diagReach, cy - diagReach);
  ctx.lineTo(cx + diagReach, cy + diagReach);
  ctx.moveTo(cx - diagReach, cy + diagReach);
  ctx.lineTo(cx + diagReach, cy - diagReach);
  ctx.stroke();

  ctx.restore();
}

function drawCompassTicks(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerRadius: number,
): void {
  ctx.save();
  ctx.strokeStyle = INK_COLOR;

  for (let i = 0; i < COMPASS_TICK_COUNT; i += 1) {
    const angle = (i / COMPASS_TICK_COUNT) * Math.PI * 2;
    const isMajor = i % 9 === 0;
    const isMedium = !isMajor && i % 3 === 0;
    const tickLength = isMajor ? 12 : isMedium ? 7 : 4;

    ctx.globalAlpha = isMajor ? 0.36 : isMedium ? 0.22 : 0.14;
    ctx.lineWidth = isMajor ? 1 : 0.75;

    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    ctx.beginPath();
    ctx.moveTo(cx + outerRadius * cos, cy + outerRadius * sin);
    ctx.lineTo(cx + (outerRadius + tickLength) * cos, cy + (outerRadius + tickLength) * sin);
    ctx.stroke();
  }

  ctx.fillStyle = INK_MUTED_COLOR;
  ctx.globalAlpha = 0.45;
  ctx.font = '500 10px "DM Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const cardinalOffset = outerRadius + 22;
  ctx.fillText('0°', cx + cardinalOffset, cy);
  ctx.fillText('90°', cx, cy + cardinalOffset);
  ctx.fillText('180°', cx - cardinalOffset, cy);
  ctx.fillText('270°', cx, cy - cardinalOffset);

  ctx.restore();
}

interface ProjectedEdge {
  a: ProjectedPoint;
  b: ProjectedPoint;
  avgDepth: number;
}

function buildSortedPolyhedronEdges(
  projected: ReadonlyArray<ProjectedPoint | null>,
): ProjectedEdge[] {
  const edges: ProjectedEdge[] = [];

  for (const [aIdx, bIdx] of RHOMBICUBOCTAHEDRON_EDGES) {
    const a = projected[aIdx];
    const b = projected[bIdx];
    if (a && b) {
      edges.push({ a, b, avgDepth: (a.depth + b.depth) / 2 });
    }
  }

  return edges.sort((lhs, rhs) => lhs.avgDepth - rhs.avgDepth);
}

function drawSinglePolyhedronEdge(ctx: CanvasRenderingContext2D, edge: ProjectedEdge): void {
  if (edge.avgDepth >= 0) {
    ctx.setLineDash([]);
    ctx.lineWidth = 1.2 + edge.avgDepth * 0.45;
    ctx.globalAlpha = 0.48 + edge.avgDepth * 0.42;
  } else {
    const depthRatio = clamp01((edge.avgDepth + 1) / 2);
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 0.85;
    ctx.globalAlpha = 0.16 + depthRatio * 0.2;
  }

  ctx.beginPath();
  ctx.moveTo(edge.a.x, edge.a.y);
  ctx.lineTo(edge.b.x, edge.b.y);
  ctx.stroke();
}

function drawPolyhedronEdges(
  ctx: CanvasRenderingContext2D,
  sortedEdges: readonly ProjectedEdge[],
): void {
  ctx.strokeStyle = INK_COLOR;

  for (const edge of sortedEdges) {
    drawSinglePolyhedronEdge(ctx, edge);
  }
}

function drawPolyhedronVertices(
  ctx: CanvasRenderingContext2D,
  projected: ReadonlyArray<ProjectedPoint | null>,
): void {
  ctx.setLineDash([]);
  ctx.fillStyle = SIENNA_COLOR;

  const validPoints = projected.filter((point): point is ProjectedPoint => point !== null);
  for (const point of validPoints) {
    const isFront = point.depth >= 0;
    ctx.globalAlpha = isFront ? 0.68 : 0.26;
    ctx.beginPath();
    ctx.arc(point.x, point.y, isFront ? 2.1 : 1.35, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPolyhedron(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scale: number,
  pose: ScenePose,
): void {
  const projected: Array<ProjectedPoint | null> = RHOMBICUBOCTAHEDRON_VERTICES.map((vertex) => {
    const rotated = rotatePoint3D(vertex, pose.rx, pose.ry, pose.rz);
    return projectPoint3D(rotated, width, height, scale);
  });

  const sortedEdges = buildSortedPolyhedronEdges(projected);

  ctx.save();
  drawPolyhedronEdges(ctx, sortedEdges);
  drawPolyhedronVertices(ctx, projected);
  ctx.restore();
}

function drawGoldenMesh(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  ringRadius: number,
  goldenReveal: number,
): void {
  if (goldenReveal <= 0.01) {
    return;
  }

  const spiralPoints = buildGoldenSpiralPoints(cx, cy, ringRadius, 88);
  if (spiralPoints.length < 2) {
    return;
  }

  const visibleCount = Math.max(2, Math.round(spiralPoints.length * goldenReveal));
  const goldenOffset = ringRadius / GOLDEN_RATIO;

  ctx.save();

  // Golden ratio section lines
  ctx.strokeStyle = OCHRE_COLOR;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.55 * goldenReveal;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(cx - ringRadius, cy - goldenOffset);
  ctx.lineTo(cx + ringRadius, cy - goldenOffset);
  ctx.moveTo(cx - ringRadius, cy + goldenOffset);
  ctx.lineTo(cx + ringRadius, cy + goldenOffset);
  ctx.moveTo(cx - goldenOffset, cy - ringRadius);
  ctx.lineTo(cx - goldenOffset, cy + ringRadius);
  ctx.moveTo(cx + goldenOffset, cy - ringRadius);
  ctx.lineTo(cx + goldenOffset, cy + ringRadius);
  ctx.stroke();

  // Logarithmic golden spiral
  ctx.setLineDash([]);
  ctx.strokeStyle = SIENNA_COLOR;
  ctx.lineWidth = 1.6;
  ctx.globalAlpha = 0.78 * goldenReveal;
  ctx.beginPath();
  ctx.moveTo(spiralPoints[0].x, spiralPoints[0].y);
  for (let i = 1; i < visibleCount; i += 1) {
    ctx.lineTo(spiralPoints[i].x, spiralPoints[i].y);
  }
  ctx.stroke();

  // Drafting callouts
  ctx.fillStyle = SIENNA_COLOR;
  ctx.globalAlpha = 0.88 * goldenReveal;
  ctx.font = '500 11px "DM Sans", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('φ = 1.618', cx + goldenOffset + 8, cy - goldenOffset - 8);
  ctx.fillText('SECTIO AUREA', cx - ringRadius + 6, cy + goldenOffset + 16);

  ctx.restore();
}

function drawDaVinciScene(
  ctx: CanvasRenderingContext2D,
  metrics: CanvasMetrics,
  pose: ScenePose,
): void {
  const { width, height, dpr } = metrics;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const cx = width / 2;
  const cy = height / 2;
  const baseRadius = Math.min(width, height) * 0.35;
  const ringRadius = baseRadius * (1 + pose.scrollFactor * 0.08);
  const polyScale = baseRadius * 0.72 * (1 + pose.scrollFactor * 0.14);

  drawDraftingFrame(ctx, width, height, ringRadius);
  drawCompassTicks(ctx, cx, cy, ringRadius * 1.12);
  drawPolyhedron(ctx, width, height, polyScale, pose);
  drawGoldenMesh(ctx, cx, cy, ringRadius, pose.goldenReveal);
}

function renderStaticScene(
  canvas: HTMLCanvasElement,
  showGoldenMesh: boolean,
  scrollProgress: number,
): void {
  const ctx = canvas.getContext('2d');
  const metrics = resolveCanvasMetrics(canvas);
  if (!ctx || !metrics) {
    return;
  }

  const scrollFactor = clamp01(scrollProgress);
  drawDaVinciScene(ctx, metrics, {
    rx: STATIC_POSE.rx + scrollFactor * 0.35,
    ry: STATIC_POSE.ry + scrollFactor * 0.55,
    rz: STATIC_POSE.rz,
    goldenReveal: showGoldenMesh ? 1 : 0,
    scrollFactor,
  });
}

function advanceMotionState(
  state: MotionState,
  timestamp: number,
  showGoldenMesh: boolean,
): void {
  const rawDt = state.lastTimestamp === null ? 0.016 : (timestamp - state.lastTimestamp) / 1000;
  state.lastTimestamp = timestamp;
  const dt = Math.min(MAX_FRAME_DT_SECONDS, Math.max(0.001, rawDt));
  state.elapsed += dt;

  const tiltDamping = 1 - Math.exp(-dt * 5.5);
  state.tiltX += (state.targetTiltX - state.tiltX) * tiltDamping;
  state.tiltY += (state.targetTiltY - state.tiltY) * tiltDamping;

  const targetGolden = showGoldenMesh ? 1 : 0;
  state.goldenReveal += (targetGolden - state.goldenReveal) * (1 - Math.exp(-dt * 7));
}

function renderAnimatedFrame(
  canvas: HTMLCanvasElement,
  state: MotionState,
  props: DaVinciCanvasProps,
): void {
  const ctx = canvas.getContext('2d');
  const metrics = resolveCanvasMetrics(canvas);
  if (!ctx || !metrics) {
    return;
  }

  const scrollFactor = clamp01(props.scrollProgress);
  drawDaVinciScene(ctx, metrics, {
    rx: 0.38 + Math.sin(state.elapsed * 0.35) * 0.08 + state.tiltX + scrollFactor * 0.35,
    ry: 0.55 + state.elapsed * 0.18 + state.tiltY + scrollFactor * 0.55,
    rz: 0.12 + Math.cos(state.elapsed * 0.22) * 0.04,
    goldenReveal: state.goldenReveal,
    scrollFactor,
  });
}

function subscribeReducedMotionCanvas(
  canvas: HTMLCanvasElement,
  propsRef: RefObject<DaVinciCanvasProps>,
): () => void {
  const redrawStatic = (): void => {
    renderStaticScene(canvas, propsRef.current.showGoldenMesh, propsRef.current.scrollProgress);
  };

  const resizeObserver =
    typeof ResizeObserver !== 'undefined' ? new ResizeObserver(redrawStatic) : null;
  if (resizeObserver && canvas.parentElement) {
    resizeObserver.observe(canvas.parentElement);
  }

  redrawStatic();
  window.addEventListener('resize', redrawStatic, { passive: true });

  return () => {
    window.removeEventListener('resize', redrawStatic);
    resizeObserver?.disconnect();
  };
}

function startCanvasMotionLoop(
  canvas: HTMLCanvasElement,
  propsRef: RefObject<DaVinciCanvasProps>,
): () => void {
  const state: MotionState = {
    elapsed: 0,
    lastTimestamp: null,
    tiltX: 0,
    tiltY: 0,
    targetTiltX: 0,
    targetTiltY: 0,
    goldenReveal: propsRef.current.showGoldenMesh ? 1 : 0,
  };

  const handlePointerMove = (event: PointerEvent): void => {
    const vw = window.innerWidth || 1;
    const vh = window.innerHeight || 1;
    state.targetTiltX = -((event.clientY / vh) * 2 - 1) * 0.35;
    state.targetTiltY = ((event.clientX / vw) * 2 - 1) * 0.45;
  };

  window.addEventListener('pointermove', handlePointerMove, { passive: true });

  let isDisposed = false;
  let rafId: number | null = null;

  const tick = (timestamp: number): void => {
    if (isDisposed) {
      return;
    }

    advanceMotionState(state, timestamp, propsRef.current.showGoldenMesh);
    renderAnimatedFrame(canvas, state, propsRef.current);
    rafId = window.requestAnimationFrame(tick);
  };

  rafId = window.requestAnimationFrame(tick);

  return () => {
    isDisposed = true;
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
    }
    window.removeEventListener('pointermove', handlePointerMove);
  };
}

/**
 * High-DPR HTML5 2D Canvas rendering Leonardo da Vinci's De Divina Proportione
 * rhombicuboctahedron nested inside Vitruvian drafting geometry with damped pointer
 * inertia, scroll unfolding, and reduced-motion static fallback.
 */
export function DaVinciCanvas({ showGoldenMesh, scrollProgress }: DaVinciCanvasProps): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef<DaVinciCanvasProps>({ showGoldenMesh, scrollProgress });
  const hasMountedRef = useRef(false);

  useEffect(() => {
    propsRef.current = { showGoldenMesh, scrollProgress };
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (prefersReducedMotion() && canvasRef.current) {
      renderStaticScene(canvasRef.current, showGoldenMesh, scrollProgress);
    }
  }, [showGoldenMesh, scrollProgress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    return prefersReducedMotion()
      ? subscribeReducedMotionCanvas(canvas, propsRef)
      : startCanvasMotionLoop(canvas, propsRef);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="davinci-canvas"
      className="pointer-events-none block h-full w-full"
    />
  );
}
