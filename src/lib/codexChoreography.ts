import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CHAPTERS, type ChapterId } from '../content/chapters';
import { prefersReducedMotion } from './reducedMotion';

interface ChoreographyCallbacks {
  onGlobalProgress: (progress: number) => void;
  onHeroProgress: (progress: number) => void;
  onChapterActive: (chapterId: ChapterId) => void;
}

interface DrawablePath {
  element: Element;
  length: number;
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

  const heroEl = mainEl.querySelector(`#${CHAPTERS[0].slug}`);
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

export function registerCodexChoreography(
  mainEl: HTMLElement,
  callbacks: ChoreographyCallbacks,
): void {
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
