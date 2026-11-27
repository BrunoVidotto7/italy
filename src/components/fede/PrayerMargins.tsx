import { type JSX, useState } from 'react';
import { PRAYERS } from '../../content/prayers';

const POSITIONS = [
  'top-[16%] left-[4%] -rotate-6',
  'top-[38%] right-[4%] rotate-3',
  'bottom-[26%] left-[6%] rotate-2',
  'bottom-[14%] right-[7%] -rotate-3',
] as const;

/** Handwritten prayer annotations in the hero margins; translation revealed on hover/focus/tap. */
export function PrayerMargins(): JSX.Element {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <>
      <div
        aria-hidden={false}
        className="pointer-events-none absolute inset-0 z-10 hidden sm:block"
      >
        {PRAYERS.map((prayer, i) => (
          <button
            key={prayer.id}
            type="button"
            aria-expanded={open === prayer.id}
            aria-describedby={`prayer-pt-${prayer.id}`}
            onClick={() => setOpen((cur) => (cur === prayer.id ? null : prayer.id))}
            className={`group pointer-events-auto absolute ${POSITIONS[i]} max-w-40 text-left font-signature text-[clamp(1.05rem,1.6vw,1.5rem)] leading-[1.2] text-[var(--color-ink-muted)]`}
          >
            <span lang={prayer.language}>{prayer.original}</span>
            <span
              id={`prayer-pt-${prayer.id}`}
              lang="pt"
              className={`mt-1 block font-serif-italic text-[0.8rem] leading-[1.3] text-[var(--color-sienna)] transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 ${
                open === prayer.id ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {prayer.pt} — {prayer.source}
            </span>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 px-2 py-3 sm:hidden">
        {PRAYERS.map((prayer) => (
          <button
            key={prayer.id}
            type="button"
            aria-expanded={open === prayer.id}
            aria-describedby={`prayer-pt-m-${prayer.id}`}
            onClick={() => setOpen((cur) => (cur === prayer.id ? null : prayer.id))}
            className="group font-signature text-lg text-[var(--color-ink-muted)]"
          >
            <span lang={prayer.language}>{prayer.original}</span>
            <span
              id={`prayer-pt-m-${prayer.id}`}
              lang="pt"
              className={`block font-serif-italic text-xs text-[var(--color-sienna)] ${
                open === prayer.id ? '' : 'sr-only'
              }`}
            >
              {prayer.pt} — {prayer.source}
            </span>
          </button>
        ))}
      </div>
    </>
  );
}
