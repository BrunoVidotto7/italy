import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CHAPTERS, CHAPTER_IMAGES } from '../../../content/chapters';
import { TREVI_WISHES } from '../../../lib/treviWishes';
import { TavolaIIRoma } from '../TavolaIIRoma';

function stubReducedMotion(reduced: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)' ? reduced : false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
}

const ROMA = CHAPTERS[1];

describe('Tavola II (Roma)', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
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
    expect(photo).toHaveAttribute('src', CHAPTER_IMAGES.romaColosseum.src);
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

  it('renders six gallery places selectable with postcard frames', () => {
    render(<TavolaIIRoma />);

    for (const label of [
      /I\. Panteão/i,
      /II\. Fontana di Trevi/i,
      /III\. Trastevere/i,
      /IV\. Santa Maria Maggiore/i,
      /V\. São João de Latrão/i,
      /VI\. Santa Maria in Trastevere/i,
    ]) {
      const btn = screen.getByRole('button', { name: label });
      fireEvent.click(btn);
      expect(btn).toHaveAttribute('aria-pressed', 'true');
    }

    expect(
      screen.getAllByRole('img', { name: /Panteão|Fontana|Trastevere|Latrão|Maggiore/i }).length,
    ).toBeGreaterThanOrEqual(6);
    const { container } = render(<TavolaIIRoma />);
    expect(container.querySelectorAll('figure.polaroid').length).toBe(6);
    const selected = container.querySelectorAll("figure.polaroid[data-selected='true']");
    expect(selected.length).toBe(1);
  });

  it('shows a wish in the live region under reduced motion when the coin is tossed', () => {
    stubReducedMotion(true);
    render(<TavolaIIRoma />);
    fireEvent.click(screen.getByRole('button', { name: /II\. Fontana di Trevi/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Jogue a moeda' }));
    const live = screen.getByText(/Desejo:/);
    expect(TREVI_WISHES.some((w) => live.textContent?.includes(w))).toBe(true);
  });

  it('disables the coin button while an animation is in flight', () => {
    stubReducedMotion(false);
    render(<TavolaIIRoma />);
    fireEvent.click(screen.getByRole('button', { name: /II\. Fontana di Trevi/i }));
    const btn = screen.getByRole('button', { name: 'Jogue a moeda' });
    fireEvent.click(btn);
    fireEvent.click(btn);
    expect(btn).toBeDisabled();
  });

  it('renders Pantheon geometric SVG, ledger, and toggles inscribed sphere overlay', () => {
    render(<TavolaIIRoma />);

    const ledger = screen.getByTestId('roma-pantheon-ledger');
    expect(ledger).toHaveTextContent(/43,3 m/i);

    const pantheonSvg = screen.getByTestId('pantheon-svg');
    expect(pantheonSvg).toHaveAttribute('data-sphere', 'false');
    expect(pantheonSvg.querySelectorAll('.js-draw-path').length).toBeGreaterThan(0);

    const sphereBtn = screen.getByRole('button', { name: /Revelar a esfera escondida/i });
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
