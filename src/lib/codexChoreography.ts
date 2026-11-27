import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CHAPTERS, type ChapterId } from '../content/chapters';
import { prefersReducedMotion } from './reducedMotion';
import { dropDelays, isMobileViewport } from './photoDrop';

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
      scale: 0.85,
      y: 10,
      duration: 0.5,
      ease: 'back.out(2)',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: sectionEl,
        start: 'top 80%',
        once: true,
      },
    });
  }
}

function setupPhotoDrops(mainEl: HTMLElement): void {
  const els = Array.from(mainEl.querySelectorAll<HTMLElement>('.js-photo-drop'));
  const groups = new Map<string, HTMLElement[]>();
  for (const el of els) {
    const key = el.dataset.dropGroup ?? `__solo_${els.indexOf(el)}`;
    groups.set(key, [...(groups.get(key) ?? []), el]);
  }

  for (const groupEls of groups.values()) {
    const first = groupEls[0];
    const trigger = first.parentElement ?? first;
    const delays = dropDelays(groupEls.length, isMobileViewport());
    groupEls.forEach((el, i) => {
      gsap.from(el, {
        y: -420,
        rotation: '+=random(-20,20)',
        opacity: 0,
        duration: 0.9,
        delay: delays[i],
        ease: 'bounce.out',
        clearProps: 'transform,opacity',
        onComplete: () => el.classList.add('is-dropped'),
        scrollTrigger: {
          trigger,
          start: 'top 80%',
          once: true,
        },
      });
    });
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
    setupPhotoDrops(mainEl);
    setupSvgDrawings(mainEl);
  } else {
    for (const el of mainEl.querySelectorAll('.js-photo-drop')) {
      el.classList.add('is-dropped');
    }
  }

  ScrollTrigger.refresh();
}
