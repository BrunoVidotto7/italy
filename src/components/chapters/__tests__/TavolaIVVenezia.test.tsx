import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CHAPTERS } from '../../../content/chapters';
import { TavolaIVVenezia } from '../TavolaIVVenezia';

const VENEZIA = CHAPTERS[3];

describe('TavolaIVVenezia', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('renders the Veneza chapter with gallery, gondola and sticky notes, no blueprints', () => {
    const { container } = render(<TavolaIVVenezia />);
    const section = container.querySelector('#venezia');
    expect(section).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: VENEZIA.title })).toBeInTheDocument();
    expect(screen.getByTestId('gondola')).toBeInTheDocument();

    const places = [
      /I\. San Marco/i,
      /II\. Mosaicos de Ouro/i,
      /III\. Ponte di Rialto/i,
      /IV\. Calli & Canais/i,
    ];
    for (const label of places) {
      const btn = screen.getByRole('button', { name: label });
      fireEvent.click(btn);
      expect(btn).toHaveAttribute('aria-pressed', 'true');
    }
    expect(screen.getByTestId('venezia-place-note')).toBeInTheDocument();

    const notes = screen.getAllByRole('note');
    expect(notes.some((n) => /Paz e bem!/i.test(n.textContent ?? ''))).toBe(true);
    expect(notes.some((n) => /estacas/i.test(n.textContent ?? ''))).toBe(true);

    expect(container.querySelector('svg[data-submerged]')).toBeNull();
    expect(container.querySelector('svg[data-thrust]')).toBeNull();
    expect(screen.queryByTestId('venezia-rialto-ledger')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Abaixo da Linha d'Água|Linha de Empuxo/i }),
    ).not.toBeInTheDocument();
  });
});
