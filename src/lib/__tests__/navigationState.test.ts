import { describe, expect, it } from 'vitest';
import { canJumpToChapter, shouldUnlockEpilogue } from '../navigationState';

describe('navigationState spoiler protection', () => {
  it('blocks jumping to Tavola VIII while epilogue is locked, allows I-VII', () => {
    expect(canJumpToChapter(1, false)).toBe(true);
    expect(canJumpToChapter(7, false)).toBe(true);
    expect(canJumpToChapter(8, false)).toBe(false);
    expect(canJumpToChapter(8, true)).toBe(true);
  });

  it('unlocks epilogue permanently once chapter 7 or 8 is reached', () => {
    expect(shouldUnlockEpilogue(6, false)).toBe(false);
    expect(shouldUnlockEpilogue(7, false)).toBe(true);
    expect(shouldUnlockEpilogue(8, false)).toBe(true);
    expect(shouldUnlockEpilogue(2, true)).toBe(true);
  });
});
