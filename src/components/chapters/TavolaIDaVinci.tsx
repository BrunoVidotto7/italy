import { type JSX, useState } from 'react';
import { CHAPTERS } from '../../content/chapters';
import { DaVinciCanvas } from '../DaVinciCanvas';
import { LeonardoMargins } from '../leonardo/LeonardoMargins';

export interface TavolaIDaVinciProps {
  scrollProgress: number;
  onStartReading: () => void;
}

const CHAPTER_I = CHAPTERS[0];

/**
 * Opening architectural hero (Tavola I) pairing a 3D-projected Leonardo da Vinci
 * ink canvas with editorial Bodoni Moda typography and a toggleable Golden Ratio overlay.
 */
export function TavolaIDaVinci({
  scrollProgress,
  onStartReading,
}: TavolaIDaVinciProps): JSX.Element {
  const [showGoldenMesh, setShowGoldenMesh] = useState(false);

  return (
    <section
      id={CHAPTER_I.slug}
      aria-labelledby="tavola-i-heading"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[var(--color-parchment)] px-5 pt-20 pb-8 text-[var(--color-ink)] sm:px-8 sm:pt-24 sm:pb-10 lg:px-12"
    >
      <div aria-hidden="true" className="paper-grain absolute inset-0 z-0" />

      <div className="pointer-events-none absolute inset-0 z-0">
        <DaVinciCanvas showGoldenMesh={showGoldenMesh} scrollProgress={scrollProgress} />
      </div>

      <LeonardoMargins />

      <div className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-between gap-8">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-4">
          <span className="codex-eyebrow text-[var(--color-ink-muted)]">
            TAVOLA {CHAPTER_I.roman} · PROPORZIONE
          </span>
          <span className="codex-eyebrow text-[var(--color-ink-muted)]">
            {CHAPTER_I.coordinates}
          </span>
        </header>

        <div className="my-auto flex flex-col items-center py-6 text-center">
          <div className="flex max-w-4xl flex-col items-center rounded-xs bg-[radial-gradient(circle_at_center,rgba(216,203,184,0.74)_0%,rgba(216,203,184,0.28)_60%,transparent_100%)] px-4 py-6">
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
                <span>Iniciar Caderno</span>
                <span aria-hidden="true">↓</span>
              </button>

              <button
                type="button"
                aria-pressed={showGoldenMesh}
                onClick={() => setShowGoldenMesh((active) => !active)}
                className="btn-chip bg-[var(--color-parchment)]/80"
              >
                Ativar Malha Áurea · φ 1.618
              </button>
            </div>

            {showGoldenMesh && (
              <p
                role="status"
                aria-live="polite"
                className="mt-4 inline-flex items-center gap-2 border border-[var(--color-sienna)]/35 bg-[var(--color-parchment)]/90 px-3.5 py-1.5 font-sans text-[0.75rem] tracking-[0.08em] uppercase text-[var(--color-sienna)]"
              >
                <span>Malha Áurea Ativa</span>
                <span aria-hidden="true">·</span>
                <span>φ = 1.618 — Sectio Aurea</span>
              </p>
            )}
          </div>
        </div>

        <footer className="flex flex-col gap-3 border-t border-[var(--color-rule)] pt-4 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-lg font-sans text-sm leading-[1.55] text-[var(--color-ink-muted)]">
            {CHAPTER_I.prose[0]}
          </p>
          <span className="codex-eyebrow shrink-0 text-[var(--color-sienna)]">
            CODICE DI LEONARDO · PRANCHA {CHAPTER_I.roman}
          </span>
        </footer>
      </div>
    </section>
  );
}
