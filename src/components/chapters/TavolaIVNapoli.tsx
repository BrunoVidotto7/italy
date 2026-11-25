import { type JSX, useState } from 'react';
import { CHAPTERS, CHAPTER_IMAGES } from '../../content/chapters';

type RitualStepId = 'fermentacao' | 'forno' | 'perfeicao' | 'mesa';

interface RitualStep {
  readonly id: RitualStepId;
  readonly buttonLabel: string;
  readonly stamp: string;
  readonly title: string;
  readonly metric: string;
  readonly note: string;
}

const CHAPTER_IV = CHAPTERS[3];

const RITUAL_STEPS: readonly RitualStep[] = [
  {
    id: 'fermentacao',
    buttonLabel: '72h · Fermentação',
    stamp: '72h',
    title: 'Maturação Lenta — Setenta e Duas Horas',
    metric: 'Hidratação 65% · Farinha Tipo 00',
    note: 'Setenta e duas horas de fermentação lenta conferem leveza alveolar e estrutura elástica à massa antes mesmo de tocar a pedra do forno.',
  },
  {
    id: 'forno',
    buttonLabel: '485°C · Forno a Lenha',
    stamp: '485°C',
    title: 'Câmara de Pedra Vulcânica — 485°C',
    metric: 'Lastro do Vesúvio · Lenha de Carvalho',
    note: 'A abóbada baixa em pedra vulcânica do Vesúvio concentra 485°C de calor radiante, selando o disco sem ressecar o miolo.',
  },
  {
    id: 'perfeicao',
    buttonLabel: '90s · Perfeição',
    stamp: '90s',
    title: 'Cocção Instantânea — Noventa Segundos',
    metric: 'Convecção Pura · Borda Aerada',
    note: 'Em noventa segundos exatos sob a cúpula de alvenaria, o calor vivo ergue o cornicione tostado e preserva o frescor do tomate.',
  },
  {
    id: 'mesa',
    buttonLabel: 'Sem Pressa · A Mesa',
    stamp: 'Sem Pressa',
    title: 'A Arquitetura do Convívio — A Mesa',
    metric: 'Escala Humana · Ritual Napolitano',
    note: 'À mesa napolitana, o tempo deixa de ser pressa e vira medida de convívio: vinho da encosta, conversa longa e nenhum relógio por perto.',
  },
];

function findRitualStep(activeId: RitualStepId): RitualStep {
  return RITUAL_STEPS.find((step) => step.id === activeId) ?? RITUAL_STEPS[0];
}

/**
 * Tavola IV (Nápoles): tonal shift onto travertine (#bfb4a3) pairing a
 * circular pizza vignette and framed Neapolitan street study with the
 * interactive four-stage Ritual Napolitano selector.
 */
export function TavolaIVNapoli(): JSX.Element {
  const [activeId, setActiveId] = useState<RitualStepId>('fermentacao');
  const currentStep = findRitualStep(activeId);

  return (
    <section
      id={CHAPTER_IV.slug}
      aria-labelledby="tavola-iv-heading"
      className="relative w-full border-t border-[var(--color-rule)] bg-[var(--color-travertine)] px-5 py-16 text-[var(--color-ink)] sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-10">
        {/* Ruled folio header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-4">
          <span className="codex-eyebrow text-[var(--color-sienna)]">
            TAVOLA {CHAPTER_IV.roman} · NAPOLI
          </span>
          <span className="codex-eyebrow text-[var(--color-ink-muted)]">
            {CHAPTER_IV.coordinates}
          </span>
        </header>

        {/* Editorial layout: circular vignette + framed street photo + prose */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-12 lg:col-span-7">
            {/* Circular Structured-inspired vignette */}
            <figure className="flex flex-col items-center gap-3 sm:col-span-5">
              <div className="rounded-full border border-[var(--color-rule)] bg-[var(--color-parchment)]/55 p-2.5">
                <div className="aspect-square w-48 overflow-hidden rounded-full border border-[var(--color-rule-soft)] sm:w-52">
                  <img
                    src={CHAPTER_IMAGES.napoliPizza}
                    alt="Pizza napolitana artesanal recém-saída do forno a lenha"
                    className="codex-photo h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
              </div>
              <figcaption className="codex-eyebrow text-center text-[var(--color-ink-muted)]">
                Vinheta IV.A · Forno e Massa
              </figcaption>
            </figure>

            {/* Framed Neapolitan street photography */}
            <figure className="border border-[var(--color-rule)] bg-[var(--color-parchment)]/45 p-2 sm:col-span-7">
              <div className="overflow-hidden">
                <img
                  src={CHAPTER_IMAGES.napoliStreet}
                  alt="Rua de Nápoles em basalto vulcânico com sacadas barrocas"
                  className="codex-photo aspect-[4/5] w-full object-cover"
                  loading="lazy"
                />
              </div>
              <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-rule-soft)] pt-2 font-sans text-[11px] tracking-[0.12em] uppercase text-[var(--color-ink-muted)]">
                <span>Quartieri Spagnoli · Basalto do Vesúvio</span>
                <span>Escala Urbana</span>
              </figcaption>
            </figure>
          </div>

          <div className="flex flex-col gap-5 lg:col-span-5">
            <p className="codex-eyebrow text-[var(--color-ink-muted)]">
              PRANCHA SENSORIAL {CHAPTER_IV.roman}
            </p>
            <h2
              id="tavola-iv-heading"
              className="font-display text-[clamp(2.25rem,5vw,4.15rem)] leading-[0.92] tracking-[-0.03em] uppercase text-[var(--color-ink)]"
            >
              {CHAPTER_IV.italianTitle}
            </h2>
            <p className="font-serif-italic text-[clamp(1.25rem,2vw,1.65rem)] leading-[1.25] text-[var(--color-ink)]/90">
              {CHAPTER_IV.portugueseTitle} — {CHAPTER_IV.subtitle}
            </p>
            <hr className="codex-rule" />
            <div className="flex flex-col gap-3 font-sans text-sm leading-[1.65] text-[var(--color-ink)]/85">
              {CHAPTER_IV.prose.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive Ritual Napolitano 4-tab strip */}
        <div className="grid grid-cols-1 gap-6 border-t border-[var(--color-rule)] pt-10 lg:grid-cols-12 lg:items-center">
          <div className="flex flex-col gap-4 lg:col-span-7">
            <span className="codex-eyebrow text-[var(--color-ink-muted)]">
              Ritual Napolitano · Cadência Térmica e Temporal
            </span>
            <div role="group" aria-label="Etapas do Ritual Napolitano" className="flex flex-wrap gap-2.5">
              {RITUAL_STEPS.map((step) => (
                <button
                  key={step.id}
                  type="button"
                  aria-pressed={activeId === step.id}
                  onClick={() => setActiveId(step.id)}
                  className="btn-chip"
                >
                  {step.buttonLabel}
                </button>
              ))}
            </div>
          </div>

          <article
            data-testid="napoli-ritual-note"
            aria-live="polite"
            className="border border-[var(--color-rule)] bg-[var(--color-parchment)]/55 p-5 lg:col-span-5"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--color-rule-soft)] pb-3">
              <div>
                <h3 className="font-serif-italic text-xl text-[var(--color-sienna)]">
                  {currentStep.title}
                </h3>
                <p className="codex-eyebrow mt-1 text-[var(--color-ink-muted)]">
                  {currentStep.metric}
                </p>
              </div>
              <span
                data-testid="napoli-active-stamp"
                className="shrink-0 border border-[var(--color-sienna)] px-2.5 py-1 font-display text-sm tracking-[0.04em] text-[var(--color-sienna)]"
              >
                {currentStep.stamp}
              </span>
            </div>
            <p className="mt-3 font-sans text-sm leading-[1.65] text-[var(--color-ink)]">
              {currentStep.note}
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
