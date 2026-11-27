import { type JSX, useEffect, useRef, useState } from 'react';
import { CHAPTERS, CHAPTER_IMAGES } from '../../content/chapters';
import { Polaroid } from '../album/Polaroid';
import { StickyNote } from '../album/StickyNote';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PRAYERS } from '../../content/prayers';
import { VATICANO_GROUPS, VATICANO_PLACES } from '../../content/vaticano';
import { DOME_STAGES, DOME_TOTAL_STEPS, nextStageIndex } from '../../lib/domeClimb';

const CHAPTER_III = CHAPTERS[2];

function DomeClimb(): JSX.Element {
  const [stageIndex, setStageIndex] = useState(0);
  const stage = DOME_STAGES[stageIndex];
  const atTop = stageIndex === DOME_STAGES.length - 1;
  const progress = stage.steps / DOME_TOTAL_STEPS;

  return (
    <div
      data-testid="dome-climb"
      className="grid grid-cols-1 gap-6 border-t border-[var(--color-rule)] pt-10 lg:grid-cols-12 lg:items-center"
    >
      <div className="flex flex-col gap-4 lg:col-span-6">
        <span className="album-eyebrow text-[var(--color-sienna)]">
          A SUBIDA DA CÚPULA · {DOME_TOTAL_STEPS} DEGRAUS
        </span>
        <h3 className="font-brush text-[clamp(1.5rem,2.6vw,2.1rem)] leading-[1.08] font-semibold text-[var(--color-ink-display)]">
          Quem chega ao topo primeiro?
        </h3>
        <p className="font-body text-base leading-[1.65] text-[var(--color-ink)]">
          Dica de quem vai junto: água na mochila e paciência na fila — a recompensa é a melhor
          vista de Roma.
        </p>

        <div
          role="progressbar"
          aria-label="Degraus subidos"
          aria-valuenow={stage.steps}
          aria-valuemin={0}
          aria-valuemax={DOME_TOTAL_STEPS}
          className="h-2 w-full overflow-hidden rounded-full bg-[var(--color-travertine)]"
        >
          <div
            className="h-full rounded-full bg-[var(--color-ochre)] transition-all duration-500"
            style={{ width: `${progress * 100}%` }}
          />
        </div>

        <div className="flex items-baseline gap-3">
          <span className="font-brush text-2xl text-[var(--color-ink-display)]">
            {stage.steps} / {DOME_TOTAL_STEPS}
          </span>
          <span
            aria-live="polite"
            className="font-body text-base font-semibold text-[var(--color-sienna)]"
          >
            {stage.label}
          </span>
        </div>

        <div>
          {!atTop && (
            <button
              type="button"
              onClick={() => setStageIndex(nextStageIndex)}
              className="btn-sketch"
            >
              Subir mais um lance
            </button>
          )}
        </div>
      </div>

      <div className="lg:col-span-6">
        {atTop ? (
          <div className="flex flex-col gap-3">
            <Polaroid
              image={CHAPTER_IMAGES.vaticanoCupolaVista}
              alt="A vista lá de cima"
              size="lg"
              tilt={1.4}
              caption="A vista lá de cima"
              detail={`a recompensa dos ${DOME_TOTAL_STEPS} degraus`}
              dropGroup="vaticano-cupola"
            />
            <button
              key="dome-reset"
              type="button"
              onClick={() => setStageIndex(0)}
              className="btn-sketch self-start"
            >
              Descer e subir de novo
            </button>
          </div>
        ) : (
          <div className="flex aspect-[3/2] items-center justify-center border border-dashed border-[var(--color-rule)] bg-[var(--color-travertine)]/20 p-6 text-center">
            <p className="font-body text-base text-[var(--color-ink)]">
              A vista do topo aparece aqui quando a família chegar aos {DOME_TOTAL_STEPS} degraus.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

const TILTS = [-1.5, 1.2, -2, 1.6, -1, 2] as const;

export function TavolaIIIVaticano(): JSX.Element {
  const [openPlaceId, setOpenPlaceId] = useState<string | null>(null);
  const openPlace = VATICANO_PLACES.find((p) => p.id === openPlaceId);
  const noteRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    ScrollTrigger.refresh();
    noteRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [openPlaceId]);

  return (
    <section
      id={CHAPTER_III.slug}
      aria-labelledby="tavola-iii-heading"
      className="relative w-full border-t border-[var(--color-rule)] bg-[var(--color-parchment)] px-5 py-16 text-[var(--color-ink)] sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-12">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-4">
          <span className="album-eyebrow text-[var(--color-sienna)]">{CHAPTER_III.navLabel}</span>
        </header>

        <div className="flex max-w-3xl flex-col gap-5">
          <p className="album-eyebrow text-[var(--color-ink-muted)]">ÁLBUM DE FAMÍLIA</p>
          <h2
            id="tavola-iii-heading"
            className="font-brush text-[clamp(2.25rem,5vw,4.25rem)] leading-[1] tracking-[-0.01em] uppercase text-[var(--color-ink-display)]"
          >
            {CHAPTER_III.title}
          </h2>
          <p className="font-body text-lg leading-[1.5] text-[var(--color-ink)]">
            {CHAPTER_III.subtitle}
          </p>
          <hr className="border-b border-[var(--color-rule)]" />
          <div className="flex flex-col gap-3 font-body text-base leading-[1.65] text-[var(--color-ink)]">
            {CHAPTER_III.prose.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="mt-4">
            <StickyNote tilt={-2}>
              {PRAYERS[0].text} — {PRAYERS[0].source}
            </StickyNote>
          </div>
        </div>

        {VATICANO_GROUPS.map((group) => (
          <div
            key={group.id}
            className="flex flex-col gap-5 border-t border-[var(--color-rule)] pt-10"
          >
            <h3 className="font-brush text-3xl text-[var(--color-sienna)]">{group.title}</h3>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
              {VATICANO_PLACES.filter((place) => place.group === group.id).map((place, i) => (
                <button
                  key={place.id}
                  type="button"
                  aria-pressed={openPlaceId === place.id}
                  aria-label={place.name}
                  onClick={() => setOpenPlaceId((cur) => (cur === place.id ? null : place.id))}
                  className="cursor-pointer text-left"
                >
                  <Polaroid
                    image={place.image}
                    alt={place.alt}
                    caption={place.name}
                    tilt={TILTS[i % TILTS.length]}
                    dropGroup={`vaticano-${group.id}`}
                    selected={openPlaceId === place.id}
                    as="div"
                  />
                </button>
              ))}
            </div>
            {openPlace?.group === group.id && (
              <div ref={noteRef} aria-live="polite" className="contents">
                <StickyNote
                  data-testid="vaticano-place-note"
                  tilt={-1}
                  className="max-w-lg self-start"
                >
                  <strong className="font-body font-bold">{openPlace.name}</strong>
                  <span className="block font-body text-base leading-[1.5]">{openPlace.fact}</span>
                </StickyNote>
              </div>
            )}
          </div>
        ))}

        <DomeClimb />
      </div>
    </section>
  );
}
