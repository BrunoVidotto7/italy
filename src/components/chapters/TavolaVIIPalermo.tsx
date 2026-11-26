import { type JSX, useState } from 'react';
import { CHAPTERS, CHAPTER_IMAGES } from '../../content/chapters';

const CHAPTER_VII = CHAPTERS[6];

/**
 * Tavola VII (Palermo): generous negative space, warm sunlit architectural plate,
 * unhurried prose hinting at lived presence, and a spoiler-free ruled margin note
 * bridging toward the final epilogue.
 */
export function TavolaVIIPalermo(): JSX.Element {
  const [isNoteOpen, setIsNoteOpen] = useState(false);

  return (
    <section
      id={CHAPTER_VII.slug}
      aria-labelledby="tavola-vii-heading"
      className="relative w-full border-t border-[var(--color-rule)] bg-[var(--color-parchment)] px-5 py-24 text-[var(--color-ink)] sm:px-8 sm:py-32 lg:px-12"
    >
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-12">
        {/* Ruled folio header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-4">
          <span className="codex-eyebrow text-[var(--color-sienna)]">
            TAVOLA {CHAPTER_VII.roman} · PALERMO
          </span>
          <span className="codex-eyebrow text-[var(--color-ink-muted)]">
            {CHAPTER_VII.coordinates}
          </span>
        </header>

        {/* Airy asymmetrical editorial layout */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          <div className="flex flex-col gap-6 lg:col-span-5">
            <p className="codex-eyebrow text-[var(--color-ink-muted)]">
              PRANCHA DE PERMANÊNCIA {CHAPTER_VII.roman}
            </p>
            <h2
              id="tavola-vii-heading"
              className="font-display text-[clamp(2.25rem,5vw,4.15rem)] leading-[1] tracking-[-0.01em] uppercase text-[var(--color-ink-display)]"
            >
              {CHAPTER_VII.italianTitle}
            </h2>
            <p className="font-serif-italic text-[clamp(1.25rem,2vw,1.65rem)] leading-[1.25] text-[var(--color-ink)]/90">
              {CHAPTER_VII.portugueseTitle} — {CHAPTER_VII.subtitle}
            </p>
            <hr className="codex-rule" />
            <div className="flex flex-col gap-4 font-sans text-sm leading-[1.75] text-[var(--color-ink-muted)]">
              {CHAPTER_VII.prose.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="pt-2">
              <button
                type="button"
                aria-expanded={isNoteOpen}
                aria-pressed={isNoteOpen}
                onClick={() => setIsNoteOpen((prev) => !prev)}
                className="btn-framed"
              >
                Abrir Nota de Margem
              </button>
            </div>

            {isNoteOpen && (
              <aside
                data-testid="palermo-margin-note"
                aria-live="polite"
                className="border-t border-b border-[var(--color-sienna)]/45 bg-[var(--color-travertine)]/35 px-5 py-5"
              >
                <p className="codex-eyebrow text-[var(--color-sienna)]">
                  Nota de Margem · Última Folha de Estudo
                </p>
                <p className="font-serif-italic mt-3 text-xl leading-[1.4] text-[var(--color-ink)]">
                  &ldquo;E se tudo isso deixasse de ser só um caderno de referências…&rdquo;
                </p>
                <p className="mt-2 font-sans text-sm leading-[1.65] text-[var(--color-ink-muted)]">
                  Há lugares que não cabem apenas em plantas, cortes ou medidas anotadas a lápis —
                  eles pedem para ser vividos em escala um para um.
                </p>
              </aside>
            )}
          </div>

          {/* Warm sunlit Palermo architectural plate with generous framing */}
          <div className="lg:col-span-6 lg:col-start-7">
            <figure className="border border-[var(--color-rule)] bg-[var(--color-travertine)]/35 p-3">
              <div className="overflow-hidden">
                <img
                  src={CHAPTER_IMAGES.palermoArchitecture}
                  alt="Fachada histórica de arquitetura em Palermo banhada pela luz dourada do sul"
                  className="codex-photo aspect-[4/5] w-full object-cover"
                  loading="lazy"
                />
              </div>
              <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-rule-soft)] pt-2 font-sans text-[11px] tracking-[0.12em] uppercase text-[var(--color-ink-muted)]">
                <span>Palermo · Calcário Dourado</span>
                <span>Árabe-Normando · Silêncio do Sul</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
