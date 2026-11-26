import { type JSX, useState } from 'react';
import { CHAPTERS, CHAPTER_IMAGES } from '../../content/chapters';
import { SiciliaCoastProfile, type SiciliaPlaceId } from '../svg/SiciliaCoastProfile';

interface SiciliaPlace {
  readonly id: SiciliaPlaceId;
  readonly buttonLabel: string;
  readonly captionTitle: string;
  readonly captionDetail: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly coordinates: string;
  readonly note: string;
}

const CHAPTER_VII = CHAPTERS[6];

const SICILIA_PLACES: readonly SiciliaPlace[] = [
  {
    id: 'cefalu',
    buttonLabel: 'I. Cefalù',
    captionTitle: 'Prancha VII.A · Cefalù',
    captionDetail: 'Casario Medieval & La Rocca',
    imageSrc: CHAPTER_IMAGES.siciliaCefalu,
    imageAlt: 'Cefalù na Sicília com casas medievais sobre a praia de água turquesa e catedral normanda',
    coordinates: '38°02′22″N · 14°01′19″E',
    note: 'Cefalù: fachadas de pedra dourada assentadas diretamente sobre a muralha e a areia, com as torres normandas recortadas diante do paredão calcário de La Rocca.',
  },
  {
    id: 'zingaro',
    buttonLabel: 'II. Riserva dello Zingaro',
    captionTitle: 'Prancha VII.B · Riserva dello Zingaro',
    captionDetail: 'Enseada de Calcário',
    imageSrc: CHAPTER_IMAGES.siciliaZingaro,
    imageAlt: 'Enseada de água cristalina esmeralda cercada por falésias na Riserva dello Zingaro, Sicília',
    coordinates: '38°06′42″N · 12°47′28″E',
    note: 'Riserva dello Zingaro: sete quilômetros de trilhas costeiras intactas entre falésias brancas e pequenas praias de seixos banhadas por água esmeralda.',
  },
  {
    id: 'scala',
    buttonLabel: 'III. Scala dei Turchi',
    captionTitle: 'Prancha VII.C · Scala dei Turchi',
    captionDetail: 'Marga Branca & Tirreno',
    imageSrc: CHAPTER_IMAGES.siciliaScala,
    imageAlt: 'Degraus naturais de calcário branco da Scala dei Turchi descendo até o mar azul da Sicília',
    coordinates: '37°17′23″N · 13°28′22″E',
    note: 'Scala dei Turchi: uma arquibancada geológica de marga calcária esculpida pelo vento e pelo mar em degraus brancos que refletem o sol da tarde.',
  },
];

function findSiciliaPlace(activeId: SiciliaPlaceId): SiciliaPlace {
  return SICILIA_PLACES.find((place) => place.id === activeId) ?? SICILIA_PLACES[0];
}

/**
 * Tavola VII (Sicília): sun-drenched coastal & architectural preface before Palermo,
 * showcasing Cefalù and two iconic Sicilian beaches with an interactive coastal study selector.
 */
export function TavolaVIISicilia(): JSX.Element {
  const [activeId, setActiveId] = useState<SiciliaPlaceId>('cefalu');
  const currentPlace = findSiciliaPlace(activeId);

  return (
    <section
      id={CHAPTER_VII.slug}
      aria-labelledby="tavola-vii-heading"
      className="relative w-full border-t border-[var(--color-rule)] bg-[var(--color-parchment)] px-5 py-16 text-[var(--color-ink)] sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-12">
        {/* Ruled folio header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-4">
          <span className="codex-eyebrow text-[var(--color-sienna)]">
            TAVOLA {CHAPTER_VII.roman} · SICILIA
          </span>
          <span className="codex-eyebrow text-[var(--color-ink-muted)]">
            {CHAPTER_VII.coordinates}
          </span>
        </header>

        {/* Editorial heading + prose */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="flex flex-col gap-4 lg:col-span-7">
            <p className="codex-eyebrow text-[var(--color-ink-muted)]">
              PRANCHA INSULAR {CHAPTER_VII.roman}
            </p>
            <h2
              id="tavola-vii-heading"
              className="font-display text-[clamp(2.25rem,5vw,4.15rem)] leading-[1] tracking-[-0.01em] uppercase text-[var(--color-ink-display)]"
            >
              {CHAPTER_VII.italianTitle}
            </h2>
            <p className="font-serif-italic text-[clamp(1.25rem,2vw,1.65rem)] leading-[1.25] text-[var(--color-ink)]/90">
              {CHAPTER_VII.portugueseTitle} — {CHAPTER_VII.subtitle}
            </p>
          </div>

          <div className="flex flex-col gap-3 font-sans text-sm leading-[1.65] text-[var(--color-ink-muted)] lg:col-span-5">
            {CHAPTER_VII.prose.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>

        {/* 3-plate coastal gallery: Cefalù + Sicilian beaches */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {SICILIA_PLACES.map((place) => {
            const isSelected = place.id === activeId;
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

        {/* Interactive coastal drafting profile + selector & note */}
        <div className="grid grid-cols-1 gap-8 border-t border-[var(--color-rule)] pt-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="border border-[var(--color-rule)] bg-[var(--color-travertine)]/25 p-4 sm:p-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-rule-soft)] pb-2">
                <span className="codex-eyebrow text-[var(--color-ink-muted)]">
                  Perfil Costeiro &amp; Geológico · Sicilia
                </span>
                <span className="codex-eyebrow text-[var(--color-sienna)]">
                  {currentPlace.buttonLabel.toUpperCase()}
                </span>
              </div>

              <SiciliaCoastProfile activePlace={activeId} />
            </div>
          </div>

          <div className="flex flex-col gap-5 lg:col-span-5">
            <span className="codex-eyebrow text-[var(--color-ink-muted)]">
              Cartografia Costeira · Praias &amp; Calcário
            </span>
            <div
              role="group"
              aria-label="Lugares e praias da Sicília"
              className="flex flex-wrap gap-2.5"
            >
              {SICILIA_PLACES.map((place) => (
                <button
                  key={place.id}
                  type="button"
                  aria-pressed={activeId === place.id}
                  onClick={() => setActiveId(place.id)}
                  className="btn-chip"
                >
                  {place.buttonLabel}
                </button>
              ))}
            </div>

            <article
              data-testid="sicilia-place-note"
              aria-live="polite"
              className="border border-[var(--color-rule)] bg-[var(--color-travertine)]/35 p-5"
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

        <SiciliaLemonStudy />
      </div>
    </section>
  );
}

interface SiciliaLemonLedgerRow {
  readonly label: string;
  readonly value: string;
}

const SICILIA_LEMON_NOTES: readonly SiciliaLemonLedgerRow[] = [
  { label: 'Variedade', value: 'Femminello Siracusano & Zagara Bianca' },
  { label: 'Paisagem', value: "Pomares da Conca d'Oro entre muros de calcário e mar" },
  {
    label: 'Nota Sensorial',
    value: 'Casca aromática, flor cítrica e frescor de verão mediterrâneo',
  },
];

function SiciliaLemonStudy(): JSX.Element {
  return (
    <div className="grid grid-cols-1 gap-8 border-t border-[var(--color-rule)] pt-10 lg:grid-cols-12 lg:items-center">
      <div className="lg:col-span-5">
        <figure className="border border-[var(--color-rule)] bg-[var(--color-travertine)]/35 p-2.5">
          <div className="overflow-hidden">
            <img
              src={CHAPTER_IMAGES.siciliaLimone}
              alt="Limões sicilianos maduros no galho com folhas verdes sob luz dourada contra muro de calcário na Sicília"
              className="codex-photo aspect-[3/4] w-full object-cover"
              loading="lazy"
            />
          </div>
          <figcaption className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-rule-soft)] pt-2 font-sans text-[11px] tracking-[0.12em] uppercase text-[var(--color-ink-muted)]">
            <span>Prancha VII.D · Limone di Sicilia</span>
            <span>Conca d&apos;Oro · Agrumi do Sul</span>
          </figcaption>
        </figure>
      </div>

      <div className="flex flex-col gap-5 lg:col-span-7">
        <span className="codex-eyebrow text-[var(--color-sienna)]">
          ESTUDO BOTÂNICO · CONCA D&apos;ORO
        </span>

        <h3 className="font-display text-[clamp(1.65rem,3vw,2.35rem)] leading-[1.06] font-semibold tracking-[-0.005em] text-[var(--color-ink-display)]">
          Limone di Sicilia — A Luz em Forma de Fruto
        </h3>

        <div className="flex flex-col gap-3 font-sans text-sm leading-[1.68] text-[var(--color-ink-muted)]">
          <p>
            Antes mesmo de chegar às muralhas de Palermo, o ar da ilha anuncia a Conca d&apos;Oro:
            a planície histórica de pomares de limoeiros que abraça a costa entre o calcário quente
            e a brisa do Tirreno.
          </p>
          <p>
            O limão siciliano carrega a própria paleta do sul — amarelo solar contra folhas
            verde-escuras, aroma intenso de casca fresca e a lembrança silenciosa de tardes longas
            sob pérgulas de pedra.
          </p>
        </div>

        <dl
          data-testid="sicilia-lemon-ledger"
          className="border-t border-b border-[var(--color-rule)] divide-y divide-[var(--color-rule-soft)]"
        >
          {SICILIA_LEMON_NOTES.map((row) => (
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
