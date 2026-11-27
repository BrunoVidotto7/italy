import { type CSSProperties, type JSX, useMemo, useState } from 'react';
import { CHAPTERS } from '../../content/chapters';
import { DISHES, type DishCourse } from '../../content/tavola';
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
    <figure
      data-dish={dish.id}
      data-selected={selected}
      className="postcard flex flex-col gap-2 p-3"
      style={{ '--tilt': tilt } as CSSProperties}
    >
      <img
        src={dish.image.src}
        srcSet={dish.image.srcSet}
        sizes={dish.image.sizes}
        alt={dish.imageAlt}
        className="codex-photo aspect-[4/3] w-full object-cover"
        loading="lazy"
      />
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-lg text-[var(--color-ink-display)]">{dish.italianName}</h3>
        <span className="stamp">{dish.origin}</span>
      </div>
      {selectable && (
        <button
          type="button"
          aria-pressed={selected}
          aria-label={`Quero ${dish.italianName}`}
          onClick={onToggle}
          className="btn-chip mt-1 min-h-[44px] self-start"
        >
          Quero este
        </button>
      )}
      <figcaption className="font-sans text-sm leading-[1.5] text-[var(--color-ink-muted)]">
        {dish.fact}
      </figcaption>
    </figure>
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
          <span className="codex-eyebrow text-[var(--color-tomato)]">
            TAVOLA {CHAPTER_V.roman} · LA TAVOLA
          </span>
          <span className="codex-eyebrow text-[var(--color-ink-muted)]">
            {CHAPTER_V.coordinates}
          </span>
        </header>

        <div className="flex max-w-3xl flex-col gap-5">
          <span className="sticker sticker--tomato self-start">A melhor tavola do álbum</span>
          <h2
            id="tavola-v-heading"
            className="font-display text-[clamp(2.25rem,5vw,4.25rem)] leading-[1] tracking-[-0.01em] uppercase text-[var(--color-ink-display)]"
          >
            {CHAPTER_V.italianTitle}
          </h2>
          <p className="font-serif-italic text-[clamp(1.25rem,2vw,1.65rem)] leading-[1.25] text-[var(--color-ink)]/90">
            {CHAPTER_V.portugueseTitle} — {CHAPTER_V.subtitle}
          </p>
          <div className="flex flex-col gap-3 font-sans text-sm leading-[1.65] text-[var(--color-ink-muted)]">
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
                      : 'var(--color-gold)',
                color:
                  course === 'dolce' || course === 'caffe'
                    ? 'var(--color-ink-display)'
                    : 'var(--color-bone)',
              }}
            >
              {COURSE_TITLES[course]}
            </span>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
          className="stamp mx-auto flex w-full max-w-md flex-col gap-3 p-6"
          style={{ transform: 'rotate(-1deg)' }}
        >
          <span className="codex-eyebrow text-[var(--color-sienna)]">Comanda della famiglia</span>
          <ul className="flex flex-col gap-1 font-signature text-xl text-[var(--color-ink-display)]">
            {(['primo', 'secondo', 'dolce'] as const).map((course) => {
              const id = selection[course];
              const dish = id ? DISHES.find((d) => d.id === id) : undefined;
              return (
                <li key={course}>
                  <span className="font-sans text-xs uppercase tracking-[0.12em] text-[var(--color-ink-muted)]">
                    {COURSE_TITLES[course]}:{' '}
                  </span>
                  {dish ? dish.italianName : '—'}
                </li>
              );
            })}
          </ul>
          <p
            aria-live="polite"
            className={`font-serif-italic text-sm ${isComandaComplete(selection) ? 'text-[var(--color-basil)]' : 'text-[var(--color-ink-muted)]'}`}
          >
            {comandaVerdict(selection)}
          </p>
        </aside>
      </div>
    </section>
  );
}
