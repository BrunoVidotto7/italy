import type { ChapterId } from '../content/chapters';

const EPILOGUE_UNLOCK_CHAPTER: ChapterId = 5;
const EPILOGUE_CHAPTER: ChapterId = 6;

/**
 * Unlocks Tavola VI permanently once the reader reaches La Tavola (Tavola V) or the Epílogo (Tavola VI).
 */
export function shouldUnlockEpilogue(activeChapter: ChapterId, alreadyUnlocked: boolean): boolean {
  return alreadyUnlocked || activeChapter >= EPILOGUE_UNLOCK_CHAPTER;
}

/**
 * Prevents premature jumping to Tavola VI before the narrative reaches La Tavola.
 */
export function canJumpToChapter(target: ChapterId, epilogueUnlocked: boolean): boolean {
  return target !== EPILOGUE_CHAPTER || epilogueUnlocked;
}
