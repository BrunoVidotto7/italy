import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TavolaVIEpilogo } from '../TavolaVIEpilogo';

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

function stubArena() {
  const original = HTMLElement.prototype.getBoundingClientRect;
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    if (this.dataset?.testid === 'epilogo-arena') {
      return {
        x: 0,
        y: 0,
        top: 0,
        left: 0,
        right: 300,
        bottom: 190,
        width: 300,
        height: 190,
      } as DOMRect;
    }
    if (this.dataset?.testid === 'sim-blob') {
      return {
        x: 0,
        y: 4,
        top: 4,
        left: 0,
        right: 200,
        bottom: 109,
        width: 200,
        height: 105,
      } as DOMRect;
    }
    if (this.dataset?.testid === 'nao-button') {
      const left = Number(this.style.left.replace('px', '')) || 0;
      const top = Number(this.style.top.replace('px', '')) || 0;
      return {
        x: left,
        y: top,
        top,
        left,
        right: left + 90,
        bottom: top + 40,
        width: 90,
        height: 40,
      } as DOMRect;
    }
    return original.call(this);
  });
}

describe('Tavola VI (Epílogo)', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('shows the names and the question with Sim and não buttons', () => {
    render(<TavolaVIEpilogo onReplay={vi.fn()} />);
    expect(
      screen.getByRole('heading', { name: 'Regina, Carmen, Brenda e Mario…', level: 2 }),
    ).toBeInTheDocument();
    expect(document.getElementById('epilogo')).toHaveTextContent(
      'vocês topam conhecer a Itália com a gente?',
    );
    expect(screen.getByRole('button', { name: 'Sim!!!' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'não…' })).toBeInTheDocument();
  });

  it('não… dodges, shrinks and jokes', () => {
    stubArena();
    render(<TavolaVIEpilogo onReplay={vi.fn()} />);
    const nao = screen.getByRole('button', { name: 'não…' });
    const foot = () => screen.getByTestId('dodge-footnote');
    fireEvent.click(nao);
    expect(foot()).toHaveTextContent('Ei, volta aqui!');
    fireEvent.click(nao);
    expect(foot()).toHaveTextContent('Tem carbonara, hein…');
    fireEvent.click(nao);
    expect(foot()).toHaveTextContent('A Nonna vai ficar triste');
    expect(nao.style.transform).toContain('scale(0.79)');
  });

  it('não… stays inside the arena and off Sim', () => {
    stubArena();
    render(<TavolaVIEpilogo onReplay={vi.fn()} />);
    const nao = screen.getByRole('button', { name: 'não…' });
    const simRect = { left: 0, right: 200, top: 4, bottom: 109 };
    for (let i = 0; i < 20; i += 1) {
      fireEvent.click(nao);
      const left = Number(nao.style.left.replace('px', ''));
      const top = Number(nao.style.top.replace('px', ''));
      expect(left).toBeGreaterThanOrEqual(0);
      expect(left).toBeLessThanOrEqual(300 - 90);
      expect(top).toBeGreaterThanOrEqual(0);
      expect(top).toBeLessThanOrEqual(190 - 40);
      const rect = { left, right: left + 90, top, bottom: top + 40 };
      const overlaps =
        rect.left < simRect.right &&
        rect.right > simRect.left &&
        rect.top < simRect.bottom &&
        rect.bottom > simRect.top;
      expect(overlaps).toBe(false);
    }
  });

  it('Sim shows stamp, confetti and boarding pass once', () => {
    render(<TavolaVIEpilogo onReplay={vi.fn()} />);
    const sim = screen.getByRole('button', { name: 'Sim!!!' });
    fireEvent.click(sim);
    fireEvent.click(sim);
    const section = document.getElementById('epilogo')!;
    expect(section).toHaveAttribute('data-state', 'approved');
    expect(screen.getAllByTestId('boarding-pass')).toHaveLength(1);
    expect(screen.getAllByText('APROVADO!')).toHaveLength(1);
    const pass = screen.getByTestId('boarding-pass');
    for (const line of [
      'Regina, Carmen, Brenda e Mario',
      '18 de fevereiro',
      '19 a 25 de fevereiro',
      '26 a 28 de fevereiro',
      '1º de março, em casa',
      'GRU → FCO',
      '10 dias de Itália!',
      'Arrumem as malas!',
    ]) {
      expect(pass).toHaveTextContent(line);
    }
  });

  it('under reduced motion skips the canvas confetti but still shows the pass', () => {
    stubReducedMotion(true);
    const { container } = render(<TavolaVIEpilogo onReplay={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sim!!!' }));
    expect(container.querySelector('canvas')).toBeNull();
    expect(screen.getByTestId('boarding-pass')).toBeInTheDocument();
  });

  it('replay button calls onReplay', () => {
    const onReplay = vi.fn();
    render(<TavolaVIEpilogo onReplay={onReplay} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sim!!!' }));
    fireEvent.click(screen.getByRole('button', { name: 'Ver o álbum de novo' }));
    expect(onReplay).toHaveBeenCalledTimes(1);
  });
});
