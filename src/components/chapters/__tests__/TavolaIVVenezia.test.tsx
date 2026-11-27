import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CHAPTERS, CHAPTER_IMAGES } from '../../../content/chapters';
import gsap from 'gsap';
import { TavolaIVVenezia } from '../TavolaIVVenezia';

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

const VENEZIA = CHAPTERS[3];

describe('TavolaIVVenezia', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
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
    expect(photo).toHaveAttribute('src', CHAPTER_IMAGES.veneziaCanal.src);
    expect(photo).toHaveAttribute('srcset');

    const sanMarcoImg = screen.getByRole('img', { name: /Palazzo Ducale/i });
    const rialtoImg = screen.getByRole('img', { name: /Ponte di Rialto/i });
    const calliImg = screen.getByRole('img', { name: /Canal silencioso/i });
    const mosaiciImg = screen.getByRole('img', { name: /mosaicos bizantinos/i });

    expect(sanMarcoImg).toHaveAttribute('src', CHAPTER_IMAGES.veneziaSanMarco.src);
    expect(rialtoImg).toHaveAttribute('src', CHAPTER_IMAGES.veneziaRialto.src);
    expect(calliImg).toHaveAttribute('src', CHAPTER_IMAGES.veneziaCalli.src);
    expect(mosaiciImg).toHaveAttribute('src', CHAPTER_IMAGES.veneziaMosaici.src);

    for (const img of [sanMarcoImg, rialtoImg, calliImg, mosaiciImg]) {
      expect(img.closest('figure')).toHaveClass('polaroid');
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

    const rialtoPlaceBtn = screen.getByRole('button', { name: /III\. Ponte di Rialto/i });
    fireEvent.click(rialtoPlaceBtn);
    expect(rialtoPlaceBtn).toHaveAttribute('aria-pressed', 'true');
    expect(placeNote).toHaveTextContent(/1591|29 metros/i);

    const calliPlaceBtn = screen.getByRole('button', { name: /IV\. Calli & Canais/i });
    fireEvent.click(calliPlaceBtn);
    expect(calliPlaceBtn).toHaveAttribute('aria-pressed', 'true');
    expect(placeNote).toHaveTextContent(/labirinto|beco/i);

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

  it('lets the mosaics place be selected and renders the gondola', () => {
    render(<TavolaIVVenezia />);
    const mosaiciBtn = screen.getByRole('button', { name: /II\. Mosaicos de Ouro/i });
    fireEvent.click(mosaiciBtn);
    expect(mosaiciBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('venezia-place-note')).toHaveTextContent(/dourado|tesouro/i);
    expect(screen.getByTestId('gondola')).toBeInTheDocument();
  });

  it('creates a scrubbed ScrollTrigger across the full track when motion is allowed', () => {
    stubReducedMotion(false);
    const fromToSpy = vi.spyOn(gsap, 'fromTo').mockReturnValue({} as never);
    render(<TavolaIVVenezia />);
    const call = fromToSpy.mock.calls[0];
    const vars = call?.[2] as { scrollTrigger?: { scrub?: boolean; trigger?: unknown } };
    expect(vars.scrollTrigger?.scrub).toBe(true);
    expect(vars.scrollTrigger?.trigger).toBeTruthy();
    expect(
      (vars as { scrollTrigger?: { invalidateOnRefresh?: boolean } }).scrollTrigger
        ?.invalidateOnRefresh,
    ).toBe(true);
    fromToSpy.mockRestore();
    vi.unstubAllGlobals();
  });

  it('creates no ScrollTrigger under reduced motion', () => {
    stubReducedMotion(true);
    const fromToSpy = vi.spyOn(gsap, 'fromTo');
    render(<TavolaIVVenezia />);
    expect(fromToSpy).not.toHaveBeenCalled();
    fromToSpy.mockRestore();
    vi.unstubAllGlobals();
  });
});
