import { afterEach, describe, expect, it, vi } from 'vitest';
import { prefersReducedMotion } from '../reducedMotion';

describe('prefersReducedMotion', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns true when matchMedia matches (prefers-reduced-motion: reduce)', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
      })),
    );

    expect(prefersReducedMotion()).toBe(true);
  });

  it('returns false when matchMedia does not match or is unavailable', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockImplementation(() => ({
        matches: false,
      })),
    );
    expect(prefersReducedMotion()).toBe(false);

    vi.stubGlobal('matchMedia', undefined);
    expect(prefersReducedMotion()).toBe(false);
  });
});
