import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { CHAPTERS, CHAPTER_IMAGES } from '../../../content/chapters';
import { TavolaIIRoma } from '../TavolaIIRoma';

const ROMA = CHAPTERS[1];

describe('Tavola II (Roma)', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders TAVOLA II, Colosseum photograph, elevation SVG with drawable paths, and 3 order buttons', () => {
    const { container } = render(<TavolaIIRoma />);

    const section = container.querySelector('#roma');
    expect(section).toBeInTheDocument();
    expect(screen.getByText(/TAVOLA II/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: ROMA.italianTitle })).toBeInTheDocument();
    expect(screen.getByText(ROMA.coordinates)).toBeInTheDocument();
    expect(section?.textContent).not.toMatch(/zamel|isabela|2027|casamento/i);

    const photo = screen.getByRole('img', { name: /Coliseu/i });
    expect(photo).toHaveAttribute('src', CHAPTER_IMAGES.romaColosseum);
    expect(photo).toHaveClass('codex-photo');

    const svg = screen.getByTestId('colosseum-svg');
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute('data-active-order', 'dorico');
    expect(svg.querySelectorAll('.js-draw-path').length).toBeGreaterThan(0);

    const viewBoxParts = (svg.getAttribute('viewBox') ?? '').split(' ').map(Number);
    const viewBoxWidth = viewBoxParts[2] ?? 0;
    const rightMarginTexts = Array.from(svg.querySelectorAll('text')).filter((el) =>
      /(ÁTICO|CORÍNTIO|JÔNICO|DÓRICO)/i.test(el.textContent ?? ''),
    );
    expect(rightMarginTexts.length).toBe(4);
    for (const label of rightMarginTexts) {
      const labelX = Number(label.getAttribute('x'));
      expect(viewBoxWidth - labelX).toBeGreaterThanOrEqual(120);
    }

    const doricoBtn = screen.getByRole('button', { name: /I\. Dórico/i });
    const jonicoBtn = screen.getByRole('button', { name: /II\. Jônico/i });
    const corintioBtn = screen.getByRole('button', { name: /III\. Coríntio/i });

    expect(doricoBtn).toHaveAttribute('aria-pressed', 'true');
    expect(jonicoBtn).toHaveAttribute('aria-pressed', 'false');
    expect(corintioBtn).toHaveAttribute('aria-pressed', 'false');
  });

  it('switches active order on click, updates data-active-order, highlights tier, and shows Corinthian note', () => {
    render(<TavolaIIRoma />);

    const svg = screen.getByTestId('colosseum-svg');
    const doricoBtn = screen.getByRole('button', { name: /I\. Dórico/i });
    const jonicoBtn = screen.getByRole('button', { name: /II\. Jônico/i });
    const corintioBtn = screen.getByRole('button', { name: /III\. Coríntio/i });

    fireEvent.click(corintioBtn);

    expect(corintioBtn).toHaveAttribute('aria-pressed', 'true');
    expect(doricoBtn).toHaveAttribute('aria-pressed', 'false');
    expect(jonicoBtn).toHaveAttribute('aria-pressed', 'false');
    expect(svg).toHaveAttribute('data-active-order', 'corintio');

    const corinthianTier = svg.querySelector('[data-tier="corintio"]');
    expect(corinthianTier).toHaveAttribute('data-highlighted', 'true');

    const structuralNote = screen.getByTestId('roma-order-note');
    expect(structuralNote).toHaveTextContent(/Corínti[ao]/i);
    expect(structuralNote).toHaveTextContent(/terceiro pavimento|esbeltez|pilastras/i);

    fireEvent.click(jonicoBtn);
    expect(jonicoBtn).toHaveAttribute('aria-pressed', 'true');
    expect(corintioBtn).toHaveAttribute('aria-pressed', 'false');
    expect(svg).toHaveAttribute('data-active-order', 'jonico');
    expect(screen.getByTestId('roma-order-note')).toHaveTextContent(/Jônic[ao]/i);
  });

  it('renders Pantheon, Fontana di Trevi, and Trastevere gallery plates with interactive place selector', () => {
    render(<TavolaIIRoma />);

    const pantheonImg = screen.getByRole('img', { name: /Interior do Panteão/i });
    const treviImg = screen.getByRole('img', { name: /Fontana di Trevi/i });
    const trastevereImg = screen.getByRole('img', { name: /Trastevere/i });

    expect(pantheonImg).toHaveAttribute('src', CHAPTER_IMAGES.romaPantheon);
    expect(treviImg).toHaveAttribute('src', CHAPTER_IMAGES.romaTrevi);
    expect(trastevereImg).toHaveAttribute('src', CHAPTER_IMAGES.romaTrastevere);

    for (const img of [pantheonImg, treviImg, trastevereImg]) {
      expect(img).toHaveClass('codex-photo');
    }

    const note = screen.getByTestId('roma-place-note');
    expect(note).toHaveTextContent(/Panteão/i);

    const treviBtn = screen.getByRole('button', { name: /II\. Fontana di Trevi/i });
    fireEvent.click(treviBtn);
    expect(treviBtn).toHaveAttribute('aria-pressed', 'true');
    expect(note).toHaveTextContent(/Aqua Virgo|travertino/i);

    const trastevereBtn = screen.getByRole('button', { name: /III\. Trastevere/i });
    fireEvent.click(trastevereBtn);
    expect(trastevereBtn).toHaveAttribute('aria-pressed', 'true');
    expect(note).toHaveTextContent(/sampietrini|Tibre/i);
  });

  it('renders Pantheon geometric SVG, ledger, and toggles inscribed sphere overlay', () => {
    render(<TavolaIIRoma />);

    const ledger = screen.getByTestId('roma-pantheon-ledger');
    expect(ledger).toHaveTextContent(/43,3 m/i);
    expect(ledger).toHaveTextContent(/8,7 m/i);

    const pantheonSvg = screen.getByTestId('pantheon-svg');
    expect(pantheonSvg).toHaveAttribute('data-sphere', 'false');
    expect(pantheonSvg.querySelectorAll('.js-draw-path').length).toBeGreaterThan(0);

    const sphereBtn = screen.getByRole('button', { name: /Traçar Esfera Inscrita/i });
    expect(sphereBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByTestId('pantheon-sphere-note')).not.toBeInTheDocument();

    fireEvent.click(sphereBtn);
    expect(sphereBtn).toHaveAttribute('aria-pressed', 'true');
    expect(pantheonSvg).toHaveAttribute('data-sphere', 'true');
    expect(pantheonSvg.querySelector('[data-layer="inscribed-sphere"]')).toHaveAttribute(
      'data-visible',
      'true',
    );
    expect(screen.getByTestId('pantheon-sphere-note')).toHaveTextContent(/43,3 metros/i);

    fireEvent.click(sphereBtn);
    expect(sphereBtn).toHaveAttribute('aria-pressed', 'false');
    expect(pantheonSvg).toHaveAttribute('data-sphere', 'false');
    expect(screen.queryByTestId('pantheon-sphere-note')).not.toBeInTheDocument();
  });
});
