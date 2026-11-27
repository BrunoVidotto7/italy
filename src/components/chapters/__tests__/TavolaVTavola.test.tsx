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

  it('completes the family order and shows the nonna verdict', () => {
    render(<TavolaVTavola />);
    const pick = (name: string) =>
      screen.getByText(name).closest('figure')!.querySelector('button')!;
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
