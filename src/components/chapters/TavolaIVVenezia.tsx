import { type JSX, useState } from 'react';
import { CHAPTERS, CHAPTER_IMAGES } from '../../content/chapters';
import { RialtoBridgeElevation } from '../svg/RialtoBridgeElevation';
import { VeniceFoundation } from '../svg/VeniceFoundation';

type VeneziaPlaceId = 'san-marco' | 'rialto' | 'calli';

interface VeneziaGalleryPlace {
  readonly id: VeneziaPlaceId;
  readonly buttonLabel: string;
  readonly captionTitle: string;
  readonly captionDetail: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly coordinates: string;
  readonly note: string;
}

interface RialtoLedgerRow {
  readonly label: string;
  readonly value: string;
}

const CHAPTER_IV = CHAPTERS[3];

const VENEZIA_GALLERY_PLACES: readonly VeneziaGalleryPlace[] = [
  {
    id: 'san-marco',
    buttonLabel: 'I. San Marco',
    captionTitle: 'Prancha IV.B · San Marco & Palazzo Ducale',
    captionDetail: 'Gótico Veneziano · Mármore & Ístria',
    imageSrc: CHAPTER_IMAGES.veneziaSanMarco,
    imageAlt: 'Fachada do Palazzo Ducale em San Marco com arcadas rendilhadas em pedra da Ístria e mármore rosado',
    coordinates: '45°26′02″N · 12°20′25″E',
    note: 'San Marco & Palazzo Ducale: desafiando a gravidade clássica, duas loggias abertas e esguias em pedra da Ístria sustentam o grande volume cego de mármore rosado de Verona, como se o edifício flutuasse diante da laguna.',
  },
  {
    id: 'rialto',
    buttonLabel: 'II. Ponte di Rialto',
    captionTitle: 'Prancha IV.C · Ponte di Rialto',
    captionDetail: 'Arco Único · 28,8 m',
    imageSrc: CHAPTER_IMAGES.veneziaRialto,
    imageAlt: 'Arco único em pedra branca da Ponte di Rialto iluminado ao crepúsculo sobre as águas da laguna veneziana',
    coordinates: '45°26′17″N · 12°20′09″E',
    note: 'Ponte di Rialto: projetada por Antonio da Ponte em 1591 onde todos temiam o colapso, cruza o ponto mais estreito do Grande Canal num único arco abatido de 28,8 metros para permitir a passagem livre das embarcações.',
  },
  {
    id: 'calli',
    buttonLabel: 'III. Calli & Canais',
    captionTitle: 'Prancha IV.D · Calli & Canais',
    captionDetail: 'Dorsoduro · Reflexos Calmos',
    imageSrc: CHAPTER_IMAGES.veneziaCalli,
    imageAlt: 'Canal silencioso em Dorsoduro em Veneza com pequena ponte de pedra branca e fachadas antigas ao entardecer',
    coordinates: '45°25′49″N · 12°19′42″E',
    note: 'Calli & Canais: quando o mapa se fecha em Dorsoduro, restam apenas pequenas pontes sem balaustrada sobre rios silenciosos, tijolo exposto tocando a maré e o eco abafado dos passos sobre a pedra gasta.',
  },
];

const RIALTO_LEDGER: readonly RialtoLedgerRow[] = [
  { label: 'Vão do Arco Único', value: '28,8 m de vão livre · 7,5 m de flecha sobre a água' },
  { label: 'Fundações de Margem', value: '12.000 estacas inclinadas de olmo (6.000 por margem)' },
  { label: 'Obra & Projeto', value: 'Antonio da Ponte · 1588–1591 em pedra da Ístria' },
];

function findVeneziaPlace(activePlaceId: VeneziaPlaceId): VeneziaGalleryPlace {
  return (
    VENEZIA_GALLERY_PLACES.find((place) => place.id === activePlaceId) ?? VENEZIA_GALLERY_PLACES[0]
  );
}

function VeneziaLandmarksGallery(): JSX.Element {
  const [activePlaceId, setActivePlaceId] = useState<VeneziaPlaceId>('san-marco');
  const currentPlace = findVeneziaPlace(activePlaceId);

  return (
    <div className="flex flex-col gap-6 border-t border-[var(--color-rule)] pt-10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="codex-eyebrow text-[var(--color-sienna)]">
          Caderno de Veneza · De San Marco às Calli Silenciosas
        </span>
        <span className="codex-eyebrow text-[var(--color-ink-muted)]">
          4 Estudos Visuais da Cidade
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {VENEZIA_GALLERY_PLACES.map((place) => {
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
            Cartografia da Laguna · Gótico, Pontes e Ruelas
          </span>
          <div
            role="group"
            aria-label="Lugares e arquitetura de Veneza"
            className="flex flex-wrap gap-2.5"
          >
            {VENEZIA_GALLERY_PLACES.map((place) => (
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
          data-testid="venezia-place-note"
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

function VeneziaRialtoStudy(): JSX.Element {
  const [showThrust, setShowThrust] = useState(false);

  return (
    <div className="grid grid-cols-1 gap-8 border-t border-[var(--color-rule)] pt-10 lg:grid-cols-12 lg:items-center">
      <div className="flex flex-col gap-5 lg:col-span-5">
        <span className="codex-eyebrow text-[var(--color-sienna)]">
          ESTUDO DE ENGENHARIA · ARCO DE RIALTO
        </span>

        <h3 className="font-display text-[clamp(1.65rem,3vw,2.35rem)] leading-[1.06] font-semibold tracking-[-0.005em] text-[var(--color-ink-display)]">
          Um Único Arco Sobre Doze Mil Estacas
        </h3>

        <p className="font-sans text-sm leading-[1.68] text-[var(--color-ink-muted)]">
          Para vencer quase trinta metros com perfil baixo sem afundar na argila mole da laguna, os
          carpinteiros cravaram estacas inclinadas perpendicularmente à linha de pressão do arco,
          recebendo o empuxo horizontal direto das duas rampas de pedra.
        </p>

        <dl
          data-testid="venezia-rialto-ledger"
          className="divide-y divide-[var(--color-rule-soft)] border-t border-b border-[var(--color-rule)]"
        >
          {RIALTO_LEDGER.map((row) => (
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
            aria-pressed={showThrust}
            onClick={() => setShowThrust((current) => !current)}
            className="btn-chip"
          >
            Linha de Empuxo · Estacas
          </button>
        </div>

        <div aria-live="polite">
          {showThrust && (
            <aside
              data-testid="rialto-thrust-note"
              className="border border-[var(--color-sienna)]/40 bg-[var(--color-travertine)]/25 p-4"
            >
              <p className="codex-eyebrow text-[var(--color-sienna)]">
                Estereotomia &amp; Fundações Inclinadas
              </p>
              <p className="mt-2 font-sans text-sm leading-[1.6] text-[var(--color-ink)]">
                A curva de compressão percorre o anel de pedra da Ístria e continua sem desvio pelas
                6.000 estacas inclinadas em cada margem, neutralizando a abertura do arco.
              </p>
            </aside>
          )}
        </div>
      </div>

      <div className="lg:col-span-7">
        <div className="border border-[var(--color-rule)] bg-[var(--color-travertine)]/25 p-4 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-rule-soft)] pb-2">
            <span className="codex-eyebrow text-[var(--color-ink-muted)]">
              Elevação Estrutural · Pórticos e Arco Abatido
            </span>
            <span className="codex-eyebrow text-[var(--color-sienna)]">
              {showThrust ? 'EMPUXO ATIVO' : 'ELEVAÇÃO PURA'}
            </span>
          </div>

          <RialtoBridgeElevation showThrust={showThrust} />
        </div>
      </div>
    </div>
  );
}

/**
 * Tavola IV (Veneza): expanded hydraulic, architectural, and atmospheric study
 * pairing the Grand Canal split waterline diagram with San Marco, Rialto Bridge,
 * quiet Dorsoduro canals, and an interactive Rialto thrust-line SVG study.
 */
export function TavolaIVVenezia(): JSX.Element {
  const [submerged, setSubmerged] = useState(false);

  return (
    <section
      id={CHAPTER_IV.slug}
      aria-labelledby="tavola-iv-heading"
      className="relative w-full border-t border-[var(--color-rule)] bg-[var(--color-parchment)] px-5 py-16 text-[var(--color-ink)] sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-12">
        {/* Ruled folio header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-4">
          <span className="codex-eyebrow text-[var(--color-sienna)]">
            TAVOLA {CHAPTER_IV.roman} · VENEZIA
          </span>
          <span className="codex-eyebrow text-[var(--color-ink-muted)]">
            {CHAPTER_IV.coordinates}
          </span>
        </header>

        {/* Editorial Title + Split Waterline Horizon */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="flex flex-col gap-5 lg:col-span-4">
            <p className="codex-eyebrow text-[var(--color-ink-muted)]">
              PRANCHA HIDRÁULICA {CHAPTER_IV.roman}
            </p>
            <h2
              id="tavola-iv-heading"
              className="font-display text-[clamp(2.25rem,4.5vw,3.9rem)] leading-[1.02] tracking-[-0.01em] uppercase text-[var(--color-ink-display)]"
            >
              {CHAPTER_IV.italianTitle}
            </h2>
            <p className="font-serif-italic text-[clamp(1.2rem,2vw,1.6rem)] leading-[1.25] text-[var(--color-ink)]/90">
              {CHAPTER_IV.portugueseTitle} — {CHAPTER_IV.subtitle}
            </p>
            <hr className="codex-rule" />
            <div className="flex flex-col gap-3 font-sans text-sm leading-[1.65] text-[var(--color-ink-muted)]">
              {CHAPTER_IV.prose.map((paragraph) => (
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
                <span>Prancha IV.A · Superfície · Grande Canal</span>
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

        <VeneziaLandmarksGallery />
        <VeneziaRialtoStudy />
      </div>
    </section>
  );
}
