import { type JSX, useEffect, useRef } from 'react';
import { resolveCanvasMetrics, observeCanvasResize } from '../lib/canvas';
import { buildSanPietroSegments, visibleSegmentCount } from '../lib/sanPietroGeometry';

const DRAW_MS = 2500;

export interface SanPietroCanvasProps {
  revealed?: boolean;
  lit: boolean;
  scrollProgress: number;
}

/** Hand-inked St Peter's study: dome, façade, colonnade arms and obelisk drawn progressively. */
export function SanPietroCanvas({
  lit,
  scrollProgress,
  revealed = true,
}: SanPietroCanvasProps): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const litRef = useRef(lit);
  const scrollRef = useRef(scrollProgress);
  const revealedRef = useRef(revealed);
  const progressRef = useRef(0);
  const drawRef = useRef<() => void>(() => {});

  litRef.current = lit;
  scrollRef.current = scrollProgress;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const reduced =
      typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    progressRef.current = reduced ? 1 : 0;

    const draw = () => {
      const metrics = resolveCanvasMetrics(canvas);
      if (!metrics) {
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return;
      }
      const { width, height, dpr } = metrics;
      ctx.save();
      ctx.scale?.(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      ctx.translate(0, scrollRef.current * height * 0.08);

      const cx = width / 2;
      const cy = 0.4 * height;
      if (litRef.current) {
        for (const [radius, alpha] of [
          [0.3, 0.1],
          [0.22, 0.14],
          [0.14, 0.2],
        ] as const) {
          ctx.beginPath();
          ctx.arc(cx, cy, radius * height, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(216,146,64,${alpha})`;
          ctx.fill();
        }
      }

      const segments = buildSanPietroSegments(width, height);
      const count = visibleSegmentCount(segments.length, progressRef.current);
      ctx.strokeStyle = 'rgba(58,50,38,0.82)';
      ctx.lineWidth = Math.max(1, width / 900);
      ctx.lineCap = 'round';
      for (let i = 0; i < count; i += 1) {
        const s = segments[i];
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x2, s.y2);
        ctx.stroke();
      }
      ctx.restore();
    };
    drawRef.current = draw;

    const stopObserving = observeCanvasResize(canvas, draw);

    let raf = 0;
    if (!reduced && revealedRef.current) {
      const start = performance.now();
      const tick = (t: number) => {
        progressRef.current = Math.min(1, (t - start) / DRAW_MS);
        draw();
        if (progressRef.current < 1) {
          raf = requestAnimationFrame(tick);
        }
      };
      raf = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(raf);
      stopObserving();
    };
  }, [revealed]);

  useEffect(() => {
    drawRef.current();
  }, [lit, scrollProgress]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="san-pietro-canvas"
      className="h-full w-full"
      aria-hidden="true"
    />
  );
}
