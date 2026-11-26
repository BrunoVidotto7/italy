import type { JSX } from 'react';

export interface StudyLedgerRow {
  readonly label: string;
  readonly value: string;
}

interface StudyLedgerProps {
  rows: readonly StudyLedgerRow[];
  className: string;
  'data-testid': string;
}

export function StudyLedger({
  rows,
  className,
  'data-testid': testId,
}: StudyLedgerProps): JSX.Element {
  return (
    <dl data-testid={testId} className={className}>
      {rows.map((row) => (
        <div
          key={row.label}
          className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
        >
          <dt className="codex-eyebrow shrink-0 text-[var(--color-ink-muted)]">{row.label}</dt>
          <dd className="font-sans text-sm text-[var(--color-ink)] sm:text-right">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
