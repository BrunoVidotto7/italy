import type { JSX } from 'react';

interface ItineraryNode {
  readonly id: string;
  readonly x: number;
  readonly coordinates: string;
  readonly title: string;
  readonly detail: string;
  readonly isEndpoint: boolean;
}

const ITINERARY_NODES: readonly ItineraryNode[] = [
  {
    id: 'roma-vaticano',
    x: 134,
    coordinates: '41°54′N · 12°27′E',
    title: 'I. ROMA & VATICANO',
    detail: '(8 DIAS · 18–25 FEV)',
    isEndpoint: false,
  },
  {
    id: 'veneza',
    x: 368,
    coordinates: '45°26′N · 12°20′E',
    title: 'II. VENEZA',
    detail: '(4 DIAS · 26 FEV–1º MAR)',
    isEndpoint: false,
  },
  {
    id: 'fevereiro-2027',
    x: 572,
    coordinates: 'ESCALA 1:1',
    title: 'FEVEREIRO 2027',
    detail: '· 12 DIAS NA ITÁLIA',
    isEndpoint: true,
  },
];

const ROUTE_Y = 84;

/**
 * Architectural ochre itinerary schematic tracing the 12-day family journey
 * across Rome & Vatican (8 days) and Venice (4 days), February–March 2027.
 */
export function ItinerarySchematic(): JSX.Element {
  return (
    <svg
      data-testid="itinerary-schematic-svg"
      viewBox="0 0 680 184"
      role="img"
      aria-label="Itinerário: I. Roma e Vaticano por 8 dias, II. Veneza por 4 dias, de 18 de fevereiro a 1º de março de 2027"
      className="h-auto w-full select-none"
    >
      {/* Subtle architectural drafting horizon */}
      <line
        x1={48}
        y1={ROUTE_Y}
        x2={632}
        y2={ROUTE_Y}
        stroke="#ffedd7"
        strokeOpacity={0.16}
        strokeWidth={0.8}
      />

      {/* Primary ochre itinerary axis */}
      <line
        x1={134}
        y1={ROUTE_Y}
        x2={572}
        y2={ROUTE_Y}
        stroke="#d49653"
        strokeWidth={1.6}
        className="js-draw-path"
      />

      {/* Curved trajectory arcs linking phases */}
      <path
        d={`M 134 ${ROUTE_Y} Q 251 34 368 ${ROUTE_Y}`}
        fill="none"
        stroke="#d49653"
        strokeOpacity={0.65}
        strokeWidth={1.1}
        strokeDasharray="4 4"
        className="js-draw-path"
      />
      <path
        d={`M 368 ${ROUTE_Y} Q 470 34 572 ${ROUTE_Y}`}
        fill="none"
        stroke="#d49653"
        strokeOpacity={0.65}
        strokeWidth={1.1}
        strokeDasharray="4 4"
        className="js-draw-path"
      />

      {/* Route coordinate nodes */}
      {ITINERARY_NODES.map((node) => (
        <g key={node.id}>
          <line
            x1={node.x}
            y1={ROUTE_Y + 12}
            x2={node.x}
            y2={ROUTE_Y + 28}
            stroke="#d49653"
            strokeOpacity={0.5}
            strokeWidth={0.9}
          />
          <circle
            cx={node.x}
            cy={ROUTE_Y}
            r={node.isEndpoint ? 11 : 9}
            fill="#292622"
            stroke="#d49653"
            strokeWidth={1.25}
            className="js-draw-path"
          />
          {node.isEndpoint ? (
            <path
              d={`M ${node.x} ${ROUTE_Y - 5} L ${node.x + 5} ${ROUTE_Y} L ${node.x} ${ROUTE_Y + 5} L ${node.x - 5} ${ROUTE_Y} Z`}
              fill="#d49653"
            />
          ) : (
            <circle cx={node.x} cy={ROUTE_Y} r={3.5} fill="#d49653" />
          )}

          <text
            x={node.x}
            y={24}
            textAnchor="middle"
            fill="#ffedd7"
            fillOpacity={0.56}
            fontSize="8.5"
            fontFamily="var(--font-sans)"
            letterSpacing="0.1em"
          >
            {node.coordinates}
          </text>

          <text
            x={node.x}
            y={132}
            textAnchor="middle"
            fill="#ffedd7"
            fontSize="10.5"
            fontWeight="500"
            fontFamily="var(--font-sans)"
            letterSpacing="0.06em"
          >
            <tspan x={node.x} dy="0">
              {node.title}{' '}
            </tspan>
            <tspan x={node.x} dy="18" fill="#d49653" fontSize="10">
              {node.detail}
            </tspan>
          </text>
        </g>
      ))}
    </svg>
  );
}
