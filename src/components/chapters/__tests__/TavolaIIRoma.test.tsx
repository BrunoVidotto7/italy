import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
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


describe('Tavola II (Roma)', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('has album sticky notes and no codex blueprints', () => {
    const { container } = render(<TavolaIIRoma />);
    const notes = screen.getAllByRole('note');
    expect(notes.length).toBeGreaterThanOrEqual(2);
    expect(notes.some((n) => /Ave Maria, cheia de graça/i.test(n.textContent ?? ''))).toBe(true);
    expect(notes.some((n) => /buraco|óculo/i.test(n.textContent ?? ''))).toBe(true);
    expect(screen.queryByTestId('roma-order-note')).not.toBeInTheDocument();
    expect(screen.queryByTestId('roma-pantheon-ledger')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Revelar a esfera/i })).not.toBeInTheDocument();
    expect(container.querySelector('svg[data-sphere]')).toBeNull();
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
    expect(container.querySelectorAll('figure.polaroid').length).toBe(7);
    const selected = container.querySelectorAll("figure.polaroid[data-selected='true']");
    expect(selected.length).toBe(1);
  });

  it('shows a wish in the live region under reduced motion when the coin is tossed', () => {
    stubReducedMotion(true);
    render(<TavolaIIRoma />);
    fireEvent.click(screen.getByRole('button', { name: /II\. Fontana di Trevi/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Jogar a moedinha' }));
    const live = screen.getByText(/Desejo:/);
    expect(TREVI_WISHES.some((w) => live.textContent?.includes(w))).toBe(true);
  });

  it('disables the coin button while an animation is in flight', () => {
    stubReducedMotion(false);
    render(<TavolaIIRoma />);
    fireEvent.click(screen.getByRole('button', { name: /II\. Fontana di Trevi/i }));
    const btn = screen.getByRole('button', { name: 'Jogar a moedinha' });
    fireEvent.click(btn);
    fireEvent.click(btn);
    expect(btn).toBeDisabled();
  });

});
