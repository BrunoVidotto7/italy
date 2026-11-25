import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CodexChrome } from '../CodexChrome';

describe('CodexChrome', () => {
  afterEach(() => {
    cleanup();
  });
  it('renders CODEX · ITALIA, passive TAVOLA II / VIII, and no skip button', () => {
    const onNavigate = vi.fn();

    render(
      <CodexChrome
        activeChapter={2}
        scrollProgress={0.25}
        epilogueUnlocked={false}
        darkTheme={false}
        onNavigate={onNavigate}
      />,
    );

    const header = screen.getByRole('banner');
    expect(header).toHaveTextContent('CODEX · ITALIA');
    expect(header).toHaveTextContent('TAVOLA II / VIII');

    expect(screen.queryByRole('button', { name: /pular|skip/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /pular|skip/i })).not.toBeInTheDocument();

    const progressBar = screen.getByTestId('codex-scroll-progress');
    expect(progressBar).toHaveStyle({ width: '25%' });
  });

  it('disables dot VIII when epilogueUnlocked is false and navigates for I-VII', () => {
    const onNavigate = vi.fn();

    render(
      <CodexChrome
        activeChapter={2}
        scrollProgress={0.3}
        epilogueUnlocked={false}
        darkTheme={false}
        onNavigate={onNavigate}
      />,
    );

    const epilogueDot = screen.getByRole('button', { name: 'VIII · Epílogo' });
    expect(epilogueDot).toBeDisabled();
    fireEvent.click(epilogueDot);
    expect(onNavigate).not.toHaveBeenCalled();

    const firenzeDot = screen.getByRole('button', { name: 'III · Firenze' });
    expect(firenzeDot).toBeEnabled();
    fireEvent.click(firenzeDot);
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledWith(3);
  });

  it('enables dot VIII and calls onNavigate(8) when epilogueUnlocked is true', () => {
    const onNavigate = vi.fn();

    render(
      <CodexChrome
        activeChapter={8}
        scrollProgress={1}
        epilogueUnlocked={true}
        darkTheme={true}
        onNavigate={onNavigate}
      />,
    );

    const header = screen.getByRole('banner');
    expect(header).toHaveTextContent('TAVOLA VIII / VIII');
    expect(header).toHaveAttribute('data-theme', 'dark');

    const epilogueDot = screen.getByRole('button', { name: 'VIII · Epílogo' });
    expect(epilogueDot).toBeEnabled();
    expect(epilogueDot).toHaveAttribute('aria-current', 'step');

    fireEvent.click(epilogueDot);
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledWith(8);
  });
});
