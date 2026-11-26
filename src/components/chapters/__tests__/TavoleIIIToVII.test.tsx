import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { CHAPTERS, CHAPTER_IMAGES } from '../../../content/chapters';
import { TavolaIIINapoli } from '../TavolaIIINapoli';
import { TavolaIVVenezia } from '../TavolaIVVenezia';
import { TavolaVAmalfi } from '../TavolaVAmalfi';
import { TavolaVISicilia } from '../TavolaVISicilia';
import { TavolaVIIPalermo } from '../TavolaVIIPalermo';

const NAPOLI = CHAPTERS[2];
const VENEZIA = CHAPTERS[3];
const AMALFI = CHAPTERS[4];
const SICILIA = CHAPTERS[5];
const PALERMO = CHAPTERS[6];

describe('Tavole III–VII (Nápoles, Veneza, Amalfi, Sicília & Palermo)', () => {
  afterEach(() => {
    cleanup();
  });

  describe('TavolaIIINapoli', () => {
    it('renders TAVOLA III on a travertine band with diptych, oven SVG, gelato study, and spoiler-free copy', () => {
      const { container } = render(<TavolaIIINapoli />);

      const section = container.querySelector('#napoli');
      expect(section).toBeInTheDocument();
      expect(section?.className).toContain('--color-travertine');
      expect(screen.getByText(/TAVOLA III/i)).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: NAPOLI.italianTitle })).toBeInTheDocument();
      expect(screen.getByText(NAPOLI.coordinates)).toBeInTheDocument();
      expect(section?.textContent).not.toMatch(/zamel|isabela|2027|casamento/i);

      const pizzaImg = screen.getByRole('img', { name: /pizza napolitana/i });
      expect(pizzaImg).toHaveAttribute('src', CHAPTER_IMAGES.napoliPizza);
      expect(pizzaImg).toHaveClass('codex-photo');
      expect(pizzaImg.closest('.rounded-full')).toBeNull();
      expect(pizzaImg.closest('figure')).not.toBeNull();
      expect(screen.getByText(/Prancha III\.A · Forno e Massa/i)).toBeInTheDocument();

      const streetImg = screen.getByRole('img', { name: /rua de Nápoles/i });
      expect(streetImg).toHaveAttribute('src', CHAPTER_IMAGES.napoliStreet);
      expect(streetImg).toHaveClass('codex-photo');
      expect(streetImg.closest('figure')).not.toBeNull();
      expect(screen.getByText(/Prancha III\.B · Quartieri Spagnoli/i)).toBeInTheDocument();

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
      render(<TavolaIIINapoli />);

      const ovenSvg = screen.getByTestId('napoli-oven-svg');
      const stamp = screen.getByTestId('napoli-active-stamp');
      const note = screen.getByTestId('napoli-ritual-note');

      expect(stamp).toHaveTextContent('72h');

      const steps = [
        {
          id: 'forno',
          pattern: /485°C · Forno a Lenha/i,
          stampText: '485°C',
          notePattern: /pedra vulcânica|Vesúvio|lenha/i,
        },
        {
          id: 'perfeicao',
          pattern: /90s · Perfeição/i,
          stampText: '90s',
          notePattern: /noventa segundos|cúpula|calor/i,
        },
        {
          id: 'mesa',
          pattern: /Sem Pressa · A Mesa/i,
          stampText: 'Sem Pressa',
          notePattern: /mesa|ritual|convívio/i,
        },
        {
          id: 'fermentacao',
          pattern: /72h · Fermentação/i,
          stampText: '72h',
          notePattern: /fermentação|setenta e duas/i,
        },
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

  describe('TavolaIVVenezia', () => {
    it('renders TAVOLA IV with Grand Canal, 3 landmark plates, foundation & Rialto SVGs, and spoiler-free copy', () => {
      const { container } = render(<TavolaIVVenezia />);

      const section = container.querySelector('#venezia');
      expect(section).toBeInTheDocument();
      expect(section?.className).toContain('--color-parchment');
      expect(screen.getByText(/TAVOLA IV/i)).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: VENEZIA.italianTitle })).toBeInTheDocument();
      expect(screen.getByText(VENEZIA.coordinates)).toBeInTheDocument();
      expect(section?.textContent).not.toMatch(/zamel|isabela|2027|casamento/i);

      const photo = screen.getByRole('img', { name: /Grande Canal em Veneza/i });
      expect(photo).toHaveAttribute('src', CHAPTER_IMAGES.veneziaCanal);
      expect(photo).toHaveClass('codex-photo');

      const sanMarcoImg = screen.getByRole('img', { name: /Palazzo Ducale/i });
      const rialtoImg = screen.getByRole('img', { name: /Ponte di Rialto/i });
      const calliImg = screen.getByRole('img', { name: /Canal silencioso/i });

      expect(sanMarcoImg).toHaveAttribute('src', CHAPTER_IMAGES.veneziaSanMarco);
      expect(rialtoImg).toHaveAttribute('src', CHAPTER_IMAGES.veneziaRialto);
      expect(calliImg).toHaveAttribute('src', CHAPTER_IMAGES.veneziaCalli);

      for (const img of [sanMarcoImg, rialtoImg, calliImg]) {
        expect(img).toHaveClass('codex-photo');
      }

      const foundationSvg = screen.getByTestId('venice-foundation-svg');
      expect(foundationSvg).toBeInTheDocument();
      expect(foundationSvg).toHaveAttribute('data-submerged', 'false');
      expect(foundationSvg.querySelectorAll('.js-draw-path').length).toBeGreaterThan(0);

      const rialtoSvg = screen.getByTestId('rialto-svg');
      expect(rialtoSvg).toBeInTheDocument();
      expect(rialtoSvg).toHaveAttribute('data-thrust', 'false');
      expect(rialtoSvg.querySelectorAll('.js-draw-path').length).toBeGreaterThan(0);

      expect(screen.getByTestId('venezia-rialto-ledger')).toHaveTextContent(/12\.000 estacas/i);
      expect(screen.getByRole('button', { name: /Ver Abaixo da Linha d'Água/i })).toHaveAttribute(
        'aria-pressed',
        'false',
      );
      expect(screen.queryByTestId('venezia-submerged-note')).not.toBeInTheDocument();
    });

    it('toggles submerged pilings, landmark selector, and Rialto thrust lines cleanly', () => {
      render(<TavolaIVVenezia />);

      const foundationSvg = screen.getByTestId('venice-foundation-svg');
      const submergedBtn = screen.getByRole('button', { name: /Ver Abaixo da Linha d'Água/i });

      fireEvent.click(submergedBtn);
      expect(submergedBtn).toHaveAttribute('aria-pressed', 'true');
      expect(foundationSvg).toHaveAttribute('data-submerged', 'true');
      expect(screen.getByTestId('venezia-submerged-note')).toHaveTextContent(/lariço/i);

      fireEvent.click(submergedBtn);
      expect(submergedBtn).toHaveAttribute('aria-pressed', 'false');
      expect(screen.queryByTestId('venezia-submerged-note')).not.toBeInTheDocument();

      const placeNote = screen.getByTestId('venezia-place-note');
      expect(placeNote).toHaveTextContent(/San Marco/i);

      const rialtoPlaceBtn = screen.getByRole('button', { name: /II\. Ponte di Rialto/i });
      fireEvent.click(rialtoPlaceBtn);
      expect(rialtoPlaceBtn).toHaveAttribute('aria-pressed', 'true');
      expect(placeNote).toHaveTextContent(/Antonio da Ponte|28,8 metros/i);

      const calliPlaceBtn = screen.getByRole('button', { name: /III\. Calli & Canais/i });
      fireEvent.click(calliPlaceBtn);
      expect(calliPlaceBtn).toHaveAttribute('aria-pressed', 'true');
      expect(placeNote).toHaveTextContent(/Dorsoduro/i);

      const rialtoSvg = screen.getByTestId('rialto-svg');
      const thrustBtn = screen.getByRole('button', { name: /Linha de Empuxo · Estacas/i });
      expect(thrustBtn).toHaveAttribute('aria-pressed', 'false');
      expect(screen.queryByTestId('rialto-thrust-note')).not.toBeInTheDocument();

      fireEvent.click(thrustBtn);
      expect(thrustBtn).toHaveAttribute('aria-pressed', 'true');
      expect(rialtoSvg).toHaveAttribute('data-thrust', 'true');
      expect(rialtoSvg.querySelector('[data-layer="thrust-lines"]')).toHaveAttribute(
        'data-visible',
        'true',
      );
      expect(screen.getByTestId('rialto-thrust-note')).toHaveTextContent(/6\.000 estacas/i);
    });
  });

  describe('TavolaVAmalfi', () => {
    it('renders TAVOLA V with 3-image vertical triptych and Curvas de Nível toggle', () => {
      const { container } = render(<TavolaVAmalfi />);

      const section = container.querySelector('#amalfi');
      expect(section).toBeInTheDocument();
      expect(screen.getByText(/TAVOLA V/i)).toBeInTheDocument();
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
      expect(svg).toHaveAttribute('viewBox', '0 0 800 420');
      expect(svg).toHaveClass('hidden', 'md:block');
      expect(mobileSvg).toHaveAttribute('viewBox', '0 0 360 1440');
      expect(mobileSvg).toHaveClass('md:hidden');

      const toggleBtn = screen.getByRole('button', { name: /Curvas de Nível/i });
      fireEvent.click(toggleBtn);
      for (const elevation of ['+0m', '+80m', '+160m', '+240m']) {
        expect(within(svg).getByText(elevation)).toBeInTheDocument();
        expect(within(mobileSvg).getByText(elevation)).toBeInTheDocument();
      }
    });
  });

  describe('TavolaVISicilia', () => {
    it('renders TAVOLA VI with Cefalù and Sicilian beach plates and updates coastal note on click', () => {
      const { container } = render(<TavolaVISicilia />);

      const section = container.querySelector('#sicilia');
      expect(section).toBeInTheDocument();
      expect(screen.getByText(/TAVOLA VI/i)).toBeInTheDocument();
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
      expect(coastSvg).toHaveAttribute('data-active-place', 'cefalu');

      const note = screen.getByTestId('sicilia-place-note');
      fireEvent.click(screen.getByRole('button', { name: /II\. Riserva dello Zingaro/i }));
      expect(coastSvg).toHaveAttribute('data-active-place', 'zingaro');
      expect(note).toHaveTextContent(/água esmeralda|sete quilômetros/i);

      const lemonImg = screen.getByRole('img', { name: /Limões sicilianos/i });
      expect(lemonImg).toHaveAttribute('src', CHAPTER_IMAGES.siciliaLimone);
      expect(lemonImg).toHaveClass('codex-photo');
      expect(screen.getByRole('heading', { name: /Limone di Sicilia/i })).toBeInTheDocument();
      expect(screen.getByTestId('sicilia-lemon-ledger')).toHaveTextContent(
        /Femminello Siracusano/i,
      );
    });
  });

  describe('TavolaVIIPalermo', () => {
    it('renders TAVOLA VII with 4 Palermo plates, Arab-Norman arch SVG, and spoiler-free prose', () => {
      const { container } = render(<TavolaVIIPalermo />);

      const section = container.querySelector('#palermo');
      expect(section).toBeInTheDocument();
      expect(screen.getByText(/TAVOLA VII/i)).toBeInTheDocument();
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

      const palermoSvg = screen.getByTestId('palermo-arch-svg');
      const geometryBtn = screen.getByRole('button', { name: /Traçado de Compasso/i });
      fireEvent.click(geometryBtn);
      expect(palermoSvg).toHaveAttribute('data-geometry', 'true');
      expect(screen.getByTestId('palermo-geometry-note')).toHaveTextContent(/O₁ e O₂/i);

      expect(section?.textContent).not.toMatch(/zamel|isabela|2027|casamento/i);

      const toggleBtn = screen.getByRole('button', { name: /Abrir Nota de Margem/i });
      fireEvent.click(toggleBtn);
      const marginNote = screen.getByTestId('palermo-margin-note');
      expect(marginNote).toHaveTextContent(/caderno de referências/i);
      expect(marginNote.textContent).not.toMatch(/zamel|isabela|2027|casamento/i);
    });
  });
});
