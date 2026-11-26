import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { CHAPTERS, CHAPTER_IMAGES } from '../../../content/chapters';
import { TavolaIVNapoli } from '../TavolaIVNapoli';
import { TavolaVVenezia } from '../TavolaVVenezia';
import { TavolaVIAmalfi } from '../TavolaVIAmalfi';
import { TavolaVIISicilia } from '../TavolaVIISicilia';
import { TavolaVIIIPalermo } from '../TavolaVIIIPalermo';

const NAPOLI = CHAPTERS[3];
const VENEZIA = CHAPTERS[4];
const AMALFI = CHAPTERS[5];
const SICILIA = CHAPTERS[6];
const PALERMO = CHAPTERS[7];

describe('Tavole IV–VII (Nápoles, Veneza, Amalfi & Palermo)', () => {
  afterEach(() => {
    cleanup();
  });

  describe('TavolaIVNapoli', () => {
    it('renders TAVOLA IV on a travertine band with diptych, oven SVG, gelato study, and spoiler-free copy', () => {
      const { container } = render(<TavolaIVNapoli />);

      const section = container.querySelector('#napoli');
      expect(section).toBeInTheDocument();
      expect(section?.className).toContain('--color-travertine');
      expect(screen.getByText(/TAVOLA IV/i)).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: NAPOLI.italianTitle })).toBeInTheDocument();
      expect(screen.getByText(NAPOLI.coordinates)).toBeInTheDocument();
      expect(section?.textContent).not.toMatch(/zamel|isabela|2027|casamento/i);

      const pizzaImg = screen.getByRole('img', { name: /pizza napolitana/i });
      expect(pizzaImg).toHaveAttribute('src', CHAPTER_IMAGES.napoliPizza);
      expect(pizzaImg).toHaveClass('codex-photo');
      expect(pizzaImg.closest('.rounded-full')).toBeNull();
      expect(pizzaImg.closest('figure')).not.toBeNull();
      expect(screen.getByText(/Prancha IV\.A · Forno e Massa/i)).toBeInTheDocument();

      const streetImg = screen.getByRole('img', { name: /rua de Nápoles/i });
      expect(streetImg).toHaveAttribute('src', CHAPTER_IMAGES.napoliStreet);
      expect(streetImg).toHaveClass('codex-photo');
      expect(streetImg.closest('figure')).not.toBeNull();
      expect(screen.getByText(/Prancha IV\.B · Quartieri Spagnoli/i)).toBeInTheDocument();

      const ovenSvg = screen.getByTestId('napoli-oven-svg');
      expect(ovenSvg).toBeInTheDocument();
      expect(ovenSvg).toHaveAttribute('data-active-step', 'fermentacao');
      expect(ovenSvg.querySelectorAll('.js-draw-path').length).toBeGreaterThan(0);

      const gelatoImg = screen.getByRole('img', { name: /Gelato artesanal italiano/i });
      expect(gelatoImg).toHaveAttribute('src', CHAPTER_IMAGES.napoliGelato);
      expect(gelatoImg).toHaveClass('codex-photo');
      expect(screen.getByRole('heading', { name: /Gelato Artigianale/i })).toBeInTheDocument();
      expect(screen.getByTestId('napoli-gelato-ledger')).toHaveTextContent(/Mantecazione/i);

      const tab72 = screen.getByRole('button', { name: /72h · Fermentação/i });
      const tab485 = screen.getByRole('button', { name: /485°C · Forno a Lenha/i });
      const tab90 = screen.getByRole('button', { name: /90s · Perfeição/i });
      const tabSlow = screen.getByRole('button', { name: /Sem Pressa · A Mesa/i });

      expect(tab72).toHaveAttribute('aria-pressed', 'true');
      expect(tab485).toHaveAttribute('aria-pressed', 'false');
      expect(tab90).toHaveAttribute('aria-pressed', 'false');
      expect(tabSlow).toHaveAttribute('aria-pressed', 'false');
    });

    it('updates active stamp, oven SVG state, and sensory note when clicking each Ritual Napolitano tab', () => {
      render(<TavolaIVNapoli />);

      const ovenSvg = screen.getByTestId('napoli-oven-svg');
      const stamp = screen.getByTestId('napoli-active-stamp');
      const note = screen.getByTestId('napoli-ritual-note');

      expect(stamp).toHaveTextContent('72h');

      const steps = [
        { id: 'forno', pattern: /485°C · Forno a Lenha/i, stampText: '485°C', notePattern: /pedra vulcânica|Vesúvio|lenha/i },
        { id: 'perfeicao', pattern: /90s · Perfeição/i, stampText: '90s', notePattern: /noventa segundos|cúpula|calor/i },
        { id: 'mesa', pattern: /Sem Pressa · A Mesa/i, stampText: 'Sem Pressa', notePattern: /mesa|ritual|convívio/i },
        { id: 'fermentacao', pattern: /72h · Fermentação/i, stampText: '72h', notePattern: /fermentação|setenta e duas/i },
      ];

      for (const step of steps) {
        const button = screen.getByRole('button', { name: step.pattern });
        fireEvent.click(button);

        expect(button).toHaveAttribute('aria-pressed', 'true');
        expect(ovenSvg).toHaveAttribute('data-active-step', step.id);
        expect(stamp).toHaveTextContent(step.stampText);
        expect(note).toHaveTextContent(step.notePattern);
      }
    });
  });

  describe('TavolaVVenezia', () => {
    it('renders TAVOLA V with Venice canal photo above and foundation cross-section SVG below', () => {
      const { container } = render(<TavolaVVenezia />);

      const section = container.querySelector('#venezia');
      expect(section).toBeInTheDocument();
      expect(section?.className).toContain('--color-parchment');
      expect(screen.getByText(/TAVOLA V/i)).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: VENEZIA.italianTitle })).toBeInTheDocument();
      expect(screen.getByText(VENEZIA.coordinates)).toBeInTheDocument();

      const photo = screen.getByRole('img', { name: /Grande Canal em Veneza/i });
      expect(photo).toHaveAttribute('src', CHAPTER_IMAGES.veneziaCanal);
      expect(photo).toHaveClass('codex-photo');

      const svg = screen.getByTestId('venice-foundation-svg');
      expect(svg).toBeInTheDocument();
      expect(svg).toHaveAttribute('data-submerged', 'false');
      expect(svg.querySelectorAll('.js-draw-path').length).toBeGreaterThan(0);

      const toggleBtn = screen.getByRole('button', { name: /Ver Abaixo da Linha d'Água/i });
      expect(toggleBtn).toHaveAttribute('aria-pressed', 'false');
      expect(screen.queryByTestId('venezia-submerged-note')).not.toBeInTheDocument();
    });

    it('toggles data-submerged="true" and reveals submerged larch pilings annotation', () => {
      render(<TavolaVVenezia />);

      const svg = screen.getByTestId('venice-foundation-svg');
      const toggleBtn = screen.getByRole('button', { name: /Ver Abaixo da Linha d'Água/i });

      fireEvent.click(toggleBtn);

      expect(toggleBtn).toHaveAttribute('aria-pressed', 'true');
      expect(svg).toHaveAttribute('data-submerged', 'true');

      const submergedLayer = svg.querySelector('[data-layer="submerged-pilings"]');
      expect(submergedLayer).toHaveAttribute('data-visible', 'true');

      const annotation = screen.getByTestId('venezia-submerged-note');
      expect(annotation).toBeInTheDocument();
      expect(annotation).toHaveTextContent(/lariço/i);
      expect(annotation).toHaveTextContent(/Ístria/i);

      fireEvent.click(toggleBtn);
      expect(toggleBtn).toHaveAttribute('aria-pressed', 'false');
      expect(svg).toHaveAttribute('data-submerged', 'false');
      expect(screen.queryByTestId('venezia-submerged-note')).not.toBeInTheDocument();
    });
  });

  describe('TavolaVIAmalfi', () => {
    it('renders TAVOLA VI with 3-image vertical triptych and Curvas de Nível toggle', () => {
      const { container } = render(<TavolaVIAmalfi />);

      const section = container.querySelector('#amalfi');
      expect(section).toBeInTheDocument();
      expect(screen.getByText(/TAVOLA VI/i)).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: AMALFI.italianTitle })).toBeInTheDocument();
      expect(screen.getByText(AMALFI.coordinates)).toBeInTheDocument();

      const img1 = screen.getByRole('img', { name: /falésias da Costa Amalfitana/i });
      const img2 = screen.getByRole('img', { name: /terraços em pedra/i });
      const img3 = screen.getByRole('img', { name: /mar Tirreno/i });

      expect(img1).toHaveAttribute('src', CHAPTER_IMAGES.amalfi1);
      expect(img2).toHaveAttribute('src', CHAPTER_IMAGES.amalfi2);
      expect(img3).toHaveAttribute('src', CHAPTER_IMAGES.amalfi3);

      const svg = screen.getByTestId('amalfi-contours-svg');
      const mobileSvg = screen.getByTestId('amalfi-contours-mobile-svg');
      expect(svg).toBeInTheDocument();
      expect(mobileSvg).toBeInTheDocument();
      expect(svg).toHaveAttribute('viewBox', '0 0 800 420');
      expect(svg).toHaveClass('hidden', 'md:block');
      expect(mobileSvg).toHaveAttribute('viewBox', '0 0 360 1440');
      expect(mobileSvg).toHaveClass('md:hidden');
      expect(svg).toHaveAttribute('data-contours', 'false');
      expect(mobileSvg).toHaveAttribute('data-contours', 'false');
      expect(svg.querySelectorAll('.js-draw-path').length).toBeGreaterThan(0);
      expect(mobileSvg.querySelectorAll('.js-draw-path').length).toBeGreaterThan(0);

      const toggleBtn = screen.getByRole('button', { name: /Curvas de Nível/i });
      expect(toggleBtn).toHaveAttribute('aria-pressed', 'false');
      expect(screen.queryByText('+240m')).not.toBeInTheDocument();
    });

    it('toggles topographic elevation labels (+0m, +80m, +160m, +240m) on desktop and mobile SVGs when Curvas de Nível is clicked', () => {
      render(<TavolaVIAmalfi />);

      const svg = screen.getByTestId('amalfi-contours-svg');
      const mobileSvg = screen.getByTestId('amalfi-contours-mobile-svg');
      const toggleBtn = screen.getByRole('button', { name: /Curvas de Nível/i });

      fireEvent.click(toggleBtn);

      expect(toggleBtn).toHaveAttribute('aria-pressed', 'true');
      expect(svg).toHaveAttribute('data-contours', 'true');
      expect(mobileSvg).toHaveAttribute('data-contours', 'true');

      for (const elevation of ['+0m', '+80m', '+160m', '+240m']) {
        expect(within(svg).getByText(elevation)).toBeInTheDocument();
        expect(within(mobileSvg).getByText(elevation)).toBeInTheDocument();
      }

      fireEvent.click(toggleBtn);
      expect(toggleBtn).toHaveAttribute('aria-pressed', 'false');
      expect(svg).toHaveAttribute('data-contours', 'false');
      expect(mobileSvg).toHaveAttribute('data-contours', 'false');
      expect(screen.queryByText('+240m')).not.toBeInTheDocument();
    });
  });

  describe('TavolaVIISicilia', () => {
    it('renders TAVOLA VII with Cefalù and Sicilian beach plates and updates coastal note on click', () => {
      const { container } = render(<TavolaVIISicilia />);

      const section = container.querySelector('#sicilia');
      expect(section).toBeInTheDocument();
      expect(screen.getByText(/TAVOLA VII/i)).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: SICILIA.italianTitle })).toBeInTheDocument();
      expect(screen.getByText(SICILIA.coordinates)).toBeInTheDocument();
      expect(section?.textContent).not.toMatch(/zamel|isabela|2027|casamento/i);

      expect(screen.getByRole('img', { name: /Cefalù na Sicília/i })).toHaveAttribute(
        'src',
        CHAPTER_IMAGES.siciliaCefalu,
      );
      expect(screen.getByRole('img', { name: /Riserva dello Zingaro/i })).toHaveAttribute(
        'src',
        CHAPTER_IMAGES.siciliaZingaro,
      );
      expect(screen.getByRole('img', { name: /Scala dei Turchi/i })).toHaveAttribute(
        'src',
        CHAPTER_IMAGES.siciliaScala,
      );

      const coastSvg = screen.getByTestId('sicilia-coast-svg');
      expect(coastSvg).toBeInTheDocument();
      expect(coastSvg).toHaveAttribute('data-active-place', 'cefalu');
      expect(coastSvg.querySelectorAll('.js-draw-path').length).toBeGreaterThan(0);

      const note = screen.getByTestId('sicilia-place-note');
      expect(note).toHaveTextContent(/Cefalù/i);

      const zingaroBtn = screen.getByRole('button', { name: /II\. Riserva dello Zingaro/i });
      fireEvent.click(zingaroBtn);
      expect(zingaroBtn).toHaveAttribute('aria-pressed', 'true');
      expect(coastSvg).toHaveAttribute('data-active-place', 'zingaro');
      expect(coastSvg.querySelector('[data-place="zingaro"]')).toHaveAttribute(
        'data-highlighted',
        'true',
      );
      expect(note).toHaveTextContent(/água esmeralda|sete quilômetros/i);

      const scalaBtn = screen.getByRole('button', { name: /III\. Scala dei Turchi/i });
      fireEvent.click(scalaBtn);
      expect(scalaBtn).toHaveAttribute('aria-pressed', 'true');
      expect(coastSvg).toHaveAttribute('data-active-place', 'scala');
      expect(coastSvg.querySelector('[data-place="scala"]')).toHaveAttribute(
        'data-highlighted',
        'true',
      );
      expect(note).toHaveTextContent(/marga calcária|degraus brancos/i);

      const lemonImg = screen.getByRole('img', { name: /Limões sicilianos/i });
      expect(lemonImg).toHaveAttribute('src', CHAPTER_IMAGES.siciliaLimone);
      expect(lemonImg).toHaveClass('codex-photo');
      expect(screen.getByRole('heading', { name: /Limone di Sicilia/i })).toBeInTheDocument();
      expect(screen.getByTestId('sicilia-lemon-ledger')).toHaveTextContent(/Femminello Siracusano/i);
    });
  });

  describe('TavolaVIIIPalermo', () => {
    it('renders TAVOLA VIII with 4 Palermo plates, Arab-Norman arch SVG, and spoiler-free prose', () => {
      const { container } = render(<TavolaVIIIPalermo />);

      const section = container.querySelector('#palermo');
      expect(section).toBeInTheDocument();
      expect(screen.getByText(/TAVOLA VIII/i)).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: PALERMO.italianTitle })).toBeInTheDocument();
      expect(screen.getByText(PALERMO.coordinates)).toBeInTheDocument();

      const cattedrale = screen.getByRole('img', { name: /Cattedrale di Palermo/i });
      const arch = screen.getByRole('img', { name: /árabe-normanda e barroca/i });
      const quattroCanti = screen.getByRole('img', { name: /Quattro Canti/i });
      const mondello = screen.getByRole('img', { name: /Baía de Mondello/i });

      expect(cattedrale).toHaveAttribute('src', CHAPTER_IMAGES.palermoCattedrale);
      expect(arch).toHaveAttribute('src', CHAPTER_IMAGES.palermoArchitecture);
      expect(quattroCanti).toHaveAttribute('src', CHAPTER_IMAGES.palermoQuattroCanti);
      expect(mondello).toHaveAttribute('src', CHAPTER_IMAGES.palermoMondello);

      for (const img of [cattedrale, arch, quattroCanti, mondello]) {
        expect(img).toHaveClass('codex-photo');
      }

      const palermoSvg = screen.getByTestId('palermo-arch-svg');
      expect(palermoSvg).toBeInTheDocument();
      expect(palermoSvg).toHaveAttribute('data-geometry', 'false');
      expect(palermoSvg.querySelectorAll('.js-draw-path').length).toBeGreaterThan(0);

      const geometryBtn = screen.getByRole('button', { name: /Traçado de Compasso/i });
      expect(geometryBtn).toHaveAttribute('aria-pressed', 'false');
      expect(screen.queryByTestId('palermo-geometry-note')).not.toBeInTheDocument();

      fireEvent.click(geometryBtn);
      expect(geometryBtn).toHaveAttribute('aria-pressed', 'true');
      expect(palermoSvg).toHaveAttribute('data-geometry', 'true');
      expect(palermoSvg.querySelector('[data-layer="compass-geometry"]')).toHaveAttribute(
        'data-visible',
        'true',
      );
      expect(screen.getByTestId('palermo-geometry-note')).toHaveTextContent(/O₁ e O₂/i);

      expect(section?.textContent).not.toMatch(/zamel|isabela|2027|casamento/i);

      const toggleBtn = screen.getByRole('button', { name: /Abrir Nota de Margem/i });
      expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
      expect(toggleBtn).toHaveAttribute('aria-pressed', 'false');
      expect(screen.queryByTestId('palermo-margin-note')).not.toBeInTheDocument();
    });

    it('unfolds and closes the ruled sketchbook margin note bridging toward the twist on click', () => {
      render(<TavolaVIIIPalermo />);

      const toggleBtn = screen.getByRole('button', { name: /Abrir Nota de Margem/i });
      fireEvent.click(toggleBtn);

      expect(toggleBtn).toHaveAttribute('aria-expanded', 'true');
      expect(toggleBtn).toHaveAttribute('aria-pressed', 'true');

      const marginNote = screen.getByTestId('palermo-margin-note');
      expect(marginNote).toBeInTheDocument();
      expect(marginNote).toHaveTextContent(/caderno de referências/i);
      expect(marginNote.textContent).not.toMatch(/zamel|isabela|2027|casamento/i);

      fireEvent.click(toggleBtn);
      expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
      expect(screen.queryByTestId('palermo-margin-note')).not.toBeInTheDocument();
    });
  });
});
