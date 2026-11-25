import type { JSX } from 'react';

export interface AmalfiContoursProps {
  showContours: boolean;
}

interface ContourBand {
  readonly elevation: '+240m' | '+160m' | '+80m' | '+0m';
  readonly primaryPath: string;
  readonly secondaryPath: string;
  readonly badgeX: number;
  readonly badgeY: number;
}

interface ContourVariantSpec {
  readonly testId: string;
  readonly viewBox: string;
  readonly className: string;
  readonly bands: readonly ContourBand[];
  readonly activeStrokeWidth: number;
  readonly idleStrokeWidth: number;
  readonly secondaryStrokeWidth: number;
  readonly badgeWidth: number;
  readonly badgeHeight: number;
  readonly badgeTextOffsetY: number;
  readonly badgeFontSize: string;
}

const DESKTOP_VARIANT: ContourVariantSpec = {
  testId: 'amalfi-contours-svg',
  viewBox: '0 0 800 420',
  className: 'pointer-events-none hidden h-full w-full select-none md:block',
  activeStrokeWidth: 1.6,
  idleStrokeWidth: 1,
  secondaryStrokeWidth: 0.85,
  badgeWidth: 54,
  badgeHeight: 16,
  badgeTextOffsetY: 11,
  badgeFontSize: '9.5',
  bands: [
    {
      elevation: '+240m',
      primaryPath: 'M 24 72 Q 190 42 380 86 T 776 62',
      secondaryPath: 'M 24 94 Q 210 68 410 108 T 776 86',
      badgeX: 714,
      badgeY: 42,
    },
    {
      elevation: '+160m',
      primaryPath: 'M 24 162 Q 210 124 410 176 T 776 146',
      secondaryPath: 'M 24 188 Q 230 156 440 198 T 776 174',
      badgeX: 714,
      badgeY: 126,
    },
    {
      elevation: '+80m',
      primaryPath: 'M 24 256 Q 240 218 460 268 T 776 238',
      secondaryPath: 'M 24 282 Q 260 250 490 292 T 776 266',
      badgeX: 714,
      badgeY: 218,
    },
    {
      elevation: '+0m',
      primaryPath: 'M 24 352 Q 280 322 520 360 T 776 340',
      secondaryPath: 'M 24 378 Q 300 354 550 382 T 776 368',
      badgeX: 714,
      badgeY: 320,
    },
  ],
};

const MOBILE_VARIANT: ContourVariantSpec = {
  testId: 'amalfi-contours-mobile-svg',
  viewBox: '0 0 360 1440',
  className: 'pointer-events-none block h-full w-full select-none md:hidden',
  activeStrokeWidth: 1.8,
  idleStrokeWidth: 1.1,
  secondaryStrokeWidth: 0.95,
  badgeWidth: 62,
  badgeHeight: 20,
  badgeTextOffsetY: 14,
  badgeFontSize: '12',
  bands: [
    {
      elevation: '+240m',
      primaryPath: 'M 12 164 Q 105 124 190 176 T 348 152',
      secondaryPath: 'M 12 194 Q 115 158 205 204 T 348 182',
      badgeX: 286,
      badgeY: 126,
    },
    {
      elevation: '+160m',
      primaryPath: 'M 12 524 Q 100 478 195 536 T 348 508',
      secondaryPath: 'M 12 556 Q 115 516 210 564 T 348 540',
      badgeX: 286,
      badgeY: 482,
    },
    {
      elevation: '+80m',
      primaryPath: 'M 12 894 Q 110 850 205 908 T 348 880',
      secondaryPath: 'M 12 926 Q 120 886 220 936 T 348 912',
      badgeX: 286,
      badgeY: 854,
    },
    {
      elevation: '+0m',
      primaryPath: 'M 12 1274 Q 120 1236 225 1284 T 348 1262',
      secondaryPath: 'M 12 1304 Q 130 1272 240 1312 T 348 1294',
      badgeX: 286,
      badgeY: 1236,
    },
  ],
};

function ContourOverlaySvg({
  spec,
  showContours,
}: {
  spec: ContourVariantSpec;
  showContours: boolean;
}): JSX.Element {
  const strokeColor = showContours ? '#9a5b1f' : '#2c2c2c';
  const primaryOpacity = showContours ? 0.92 : 0.2;
  const secondaryOpacity = showContours ? 0.48 : 0.1;

  return (
    <svg
      data-testid={spec.testId}
      data-contours={String(showContours)}
      viewBox={spec.viewBox}
      role="img"
      aria-label="Mapa de curvas de nível topográficas da Costa Amalfitana"
      className={spec.className}
    >
      {spec.bands.map((band) => (
        <g key={band.elevation}>
          <path
            d={band.primaryPath}
            fill="none"
            stroke={strokeColor}
            strokeOpacity={primaryOpacity}
            strokeWidth={showContours ? spec.activeStrokeWidth : spec.idleStrokeWidth}
            className="js-draw-path"
          />
          <path
            d={band.secondaryPath}
            fill="none"
            stroke={strokeColor}
            strokeOpacity={secondaryOpacity}
            strokeWidth={spec.secondaryStrokeWidth}
            strokeDasharray="4 4"
            className="js-draw-path"
          />
        </g>
      ))}

      {showContours && (
        <g data-layer="elevation-labels">
          {spec.bands.map((band) => (
            <g key={`label-${band.elevation}`}>
              <rect
                x={band.badgeX}
                y={band.badgeY}
                width={spec.badgeWidth}
                height={spec.badgeHeight}
                rx={2}
                fill="#d8cbb8"
                fillOpacity={0.92}
                stroke="#9a5b1f"
                strokeWidth={0.8}
              />
              <text
                x={band.badgeX + spec.badgeWidth / 2}
                y={band.badgeY + spec.badgeTextOffsetY}
                textAnchor="middle"
                fill="#2c2c2c"
                fontSize={spec.badgeFontSize}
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

/**
 * Topographic contour overlay SVGs tracing Amalfi limestone cliff elevations
 * from +240m coastal ridges down to sea level (+0m) across desktop horizontal
 * triptych and mobile vertical stacked layouts.
 */
export function AmalfiContours({ showContours }: AmalfiContoursProps): JSX.Element {
  return (
    <>
      <ContourOverlaySvg spec={DESKTOP_VARIANT} showContours={showContours} />
      <ContourOverlaySvg spec={MOBILE_VARIANT} showContours={showContours} />
    </>
  );
}
