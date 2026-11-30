import { useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { prefersReducedMotion } from '../lib/reducedMotion';

export const activeLenis: { current: Lenis | null } = { current: null };

export interface SmoothScrollControls {
  scrollToSection: (slug: string) => void;
  scrollToTop: () => void;
}

function getNativeScrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? 'auto' : 'smooth';
}

/**
 * Initializes Lenis smooth scrolling synchronized with GSAP's ticker and ScrollTrigger,
 * automatically falling back to native scrolling when disabled or when reduced motion is preferred.
 */
export function useSmoothScroll(enabled: boolean): SmoothScrollControls {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (!enabled || prefersReducedMotion()) {
      lenisRef.current = null;
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    activeLenis.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (timeSeconds: number): void => {
      lenis.raf(timeSeconds * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.off('scroll', ScrollTrigger.update);
      lenis.destroy();
      lenisRef.current = null;
      activeLenis.current = null;
    };
  }, [enabled]);

  const scrollToSection = useCallback((slug: string): void => {
    const cleanSlug = slug.replace(/^#/, '');
    if (!cleanSlug) {
      return;
    }
    if (lenisRef.current) {
      lenisRef.current.scrollTo(`#${cleanSlug}`);
      return;
    }

    const target = document.getElementById(cleanSlug);
    target?.scrollIntoView({ behavior: getNativeScrollBehavior() });
  }, []);

  const scrollToTop = useCallback((): void => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0);
      return;
    }

    window.scrollTo({ top: 0, behavior: getNativeScrollBehavior() });
  }, []);

  return { scrollToSection, scrollToTop };
}
