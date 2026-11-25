import type { JSX } from 'react';

export interface AmalfiContoursProps {
  showContours: boolean;
}

interface ContourBand {
  readonly elevation: '+240m' | '+160m' | '+80m' | '+0m';
  readonly primaryPath: string;
  readonly secondaryPath: string;
  readonly labelX: number;
  readonly labelY: number;
}

const CONTOUR_BANDS: readonly ContourBand[] = [
  {
    elevation: '+240m',
    primaryPath: 'M 24 72 Q 190 42 380 86 T 776 62',
    secondaryPath: 'M 24 94 Q 210 68 410 108 T 776 86',
    labelX: 764,
    labelY: 54,
  },
  {
    elevation: '+160m',
    primaryPath: 'M 24 162 Q 210 124 410 176 T 776 146',
    secondaryPath: 'M 24 188 Q 230 156 440 198 T 776 174',
    labelX: 764,
    labelY: 138,
  },
  {
    elevation: '+80m',
    primaryPath: 'M 24 256 Q 240 218 460 268 T 776 238',
    secondaryPath: 'M 24 282 Q 260 250 490 292 T 776 266',
    labelX: 764,
    labelY: 230,
  },
  {
    elevation: '+0m',
    primaryPath: 'M 24 352 Q 280 322 520 360 T 776 340',
    secondaryPath: 'M 24 378 Q 300 354 550 382 T 776 368',
    labelX: 764,
    labelY: 332,
  },
];

/**
 * Topographic contour overlay SVG tracing Amalfi limestone cliff elevations
 * from +240m coastal ridges down to sea level (+0m).
 */
export function AmalfiContours({ showContours }: AmalfiContoursProps): JSX.Element {
  const strokeColor = showContours ? '#9a5b1f' : '#2c2c2c';
  const primaryOpacity = showContours ? 0.92 : 0.2;
  const secondaryOpacity = showContours ? 0.48 : 0.1;

  return (
    <svg
      data-testid="amalfi-contours-svg"
      data-contours={String(showContours)}
      viewBox="0 0 800 420"
      role="img"
      aria-label="Mapa de curvas de nível topográficas da Costa Amalfitana"
      className="pointer-events-none h-full w-full select-none"
    >
      {CONTOUR_BANDS.map((band) => (
        <g key={band.elevation}>
          <path
            d={band.primaryPath}
            fill="none"
            stroke={strokeColor}
            strokeOpacity={primaryOpacity}
            strokeWidth={showContours ? 1.6 : 1}
            className="js-draw-path"
          />
          <path
            d={band.secondaryPath}
            fill="none"
            stroke={strokeColor}
            strokeOpacity={secondaryOpacity}
            strokeWidth={0.85}
            strokeDasharray="4 4"
            className="js-draw-path"
          />
        </g>
      ))}

      {showContours && (
        <g data-layer="elevation-labels">
          {CONTOUR_BANDS.map((band) => (
            <g key={`label-${band.elevation}`}>
              <rect
                x={band.labelX - 50}
                y={band.labelY - 12}
                width={54}
                height={16}
                rx={2}
                fill="#d8cbb8"
                fillOpacity={0.92}
                stroke="#9a5b1f"
                strokeWidth={0.8}
              />
              <text
                x={band.labelX - 23}
                y={band.labelY - 1}
                textAnchor="middle"
                fill="#2c2c2c"
                fontSize="9.5"
                fontWeight="600"
                fontFamily="var(--font-sans)"
                letterSpacing="0.06em"
              >
                {band.elevation}
              </text>
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
