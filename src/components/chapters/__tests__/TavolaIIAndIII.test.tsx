import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { CHAPTERS, CHAPTER_IMAGES } from '../../../content/chapters';
import { TavolaIIRoma } from '../TavolaIIRoma';
import { TavolaIIIFirenze } from '../TavolaIIIFirenze';

const ROMA = CHAPTERS[1];
const FIRENZE = CHAPTERS[2];

describe('Tavola II (Roma) & Tavola III (Florença)', () => {
  afterEach(() => {
    cleanup();
  });

  describe('TavolaIIRoma', () => {
    it('renders TAVOLA II, Colosseum photograph, elevation SVG with drawable paths, and 3 order buttons', () => {
      const { container } = render(<TavolaIIRoma />);

      const section = container.querySelector('#roma');
      expect(section).toBeInTheDocument();
      expect(screen.getByText(/TAVOLA II/i)).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: ROMA.italianTitle })).toBeInTheDocument();
      expect(screen.getByText(ROMA.coordinates)).toBeInTheDocument();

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
  });

  describe('TavolaIIIFirenze', () => {
    it('renders TAVOLA III, Florence Duomo photograph, ruled ledger, and Brunelleschi dome SVG in fachada view', () => {
      const { container } = render(<TavolaIIIFirenze />);

      const section = container.querySelector('#firenze');
      expect(section).toBeInTheDocument();
      expect(screen.getByText(/TAVOLA III/i)).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: FIRENZE.italianTitle })).toBeInTheDocument();
      expect(screen.getByText(FIRENZE.coordinates)).toBeInTheDocument();

      const photo = screen.getByRole('img', { name: /Santa Maria del Fiore|Duomo de Florença/i });
      expect(photo).toHaveAttribute('src', CHAPTER_IMAGES.firenzeDuomo);
      expect(photo).toHaveClass('codex-photo');

      const svg = screen.getByTestId('brunelleschi-svg');
      expect(svg).toBeInTheDocument();
      expect(svg).toHaveAttribute('data-view', 'fachada');
      expect(svg.querySelectorAll('.js-draw-path').length).toBeGreaterThan(0);

      const toggleBtn = screen.getByRole('button', { name: /Corte Estrutural \/ Fachada/i });
      expect(toggleBtn).toHaveAttribute('aria-pressed', 'false');

      expect(screen.getByTestId('firenze-ledger')).toBeInTheDocument();
      expect(screen.queryByTestId('spina-pesce-annotation')).not.toBeInTheDocument();
    });

    it('toggles between fachada and corte views and reveals spina pesce double-shell annotation', () => {
      render(<TavolaIIIFirenze />);

      const svg = screen.getByTestId('brunelleschi-svg');
      const toggleBtn = screen.getByRole('button', { name: /Corte Estrutural \/ Fachada/i });

      fireEvent.click(toggleBtn);

      expect(toggleBtn).toHaveAttribute('aria-pressed', 'true');
      expect(svg).toHaveAttribute('data-view', 'corte');

      const annotation = screen.getByTestId('spina-pesce-annotation');
      expect(annotation).toBeInTheDocument();
      expect(annotation).toHaveTextContent(/spina pesce/i);
      expect(annotation).toHaveTextContent(/casca dupla|dupla casca/i);

      const cutGroup = svg.querySelector('[data-layer="corte-estrutural"]');
      expect(cutGroup).toHaveAttribute('data-visible', 'true');

      fireEvent.click(toggleBtn);
      expect(toggleBtn).toHaveAttribute('aria-pressed', 'false');
      expect(svg).toHaveAttribute('data-view', 'fachada');
      expect(screen.queryByTestId('spina-pesce-annotation')).not.toBeInTheDocument();
    });

    it('renders Michelangelo David study with local WebP plate and toggles optical correction metrics', () => {
      render(<TavolaIIIFirenze />);

      const davidImg = screen.getByRole('img', { name: /David de Michelangelo/i });
      expect(davidImg).toHaveAttribute('src', CHAPTER_IMAGES.firenzeDavid);
      expect(davidImg).toHaveClass('codex-photo');

      expect(
        screen.getByRole('heading', { name: /David — A Proporção Pensada para o Olhar/i }),
      ).toBeInTheDocument();

      const studyBtn = screen.getByRole('button', { name: /Estudo de Correção Óptica/i });
      expect(studyBtn).toHaveAttribute('aria-pressed', 'false');
      expect(screen.queryByTestId('david-proportion-note')).not.toBeInTheDocument();

      fireEvent.click(studyBtn);

      expect(studyBtn).toHaveAttribute('aria-pressed', 'true');
      const note = screen.getByTestId('david-proportion-note');
      expect(note).toHaveTextContent(/5,17 m/i);
      expect(note).toHaveTextContent(/Cabeça e Mão Direita/i);
      expect(note).toHaveTextContent(/Contrapposto/i);

      fireEvent.click(studyBtn);
      expect(studyBtn).toHaveAttribute('aria-pressed', 'false');
      expect(screen.queryByTestId('david-proportion-note')).not.toBeInTheDocument();
    });
  });
});
