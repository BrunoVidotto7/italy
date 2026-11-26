import { type JSX, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CodexChrome } from './components/CodexChrome';
import { CreationOfAdamInterlude } from './components/CreationOfAdamInterlude';
import { Preloader } from './components/Preloader';
import { TavolaIDaVinci } from './components/chapters/TavolaIDaVinci';
import { TavolaIIIFirenze } from './components/chapters/TavolaIIIFirenze';
import { TavolaIIRoma } from './components/chapters/TavolaIIRoma';
import { TavolaIVNapoli } from './components/chapters/TavolaIVNapoli';
import { TavolaIXInvite } from './components/chapters/TavolaIXInvite';
import { TavolaVIAmalfi } from './components/chapters/TavolaVIAmalfi';
import { TavolaVIIIPalermo } from './components/chapters/TavolaVIIIPalermo';
import { TavolaVIISicilia } from './components/chapters/TavolaVIISicilia';
import { TavolaVVenezia } from './components/chapters/TavolaVVenezia';
import { ALL_PRELOAD_IMAGES, CHAPTERS, type ChapterId } from './content/chapters';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { canJumpToChapter, shouldUnlockEpilogue } from './lib/navigationState';
import { prefersReducedMotion } from './lib/reducedMotion';

interface ChoreographyCallbacks {
  onGlobalProgress: (progress: number) => void;
  onHeroProgress: (progress: number) => void;
  onChapterActive: (chapterId: ChapterId) => void;
}

interface DrawablePath {
  element: Element;
  length: number;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.max(0, Math.min(1, value));
}

function getPathLengthSafe(element: Element): number | null {
  const candidate = element as Partial<SVGGeometryElement>;
  if (typeof candidate.getTotalLength !== 'function') {
    return null;
  }
  try {
    const length = candidate.getTotalLength();
    return Number.isFinite(length) && length > 0 ? length : null;
  } catch {
    return null;
  }
}

function measureDrawablePaths(svg: SVGSVGElement): DrawablePath[] {
  const paths: DrawablePath[] = [];
  for (const element of svg.querySelectorAll('.js-draw-path')) {
    const length = getPathLengthSafe(element);
    if (length !== null) {
      paths.push({ element, length });
    }
  }
  return paths;
}

function setupProgressTriggers(mainEl: HTMLElement, callbacks: ChoreographyCallbacks): void {
  ScrollTrigger.create({
    trigger: mainEl,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      callbacks.onGlobalProgress(self.progress);
    },
  });

  const heroEl = mainEl.querySelector('#da-vinci');
  if (!heroEl) {
    return;
  }

  ScrollTrigger.create({
    trigger: heroEl,
    start: 'top top',
    end: 'bottom top',
    onUpdate: (self) => {
      callbacks.onHeroProgress(self.progress);
    },
  });
}

function setupChapterTracking(mainEl: HTMLElement, callbacks: ChoreographyCallbacks): void {
  for (const chapter of CHAPTERS) {
    const sectionEl = mainEl.querySelector(`#${chapter.slug}`);
    if (!sectionEl) {
      continue;
    }

    ScrollTrigger.create({
      trigger: sectionEl,
      start: 'top 55%',
      end: 'bottom 55%',
      onEnter: () => callbacks.onChapterActive(chapter.id),
      onEnterBack: () => callbacks.onChapterActive(chapter.id),
    });
  }
}

function setupHeadingReveals(mainEl: HTMLElement): void {
  for (const chapter of CHAPTERS.slice(1)) {
    const sectionEl = mainEl.querySelector(`#${chapter.slug}`);
    const heading = sectionEl?.querySelector('h2');
    if (!sectionEl || !heading) {
      continue;
    }

    gsap.from(heading, {
      opacity: 0,
      y: 22,
      duration: 0.75,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: sectionEl,
        start: 'top 80%',
        once: true,
      },
    });
  }
}

function setupPhotoParallax(mainEl: HTMLElement): void {
  for (const photo of mainEl.querySelectorAll('.codex-photo')) {
    const frame = photo.parentElement ?? photo;
    gsap.fromTo(
      photo,
      { scale: 1.1, yPercent: -4 },
      {
        scale: 1.1,
        yPercent: 4,
        ease: 'none',
        scrollTrigger: {
          trigger: frame,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      },
    );
  }
}

function setupSvgDrawings(mainEl: HTMLElement): void {
  for (const svg of mainEl.querySelectorAll('svg')) {
    const measured = measureDrawablePaths(svg);
    if (measured.length === 0) {
      continue;
    }

    for (const item of measured) {
      gsap.set(item.element, {
        strokeDasharray: item.length,
        strokeDashoffset: item.length,
      });
    }

    gsap.to(
      measured.map((item) => item.element),
      {
        strokeDashoffset: 0,
        duration: 0.85,
        stagger: { amount: 0.55, from: 'start' },
        ease: 'power2.out',
        clearProps: 'strokeDasharray,strokeDashoffset',
        scrollTrigger: {
          trigger: svg,
          start: 'top 85%',
          once: true,
        },
      },
    );
  }
}

function setupCreationHandsApproach(mainEl: HTMLElement): void {
  const stageEl = mainEl.querySelector('#creazione');
  const leftHand = mainEl.querySelector('.js-adam-hand-left');
  const rightHand = mainEl.querySelector('.js-adam-hand-right');
  if (!stageEl || !leftHand || !rightHand) {
    return;
  }

  const scrubTrigger = {
    trigger: stageEl,
    start: 'top 82%',
    end: 'center center',
    scrub: true,
  };

  gsap.fromTo(
    leftHand,
    { xPercent: -6 },
    { xPercent: 0, ease: 'none', scrollTrigger: { ...scrubTrigger } },
  );
  gsap.fromTo(
    rightHand,
    { xPercent: 6 },
    { xPercent: 0, ease: 'none', scrollTrigger: { ...scrubTrigger } },
  );
}

function registerCodexChoreography(mainEl: HTMLElement, callbacks: ChoreographyCallbacks): void {
  gsap.registerPlugin(ScrollTrigger);
  setupProgressTriggers(mainEl, callbacks);
  setupChapterTracking(mainEl, callbacks);

  if (!prefersReducedMotion()) {
    setupHeadingReveals(mainEl);
    setupCreationHandsApproach(mainEl);
    setupPhotoParallax(mainEl);
    setupSvgDrawings(mainEl);
  }

  ScrollTrigger.refresh();
}

/**
 * Root Codex Italiae application orchestrating the Da Vinci preloader curtain,
 * Lenis smooth scrolling, persistent editorial chrome, all eight architectural plates,
 * and GSAP ScrollTrigger choreography.
 */
export function App(): JSX.Element {
  const [isReady, setIsReady] = useState(false);
  const [activeChapter, setActiveChapter] = useState<ChapterId>(1);
  const [epilogueUnlocked, setEpilogueUnlocked] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [heroProgress, setHeroProgress] = useState(0);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);

  const { scrollToSection, scrollToTop } = useSmoothScroll(isReady);

  const handleReady = useCallback(() => {
    setIsReady(true);
  }, []);

  const handleNavigate = useCallback(
    (chapterId: ChapterId) => {
      if (!canJumpToChapter(chapterId, epilogueUnlocked)) {
        return;
      }
      const target = CHAPTERS.find((chapter) => chapter.id === chapterId);
      if (target) {
        scrollToSection(target.slug);
      }
    },
    [epilogueUnlocked, scrollToSection],
  );

  useEffect(() => {
    if (!isReady) {
      return;
    }

    const rootEl = rootRef.current;
    const mainEl = mainRef.current;
    if (!rootEl || !mainEl) {
      return;
    }

    const ctx = gsap.context(() => {
      registerCodexChoreography(mainEl, {
        onGlobalProgress: (value) => setScrollProgress(clamp01(value)),
        onHeroProgress: (value) => setHeroProgress(clamp01(value)),
        onChapterActive: (chapterId) => {
          setActiveChapter((prev) => (prev === chapterId ? prev : chapterId));
          setEpilogueUnlocked((prev) => shouldUnlockEpilogue(chapterId, prev));
        },
      });
    }, rootEl);

    return () => {
      ctx.revert();
    };
  }, [isReady]);

  return (
    <div ref={rootRef} className="min-h-screen bg-[var(--color-parchment)] text-[var(--color-ink)]">
      <Preloader imageUrls={ALL_PRELOAD_IMAGES} onReady={handleReady} />

      <div
        aria-hidden={!isReady || undefined}
        inert={!isReady || undefined}
        className={isReady ? undefined : 'pointer-events-none'}
      >
        <CodexChrome
          activeChapter={activeChapter}
          scrollProgress={scrollProgress}
          epilogueUnlocked={epilogueUnlocked}
          darkTheme={activeChapter === 9}
          onNavigate={handleNavigate}
        />

        <main ref={mainRef}>
          <TavolaIDaVinci
            scrollProgress={heroProgress}
            onStartReading={() => scrollToSection('roma')}
          />
          <TavolaIIRoma />
          <CreationOfAdamInterlude />
          <TavolaIIIFirenze />
          <TavolaIVNapoli />
          <TavolaVVenezia />
          <TavolaVIAmalfi />
          <TavolaVIISicilia />
          <TavolaVIIIPalermo />
          <TavolaIXInvite onReplay={scrollToTop} />
        </main>
      </div>
    </div>
  );
}

export default App;
