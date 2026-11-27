import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ALL_PRELOAD_IMAGES, CHAPTERS } from '../chapters';

describe('content configuration and local image manifest', () => {
  it('defines the 6 chapters with album titles and nav labels', () => {
    expect(CHAPTERS).toHaveLength(6);
    expect(CHAPTERS.map((c) => c.slug)).toEqual([
      'fede',
      'roma',
      'vaticano',
      'venezia',
      'tavola',
      'epilogo',
    ]);
    expect(CHAPTERS.map((c) => [c.title, c.navLabel])).toEqual([
      ['Nossa viagem pra Itália!', 'Início'],
      ['Roma', 'Roma'],
      ['Vaticano', 'Vaticano'],
      ['Veneza', 'Veneza'],
      ['Hora de comer!', 'Hora de comer!'],
      ['A surpresa', 'A surpresa'],
    ]);
  });

  it('ships 40 credited responsive images on disk with matching width descriptors', () => {
    const budget: Record<number, number> = { 640: 250_000, 1080: 600_000, 1600: 1_200_000 };
    const uniqueNames = new Set(
      ALL_PRELOAD_IMAGES.map((i) => i.src.match(/images\/(.*)-\d+\.webp$/)?.[1]),
    );
    expect(uniqueNames.size).toBe(40);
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
        expect(size, `${url} over budget`).toBeLessThan(budget[width] ?? 1_200_000);
      }
      totalBytes += statSync(resolve(process.cwd(), 'public', image.src.slice(1))).size;
    }
    expect(totalBytes).toBeLessThan(14_000_000);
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

    // no orphan files: every webp on disk appears in some srcSet
    const referenced = new Set(
      ALL_PRELOAD_IMAGES.flatMap((i) =>
        i.srcSet.split(',').map((e) => e.trim().split(' ')[0].replace('/images/', '')),
      ),
    );
    for (const f of onDisk.filter((f) => f.endsWith('.webp'))) {
      expect(referenced.has(f), `orphan ${f}`).toBe(true);
    }

    // each row's listed widths equal that photo's srcSet widths
    for (const row of rows) {
      const cells = row
        .split('|')
        .map((c) => c.trim())
        .filter(Boolean);
      const m = cells[0].match(/(.*)-\{([\d,]+)\}\.webp/) ?? cells[0].match(/(.*)-(\d+)\.webp/);
      expect(m, `unparsed row ${cells[0]}`).not.toBeNull();
      const name = m![1];
      const creditWidths = m![2]
        .split(',')
        .map(Number)
        .sort((a, b) => a - b);
      const img = ALL_PRELOAD_IMAGES.find((i) => i.src.includes(`/${name}-`));
      const setWidths = img!.srcSet
        .split(',')
        .map((e) => Number(e.trim().split(' ')[1].replace('w', '')))
        .sort((a, b) => a - b);
      expect(setWidths, `${name} widths`).toEqual(creditWidths);
    }
  });

  it('photo() builds srcSet strings and picks the largest src <= 1080', async () => {
    const { photo, PHOTO_SIZES } = await import('../chapters');
    expect(photo('x', PHOTO_SIZES.card)).toEqual({
      src: '/images/x-1080.webp',
      srcSet: '/images/x-640.webp 640w, /images/x-1080.webp 1080w, /images/x-1600.webp 1600w',
      sizes: '(max-width: 640px) 46vw, 440px',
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
    expect(PERSONAL_CONFIG.namesLine).toBe('Regina, Carmen, Brenda e Mario…');
    expect(PERSONAL_CONFIG.question).toBe('vocês topam conhecer a Itália com a gente?');
    expect(PERSONAL_CONFIG.questionHighlight).toBe('Itália');
    expect(PERSONAL_CONFIG.simLabel).toBe('Sim!!!');
    expect(PERSONAL_CONFIG.naoLabel).toBe('não…');
    expect(PERSONAL_CONFIG.simHint).toBe('↑ toca aqui, vai!');
    expect(PERSONAL_CONFIG.dodgeQuips).toEqual([
      'Ei, volta aqui!',
      'Tem carbonara, hein…',
      'A Nonna vai ficar triste',
      'Não vale fugir!',
      'Pensa no gelato…',
      'Esse botão tá quebrado',
    ]);
    expect(PERSONAL_CONFIG.stampLabel).toBe('APROVADO!');
    expect(PERSONAL_CONFIG.senderName).toBe('Bruno');
    expect(PERSONAL_CONFIG.totalDays).toBe(10);
    expect(PERSONAL_CONFIG.boardingPass.route).toBe('GRU → FCO');
    expect(PERSONAL_CONFIG.boardingPass.tagline).toBe('10 dias de Itália!');
    expect(PERSONAL_CONFIG.boardingPass.title).toBe('Cartão de embarque da família');
    expect(PERSONAL_CONFIG.boardingPass.rows).toEqual([
      { label: 'Quem vai', value: 'Regina, Carmen, Brenda e Mario' },
      { label: 'Ida', value: '18 de fevereiro' },
      { label: 'Roma + Vaticano', value: '19 a 25 de fevereiro' },
      { label: 'Veneza', value: '26 a 28 de fevereiro' },
      { label: 'Volta', value: '1º de março, em casa' },
    ]);
    expect(PERSONAL_CONFIG.boardingPass.footer).toBe('Arrumem as malas!');
    expect(PERSONAL_CONFIG.replayLabel).toBe('Ver o álbum de novo');
    expect(JSON.stringify(PERSONAL_CONFIG)).not.toMatch(
      /isabela|zamel|palermo|90 dias|casamento|napoli|amalfi|sicília|sicilia|leonardo|da vinci|vitruv/i,
    );
  });
});

describe('prayers', () => {
  it('are Portuguese-only with the four family lines', async () => {
    const { PRAYERS } = await import('../prayers');
    expect(PRAYERS).toEqual([
      { id: 'pater', text: 'Pai nosso, que estais nos céus…', source: 'Oração do Senhor' },
      { id: 'ave', text: 'Ave Maria, cheia de graça…', source: 'Ave-Maria' },
      { id: 'pace', text: 'Paz e bem!', source: 'São Francisco de Assis' },
      { id: 'paura', text: 'Não tenham medo!', source: 'São João Paulo II' },
    ]);
  });
});
