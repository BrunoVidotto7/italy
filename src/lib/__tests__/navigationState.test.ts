import { describe, expect, it } from 'vitest';
import { canJumpToChapter, shouldUnlockEpilogue } from '../navigationState';

describe('navigationState spoiler protection', () => {
  it('blocks jumping to Tavola VI while epilogue is locked, allows I-V', () => {
    expect(canJumpToChapter(1, false)).toBe(true);
    expect(canJumpToChapter(5, false)).toBe(true);
    expect(canJumpToChapter(6, false)).toBe(false);
    expect(canJumpToChapter(6, true)).toBe(true);
  });

  it('unlocks epilogue permanently once chapter 5 or 6 is reached', () => {
    expect(shouldUnlockEpilogue(4, false)).toBe(false);
    expect(shouldUnlockEpilogue(5, false)).toBe(true);
    expect(shouldUnlockEpilogue(6, false)).toBe(true);
    expect(shouldUnlockEpilogue(2, true)).toBe(true);
  });
});
