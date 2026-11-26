import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LEONARDO_TEXTS } from '../../../content/leonardoMargins';
import { LeonardoMargins } from '../LeonardoMargins';

function stubMatchMedia({
  reducedMotion,
  desktop,
  wide = desktop,
}: {
  reducedMotion: boolean;
  desktop: boolean;
  wide?: boolean;
}) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockImplementation((query: string) => ({
      matches:
        query === '(prefers-reduced-motion: reduce)'
          ? reducedMotion
          : query === '(min-width: 1024px)'
            ? desktop
            : query === '(min-width: 1280px)'
              ? wide
              : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
}

function stubAnimationFrames() {
  let nextId = 1;
  const callbacks = new Map<number, FrameRequestCallback>();
  const raf = vi.fn((callback: FrameRequestCallback) => {
    const id = nextId++;
    callbacks.set(id, callback);
    return id;
  });
  const cancel = vi.fn((id: number) => {
    callbacks.delete(id);
  });
  vi.stubGlobal('requestAnimationFrame', raf);
  vi.stubGlobal('cancelAnimationFrame', cancel);
  const flush = (now: number) => {
    const pending = [...callbacks.entries()];
    callbacks.clear();
    for (const [, callback] of pending) callback(now);
  };
  return { raf, cancel, flush, pending: () => callbacks.size };
}

const flushMicrotasks = async () => {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
};

describe('LeonardoMargins', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders the four desktop notes in their final state under reduced motion', () => {
    stubMatchMedia({ reducedMotion: true, desktop: true });
    const frames = stubAnimationFrames();

    const { container } = render(<LeonardoMargins />);

    expect(container.querySelector('[data-leonardo-margins]')).toHaveAttribute(
      'data-leonardo-margins',
      'desktop',
    );
    const notes = screen.getAllByRole('note');
    expect(notes).toHaveLength(4);
    for (const key of ['v1', 'arco', 'cogn', 'mate'] as const) {
      const note = screen.getByRole('note', { name: LEONARDO_TEXTS[key].pt });
      const italian = note.querySelector('[data-italian]');
      const firstWord = LEONARDO_TEXTS[key].it.split(' ')[0];
      expect(italian?.textContent).toContain(firstWord);
      expect(note.querySelector('[data-translation]')?.textContent?.length).toBeGreaterThan(0);
    }
    expect(container.querySelectorAll('[data-leonardo-drawing]')).toHaveLength(4);
    expect(container.querySelector('img[data-original-drawing]')).toHaveAttribute(
      'src',
      '/images/leonardo-vitruvio.jpg',
    );
    // Final state: no line is clipped and nothing is animated.
    for (const line of container.querySelectorAll<HTMLElement>('[data-line]')) {
      expect(line.style.clipPath).toBe('');
    }
    expect(frames.raf).not.toHaveBeenCalled();
  });

  it('renders only two items in the mobile layout', () => {
    stubMatchMedia({ reducedMotion: true, desktop: false });

    const { container } = render(<LeonardoMargins />);

    expect(container.querySelector('[data-leonardo-margins]')).toHaveAttribute(
      'data-leonardo-margins',
      'mobile',
    );
    expect(container.querySelectorAll('[data-leonardo-drawing]')).toHaveLength(2);
    expect(screen.getAllByRole('note')).toHaveLength(2);
    expect(screen.getByRole('note', { name: LEONARDO_TEXTS.v1.pt })).toBeInTheDocument();
    expect(screen.getByRole('note', { name: LEONARDO_TEXTS.arco.pt })).toBeInTheDocument();
  });

  it('uses the compact desktop layout between 1024 and 1279 px', () => {
    stubMatchMedia({ reducedMotion: true, desktop: true, wide: false });

    const { container } = render(<LeonardoMargins />);

    expect(container.querySelector('[data-leonardo-margins]')).toHaveAttribute(
      'data-leonardo-margins',
      'compact',
    );
    expect(container.querySelectorAll('[data-leonardo-drawing]')).toHaveLength(4);
    expect(screen.getAllByRole('note')).toHaveLength(4);
  });

  it('waits while an ancestor is inert and starts writing once it is removed', async () => {
    stubMatchMedia({ reducedMotion: false, desktop: true });
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const frames = stubAnimationFrames();

    const { container } = render(
      <div data-testid="gate" inert>
        <LeonardoMargins />
      </div>,
    );
    const margins = container.querySelector('[data-leonardo-margins]')!;

    await flushMicrotasks();
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(margins).toHaveAttribute('data-started', 'false');
    expect(frames.raf).not.toHaveBeenCalled();
    for (const line of container.querySelectorAll<HTMLElement>('[data-line]')) {
      expect(line.style.clipPath).toBe('inset(-30% 100% -30% 0)');
    }

    screen.getByTestId('gate').removeAttribute('inert');
    await flushMicrotasks();
    expect(margins).toHaveAttribute('data-started', 'true');

    act(() => {
      vi.advanceTimersByTime(2300);
    });
    expect(frames.raf).toHaveBeenCalled();

    // Two frames 1 s apart: every note's first line is partly written and its nib is visible.
    act(() => frames.flush(1000));
    act(() => frames.flush(2000));
    const firstLines = [...container.querySelectorAll('[role="note"]')].map((note) =>
      note.querySelector<HTMLElement>('[data-line]')!,
    );
    for (const line of firstLines) {
      expect(line.style.clipPath).not.toBe('inset(-30% 100% -30% 0)');
    }
  });

  it('cancels pending frames and timers on unmount', async () => {
    stubMatchMedia({ reducedMotion: false, desktop: true });
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const frames = stubAnimationFrames();

    const { unmount } = render(<LeonardoMargins />);
    await flushMicrotasks();
    act(() => {
      vi.advanceTimersByTime(2300);
    });
    expect(frames.pending()).toBeGreaterThan(0);

    unmount();
    expect(frames.pending()).toBe(0);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('shows the full Portuguese translation and marks the truncated Italian with an ellipsis', () => {
    stubMatchMedia({ reducedMotion: true, desktop: true });
    render(<LeonardoMargins />);

    const note = screen.getByRole('note', { name: LEONARDO_TEXTS.v1.pt });
    expect(note.querySelector('[data-translation]')?.textContent).toBe(LEONARDO_TEXTS.v1.pt);
    const lines = note.querySelectorAll('[data-line]');
    expect(lines.length).toBeLessThanOrEqual(5);
    expect(lines[lines.length - 1].textContent?.endsWith('…')).toBe(true);
  });

  it('is keyboard accessible: focusable, Enter and Space toggle the translation', () => {
    stubMatchMedia({ reducedMotion: true, desktop: true });
    render(<LeonardoMargins />);

    const note = screen.getByRole('note', { name: LEONARDO_TEXTS.mate.pt });
    expect(note).toHaveAttribute('tabindex', '0');
    const shown = note.getAttribute('data-show-translation');
    fireEvent.keyDown(note, { key: 'Enter' });
    expect(note.getAttribute('data-show-translation')).not.toBe(shown);
    fireEvent.keyDown(note, { key: ' ' });
    expect(note.getAttribute('data-show-translation')).toBe(shown);
  });

  it('shows the final state instead of re-animating when the breakpoint changes after the start', async () => {
    const listeners: Array<() => void> = [];
    let wide = true;
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockImplementation((query: string) => ({
        matches:
          query === '(min-width: 1024px)' ? true : query === '(min-width: 1280px)' ? wide : false,
        media: query,
        addEventListener: (_: string, listener: () => void) => listeners.push(listener),
        removeEventListener: vi.fn(),
      })),
    );
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    stubAnimationFrames();

    const { container } = render(<LeonardoMargins />);
    await flushMicrotasks();
    const margins = container.querySelector('[data-leonardo-margins]')!;
    expect(margins).toHaveAttribute('data-settled', 'false');

    wide = false;
    act(() => listeners.forEach((listener) => listener()));

    expect(margins).toHaveAttribute('data-leonardo-margins', 'compact');
    expect(margins).toHaveAttribute('data-settled', 'true');
    for (const line of container.querySelectorAll<HTMLElement>('[data-line]')) {
      expect(line.style.clipPath).toBe('');
    }
  });

  it('toggles the Portuguese translation on tap', () => {
    stubMatchMedia({ reducedMotion: true, desktop: true });
    render(<LeonardoMargins />);

    const note = screen.getByRole('note', { name: LEONARDO_TEXTS.cogn.pt });
    expect(note).toHaveAttribute('data-show-translation', 'false');

    fireEvent.pointerDown(note, { pointerType: 'touch' });
    fireEvent.click(note);
    expect(note).toHaveAttribute('data-show-translation', 'true');

    fireEvent.pointerDown(note, { pointerType: 'touch' });
    fireEvent.click(note);
    expect(note).toHaveAttribute('data-show-translation', 'false');
  });
});
