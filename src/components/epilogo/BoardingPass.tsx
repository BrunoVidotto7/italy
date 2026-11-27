import type { JSX } from 'react';
import type { PersonalConfig } from '../../content/personal';

export function BoardingPass({ pass }: { pass: PersonalConfig['boardingPass'] }): JSX.Element {
  return (
    <article
      data-testid="boarding-pass"
      aria-label={pass.title}
      className="w-full max-w-2xl overflow-hidden rounded-xl border-2 border-[var(--color-ink)] bg-[var(--color-paper)] shadow-[0_18px_40px_-18px_rgba(59,47,34,0.5)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--color-tomato)] px-5 py-3 text-[var(--color-bone)]">
        <span className="font-brush text-2xl tracking-wide">{pass.route}</span>
        <span className="font-body text-base font-semibold">{pass.tagline}</span>
      </div>
      <div className="flex flex-col gap-4 p-5">
        <h3 className="font-brush text-3xl text-[var(--color-sienna)]">{pass.title}</h3>
        <dl className="flex flex-col gap-2">
          {pass.rows.map((row) => (
            <div
              key={row.label}
              className="flex items-baseline justify-between gap-3 border-b border-dashed border-[var(--color-rule)] pb-1.5"
            >
              <dt className="font-body text-base font-bold text-[var(--color-ink-muted)]">
                {row.label}
              </dt>
              <dd className="font-body text-lg font-semibold text-[var(--color-ink)]">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
        <p className="font-body text-base font-semibold text-[var(--color-sienna)]">
          {pass.footer}
        </p>
      </div>
    </article>
  );
}
