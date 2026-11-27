import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { CHAPTERS, CHAPTER_IMAGES } from '../../../content/chapters';
import { TavolaIVVenezia } from '../TavolaIVVenezia';

const VENEZIA = CHAPTERS[3];

describe('TavolaIVVenezia', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders TAVOLA IV with Grand Canal, 3 landmark plates, foundation & Rialto SVGs, and spoiler-free copy', () => {
    const { container } = render(<TavolaIVVenezia />);

    const section = container.querySelector('#venezia');
    expect(section).toBeInTheDocument();
    expect(section?.className).toContain('--color-parchment');
    expect(screen.getByText(/TAVOLA IV/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: VENEZIA.italianTitle })).toBeInTheDocument();
    expect(screen.getByText(VENEZIA.coordinates)).toBeInTheDocument();
    expect(section?.textContent).not.toMatch(/zamel|isabela|2027|casamento/i);

    const photo = screen.getByRole('img', { name: /Grande Canal em Veneza/i });
    expect(photo).toHaveAttribute('src', CHAPTER_IMAGES.veneziaCanal);
    expect(photo).toHaveClass('codex-photo');

    const sanMarcoImg = screen.getByRole('img', { name: /Palazzo Ducale/i });
    const rialtoImg = screen.getByRole('img', { name: /Ponte di Rialto/i });
    const calliImg = screen.getByRole('img', { name: /Canal silencioso/i });

    expect(sanMarcoImg).toHaveAttribute('src', CHAPTER_IMAGES.veneziaSanMarco);
    expect(rialtoImg).toHaveAttribute('src', CHAPTER_IMAGES.veneziaRialto);
    expect(calliImg).toHaveAttribute('src', CHAPTER_IMAGES.veneziaCalli);

    for (const img of [sanMarcoImg, rialtoImg, calliImg]) {
      expect(img).toHaveClass('codex-photo');
    }

    const foundationSvg = screen.getByTestId('venice-foundation-svg');
    expect(foundationSvg).toBeInTheDocument();
    expect(foundationSvg).toHaveAttribute('data-submerged', 'false');
    expect(foundationSvg.querySelectorAll('.js-draw-path').length).toBeGreaterThan(0);

    const rialtoSvg = screen.getByTestId('rialto-svg');
    expect(rialtoSvg).toBeInTheDocument();
    expect(rialtoSvg).toHaveAttribute('data-thrust', 'false');
    expect(rialtoSvg.querySelectorAll('.js-draw-path').length).toBeGreaterThan(0);

    expect(screen.getByTestId('venezia-rialto-ledger')).toHaveTextContent(/12\.000 estacas/i);
    expect(screen.getByRole('button', { name: /Ver Abaixo da Linha d'Água/i })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(screen.queryByTestId('venezia-submerged-note')).not.toBeInTheDocument();
  });

  it('toggles submerged pilings, landmark selector, and Rialto thrust lines cleanly', () => {
    render(<TavolaIVVenezia />);

    const foundationSvg = screen.getByTestId('venice-foundation-svg');
    const submergedBtn = screen.getByRole('button', { name: /Ver Abaixo da Linha d'Água/i });

    fireEvent.click(submergedBtn);
    expect(submergedBtn).toHaveAttribute('aria-pressed', 'true');
    expect(foundationSvg).toHaveAttribute('data-submerged', 'true');
    expect(screen.getByTestId('venezia-submerged-note')).toHaveTextContent(/lariço/i);

    fireEvent.click(submergedBtn);
    expect(submergedBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByTestId('venezia-submerged-note')).not.toBeInTheDocument();

    const placeNote = screen.getByTestId('venezia-place-note');
    expect(placeNote).toHaveTextContent(/San Marco/i);

    const rialtoPlaceBtn = screen.getByRole('button', { name: /II\. Ponte di Rialto/i });
    fireEvent.click(rialtoPlaceBtn);
    expect(rialtoPlaceBtn).toHaveAttribute('aria-pressed', 'true');
    expect(placeNote).toHaveTextContent(/Antonio da Ponte|28,8 metros/i);

    const calliPlaceBtn = screen.getByRole('button', { name: /III\. Calli & Canais/i });
    fireEvent.click(calliPlaceBtn);
    expect(calliPlaceBtn).toHaveAttribute('aria-pressed', 'true');
    expect(placeNote).toHaveTextContent(/Dorsoduro/i);

    const rialtoSvg = screen.getByTestId('rialto-svg');
    const thrustBtn = screen.getByRole('button', { name: /Linha de Empuxo · Estacas/i });
    expect(thrustBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByTestId('rialto-thrust-note')).not.toBeInTheDocument();

    fireEvent.click(thrustBtn);
    expect(thrustBtn).toHaveAttribute('aria-pressed', 'true');
    expect(rialtoSvg).toHaveAttribute('data-thrust', 'true');
    expect(rialtoSvg.querySelector('[data-layer="thrust-lines"]')).toHaveAttribute(
      'data-visible',
      'true',
    );
    expect(screen.getByTestId('rialto-thrust-note')).toHaveTextContent(/6\.000 estacas/i);
  });
});
