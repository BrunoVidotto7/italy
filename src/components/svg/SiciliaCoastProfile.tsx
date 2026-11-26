import type { JSX } from 'react';

export type SiciliaPlaceId = 'cefalu' | 'zingaro' | 'scala';

export interface SiciliaCoastProfileProps {
  activePlace: SiciliaPlaceId;
}

const SCALA_TERRACES: readonly { readonly x: number; readonly y: number; readonly w: number }[] = [
  { x: 374, y: 122, w: 62 },
  { x: 382, y: 140, w: 72 },
  { x: 392, y: 158, w: 80 },
  { x: 404, y: 176, w: 86 },
  { x: 416, y: 194, w: 86 },
];

/**
 * Architectural & geological coastline elevation SVG comparing Sicily's three coastal studies:
 * Cefalu's La Rocca + Norman twin towers, Riserva dello Zingaro's cove, and Scala dei Turchi's white marl terraces.
 */
export function SiciliaCoastProfile({ activePlace }: SiciliaCoastProfileProps): JSX.Element {
  const strokeFor = (id: SiciliaPlaceId) => (activePlace === id ? '#9a5b1f' : '#2c2c2c');
  const widthFor = (id: SiciliaPlaceId) => (activePlace === id ? 1.55 : 1.05);
  const opacityFor = (id: SiciliaPlaceId) => (activePlace === id ? 1 : 0.42);

  return (
    <svg
      data-testid="sicilia-coast-svg"
      data-active-place={activePlace}
      viewBox="0 0 540 280"
      role="img"
      aria-label="Perfil costeiro e geológico esquemático das falésias e enseadas da Sicília"
      className="h-auto w-full select-none"
    >
      {/* Sea-level datum (dashed without js-draw-path so dasharray stays intact) */}
      <line
        x1={26}
        y1={206}
        x2={514}
        y2={206}
        stroke="#2c2c2c"
        strokeWidth={1.1}
        strokeDasharray="5 3"
      />
      <text
        x={30}
        y={221}
        fill="#595855"
        fontSize="8.5"
        fontFamily="var(--font-sans)"
        letterSpacing="0.08em"
      >
        NÍVEL DO MAR · 0,00 M
      </text>

      {/* Study 1: Cefalu — La Rocca limestone massif + Norman twin towers */}
      <g
        data-place="cefalu"
        data-highlighted={String(activePlace === 'cefalu')}
        style={{ opacity: opacityFor('cefalu'), transition: 'opacity 250ms ease' }}
      >
        <path
          d="M 40 206 L 54 114 L 94 74 L 122 114 L 132 164"
          fill="none"
          stroke={strokeFor('cefalu')}
          strokeWidth={widthFor('cefalu')}
          className="js-draw-path"
        />
        {/* Twin Norman cathedral towers & medieval coastal town */}
        <path
          d="M 118 206 V 138 L 125 126 L 132 138 V 206 M 132 158 H 146 V 206 M 146 206 V 138 L 153 126 L 160 138 V 206 M 160 176 L 176 184 V 206"
          fill="none"
          stroke={strokeFor('cefalu')}
          strokeWidth={widthFor('cefalu')}
          className="js-draw-path"
        />
        <circle cx={94} cy={74} r={2.2} fill={strokeFor('cefalu')} />
        <text
          x={108}
          y={58}
          textAnchor="middle"
          fill={strokeFor('cefalu')}
          fontSize="8.5"
          fontFamily="var(--font-sans)"
          letterSpacing="0.08em"
        >
          I. CEFALÙ · +268 M
        </text>
      </g>

      {/* Study 2: Riserva dello Zingaro — sculpted limestone cove */}
      <g
        data-place="zingaro"
        data-highlighted={String(activePlace === 'zingaro')}
        style={{ opacity: opacityFor('zingaro'), transition: 'opacity 250ms ease' }}
      >
        <path
          d="M 196 206 L 216 142 Q 238 124 252 166 Q 272 200 294 166 Q 312 126 334 150 L 350 206"
          fill="none"
          stroke={strokeFor('zingaro')}
          strokeWidth={widthFor('zingaro')}
          className="js-draw-path"
        />
        {/* Subtle coastal trail & pebble cove line */}
        <path
          d="M 226 168 Q 272 190 320 168"
          fill="none"
          stroke={strokeFor('zingaro')}
          strokeWidth={0.9}
          strokeDasharray="3 3"
        />
        <circle cx={236} cy={136} r={2.2} fill={strokeFor('zingaro')} />
        <text
          x={273}
          y={104}
          textAnchor="middle"
          fill={strokeFor('zingaro')}
          fontSize="8.5"
          fontFamily="var(--font-sans)"
          letterSpacing="0.08em"
        >
          II. ZINGARO · +120 M
        </text>
      </g>

      {/* Study 3: Scala dei Turchi — stepped white-marl amphitheater cliff */}
      <g
        data-place="scala"
        data-highlighted={String(activePlace === 'scala')}
        style={{ opacity: opacityFor('scala'), transition: 'opacity 250ms ease' }}
      >
        <path
          d="M 366 206 L 372 114 H 416 L 424 134 H 450 L 458 154 H 476 L 484 174 H 496 L 504 206"
          fill="none"
          stroke={strokeFor('scala')}
          strokeWidth={widthFor('scala')}
          className="js-draw-path"
        />
        {SCALA_TERRACES.map((step) => (
          <line
            key={`${step.x}-${step.y}`}
            x1={step.x}
            y1={step.y}
            x2={step.x + step.w}
            y2={step.y}
            stroke={strokeFor('scala')}
            strokeWidth={0.8}
            strokeOpacity={0.65}
          />
        ))}
        <circle cx={392} cy={114} r={2.2} fill={strokeFor('scala')} />
        <text
          x={435}
          y={96}
          textAnchor="middle"
          fill={strokeFor('scala')}
          fontSize="8.5"
          fontFamily="var(--font-sans)"
          letterSpacing="0.08em"
        >
          III. SCALA · +42 M
        </text>
      </g>

      {/* Bottom geological datum bar */}
      <g stroke="#595855" strokeWidth={0.9}>
        <line x1={40} y1={246} x2={504} y2={246} />
        <line x1={40} y1={240} x2={40} y2={252} />
        <line x1={504} y1={240} x2={504} y2={252} />
      </g>
      <text
        x={270}
        y={264}
        textAnchor="middle"
        fill="#595855"
        fontSize="8.5"
        fontFamily="var(--font-sans)"
        letterSpacing="0.1em"
      >
        PERFIL COSTEIRO · CALCÁRIO, ROCHA NORMANDA E MARGA BRANCA
      </text>
    </svg>
  );
}
