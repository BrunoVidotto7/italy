import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FlightMap } from '../FlightMap';

const timeline = { to: vi.fn(), fromTo: vi.fn(), restart: vi.fn(), kill: vi.fn() };
const timelineMock = vi.fn((..._args: unknown[]) => {
  void _args;
  return timeline;
});

vi.mock('gsap', () => ({
  default: {
    registerPlugin: vi.fn(),
    timeline: (...args: unknown[]) => timelineMock(...args),
  },
}));

vi.mock('gsap/MotionPathPlugin', () => ({ MotionPathPlugin: {} }));

describe('FlightMap', () => {
  beforeEach(() => {
    timelineMock.mockClear();
    timeline.restart.mockClear();
    timeline.kill.mockClear();
    timeline.to.mockClear();
    timeline.fromTo.mockClear();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('starts flying when play turns true and replays on tap', () => {
    const { rerender, unmount } = render(<FlightMap play={false} />);
    expect(timelineMock).not.toHaveBeenCalled();
    expect(screen.getByTestId('flight-map')).toHaveAttribute('data-flight', 'idle');

    rerender(<FlightMap play />);
    expect(timelineMock).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('flight-map')).toHaveAttribute('data-flight', 'flying');

    fireEvent.click(screen.getByRole('button', { name: 'Ver o avião voar de novo' }));
    expect(timeline.restart).toHaveBeenCalledTimes(1);

    unmount();
    expect(timeline.kill).toHaveBeenCalled();
  });

  it('shows the finished route without a timeline under reduced motion', () => {
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }));
    render(<FlightMap play />);
    expect(timelineMock).not.toHaveBeenCalled();
    const map = screen.getByTestId('flight-map');
    expect(map).toHaveAttribute('data-flight', 'done');
    expect(screen.getByText('São Paulo')).toBeInTheDocument();
    expect(screen.getByText('Roma')).toBeInTheDocument();
    expect(screen.getByText('Veneza')).toBeInTheDocument();
  });
});
