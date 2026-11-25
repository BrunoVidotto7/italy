import type { JSX } from 'react';

export type ClassicalOrder = 'dorico' | 'jonico' | 'corintio';

export interface ColosseumElevationProps {
  activeOrder: ClassicalOrder;
}

interface TierSpec {
  readonly id: ClassicalOrder;
  readonly roman: 'I' | 'II' | 'III';
  readonly label: string;
  readonly heightLabel: string;
  readonly yTop: number;
  readonly yBottom: number;
  readonly archTop: number;
}

const ARCH_BAY_COUNT = 7;
const BAY_START_X = 68;
const BAY_WIDTH = 46;

const TIERS: readonly TierSpec[] = [
  {
    id: 'corintio',
    roman: 'III',
    label: 'Coríntio',
    heightLabel: '11,55 m',
    yTop: 84,
    yBottom: 150,
    archTop: 98,
  },
  {
    id: 'jonico',
    roman: 'II',
    label: 'Jônico',
    heightLabel: '11,85 m',
    yTop: 150,
    yBottom: 218,
    archTop: 164,
  },
  {
    id: 'dorico',
    roman: 'I',
    label: 'Dórico',
    heightLabel: '10,50 m',
    yTop: 218,
    yBottom: 288,
    archTop: 232,
  },
];

const COLUMN_X_POSITIONS: readonly number[] = Array.from(
  { length: ARCH_BAY_COUNT + 1 },
  (_, index) => BAY_START_X + index * BAY_WIDTH,
);

const BAY_INDICES: readonly number[] = Array.from(
  { length: ARCH_BAY_COUNT },
  (_, index) => index,
);

function renderCapital(order: ClassicalOrder, x: number, y: number, stroke: string): JSX.Element {
  if (order === 'dorico') {
    return (
      <path
        d={`M ${x - 4} ${y} H ${x + 4} M ${x - 3} ${y + 3} H ${x + 3}`}
        stroke={stroke}
        strokeWidth={1.1}
        fill="none"
      />
    );
  }

  if (order === 'jonico') {
    return (
      <g stroke={stroke} strokeWidth={1} fill="none">
        <circle cx={x - 3.2} cy={y + 2} r={1.8} />
        <circle cx={x + 3.2} cy={y + 2} r={1.8} />
        <line x1={x - 3.5} y1={y} x2={x + 3.5} y2={y} />
      </g>
    );
  }

  return (
    <path
      d={`M ${x - 4.5} ${y} L ${x - 2.5} ${y + 6} H ${x + 2.5} L ${x + 4.5} ${y} Z M ${x - 4} ${y + 2.5} H ${x + 4}`}
      stroke={stroke}
      strokeWidth={1}
      fill="none"
    />
  );
}

function TierElevation({
  tier,
  isHighlighted,
}: {
  tier: TierSpec;
  isHighlighted: boolean;
}): JSX.Element {
  const stroke = isHighlighted ? '#9a5b1f' : '#2c2c2c';
  const strokeWidth = isHighlighted ? 1.6 : 1;
  const fillTint = isHighlighted ? 'rgba(212, 150, 83, 0.16)' : 'none';
  const tierHeight = tier.yBottom - tier.yTop;
  const archSpan = BAY_WIDTH - 14;
  const archRadius = archSpan / 2;
  const totalWidth = ARCH_BAY_COUNT * BAY_WIDTH;
  const tickX = BAY_START_X + totalWidth + 24;

  return (
    <g
      data-tier={tier.id}
      data-highlighted={isHighlighted ? 'true' : 'false'}
      className="transition-opacity duration-300"
    >
      <rect
        x={BAY_START_X}
        y={tier.yTop}
        width={totalWidth}
        height={tierHeight}
        fill={fillTint}
        stroke={stroke}
        strokeWidth={strokeWidth}
        className="js-draw-path"
      />

      {/* Entablature cornice line */}
      <line
        x1={BAY_START_X - 8}
        y1={tier.yTop + 6}
        x2={BAY_START_X + totalWidth + 8}
        y2={tier.yTop + 6}
        stroke={stroke}
        strokeWidth={strokeWidth}
        className="js-draw-path"
      />

      {/* Arched bays */}
      {BAY_INDICES.map((bayIndex) => {
        const bayLeft = BAY_START_X + bayIndex * BAY_WIDTH + 7;
        const archCenterY = tier.archTop + archRadius;
        const archPath = [
          `M ${bayLeft} ${tier.yBottom}`,
          `V ${archCenterY}`,
          `A ${archRadius} ${archRadius} 0 0 1 ${bayLeft + archSpan} ${archCenterY}`,
          `V ${tier.yBottom}`,
        ].join(' ');

        return (
          <path
            key={`${tier.id}-arch-${bayIndex}`}
            d={archPath}
            fill="none"
            stroke={stroke}
            strokeWidth={strokeWidth}
            className="js-draw-path"
          />
        );
      })}

      {/* Engaged columns & classical capitals */}
      {COLUMN_X_POSITIONS.map((colX) => (
        <g key={`${tier.id}-col-${colX}`}>
          <line
            x1={colX}
            y1={tier.yTop + 10}
            x2={colX}
            y2={tier.yBottom}
            stroke={stroke}
            strokeWidth={strokeWidth}
            className="js-draw-path"
          />
          {renderCapital(tier.id, colX, tier.yTop + 8, stroke)}
        </g>
      ))}

      {/* Dimension ticks on the right margin */}
      <g opacity={isHighlighted ? 1 : 0.45}>
        <line
          x1={tickX - 5}
          y1={tier.yTop + 2}
          x2={tickX + 5}
          y2={tier.yTop + 2}
          stroke={stroke}
          strokeWidth={1}
        />
        <line
          x1={tickX}
          y1={tier.yTop + 2}
          x2={tickX}
          y2={tier.yBottom - 2}
          stroke={stroke}
          strokeWidth={1}
          strokeDasharray={isHighlighted ? undefined : '2 2'}
        />
        <line
          x1={tickX - 5}
          y1={tier.yBottom - 2}
          x2={tickX + 5}
          y2={tier.yBottom - 2}
          stroke={stroke}
          strokeWidth={1}
        />
        <text
          x={tickX + 10}
          y={(tier.yTop + tier.yBottom) / 2 - 2}
          fill={stroke}
          fontSize="9"
          fontFamily="var(--font-sans)"
          letterSpacing="0.08em"
        >
          {tier.roman} · {tier.label.toUpperCase()}
        </text>
        <text
          x={tickX + 10}
          y={(tier.yTop + tier.yBottom) / 2 + 10}
          fill={isHighlighted ? '#9a5b1f' : '#595855'}
          fontSize="8.5"
          fontFamily="var(--font-sans)"
        >
          {tier.heightLabel}
        </text>
      </g>
    </g>
  );
}

/**
 * Architectural elevation SVG of the Flavian Amphitheatre (Colosseum) detailing
 * the three superimposed classical orders and attic storey.
 */
export function ColosseumElevation({ activeOrder }: ColosseumElevationProps): JSX.Element {
  const totalWidth = ARCH_BAY_COUNT * BAY_WIDTH;

  return (
    <svg
      data-testid="colosseum-svg"
      data-active-order={activeOrder}
      viewBox="0 0 490 326"
      role="img"
      aria-label="Diagrama de elevação arquitetônica do Anfiteatro Flaviano destacando as três ordens clássicas"
      className="h-auto w-full select-none"
    >
      {/* Subtle blueprint ground datum and vertical axis lines */}
      <line
        x1={36}
        y1={296}
        x2={456}
        y2={296}
        stroke="#2c2c2c"
        strokeWidth={1.2}
        className="js-draw-path"
      />
      <line
        x1={BAY_START_X}
        y1={288}
        x2={BAY_START_X + totalWidth}
        y2={288}
        stroke="#2c2c2c"
        strokeWidth={1.2}
        className="js-draw-path"
      />

      {/* Attic storey crowning the three arched orders */}
      <g data-tier="atico">
        <rect
          x={BAY_START_X}
          y={40}
          width={totalWidth}
          height={44}
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1}
          className="js-draw-path"
        />
        <line
          x1={BAY_START_X - 10}
          y1={36}
          x2={BAY_START_X + totalWidth + 10}
          y2={36}
          stroke="#2c2c2c"
          strokeWidth={1.3}
          className="js-draw-path"
        />
        {BAY_INDICES.map((bayIndex) => {
          const cx = BAY_START_X + bayIndex * BAY_WIDTH + BAY_WIDTH / 2;
          return (
            <g key={`attic-bay-${bayIndex}`}>
              <rect
                x={cx - 7}
                y={52}
                width={14}
                height={18}
                fill="none"
                stroke="#2c2c2c"
                strokeWidth={0.9}
                className="js-draw-path"
              />
              <line
                x1={BAY_START_X + bayIndex * BAY_WIDTH}
                y1={40}
                x2={BAY_START_X + bayIndex * BAY_WIDTH}
                y2={84}
                stroke="#2c2c2c"
                strokeWidth={0.9}
                className="js-draw-path"
              />
            </g>
          );
        })}
        <text
          x={BAY_START_X + totalWidth + 34}
          y={64}
          fill="#595855"
          fontSize="8.5"
          fontFamily="var(--font-sans)"
          letterSpacing="0.08em"
        >
          ÁTICO · COROAMENTO
        </text>
      </g>

      {/* Three superimposed classical arched tiers */}
      {TIERS.map((tier) => (
        <TierElevation
          key={tier.id}
          tier={tier}
          isHighlighted={activeOrder === tier.id}
        />
      ))}

      {/* Footer scale annotation */}
      <text
        x={BAY_START_X}
        y={314}
        fill="#595855"
        fontSize="8.5"
        fontFamily="var(--font-sans)"
        letterSpacing="0.1em"
      >
        ALTURA TOTAL DA FACHADA: 48,5 M · TRAVERTINO DE TIVOLI
      </text>
    </svg>
  );
}
