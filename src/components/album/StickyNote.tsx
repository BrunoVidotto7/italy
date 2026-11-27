import type { CSSProperties, JSX, ReactNode } from 'react';

interface StickyNoteProps {
  readonly children: ReactNode;
  readonly tilt?: number;
  readonly className?: string;
  readonly 'data-testid'?: string;
}

export function StickyNote({
  children,
  tilt = -1.2,
  className = '',
  'data-testid': testId,
}: StickyNoteProps): JSX.Element {
  return (
    <aside
      role="note"
      data-testid={testId}
      className={`sticky-note ${className}`}
      style={{ '--tilt': `${tilt}deg` } as CSSProperties}
    >
      {children}
    </aside>
  );
}
