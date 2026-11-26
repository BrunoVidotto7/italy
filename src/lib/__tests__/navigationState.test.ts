import { describe, expect, it } from 'vitest';
import { canJumpToChapter, shouldUnlockEpilogue } from '../navigationState';

describe('navigationState spoiler protection', () => {
  it('blocks jumping to Tavola IX while epilogue is locked, allows I-VIII', () => {
    expect(canJumpToChapter(1, false)).toBe(true);
    expect(canJumpToChapter(8, false)).toBe(true);
    expect(canJumpToChapter(9, false)).toBe(false);
    expect(canJumpToChapter(9, true)).toBe(true);
  });

  it('unlocks epilogue permanently once chapter 8 or 9 is reached', () => {
    expect(shouldUnlockEpilogue(7, false)).toBe(false);
    expect(shouldUnlockEpilogue(8, false)).toBe(true);
    expect(shouldUnlockEpilogue(9, false)).toBe(true);
    expect(shouldUnlockEpilogue(2, true)).toBe(true);
  });
});
