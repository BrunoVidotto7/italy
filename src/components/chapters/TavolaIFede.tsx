import type { JSX } from 'react';
import { CHAPTERS, CHAPTER_IMAGES } from '../../content/chapters';
import { HandwrittenReveal } from '../album/HandwrittenReveal';
import { Polaroid } from '../album/Polaroid';
import { StickyNote } from '../album/StickyNote';
import { FlightMap } from '../fede/FlightMap';

const CHAPTER_I = CHAPTERS[0];

export interface TavolaIFedeProps {
  readonly revealed: boolean;
  readonly onStartReading: () => void;
}

/**
 * Album opening: the family's flight São Paulo → Roma → Veneza, a polaroid of
 * the first stop, and the big handwritten title writing itself on.
 */
export function TavolaIFede({ revealed, onStartReading }: TavolaIFedeProps): JSX.Element {
  return (
    <section
      id={CHAPTER_I.slug}
      aria-labelledby="tavola-i-heading"
      className="album-paper relative flex min-h-screen w-full flex-col px-5 py-16 text-[var(--color-ink)] sm:px-8 lg:px-12"
    >
      <div className="relative mx-auto flex w-full max-w-[1100px] flex-1 flex-col items-center gap-8">
        <header className="flex w-full items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-4">
          <span className="font-hand text-xl text-[var(--color-ink-muted)]">Fevereiro de 2027</span>
          <span className="font-hand text-xl text-[var(--color-ink-muted)]">
            {CHAPTER_I.navLabel}
          </span>
        </header>

        <div className="my-auto flex w-full flex-col items-center gap-10 py-6 lg:flex-row lg:items-center lg:gap-14">
          <div className="flex flex-1 flex-col items-center gap-6 text-center lg:items-start lg:text-left">
            <HandwrittenReveal
              as="h1"
              id="tavola-i-heading"
              text={CHAPTER_I.title}
              play={revealed}
              className="font-brush text-[clamp(3rem,9vw,6rem)] leading-[0.95] text-[var(--color-sienna)]"
            />
            <p className="max-w-md font-hand text-[clamp(1.4rem,2.6vw,1.9rem)] leading-[1.25] text-[var(--color-ink)]/90">
              {CHAPTER_I.prose[0]}
            </p>
            <FlightMap play={revealed} />
            <button type="button" onClick={onStartReading} className="btn-blob">
              <span>Começar o passeio ↓</span>
            </button>
          </div>

          <div className="relative flex flex-col items-center gap-4 lg:rotate-2">
            <Polaroid
              image={CHAPTER_IMAGES.vaticanoFachadaHero}
              alt="Praça São Pedro"
              size="lg"
              tilt={2}
              caption="Praça São Pedro"
              detail="primeira parada da família"
              dropGroup="fede-hero"
            />
            <StickyNote tilt={-3}>Não tenham medo! — São João Paulo II</StickyNote>
          </div>
        </div>

        <footer className="flex w-full flex-col gap-3 border-t border-[var(--color-rule)] pt-4 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-lg font-hand text-lg leading-[1.4] text-[var(--color-ink-muted)]">
            {CHAPTER_I.prose[1]}
          </p>
          <span className="font-hand text-lg text-[var(--color-sienna)]">ÁLBUM DE FAMÍLIA</span>
        </footer>
      </div>
    </section>
  );
}
