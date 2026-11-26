import { type JSX, useState } from 'react';
import { CHAPTERS, CHAPTER_IMAGES } from '../../content/chapters';
import { AmalfiContours } from '../svg/AmalfiContours';

interface TriptychPlate {
  readonly key: string;
  readonly src: string;
  readonly alt: string;
  readonly caption: string;
}

const CHAPTER_VI = CHAPTERS[5];

const TRIPTYCH_PLATES: readonly TriptychPlate[] = [
  {
    key: 'amalfi-1',
    src: CHAPTER_IMAGES.amalfi1,
    alt: 'Falésias da Costa Amalfitana erguidas verticalmente sobre o mar',
    caption: 'Prancha VI.A · Falésia Tirrena',
  },
  {
    key: 'amalfi-2',
    src: CHAPTER_IMAGES.amalfi2,
    alt: 'Terraços em pedra branca e escadarias esculpidas na encosta de Amalfi',
    caption: 'Prancha VI.B · Terraços de Calcário',
  },
  {
    key: 'amalfi-3',
    src: CHAPTER_IMAGES.amalfi3,
    alt: 'Horizonte luminoso do mar Tirreno visto dos mirantes da Costa Amalfitana',
    caption: 'Prancha VI.C · Luz sobre o Tirreno',
  },
];

/**
 * Tavola VI (Costa Amalfitana): Amrit Palace-inspired 3-column vertical triptych
 * overlaid with toggleable topographic contour lines and elevation labels (+0m..+240m).
 */
export function TavolaVIAmalfi(): JSX.Element {
  const [showContours, setShowContours] = useState(false);

  return (
    <section
      id={CHAPTER_VI.slug}
      aria-labelledby="tavola-vi-heading"
      className="relative w-full border-t border-[var(--color-rule)] bg-[var(--color-travertine)] px-5 py-16 text-[var(--color-ink)] sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-10">
        {/* Ruled folio header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-4">
          <span className="codex-eyebrow text-[var(--color-sienna)]">
            TAVOLA {CHAPTER_VI.roman} · AMALFI
          </span>
          <span className="codex-eyebrow text-[var(--color-ink-muted)]">
            {CHAPTER_VI.coordinates}
          </span>
        </header>

        {/* Editorial introduction + Topographic Toggle */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="flex flex-col gap-4 lg:col-span-7">
            <p className="codex-eyebrow text-[var(--color-ink-muted)]">
              PRANCHA TOPOGRÁFICA {CHAPTER_VI.roman}
            </p>
            <h2
              id="tavola-vi-heading"
              className="font-display text-[clamp(2.25rem,5vw,4.15rem)] leading-[1] tracking-[-0.01em] uppercase text-[var(--color-ink-display)]"
            >
              {CHAPTER_VI.italianTitle}
            </h2>
            <p className="font-serif-italic text-[clamp(1.25rem,2vw,1.65rem)] leading-[1.25] text-[var(--color-ink)]/90">
              {CHAPTER_VI.portugueseTitle} — {CHAPTER_VI.subtitle}
            </p>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-5">
            <div className="flex flex-col gap-3 font-sans text-sm leading-[1.65] text-[var(--color-ink)]/85">
              {CHAPTER_VI.prose.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="pt-1">
              <button
                type="button"
                aria-pressed={showContours}
                onClick={() => setShowContours((prev) => !prev)}
                className="btn-framed"
              >
                Curvas de Nível
              </button>
            </div>
          </div>
        </div>

        {/* 3-Image Vertical Triptych with Topographic Contour Overlay */}
        <div className="relative border border-[var(--color-rule)] bg-[var(--color-parchment)]/45 p-3 sm:p-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {TRIPTYCH_PLATES.map((plate) => (
              <figure key={plate.key} className="flex flex-col gap-2">
                <div className="overflow-hidden border border-[var(--color-rule-soft)]">
                  <img
                    src={plate.src}
                    alt={plate.alt}
                    className="codex-photo aspect-[3/4] w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <figcaption className="codex-eyebrow text-[var(--color-ink-muted)]">
                  {plate.caption}
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="pointer-events-none absolute inset-3 sm:inset-4">
            <AmalfiContours showContours={showContours} />
          </div>
        </div>
      </div>
    </section>
  );
}
