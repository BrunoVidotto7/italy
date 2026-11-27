import { type JSX, useState } from 'react';
import { CHAPTERS } from '../../content/chapters';
import { SanPietroCanvas } from '../SanPietroCanvas';
import { PrayerMargins, PrayerMarginsMobile } from '../fede/PrayerMargins';

export interface TavolaIFedeProps {
  revealed: boolean;
  scrollProgress: number;
  onStartReading: () => void;
}

const CHAPTER_I = CHAPTERS[0];

/**
 * Opening hero (Tavola I): a hand-inked St Peter's study in warm sepia,
 * prayer annotations in the margins and a dome the family can light.
 */
export function TavolaIFede({
  revealed,
  scrollProgress,
  onStartReading,
}: TavolaIFedeProps): JSX.Element {
  const [lit, setLit] = useState(false);

  return (
    <section
      id={CHAPTER_I.slug}
      aria-labelledby="tavola-i-heading"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[var(--color-parchment)] px-5 pt-20 pb-8 text-[var(--color-ink)] sm:px-8 sm:pt-24 sm:pb-10 lg:px-12"
    >
      <div aria-hidden="true" className="paper-grain absolute inset-0 z-0" />

      <div className="pointer-events-none absolute inset-0 z-0">
        <SanPietroCanvas lit={lit} scrollProgress={scrollProgress} revealed={revealed} />
      </div>

      <PrayerMargins />

      <div className="relative mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-between gap-8">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-4">
          <span className="codex-eyebrow text-[var(--color-ink-muted)]">
            TAVOLA {CHAPTER_I.roman} · FEDE
          </span>
          <span className="codex-eyebrow text-[var(--color-ink-muted)]">
            {CHAPTER_I.coordinates}
          </span>
        </header>

        <div className="my-auto flex flex-col items-center py-6 text-center">
          <div className="flex max-w-4xl flex-col items-center rounded-xs bg-[radial-gradient(circle_at_center,rgba(250,246,238,0.8)_0%,rgba(250,246,238,0.32)_60%,transparent_100%)] px-4 py-6">
            <h1
              id="tavola-i-heading"
              className="font-display text-[clamp(2.5rem,7.2vw,6rem)] leading-[0.98] tracking-[-0.01em] uppercase text-[var(--color-ink-display)]"
            >
              {CHAPTER_I.italianTitle}
            </h1>

            <p className="font-serif-italic mt-4 max-w-xl text-[clamp(1.2rem,2.4vw,1.85rem)] leading-[1.25] text-[var(--color-ink)]/90">
              {CHAPTER_I.subtitle}
            </p>

            <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <button type="button" onClick={onStartReading} className="btn-framed">
                <span>Começar a viagem</span>
                <span aria-hidden="true">↓</span>
              </button>

              <button
                type="button"
                aria-pressed={lit}
                onClick={() => setLit((active) => !active)}
                className="btn-chip bg-[var(--color-parchment)]/80"
              >
                Acender a cúpula
              </button>
            </div>
          </div>
        </div>

        <footer className="flex flex-col gap-3 border-t border-[var(--color-rule)] pt-4 sm:flex-row sm:items-end sm:justify-between">
          <PrayerMarginsMobile />
          <p className="max-w-lg font-sans text-sm leading-[1.55] text-[var(--color-ink-muted)]">
            {CHAPTER_I.prose[0]}
          </p>
          <span className="codex-eyebrow shrink-0 text-[var(--color-sienna)]">
            ÁLBUM DE FAMÍLIA · TAVOLA {CHAPTER_I.roman}
          </span>
        </footer>
      </div>
    </section>
  );
}
