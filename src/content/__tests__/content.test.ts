import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ALL_PRELOAD_IMAGES, CHAPTERS } from '../chapters';
import { PERSONAL_CONFIG } from '../personal';

describe('content configuration and local image manifest', () => {
  it('defines all 8 chapters in Roman order with a spoiler-safe VIII label and no firenze', () => {
    expect(CHAPTERS).toHaveLength(8);
    expect(CHAPTERS.map((c) => c.roman)).toEqual([
      'I',
      'II',
      'III',
      'IV',
      'V',
      'VI',
      'VII',
      'VIII',
    ]);
    expect(CHAPTERS.some((c) => c.slug === 'firenze')).toBe(false);
    expect(CHAPTERS[7].navLabel).toBe('VIII · Epílogo');
    expect(CHAPTERS[7].navLabel.toLowerCase()).not.toContain('zamel');
  });

  it('contains Bruno and Zamel personal reveal values verbatim without Firenze references', () => {
    expect(PERSONAL_CONFIG.recipientName).toBe('Isabela');
    expect(PERSONAL_CONFIG.recipientNickname).toBe('Zamel');
    expect(PERSONAL_CONFIG.senderName).toBe('Bruno Vidotto');
    expect(PERSONAL_CONFIG.startDate).toBe('Março 2027');
    expect(PERSONAL_CONFIG.totalDays).toBe(90);
    expect(PERSONAL_CONFIG.phases[0].label).toBe('Roma & Veneza & Napoli · 15 dias');
    expect(PERSONAL_CONFIG.dodgeFootnotes.length).toBeGreaterThanOrEqual(6);
    expect(PERSONAL_CONFIG.closingQuote).toContain('Roma');
    expect(PERSONAL_CONFIG.closingQuote).toContain('Palermo');
    const serialized = JSON.stringify(PERSONAL_CONFIG);
    expect(serialized).not.toMatch(/firenze|floren|brunelleschi|david/i);
  });

  it('resolves every preloaded image path to a non-empty local WebP in public/', () => {
    expect(ALL_PRELOAD_IMAGES.length).toBe(24);
    for (const url of ALL_PRELOAD_IMAGES) {
      expect(url.startsWith('/images/')).toBe(true);
      const diskPath = resolve(process.cwd(), 'public', url.slice(1));
      expect(existsSync(diskPath), `missing ${diskPath}`).toBe(true);
      expect(statSync(diskPath).size).toBeGreaterThan(15_000);
    }
  });
});
