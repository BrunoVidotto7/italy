import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PRAYERS } from '../../../content/prayers';
import { TavolaIFede } from '../TavolaIFede';

function renderHero(onStartReading = vi.fn()) {
  return {
    onStartReading,
    ...render(<TavolaIFede revealed={true} scrollProgress={0} onStartReading={onStartReading} />),
  };
}

describe('TavolaIFede', () => {
  afterEach(cleanup);
  it('renders the BENVENUTI IN ITALIA heading', () => {
    renderHero();
    expect(
      screen.getByRole('heading', { name: 'BENVENUTI IN ITALIA', level: 1 }),
    ).toBeInTheDocument();
  });

  it('calls onStartReading once when "Começar a viagem" is clicked', () => {
    const { onStartReading } = renderHero();
    fireEvent.click(screen.getByRole('button', { name: /Começar a viagem/ }));
    expect(onStartReading).toHaveBeenCalledTimes(1);
  });

  it('toggles aria-pressed on "Acender a cúpula"', () => {
    renderHero();
    const dome = screen.getByRole('button', { name: 'Acender a cúpula' });
    expect(dome).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(dome);
    expect(dome).toHaveAttribute('aria-pressed', 'true');
  });

  it.each(PRAYERS.map((p) => [p.original, p.pt]))(
    'expands the prayer "%s" and shows its Portuguese translation',
    (original, pt) => {
      renderHero();
      const button = screen
        .getAllByRole('button', { name: new RegExp(String(original)) })
        .find((el) => el.getAttribute('aria-expanded') !== null)!;
      fireEvent.click(button);
      expect(button).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getAllByText(new RegExp(String(pt).replace(/!/g, '')))).not.toHaveLength(0);
    },
  );
});
