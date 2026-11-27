import { describe, expect, it } from 'vitest';
import { pickWishIndex, TREVI_WISHES } from '../treviWishes';

describe('pickWishIndex', () => {
  it('returns 0 on first pick when random yields 0', () => {
    expect(pickWishIndex(null, () => 0)).toBe(0);
  });

  it('never repeats the previous index', () => {
    expect(pickWishIndex(0, () => 0)).not.toBe(0);
  });

  it('stays in range and never repeats consecutively over 200 chained picks', () => {
    let prev: number | null = null;
    for (let i = 0; i < 200; i += 1) {
      const next = pickWishIndex(prev, Math.random);
      expect(next).toBeGreaterThanOrEqual(0);
      expect(next).toBeLessThan(TREVI_WISHES.length);
      expect(next).not.toBe(prev);
      prev = next;
    }
  });
});
