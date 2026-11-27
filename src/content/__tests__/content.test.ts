import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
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

  it('ships 40 credited responsive images on disk with matching width descriptors', () => {
    const budget: Record<number, number> = { 640: 160_000, 1080: 320_000, 1600: 560_000 };
    expect(ALL_PRELOAD_IMAGES).toHaveLength(40);
    let totalBytes = 0;
    for (const image of ALL_PRELOAD_IMAGES) {
      const entries = image.srcSet.split(',').map((e) => e.trim());
      for (const entry of entries) {
        const [url, descriptor] = entry.split(' ');
        expect(url.endsWith('.webp')).toBe(true);
        expect(url).toContain(`-${descriptor.replace('w', '')}.webp`);
        const diskPath = resolve(process.cwd(), 'public', url.slice(1));
        expect(existsSync(diskPath), `missing ${diskPath}`).toBe(true);
        const size = statSync(diskPath).size;
        const width = Number(descriptor.replace('w', ''));
        expect(size, `${url} over budget`).toBeLessThan(budget[width] ?? 560_000);
      }
      totalBytes += statSync(resolve(process.cwd(), 'public', image.src.slice(1))).size;
    }
    expect(totalBytes).toBeLessThan(10_000_000);
  });

  it('each CREDITS row names a photo, has a non-empty author, an https URL and an allowed licence', () => {
    const credits = readFileSync(resolve(process.cwd(), 'public/images/CREDITS.md'), 'utf8');
    const allowed =
      /^(CC0 1\.0|CC BY \d\.\d|CC BY-SA \d\.\d|Pexels License|Unsplash License|Public Domain)$/;
    const usedNames = new Set(
      ALL_PRELOAD_IMAGES.map((i) => i.src.match(/images\/(.*)-\d+\.webp$/)?.[1]),
    );
    const rows = credits
      .split('\n')
      .filter((l) => l.startsWith('| ') && !l.includes('---') && !l.includes('| File'));
    expect(rows.length).toBe(40);
    for (const row of rows) {
      const cells = row
        .split('|')
        .map((c) => c.trim())
        .filter(Boolean);
      expect(cells.length).toBe(4);
      const name = cells[0].match(/(.*)-\{?\d/)?.[1] ?? cells[0];
      expect(
        usedNames.has(name.replace(/-\{.*\}\.webp|\.webp/g, '')),
        `unused credit ${cells[0]}`,
      ).toBe(true);
      expect(cells[1].length).toBeGreaterThan(0);
      expect(cells[2]).toMatch(/^https:\/\//);
      expect(cells[3]).toMatch(allowed);
    }
    const onDisk = readdirSync(resolve(process.cwd(), 'public/images'));
    for (const old of ['vaticano-piazza', 'vaticano-basilica']) {
      expect(onDisk.filter((f) => f.startsWith(old))).toHaveLength(0);
    }
    expect(onDisk.filter((f) => f === 'vaticano-sistina.webp')).toHaveLength(0);
  });

  it('photo() builds srcSet strings and picks the largest src <= 1080', async () => {
    const { photo, PHOTO_SIZES } = await import('../chapters');
    expect(photo('x', PHOTO_SIZES.card)).toEqual({
      src: '/images/x-1080.webp',
      srcSet: '/images/x-640.webp 640w, /images/x-1080.webp 1080w, /images/x-1600.webp 1600w',
      sizes: '(max-width: 640px) 46vw, 320px',
    });
    expect(photo('y', PHOTO_SIZES.wide, [640, 900])).toEqual({
      src: '/images/y-900.webp',
      srcSet: '/images/y-640.webp 640w, /images/y-900.webp 900w',
      sizes: PHOTO_SIZES.wide,
    });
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
