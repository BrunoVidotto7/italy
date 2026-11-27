import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TavolaIFede } from '../TavolaIFede';

function renderHero(onStartReading = vi.fn()) {
  return {
    onStartReading,
    ...render(<TavolaIFede revealed={true} onStartReading={onStartReading} />),
  };
}

describe('TavolaIFede', () => {
  afterEach(cleanup);

  it('renders the album opening with tag, title, flight map and prayer note', () => {
    renderHero();
    expect(screen.getByText('Fevereiro de 2027')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Nossa viagem pra Itália!', level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('flight-map')).toBeInTheDocument();
    expect(screen.getByRole('note')).toHaveTextContent('Não tenham medo!');
    expect(screen.getByAltText(/Praça São Pedro/i)).toBeInTheDocument();
  });

  it('calls onStartReading once when "Começar o passeio" is clicked', () => {
    const { onStartReading } = renderHero();
    fireEvent.click(screen.getByRole('button', { name: /Começar o passeio/ }));
    expect(onStartReading).toHaveBeenCalledTimes(1);
  });

  it('has no dome light button anymore', () => {
    renderHero();
    expect(screen.queryByRole('button', { name: /Acender a cúpula/i })).not.toBeInTheDocument();
  });
});
