import type { JSX } from 'react';
import { CHAPTERS, type ChapterId, type ChapterMeta } from '../content/chapters';
import { canJumpToChapter } from '../lib/navigationState';
import { clampUnit } from '../lib/numbers';

export interface CodexChromeProps {
  activeChapter: ChapterId;
  scrollProgress: number;
  epilogueUnlocked: boolean;
  darkTheme: boolean;
  onNavigate: (chapter: ChapterId) => void;
}

interface ChapterDotProps {
  chapter: ChapterMeta;
  isActive: boolean;
  isAllowed: boolean;
  darkTheme: boolean;
  onNavigate: (chapter: ChapterId) => void;
}

const LOCKED_EPILOGUE_HINT = 'Continue lendo até Palermo para revelar o Epílogo';
const TOTAL_ROMAN = CHAPTERS[CHAPTERS.length - 1].roman;

function findActiveChapter(activeChapter: ChapterId): ChapterMeta {
  return CHAPTERS.find((chapter) => chapter.id === activeChapter) ?? CHAPTERS[0];
}

function getDotToneClass(isActive: boolean, isAllowed: boolean, darkTheme: boolean): string {
  if (!isAllowed) {
    return darkTheme
      ? 'border-[var(--color-ceremony-text)]/25 bg-transparent opacity-35 cursor-not-allowed'
      : 'border-[var(--color-ink-muted)]/40 bg-transparent opacity-35 cursor-not-allowed';
  }

  if (isActive) {
    return darkTheme
      ? 'border-[var(--color-ochre)] bg-[var(--color-ochre)] scale-125'
      : 'border-[var(--color-sienna)] bg-[var(--color-sienna)] scale-125';
  }

  return darkTheme
    ? 'border-[var(--color-ceremony-text)]/45 bg-transparent group-hover:border-[var(--color-ochre)]'
    : 'border-[var(--color-ink)]/40 bg-transparent group-hover:border-[var(--color-sienna)]';
}

function ChapterDot({
  chapter,
  isActive,
  isAllowed,
  darkTheme,
  onNavigate,
}: ChapterDotProps): JSX.Element {
  const focusClass = darkTheme
    ? 'focus-visible:outline-[var(--color-ochre)]'
    : 'focus-visible:outline-[var(--color-sienna)]';
  const labelTone = darkTheme
    ? 'text-[var(--color-ceremony-text)]/75'
    : 'text-[var(--color-ink-muted)]';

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
        focusClass,
        isAllowed ? 'cursor-pointer' : 'cursor-not-allowed',
      ].join(' ')}
    >
      <span
        aria-hidden="true"
        className={[
          'font-sans text-[10px] tracking-[0.14em] uppercase transition-opacity duration-200 select-none',
          labelTone,
          isActive
            ? 'opacity-100 font-medium'
            : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100',
        ].join(' ')}
      >
        {chapter.roman}
      </span>

      <span
        aria-hidden="true"
        className={[
          'h-2 w-2 rounded-full border transition-all duration-300',
          getDotToneClass(isActive, isAllowed, darkTheme),
        ].join(' ')}
      />
    </button>
  );
}

/**
 * Persistent editorial chrome: minimal top bar with passive plate indicator and 1px scroll hairline,
 * plus desktop right-margin chapter dots with spoiler-safe locking on Tavola VIII.
 */
export function CodexChrome({
  activeChapter,
  scrollProgress,
  epilogueUnlocked,
  darkTheme,
  onNavigate,
}: CodexChromeProps): JSX.Element {
  const activeMeta = findActiveChapter(activeChapter);
  const progressPercent = clampUnit(scrollProgress) * 100;

  const headerTone = darkTheme
    ? 'bg-[var(--color-ceremony)]/85 text-[var(--color-ceremony-text)] border-[var(--color-rule-reverse)]'
    : 'bg-[var(--color-parchment)]/85 text-[var(--color-ink)] border-[var(--color-rule-soft)]';

  const mutedTone = darkTheme
    ? 'text-[var(--color-ceremony-text)]/75'
    : 'text-[var(--color-ink-muted)]';
  const trackTone = darkTheme ? 'bg-[var(--color-ceremony-text)]/20' : 'bg-[var(--color-ink)]/15';
  const fillTone = darkTheme ? 'bg-[var(--color-ochre)]' : 'bg-[var(--color-sienna)]';

  return (
    <>
      <header
        data-theme={darkTheme ? 'dark' : 'light'}
        className={[
          'fixed inset-x-0 top-0 z-40 border-b backdrop-blur-xs',
          'transition-colors duration-500',
          headerTone,
        ].join(' ')}
      >
        <div className="mx-auto flex h-12 max-w-[1400px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <span className="codex-eyebrow tracking-[0.16em]">CODEX · ITALIA</span>

          <div className="flex items-center gap-3.5 sm:gap-4">
            <span
              className={[
                'codex-eyebrow tabular-nums transition-colors duration-500',
                mutedTone,
              ].join(' ')}
            >
              TAVOLA {activeMeta.roman} / {TOTAL_ROMAN}
            </span>

            <div
              role="progressbar"
              aria-label="Progresso de leitura do códice"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progressPercent)}
              className={[
                'h-[1px] w-16 sm:w-24 overflow-hidden transition-colors duration-500',
                trackTone,
              ].join(' ')}
            >
              <div
                data-testid="codex-scroll-progress"
                className={[
                  'h-full transition-[width,background-color] duration-150',
                  fillTone,
                ].join(' ')}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      <nav
        aria-label="Navegação das pranchas"
        className="fixed right-5 lg:right-8 top-1/2 z-40 hidden -translate-y-1/2 md:flex flex-col items-end gap-1.5"
      >
        {CHAPTERS.map((chapter) => (
          <ChapterDot
            key={chapter.id}
            chapter={chapter}
            isActive={chapter.id === activeChapter}
            isAllowed={canJumpToChapter(chapter.id, epilogueUnlocked)}
            darkTheme={darkTheme}
            onNavigate={onNavigate}
          />
        ))}
      </nav>
    </>
  );
}
