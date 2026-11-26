import { type JSX, useState } from 'react';
import { CHAPTERS, CHAPTER_IMAGES } from '../../content/chapters';
import { type ClassicalOrder, ColosseumElevation } from '../svg/ColosseumElevation';

interface OrderMeta {
  readonly id: ClassicalOrder;
  readonly buttonLabel: string;
  readonly heading: string;
  readonly height: string;
  readonly proportion: string;
  readonly note: string;
}

const CHAPTER_II = CHAPTERS[1];

const CLASSICAL_ORDERS: readonly OrderMeta[] = [
  {
    id: 'dorico',
    buttonLabel: 'I. Dórico',
    heading: 'Ordem Dórica — Primeiro Pavimento',
    height: '10,50 m',
    proportion: 'Razão 1 : 8',
    note: 'Ordem Dórica: primeiro pavimento de sustentação em travertino maciço, com meias-colunas toscanas austeras que conduzem o empuxo dos oitenta arcos térreos diretamente às fundações.',
  },
  {
    id: 'jonico',
    buttonLabel: 'II. Jônico',
    heading: 'Ordem Jônica — Segundo Pavimento',
    height: '11,85 m',
    proportion: 'Razão 1 : 9',
    note: 'Ordem Jônica: segundo pavimento de ritmo intermediário, marcado pelas volutas espiraladas dos capitéis jônicos que emolduravam estátuas clássicas em cada vão arqueado.',
  },
  {
    id: 'corintio',
    buttonLabel: 'III. Coríntio',
    heading: 'Ordem Coríntia — Terceiro Pavimento',
    height: '11,55 m',
    proportion: 'Razão 1 : 10',
    note: 'Ordem Coríntia: terceiro pavimento de máxima esbeltez clássica, com capitéis foliáceos e pilastras superiores que aliviam o peso visual da fachada antes do coroamento em ático.',
  },
];

function findOrderMeta(activeOrder: ClassicalOrder): OrderMeta {
  return CLASSICAL_ORDERS.find((order) => order.id === activeOrder) ?? CLASSICAL_ORDERS[0];
}

/**
 * Tavola II (Roma): monumental architectural study pairing warm-graded
 * Colosseum photography with an interactive three-order elevation diagram.
 */
export function TavolaIIRoma(): JSX.Element {
  const [activeOrder, setActiveOrder] = useState<ClassicalOrder>('dorico');
  const currentOrder = findOrderMeta(activeOrder);

  return (
    <section
      id={CHAPTER_II.slug}
      aria-labelledby="tavola-ii-heading"
      className="relative w-full border-t border-[var(--color-rule)] bg-[var(--color-parchment)] px-5 py-16 text-[var(--color-ink)] sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-10">
        {/* Ruled folio header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-4">
          <span className="codex-eyebrow text-[var(--color-sienna)]">
            TAVOLA {CHAPTER_II.roman} · ROMA
          </span>
          <span className="codex-eyebrow text-[var(--color-ink-muted)]">
            {CHAPTER_II.coordinates}
          </span>
        </header>

        {/* Full-bleed monumental photography + editorial title strip */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <figure className="border border-[var(--color-rule)] bg-[var(--color-travertine)]/40 p-2">
              <div className="overflow-hidden">
                <img
                  src={CHAPTER_IMAGES.romaColosseum}
                  alt="Fachada arqueada do Coliseu em Roma sob luz quente de pergaminho"
                  className="codex-photo aspect-[16/10] w-full object-cover"
                  loading="lazy"
                />
              </div>
              <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-rule-soft)] pt-2 font-sans text-[11px] tracking-[0.12em] uppercase text-[var(--color-ink-muted)]">
                <span>Anfiteatro Flaviano · 72–80 d.C.</span>
                <span>Travertino · Tufo · Concreto Romano</span>
              </figcaption>
            </figure>
          </div>

          <div className="flex flex-col gap-5 lg:col-span-5">
            <p className="codex-eyebrow text-[var(--color-ink-muted)]">
              PRANCHA ARQUITETÔNICA {CHAPTER_II.roman}
            </p>
            <h2
              id="tavola-ii-heading"
              className="font-display text-[clamp(2.25rem,5vw,4.25rem)] leading-[1] tracking-[-0.01em] uppercase text-[var(--color-ink-display)]"
            >
              {CHAPTER_II.italianTitle}
            </h2>
            <p className="font-serif-italic text-[clamp(1.25rem,2vw,1.65rem)] leading-[1.25] text-[var(--color-ink)]/90">
              {CHAPTER_II.portugueseTitle} — {CHAPTER_II.subtitle}
            </p>
            <hr className="codex-rule" />
            <div className="flex flex-col gap-3 font-sans text-sm leading-[1.65] text-[var(--color-ink-muted)]">
              {CHAPTER_II.prose.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive Elevation Study & Order Selector */}
        <div className="grid grid-cols-1 gap-8 border-t border-[var(--color-rule)] pt-10 lg:grid-cols-12 lg:items-center">
          <div className="border border-[var(--color-rule)] bg-[var(--color-travertine)]/25 p-4 sm:p-6 lg:col-span-7">
            <div className="mb-3 flex items-center justify-between border-b border-[var(--color-rule-soft)] pb-2">
              <span className="codex-eyebrow text-[var(--color-ink-muted)]">
                Estudo de Elevação · Três Ordens
              </span>
              <span className="codex-eyebrow text-[var(--color-sienna)]">
                Escala Gráfica 1:200
              </span>
            </div>
            <ColosseumElevation activeOrder={activeOrder} />
          </div>

          <div className="flex flex-col gap-5 lg:col-span-5">
            <div>
              <span className="codex-eyebrow text-[var(--color-ink-muted)]">
                Gramática Estrutural
              </span>
              <h3 className="font-display mt-2 text-2xl font-semibold tracking-[-0.005em] text-[var(--color-ink-display)]">
                Selecione uma Ordem Clássica
              </h3>
            </div>

            <div role="group" aria-label="Ordens clássicas do Coliseu" className="flex flex-wrap gap-2.5">
              {CLASSICAL_ORDERS.map((order) => (
                <button
                  key={order.id}
                  type="button"
                  aria-pressed={activeOrder === order.id}
                  onClick={() => setActiveOrder(order.id)}
                  className="btn-chip"
                >
                  {order.buttonLabel}
                </button>
              ))}
            </div>

            <article
              data-testid="roma-order-note"
              aria-live="polite"
              className="border border-[var(--color-rule)] bg-[var(--color-travertine)]/30 p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--color-rule-soft)] pb-3">
                <h4 className="font-serif-italic text-xl text-[var(--color-sienna)]">
                  {currentOrder.heading}
                </h4>
                <span className="codex-eyebrow text-[var(--color-ink-muted)]">
                  {currentOrder.height} · {currentOrder.proportion}
                </span>
              </div>
              <p className="mt-3 font-sans text-sm leading-[1.65] text-[var(--color-ink)]">
                {currentOrder.note}
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
