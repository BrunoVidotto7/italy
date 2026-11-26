import type { JSX } from 'react';

export interface RialtoBridgeElevationProps {
  showThrust: boolean;
}

const LEFT_PORTICO_BAYS: readonly number[] = [108, 134, 160, 186, 212];
const RIGHT_PORTICO_BAYS: readonly number[] = [322, 348, 374, 400, 426];
const LEFT_FAN_PILINGS: readonly number[] = [66, 78, 90, 102, 114];
const RIGHT_FAN_PILINGS: readonly number[] = [446, 458, 470, 482, 494];

/**
 * Architectural elevation SVG of Venice's single-span Rialto stone bridge
 * anchored on angled timber foundation pilings, with toggleable thrust lines.
 */
export function RialtoBridgeElevation({ showThrust }: RialtoBridgeElevationProps): JSX.Element {
  return (
    <svg
      data-testid="rialto-svg"
      data-thrust={String(showThrust)}
      viewBox="0 0 560 310"
      role="img"
      aria-label="Elevação estrutural esquemática de arco único e estacas inclinadas sobre a laguna"
      className="h-auto w-full select-none"
    >
      {/* Canal waterline datum (dashed without js-draw-path) */}
      <line
        x1={28}
        y1={194}
        x2={532}
        y2={194}
        stroke="#2c2c2c"
        strokeWidth={1.15}
        strokeDasharray="6 3"
      />
      <text
        x={32}
        y={208}
        fill="#595855"
        fontSize="8"
        fontFamily="var(--font-sans)"
        letterSpacing="0.08em"
      >
        COTA 0,00 M
      </text>

      {/* Bank masonry abutments */}
      <g data-layer="bridge-abutments">
        <rect
          x={58}
          y={154}
          width={62}
          height={40}
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.15}
          className="js-draw-path"
        />
        <rect
          x={440}
          y={154}
          width={62}
          height={40}
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.15}
          className="js-draw-path"
        />
      </g>

      {/* Single segmental Istrian stone arch & sloped shop porticoes */}
      <g data-layer="bridge-arch">
        {/* Intrados & extrados of segmental span */}
        <path
          d="M 120 194 Q 280 120 440 194"
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.4}
          className="js-draw-path"
        />
        <path
          d="M 114 180 Q 280 104 446 180"
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.1}
          className="js-draw-path"
        />

        {/* Sloped deck cornices & outer parapets */}
        <path
          d="M 68 154 L 244 102 L 316 102 L 492 154"
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.15}
          className="js-draw-path"
        />
        <path
          d="M 96 144 L 244 102"
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={0.95}
          className="js-draw-path"
        />
        <path
          d="M 464 144 L 316 102"
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={0.95}
          className="js-draw-path"
        />

        {/* Left inclined shop arcade bays */}
        {LEFT_PORTICO_BAYS.map((x, idx) => {
          const baseY = 142 - idx * 8.5;
          return (
            <path
              key={`left-bay-${x}`}
              d={`M ${x} ${baseY} V ${baseY - 22} Q ${x + 9} ${baseY - 32} ${x + 18} ${baseY - 22} V ${baseY - 4}`}
              fill="none"
              stroke="#2c2c2c"
              strokeWidth={0.95}
              className="js-draw-path"
            />
          );
        })}

        {/* Right inclined shop arcade bays */}
        {RIGHT_PORTICO_BAYS.map((x, idx) => {
          const baseY = 108 + idx * 8.5;
          return (
            <path
              key={`right-bay-${x}`}
              d={`M ${x} ${baseY - 4} V ${baseY - 22} Q ${x + 9} ${baseY - 32} ${x + 18} ${baseY - 22} V ${baseY}`}
              fill="none"
              stroke="#2c2c2c"
              strokeWidth={0.95}
              className="js-draw-path"
            />
          );
        })}

        {/* Portico roof eaves */}
        <path
          d="M 102 108 L 244 66 H 316 L 458 108"
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.1}
          className="js-draw-path"
        />

        {/* Central elevated triumphal arch & classical pediment */}
        <rect
          x={244}
          y={58}
          width={72}
          height={44}
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.15}
          className="js-draw-path"
        />
        <path
          d="M 240 58 L 280 34 L 320 58 Z"
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.2}
          className="js-draw-path"
        />
        <path
          d="M 260 102 V 78 A 20 20 0 0 1 300 78 V 102"
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.15}
          className="js-draw-path"
        />
      </g>

      {/* Toggleable thrust line & angled elm piling anchors (dashed strokes omit js-draw-path) */}
      <g
        data-layer="thrust-lines"
        data-visible={String(showThrust)}
        style={{ opacity: showThrust ? 1 : 0, transition: 'opacity 320ms ease' }}
      >
        {/* Parabolic compression thrust curve inside arch ring */}
        <path
          d="M 116 188 Q 280 112 444 188"
          fill="none"
          stroke="#9a5b1f"
          strokeWidth={1.5}
          strokeDasharray="5 3"
        />
        <line
          x1={116}
          y1={188}
          x2={72}
          y2={212}
          stroke="#9a5b1f"
          strokeWidth={1.3}
          strokeDasharray="3 3"
        />
        <line
          x1={444}
          y1={188}
          x2={488}
          y2={212}
          stroke="#9a5b1f"
          strokeWidth={1.3}
          strokeDasharray="3 3"
        />

        {/* Fan of inclined elm foundation pilings opposing horizontal arch thrust */}
        {LEFT_FAN_PILINGS.map((px, idx) => (
          <line
            key={`l-pile-${px}`}
            x1={px + 10}
            y1={194}
            x2={px - 10 + idx * 3}
            y2={260}
            stroke="#9a5b1f"
            strokeWidth={1.6}
          />
        ))}
        {RIGHT_FAN_PILINGS.map((px, idx) => (
          <line
            key={`r-pile-${px}`}
            x1={px - 10}
            y1={194}
            x2={px + 10 - idx * 3}
            y2={260}
            stroke="#9a5b1f"
            strokeWidth={1.6}
          />
        ))}

        {/* Rise arrow & thrust callouts */}
        <line
          x1={280}
          y1={152}
          x2={280}
          y2={194}
          stroke="#9a5b1f"
          strokeWidth={1}
          strokeDasharray="2 2"
        />
        <text
          x={280}
          y={143}
          textAnchor="middle"
          fill="#9a5b1f"
          fontSize="8.5"
          fontFamily="var(--font-sans)"
          letterSpacing="0.08em"
        >
          FLECHA · 7,5 M · ARCO ABATIDO
        </text>
        <text
          x={90}
          y={276}
          textAnchor="middle"
          fill="#9a5b1f"
          fontSize="8"
          fontFamily="var(--font-sans)"
          letterSpacing="0.06em"
        >
          6.000 ESTACAS / MARGEM
        </text>
        <text
          x={470}
          y={276}
          textAnchor="middle"
          fill="#9a5b1f"
          fontSize="8"
          fontFamily="var(--font-sans)"
          letterSpacing="0.06em"
        >
          6.000 ESTACAS / MARGEM
        </text>
      </g>

      {/* Bottom span gauge */}
      <g stroke="#595855" strokeWidth={0.9}>
        <line x1={120} y1={232} x2={440} y2={232} />
        <line x1={120} y1={226} x2={120} y2={238} />
        <line x1={440} y1={226} x2={440} y2={238} />
      </g>
      <text
        x={280}
        y={248}
        textAnchor="middle"
        fill="#595855"
        fontSize="8.5"
        fontFamily="var(--font-sans)"
        letterSpacing="0.08em"
      >
        VÃO LIVRE · 28,8 M
      </text>
      <text
        x={280}
        y={296}
        textAnchor="middle"
        fill="#595855"
        fontSize="8.5"
        fontFamily="var(--font-sans)"
        letterSpacing="0.1em"
      >
        ARCO ÚNICO EM PEDRA DA ÍSTRIA · 12.000 ESTACAS DE OLMO
      </text>
    </svg>
  );
}
