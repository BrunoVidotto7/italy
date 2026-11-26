import type { JSX } from 'react';

export interface PalermoArchStudyProps {
  showGeometry: boolean;
}

const BAY_CENTERS: readonly number[] = [150, 260, 370];
const COLUMN_X: readonly number[] = [108, 192, 214, 306, 328, 412];
const SIDE_CUPOLA_X: readonly number[] = [150, 370];

/**
 * Architectural elevation SVG illustrating Palermo's Arab-Norman synthesis:
 * pointed ogival arcades below hemispherical red cupolas, with toggleable compass geometry.
 */
export function PalermoArchStudy({ showGeometry }: PalermoArchStudyProps): JSX.Element {
  return (
    <svg
      data-testid="palermo-arch-svg"
      data-geometry={String(showGeometry)}
      viewBox="0 0 520 310"
      role="img"
      aria-label="Elevação esquemática de arcos ogivais e cúpulas medievais de Palermo"
      className="h-auto w-full select-none"
    >
      {/* Ground baseline & plinth */}
      <line
        x1={44}
        y1={250}
        x2={476}
        y2={250}
        stroke="#2c2c2c"
        strokeWidth={1.2}
        className="js-draw-path"
      />
      <rect
        x={86}
        y={236}
        width={348}
        height={14}
        fill="none"
        stroke="#2c2c2c"
        strokeWidth={1}
        className="js-draw-path"
      />

      {/* Masonry framing wall, cornice & upper parapet */}
      <rect
        x={86}
        y={122}
        width={348}
        height={114}
        fill="none"
        stroke="#2c2c2c"
        strokeWidth={1.15}
        className="js-draw-path"
      />
      <line
        x1={80}
        y1={122}
        x2={440}
        y2={122}
        stroke="#2c2c2c"
        strokeWidth={1.3}
        className="js-draw-path"
      />
      <rect
        x={96}
        y={94}
        width={328}
        height={28}
        fill="none"
        stroke="#2c2c2c"
        strokeWidth={1}
        className="js-draw-path"
      />

      {/* Three pointed Arab-Norman ogival arches & colonnettes */}
      <g data-layer="ogival-arcade">
        {COLUMN_X.map((cx) => (
          <line
            key={`col-${cx}`}
            x1={cx}
            y1={182}
            x2={cx}
            y2={236}
            stroke="#2c2c2c"
            strokeWidth={1.1}
            className="js-draw-path"
          />
        ))}
        {BAY_CENTERS.map((cx) => {
          const halfSpan = cx === 260 ? 46 : 42;
          const apexY = cx === 260 ? 136 : 144;
          return (
            <g key={`arch-${cx}`}>
              <path
                d={`M ${cx - halfSpan} 182 Q ${cx - halfSpan + 6} ${apexY + 12} ${cx} ${apexY} Q ${cx + halfSpan - 6} ${apexY + 12} ${cx + halfSpan} 182`}
                fill="none"
                stroke="#2c2c2c"
                strokeWidth={1.25}
                className="js-draw-path"
              />
              <path
                d={`M ${cx - halfSpan + 10} 236 V 182 Q ${cx} ${apexY + 18} ${cx + halfSpan - 10} 182 V 236`}
                fill="none"
                stroke="#2c2c2c"
                strokeWidth={0.9}
                className="js-draw-path"
              />
            </g>
          );
        })}
      </g>

      {/* Three hemispherical Arab-Norman cupolas on cylindrical drums */}
      <g data-layer="arab-norman-cupolas">
        {/* Central tall dome */}
        <rect
          x={226}
          y={72}
          width={68}
          height={22}
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.1}
          className="js-draw-path"
        />
        <path
          d="M 226 72 A 34 36 0 0 1 294 72"
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.3}
          className="js-draw-path"
        />
        <circle
          cx={260}
          cy={33}
          r={2.5}
          fill={showGeometry ? '#d49653' : 'none'}
          stroke="#9a5b1f"
          strokeWidth={1}
        />

        {/* Flanking hemispherical cupolas */}
        {SIDE_CUPOLA_X.map((cx) => (
          <g key={`cupola-${cx}`}>
            <rect
              x={cx - 24}
              y={78}
              width={48}
              height={16}
              fill="none"
              stroke="#2c2c2c"
              strokeWidth={1}
              className="js-draw-path"
            />
            <path
              d={`M ${cx - 24} 78 A 24 25 0 0 1 ${cx + 24} 78`}
              fill="none"
              stroke="#2c2c2c"
              strokeWidth={1.2}
              className="js-draw-path"
            />
          </g>
        ))}
      </g>

      {/* Toggleable compass construction geometry (dashed without js-draw-path) */}
      <g
        data-layer="compass-geometry"
        data-visible={String(showGeometry)}
        style={{ opacity: showGeometry ? 1 : 0, transition: 'opacity 300ms ease' }}
      >
        {/* Central symmetry vertical axis */}
        <line
          x1={260}
          y1={24}
          x2={260}
          y2={250}
          stroke="#9a5b1f"
          strokeWidth={0.95}
          strokeDasharray="4 3"
        />
        {/* Impost springing datum across the central arch */}
        <line
          x1={202}
          y1={182}
          x2={318}
          y2={182}
          stroke="#9a5b1f"
          strokeWidth={0.95}
          strokeDasharray="3 3"
        />
        {/* Two-center compass construction arcs for pointed ogival arch */}
        <path
          d="M 214 182 A 64 64 0 0 1 268 124"
          fill="none"
          stroke="#9a5b1f"
          strokeWidth={1.1}
          strokeDasharray="3 3"
        />
        <path
          d="M 306 182 A 64 64 0 0 0 252 124"
          fill="none"
          stroke="#9a5b1f"
          strokeWidth={1.1}
          strokeDasharray="3 3"
        />
        <circle cx={242} cy={182} r={2.2} fill="#9a5b1f" />
        <circle cx={278} cy={182} r={2.2} fill="#9a5b1f" />

        {/* Cupola semicircle compass radius & tick */}
        <circle
          cx={260}
          cy={72}
          r={34}
          fill="none"
          stroke="#9a5b1f"
          strokeWidth={0.9}
          strokeDasharray="3 3"
        />
        <line x1={260} y1={72} x2={284} y2={48} stroke="#9a5b1f" strokeWidth={1} />

        <text
          x={236}
          y={195}
          textAnchor="middle"
          fill="#9a5b1f"
          fontSize="8"
          fontFamily="var(--font-sans)"
        >
          O₁
        </text>
        <text
          x={284}
          y={195}
          textAnchor="middle"
          fill="#9a5b1f"
          fontSize="8"
          fontFamily="var(--font-sans)"
        >
          O₂
        </text>
        <text
          x={306}
          y={46}
          fill="#9a5b1f"
          fontSize="8.5"
          fontFamily="var(--font-sans)"
          letterSpacing="0.06em"
        >
          RAIO HEMISFÉRICO
        </text>
      </g>

      {/* Bottom architectural datum bar */}
      <g stroke="#595855" strokeWidth={0.9}>
        <line x1={86} y1={274} x2={434} y2={274} />
        <line x1={86} y1={268} x2={86} y2={280} />
        <line x1={434} y1={268} x2={434} y2={280} />
      </g>
      <text
        x={260}
        y={292}
        textAnchor="middle"
        fill="#595855"
        fontSize="8.5"
        fontFamily="var(--font-sans)"
        letterSpacing="0.1em"
      >
        SÍNTESE ÁRABE-NORMANDA · ARCO OGIVAL &amp; CÚPULA HEMISFÉRICA
      </text>
    </svg>
  );
}
