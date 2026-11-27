import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { CHAPTERS, CHAPTER_IMAGES } from '../../../content/chapters';
import { TavolaIIIVaticano } from '../TavolaIIIVaticano';

describe('Tavola III (Vaticano)', () => {
  afterEach(cleanup);

  it('renders the chapter heading, ledger and six selectable places', () => {
    const { container } = render(<TavolaIIIVaticano />);
    const section = container.querySelector('#vaticano');
    expect(section).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: CHAPTERS[2].italianTitle })).toBeInTheDocument();
    expect(section?.textContent).not.toMatch(/zamel|isabela|2027|casamento|napoli/i);
    expect(screen.getByTestId('vaticano-ledger')).toBeInTheDocument();

    const labels = [
      /I\. Praça São Pedro/i,
      /II\. Basílica São Pedro/i,
      /III\. Pietà/i,
      /IV\. Capela Sistina/i,
      /V\. Escada de Momo/i,
      /VI\. Guarda Suíça/i,
    ];
    for (const label of labels) {
      const btn = screen.getByRole('button', { name: label });
      fireEvent.click(btn);
      expect(btn).toHaveAttribute('aria-pressed', 'true');
    }
    expect(container.querySelectorAll('[data-selected="true"]')).toHaveLength(1);
  });

  it('climbs the dome to 551/551, reveals the view, clamps, and resets', () => {
    render(<TavolaIIIVaticano />);
    const climb = () => screen.getByRole('button', { name: 'Subir mais um lance' });
    for (let i = 0; i < 4; i += 1) {
      fireEvent.click(climb());
    }
    expect(screen.getByText(/551 \/ 551/)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /topo da cúpula/i })).toHaveAttribute(
      'src',
      CHAPTER_IMAGES.vaticanoCupolaVista.src,
    );
    expect(screen.queryByRole('button', { name: 'Subir mais um lance' })).not.toBeInTheDocument();

    const reset = screen.getByRole('button', { name: 'Descer e subir de novo' });
    fireEvent.click(reset);
    expect(screen.getByText(/0 \/ 551/)).toBeInTheDocument();
  });

  it('six rapid climb clicks land at 551 without resetting', () => {
    render(<TavolaIIIVaticano />);
    const climb = () => screen.queryByRole('button', { name: 'Subir mais um lance' });
    for (let i = 0; i < 6; i += 1) {
      const btn = climb();
      if (!btn) break;
      fireEvent.click(btn);
    }
    expect(screen.getByText(/551 \/ 551/)).toBeInTheDocument();
  });
});
