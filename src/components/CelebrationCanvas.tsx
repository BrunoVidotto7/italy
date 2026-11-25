import { type JSX, useEffect, useRef } from 'react';

export interface CelebrationCanvasProps {
  className?: string;
}

interface CanvasMetrics {
  width: number;
  height: number;
  dpr: number;
}

interface SparkParticle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  driftAmp: number;
  driftFreq: number;
  phase: number;
  rotation: number;
  spin: number;
  alpha: number;
  color: string;
  kind: 'diamond' | 'compass';
}

const PARTICLE_COUNT = 32;
const MAX_DT_SECONDS = 0.05;
const SPARK_COLORS = ['#d49653', '#d8cbb8', '#ffedd7', '#9a5b1f'] as const;

function clampDpr(rawDpr: number): number {
  if (!Number.isFinite(rawDpr) || rawDpr <= 0) {
    return 1;
  }
  return Math.min(3, Math.max(1, rawDpr));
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

function seededUnit(seed: number): number {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
}

function createParticles(width: number, height: number): SparkParticle[] {
  const particles: SparkParticle[] = [];

  for (let i = 0; i < PARTICLE_COUNT; i += 1) {
    const u1 = seededUnit(i + 1);
    const u2 = seededUnit(i + 101);
    const u3 = seededUnit(i + 201);
    const u4 = seededUnit(i + 301);

    particles.push({
      x: u1 * width,
      y: u2 * height,
      size: 4 + u3 * 7,
      speedY: 16 + u4 * 26,
      driftAmp: 6 + u2 * 14,
      driftFreq: 0.7 + u3 * 0.9,
      phase: u1 * Math.PI * 2,
      rotation: u4 * Math.PI,
      spin: (u3 - 0.5) * 0.8,
      alpha: 0.28 + u4 * 0.45,
      color: SPARK_COLORS[i % SPARK_COLORS.length],
      kind: i % 3 === 0 ? 'compass' : 'diamond',
    });
  }

  return particles;
}

function drawDiamondSpark(ctx: CanvasRenderingContext2D, particle: SparkParticle): void {
  const s = particle.size;
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.lineTo(s * 0.68, 0);
  ctx.lineTo(0, s);
  ctx.lineTo(-s * 0.68, 0);
  ctx.closePath();
  ctx.stroke();

  ctx.globalAlpha = particle.alpha * 0.35;
  ctx.fill();
}

function drawCompassSpark(ctx: CanvasRenderingContext2D, particle: SparkParticle): void {
  const s = particle.size * 1.15;
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.lineTo(0, s);
  ctx.moveTo(-s, 0);
  ctx.lineTo(s, 0);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, s * 0.28, 0, Math.PI * 2);
  ctx.stroke();
}

function drawConstellation(
  ctx: CanvasRenderingContext2D,
  metrics: CanvasMetrics,
  particles: readonly SparkParticle[],
  elapsedSeconds: number,
): void {
  ctx.setTransform(metrics.dpr, 0, 0, metrics.dpr, 0, 0);
  ctx.clearRect(0, 0, metrics.width, metrics.height);

  for (const particle of particles) {
    const driftX = Math.sin(elapsedSeconds * particle.driftFreq + particle.phase) * particle.driftAmp;
    ctx.save();
    ctx.translate(particle.x + driftX, particle.y);
    ctx.rotate(particle.rotation);
    ctx.strokeStyle = particle.color;
    ctx.fillStyle = particle.color;
    ctx.lineWidth = 1;
    ctx.globalAlpha = particle.alpha;

    if (particle.kind === 'compass') {
      drawCompassSpark(ctx, particle);
    } else {
      drawDiamondSpark(ctx, particle);
    }

    ctx.restore();
  }
}

function advanceParticles(particles: SparkParticle[], dt: number, height: number): void {
  for (const particle of particles) {
    particle.y -= particle.speedY * dt;
    particle.rotation += particle.spin * dt;
    if (particle.y < -particle.size * 2) {
      particle.y = height + particle.size * 2;
    }
  }
}

function renderStaticConstellation(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  const metrics = resolveCanvasMetrics(canvas);
  if (!ctx || !metrics) {
    return;
  }

  const particles = createParticles(metrics.width, metrics.height);
  drawConstellation(ctx, metrics, particles, 0);
}

function subscribeReducedCelebration(canvas: HTMLCanvasElement): () => void {
  const redraw = (): void => {
    renderStaticConstellation(canvas);
  };

  const resizeObserver =
    typeof ResizeObserver !== 'undefined' ? new ResizeObserver(redraw) : null;
  if (resizeObserver && canvas.parentElement) {
    resizeObserver.observe(canvas.parentElement);
  }

  redraw();
  window.addEventListener('resize', redraw, { passive: true });

  return () => {
    window.removeEventListener('resize', redraw);
    resizeObserver?.disconnect();
  };
}

interface AnimationState {
  particles: SparkParticle[];
  lastWidth: number;
  elapsed: number;
  lastTimestamp: number | null;
}

function rescaleParticlesX(particles: SparkParticle[], prevWidth: number, nextWidth: number): void {
  if (prevWidth <= 0) {
    return;
  }
  const ratio = nextWidth / prevWidth;
  for (const particle of particles) {
    particle.x *= ratio;
  }
}

function renderCelebrationFrame(
  canvas: HTMLCanvasElement,
  state: AnimationState,
  timestamp: number,
): void {
  const ctx = canvas.getContext('2d');
  const metrics = resolveCanvasMetrics(canvas);
  if (!ctx || !metrics) {
    return;
  }

  if (state.particles.length === 0) {
    state.particles = createParticles(metrics.width, metrics.height);
    state.lastWidth = metrics.width;
  } else if (Math.abs(metrics.width - state.lastWidth) > 1) {
    rescaleParticlesX(state.particles, state.lastWidth, metrics.width);
    state.lastWidth = metrics.width;
  }

  const rawDt = state.lastTimestamp === null ? 0.016 : (timestamp - state.lastTimestamp) / 1000;
  state.lastTimestamp = timestamp;
  const dt = Math.min(MAX_DT_SECONDS, Math.max(0.001, rawDt));
  state.elapsed += dt;

  advanceParticles(state.particles, dt, metrics.height);
  drawConstellation(ctx, metrics, state.particles, state.elapsed);
}

function startCelebrationLoop(canvas: HTMLCanvasElement): () => void {
  const state: AnimationState = {
    particles: [],
    lastWidth: 0,
    elapsed: 0,
    lastTimestamp: null,
  };
  let isDisposed = false;
  let rafId: number | null = null;

  const tick = (timestamp: number): void => {
    if (isDisposed) {
      return;
    }
    renderCelebrationFrame(canvas, state, timestamp);
    rafId = window.requestAnimationFrame(tick);
  };

  rafId = window.requestAnimationFrame(tick);

  return () => {
    isDisposed = true;
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
    }
  };
}

/**
 * Lightweight 2D Canvas rendering subtle rising ochre and warm parchment
 * geometric diamonds & compass sparks behind the "Projeto Aprovado" plate.
 */
export function CelebrationCanvas({ className = '' }: CelebrationCanvasProps): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    return prefersReducedMotion()
      ? subscribeReducedCelebration(canvas)
      : startCelebrationLoop(canvas);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="celebration-canvas"
      className={['pointer-events-none block h-full w-full', className].filter(Boolean).join(' ')}
    />
  );
}
