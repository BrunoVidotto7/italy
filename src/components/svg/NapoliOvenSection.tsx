import type { JSX } from 'react';

export type RitualStepId = 'fermentacao' | 'forno' | 'perfeicao' | 'mesa';

export interface NapoliOvenSectionProps {
  activeStep: RitualStepId;
}

const CONVECTION_ARCS: readonly string[] = [
  'M 142 150 Q 230 96 318 150',
  'M 166 150 Q 230 112 294 150',
];

/**
 * Architectural cross-section SVG of a low-vault Neapolitan wood-fired brick oven
 * in Vesuvian volcanic stone, highlighting convection and hearth states per ritual step.
 */
export function NapoliOvenSection({ activeStep }: NapoliOvenSectionProps): JSX.Element {
  const isHeatActive = activeStep === 'forno' || activeStep === 'perfeicao';
  const isDoughActive = activeStep === 'fermentacao' || activeStep === 'perfeicao';

  return (
    <svg
      data-testid="napoli-oven-svg"
      data-active-step={activeStep}
      viewBox="0 0 460 300"
      role="img"
      aria-label="Corte arquitetônico do forno a lenha napolitano em pedra vulcânica"
      className="h-auto w-full select-none"
    >
      {/* Ground datum */}
      <line
        x1={42}
        y1={244}
        x2={418}
        y2={244}
        stroke="#2c2c2c"
        strokeWidth={1.2}
        className="js-draw-path"
      />

      {/* Masonry base piers and supporting vault */}
      <g data-layer="base-masonry">
        <rect
          x={88}
          y={168}
          width={26}
          height={76}
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.1}
          className="js-draw-path"
        />
        <rect
          x={346}
          y={168}
          width={26}
          height={76}
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.1}
          className="js-draw-path"
        />
        <path
          d="M 114 218 Q 230 180 346 218"
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.1}
          className="js-draw-path"
        />
      </g>

      {/* Refractory Vesuvian hearth bed */}
      <rect
        x={82}
        y={156}
        width={296}
        height={12}
        fill={isHeatActive ? 'rgba(212, 150, 83, 0.22)' : 'rgba(44, 44, 44, 0.05)'}
        stroke={isHeatActive ? '#9a5b1f' : '#2c2c2c'}
        strokeWidth={1.2}
        className="js-draw-path"
      />

      {/* Exterior brick shell & chimney flue */}
      <g data-layer="oven-cupola">
        <path
          d="M 86 156 Q 94 74 202 68 L 202 26"
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.2}
          className="js-draw-path"
        />
        <path
          d="M 374 156 Q 366 74 258 68 L 258 26"
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.2}
          className="js-draw-path"
        />
        <line
          x1={196}
          y1={26}
          x2={264}
          y2={26}
          stroke="#2c2c2c"
          strokeWidth={1.1}
          className="js-draw-path"
        />

        {/* Inner low-profile dome curve */}
        <path
          d="M 106 156 Q 114 96 230 92 Q 346 96 354 156"
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.25}
          className="js-draw-path"
        />

        {/* Arched oven mouth profile */}
        <path
          d="M 284 156 V 134 Q 302 120 320 134 V 156"
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1}
          className="js-draw-path"
        />
      </g>

      {/* Thermal convection arcs (dashed without js-draw-path so dasharray is preserved) */}
      <g
        data-layer="thermal-convection"
        style={{ opacity: isHeatActive ? 1 : 0.3, transition: 'opacity 300ms ease' }}
      >
        {CONVECTION_ARCS.map((arcD) => (
          <path
            key={arcD}
            d={arcD}
            fill="none"
            stroke="#9a5b1f"
            strokeWidth={1.2}
            strokeDasharray="4 3"
          />
        ))}
        <path
          d="M 122 156 Q 134 136 146 156 M 128 156 Q 134 144 140 156"
          fill="none"
          stroke="#d49653"
          strokeWidth={1.2}
        />
      </g>

      {/* Resting / baking dough silhouette on refractory hearth */}
      <path
        d="M 188 156 L 193 148 Q 230 144 267 148 L 272 156"
        fill={isDoughActive ? 'rgba(212, 150, 83, 0.35)' : 'none'}
        stroke={isDoughActive ? '#9a5b1f' : '#2c2c2c'}
        strokeWidth={isDoughActive ? 1.4 : 0.9}
      />

      {/* Callout annotations */}
      <text
        x={84}
        y={58}
        fill="#595855"
        fontSize="8.5"
        fontFamily="var(--font-sans)"
        letterSpacing="0.08em"
      >
        ABÓBADA BAIXA
      </text>
      <text
        x={270}
        y={42}
        fill="#595855"
        fontSize="8.5"
        fontFamily="var(--font-sans)"
        letterSpacing="0.08em"
      >
        CHAMINÉ
      </text>
      <text
        x={230}
        y={228}
        textAnchor="middle"
        fill={isHeatActive ? '#9a5b1f' : '#595855'}
        fontSize="8.5"
        fontFamily="var(--font-sans)"
        letterSpacing="0.08em"
      >
        LASTRO DO VESÚVIO · {activeStep === 'forno' ? '485°C RADIANTES' : 'PEDRA VULCÂNICA'}
      </text>

      {/* Span dimension bar */}
      <g stroke="#595855" strokeWidth={0.9}>
        <line x1={106} y1={266} x2={354} y2={266} />
        <line x1={106} y1={260} x2={106} y2={272} />
        <line x1={354} y1={260} x2={354} y2={272} />
      </g>
      <text
        x={230}
        y={284}
        textAnchor="middle"
        fill="#595855"
        fontSize="8.5"
        fontFamily="var(--font-sans)"
        letterSpacing="0.1em"
      >
        DIÂMETRO INTERNO · 120 CM · CÚPULA BAIXA · 45 CM
      </text>
    </svg>
  );
}
