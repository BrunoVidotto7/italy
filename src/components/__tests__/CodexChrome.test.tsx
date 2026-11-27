import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CodexChrome } from '../CodexChrome';

describe('CodexChrome', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders the album title, navigation and progress labels', () => {
    const onNavigate = vi.fn();

    render(
      <CodexChrome
        activeChapter={2}
        scrollProgress={0.25}
        epilogueUnlocked={false}
        onNavigate={onNavigate}
      />,
    );

    const header = screen.getByRole('banner');
    expect(header).toHaveTextContent('Nossa viagem pra Itália');

    expect(screen.queryByRole('button', { name: /pular|skip/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /pular|skip/i })).not.toBeInTheDocument();

    const progressBar = screen.getByTestId('codex-scroll-progress');
    expect(progressBar).toHaveStyle({ width: '25%' });
  });

  it('disables the surprise dot with a hint when epilogueUnlocked is false and navigates the rest', () => {
    const onNavigate = vi.fn();

    render(
      <CodexChrome
        activeChapter={2}
        scrollProgress={0.3}
        epilogueUnlocked={false}
        onNavigate={onNavigate}
      />,
    );

    const epilogueDot = screen.getByRole('button', { name: 'A surpresa' });
    expect(epilogueDot).toBeDisabled();
    expect(epilogueDot).toHaveAttribute('title', 'Continue até Hora de comer! para ver a surpresa');
    fireEvent.click(epilogueDot);
    expect(onNavigate).not.toHaveBeenCalled();

    const vaticanoDot = screen.getByRole('button', { name: 'Vaticano' });
    expect(vaticanoDot).toBeEnabled();
    fireEvent.click(vaticanoDot);
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledWith(3);
  });

  it('enables the surprise dot and calls onNavigate(6) when epilogueUnlocked is true', () => {
    const onNavigate = vi.fn();

    render(
      <CodexChrome
        activeChapter={6}
        scrollProgress={1}
        epilogueUnlocked={true}
        onNavigate={onNavigate}
      />,
    );

    const header = screen.getByRole('banner');
    expect(header).toHaveTextContent('Nossa viagem pra Itália');

    const epilogueDot = screen.getByRole('button', { name: 'A surpresa' });
    expect(epilogueDot).toBeEnabled();
    expect(epilogueDot).toHaveAttribute('aria-current', 'step');

    fireEvent.click(epilogueDot);
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledWith(6);
  });
});
