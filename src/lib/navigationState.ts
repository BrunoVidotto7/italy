import type { ChapterId } from '../content/chapters';

const EPILOGUE_UNLOCK_CHAPTER: ChapterId = 7;
const EPILOGUE_CHAPTER: ChapterId = 8;

/**
 * Unlocks Tavola VIII permanently once the reader reaches Palermo (Tavola VII) or the Epílogo (Tavola VIII).
 */
export function shouldUnlockEpilogue(activeChapter: ChapterId, alreadyUnlocked: boolean): boolean {
  return alreadyUnlocked || activeChapter >= EPILOGUE_UNLOCK_CHAPTER;
}

/**
 * Prevents premature jumping to Tavola VIII before the narrative reaches Palermo.
 */
export function canJumpToChapter(target: ChapterId, epilogueUnlocked: boolean): boolean {
  return target !== EPILOGUE_CHAPTER || epilogueUnlocked;
}
