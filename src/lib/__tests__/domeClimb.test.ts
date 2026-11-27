import { describe, expect, it } from 'vitest';
import { DOME_STAGES, DOME_TOTAL_STEPS, nextStageIndex } from '../domeClimb';

describe('DOME_STAGES', () => {
  it('is strictly ascending, starts at 0 and ends at DOME_TOTAL_STEPS', () => {
    expect(DOME_STAGES[0].steps).toBe(0);
    expect(DOME_STAGES[DOME_STAGES.length - 1].steps).toBe(DOME_TOTAL_STEPS);
    for (let i = 1; i < DOME_STAGES.length; i += 1) {
      expect(DOME_STAGES[i].steps).toBeGreaterThan(DOME_STAGES[i - 1].steps);
    }
  });
});

describe('nextStageIndex', () => {
  it('advances and clamps at the last stage', () => {
    expect(nextStageIndex(0)).toBe(1);
    expect(nextStageIndex(DOME_STAGES.length - 1)).toBe(DOME_STAGES.length - 1);
    let i = 0;
    for (let n = 0; n < 10; n += 1) i = nextStageIndex(i);
    expect(i).toBe(DOME_STAGES.length - 1);
  });
});
