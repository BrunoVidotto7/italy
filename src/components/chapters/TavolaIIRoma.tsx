import { type JSX, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { CHAPTERS, CHAPTER_IMAGES, type ResponsiveImage } from '../../content/chapters';
import { StudyGallery } from '../studies/StudyGallery';
import { StudyLedger, type StudyLedgerRow } from '../studies/StudyLedger';
import { type ClassicalOrder, ColosseumElevation } from '../svg/ColosseumElevation';
import { PantheonSection } from '../svg/PantheonSection';
import { prefersReducedMotion } from '../../lib/reducedMotion';
import { pickWishIndex, TREVI_WISHES } from '../../lib/treviWishes';

interface OrderMeta {
  readonly id: ClassicalOrder;
  readonly buttonLabel: string;
  readonly heading: string;
  readonly height: string;
  readonly proportion: string;
  readonly note: string;
}

type RomaPlaceId =
  'pantheon' | 'trevi' | 'trastevere' | 'maggiore' | 'laterano' | 'santaMariaTrastevere';

interface RomaGalleryPlace {
  readonly id: RomaPlaceId;
  readonly buttonLabel: string;
  readonly captionTitle: string;
  readonly captionDetail: string;
  readonly image: ResponsiveImage;
  readonly imageAlt: string;
  readonly coordinates: string;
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
    note: 'O térreo que segura tudo: oitenta arcos de travertino onde a família inteira cabe na foto — e ainda sobra arco.',
  },
  {
    id: 'jonico',
    buttonLabel: 'II. Jônico',
    heading: 'Ordem Jônica — Segundo Pavimento',
    height: '11,85 m',
    proportion: 'Razão 1 : 9',
    note: 'O andar das volutas enroladas: cada vão arqueado já guardou uma estátua — hoje guarda turistas apontando para cima.',
  },
  {
    id: 'corintio',
    buttonLabel: 'III. Coríntio',
    heading: 'Ordem Coríntia — Terceiro Pavimento',
    height: '11,55 m',
    proportion: 'Razão 1 : 10',
    note: 'O andar mais elegante, de capitéis com folhas esculpidas — o andar de cima que emoldura as fotos de família.',
  },
];

const ROMA_GALLERY_PLACES: readonly RomaGalleryPlace[] = [
  {
    id: 'pantheon',
    buttonLabel: 'I. Panteão',
    captionTitle: 'Prancha II.B · Panteão',
    captionDetail: 'Rotunda & Óculo Zenital',
    image: CHAPTER_IMAGES.romaPantheon,
    imageAlt:
      'Interior do Panteão em Roma com cúpula em caixotões e feixe de luz entrando pelo óculo zenital',
    coordinates: '41°53′55″N · 12°28′36″E',
    note: 'Panteão: uma esfera perfeita de 43,3 metros escondida dentro de uma igreja. Criança grande e criança pequena fazem a mesma pergunta: e quando chove, entra água pelo buraco no teto? Entra — e escorre pelo piso.',
  },
  {
    id: 'trevi',
    buttonLabel: 'II. Fontana di Trevi',
    captionTitle: 'Prancha II.C · Fontana di Trevi',
    captionDetail: 'Travertino Barroco & Água',
    image: CHAPTER_IMAGES.romaTrevi,
    imageAlt:
      'Fontana di Trevi em Roma ao amanhecer com água turquesa jorrando sobre o travertino barroco esculpido',
    coordinates: '41°54′03″N · 12°29′00″E',
    note: 'Fontana di Trevi: o aqueduto Aqua Virgo ainda alimenta a água que cai sobre o travertino — e a tradição manda jogar uma moeda para garantir a volta. A família já treinou o arremesso.',
  },
  {
    id: 'trastevere',
    buttonLabel: 'III. Trastevere',
    captionTitle: 'Prancha II.D · Trastevere',
    captionDetail: 'Sampietrini & Luz Ocre',
    image: CHAPTER_IMAGES.romaTrastevere,
    imageAlt:
      'Ruela silenciosa em Trastevere em Roma com fachadas ocre, venezianas escuras e pavimentação em pedra',
    coordinates: '41°53′21″N · 12°28′15″E',
    note: 'Trastevere: do outro lado do Tibre, o bairro das ruelas ocre, da hera nos muros e dos cafés lentos — onde a família vai querer morar por uma tarde.',
  },
  {
    id: 'maggiore',
    buttonLabel: 'IV. Santa Maria Maggiore',
    captionTitle: 'Prancha II.E · Santa Maria Maggiore',
    captionDetail: 'Mosaicos Dourados',
    image: CHAPTER_IMAGES.romaMaggiore,
    imageAlt: 'Fachada e campanário da Basílica de Santa Maria Maggiore em Roma ao entardecer',
    coordinates: '41°53′51″N · 12°29′55″E',
    note: 'Santa Maria Maggiore: uma das quatro basílicas maiores, com mosaicos dourados do século V brilhando sobre o altar. Dizem que a planta da igreja foi traçada sobre neve caída em pleno verão romano.',
  },
  {
    id: 'laterano',
    buttonLabel: 'V. São João de Latrão',
    captionTitle: 'Prancha II.F · São João de Latrão',
    captionDetail: 'A Mãe das Igrejas',
    image: CHAPTER_IMAGES.romaLaterano,
    imageAlt: 'Fachada branca da Basílica de São João de Latrão com estátuas no topo',
    coordinates: '41°53′10″N · 12°30′20″E',
    note: 'São João de Latrão: é a catedral de Roma — mais antiga que São Pedro e oficialmente a "mãe de todas as igrejas". As estátuas gigantes no telhado parecem acenar para quem chega.',
  },
  {
    id: 'santaMariaTrastevere',
    buttonLabel: 'VI. Santa Maria in Trastevere',
    captionTitle: 'Prancha II.G · Sta. Maria in Trastevere',
    captionDetail: 'Mosaico da Fachada',
    image: CHAPTER_IMAGES.romaSantaMariaTrastevere,
    imageAlt: 'Fachada da igreja de Santa Maria in Trastevere com mosaicos dourados ao entardecer',
    coordinates: '41°53′22″N · 12°28′13″E',
    note: 'Santa Maria in Trastevere: a igreja do bairro, com mosaicos dourados na fachada que acendem no fim da tarde — o ponto de encontro perfeito antes do jantar na praça.',
  },
];

const PANTHEON_LEDGER: readonly StudyLedgerRow[] = [
  { label: 'Diâmetro & Altura', value: '43,3 m — a esfera escondida dentro da igreja' },
  { label: 'Óculo', value: 'O único "buraco no teto" que os romanos adoram' },
  { label: 'Curiosidade', value: 'Chove dentro? Entra — e escorre pelo piso inclinado' },
];

const TILTS = ['-2deg', '1.4deg', '-1deg', '2deg', '-1.6deg', '1.1deg'] as const;

function findOrderMeta(activeOrder: ClassicalOrder): OrderMeta {
  return CLASSICAL_ORDERS.find((order) => order.id === activeOrder) ?? CLASSICAL_ORDERS[0];
}

function findRomaPlace(activePlaceId: RomaPlaceId): RomaGalleryPlace {
  return ROMA_GALLERY_PLACES.find((place) => place.id === activePlaceId) ?? ROMA_GALLERY_PLACES[0];
}

function TreviWish(): JSX.Element {
  const [wishIndex, setWishIndex] = useState<number | null>(null);
  const [tossing, setTossing] = useState(false);
  const coinRef = useRef<HTMLSpanElement>(null);
  const tweenRef = useRef<ReturnType<typeof gsap.to> | null>(null);

  useEffect(
    () => () => {
      tweenRef.current?.kill();
    },
    [],
  );

  const toss = () => {
    if (tossing) {
      return;
    }
    const reveal = () => setWishIndex((prev) => pickWishIndex(prev, Math.random));
    if (prefersReducedMotion()) {
      reveal();
      return;
    }
    setTossing(true);
    const coin = coinRef.current;
    if (coin) {
      gsap.set(coin, { x: 0, y: 0, opacity: 1, rotation: 0 });
      tweenRef.current = gsap.to(coin, {
        keyframes: [
          { x: -60, y: -120, rotation: 240, duration: 0.45, ease: 'power1.out' },
          { x: -140, y: -30, rotation: 540, opacity: 0, duration: 0.45, ease: 'power1.in' },
        ],
        onComplete: () => {
          reveal();
          setTossing(false);
        },
      });
    } else {
      reveal();
      setTossing(false);
    }
  };

  return (
    <div className="mt-4 flex flex-col gap-3 border-t border-[var(--color-rule-soft)] pt-3">
      <p className="font-serif-italic text-sm text-[var(--color-ink-muted)]">
        Moeda com a mão direita, por cima do ombro esquerdo.
      </p>
      <div className="flex items-center gap-3">
        <button type="button" onClick={toss} disabled={tossing} className="btn-chip">
          Jogue a moeda
        </button>
        <span ref={coinRef} aria-hidden="true" className="inline-flex opacity-0">
          <svg width="18" height="18" viewBox="0 0 18 18" role="presentation">
            <circle cx="9" cy="9" r="8" fill="#d8a23f" stroke="#8a6420" strokeWidth="1.5" />
            <circle cx="9" cy="9" r="4.5" fill="none" stroke="#8a6420" strokeWidth="1" />
          </svg>
        </span>
      </div>
      <p className="font-sans text-sm text-[var(--color-sienna)]">
        {wishIndex !== null ? `Desejo: ${TREVI_WISHES[wishIndex]}` : ''}
      </p>
    </div>
  );
}

function RomaLandmarksGallery(): JSX.Element {
  const [activePlaceId, setActivePlaceId] = useState<RomaPlaceId>('pantheon');
  const currentPlace = findRomaPlace(activePlaceId);

  return (
    <div className="flex flex-col gap-6 border-t border-[var(--color-rule)] pt-10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="codex-eyebrow text-[var(--color-sienna)]">
          Álbum de Roma · Igrejas, Fontes e Becos
        </span>
        <span className="codex-eyebrow text-[var(--color-ink-muted)]">
          6 Postais para o Álbum da Família
        </span>
      </div>

      <StudyGallery places={ROMA_GALLERY_PLACES} activePlaceId={activePlaceId} tilts={TILTS} />

      <div className="grid grid-cols-1 gap-6 pt-2 lg:grid-cols-12 lg:items-center">
        <div className="flex flex-col gap-4 lg:col-span-5">
          <span className="codex-eyebrow text-[var(--color-ink-muted)]">
            Percursos de Roma · Pedra, Água e Escala Humana
          </span>
          <div
            role="group"
            aria-label="Lugares e arquitetura de Roma"
            className="flex flex-wrap gap-2.5"
          >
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
          {currentPlace.id === 'trevi' && <TreviWish />}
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
          O PANTEÃO · A ESFERA ESCONDIDA
        </span>

        <h3 className="font-display text-[clamp(1.65rem,3vw,2.35rem)] leading-[1.06] font-semibold tracking-[-0.005em] text-[var(--color-ink-display)]">
          A esfera perfeita sob o buraco no teto
        </h3>

        <p className="font-sans text-sm leading-[1.68] text-[var(--color-ink-muted)]">
          A igreja mais antiga que ainda deixa todo mundo de queixo caído: a cúpula esconde uma
          esfera inteira lá dentro, e o buraco no topo deixa o sol desenhar as horas no mármore.
        </p>

        <StudyLedger
          data-testid="roma-pantheon-ledger"
          className="divide-y divide-[var(--color-rule-soft)] border-t border-b border-[var(--color-rule)]"
          rows={PANTHEON_LEDGER}
        />

        <div>
          <button
            type="button"
            aria-pressed={showSphere}
            onClick={() => setShowSphere((current) => !current)}
            className="btn-chip"
          >
            Revelar a esfera escondida
          </button>
        </div>

        <div aria-live="polite">
          {showSphere && (
            <aside
              data-testid="pantheon-sphere-note"
              className="border border-[var(--color-sienna)]/40 bg-[var(--color-travertine)]/25 p-4"
            >
              <p className="codex-eyebrow text-[var(--color-sienna)]">A esfera de 43,3 metros</p>
              <p className="mt-2 font-sans text-sm leading-[1.6] text-[var(--color-ink)]">
                A esfera inscrita toca o chão e a borda do óculo ao mesmo tempo — altura e diâmetro
                são os mesmos 43,3 metros. Roma resolveu isso há quase dois mil anos.
              </p>
            </aside>
          )}
        </div>
      </div>

      <div className="lg:col-span-7">
        <div className="border border-[var(--color-rule)] bg-[var(--color-travertine)]/25 p-4 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-rule-soft)] pb-2">
            <span className="codex-eyebrow text-[var(--color-ink-muted)]">
              O corte da cúpula, para ver por dentro
            </span>
            <span className="codex-eyebrow text-[var(--color-sienna)]">
              {showSphere ? 'ESFERA REVELADA' : 'CORTE DA CÚPULA'}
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
                  src={CHAPTER_IMAGES.romaColosseum.src}
                  srcSet={CHAPTER_IMAGES.romaColosseum.srcSet}
                  sizes={CHAPTER_IMAGES.romaColosseum.sizes}
                  alt="Fachada arqueada do Coliseu em Roma sob luz quente de pergaminho"
                  className="codex-photo aspect-[16/10] w-full object-cover"
                  loading="lazy"
                />
              </div>
              <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-rule-soft)] pt-2 font-sans text-[11px] tracking-[0.12em] uppercase text-[var(--color-ink-muted)]">
                <span>Postal II.A · O Coliseu · 72–80 d.C.</span>
                <span>A arena dos gladiadores — parada nº 1 da família</span>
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
                Os Três Andares do Coliseu
              </span>
              <span className="codex-eyebrow text-[var(--color-sienna)]">
                Subir até o terceiro andar, se as pernas deixarem
              </span>
            </div>
            <ColosseumElevation activeOrder={activeOrder} />
          </div>

          <div className="flex flex-col gap-5 lg:col-span-5">
            <div>
              <span className="codex-eyebrow text-[var(--color-ink-muted)]">Escolha um Andar</span>
              <h3 className="font-display mt-2 text-2xl font-semibold tracking-[-0.005em] text-[var(--color-ink-display)]">
                Três andares, três estilos de coluna
              </h3>
            </div>

            <div
              role="group"
              aria-label="Ordens clássicas do Coliseu"
              className="flex flex-wrap gap-2.5"
            >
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
