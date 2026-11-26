import { type JSX, useState } from 'react';
import { CHAPTERS, CHAPTER_IMAGES } from '../../content/chapters';
import { PalermoArchStudy } from '../svg/PalermoArchStudy';

interface PalermoGalleryPlate {
  readonly id: string;
  readonly src: string;
  readonly alt: string;
  readonly title: string;
  readonly detail: string;
}

const CHAPTER_VIII = CHAPTERS[7];

const PALERMO_GALLERY: readonly PalermoGalleryPlate[] = [
  {
    id: 'arab-norman',
    src: CHAPTER_IMAGES.palermoArchitecture,
    alt: 'Fachada histórica árabe-normanda e barroca em Palermo banhada pela luz dourada do sul',
    title: 'Prancha VIII.B · Calcário & Barroco',
    detail: 'Árabe-Normando · Silêncio do Sul',
  },
  {
    id: 'quattro-canti',
    src: CHAPTER_IMAGES.palermoQuattroCanti,
    alt: 'Fachada barroca côncava dos Quattro Canti no centro histórico de Palermo com colunas clássicas',
    title: 'Prancha VIII.C · Quattro Canti',
    detail: 'Piazza Vigliena · 1608–1620',
  },
  {
    id: 'mondello',
    src: CHAPTER_IMAGES.palermoMondello,
    alt: 'Pavilhão Liberty sobre a água turquesa da Baía de Mondello em Palermo diante do Monte Pellegrino',
    title: 'Prancha VIII.D · Baía de Mondello',
    detail: 'Liberty Siciliano · Monte Pellegrino',
  },
];

/**
 * Tavola VIII (Palermo): unhurried closing study on travertine (#bfb4a3) featuring
 * a four-photograph architectural & coastal gallery of Palermo and a spoiler-free
 * ruled margin note bridging toward the final epilogue.
 */
export function TavolaVIIIPalermo(): JSX.Element {
  const [isNoteOpen, setIsNoteOpen] = useState(false);
  const [showGeometry, setShowGeometry] = useState(false);

  return (
    <section
      id={CHAPTER_VIII.slug}
      aria-labelledby="tavola-viii-palermo-heading"
      className="relative w-full border-t border-[var(--color-rule)] bg-[var(--color-travertine)] px-5 py-24 text-[var(--color-ink)] sm:px-8 sm:py-32 lg:px-12"
    >
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-12">
        {/* Ruled folio header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-4">
          <span className="codex-eyebrow text-[var(--color-sienna)]">
            TAVOLA {CHAPTER_VIII.roman} · PALERMO
          </span>
          <span className="codex-eyebrow text-[var(--color-ink-muted)]">
            {CHAPTER_VIII.coordinates}
          </span>
        </header>

        {/* Primary editorial spread: Cattedrale di Palermo + prose & margin note */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          <div className="flex flex-col gap-6 lg:col-span-5">
            <p className="codex-eyebrow text-[var(--color-ink-muted)]">
              PRANCHA DE PERMANÊNCIA {CHAPTER_VIII.roman}
            </p>
            <h2
              id="tavola-viii-palermo-heading"
              className="font-display text-[clamp(2.25rem,5vw,4.15rem)] leading-[1] tracking-[-0.01em] uppercase text-[var(--color-ink-display)]"
            >
              {CHAPTER_VIII.italianTitle}
            </h2>
            <p className="font-serif-italic text-[clamp(1.25rem,2vw,1.65rem)] leading-[1.25] text-[var(--color-ink)]/90">
              {CHAPTER_VIII.portugueseTitle} — {CHAPTER_VIII.subtitle}
            </p>
            <hr className="codex-rule" />
            <div className="flex flex-col gap-4 font-sans text-sm leading-[1.75] text-[var(--color-ink)]/85">
              {CHAPTER_VIII.prose.map((paragraph) => (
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

            <div aria-live="polite">
              {isNoteOpen && (
                <aside
                  data-testid="palermo-margin-note"
                  className="border-t border-b border-[var(--color-sienna)]/45 bg-[var(--color-parchment)]/55 px-5 py-5"
                >
                  <p className="codex-eyebrow text-[var(--color-sienna)]">
                    Nota de Margem · Última Folha de Estudo
                  </p>
                  <p className="font-serif-italic mt-3 text-xl leading-[1.4] text-[var(--color-ink)]">
                    &ldquo;E se tudo isso deixasse de ser só um caderno de referências…&rdquo;
                  </p>
                  <p className="mt-2 font-sans text-sm leading-[1.65] text-[var(--color-ink)]/85">
                    Há lugares que não cabem apenas em plantas, cortes ou medidas anotadas a lápis —
                    eles pedem para ser vividos em escala um para um.
                  </p>
                </aside>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <figure className="border border-[var(--color-rule)] bg-[var(--color-parchment)]/45 p-3">
              <div className="overflow-hidden">
                <img
                  src={CHAPTER_IMAGES.palermoCattedrale}
                  alt="Cattedrale di Palermo com cúpulas e entalhes geométricos árabe-normandos ao sol da tarde"
                  className="codex-photo aspect-[3/4] w-full object-cover"
                  loading="lazy"
                />
              </div>
              <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-rule-soft)] pt-2 font-sans text-[11px] tracking-[0.12em] uppercase text-[var(--color-ink-muted)]">
                <span>Prancha VIII.A · Cattedrale di Palermo</span>
                <span>Árabe-Normando · 1185</span>
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Geometric Arab-Norman architectural drafting spread */}
        <div className="grid grid-cols-1 gap-8 border-t border-[var(--color-rule)] pt-10 lg:grid-cols-12 lg:items-center">
          <div className="flex flex-col gap-4 lg:col-span-5">
            <span className="codex-eyebrow text-[var(--color-sienna)]">
              ESTUDO GEOMÉTRICO · PALERMO
            </span>
            <h3 className="font-display text-[clamp(1.65rem,3vw,2.35rem)] leading-[1.06] font-semibold tracking-[-0.005em] text-[var(--color-ink-display)]">
              Arcos Ogivais &amp; Cúpulas Hemisféricas
            </h3>
            <p className="font-sans text-sm leading-[1.68] text-[var(--color-ink)]/85">
              A assinatura arquitetônica de Palermo nasce do encontro entre a estereotomia normanda
              e a geometria árabe: arcos ogivais lançados por dois centros de compasso sustentam
              tambores escavados e cúpulas hemisféricas perfeitas.
            </p>

            <div className="pt-1">
              <button
                type="button"
                aria-pressed={showGeometry}
                onClick={() => setShowGeometry((current) => !current)}
                className="btn-chip"
              >
                Traçado de Compasso
              </button>
            </div>

            <div aria-live="polite">
              {showGeometry && (
                <aside
                  data-testid="palermo-geometry-note"
                  className="border border-[var(--color-sienna)]/40 bg-[var(--color-parchment)]/55 p-4"
                >
                  <p className="codex-eyebrow text-[var(--color-sienna)]">
                    Regra de Compasso · Síntese Árabe-Normanda
                  </p>
                  <p className="mt-2 font-sans text-sm leading-[1.6] text-[var(--color-ink)]">
                    Os dois focos deslocados (O₁ e O₂) elevam o vértice ogival sem pesar nas
                    colunas esbeltas, enquanto o raio hemisférico das cúpulas calibra a luz interna.
                  </p>
                </aside>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="border border-[var(--color-rule)] bg-[var(--color-parchment)]/45 p-4 sm:p-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-rule-soft)] pb-2">
                <span className="codex-eyebrow text-[var(--color-ink-muted)]">
                  Elevação Árabe-Normanda · Cúpulas e Arcos
                </span>
                <span className="codex-eyebrow text-[var(--color-sienna)]">
                  {showGeometry ? 'TRAÇADO ATIVO' : 'ELEVAÇÃO PURA'}
                </span>
              </div>

              <PalermoArchStudy showGeometry={showGeometry} />
            </div>
          </div>
        </div>

        {/* Expanded 3-plate Palermo architectural & coastal gallery */}
        <div className="flex flex-col gap-6 border-t border-[var(--color-rule)] pt-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="codex-eyebrow text-[var(--color-sienna)]">
              Caderno de Palermo · Da Pedra Barroca ao Mar de Mondello
            </span>
            <span className="codex-eyebrow text-[var(--color-ink-muted)]">
              4 Estudos Visuais da Cidade
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {PALERMO_GALLERY.map((plate) => (
              <figure
                key={plate.id}
                className="border border-[var(--color-rule)] bg-[var(--color-parchment)]/45 p-2.5"
              >
                <div className="overflow-hidden">
                  <img
                    src={plate.src}
                    alt={plate.alt}
                    className="codex-photo aspect-[3/4] w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <figcaption className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-rule-soft)] pt-2 font-sans text-[11px] tracking-[0.12em] uppercase text-[var(--color-ink-muted)]">
                  <span>{plate.title}</span>
                  <span>{plate.detail}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
