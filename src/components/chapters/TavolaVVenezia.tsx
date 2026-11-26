import { type JSX, useState } from 'react';
import { CHAPTERS, CHAPTER_IMAGES } from '../../content/chapters';
import { VeniceFoundation } from '../svg/VeniceFoundation';

const CHAPTER_V = CHAPTERS[4];

/**
 * Tavola V (Veneza): split waterline horizon pairing Venice canal photography
 * above with the interactive VeniceFoundation cross-section SVG below.
 */
export function TavolaVVenezia(): JSX.Element {
  const [submerged, setSubmerged] = useState(false);

  return (
    <section
      id={CHAPTER_V.slug}
      aria-labelledby="tavola-v-heading"
      className="relative w-full border-t border-[var(--color-rule)] bg-[var(--color-parchment)] px-5 py-16 text-[var(--color-ink)] sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-10">
        {/* Ruled folio header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-4">
          <span className="codex-eyebrow text-[var(--color-sienna)]">
            TAVOLA {CHAPTER_V.roman} · VENEZIA
          </span>
          <span className="codex-eyebrow text-[var(--color-ink-muted)]">
            {CHAPTER_V.coordinates}
          </span>
        </header>

        {/* Editorial Title + Split Waterline Horizon */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="flex flex-col gap-5 lg:col-span-4">
            <p className="codex-eyebrow text-[var(--color-ink-muted)]">
              PRANCHA HIDRÁULICA {CHAPTER_V.roman}
            </p>
            <h2
              id="tavola-v-heading"
              className="font-display text-[clamp(2.25rem,4.5vw,3.9rem)] leading-[1.02] tracking-[-0.01em] uppercase text-[var(--color-ink-display)]"
            >
              {CHAPTER_V.italianTitle}
            </h2>
            <p className="font-serif-italic text-[clamp(1.2rem,2vw,1.6rem)] leading-[1.25] text-[var(--color-ink)]/90">
              {CHAPTER_V.portugueseTitle} — {CHAPTER_V.subtitle}
            </p>
            <hr className="codex-rule" />
            <div className="flex flex-col gap-3 font-sans text-sm leading-[1.65] text-[var(--color-ink-muted)]">
              {CHAPTER_V.prose.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="pt-2">
              <button
                type="button"
                aria-pressed={submerged}
                onClick={() => setSubmerged((prev) => !prev)}
                className="btn-framed"
              >
                Ver Abaixo da Linha d&apos;Água
              </button>
            </div>
          </div>

          {/* Split Waterline Plate: Canal above, Submerged Foundation SVG below */}
          <div className="flex flex-col border border-[var(--color-rule)] bg-[var(--color-travertine)]/30 p-3 sm:p-4 lg:col-span-8">
            <figure className="pb-4">
              <div className="overflow-hidden">
                <img
                  src={CHAPTER_IMAGES.veneziaCanal}
                  alt="Fachadas palacianas refletidas sobre o Grande Canal em Veneza"
                  className="codex-photo aspect-[16/9] w-full object-cover"
                  loading="lazy"
                />
              </div>
              <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2 font-sans text-[11px] tracking-[0.12em] uppercase text-[var(--color-ink-muted)]">
                <span>Superfície · Grande Canal</span>
                <span>Mármore · Reflexo · Leveza Aparente</span>
              </figcaption>
            </figure>

            {/* Waterline Horizon Rule */}
            <div className="flex items-center gap-3 border-y border-[var(--color-rule)] py-2">
              <span className="codex-eyebrow text-[var(--color-sienna)]">
                Horizonte da Linha d&apos;Água · Cota 0,00 m
              </span>
              <span className="codex-eyebrow ml-auto text-[var(--color-ink-muted)]">
                {submerged ? 'CORTE SUBMERSO ATIVO' : 'VISTA DE SUPERFÍCIE'}
              </span>
            </div>

            <div className="pt-4">
              <VeniceFoundation submerged={submerged} />
            </div>

            {submerged && (
              <aside
                data-testid="venezia-submerged-note"
                role="status"
                aria-live="polite"
                className="mt-4 border border-[var(--color-sienna)]/40 bg-[var(--color-parchment)]/90 p-4"
              >
                <p className="codex-eyebrow text-[var(--color-sienna)]">
                  Fundações Submersas · Floresta Invertida
                </p>
                <p className="mt-2 font-sans text-sm leading-[1.65] text-[var(--color-ink)]">
                  Abaixo da linha d&apos;água, milhões de estacas de lariço e amieiro atravessam a
                  lama da laguna até a argila compacta, petrificando-se na ausência de oxigênio sob
                  uma base contínua e impermeável de pedra da Ístria.
                </p>
              </aside>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
