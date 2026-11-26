import type { JSX } from 'react';

export interface PantheonSectionProps {
  showSphere: boolean;
}

const COFFER_RING_RADII: readonly { readonly rx: number; readonly y: number }[] = [
  { rx: 102, y: 120 },
  { rx: 88, y: 98 },
  { rx: 68, y: 78 },
  { rx: 44, y: 61 },
];

const COFFER_RIB_X: readonly number[] = [180, 212, 308, 340];

/**
 * Geometric cross-section SVG of Rome's cylindrical rotunda and coffered dome
 * with an open zenithal oculus and toggleable inscribed 1:1 sphere overlay.
 */
export function PantheonSection({ showSphere }: PantheonSectionProps): JSX.Element {
  return (
    <svg
      data-testid="pantheon-svg"
      data-sphere={String(showSphere)}
      viewBox="0 0 520 316"
      role="img"
      aria-label="Corte geométrico esquemático da rotunda e esfera inscrita da cúpula romana"
      className="h-auto w-full select-none"
    >
      {/* Floor datum baseline */}
      <line
        x1={44}
        y1={264}
        x2={454}
        y2={264}
        stroke="#2c2c2c"
        strokeWidth={1.3}
        className="js-draw-path"
      />

      {/* Heavy cylindrical drum masonry walls */}
      <g data-layer="rotunda-walls">
        <rect
          x={118}
          y={144}
          width={30}
          height={120}
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.15}
          className="js-draw-path"
        />
        <rect
          x={372}
          y={144}
          width={30}
          height={120}
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.15}
          className="js-draw-path"
        />

        {/* Interior columnar wall niches & cornice datum */}
        <line
          x1={118}
          y1={202}
          x2={148}
          y2={202}
          stroke="#2c2c2c"
          strokeWidth={0.95}
          className="js-draw-path"
        />
        <line
          x1={372}
          y1={202}
          x2={402}
          y2={202}
          stroke="#2c2c2c"
          strokeWidth={0.95}
          className="js-draw-path"
        />
        <line
          x1={114}
          y1={144}
          x2={406}
          y2={144}
          stroke="#2c2c2c"
          strokeWidth={1.1}
          className="js-draw-path"
        />
        <line
          x1={148}
          y1={152}
          x2={372}
          y2={152}
          stroke="#2c2c2c"
          strokeWidth={0.9}
          className="js-draw-path"
        />

        {/* Central sanctuary niche axis */}
        <path
          d="M 234 264 V 214 A 26 26 0 0 1 286 214 V 264"
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1}
          className="js-draw-path"
        />
      </g>

      {/* Stepped exterior compression rings & hemispherical inner dome with oculus */}
      <g data-layer="coffered-dome">
        {/* Exterior stepped buttress profile */}
        <path
          d="M 118 144 V 104 H 136 V 86 H 160 V 70 H 192 V 56 L 240 46"
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.15}
          className="js-draw-path"
        />
        <path
          d="M 402 144 V 104 H 384 V 86 H 360 V 70 H 328 V 56 L 280 46"
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.15}
          className="js-draw-path"
        />

        {/* Interior hemispherical dome curve leaving the 8.7 m oculus opening */}
        <path
          d="M 148 152 A 112 112 0 0 1 240 42"
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.3}
          className="js-draw-path"
        />
        <path
          d="M 372 152 A 112 112 0 0 0 280 42"
          fill="none"
          stroke="#2c2c2c"
          strokeWidth={1.3}
          className="js-draw-path"
        />

        {/* Concentric coffer ring steps & radial meridian ribs */}
        {COFFER_RING_RADII.map((ring) => (
          <line
            key={`ring-${ring.y}`}
            x1={260 - ring.rx}
            y1={ring.y}
            x2={260 + ring.rx}
            y2={ring.y}
            stroke="#2c2c2c"
            strokeWidth={0.8}
            className="js-draw-path"
          />
        ))}
        {COFFER_RIB_X.map((rx) => (
          <path
            key={`rib-${rx}`}
            d={`M ${rx} 142 Q 260 88 ${260 + (rx - 260) * 0.35} 48`}
            fill="none"
            stroke="#2c2c2c"
            strokeWidth={0.75}
            className="js-draw-path"
          />
        ))}

        {/* Zenithal oculus opening ring */}
        <line
          x1={240}
          y1={42}
          x2={280}
          y2={42}
          stroke="#d49653"
          strokeWidth={1.5}
          className="js-draw-path"
        />
      </g>

      {/* Right-hand height scale gauge */}
      <g stroke="#595855" strokeWidth={0.9}>
        <line x1={432} y1={42} x2={432} y2={264} />
        <line x1={426} y1={42} x2={438} y2={42} />
        <line x1={426} y1={152} x2={438} y2={152} />
        <line x1={426} y1={264} x2={438} y2={264} />
      </g>
      <text
        x={444}
        y={155}
        fill="#595855"
        fontSize="8.5"
        fontFamily="var(--font-sans)"
        letterSpacing="0.08em"
      >
        H = 43,3 M
      </text>

      {/* Toggleable inscribed 1:1 sphere & zenithal solar shaft (dashed lines omit js-draw-path) */}
      <g
        data-layer="inscribed-sphere"
        data-visible={String(showSphere)}
        style={{ opacity: showSphere ? 1 : 0, transition: 'opacity 320ms ease' }}
      >
        <circle
          cx={260}
          cy={152}
          r={112}
          fill="rgba(212, 150, 83, 0.1)"
          stroke="#9a5b1f"
          strokeWidth={1.2}
          strokeDasharray="5 3"
        />
        <line
          x1={148}
          y1={152}
          x2={372}
          y2={152}
          stroke="#9a5b1f"
          strokeWidth={0.95}
          strokeDasharray="3 3"
        />
        <line
          x1={260}
          y1={40}
          x2={260}
          y2={264}
          stroke="#9a5b1f"
          strokeWidth={0.95}
          strokeDasharray="3 3"
        />
        {/* Solar beam descending from the open oculus */}
        <polygon
          points="240,42 280,42 356,264 316,264"
          fill="#d49653"
          fillOpacity={0.18}
        />
        <line
          x1={240}
          y1={42}
          x2={316}
          y2={264}
          stroke="#d49653"
          strokeWidth={0.9}
          strokeDasharray="4 3"
        />
        <line
          x1={280}
          y1={42}
          x2={356}
          y2={264}
          stroke="#d49653"
          strokeWidth={0.9}
          strokeDasharray="4 3"
        />
        <circle cx={260} cy={152} r={2.5} fill="#9a5b1f" />
        <text
          x={260}
          y={26}
          textAnchor="middle"
          fill="#9a5b1f"
          fontSize="8.5"
          fontFamily="var(--font-sans)"
          letterSpacing="0.08em"
        >
          ÓCULO ZENITAL · 8,7 M
        </text>
        <text
          x={260}
          y={166}
          textAnchor="middle"
          fill="#9a5b1f"
          fontSize="8.5"
          fontFamily="var(--font-sans)"
          letterSpacing="0.08em"
        >
          Ø = H = 43,3 M · ESFERA INSCRITA
        </text>
      </g>

      {/* Bottom span dimension bar */}
      <g stroke="#595855" strokeWidth={0.9}>
        <line x1={148} y1={282} x2={372} y2={282} />
        <line x1={148} y1={276} x2={148} y2={288} />
        <line x1={372} y1={276} x2={372} y2={288} />
      </g>
      <text
        x={260}
        y={301}
        textAnchor="middle"
        fill="#595855"
        fontSize="8.5"
        fontFamily="var(--font-sans)"
        letterSpacing="0.1em"
      >
        ROTUNDA ROMANA · CONCRETO ALIGEIRADO · ESFERA PERFEITA 1:1
      </text>
    </svg>
  );
}
