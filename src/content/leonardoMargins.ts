/** Keys of the real Leonardo passages written in the margins of Tavola I. */
export type LeonardoNoteKey = 'v1' | 'arco' | 'cogn' | 'mate';

/** Procedural sketches available to the margins (see `src/lib/leonardoSketches.ts`). */
export type LeonardoSketchName = 'oct' | 'arch' | 'golden';

export interface LeonardoText {
  /** Original Italian passage (written mirrored). */
  readonly it: string;
  /** Portuguese translation (shown on hover / tap). */
  readonly pt: string;
}

/** A rectangle expressed as percentages of the hero section. */
export interface PercentBox {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export interface LeonardoNoteSpec {
  readonly key: LeonardoNoteKey;
  readonly maxLines: number;
  /** Rotation of the whole written block, in degrees. */
  readonly rotationDeg: number;
  readonly box: PercentBox;
}

interface LeonardoItemBase {
  readonly id: string;
  /** Where the drawing (image or sketch) is placed. */
  readonly drawingBox: PercentBox;
  /** The mirror-written note paired with the drawing. */
  readonly note: LeonardoNoteSpec;
}

/** Leonardo's original Vitruvian Man scan, revealed as if being drawn. */
export interface LeonardoOriginalItem extends LeonardoItemBase {
  readonly kind: 'original';
}

/** A procedurally generated pen sketch. */
export interface LeonardoSketchItem extends LeonardoItemBase {
  readonly kind: 'sketch';
  readonly sketch: LeonardoSketchName;
}

export type LeonardoItem = LeonardoOriginalItem | LeonardoSketchItem;

export interface LeonardoLayout {
  /** Hero width (px) the layout was designed at; fonts scale relative to it. */
  readonly referenceWidth: number;
  /** Multiplier applied to sketch stroke widths (thin hero boxes need heavier lines). */
  readonly strokeScale: number;
  /** Base handwriting font size in px. */
  readonly fontSizePx: number;
  readonly items: readonly LeonardoItem[];
}

/** Public path of the original Vitruvian Man drawing. */
export const LEONARDO_VITRUVIO_SRC = '/images/leonardo-vitruvio.jpg';

/** Real Leonardo passages (Italian) with Portuguese translations. */
export const LEONARDO_TEXTS: Readonly<Record<LeonardoNoteKey, LeonardoText>> = {
  v1: {
    it: "Vetruvio architetto mette nella sua opera d'architettura che le misure dell'omo sono dalla natura distribuite in questo modo cioè che 4 diti fa 1 palmo e 4 palmi fa 1 piede 6 palmi fa un cubito 4 cubiti fa 1 omo e 4 cubiti fa 1 passo e 24 palmi fa 1 omo e queste misure son ne' sua edifizi",
    pt: 'Vitrúvio, arquiteto, diz em sua obra de arquitetura que as medidas do homem são distribuídas pela natureza desta maneira: 4 dedos fazem 1 palmo, 4 palmos fazem 1 pé, 6 palmos fazem 1 côvado, 4 côvados fazem 1 homem, e 4 côvados fazem 1 passo, e 24 palmos fazem 1 homem; e essas medidas estão em seus edifícios',
  },
  arco: {
    it: "l'arco non è altro che una fortezza causata da due debolezze imperocché l'arco negli edifizi è composto di due quarti di circulo i quali ciascuno debolissimo per sé desidera cadere",
    pt: 'o arco nada mais é que uma força causada por duas fraquezas, pois o arco nos edifícios é feito de dois quartos de círculo, cada um fraquíssimo por si, que deseja cair',
  },
  cogn: {
    it: "ogni nostra cognizione principia da' sentimenti",
    pt: 'todo o nosso conhecimento começa pelos sentidos',
  },
  mate: {
    it: "non mi legga chi non è matematico ne' mia principi",
    pt: 'não me leia quem não for matemático, nos meus princípios',
  },
};

const DESKTOP_FRAME = { width: 1440, height: 900 } as const;
const MOBILE_FRAME = { width: 390, height: 844 } as const;

const round2 = (value: number): number => Math.round(value * 100) / 100;

/** Converts a mockup pixel rectangle into hero percentages. */
function pct(
  frame: { readonly width: number; readonly height: number },
  x: number,
  y: number,
  w: number,
  h: number,
): PercentBox {
  return {
    left: round2((x / frame.width) * 100),
    top: round2((y / frame.height) * 100),
    width: round2((w / frame.width) * 100),
    height: round2((h / frame.height) * 100),
  };
}

const desk = (x: number, y: number, w: number, h: number): PercentBox =>
  pct(DESKTOP_FRAME, x, y, w, h);
/** Compact desktop boxes are authored directly in hero percentages. */
const box = (left: number, top: number, width: number, height: number): PercentBox => ({
  left,
  top,
  width,
  height,
});
const mob = (x: number, y: number, w: number, h: number): PercentBox =>
  pct(MOBILE_FRAME, x, y, w, h);

/**
 * Desktop (>= 1024 px) margins: Vitruvian original + arch on the left,
 * central-plan church + golden section on the right. Coordinates come from the
 * approved 1440x900 mockup; note heights are estimated from line count (~32 px/line).
 */
export const DESKTOP_LAYOUT: LeonardoLayout = {
  referenceWidth: DESKTOP_FRAME.width,
  strokeScale: 1,
  fontSizePx: 26,
  items: [
    {
      id: 'vitruvio',
      kind: 'original',
      drawingBox: desk(70, 136, 232, 232),
      note: { key: 'v1', maxLines: 5, rotationDeg: -1.6, box: desk(52, 376, 250, 150) },
    },
    {
      id: 'arch',
      kind: 'sketch',
      sketch: 'arch',
      drawingBox: desk(86, 520, 200, 160),
      note: { key: 'arco', maxLines: 2, rotationDeg: 1.2, box: desk(52, 688, 280, 70) },
    },
    {
      id: 'oct',
      kind: 'sketch',
      sketch: 'oct',
      drawingBox: desk(1120, 146, 212, 214),
      note: { key: 'cogn', maxLines: 3, rotationDeg: 2.2, box: desk(1130, 378, 202, 70) },
    },
    {
      id: 'golden',
      kind: 'sketch',
      sketch: 'golden',
      drawingBox: desk(1118, 492, 214, 190),
      note: { key: 'mate', maxLines: 2, rotationDeg: -2, box: desk(1092, 688, 240, 70) },
    },
  ],
};

/**
 * Narrow desktop (1024–1279 px): the title runs on one wide line (15–85 % of the
 * hero) at 28–46 % of its height, so the drawings sit in slim outer columns
 * beside it and the notes go below the title's first line. Boxes are hero
 * percentages measured against the live hero at 1024x768–1279x800.
 */
export const COMPACT_DESKTOP_LAYOUT: LeonardoLayout = {
  referenceWidth: 1024,
  strokeScale: 1.5,
  fontSizePx: 21,
  items: [
    {
      id: 'vitruvio',
      kind: 'original',
      drawingBox: box(4.5, 18, 10, 24),
      note: { key: 'v1', maxLines: 4, rotationDeg: -1.6, box: box(3.5, 46, 22, 12) },
    },
    {
      id: 'arch',
      kind: 'sketch',
      sketch: 'arch',
      drawingBox: box(5, 59, 15, 16),
      note: { key: 'arco', maxLines: 2, rotationDeg: 1.2, box: box(3.5, 75.5, 22, 7) },
    },
    {
      id: 'oct',
      kind: 'sketch',
      sketch: 'oct',
      drawingBox: box(85.5, 17, 9, 24),
      note: { key: 'cogn', maxLines: 3, rotationDeg: 2.2, box: box(74, 46, 18, 7) },
    },
    {
      id: 'golden',
      kind: 'sketch',
      sketch: 'golden',
      drawingBox: box(78, 58, 14, 16),
      note: { key: 'mate', maxLines: 2, rotationDeg: -2, box: box(72, 75.5, 20, 7) },
    },
  ],
};

/**
 * Mobile / tablet (< 1024 px) margins: a band above the ring (Vitruvian + v1)
 * and one below it (arch + arco). Coordinates come from the 390x844 mockup;
 * note heights are estimated from line count (~28 px/line).
 */
export const MOBILE_LAYOUT: LeonardoLayout = {
  referenceWidth: MOBILE_FRAME.width,
  strokeScale: 1.7,
  fontSizePx: 21,
  items: [
    {
      id: 'vitruvio',
      kind: 'original',
      drawingBox: mob(12, 132, 132, 116),
      note: { key: 'v1', maxLines: 4, rotationDeg: -2, box: mob(150, 144, 228, 112) },
    },
    {
      id: 'arch',
      kind: 'sketch',
      sketch: 'arch',
      drawingBox: mob(252, 582, 126, 108),
      note: { key: 'arco', maxLines: 3, rotationDeg: 1.6, box: mob(12, 598, 232, 84) },
    },
  ],
};

/** Desktop items (alias of `DESKTOP_LAYOUT.items`). */
export const DESKTOP_ITEMS: readonly LeonardoItem[] = DESKTOP_LAYOUT.items;

/** Mobile items (alias of `MOBILE_LAYOUT.items`). */
export const MOBILE_ITEMS: readonly LeonardoItem[] = MOBILE_LAYOUT.items;
