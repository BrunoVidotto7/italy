import type { JSX, ReactNode } from 'react';
import { prefersReducedMotion } from '../../lib/reducedMotion';

export interface HandwrittenRevealProps {
  readonly as: 'h1' | 'h2' | 'p' | 'div';
  readonly text: ReactNode;
  readonly play: boolean;
  readonly delayMs?: number;
  readonly durationMs?: number;
  readonly className?: string;
  readonly id?: string;
}

/**
 * Renders the full text always (screen readers + no-JS get everything) while
 * the visible ink is "written" left-to-right via a stepped clip-path.
 */
export function HandwrittenReveal({
  as: Tag,
  text,
  play,
  delayMs = 0,
  durationMs = 1800,
  className,
  id,
}: HandwrittenRevealProps): JSX.Element {
  const reduced = prefersReducedMotion();
  const playing = reduced ? 'done' : play ? 'true' : 'false';
  return (
    <Tag
      id={id}
      className={['write-on', className].filter(Boolean).join(' ')}
      data-playing={playing}
      style={
        {
          '--write-delay': `${delayMs}ms`,
          '--write-duration': `${durationMs}ms`,
        } as React.CSSProperties
      }
    >
      {text}
    </Tag>
  );
}
