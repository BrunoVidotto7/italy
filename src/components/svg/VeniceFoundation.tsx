import type { JSX } from 'react';

export interface VeniceFoundationProps {
  submerged: boolean;
}

const PALACE_ARCH_X: readonly number[] = [132, 184, 236, 288, 340, 392];

const PILING_X_POSITIONS: readonly number[] = [
  112, 136, 160, 184, 208, 232, 256, 280, 304, 328, 352, 376, 400, 424, 448,
];

/**
 * Architectural cross-section SVG of Venice's lagoon foundations:
 * Istrian stone platform above the waterline and an inverted forest of
 * submerged larch and alder pilings anchored into compacted clay (caranto).
 */
export function VeniceFoundation({ submerged }: VeniceFoundationProps): JSX.Element {
  const submergedStroke = submerged ? '#9a5b1f' : '#2c2c2c';
  const submergedOpacity = submerged ? 1 : 0.28;

  return (
    <svg
      data-testid="venice-foundation-svg"
      data-submerged={String(submerged)}
      viewBox="0 0 560 320"
      role="img"
      aria-label="Corte transversal esquemático das fundações submersas da laguna de Veneza"
      className="h-auto w-full select-none"
    >
      {/* Above-waterline Venetian palace facade */}
      <g data-layer="palace-superstructure">
        <line
          x1={104}
          y1={36}
          x2={456}
          y2={36}
          stroke="#2c2c2c"
          strokeWidth={1.3}
          className="js-draw-path"
        />
        <rect
          x={112}
          y={42}
          width={336}
          height={72}
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.1}
          className="js-draw-path"
        />
        {PALACE_ARCH_X.map((x) => (
          <path
            key={`palace-arch-${x}`}
            d={`M ${x} 114 V 74 Q ${x + 18} 54 ${x + 36} 74 V 114`}
            fill="none"
            stroke="#2c2c2c"
            strokeWidth={1}
            className="js-draw-path"
          />
        ))}
      </g>

      {/* Istrian stone impermeable platform */}
      <rect
        x={96}
        y={114}
        width={368}
        height={18}
        fill={submerged ? 'rgba(212, 150, 83, 0.22)' : 'rgba(44, 44, 44, 0.06)'}
        stroke={submerged ? '#9a5b1f' : '#2c2c2c'}
        strokeWidth={1.3}
        className="js-draw-path"
      />

      {/* Waterline horizon */}
      <line
        x1={28}
        y1={132}
        x2={532}
        y2={132}
        stroke="#2c2c2c"
        strokeWidth={1.2}
        strokeDasharray="6 3"
        className="js-draw-path"
      />
      <text
        x={32}
        y={145}
        fill="#595855"
        fontSize="8.5"
        fontFamily="var(--font-sans)"
        letterSpacing="0.08em"
      >
        LINHA D&apos;ÁGUA
      </text>
      <text
        x={280}
        y={126}
        textAnchor="middle"
        fill={submerged ? '#9a5b1f' : '#595855'}
        fontSize="8.5"
        fontFamily="var(--font-sans)"
        letterSpacing="0.08em"
      >
        PEDRA DA ÍSTRIA
      </text>

      {/* Submerged lagoon strata and wooden piling forest */}
      <g
        data-layer="submerged-pilings"
        data-visible={String(submerged)}
        style={{ opacity: submergedOpacity, transition: 'opacity 300ms ease' }}
      >
        {/* Lagoon silt & caranto clay bed strata lines */}
        <line
          x1={44}
          y1={218}
          x2={516}
          y2={218}
          stroke={submergedStroke}
          strokeWidth={0.9}
          strokeDasharray="3 3"
          className="js-draw-path"
        />
        <line
          x1={44}
          y1={258}
          x2={516}
          y2={258}
          stroke={submergedStroke}
          strokeWidth={1.1}
          className="js-draw-path"
        />

        {/* Dense inverted forest of larch & alder pilings */}
        {PILING_X_POSITIONS.map((px) => (
          <g key={`piling-${px}`}>
            <line
              x1={px}
              y1={132}
              x2={px}
              y2={248}
              stroke={submergedStroke}
              strokeWidth={2.2}
              className="js-draw-path"
            />
            <path
              d={`M ${px - 3} 248 L ${px} 258 L ${px + 3} 248`}
              fill="none"
              stroke={submergedStroke}
              strokeWidth={1.1}
            />
          </g>
        ))}

        {submerged && (
          <g>
            <text
              x={280}
              y={282}
              textAnchor="middle"
              fill="#9a5b1f"
              fontSize="9"
              fontFamily="var(--font-sans)"
              letterSpacing="0.08em"
            >
              ESTACAS DE LARIÇO E AMIEIRO · FLORESTA SUBMERSA
            </text>
            <text
              x={280}
              y={298}
              textAnchor="middle"
              fill="#595855"
              fontSize="8"
              fontFamily="var(--font-sans)"
              letterSpacing="0.08em"
            >
              CARANTO · ARGILA COMPACTA DA LAGUNA
            </text>
          </g>
        )}
      </g>
    </svg>
  );
}
