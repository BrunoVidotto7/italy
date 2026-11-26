export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface RunawayInput {
  arenaWidth: number;
  arenaHeight: number;
  buttonWidth: number;
  buttonHeight: number;
  avoidRect: Rect;
  currentPos: { x: number; y: number };
  padding?: number;
  avoidMargin?: number;
  minMove?: number;
  rng?: () => number;
}

interface Point {
  x: number;
  y: number;
}

interface Bounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

const DEFAULT_PADDING = 12;
const DEFAULT_AVOID_MARGIN = 12;
const DEFAULT_MIN_MOVE = 48;
const MAX_RANDOM_SAMPLES = 40;

function resolveAxisBounds(
  arenaSize: number,
  buttonSize: number,
  padding: number,
): { min: number; max: number } {
  const usable = Math.max(0, arenaSize - buttonSize);
  const safePad = Math.min(Math.max(0, padding), usable / 2);
  return { min: safePad, max: usable - safePad };
}

function expandRect(rect: Rect, margin: number): Rect {
  const safeMargin = Math.max(0, margin);
  return {
    x: rect.x - safeMargin,
    y: rect.y - safeMargin,
    width: rect.width + safeMargin * 2,
    height: rect.height + safeMargin * 2,
  };
}

function rectsOverlap(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function distanceBetween(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function isValidCandidate(
  pos: Point,
  buttonWidth: number,
  buttonHeight: number,
  forbidden: Rect,
  currentPos: Point,
  minMove: number,
): boolean {
  const candidateRect: Rect = { x: pos.x, y: pos.y, width: buttonWidth, height: buttonHeight };
  return !rectsOverlap(candidateRect, forbidden) && distanceBetween(pos, currentPos) >= minMove;
}

function sampleRandomPosition(
  bounds: Bounds,
  buttonWidth: number,
  buttonHeight: number,
  avoidExpanded: Rect,
  currentPos: Point,
  minMove: number,
  rng: () => number,
): Point | null {
  const spanX = bounds.maxX - bounds.minX;
  const spanY = bounds.maxY - bounds.minY;

  for (let i = 0; i < MAX_RANDOM_SAMPLES; i += 1) {
    const candidate: Point = {
      x: bounds.minX + rng() * spanX,
      y: bounds.minY + rng() * spanY,
    };
    if (
      isValidCandidate(candidate, buttonWidth, buttonHeight, avoidExpanded, currentPos, minMove)
    ) {
      return candidate;
    }
  }

  return null;
}

function buildFallbackCandidates(bounds: Bounds): Point[] {
  const midX = (bounds.minX + bounds.maxX) / 2;
  const midY = (bounds.minY + bounds.maxY) / 2;

  return [
    { x: bounds.minX, y: bounds.minY },
    { x: bounds.maxX, y: bounds.minY },
    { x: bounds.minX, y: bounds.maxY },
    { x: bounds.maxX, y: bounds.maxY },
    { x: midX, y: bounds.minY },
    { x: midX, y: bounds.maxY },
    { x: bounds.minX, y: midY },
    { x: bounds.maxX, y: midY },
  ];
}

function pickFarthestValidCandidate(
  candidates: readonly Point[],
  buttonWidth: number,
  buttonHeight: number,
  forbidden: Rect,
  currentPos: Point,
  minMove: number,
): Point | null {
  let best: Point | null = null;
  let bestDistance = -1;

  for (const candidate of candidates) {
    if (!isValidCandidate(candidate, buttonWidth, buttonHeight, forbidden, currentPos, minMove)) {
      continue;
    }
    const distance = distanceBetween(candidate, currentPos);
    if (distance > bestDistance) {
      best = candidate;
      bestDistance = distance;
    }
  }

  return best;
}

function pickFarthestFromCenter(
  candidates: readonly Point[],
  buttonWidth: number,
  buttonHeight: number,
  avoidRect: Rect,
): Point {
  const avoidCenter: Point = {
    x: avoidRect.x + avoidRect.width / 2,
    y: avoidRect.y + avoidRect.height / 2,
  };
  let best = candidates[0];
  let bestDistance = -1;

  for (const candidate of candidates) {
    const center: Point = { x: candidate.x + buttonWidth / 2, y: candidate.y + buttonHeight / 2 };
    const distance = distanceBetween(center, avoidCenter);
    if (distance > bestDistance) {
      best = candidate;
      bestDistance = distance;
    }
  }

  return best;
}

function pickFallbackPosition(
  bounds: Bounds,
  buttonWidth: number,
  buttonHeight: number,
  avoidExpanded: Rect,
  avoidRaw: Rect,
  currentPos: Point,
  minMove: number,
): Point {
  const candidates = buildFallbackCandidates(bounds);

  return (
    pickFarthestValidCandidate(
      candidates,
      buttonWidth,
      buttonHeight,
      avoidExpanded,
      currentPos,
      minMove,
    ) ??
    pickFarthestValidCandidate(
      candidates,
      buttonWidth,
      buttonHeight,
      avoidExpanded,
      currentPos,
      0,
    ) ??
    pickFarthestValidCandidate(
      candidates,
      buttonWidth,
      buttonHeight,
      avoidRaw,
      currentPos,
      minMove,
    ) ??
    pickFarthestValidCandidate(candidates, buttonWidth, buttonHeight, avoidRaw, currentPos, 0) ??
    pickFarthestFromCenter(candidates, buttonWidth, buttonHeight, avoidRaw)
  );
}

/**
 * Computes a collision-free, strictly bounded target coordinate for the runaway
 * "Não" button inside the interactive invitation arena.
 */
export function computeRunawayPosition(input: RunawayInput): { x: number; y: number } {
  const padding = input.padding ?? DEFAULT_PADDING;
  const avoidMargin = input.avoidMargin ?? DEFAULT_AVOID_MARGIN;
  const minMove = Math.max(0, input.minMove ?? DEFAULT_MIN_MOVE);
  const rng = input.rng ?? Math.random;

  const xBounds = resolveAxisBounds(input.arenaWidth, input.buttonWidth, padding);
  const yBounds = resolveAxisBounds(input.arenaHeight, input.buttonHeight, padding);
  const bounds: Bounds = {
    minX: xBounds.min,
    maxX: xBounds.max,
    minY: yBounds.min,
    maxY: yBounds.max,
  };
  const avoidExpanded = expandRect(input.avoidRect, avoidMargin);

  const sampled = sampleRandomPosition(
    bounds,
    input.buttonWidth,
    input.buttonHeight,
    avoidExpanded,
    input.currentPos,
    minMove,
    rng,
  );
  if (sampled) {
    return sampled;
  }

  return pickFallbackPosition(
    bounds,
    input.buttonWidth,
    input.buttonHeight,
    avoidExpanded,
    input.avoidRect,
    input.currentPos,
    minMove,
  );
}
