import type { JSX } from 'react';

const PATHS: Record<string, JSX.Element> = {
  star: (
    <path
      d="M30 5 L35 24 L55 25 L39 36 L45 55 L30 43 L15 55 L21 36 L5 25 L25 24Z"
      fill="#f2c94c"
      stroke="#3b2f22"
      strokeWidth="2"
      strokeLinejoin="round"
    />
  ),
  heart: (
    <path
      d="M45 70 C 10 45, 0 20, 22 12 C 35 8, 43 18, 45 26 C 47 18, 55 8, 68 12 C 90 20, 80 45, 45 70Z"
      fill="none"
      stroke="#c0392b"
      strokeWidth="4"
      strokeLinecap="round"
    />
  ),
  wave: (
    <path
      d="M5 30 C 20 15, 30 45, 45 30 S 70 15, 85 30"
      fill="none"
      stroke="#1f6fa8"
      strokeWidth="4"
      strokeLinecap="round"
    />
  ),
  arrow: (
    <path
      d="M10 50 C 40 55, 70 40, 80 15 M70 18 L82 10 L86 24"
      fill="none"
      stroke="#3b2f22"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
};

export function Doodle({
  kind,
  className = '',
}: {
  readonly kind: 'star' | 'heart' | 'wave' | 'arrow';
  readonly className?: string;
}): JSX.Element {
  return (
    <svg
      aria-hidden="true"
      className={`doodle ${className}`}
      viewBox={kind === 'star' ? '0 0 60 60' : '0 0 90 80'}
      width="56"
      height="56"
    >
      {PATHS[kind]}
    </svg>
  );
}
