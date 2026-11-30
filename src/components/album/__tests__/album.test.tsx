import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { photo, PHOTO_SIZES } from '../../../content/chapters';
import { Polaroid } from '../Polaroid';
import { StickyNote } from '../StickyNote';
import { Doodle } from '../Doodle';
import { StudyGallery } from '../../studies/StudyGallery';

const testImage = photo('roma-trevi', PHOTO_SIZES.card);

describe('Polaroid', () => {
  it('renders image, caption, tape and drop hooks', () => {
    render(
      <Polaroid
        image={testImage}
        alt="Fontana di Trevi"
        caption="a moedinha"
        detail="Roma"
        tilt={-4}
        tape="green"
        dropGroup="roma"
      />,
    );

    expect(screen.getByRole('img', { name: 'Fontana di Trevi' })).toBeInTheDocument();
    expect(screen.getByText('a moedinha')).toBeInTheDocument();
    const figure = document.querySelector('figure');
    expect(figure).toHaveClass('polaroid');
    expect(figure).toHaveClass('js-photo-drop');
    expect(figure).toHaveAttribute('data-drop-group', 'roma');
    expect(figure?.getAttribute('style')).toContain('--tilt: -4deg');
    expect(document.querySelector('.tape')).toHaveClass('tape--green');
  });

  it('marks selection with data-selected', () => {
    const { container: on } = render(<Polaroid image={testImage} alt="x" caption="c" selected />);
    expect(on.querySelector('figure')).toHaveAttribute('data-selected', 'true');
    const { container: off } = render(<Polaroid image={testImage} alt="x" caption="c" />);
    expect(off.querySelector('figure')).not.toHaveAttribute('data-selected', 'true');
  });
});

describe('StickyNote', () => {
  it('is a note containing its children', () => {
    render(<StickyNote data-testid="sticky">Paz e bem!</StickyNote>);
    expect(screen.getByRole('note')).toHaveTextContent('Paz e bem!');
    expect(screen.getByTestId('sticky')).toHaveClass('sticky-note');
  });
});

describe('Doodle', () => {
  it('is decorative', () => {
    render(<Doodle kind="star" />);
    expect(document.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('StudyGallery', () => {
  it('renders polaroids with a single selected place', () => {
    const places = [1, 2, 3].map((i) => ({
      id: `p${i}`,
      image: testImage,
      imageAlt: `place ${i}`,
      captionTitle: `Título ${i}`,
      captionDetail: `Detalhe ${i}`,
    }));
    const { container } = render(<StudyGallery places={places} activePlaceId="p2" />);
    const figures = container.querySelectorAll('figure.polaroid');
    expect(figures).toHaveLength(3);
    expect(figures[1]).toHaveAttribute('data-selected', 'true');
    expect(figures[0]).not.toHaveAttribute('data-selected', 'true');
    expect(figures[2]).not.toHaveAttribute('data-selected', 'true');
  });
});

describe('HandwrittenReveal', () => {
  it('always exposes its full text and plays on demand', async () => {
    const { HandwrittenReveal } = await import('../HandwrittenReveal');
    const { rerender } = render(
      <HandwrittenReveal as="h1" text="Nossa viagem pra Itália!" play={false} />,
    );
    expect(
      screen.getByRole('heading', { level: 1, name: 'Nossa viagem pra Itália!' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Nossa viagem pra Itália!')).toHaveAttribute('data-playing', 'false');
    rerender(<HandwrittenReveal as="h1" text="Nossa viagem pra Itália!" play />);
    expect(screen.getByText('Nossa viagem pra Itália!')).toHaveAttribute('data-playing', 'true');
  });

  it('renders done immediately under reduced motion', async () => {
    const { HandwrittenReveal } = await import('../HandwrittenReveal');
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }));
    render(<HandwrittenReveal as="p" text="Oi" play />);
    expect(screen.getByText('Oi')).toHaveAttribute('data-playing', 'done');
    vi.unstubAllGlobals();
  });
});

describe('Polaroid photo viewer', () => {
  it('opens a big-photo dialog and closes it with Fechar', () => {
    const { container } = render(
      <Polaroid image={testImage} alt="Fontana di Trevi" caption="a moedinha" detail="Roma" />,
    );
    fireEvent.click(within(container).getByRole('button', { name: 'Ver foto maior: a moedinha' }));
    const dialog = within(container).getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    const img = within(dialog).getByRole('img', { name: 'Fontana di Trevi' });
    expect(img).toHaveAttribute('sizes', '100vw');
    expect(dialog).toHaveTextContent('a moedinha');
    expect(dialog).toHaveTextContent('Roma');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Fechar' }));
    expect(within(container).queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows the viewerNote and closes on cancel and backdrop tap', () => {
    const { container } = render(
      <Polaroid image={testImage} alt="x" caption="c" viewerNote="fact here" />,
    );
    fireEvent.click(within(container).getByRole('button', { name: 'Ver foto maior: c' }));
    const dialog = within(container).getByRole('dialog');
    expect(dialog).toHaveTextContent('fact here');
    fireEvent(dialog, new Event('cancel'));
    expect(within(container).queryByRole('dialog')).not.toBeInTheDocument();
    fireEvent.click(within(container).getByRole('button', { name: 'Ver foto maior: c' }));
    const again = within(container).getByRole('dialog');
    fireEvent.click(again);
    expect(within(container).queryByRole('dialog')).not.toBeInTheDocument();
  });
});
