import { type JSX, useState } from 'react';
import { CHAPTERS, CHAPTER_IMAGES } from '../../content/chapters';
import { NapoliOvenSection, type RitualStepId } from '../svg/NapoliOvenSection';

interface RitualStep {
  readonly id: RitualStepId;
  readonly buttonLabel: string;
  readonly stamp: string;
  readonly title: string;
  readonly metric: string;
  readonly note: string;
}

const CHAPTER_III = CHAPTERS[2];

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
 * Tavola III (Nápoles): tonal shift onto travertine (#bfb4a3) pairing a
 * two-plate architectural diptych (forno e massa + street study) with the
 * interactive four-stage Ritual Napolitano selector.
 */
export function TavolaIIINapoli(): JSX.Element {
  const [activeId, setActiveId] = useState<RitualStepId>('fermentacao');
  const currentStep = findRitualStep(activeId);

  return (
    <section
      id={CHAPTER_III.slug}
      aria-labelledby="tavola-iii-heading"
      className="relative w-full border-t border-[var(--color-rule)] bg-[var(--color-travertine)] px-5 py-16 text-[var(--color-ink)] sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-10">
        {/* Ruled folio header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-4">
          <span className="codex-eyebrow text-[var(--color-sienna)]">
            TAVOLA {CHAPTER_III.roman} · NAPOLI
          </span>
          <span className="codex-eyebrow text-[var(--color-ink-muted)]">
            {CHAPTER_III.coordinates}
          </span>
        </header>

        {/* Editorial layout: two-plate architectural diptych + prose */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2 lg:col-span-7">
            {/* Plate III.A: Neapolitan wood-fired pizza */}
            <figure className="border border-[var(--color-rule)] bg-[var(--color-parchment)]/45 p-2">
              <div className="overflow-hidden">
                <img
                  src={CHAPTER_IMAGES.napoliPizza}
                  alt="Pizza napolitana artesanal recém-saída do forno a lenha"
                  className="codex-photo aspect-[4/5] w-full object-cover"
                  loading="lazy"
                />
              </div>
              <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-rule-soft)] pt-2 font-sans text-[11px] tracking-[0.12em] uppercase text-[var(--color-ink-muted)]">
                <span>Prancha III.A · Forno e Massa</span>
                <span>485°C · 90s</span>
              </figcaption>
            </figure>

            {/* Plate III.B: Neapolitan street study */}
            <figure className="border border-[var(--color-rule)] bg-[var(--color-parchment)]/45 p-2 sm:mt-8">
              <div className="overflow-hidden">
                <img
                  src={CHAPTER_IMAGES.napoliStreet}
                  alt="Rua de Nápoles em basalto vulcânico com sacadas barrocas"
                  className="codex-photo aspect-[4/5] w-full object-cover"
                  loading="lazy"
                />
              </div>
              <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-rule-soft)] pt-2 font-sans text-[11px] tracking-[0.12em] uppercase text-[var(--color-ink-muted)]">
                <span>Prancha III.B · Quartieri Spagnoli</span>
                <span>Basalto do Vesúvio</span>
              </figcaption>
            </figure>
          </div>

          <div className="flex flex-col gap-5 lg:col-span-5">
            <p className="codex-eyebrow text-[var(--color-ink-muted)]">
              PRANCHA SENSORIAL {CHAPTER_III.roman}
            </p>
            <h2
              id="tavola-iii-heading"
              className="font-display text-[clamp(2.25rem,5vw,4.15rem)] leading-[1] tracking-[-0.01em] uppercase text-[var(--color-ink-display)]"
            >
              {CHAPTER_III.italianTitle}
            </h2>
            <p className="font-serif-italic text-[clamp(1.25rem,2vw,1.65rem)] leading-[1.25] text-[var(--color-ink)]/90">
              {CHAPTER_III.portugueseTitle} — {CHAPTER_III.subtitle}
            </p>
            <hr className="codex-rule" />
            <div className="flex flex-col gap-3 font-sans text-sm leading-[1.65] text-[var(--color-ink)]/85">
              {CHAPTER_III.prose.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive Ritual Napolitano drafting study & selector */}
        <div className="grid grid-cols-1 gap-8 border-t border-[var(--color-rule)] pt-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="border border-[var(--color-rule)] bg-[var(--color-parchment)]/45 p-4 sm:p-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-rule-soft)] pb-2">
                <span className="codex-eyebrow text-[var(--color-ink-muted)]">
                  Corte Térmico · Forno a Lenha
                </span>
                <span className="codex-eyebrow text-[var(--color-sienna)]">
                  {currentStep.stamp.toUpperCase()}
                </span>
              </div>

              <NapoliOvenSection activeStep={activeId} />
            </div>
          </div>

          <div className="flex flex-col gap-5 lg:col-span-5">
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

            <article
              data-testid="napoli-ritual-note"
              aria-live="polite"
              className="border border-[var(--color-rule)] bg-[var(--color-parchment)]/55 p-5"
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

        <NapoliGelatoStudy />
      </div>
    </section>
  );
}

interface NapoliGelatoLedgerRow {
  readonly label: string;
  readonly value: string;
}

const NAPOLI_GELATO_NOTES: readonly NapoliGelatoLedgerRow[] = [
  { label: 'Temperatura', value: '-12°C · Denso e sedoso, nunca cristalizado' },
  { label: 'Processo', value: 'Mantecazione lenta com incorporação mínima de ar' },
  {
    label: 'Sabores Clássicos',
    value: 'Pistacchio di Bronte, Fior di Latte e Limone di Sicilia',
  },
];

function NapoliGelatoStudy(): JSX.Element {
  return (
    <div className="grid grid-cols-1 gap-8 border-t border-[var(--color-rule)] pt-10 lg:grid-cols-12 lg:items-center">
      <div className="lg:col-span-5">
        <figure className="border border-[var(--color-rule)] bg-[var(--color-parchment)]/45 p-2.5">
          <div className="overflow-hidden">
            <img
              src={CHAPTER_IMAGES.napoliGelato}
              alt="Gelato artesanal italiano de pistache e fior di latte em casquinha crocante sob luz dourada da tarde"
              className="codex-photo aspect-[3/4] w-full object-cover"
              loading="lazy"
            />
          </div>
          <figcaption className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-rule-soft)] pt-2 font-sans text-[11px] tracking-[0.12em] uppercase text-[var(--color-ink-muted)]">
            <span>Prancha III.C · Gelato Artigianale</span>
            <span>Mantecazione · -12°C</span>
          </figcaption>
        </figure>
      </div>

      <div className="flex flex-col gap-5 lg:col-span-7">
        <span className="codex-eyebrow text-[var(--color-sienna)]">
          ESTUDO SENSORIAL · GELATO ARTIGIANALE
        </span>

        <h3 className="font-display text-[clamp(1.65rem,3vw,2.35rem)] leading-[1.06] font-semibold tracking-[-0.005em] text-[var(--color-ink-display)]">
          Gelato Artigianale — A Geometria do Frio
        </h3>

        <div className="flex flex-col gap-3 font-sans text-sm leading-[1.68] text-[var(--color-ink)]/85">
          <p>
            Do calor vulcânico de 485°C no forno a lenha ao silêncio denso dos -12°C na
            mantecazione lenta: a mesa italiana domina os dois extremos da temperatura com a mesma
            disciplina artesanal.
          </p>
          <p>
            Servido em pátios de pedra no fim da tarde — entre pistache de Bronte, fior di latte e
            limão siciliano — o gelato verdadeiro tem menos ar, textura de seda e derrete no
            compasso de uma caminhada sem destino.
          </p>
        </div>

        <dl
          data-testid="napoli-gelato-ledger"
          className="border-t border-b border-[var(--color-rule)] divide-y divide-[var(--color-rule-soft)]"
        >
          {NAPOLI_GELATO_NOTES.map((row) => (
            <div
              key={row.label}
              className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
            >
              <dt className="codex-eyebrow shrink-0 text-[var(--color-ink-muted)]">{row.label}</dt>
              <dd className="font-sans text-sm text-[var(--color-ink)] sm:text-right">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
