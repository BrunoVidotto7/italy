import { type JSX, type RefObject, useEffect, useRef } from 'react';
import { observeCanvasResize, resolveCanvasMetrics } from '../lib/canvas';
import { drawDaVinciScene, renderStaticScene } from '../lib/davinciScene';
import { clampUnit } from '../lib/numbers';
import { prefersReducedMotion } from '../lib/reducedMotion';

export interface DaVinciCanvasProps {
  showGoldenMesh: boolean;
  scrollProgress: number;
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

const MAX_FRAME_DT_SECONDS = 0.05;

function advanceMotionState(state: MotionState, timestamp: number, showGoldenMesh: boolean): void {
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

  const scrollFactor = clampUnit(props.scrollProgress);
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
  return observeCanvasResize(canvas, () => {
    renderStaticScene(canvas, propsRef.current.showGoldenMesh, propsRef.current.scrollProgress);
  });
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
