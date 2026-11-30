import { type JSX, useMemo, useState } from 'react';
import { CHAPTERS } from '../../content/chapters';
import { DISHES, type DishCourse } from '../../content/tavola';
import { Polaroid } from '../album/Polaroid';
import {
  comandaVerdict,
  isComandaComplete,
  selectDish,
  type ComandaSelection,
} from '../../lib/comanda';

const CHAPTER_V = CHAPTERS[4];

const COURSE_TITLES: Record<DishCourse, string> = {
  primo: 'Primo · Massas',
  secondo: 'Secondo ou Pizza',
  dolce: 'Dolce',
  caffe: 'Caffè',
};

const COURSE_ORDER: readonly DishCourse[] = ['primo', 'secondo', 'dolce', 'caffe'];
const TILTS = ['-1.6deg', '1.2deg', '-2deg', '1.7deg', '-1deg', '1.4deg'] as const;

const COURSE_STICKER: Record<DishCourse, string> = {
  primo: 'sticker sticker--tomato',
  secondo: 'sticker',
  dolce: 'sticker',
  caffe: 'sticker',
};

function DishCard({
  dish,
  tilt,
  selectable,
  selected,
  onToggle,
}: {
  dish: (typeof DISHES)[number];
  tilt: string;
  selectable: boolean;
  selected: boolean;
  onToggle: () => void;
}): JSX.Element {
  return (
    <Polaroid
      image={dish.image}
      alt={dish.imageAlt}
      caption={dish.italianName}
      detail={dish.origin}
      tilt={Number(tilt.replace('deg', ''))}
      selected={selected}
      dropGroup={`tavola-${dish.course}`}
      viewerNote={dish.fact}
      className="flex flex-col"
    >
      <span className="sticker sticker--tomato absolute -top-3 -right-3 rotate-6 font-body text-[15px] font-semibold leading-tight whitespace-nowrap">
        curiosidade!
      </span>
      <span className="mt-1 font-body text-base leading-snug text-[var(--color-ink-album)]">
        {dish.fact}
      </span>
      {selectable && (
        <button
          type="button"
          aria-pressed={selected}
          aria-label={`Quero ${dish.italianName}`}
          onClick={onToggle}
          className="btn-blob btn-blob--sm mt-2 self-start"
        >
          Quero este
        </button>
      )}
    </Polaroid>
  );
}

export function TavolaVTavola(): JSX.Element {
  const [selection, setSelection] = useState<ComandaSelection>({});
  const chosenIds = useMemo(() => new Set(Object.values(selection)), [selection]);

  return (
    <section
      id={CHAPTER_V.slug}
      aria-labelledby="tavola-v-heading"
      className="relative w-full border-t border-[var(--color-rule)] bg-[var(--color-bone)] px-5 py-16 text-[var(--color-ink)] sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-12">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-4">
          <span className="album-eyebrow text-[var(--color-sienna)]">{CHAPTER_V.navLabel}</span>
        </header>

        <div className="flex max-w-3xl flex-col gap-5">
          <span className="sticker sticker--tomato self-start">a melhor hora do dia</span>
          <h2
            id="tavola-v-heading"
            className="font-brush text-[clamp(2.25rem,5vw,4.25rem)] leading-[1] tracking-[-0.01em] uppercase text-[var(--color-ink-display)]"
          >
            {CHAPTER_V.title}
          </h2>
          <p className="font-body text-lg leading-[1.5] text-[var(--color-ink)]">
            {CHAPTER_V.subtitle}
          </p>
          <div className="flex flex-col gap-3 font-body text-base leading-[1.65] text-[var(--color-ink)]">
            {CHAPTER_V.prose.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>

        {COURSE_ORDER.map((course) => (
          <div key={course} className="flex flex-col gap-5">
            <span
              className={COURSE_STICKER[course]}
              style={{
                background:
                  course === 'primo'
                    ? 'var(--color-tomato)'
                    : course === 'secondo'
                      ? 'var(--color-basil)'
                      : 'var(--color-ochre)',
                color:
                  course === 'dolce' || course === 'caffe'
                    ? 'var(--color-ink-display)'
                    : 'var(--color-bone)',
              }}
            >
              {COURSE_TITLES[course]}
            </span>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
              {DISHES.filter((d) => d.course === course).map((dish, i) => (
                <DishCard
                  key={dish.id}
                  dish={dish}
                  tilt={TILTS[i % TILTS.length]}
                  selectable={course !== 'caffe'}
                  selected={chosenIds.has(dish.id)}
                  onToggle={() => setSelection((sel) => selectDish(sel, dish))}
                />
              ))}
            </div>
          </div>
        ))}

        <aside
          data-testid="comanda"
          className="ruled-paper mx-auto flex w-full max-w-md flex-col gap-3 p-6"
          style={{ transform: 'rotate(-1deg)' }}
        >
          <span className="album-eyebrow text-[var(--color-sienna)]">O pedido da família</span>
          <ul className="flex flex-col gap-1 font-body text-lg text-[var(--color-ink-display)]">
            {(['primo', 'secondo', 'dolce'] as const).map((course) => {
              const id = selection[course];
              const dish = id ? DISHES.find((d) => d.id === id) : undefined;
              return (
                <li key={course}>
                  <span className="font-body text-[0.9375rem] uppercase tracking-[0.12em] text-[var(--color-ink-muted)]">
                    {COURSE_TITLES[course]}:{' '}
                  </span>
                  {dish ? dish.italianName : '—'}
                </li>
              );
            })}
          </ul>
          <p
            aria-live="polite"
            className={`font-body text-base ${isComandaComplete(selection) ? 'text-[var(--color-basil)]' : 'text-[var(--color-ink-muted)]'}`}
          >
            {comandaVerdict(selection)}
          </p>
        </aside>
      </div>
    </section>
  );
}
