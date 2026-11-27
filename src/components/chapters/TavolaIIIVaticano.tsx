import { type CSSProperties, type JSX, useState } from 'react';
import { CHAPTERS, CHAPTER_IMAGES, type ResponsiveImage } from '../../content/chapters';
import { StudyGallery } from '../studies/StudyGallery';
import { StudyLedger, type StudyLedgerRow } from '../studies/StudyLedger';
import { DOME_STAGES, DOME_TOTAL_STEPS, nextStageIndex } from '../../lib/domeClimb';

const CHAPTER_III = CHAPTERS[2];

type VaticanoPlaceId = 'piazza' | 'basilica' | 'pieta' | 'sistina' | 'scala' | 'guardia';

interface VaticanoPlace {
  readonly id: VaticanoPlaceId;
  readonly buttonLabel: string;
  readonly captionTitle: string;
  readonly captionDetail: string;
  readonly image: ResponsiveImage;
  readonly imageAlt: string;
  readonly coordinates: string;
  readonly note: string;
}

const VATICANO_PLACES: readonly VaticanoPlace[] = [
  {
    id: 'piazza',
    buttonLabel: 'I. Praça São Pedro',
    captionTitle: 'Postal III.A · Praça São Pedro',
    captionDetail: 'O Abraço de Bernini',
    image: CHAPTER_IMAGES.vaticanoFachada,
    imageAlt: 'Colunata de Bernini abraçando a Praça São Pedro ao entardecer',
    coordinates: '41°54′08″N · 12°27′26″E',
    note: 'Praça São Pedro: as colunas de Bernini abrem os braços para receber peregrinos do mundo inteiro — daqui a família entra junta no menor país do mundo.',
  },
  {
    id: 'basilica',
    buttonLabel: 'II. Basílica São Pedro',
    captionTitle: 'Postal III.B · Basílica São Pedro',
    captionDetail: 'A Nave & o Baldaquino',
    image: CHAPTER_IMAGES.vaticanoNave,
    imageAlt: 'Nave central da Basílica de São Pedro com o baldaquino de Bernini sob a cúpula',
    coordinates: '41°54′08″N · 12°27′12″E',
    note: 'Basílica São Pedro: a maior igreja do mundo, construída sobre o túmulo do apóstolo. Lá dentro o silêncio é enorme — e mesmo assim cada canto revela uma obra-prima.',
  },
  {
    id: 'pieta',
    buttonLabel: 'III. Pietà',
    captionTitle: 'Postal III.C · Pietà',
    captionDetail: 'Michelangelo, 1499',
    image: CHAPTER_IMAGES.vaticanoPieta,
    imageAlt: 'Escultura Pietà de Michelangelo na Basílica de São Pedro',
    coordinates: '41°54′08″N · 12°27′12″E',
    note: 'Pietà: Michelangelo tinha 24 anos quando esculpiu Maria segurando o filho. O mármore parece tecido — é a única obra que ele assinou.',
  },
  {
    id: 'sistina',
    buttonLabel: 'IV. Capela Sistina',
    captionTitle: 'Postal III.D · Capela Sistina',
    captionDetail: 'O Teto de Michelangelo',
    image: CHAPTER_IMAGES.vaticanoSistinaTeto,
    imageAlt: 'Teto da Capela Sistina pintado por Michelangelo com a Criação e o Juízo Final',
    coordinates: '41°54′10″N · 12°27′16″E',
    note: 'Capela Sistina: na Sistina não pode foto, então guardem na memória — o pescoço dói de tanto olhar para cima, e vale cada segundo.',
  },
  {
    id: 'scala',
    buttonLabel: 'V. Escada de Momo',
    captionTitle: 'Postal III.E · Escada de Momo',
    captionDetail: 'O Caracol dos Museus',
    image: CHAPTER_IMAGES.vaticanoScala,
    imageAlt: 'Escada em espiral de Momo na saída dos Museus Vaticanos vista de cima',
    coordinates: '41°54′24″N · 12°27′14″E',
    note: 'Escada de Momo: a saída dos Museus desce em caracol (1932) — ótima para a foto da família olhando para baixo, tonta e feliz.',
  },
  {
    id: 'guardia',
    buttonLabel: 'VI. Guarda Suíça',
    captionTitle: 'Postal III.F · Guarda Suíça',
    captionDetail: 'Desde 1506',
    image: CHAPTER_IMAGES.vaticanoGuardia,
    imageAlt: 'Guardas suíços pontifícios em uniforme listrado colorido diante de São Pedro',
    coordinates: '41°54′08″N · 12°27′26″E',
    note: 'Guarda Suíça: o exército mais antigo do mundo ainda de serviço, com uniforme listrado de gala — os vigias mais fotografados da viagem.',
  },
];

const VATICANO_LEDGER: readonly StudyLedgerRow[] = [
  { label: 'O menor país do mundo', value: '44 hectares — dá para atravessar a pé' },
  { label: 'Basílica São Pedro', value: 'A maior igreja do planeta' },
  { label: 'Capela Sistina', value: 'Sem fotos: só memória e pescoço dolorido' },
];

const TILTS = ['-1.5deg', '1.2deg', '-2deg', '1.6deg', '-1deg', '2deg'] as const;

function DomeClimb(): JSX.Element {
  const [stageIndex, setStageIndex] = useState(0);
  const stage = DOME_STAGES[stageIndex];
  const atTop = stageIndex === DOME_STAGES.length - 1;
  const progress = stage.steps / DOME_TOTAL_STEPS;

  return (
    <div
      data-testid="dome-climb"
      className="grid grid-cols-1 gap-6 border-t border-[var(--color-rule)] pt-10 lg:grid-cols-12 lg:items-center"
    >
      <div className="flex flex-col gap-4 lg:col-span-6">
        <span className="codex-eyebrow text-[var(--color-sienna)]">
          A SUBIDA DA CÚPULA · {DOME_TOTAL_STEPS} DEGRAUS
        </span>
        <h3 className="font-display text-[clamp(1.5rem,2.6vw,2.1rem)] leading-[1.08] font-semibold text-[var(--color-ink-display)]">
          Quem chega ao topo primeiro?
        </h3>
        <p className="font-sans text-sm leading-[1.65] text-[var(--color-ink-muted)]">
          Dica de quem vai junto: água na mochila e paciência na fila — a recompensa é a melhor
          vista de Roma.
        </p>

        <div
          role="progressbar"
          aria-label="Degraus subidos"
          aria-valuenow={stage.steps}
          aria-valuemin={0}
          aria-valuemax={DOME_TOTAL_STEPS}
          className="h-2 w-full overflow-hidden rounded-full bg-[var(--color-travertine)]"
        >
          <div
            className="h-full rounded-full bg-[var(--color-ochre)] transition-all duration-500"
            style={{ width: `${progress * 100}%` }}
          />
        </div>

        <div className="flex items-baseline gap-3">
          <span className="font-display text-2xl text-[var(--color-ink-display)]">
            {stage.steps} / {DOME_TOTAL_STEPS}
          </span>
          <span aria-live="polite" className="font-serif-italic text-sm text-[var(--color-sienna)]">
            {stage.label}
          </span>
        </div>

        <div>
          {!atTop && (
            <button
              type="button"
              onClick={() => setStageIndex(nextStageIndex)}
              className="btn-chip"
            >
              Subir mais um lance
            </button>
          )}
        </div>
      </div>

      <div className="lg:col-span-6">
        {atTop ? (
          <div className="flex flex-col gap-3">
            <figure className="postcard" style={{ '--tilt': '1.4deg' } as CSSProperties}>
              <img
                src={CHAPTER_IMAGES.vaticanoCupolaVista.src}
                srcSet={CHAPTER_IMAGES.vaticanoCupolaVista.srcSet}
                sizes={CHAPTER_IMAGES.vaticanoCupolaVista.sizes}
                alt="Vista de Roma e da Praça São Pedro do topo da cúpula"
                className="codex-photo aspect-[3/2] w-full object-cover"
                loading="lazy"
              />
              <figcaption className="mt-2 font-sans text-[11px] tracking-[0.12em] uppercase text-[var(--color-ink-muted)]">
                A recompensa dos {DOME_TOTAL_STEPS} degraus
              </figcaption>
            </figure>
            <button
              key="dome-reset"
              type="button"
              onClick={() => setStageIndex(0)}
              className="btn-chip self-start"
            >
              Descer e subir de novo
            </button>
          </div>
        ) : (
          <div className="flex aspect-[3/2] items-center justify-center border border-dashed border-[var(--color-rule)] bg-[var(--color-travertine)]/20 p-6 text-center">
            <p className="font-serif-italic text-sm text-[var(--color-ink-muted)]">
              A vista do topo aparece aqui quando a família chegar aos {DOME_TOTAL_STEPS} degraus.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export function TavolaIIIVaticano(): JSX.Element {
  const [activePlaceId, setActivePlaceId] = useState<VaticanoPlaceId>('piazza');
  const currentPlace = VATICANO_PLACES.find((p) => p.id === activePlaceId) ?? VATICANO_PLACES[0];

  return (
    <section
      id={CHAPTER_III.slug}
      aria-labelledby="tavola-iii-heading"
      className="relative w-full border-t border-[var(--color-rule)] bg-[var(--color-parchment)] px-5 py-16 text-[var(--color-ink)] sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-12">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-4">
          <span className="codex-eyebrow text-[var(--color-sienna)]">
            TAVOLA {CHAPTER_III.roman} · VATICANO
          </span>
          <span className="codex-eyebrow text-[var(--color-ink-muted)]">
            {CHAPTER_III.coordinates}
          </span>
        </header>

        <div className="flex max-w-3xl flex-col gap-5">
          <p className="codex-eyebrow text-[var(--color-ink-muted)]">
            ÁLBUM DE FAMÍLIA · TAVOLA {CHAPTER_III.roman}
          </p>
          <h2
            id="tavola-iii-heading"
            className="font-display text-[clamp(2.25rem,5vw,4.25rem)] leading-[1] tracking-[-0.01em] uppercase text-[var(--color-ink-display)]"
          >
            {CHAPTER_III.italianTitle}
          </h2>
          <p className="font-serif-italic text-[clamp(1.25rem,2vw,1.65rem)] leading-[1.25] text-[var(--color-ink)]/90">
            {CHAPTER_III.portugueseTitle} — {CHAPTER_III.subtitle}
          </p>
          <hr className="codex-rule" />
          <div className="flex flex-col gap-3 font-sans text-sm leading-[1.65] text-[var(--color-ink-muted)]">
            {CHAPTER_III.prose.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <StudyLedger
            data-testid="vaticano-ledger"
            className="divide-y divide-[var(--color-rule-soft)] border-t border-b border-[var(--color-rule)]"
            rows={VATICANO_LEDGER}
          />
        </div>

        <div className="flex flex-col gap-6 border-t border-[var(--color-rule)] pt-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="codex-eyebrow text-[var(--color-sienna)]">
              Álbum do Vaticano · Seis Postais Sagrados
            </span>
            <span className="codex-eyebrow text-[var(--color-ink-muted)]">
              Reverência com sorriso no rosto
            </span>
          </div>

          <StudyGallery places={VATICANO_PLACES} activePlaceId={activePlaceId} tilts={TILTS} />

          <div className="grid grid-cols-1 gap-6 pt-2 lg:grid-cols-12 lg:items-center">
            <div className="flex flex-col gap-4 lg:col-span-5">
              <div role="group" aria-label="Lugares do Vaticano" className="flex flex-wrap gap-2.5">
                {VATICANO_PLACES.map((place) => (
                  <button
                    key={place.id}
                    type="button"
                    aria-pressed={activePlaceId === place.id}
                    onClick={() => setActivePlaceId(place.id)}
                    className="btn-chip"
                  >
                    {place.buttonLabel}
                  </button>
                ))}
              </div>
            </div>

            <article
              data-testid="vaticano-place-note"
              aria-live="polite"
              className="border border-[var(--color-rule)] bg-[var(--color-travertine)]/30 p-5 lg:col-span-7"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--color-rule-soft)] pb-2.5">
                <h3 className="font-serif-italic text-xl text-[var(--color-sienna)]">
                  {currentPlace.captionTitle}
                </h3>
                <span className="codex-eyebrow text-[var(--color-ink-muted)]">
                  {currentPlace.coordinates}
                </span>
              </div>
              <p className="mt-3 font-sans text-sm leading-[1.65] text-[var(--color-ink)]">
                {currentPlace.note}
              </p>
            </article>
          </div>
        </div>

        <DomeClimb />
      </div>
    </section>
  );
}
