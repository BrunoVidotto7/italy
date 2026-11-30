import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { DISHES } from '../../../content/tavola';
import { TavolaVTavola } from '../TavolaVTavola';

describe('Tavola V (La Tavola)', () => {
  afterEach(cleanup);

  it('renders all 13 dishes with named cards and non-empty image alts', () => {
    const { container } = render(<TavolaVTavola />);
    const section = container.querySelector('#tavola');
    expect(section).toBeInTheDocument();
    expect(section?.textContent).not.toMatch(/zamel|isabela|casamento|napoli|palermo|amalfi/i);
    expect(screen.getByRole('heading', { name: 'Hora de comer!' })).toBeInTheDocument();
    expect(container.querySelectorAll('figure.polaroid')).toHaveLength(13);
    for (const dish of DISHES) {
      expect(screen.getByText(dish.italianName)).toBeInTheDocument();
      const img = screen.getByAltText(dish.imageAlt);
      expect(img).toBeInTheDocument();
      expect(img.closest('figure')).toHaveClass('polaroid');
    }
  });

  it('tapping a dish photo opens the viewer without selecting the dish', () => {
    render(<TavolaVTavola />);
    fireEvent.click(screen.getByRole('button', { name: 'Ver foto maior: Carbonara' }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent('Carbonara');
    expect(dialog).toHaveTextContent(/não leva creme/i);
    fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    const comanda = screen.getByTestId('comanda');
    expect(comanda).not.toHaveTextContent(/1 prato|1 dish|× 1/);
    fireEvent.click(screen.getByRole('button', { name: 'Quero Carbonara' }));
    expect(screen.getByTestId('comanda')).toHaveTextContent(/Carbonara/);
  });

  it('completes the family order and shows the nonna verdict', () => {
    render(<TavolaVTavola />);
    const pick = (name: string) => screen.getByRole('button', { name: `Quero ${name}` });
    fireEvent.click(pick('Carbonara'));
    fireEvent.click(pick('Pizza Margherita'));
    fireEvent.click(pick('Tiramisù'));
    const comanda = screen.getByTestId('comanda');
    expect(comanda).toHaveTextContent(/Carbonara/);
    expect(comanda).toHaveTextContent(/Pizza Margherita/);
    expect(comanda).toHaveTextContent(/Tiramisù/);
    expect(comanda).toHaveTextContent('Ottima scelta! A nonna aprova.');
    expect(comanda).toHaveTextContent('O pedido da família');
    expect(comanda).not.toHaveTextContent('Comanda della famiglia');
  });
});
