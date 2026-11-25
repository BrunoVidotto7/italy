import type { JSX } from 'react';

export type DomeView = 'fachada' | 'corte';

export interface BrunelleschiDomeProps {
  view: DomeView;
}

const OCULUS_X_POSITIONS: readonly number[] = [155, 230, 305];

const HERRINGBONE_ROWS: readonly { readonly y: number; readonly xLeft: number; readonly xRight: number }[] = [
  { y: 186, xLeft: 120, xRight: 340 },
  { y: 162, xLeft: 128, xRight: 332 },
  { y: 138, xLeft: 140, xRight: 320 },
  { y: 114, xLeft: 158, xRight: 302 },
];

const FACADE_RIBS: readonly string[] = [
  'M 102 222 Q 108 134 198 76',
  'M 152 222 Q 160 134 214 76',
  'M 308 222 Q 300 134 246 76',
  'M 358 222 Q 352 134 262 76',
  'M 230 222 V 76',
];

/**
 * Architectural diagram of Filippo Brunelleschi's octagonal dome at Santa Maria del Fiore,
 * toggling between exterior marble ribs (fachada) and the double-shell spina pesce section (corte).
 */
export function BrunelleschiDome({ view }: BrunelleschiDomeProps): JSX.Element {
  const isCut = view === 'corte';

  return (
    <svg
      data-testid="brunelleschi-svg"
      data-view={view}
      viewBox="0 0 460 360"
      role="img"
      aria-label="Diagrama arquitetônico da Cúpula de Brunelleschi em Florença"
      className="h-auto w-full select-none"
    >
      {/* Baseline & octagonal drum (tamburo) */}
      <line
        x1={48}
        y1={314}
        x2={412}
        y2={314}
        stroke="#2c2c2c"
        strokeWidth={1.2}
        className="js-draw-path"
      />

      <g data-layer="tamburo">
        <rect
          x={102}
          y={222}
          width={256}
          height={92}
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.2}
          className="js-draw-path"
        />
        <line
          x1={94}
          y1={222}
          x2={366}
          y2={222}
          stroke="#2c2c2c"
          strokeWidth={1.3}
          className="js-draw-path"
        />
        <line
          x1={102}
          y1={244}
          x2={358}
          y2={244}
          stroke="#2c2c2c"
          strokeWidth={0.9}
          className="js-draw-path"
        />
        {/* Drum oculi */}
        {OCULUS_X_POSITIONS.map((cx) => (
          <g key={`oculus-${cx}`}>
            <circle
              cx={cx}
              cy={278}
              r={15}
              fill="none"
              stroke="#2c2c2c"
              strokeWidth={1.1}
              className="js-draw-path"
            />
            <circle
              cx={cx}
              cy={278}
              r={10}
              fill="none"
              stroke="#2c2c2c"
              strokeWidth={0.8}
              className="js-draw-path"
            />
          </g>
        ))}
      </g>

      {/* Marble lantern crowning the cupola */}
      <g data-layer="lanterna">
        <rect
          x={198}
          y={64}
          width={64}
          height={12}
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.1}
          className="js-draw-path"
        />
        <rect
          x={208}
          y={32}
          width={44}
          height={32}
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.1}
          className="js-draw-path"
        />
        <path
          d="M 208 32 L 230 14 L 252 32"
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.1}
          className="js-draw-path"
        />
        <circle
          cx={230}
          cy={11}
          r={3}
          fill={isCut ? '#d49653' : 'none'}
          stroke="#9a5b1f"
          strokeWidth={1}
        />
      </g>

      {/* Exterior octagonal ribs (fachada view) */}
      <g
        data-layer="fachada-exterior"
        style={{ opacity: isCut ? 0.25 : 1, transition: 'opacity 300ms ease' }}
      >
        {FACADE_RIBS.map((pathD) => (
          <path
            key={pathD}
            d={pathD}
            fill="none"
            stroke="#2c2c2c"
            strokeWidth={1.25}
            className="js-draw-path"
          />
        ))}
      </g>

      {/* Double-shell section & spina pesce herringbone masonry (corte view) */}
      <g
        data-layer="corte-estrutural"
        data-visible={isCut ? 'true' : 'false'}
        style={{ opacity: isCut ? 1 : 0, transition: 'opacity 300ms ease' }}
      >
        {/* Outer shell (Calotta Esterna) */}
        <path
          d="M 102 222 Q 108 134 198 76 M 358 222 Q 352 134 262 76"
          fill="none"
          stroke="#9a5b1f"
          strokeWidth={2}
          className="js-draw-path"
        />
        {/* Inner structural shell (Calotta Interna) */}
        <path
          d="M 124 222 Q 130 144 206 84 M 336 222 Q 330 144 254 84"
          fill="none"
          stroke="#9a5b1f"
          strokeWidth={1.8}
          strokeDasharray="4 2"
          className="js-draw-path"
        />
        {/* Radial connecting ribs (Sproni) between shells */}
        <line x1={110} y1={174} x2={132} y2={174} stroke="#9a5b1f" strokeWidth={1.3} />
        <line x1={126} y1={138} x2={146} y2={138} stroke="#9a5b1f" strokeWidth={1.3} />
        <line x1={350} y1={174} x2={328} y2={174} stroke="#9a5b1f" strokeWidth={1.3} />
        <line x1={334} y1={138} x2={314} y2={138} stroke="#9a5b1f" strokeWidth={1.3} />

        {/* Spina pesce herringbone brick courses */}
        {HERRINGBONE_ROWS.map((row) => (
          <g key={`herringbone-${row.y}`} stroke="#9a5b1f" strokeWidth={1.1} fill="none">
            <line x1={row.xLeft} y1={row.y} x2={row.xRight} y2={row.y} strokeOpacity={0.45} />
            <path
              d={`M ${row.xLeft + 16} ${row.y + 4} L ${row.xLeft + 24} ${row.y - 4} L ${row.xLeft + 32} ${row.y + 4}`}
            />
            <path
              d={`M 218 ${row.y + 4} L 226 ${row.y - 4} L 234 ${row.y + 4} L 242 ${row.y - 4}`}
            />
            <path
              d={`M ${row.xRight - 32} ${row.y + 4} L ${row.xRight - 24} ${row.y - 4} L ${row.xRight - 16} ${row.y + 4}`}
            />
          </g>
        ))}

        {/* Callout labels */}
        <text
          x={24}
          y={118}
          fill="#9a5b1f"
          fontSize="8.5"
          fontFamily="var(--font-sans)"
          letterSpacing="0.06em"
        >
          CASCA DUPLA
        </text>
        <line x1={88} y1={115} x2={126} y2={134} stroke="#9a5b1f" strokeWidth={0.9} />

        <text
          x={366}
          y={152}
          fill="#9a5b1f"
          fontSize="8.5"
          fontFamily="var(--font-sans)"
          letterSpacing="0.06em"
        >
          SPINA PESCE
        </text>
        <line x1={362} y1={149} x2={316} y2={162} stroke="#9a5b1f" strokeWidth={0.9} />
      </g>

      {/* Span dimension indicator */}
      <g stroke="#595855" strokeWidth={0.9}>
        <line x1={102} y1={336} x2={358} y2={336} />
        <line x1={102} y1={330} x2={102} y2={342} />
        <line x1={358} y1={330} x2={358} y2={342} />
      </g>
      <text
        x={230}
        y={352}
        textAnchor="middle"
        fill="#595855"
        fontSize="8.5"
        fontFamily="var(--font-sans)"
        letterSpacing="0.1em"
      >
        VÃO OCTOGONAL · 45,5 M · QUINTO ACUTO
      </text>
    </svg>
  );
}
