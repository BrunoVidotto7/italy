import type { JSX } from 'react';
import { CHAPTERS, type ChapterId, type ChapterMeta } from '../content/chapters';
import { canJumpToChapter } from '../lib/navigationState';
import { clampUnit } from '../lib/numbers';

export interface CodexChromeProps {
  activeChapter: ChapterId;
  scrollProgress: number;
  epilogueUnlocked: boolean;
  onNavigate: (chapter: ChapterId) => void;
}

interface ChapterDotProps {
  chapter: ChapterMeta;
  isActive: boolean;
  isAllowed: boolean;
  onNavigate: (chapter: ChapterId) => void;
}

const LOCKED_EPILOGUE_HINT = 'Continue até Hora de comer! para ver a surpresa';

function getDotToneClass(isActive: boolean, isAllowed: boolean): string {
  if (!isAllowed) {
    return 'border-[var(--color-ink-muted)]/40 bg-transparent opacity-35 cursor-not-allowed';
  }
  if (isActive) {
    return 'border-[var(--color-sienna)] bg-[var(--color-sienna)] scale-125';
  }
  return 'border-[var(--color-ink)]/40 bg-transparent group-hover:border-[var(--color-sienna)]';
}

function ChapterDot({ chapter, isActive, isAllowed, onNavigate }: ChapterDotProps): JSX.Element {
  return (
    <button
      type="button"
      disabled={!isAllowed}
      aria-label={chapter.navLabel}
      aria-current={isActive ? 'step' : undefined}
      title={isAllowed ? chapter.navLabel : LOCKED_EPILOGUE_HINT}
      onClick={() => {
        if (isAllowed) {
          onNavigate(chapter.id);
        }
      }}
      className={[
        'group flex items-center justify-end gap-2.5 py-1 transition-opacity duration-300',
        'focus-visible:outline-2 focus-visible:outline-offset-4 rounded-xs',
        'focus-visible:outline-[var(--color-sienna)]',
        isAllowed ? 'cursor-pointer' : 'cursor-not-allowed',
      ].join(' ')}
    >
      <span
        aria-hidden="true"
        className={[
          'font-body text-base leading-none transition-opacity duration-200 select-none',
          'text-[var(--color-ink-muted)]',
          isActive
            ? 'opacity-100 font-medium'
            : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100',
        ].join(' ')}
      >
        {chapter.navLabel}
      </span>

      <span
        aria-hidden="true"
        className={[
          'h-2 w-2 rounded-full border transition-all duration-300',
          getDotToneClass(isActive, isAllowed),
        ].join(' ')}
      />
    </button>
  );
}

/**
 * Album chrome: handwritten title top-left, a hairline of "how much of the
 * album we've seen", and margin dots for each page.
 */
export function CodexChrome({
  activeChapter,
  scrollProgress,
  epilogueUnlocked,
  onNavigate,
}: CodexChromeProps): JSX.Element {
  const progressPercent = clampUnit(scrollProgress) * 100;

  return (
    <>
      <header
        className={[
          'fixed inset-x-0 top-0 z-40 border-b backdrop-blur-xs',
          'transition-colors duration-500',
          'bg-[var(--color-parchment)]/85 text-[var(--color-ink)] border-[var(--color-rule-soft)]',
        ].join(' ')}
      >
        <div className="mx-auto flex h-12 max-w-[1400px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <span className="font-body text-lg leading-none font-semibold">
            Nossa viagem pra Itália
          </span>

          <div
            role="progressbar"
            aria-label="Quanto já vimos do álbum"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progressPercent)}
            className="h-[1px] w-16 sm:w-24 overflow-hidden bg-[var(--color-ink)]/15"
          >
            <div
              data-testid="album-scroll-progress"
              className="h-full bg-[var(--color-sienna)] transition-[width,background-color] duration-150"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </header>

      <nav
        aria-label="Navegação do site"
        className="fixed right-5 lg:right-8 top-1/2 z-40 hidden -translate-y-1/2 md:flex flex-col items-end gap-1.5"
      >
        {CHAPTERS.map((chapter) => (
          <ChapterDot
            key={chapter.id}
            chapter={chapter}
            isActive={chapter.id === activeChapter}
            isAllowed={canJumpToChapter(chapter.id, epilogueUnlocked)}
            onNavigate={onNavigate}
          />
        ))}
      </nav>
    </>
  );
}
