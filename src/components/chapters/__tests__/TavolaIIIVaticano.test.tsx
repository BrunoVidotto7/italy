import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { CHAPTERS, CHAPTER_IMAGES } from '../../../content/chapters';
import { TavolaIIIVaticano } from '../TavolaIIIVaticano';
import { VATICANO_GROUPS, VATICANO_PLACES } from '../../../content/vaticano';

describe('Tavola III (Vaticano)', () => {
  afterEach(cleanup);

  it('lists the 12 places in order across the three groups', () => {
    expect(VATICANO_GROUPS.map((g) => g.title)).toEqual(['A Basílica', 'Os Museus', 'E ainda']);
    expect(VATICANO_PLACES.map((p) => p.name)).toEqual([
      'Praça e Basílica de São Pedro',
      'Dentro da Basílica',
      'Baldaquino de Bernini',
      'A cúpula por dentro',
      'A Pietà',
      'Capela Sistina',
      'O Juízo Final',
      'Galeria dos Mapas',
      'Escola de Atenas',
      'A escada em espiral',
      'Guarda Suíça',
      'São Pedro à noite',
    ]);
    for (const place of VATICANO_PLACES) {
      expect(place.image.srcSet).toBeTruthy();
      expect(place.fact).toBeTruthy();
      expect(place.fact).not.toMatch(
        /isabela|zamel|palermo|90 dias|casamento|napoli|amalfi|sicília|sicilia|leonardo|da vinci|vitruv/i,
      );
    }
  });

  it('renders group titles and 12 polaroid buttons; tapping opens the big photo viewer', () => {
    render(<TavolaIIIVaticano />);
    expect(screen.getByRole('heading', { name: CHAPTERS[2].title })).toBeInTheDocument();
    for (const title of ['A Basílica', 'Os Museus', 'E ainda']) {
      expect(screen.getByText(title)).toBeInTheDocument();
    }
    for (const place of VATICANO_PLACES) {
      expect(
        screen.getByRole('button', { name: `Ver foto maior: ${place.name}` }),
      ).toBeInTheDocument();
    }

    fireEvent.click(screen.getByRole('button', { name: 'Ver foto maior: A Pietà' }));
    const pietaDialog = screen.getByRole('dialog');
    expect(pietaDialog).toHaveTextContent('A Pietà');
    expect(pietaDialog).toHaveTextContent(/24 anos/i);
    fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Ver foto maior: Galeria dos Mapas' }));
    expect(screen.getAllByRole('dialog')).toHaveLength(1);

    expect(screen.queryByTestId('vaticano-ledger')).not.toBeInTheDocument();
    expect(
      screen
        .getAllByRole('note')
        .some((n) => /Pai nosso, que estais nos céus/i.test(n.textContent ?? '')),
    ).toBe(true);
  });

  it('climbs the dome to 551/551, reveals the view, clamps, and resets', () => {
    render(<TavolaIIIVaticano />);
    const climb = () => screen.getByRole('button', { name: 'Subir mais um lance' });
    for (let i = 0; i < 4; i += 1) {
      fireEvent.click(climb());
    }
    expect(screen.getByText(/551 \/ 551/)).toBeInTheDocument();
    expect(screen.getByAltText(/vista lá de cima/i)).toHaveAttribute(
      'src',
      CHAPTER_IMAGES.vaticanoCupolaVista.src,
    );
    expect(screen.getByText('A vista lá de cima')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Subir mais um lance' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Descer e subir de novo' }));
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
