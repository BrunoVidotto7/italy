import { existsSync, readFileSync, statSync } from 'node:fs';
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

  it('ships 34 credited local WebP images within the size budget', () => {
    const credits = readFileSync(resolve(process.cwd(), 'public/images/CREDITS.md'), 'utf8');
    expect(ALL_PRELOAD_IMAGES).toHaveLength(34);
    for (const url of ALL_PRELOAD_IMAGES) {
      expect(url.startsWith('/images/')).toBe(true);
      const diskPath = resolve(process.cwd(), 'public', url.slice(1));
      expect(existsSync(diskPath), `missing ${diskPath}`).toBe(true);
      const size = statSync(diskPath).size;
      expect(size).toBeGreaterThan(15_000);
      expect(size).toBeLessThan(400_000);
      expect(credits, `no credit for ${url}`).toContain(url.replace('/images/', ''));
    }
    const totalBytes = ALL_PRELOAD_IMAGES.reduce(
      (sum, url) => sum + statSync(resolve(process.cwd(), 'public', url.slice(1))).size,
      0,
    );
    expect(totalBytes).toBeLessThan(6_000_000);
  });

  it('each CREDITS row has a non-empty author, an https URL and an allowed licence', () => {
    const credits = readFileSync(resolve(process.cwd(), 'public/images/CREDITS.md'), 'utf8');
    const allowed =
      /^(CC0 1\.0|CC BY \d\.\d|CC BY-SA \d\.\d|Pexels License|Unsplash License|Public Domain)$/;
    const rows = credits
      .split('\n')
      .filter((l) => l.startsWith('| ') && !l.includes('---') && !l.includes('| File'));
    expect(rows.length).toBe(34);
    for (const row of rows) {
      const cells = row
        .split('|')
        .map((c) => c.trim())
        .filter(Boolean);
      expect(cells.length).toBe(4);
      expect(cells[1].length).toBeGreaterThan(0);
      expect(cells[2]).toMatch(/^https:\/\//);
      expect(cells[3]).toMatch(allowed);
    }
  });
});

describe('personal reveal config (family edition)', () => {
  it('carries the verbatim family trip data and no forbidden words', async () => {
    const { PERSONAL_CONFIG } = await import('../personal');
    expect(PERSONAL_CONFIG.travellers).toEqual(['Regina', 'Carmen', 'Brenda', 'Mario']);
    expect(PERSONAL_CONFIG.greeting).toBe('Regina, Carmen, Brenda e Mario,');
    expect(PERSONAL_CONFIG.senderName).toBe('Bruno');
    expect(PERSONAL_CONFIG.dateRange).toBe('19 a 28 de fevereiro de 2027');
    expect(PERSONAL_CONFIG.flights).toBe(
      'Sai de São Paulo em 18 de fevereiro · volta a São Paulo em 1º de março',
    );
    expect(PERSONAL_CONFIG.totalDays).toBe(10);
    expect(PERSONAL_CONFIG.phases[0].label).toBe('Roma & Vaticano · 7 dias (19–25 fev)');
    expect(PERSONAL_CONFIG.phases[1].label).toBe('Veneza · 3 dias (26–28 fev)');
    expect(PERSONAL_CONFIG.inviteQuestion).toBe('Vocês topam conhecer a Itália com a gente?');
    expect(PERSONAL_CONFIG.dodgeFootnotes.length).toBeGreaterThanOrEqual(6);
    expect(PERSONAL_CONFIG.approvalStampLabel).toBe('VIAGGIO APPROVATO');
    expect(PERSONAL_CONFIG.projectTitle).toBe('ITALIA IN FAMIGLIA · 10 GIORNI');
    expect(JSON.stringify(PERSONAL_CONFIG)).not.toMatch(
      /isabela|zamel|palermo|90 dias|casamento|napoli|amalfi|sicília|sicilia|leonardo|da vinci|vitruv/i,
    );
  });
});
