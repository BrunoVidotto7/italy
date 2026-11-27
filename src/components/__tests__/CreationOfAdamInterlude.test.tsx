import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { CHAPTER_IMAGES } from '../../content/chapters';
import { CreationOfAdamInterlude } from '../CreationOfAdamInterlude';

describe('CreationOfAdamInterlude', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders both minimalist hands on parchment and toggles the golden spark note on click', () => {
    const { container } = render(<CreationOfAdamInterlude />);

    const aside = container.querySelector('#creazione');
    expect(aside).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /LA CREAZIONE DI ADAMO/i })).toBeInTheDocument();

    const leftHand = screen.getByRole('img', { name: /Mão estendida à esquerda/i });
    const rightHand = screen.getByRole('img', { name: /Mão estendida à direita/i });
    expect(leftHand).toHaveAttribute('src', CHAPTER_IMAGES.adamLeft.src);
    expect(rightHand).toHaveAttribute('src', CHAPTER_IMAGES.adamRight.src);

    const stage = screen.getByTestId('creazione-stage');
    expect(stage.closest('.polaroid')).not.toBeNull();
    expect(stage).toHaveAttribute('data-sparked', 'false');
    expect(screen.queryByRole('note')).not.toBeInTheDocument();

    const trigger = screen.getByRole('button', { name: /Aproximar as mãos/i });
    expect(trigger).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(trigger);

    expect(trigger).toHaveAttribute('aria-pressed', 'true');
    expect(stage).toHaveAttribute('data-sparked', 'true');
    expect(screen.getByRole('note')).toHaveTextContent(
      /O vazio entre os dois dedos é a própria arquitetura da cena/i,
    );

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-pressed', 'false');
    expect(stage).toHaveAttribute('data-sparked', 'false');
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
  });
});
