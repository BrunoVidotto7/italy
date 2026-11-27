import { type JSX, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CHAPTERS, CHAPTER_IMAGES, type ResponsiveImage } from '../../content/chapters';
import { StudyGallery } from '../studies/StudyGallery';
import { StudyLedger, type StudyLedgerRow } from '../studies/StudyLedger';
import { RialtoBridgeElevation } from '../svg/RialtoBridgeElevation';
import { VeniceFoundation } from '../svg/VeniceFoundation';
import { prefersReducedMotion } from '../../lib/reducedMotion';

type VeneziaPlaceId = 'san-marco' | 'rialto' | 'calli' | 'mosaici';

interface VeneziaGalleryPlace {
  readonly id: VeneziaPlaceId;
  readonly buttonLabel: string;
  readonly captionTitle: string;
  readonly captionDetail: string;
  readonly image: ResponsiveImage;
  readonly imageAlt: string;
  readonly coordinates: string;
  readonly note: string;
}

const CHAPTER_IV = CHAPTERS[3];

const VENEZIA_GALLERY_PLACES: readonly VeneziaGalleryPlace[] = [
  {
    id: 'san-marco',
    buttonLabel: 'I. San Marco',
    captionTitle: 'Postal IV.A · San Marco & Palazzo Ducale',
    captionDetail: 'Gótico Veneziano · Mármore & Ístria',
    image: CHAPTER_IMAGES.veneziaSanMarco,
    imageAlt:
      'Fachada do Palazzo Ducale em San Marco com arcadas rendilhadas em pedra da Ístria e mármore rosado',
    coordinates: '45°26′02″N · 12°20′25″E',
    note: 'San Marco & Palazzo Ducale: o palácio que parece flutuar sobre a praça — duas varandas rendilhadas segurando o mármore rosado. A família vai querer a foto na praça com os pombos.',
  },
  {
    id: 'mosaici',
    buttonLabel: 'II. Mosaicos de Ouro',
    captionTitle: 'Postal IV.B · Mosaicos de San Marco',
    captionDetail: '8.000 m² de Ouro',
    image: CHAPTER_IMAGES.veneziaMosaici,
    imageAlt: 'Interior dourado da Basílica de San Marco coberto de mosaicos bizantinos',
    coordinates: '45°26′04″N · 12°20′23″E',
    note: 'Mosaicos de San Marco: oito mil metros quadrados de dourado — quando a luz entra, o teto inteiro acende como uma caixa de jóias. A igreja que mais parece um tesouro por dentro.',
  },
  {
    id: 'rialto',
    buttonLabel: 'III. Ponte di Rialto',
    captionTitle: 'Postal IV.C · Ponte di Rialto',
    captionDetail: 'Arco Único · 28,8 m',
    image: CHAPTER_IMAGES.veneziaRialto,
    imageAlt:
      'Arco único em pedra branca da Ponte di Rialto iluminado ao crepúsculo sobre as águas da laguna veneziana',
    coordinates: '45°26′17″N · 12°20′09″E',
    note: 'Ponte di Rialto: um único arco de quase 29 metros que todo mundo jurava que ia cair — desde 1591 só caíram os que apressam o passo para a foto.',
  },
  {
    id: 'calli',
    buttonLabel: 'IV. Calli & Canais',
    captionTitle: 'Postal IV.D · Calli & Canais',
    captionDetail: 'Dorsoduro · Reflexos Calmos',
    image: CHAPTER_IMAGES.veneziaCalli,
    imageAlt:
      'Canal silencioso em Dorsoduro em Veneza com pequena ponte de pedra branca e fachadas antigas ao entardecer',
    coordinates: '45°25′49″N · 12°19′42″E',
    note: 'Calli & Canais: o labirinto gostoso de se perder — pontes sem corrimão, roupa estendida, gato na janela e sempre um beco novo esperando na esquina.',
  },
];

const TILTS = ['-1.8deg', '1.3deg', '-1.1deg', '2deg'] as const;

const RIALTO_LEDGER: readonly StudyLedgerRow[] = [
  { label: 'Um arco só', value: 'Quase 29 metros cruzando o canal sem apoio no meio' },
  { label: 'Segura por', value: '12.000 estacas fincadas na lama — está firme desde 1591' },
  { label: 'Recorde', value: 'A ponte mais velha — e mais fotografada — do Grande Canal' },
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

      <StudyGallery places={VENEZIA_GALLERY_PLACES} activePlaceId={activePlaceId} tilts={TILTS} />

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

        <StudyLedger
          data-testid="venezia-rialto-ledger"
          className="divide-y divide-[var(--color-rule-soft)] border-t border-b border-[var(--color-rule)]"
          rows={RIALTO_LEDGER}
        />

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

/** Small gondola crossing the section, scrubbed by scroll. Static under reduced motion. */
function GondolaDrift(): JSX.Element {
  const rootRef = useRef<HTMLDivElement>(null);
  const boatRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    const ctx = gsap.context(() => {
      if (reduced || typeof window.matchMedia !== 'function') {
        return;
      }
      gsap.registerPlugin(ScrollTrigger);
      gsap.fromTo(
        boatRef.current,
        { x: 0 },
        {
          x: () => (rootRef.current?.clientWidth ?? 0) - (boatRef.current?.clientWidth ?? 0),
          ease: 'none',
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} aria-hidden="true" className="w-full">
      <svg
        ref={boatRef}
        data-testid="gondola"
        viewBox="0 0 220 40"
        className="h-8 w-56 text-[var(--color-ink)]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <path d="M10 26 C 40 34, 180 34, 210 20" />
        <path d="M210 20 C 214 14, 216 8, 214 4" />
        <path d="M10 26 C 6 22, 5 18, 7 14" />
        <path d="M60 22 h96" />
        <path d="M150 10 l6 14" />
        <path d="M156 10 l26 -8" />
      </svg>
    </div>
  );
}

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
                  src={CHAPTER_IMAGES.veneziaCanal.src}
                  srcSet={CHAPTER_IMAGES.veneziaCanal.srcSet}
                  sizes={CHAPTER_IMAGES.veneziaCanal.sizes}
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
        <GondolaDrift />
        <VeneziaRialtoStudy />
      </div>
    </section>
  );
}
