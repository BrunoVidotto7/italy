import { useEffect, useRef, useState, type JSX } from 'react';
import gsap from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { prefersReducedMotion } from '../../lib/reducedMotion';

gsap.registerPlugin(MotionPathPlugin);

const ROUTE = 'M40 240 C 150 60, 300 60, 330 150 S 440 120, 470 80';
const FALLBACK_LENGTH = 620;

function PlaneGlyph(): JSX.Element {
  return (
    <path
      d="M5 30 L100 22 L105 30 L100 38Z M45 28 L70 2 L80 2 L65 28Z M45 32 L70 58 L80 58 L65 32Z M10 30 L4 14 L14 14 L24 28Z"
      fill="#fff"
      stroke="#3b2f22"
      strokeWidth="4"
      strokeLinejoin="round"
      transform="scale(0.55) translate(-52,-30)"
    />
  );
}

function measureRoute(path: SVGPathElement | null): number {
  if (path && typeof path.getTotalLength === 'function') {
    try {
      const len = path.getTotalLength();
      if (Number.isFinite(len) && len > 0) {
        return len;
      }
    } catch {
      /* geometry unavailable */
    }
  }
  return FALLBACK_LENGTH;
}

export function FlightMap({ play }: { play: boolean }): JSX.Element {
  const reduced = prefersReducedMotion();
  const [flight, setFlight] = useState<'idle' | 'flying' | 'done'>(reduced ? 'done' : 'idle');
  const routeRef = useRef<SVGPathElement | null>(null);
  const planeRef = useRef<SVGGElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (reduced || !play || timelineRef.current) {
      return;
    }
    setFlight('flying');
    const routeLen = measureRoute(routeRef.current);
    const tl = gsap.timeline({ onComplete: () => setFlight('done') });
    tl.fromTo(
      routeRef.current,
      { strokeDashoffset: routeLen },
      { strokeDashoffset: 0, duration: 3.5, ease: 'none' },
      0,
    );
    tl.to(
      planeRef.current,
      {
        duration: 3.5,
        ease: 'none',
        motionPath: { path: ROUTE, align: routeRef.current ?? undefined, autoRotate: true },
      },
      0,
    );
    timelineRef.current = tl;
    return () => {
      tl.kill();
      timelineRef.current = null;
    };
  }, [play, reduced]);

  useEffect(
    () => () => {
      timelineRef.current?.kill();
    },
    [],
  );

  return (
    <button
      type="button"
      aria-label="Ver o avião voar de novo"
      data-testid="flight-map"
      data-flight={flight}
      onClick={reduced ? undefined : () => timelineRef.current?.restart()}
      className="relative block w-full cursor-pointer"
    >
      <svg viewBox="0 0 520 300" className="w-full" aria-hidden="true">
        <path
          ref={routeRef}
          d={ROUTE}
          fill="none"
          stroke="var(--color-sienna)"
          strokeWidth="2.5"
          strokeDasharray="6 8"
          strokeDashoffset={reduced ? 0 : undefined}
        />
        <circle cx="40" cy="240" r="5" fill="var(--color-sienna)" />
        <circle cx="330" cy="150" r="5" fill="var(--color-sienna)" />
        <circle cx="470" cy="80" r="5" fill="var(--color-sienna)" />
        <g
          ref={planeRef}
          transform={flight === 'done' && reduced ? 'translate(470,80)' : undefined}
        >
          <PlaneGlyph />
        </g>
      </svg>
      <span className="font-hand absolute left-[2%] top-[86%] text-base sm:text-lg">São Paulo</span>
      <span className="font-hand absolute left-[58%] top-[55%] text-base sm:text-lg">Roma</span>
      <span className="font-hand absolute left-[78%] top-[14%] text-base sm:text-lg">Veneza</span>
    </button>
  );
}
