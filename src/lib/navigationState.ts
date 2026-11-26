import type { ChapterId } from '../content/chapters';

const EPILOGUE_UNLOCK_CHAPTER: ChapterId = 8;
const EPILOGUE_CHAPTER: ChapterId = 9;

/**
 * Unlocks Tavola IX permanently once the reader reaches Palermo (Tavola VIII) or the Epílogo (Tavola IX).
 */
export function shouldUnlockEpilogue(activeChapter: ChapterId, alreadyUnlocked: boolean): boolean {
  return alreadyUnlocked || activeChapter >= EPILOGUE_UNLOCK_CHAPTER;
}

/**
 * Prevents premature jumping to Tavola IX before the narrative reaches Palermo.
 */
export function canJumpToChapter(target: ChapterId, epilogueUnlocked: boolean): boolean {
  return target !== EPILOGUE_CHAPTER || epilogueUnlocked;
}
