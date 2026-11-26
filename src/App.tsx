import { type JSX, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { CodexChrome } from './components/CodexChrome';
import { CreationOfAdamInterlude } from './components/CreationOfAdamInterlude';
import { Preloader } from './components/Preloader';
import { TavolaIDaVinci } from './components/chapters/TavolaIDaVinci';
import { TavolaIIRoma } from './components/chapters/TavolaIIRoma';
import { TavolaIIINapoli } from './components/chapters/TavolaIIINapoli';
import { TavolaIVVenezia } from './components/chapters/TavolaIVVenezia';
import { TavolaVAmalfi } from './components/chapters/TavolaVAmalfi';
import { TavolaVISicilia } from './components/chapters/TavolaVISicilia';
import { TavolaVIIPalermo } from './components/chapters/TavolaVIIPalermo';
import { TavolaVIIIInvite } from './components/chapters/TavolaVIIIInvite';
import { ALL_PRELOAD_IMAGES, CHAPTERS, type ChapterId } from './content/chapters';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { canJumpToChapter, shouldUnlockEpilogue } from './lib/navigationState';
import { registerCodexChoreography } from './lib/codexChoreography';
import { clampUnit } from './lib/numbers';

// Stable elements keep scroll-progress updates out of the independent study trees.
const STUDY_PLATES = (
  <>
    <TavolaIIRoma />
    <CreationOfAdamInterlude />
    <TavolaIIINapoli />
    <TavolaIVVenezia />
    <TavolaVAmalfi />
    <TavolaVISicilia />
    <TavolaVIIPalermo />
  </>
);

/**
 * Root Codex Italiae application orchestrating the Da Vinci preloader curtain,
 * Lenis smooth scrolling, persistent editorial chrome, all seven architectural plates
 * plus the epilogue invite, and GSAP ScrollTrigger choreography.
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
        onGlobalProgress: (value) => setScrollProgress(clampUnit(value)),
        onHeroProgress: (value) => setHeroProgress(clampUnit(value)),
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
          darkTheme={activeChapter === 8}
          onNavigate={handleNavigate}
        />

        <main ref={mainRef}>
          <TavolaIDaVinci
            scrollProgress={heroProgress}
            onStartReading={() => scrollToSection('roma')}
          />
          {STUDY_PLATES}
          <TavolaVIIIInvite onReplay={scrollToTop} />
        </main>
      </div>
    </div>
  );
}

export default App;
