import { type JSX, useState } from 'react';
import { CHAPTERS, CHAPTER_IMAGES } from '../../content/chapters';
import { BrunelleschiDome, type DomeView } from '../svg/BrunelleschiDome';

interface LedgerRow {
  readonly label: string;
  readonly value: string;
}

const CHAPTER_III = CHAPTERS[2];

const LEDGER_ROWS: readonly LedgerRow[] = [
  { label: 'Vão Interno', value: '45,5 m (octógono irregular)' },
  { label: 'Altura Total', value: '114,5 m até a esfera da lanterna' },
  { label: 'Sistema Construtivo', value: 'Casca dupla autoportante sem cimbramento' },
  { label: 'Aparelho de Alvenaria', value: 'Tijolos em spina pesce (espinha de peixe)' },
  { label: 'Geometria', value: 'Arco de quinto acuto com 24 nervuras internas' },
];

/**
 * Tavola III (Florença): Amrit Palace-inspired 45:55 editorial split pairing
 * a ruled architectural ledger and toggleable Brunelleschi dome section with
 * warm-graded photography of Santa Maria del Fiore.
 */
export function TavolaIIIFirenze(): JSX.Element {
  const [view, setView] = useState<DomeView>('fachada');
  const isCut = view === 'corte';

  return (
    <section
      id={CHAPTER_III.slug}
      aria-labelledby="tavola-iii-heading"
      className="relative w-full border-t border-[var(--color-rule)] bg-[var(--color-parchment)] px-5 py-16 text-[var(--color-ink)] sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-10">
        {/* Ruled folio header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-4">
          <span className="codex-eyebrow text-[var(--color-sienna)]">
            TAVOLA {CHAPTER_III.roman} · FIRENZE
          </span>
          <span className="codex-eyebrow text-[var(--color-ink-muted)]">
            {CHAPTER_III.coordinates}
          </span>
        </header>

        {/* Amrit Palace 45:55 editorial split */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[45fr_55fr] lg:items-start">
          {/* 45% Editorial & Ruled Architectural Ledger */}
          <div className="flex flex-col gap-6">
            <div>
              <p className="codex-eyebrow text-[var(--color-ink-muted)]">
                PRANCHA DE ENGENHARIA {CHAPTER_III.roman}
              </p>
              <h2
                id="tavola-iii-heading"
                className="font-display mt-2 text-[clamp(2.25rem,4.5vw,3.9rem)] leading-[1.02] tracking-[-0.01em] uppercase text-[var(--color-ink-display)]"
              >
                {CHAPTER_III.italianTitle}
              </h2>
              <p className="font-serif-italic mt-3 text-[clamp(1.2rem,2vw,1.6rem)] leading-[1.25] text-[var(--color-ink)]/90">
                {CHAPTER_III.portugueseTitle} — {CHAPTER_III.subtitle}
              </p>
            </div>

            <div className="flex flex-col gap-3 font-sans text-sm leading-[1.65] text-[var(--color-ink-muted)]">
              {CHAPTER_III.prose.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            {/* Ruled Architectural Ledger */}
            <dl
              data-testid="firenze-ledger"
              className="border-t border-b border-[var(--color-rule)] divide-y divide-[var(--color-rule-soft)]"
            >
              {LEDGER_ROWS.map((row) => (
                <div
                  key={row.label}
                  className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                >
                  <dt className="codex-eyebrow shrink-0 text-[var(--color-ink-muted)]">
                    {row.label}
                  </dt>
                  <dd className="font-sans text-sm text-[var(--color-ink)] sm:text-right">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="pt-1">
              <button
                type="button"
                aria-pressed={isCut}
                onClick={() => setView((current) => (current === 'fachada' ? 'corte' : 'fachada'))}
                className="btn-framed"
              >
                Corte Estrutural / Fachada
              </button>
            </div>
          </div>

          {/* 55% Visual Plate: Duomo Photography + Interactive Dome SVG */}
          <div className="flex flex-col gap-6">
            <figure className="border border-[var(--color-rule)] bg-[var(--color-travertine)]/40 p-2">
              <div className="overflow-hidden">
                <img
                  src={CHAPTER_IMAGES.firenzeDuomo}
                  alt="Cúpula de Santa Maria del Fiore em Florença vista entre telhados de terracota"
                  className="codex-photo aspect-[16/10] w-full object-cover"
                  loading="lazy"
                />
              </div>
              <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-rule-soft)] pt-2 font-sans text-[11px] tracking-[0.12em] uppercase text-[var(--color-ink-muted)]">
                <span>Santa Maria del Fiore · Filippo Brunelleschi, 1420–1436</span>
                <span>Terracota · Mármore de Carrara</span>
              </figcaption>
            </figure>

            <div className="border border-[var(--color-rule)] bg-[var(--color-travertine)]/25 p-4 sm:p-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-rule-soft)] pb-2">
                <span className="codex-eyebrow text-[var(--color-ink-muted)]">
                  {isCut
                    ? 'Corte Estrutural · Nervuras e Casca Dupla'
                    : 'Elevação Exterior · Tambor e Lanterna'}
                </span>
                <span className="codex-eyebrow text-[var(--color-sienna)]">
                  {isCut ? 'MODO CORTE' : 'MODO FACHADA'}
                </span>
              </div>

              <BrunelleschiDome view={view} />

              {isCut && (
                <aside
                  data-testid="spina-pesce-annotation"
                  role="status"
                  aria-live="polite"
                  className="mt-4 border border-[var(--color-sienna)]/40 bg-[var(--color-parchment)]/90 p-4"
                >
                  <p className="codex-eyebrow text-[var(--color-sienna)]">
                    Corte Estrutural · Casca Dupla &amp; Spina Pesce
                  </p>
                  <p className="mt-2 font-sans text-sm leading-[1.6] text-[var(--color-ink)]">
                    Em corte, revela-se a casca dupla ligada por nervuras radiais: tijolos dispostos
                    em <em className="font-serif-italic text-base">spina pesce</em> travam cada anel
                    autoportante durante a subida da abóbada sem escoramento de madeira.
                  </p>
                </aside>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
