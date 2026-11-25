import { describe, expect, it } from 'vitest';
import { computeRunawayPosition } from '../runawayPosition';

function overlaps(
  a: { x: number; y: number; w: number; h: number },
  b: { x: number; y: number; w: number; h: number },
): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

describe('computeRunawayPosition', () => {
  it.each([
    { label: 'mobile 375px arena', arenaWidth: 327, arenaHeight: 220 },
    { label: 'desktop arena', arenaWidth: 640, arenaHeight: 240 },
  ])(
    'keeps Não strictly inside bounds and non-overlapping with Sim across 200 dodges ($label)',
    ({ arenaWidth, arenaHeight }) => {
      const buttonWidth = 110;
      const buttonHeight = 46;
      const padding = 12;
      const avoidMargin = 12;
      const avoidRect = {
        x: arenaWidth / 2 - 120,
        y: arenaHeight / 2 - 23,
        width: 110,
        height: 46,
      };
      let currentPos = { x: arenaWidth / 2 + 20, y: arenaHeight / 2 - 23 };

      for (let i = 0; i < 200; i += 1) {
        const next = computeRunawayPosition({
          arenaWidth,
          arenaHeight,
          buttonWidth,
          buttonHeight,
          avoidRect,
          currentPos,
          padding,
          avoidMargin,
          minMove: 48,
        });

        expect(Number.isFinite(next.x)).toBe(true);
        expect(Number.isFinite(next.y)).toBe(true);
        expect(next.x).toBeGreaterThanOrEqual(padding);
        expect(next.y).toBeGreaterThanOrEqual(padding);
        expect(next.x + buttonWidth).toBeLessThanOrEqual(arenaWidth - padding);
        expect(next.y + buttonHeight).toBeLessThanOrEqual(arenaHeight - padding);
        expect(
          overlaps(
            { x: next.x, y: next.y, w: buttonWidth, h: buttonHeight },
            {
              x: avoidRect.x - avoidMargin,
              y: avoidRect.y - avoidMargin,
              w: avoidRect.width + avoidMargin * 2,
              h: avoidRect.height + avoidMargin * 2,
            },
          ),
        ).toBe(false);
        expect(
          overlaps(
            { x: next.x, y: next.y, w: buttonWidth, h: buttonHeight },
            { x: avoidRect.x, y: avoidRect.y, w: avoidRect.width, h: avoidRect.height },
          ),
        ).toBe(false);

        currentPos = next;
      }
    },
  );

  it('falls back deterministically to the farthest non-overlapping corner or midpoint when random sampling saturates', () => {
    const arenaWidth = 327;
    const arenaHeight = 220;
    const buttonWidth = 110;
    const buttonHeight = 46;
    const padding = 12;
    const avoidMargin = 12;
    const avoidRect = { x: 44, y: 87, width: 110, height: 46 };
    const currentPos = { x: 180, y: 87 };

    // Constant RNG always samples inside avoidRect so all 40 random probes fail
    const next = computeRunawayPosition({
      arenaWidth,
      arenaHeight,
      buttonWidth,
      buttonHeight,
      avoidRect,
      currentPos,
      padding,
      avoidMargin,
      minMove: 48,
      rng: () => 0.35,
    });

    expect(next.x).toBeGreaterThanOrEqual(padding);
    expect(next.y).toBeGreaterThanOrEqual(padding);
    expect(next.x + buttonWidth).toBeLessThanOrEqual(arenaWidth - padding);
    expect(next.y + buttonHeight).toBeLessThanOrEqual(arenaHeight - padding);
    expect(
      overlaps(
        { x: next.x, y: next.y, w: buttonWidth, h: buttonHeight },
        {
          x: avoidRect.x - avoidMargin,
          y: avoidRect.y - avoidMargin,
          w: avoidRect.width + avoidMargin * 2,
          h: avoidRect.height + avoidMargin * 2,
        },
      ),
    ).toBe(false);
    expect(Math.hypot(next.x - currentPos.x, next.y - currentPos.y)).toBeGreaterThanOrEqual(48);
  });

  it('handles constrained tiny dimensions safely without NaN or escaping arena bounds', () => {
    const next = computeRunawayPosition({
      arenaWidth: 120,
      arenaHeight: 60,
      buttonWidth: 110,
      buttonHeight: 46,
      avoidRect: { x: 4, y: 6, width: 50, height: 40 },
      currentPos: { x: 5, y: 7 },
      padding: 12,
      avoidMargin: 12,
      minMove: 48,
    });

    expect(Number.isFinite(next.x)).toBe(true);
    expect(Number.isFinite(next.y)).toBe(true);
    expect(next.x).toBeGreaterThanOrEqual(0);
    expect(next.y).toBeGreaterThanOrEqual(0);
    expect(next.x + 110).toBeLessThanOrEqual(120);
    expect(next.y + 46).toBeLessThanOrEqual(60);
  });
});
