import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ALL_PRELOAD_IMAGES, CHAPTERS } from '../chapters';

describe('content configuration and local image manifest', () => {
  it('defines all 6 chapters in Roman order with a spoiler-safe VI label', () => {
    expect(CHAPTERS).toHaveLength(6);
    expect(CHAPTERS.map((c) => c.roman)).toEqual(['I', 'II', 'III', 'IV', 'V', 'VI']);
    expect(CHAPTERS.map((c) => c.slug)).toEqual([
      'fede',
      'roma',
      'vaticano',
      'venezia',
      'tavola',
      'epilogo',
    ]);
    expect(CHAPTERS[5].navLabel).toBe('VI · Epílogo');
    expect(CHAPTERS.map((c) => c.navLabel)).toEqual([
      'I · Benvenuti',
      'II · Roma',
      'III · Vaticano',
      'IV · Venezia',
      'V · La Tavola',
      'VI · Epílogo',
    ]);
  });

  it('resolves every preloaded image path to a non-empty local WebP in public/', () => {
    expect(ALL_PRELOAD_IMAGES.length).toBe(10);
    for (const url of ALL_PRELOAD_IMAGES) {
      expect(url.startsWith('/images/')).toBe(true);
      const diskPath = resolve(process.cwd(), 'public', url.slice(1));
      expect(existsSync(diskPath), `missing ${diskPath}`).toBe(true);
      expect(statSync(diskPath).size).toBeGreaterThan(15_000);
    }
  });
});
