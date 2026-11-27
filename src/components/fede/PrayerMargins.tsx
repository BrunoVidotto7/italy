import { type JSX, useState } from 'react';
import { PRAYERS } from '../../content/prayers';

const POSITIONS = [
  'top-[15%] left-[3%] -rotate-6',
  'top-[20%] right-[3%] rotate-3',
  'bottom-[30%] left-[5%] rotate-2',
  'bottom-[17%] right-[8%] -rotate-3',
] as const;

/** Handwritten prayer annotations in the hero margins; translation revealed on hover/focus/tap. */
export function PrayerMargins(): JSX.Element {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="pointer-events-none absolute inset-0 hidden sm:block" aria-hidden="true">
      {PRAYERS.map((prayer, i) => (
        <div key={prayer.id} className={`absolute z-10 ${POSITIONS[i]} max-w-40`}>
          <button
            type="button"
            aria-expanded={open === prayer.id}
            aria-controls={`prayer-pt-${prayer.id}`}
            onClick={() => setOpen((cur) => (cur === prayer.id ? null : prayer.id))}
            className="group pointer-events-auto relative z-20 min-h-[44px] w-full text-left font-signature text-[clamp(1.05rem,1.6vw,1.5rem)] leading-[1.2] text-[var(--color-ink-muted)]"
          >
            <span lang={prayer.language}>{prayer.original}</span>
          </button>
          <span
            id={`prayer-pt-${prayer.id}`}
            lang="pt"
            role="note"
            className={`mt-1 block font-serif-italic text-[0.8rem] leading-[1.3] text-[var(--color-sienna)] transition-opacity duration-300 ${
              open === prayer.id
                ? 'opacity-100'
                : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
            }`}
          >
            {prayer.pt} — {prayer.source}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Stacked mobile prayer row — rendered below the hero CTA by the chapter. */
export function PrayerMarginsMobile(): JSX.Element {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 px-2 sm:hidden">
      {PRAYERS.map((prayer) => (
        <div key={prayer.id} className="flex flex-col items-center">
          <button
            type="button"
            aria-expanded={open === prayer.id}
            aria-controls={`prayer-pt-m-${prayer.id}`}
            onClick={() => setOpen((cur) => (cur === prayer.id ? null : prayer.id))}
            className="min-h-[44px] font-signature text-lg text-[var(--color-ink-muted)]"
          >
            <span lang={prayer.language}>{prayer.original}</span>
          </button>
          <span
            id={`prayer-pt-m-${prayer.id}`}
            lang="pt"
            className={`block max-w-40 text-center font-serif-italic text-xs text-[var(--color-sienna)] transition-opacity duration-300 ${
              open === prayer.id ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {open === prayer.id ? `${prayer.pt} — ${prayer.source}` : ''}
          </span>
        </div>
      ))}
    </div>
  );
}
