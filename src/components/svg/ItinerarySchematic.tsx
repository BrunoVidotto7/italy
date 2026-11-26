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
    id: 'roma-veneza-napoli',
    x: 134,
    coordinates: '41°54′N · 45°26′N · 40°51′N',
    title: 'I. ROMA & VENEZA & NAPOLI',
    detail: '(15 DIAS)',
    isEndpoint: false,
  },
  {
    id: 'palermo',
    x: 368,
    coordinates: '38°07′N · 13°21′E',
    title: 'II. PALERMO, SICÍLIA',
    detail: '(MORADA)',
    isEndpoint: false,
  },
  {
    id: 'marco-2027',
    x: 572,
    coordinates: 'ESCALA 1:1',
    title: 'MARÇO 2027',
    detail: '· 90 DIAS NA ITÁLIA',
    isEndpoint: true,
  },
];

const ROUTE_Y = 84;

/**
 * Architectural ochre itinerary schematic tracing the 90-day journey across
 * Rome, Venice & Naples (15 days) and Palermo, Sicily starting March 2027.
 */
export function ItinerarySchematic(): JSX.Element {
  return (
    <svg
      data-testid="itinerary-schematic-svg"
      viewBox="0 0 680 184"
      role="img"
      aria-label="Diagrama esquemático do itinerário na Itália: I. Roma, Veneza e Napoli por 15 dias, II. Palermo na Sicília como morada, totalizando 90 dias a partir de março de 2027"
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
