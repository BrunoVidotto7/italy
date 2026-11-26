import { type JSX, useState } from 'react';
import { CHAPTERS, CHAPTER_IMAGES } from '../../content/chapters';
import { type ClassicalOrder, ColosseumElevation } from '../svg/ColosseumElevation';
import { PantheonSection } from '../svg/PantheonSection';

interface OrderMeta {
  readonly id: ClassicalOrder;
  readonly buttonLabel: string;
  readonly heading: string;
  readonly height: string;
  readonly proportion: string;
  readonly note: string;
}

type RomaPlaceId = 'pantheon' | 'trevi' | 'trastevere';

interface RomaGalleryPlace {
  readonly id: RomaPlaceId;
  readonly buttonLabel: string;
  readonly captionTitle: string;
  readonly captionDetail: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly coordinates: string;
  readonly note: string;
}

interface PantheonLedgerRow {
  readonly label: string;
  readonly value: string;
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

const ROMA_GALLERY_PLACES: readonly RomaGalleryPlace[] = [
  {
    id: 'pantheon',
    buttonLabel: 'I. Panteão',
    captionTitle: 'Prancha II.B · Panteão',
    captionDetail: 'Rotunda & Óculo Zenital',
    imageSrc: CHAPTER_IMAGES.romaPantheon,
    imageAlt: 'Interior do Panteão em Roma com cúpula em caixotões e feixe de luz entrando pelo óculo zenital',
    coordinates: '41°53′55″N · 12°28′36″E',
    note: 'Panteão: erguido sob Adriano em 125 d.C., sua rotunda inscreve uma esfera perfeita de 43,3 metros de diâmetro. O óculo aberto ao céu transforma o próprio movimento do sol em relógio arquitetônico sobre os mármores polidos.',
  },
  {
    id: 'trevi',
    buttonLabel: 'II. Fontana di Trevi',
    captionTitle: 'Prancha II.C · Fontana di Trevi',
    captionDetail: 'Travertino Barroco & Água',
    imageSrc: CHAPTER_IMAGES.romaTrevi,
    imageAlt: 'Fontana di Trevi em Roma ao amanhecer com água turquesa jorrando sobre o travertino barroco esculpido',
    coordinates: '41°54′03″N · 12°29′00″E',
    note: 'Fontana di Trevi: desenhada por Nicola Salvi como um teatro hidráulico encostado ao Palazzo Poli, onde o antigo aqueduto romano Aqua Virgo encontra o travertino em movimento perpétuo sob a luz silenciosa da manhã.',
  },
  {
    id: 'trastevere',
    buttonLabel: 'III. Trastevere',
    captionTitle: 'Prancha II.D · Trastevere',
    captionDetail: 'Sampietrini & Luz Ocre',
    imageSrc: CHAPTER_IMAGES.romaTrastevere,
    imageAlt: 'Ruela silenciosa em Trastevere em Roma com fachadas ocre, venezianas escuras e pavimentação em pedra',
    coordinates: '41°53′21″N · 12°28′15″E',
    note: 'Trastevere: além do Tibre, a escala monumental cede lugar a vielas estreitas de sampietrini, hera subindo por muros de cal ocre, venezianas de madeira e cafés onde a tarde romana esfria devagar.',
  },
];

const PANTHEON_LEDGER: readonly PantheonLedgerRow[] = [
  { label: 'Diâmetro & Altura', value: '43,3 m · Esfera perfeita inscrita (1 : 1)' },
  { label: 'Óculo Zenital', value: '8,7 m de abertura direta ao céu e à luz solar' },
  {
    label: 'Concreto Graduado',
    value: 'Do travertino pesado na base à pedra-pomes leve na coroa',
  },
];

function findOrderMeta(activeOrder: ClassicalOrder): OrderMeta {
  return CLASSICAL_ORDERS.find((order) => order.id === activeOrder) ?? CLASSICAL_ORDERS[0];
}

function findRomaPlace(activePlaceId: RomaPlaceId): RomaGalleryPlace {
  return ROMA_GALLERY_PLACES.find((place) => place.id === activePlaceId) ?? ROMA_GALLERY_PLACES[0];
}

function RomaLandmarksGallery(): JSX.Element {
  const [activePlaceId, setActivePlaceId] = useState<RomaPlaceId>('pantheon');
  const currentPlace = findRomaPlace(activePlaceId);

  return (
    <div className="flex flex-col gap-6 border-t border-[var(--color-rule)] pt-10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="codex-eyebrow text-[var(--color-sienna)]">
          Caderno de Roma · Do Panteão às Ruelas de Trastevere
        </span>
        <span className="codex-eyebrow text-[var(--color-ink-muted)]">
          4 Estudos Visuais da Cidade
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {ROMA_GALLERY_PLACES.map((place) => {
          const isSelected = place.id === activePlaceId;
          return (
            <figure
              key={place.id}
              data-selected={String(isSelected)}
              className={`border bg-[var(--color-travertine)]/35 p-2.5 transition-colors duration-300 ${
                isSelected
                  ? 'border-[var(--color-sienna)] bg-[var(--color-travertine)]/55'
                  : 'border-[var(--color-rule)]'
              }`}
            >
              <div className="overflow-hidden">
                <img
                  src={place.imageSrc}
                  alt={place.imageAlt}
                  className="codex-photo aspect-[3/4] w-full object-cover"
                  loading="lazy"
                />
              </div>
              <figcaption className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-rule-soft)] pt-2 font-sans text-[11px] tracking-[0.12em] uppercase text-[var(--color-ink-muted)]">
                <span className={isSelected ? 'text-[var(--color-sienna)]' : undefined}>
                  {place.captionTitle}
                </span>
                <span>{place.captionDetail}</span>
              </figcaption>
            </figure>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 pt-2 lg:grid-cols-12 lg:items-center">
        <div className="flex flex-col gap-4 lg:col-span-5">
          <span className="codex-eyebrow text-[var(--color-ink-muted)]">
            Percursos de Roma · Pedra, Água e Escala Humana
          </span>
          <div role="group" aria-label="Lugares e arquitetura de Roma" className="flex flex-wrap gap-2.5">
            {ROMA_GALLERY_PLACES.map((place) => (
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
          data-testid="roma-place-note"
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
  );
}

function RomaPantheonStudy(): JSX.Element {
  const [showSphere, setShowSphere] = useState(false);

  return (
    <div className="grid grid-cols-1 gap-8 border-t border-[var(--color-rule)] pt-10 lg:grid-cols-12 lg:items-center">
      <div className="flex flex-col gap-5 lg:col-span-5">
        <span className="codex-eyebrow text-[var(--color-sienna)]">
          ESTUDO GEOMÉTRICO · ROTUNDA DO PANTEÃO
        </span>

        <h3 className="font-display text-[clamp(1.65rem,3vw,2.35rem)] leading-[1.06] font-semibold tracking-[-0.005em] text-[var(--color-ink-display)]">
          A Esfera Perfeita sob o Óculo Aberto
        </h3>

        <p className="font-sans text-sm leading-[1.68] text-[var(--color-ink-muted)]">
          Ainda hoje a maior cúpula de concreto não armado do mundo, o Panteão equilibra o peso
          lateral graduando seus agregados de baixo para cima e substituindo a chave da abóbada por
          um anel luminoso aberto diretamente para o céu de Roma.
        </p>

        <dl
          data-testid="roma-pantheon-ledger"
          className="divide-y divide-[var(--color-rule-soft)] border-t border-b border-[var(--color-rule)]"
        >
          {PANTHEON_LEDGER.map((row) => (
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

        <div>
          <button
            type="button"
            aria-pressed={showSphere}
            onClick={() => setShowSphere((current) => !current)}
            className="btn-chip"
          >
            Traçar Esfera Inscrita
          </button>
        </div>

        <div aria-live="polite">
          {showSphere && (
            <aside
              data-testid="pantheon-sphere-note"
              className="border border-[var(--color-sienna)]/40 bg-[var(--color-travertine)]/25 p-4"
            >
              <p className="codex-eyebrow text-[var(--color-sienna)]">
                Proporção 1:1 · Luz Solar Zenital
              </p>
              <p className="mt-2 font-sans text-sm leading-[1.6] text-[var(--color-ink)]">
                O círculo inscrito toca o pavimento de mármore e a borda interna do óculo sem sobras:
                altura total e diâmetro coincidem exatamente em 43,3 metros.
              </p>
            </aside>
          )}
        </div>
      </div>

      <div className="lg:col-span-7">
        <div className="border border-[var(--color-rule)] bg-[var(--color-travertine)]/25 p-4 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-rule-soft)] pb-2">
            <span className="codex-eyebrow text-[var(--color-ink-muted)]">
              Corte da Rotunda · Caixotões &amp; Óculo
            </span>
            <span className="codex-eyebrow text-[var(--color-sienna)]">
              {showSphere ? 'ESFERA 1:1 ATIVA' : 'CORTE ESTRUTURAL'}
            </span>
          </div>

          <PantheonSection showSphere={showSphere} />
        </div>
      </div>
    </div>
  );
}

/**
 * Tavola II (Roma): monumental architectural and atmospheric study pairing the
 * Colosseum, Pantheon, Fontana di Trevi, and Trastevere with interactive order,
 * landmark, and inscribed-sphere SVG studies.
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
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-12">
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
                <span>Prancha II.A · Anfiteatro Flaviano · 72–80 d.C.</span>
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

        <RomaLandmarksGallery />
        <RomaPantheonStudy />
      </div>
    </section>
  );
}
