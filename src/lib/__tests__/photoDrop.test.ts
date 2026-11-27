import { afterEach, describe, expect, it, vi } from 'vitest';
import { dropDelays, isMobileViewport } from '../photoDrop';

describe('dropDelays', () => {
  it('staggers every card by 0.3s on desktop', () => {
    expect(dropDelays(4, false)).toEqual([0, 0.3, 0.6, 0.9]);
  });

  it('batches cards in groups of three on mobile', () => {
    expect(dropDelays(6, true)).toEqual([0, 0.3, 0.6, 0.9, 1.2, 1.5]);
  });

  it('returns an empty list for no cards', () => {
    expect(dropDelays(0, true)).toEqual([]);
    expect(dropDelays(0, false)).toEqual([]);
  });
});

describe('isMobileViewport', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('is true when the 640px media query matches', () => {
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }));
    expect(isMobileViewport()).toBe(true);
  });

  it('is false without matchMedia', () => {
    vi.stubGlobal('matchMedia', undefined);
    expect(isMobileViewport()).toBe(false);
  });
});
