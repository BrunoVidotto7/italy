import { describe, expect, it } from 'vitest';
import { LEONARDO_TEXTS } from '../../content/leonardoMargins';
import {
  breakLines,
  charJitter,
  createRng,
  estimateMaxChars,
  lineStyles,
  linePauseMs,
  writingDurations,
} from '../handwriting';

describe('createRng', () => {
  it('is deterministic per seed and returns values in [0, 1)', () => {
    const a = createRng(123);
    const b = createRng(123);
    const c = createRng(124);
    const seqA = Array.from({ length: 50 }, () => a());
    const seqB = Array.from({ length: 50 }, () => b());
    const seqC = Array.from({ length: 50 }, () => c());
    expect(seqA).toEqual(seqB);
    expect(seqA).not.toEqual(seqC);
    for (const v of seqA) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe('breakLines', () => {
  const text = LEONARDO_TEXTS.v1.it;

  it.each([1, 2, 4, 5])('never exceeds maxLines=%i and has no empty lines', (maxLines) => {
    for (let seed = 0; seed < 30; seed += 1) {
      const lines = breakLines(text, [18, 30], maxLines, createRng(seed));
      expect(lines.length).toBeGreaterThan(0);
      expect(lines.length).toBeLessThanOrEqual(maxLines);
      for (const line of lines) {
        expect(line.trim()).toBe(line);
        expect(line.length).toBeGreaterThan(0);
      }
    }
  });

  it('preserves word order (lines are a prefix of the text words)', () => {
    const words = text.split(' ');
    for (let seed = 0; seed < 30; seed += 1) {
      const out = breakLines(text, [12, 26], 5, createRng(seed)).join(' ').split(' ');
      expect(out).toEqual(words.slice(0, out.length));
    }
  });

  it('keeps all words when unlimited and respects the max target unless a word is longer', () => {
    const lines = breakLines(text, [16, 24], 0, createRng(9));
    expect(lines.join(' ')).toBe(text);
    for (const line of lines) {
      if (line.includes(' ')) expect(line.length).toBeLessThanOrEqual(24);
    }
  });

  it('produces irregular line lengths', () => {
    const lines = breakLines(text, [12, 30], 0, createRng(5));
    expect(new Set(lines.map((l) => l.length)).size).toBeGreaterThan(1);
  });
});

describe('line and char styles', () => {
  it('stay within the hand-made ranges', () => {
    const rng = createRng(77);
    for (const style of lineStyles(200, rng)) {
      expect(style.indentPct).toBeGreaterThanOrEqual(0);
      expect(style.indentPct).toBeLessThanOrEqual(12);
      expect(Math.abs(style.rotationDeg)).toBeLessThanOrEqual(1.4);
      expect(style.opacity).toBeGreaterThanOrEqual(0.55);
      expect(style.opacity).toBeLessThanOrEqual(0.97);
      expect(style.sizeFactor).toBeGreaterThanOrEqual(0.92);
      expect(style.sizeFactor).toBeLessThanOrEqual(1.07);
    }
    for (let i = 0; i < 200; i += 1) {
      const j = charJitter(rng);
      expect(Math.abs(j.dy)).toBeLessThanOrEqual(0.9);
      expect(Math.abs(j.rotationDeg)).toBeLessThanOrEqual(4);
      const pause = linePauseMs(rng);
      expect(pause).toBeGreaterThanOrEqual(150);
      expect(pause).toBeLessThanOrEqual(450);
    }
  });

  it('estimateMaxChars scales with width', () => {
    expect(estimateMaxChars(272, 26)).toBeGreaterThan(estimateMaxChars(136, 26));
    expect(estimateMaxChars(1, 26)).toBe(1);
  });
});

describe('writingDurations', () => {
  it('uses at least the minimum chars-per-second for short blocks', () => {
    const lines = ['ogni nostra cognizione', "principia da' sentimenti"];
    const durations = writingDurations(lines, 7, 17000);
    lines.forEach((line, i) => {
      expect(durations[i]).toBeLessThanOrEqual((line.length / 7) * 1000 + 1e-6);
      expect(durations[i]).toBeGreaterThan(0);
    });
  });

  it('speeds up long blocks so the total stays within maxTotalMs', () => {
    const lines = breakLines(LEONARDO_TEXTS.v1.it, [20, 30], 0, createRng(1));
    const durations = writingDurations(lines, 7, 17000);
    const total = durations.reduce((a, b) => a + b, 0);
    expect(total).toBeLessThanOrEqual(17000 + 1e-6);
    lines.forEach((line, i) =>
      expect(durations[i]).toBeLessThanOrEqual((line.length / 7) * 1000 + 1e-6),
    );
  });
});
