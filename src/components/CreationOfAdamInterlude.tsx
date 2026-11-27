import { type CSSProperties, type JSX, useState } from 'react';
import { CHAPTER_IMAGES } from '../content/chapters';

const LEFT_HAND_MASK: CSSProperties = {
  maskImage: 'radial-gradient(ellipse 84% 78% at 54% 58%, #000 50%, transparent 96%)',
  WebkitMaskImage: 'radial-gradient(ellipse 84% 78% at 54% 58%, #000 50%, transparent 96%)',
};

const RIGHT_HAND_MASK: CSSProperties = {
  maskImage: 'radial-gradient(ellipse 84% 78% at 46% 52%, #000 50%, transparent 96%)',
  WebkitMaskImage: 'radial-gradient(ellipse 84% 78% at 46% 52%, #000 50%, transparent 96%)',
};

/**
 * Minimalist gallery interlude inspired by Michelangelo's Creation of Adam,
 * extending Rome's Sistine study as the door to the Vatican, with scroll-driven
 * approach and an interactive golden-spark toggle between the reaching hands.
 */
export function CreationOfAdamInterlude(): JSX.Element {
  const [sparked, setSparked] = useState(false);

  return (
    <aside
      id="creazione"
      aria-labelledby="creazione-heading"
      className="relative w-full border-t border-[var(--color-rule)] bg-[var(--color-parchment)] px-5 py-16 text-[var(--color-ink)] sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-10">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-4">
          <span className="codex-eyebrow text-[var(--color-sienna)]">
            A PORTA DO VATICANO · MICHELANGELO
          </span>
          <span className="codex-eyebrow text-[var(--color-ink-muted)]">
            CAPPELLA SISTINA · CIDADE DO VATICANO
          </span>
        </header>

        <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
          <h2
            id="creazione-heading"
            className="font-display text-[clamp(1.75rem,3.6vw,2.85rem)] leading-[1.02] tracking-[-0.01em] uppercase text-[var(--color-ink-display)]"
          >
            LA CREAZIONE DI ADAMO
          </h2>
          <p className="font-serif-italic text-[clamp(1.1rem,1.9vw,1.4rem)] leading-[1.35] text-[var(--color-ink)]/90">
            quase se tocando: de Roma para dentro do menor país do mundo
          </p>
        </div>

        {/* Seamless artwork stage framed like a big polaroid */}
        <figure
          className="polaroid mx-auto w-full max-w-5xl"
          style={{ '--tilt': '0.8deg' } as React.CSSProperties}
        >
          <div
            data-testid="creazione-stage"
            data-sparked={String(sparked)}
            className="relative mx-auto w-full overflow-hidden py-4 sm:py-8"
          >
            {/* Drafting datum axis */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-4 top-1/2 -translate-y-1/2 border-t border-dashed border-[var(--color-rule)]"
            />

            <div className="relative grid grid-cols-2 items-center gap-3 sm:gap-8">
              <div data-testid="adam-hand-left" className="js-adam-hand-left flex justify-end">
                <div
                  className={`transition-transform duration-700 ease-out ${
                    sparked ? 'translate-x-2 sm:translate-x-6' : ''
                  }`}
                >
                  <img
                    src={CHAPTER_IMAGES.adamLeft.src}
                    srcSet={CHAPTER_IMAGES.adamLeft.srcSet}
                    sizes={CHAPTER_IMAGES.adamLeft.sizes}
                    alt="Mão estendida à esquerda inspirada em A Criação de Adão"
                    style={LEFT_HAND_MASK}
                    className="pointer-events-none max-h-44 w-auto select-none object-contain opacity-90 mix-blend-multiply sm:max-h-64"
                    loading="lazy"
                  />
                </div>
              </div>

              <div data-testid="adam-hand-right" className="js-adam-hand-right flex justify-start">
                <div
                  className={`transition-transform duration-700 ease-out ${
                    sparked ? '-translate-x-2 sm:-translate-x-6' : ''
                  }`}
                >
                  <img
                    src={CHAPTER_IMAGES.adamRight.src}
                    srcSet={CHAPTER_IMAGES.adamRight.srcSet}
                    sizes={CHAPTER_IMAGES.adamRight.sizes}
                    alt="Mão estendida à direita inspirada em A Criação de Adão"
                    style={RIGHT_HAND_MASK}
                    className="pointer-events-none max-h-44 w-auto select-none object-contain opacity-90 mix-blend-multiply sm:max-h-64"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>

            {/* Geometric spark marker between fingertips */}
            <svg
              aria-hidden="true"
              viewBox="0 0 64 64"
              className={`pointer-events-none absolute top-1/2 left-1/2 h-11 w-11 -translate-x-1/2 -translate-y-1/2 transition-all duration-500 sm:h-14 sm:w-14 ${
                sparked ? 'scale-110 opacity-100' : 'scale-75 opacity-40'
              }`}
              fill="none"
            >
              <circle
                cx={32}
                cy={32}
                r={sparked ? 18 : 11}
                stroke="#d49653"
                strokeWidth={0.9}
                strokeDasharray="2 3"
              />
              <path
                d="M32 16 L35 29 L48 32 L35 35 L32 48 L29 35 L16 32 L29 29 Z"
                fill={sparked ? '#d49653' : 'none'}
                fillOpacity={sparked ? 0.3 : 0}
                stroke="#9a5b1f"
                strokeWidth={1.1}
              />
              <circle cx={32} cy={32} r={2.2} fill="#9a5b1f" />
            </svg>
          </div>
          <figcaption className="px-2 pb-1 text-center font-hand text-lg text-[var(--color-ink-muted)]">
            o quase-toque mais famoso do mundo — logo ali no Vaticano
          </figcaption>
        </figure>

        <div className="mx-auto flex max-w-xl flex-col items-center gap-4 text-center">
          <button
            type="button"
            aria-pressed={sparked}
            onClick={() => setSparked((current) => !current)}
            className="btn-chip"
          >
            Aproximar as mãos
          </button>

          <div aria-live="polite" className="min-h-[3rem]">
            {sparked && (
              <aside role="note" className="sticky-note">
                <p
                  data-testid="creazione-note"
                  className="font-serif-italic text-base leading-[1.5] text-[var(--color-sienna)] sm:text-lg"
                >
                  O vazio entre os dois dedos é a própria arquitetura da cena — o instante suspenso
                  antes de uma ideia ganhar vida.
                </p>
              </aside>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
