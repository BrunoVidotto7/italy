import { type JSX, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  COMPACT_DESKTOP_LAYOUT,
  DESKTOP_LAYOUT,
  LEONARDO_TEXTS,
  type LeonardoItem,
  type LeonardoLayout,
  MOBILE_LAYOUT,
} from '../../content/leonardoMargins';
import { prefersReducedMotion } from '../../lib/reducedMotion';
import { MirrorNote } from './MirrorNote';
import { OriginalDrawing } from './OriginalDrawing';
import { SketchDrawing } from './SketchDrawing';

export const DESKTOP_QUERY = '(min-width: 1024px)';
/** From this width the hero title wraps into two narrower lines and the full desktop layout fits. */
export const WIDE_DESKTOP_QUERY = '(min-width: 1280px)';
/** Every drawing and note starts at a random moment within this window. */
export const START_STAGGER_MS = 2200;
/** Give up waiting for the handwriting font after this long. */
const FONT_WAIT_MS = 3000;
const HANDWRITING_FONT_PROBE = '26px "Mrs Saint Delafield"';

const MIN_FONT_SCALE = 0.8;
/** Hero width is tracked in steps of this many px, debounced. */
const WIDTH_STEP_PX = 32;
const RESIZE_DEBOUNCE_MS = 150;
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

const quantiseWidth = (width: number): number | null =>
  width > 0 ? Math.max(WIDTH_STEP_PX, Math.round(width / WIDTH_STEP_PX) * WIDTH_STEP_PX) : null;

/** Subscribes to a media query list, with the legacy listener API as fallback. */
function onMediaChange(media: string, listener: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {};
  const query = window.matchMedia(media);
  if (typeof query?.addEventListener === 'function') {
    query.addEventListener('change', listener);
    return () => query.removeEventListener('change', listener);
  }
  if (typeof query?.addListener === 'function') {
    query.addListener(listener);
    return () => query.removeListener(listener);
  }
  return () => {};
}
const MAX_FONT_SCALE = 1.25;

type LayoutName = 'desktop' | 'compact' | 'mobile';

const LAYOUTS: Readonly<Record<LayoutName, LeonardoLayout>> = {
  desktop: DESKTOP_LAYOUT,
  compact: COMPACT_DESKTOP_LAYOUT,
  mobile: MOBILE_LAYOUT,
};

function currentLayoutName(): LayoutName {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'desktop';
  if (window.matchMedia(DESKTOP_QUERY).matches !== true) return 'mobile';
  return window.matchMedia(WIDE_DESKTOP_QUERY).matches === true ? 'desktop' : 'compact';
}

/** Resolves once the handwriting font is ready (or unavailable / too slow). */
function waitForHandwritingFont(): Promise<void> {
  const fonts = typeof document !== 'undefined' ? document.fonts : undefined;
  if (!fonts || typeof fonts.load !== 'function') return Promise.resolve();
  let timeoutId = 0;
  const timeout = new Promise<void>((resolve) => {
    timeoutId = window.setTimeout(resolve, FONT_WAIT_MS);
  });
  const loaded = fonts.load(HANDWRITING_FONT_PROBE).then(
    () => undefined,
    () => undefined,
  );
  return Promise.race([loaded, timeout]).finally(() => window.clearTimeout(timeoutId));
}

/** Random start delays, two per item (drawing, note). */
function drawStagger(count: number): number[] {
  return Array.from({ length: count * 2 }, () => Math.random() * START_STAGGER_MS);
}

function itemSeed(item: LeonardoItem, index: number, salt: number): number {
  let hash = salt;
  for (const char of item.id) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0;
  return (hash + index * 7919) >>> 0;
}

/**
 * Leonardo working in the margins of Tavola I: his original Vitruvian Man and
 * pen studies are drawn, and mirror-written notes are penned, all together and
 * slowly, once the page is revealed (no `[inert]` ancestor) — then they stay.
 *
 * Positioned as a plain absolute layer without z-index or other isolation, so
 * the image's `mix-blend-mode: multiply` still reaches the hero parchment; it
 * paints above the canvas layer by DOM order. Notes carry their own z-index so
 * they sit above the hero content and stay hoverable.
 *
 * Once the pen has started, any later change (breakpoint, hero width, reduced
 * motion) shows the margins in their final state instead of writing them again.
 */
export function LeonardoMargins(): JSX.Element {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [layoutName, setLayoutName] = useState<LayoutName>(currentLayoutName);
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion);
  const [heroWidth, setHeroWidth] = useState<number | null>(null);
  const [delays, setDelays] = useState<number[] | null>(null);
  /** True once a change happened after the start: render everything finished. */
  const [settled, setSettled] = useState(false);
  const startedRef = useRef(false);

  const layout = LAYOUTS[layoutName];
  const frameWidth = layout.referenceWidth;

  useEffect(() => {
    const updateLayout = (): void => {
      if (startedRef.current) setSettled(true);
      setLayoutName(currentLayoutName());
    };
    const updateMotion = (): void => {
      const reduce = prefersReducedMotion();
      if (reduce) setSettled(true);
      setReducedMotion(reduce);
    };
    const unsubscribes = [
      onMediaChange(DESKTOP_QUERY, updateLayout),
      onMediaChange(WIDE_DESKTOP_QUERY, updateLayout),
      onMediaChange(REDUCED_MOTION_QUERY, updateMotion),
    ];
    return () => unsubscribes.forEach((unsubscribe) => unsubscribe());
  }, []);

  // Line breaking and font size follow the hero width (quantised, debounced).
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    let current = quantiseWidth(root.clientWidth);
    setHeroWidth(current);
    if (typeof ResizeObserver !== 'function') return undefined;

    let timeoutId = 0;
    const observer = new ResizeObserver(() => {
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        const next = quantiseWidth(root.clientWidth);
        if (next === current) return;
        current = next;
        if (startedRef.current) setSettled(true);
        setHeroWidth(next);
      }, RESIZE_DEBOUNCE_MS);
    });
    observer.observe(root);
    return () => {
      window.clearTimeout(timeoutId);
      observer.disconnect();
    };
  }, []);

  // Start once nothing above us is inert (preloader done) and the font is ready.
  useEffect(() => {
    if (reducedMotion) return undefined;
    const root = rootRef.current;
    if (!root) return undefined;

    let cancelled = false;
    let observer: MutationObserver | null = null;

    const start = (): void => {
      observer?.disconnect();
      observer = null;
      void waitForHandwritingFont().then(() => {
        if (cancelled) return;
        startedRef.current = true;
        setDelays(
          drawStagger(Math.max(...Object.values(LAYOUTS).map((entry) => entry.items.length))),
        );
      });
    };

    if (!root.closest('[inert]')) {
      start();
    } else if (typeof MutationObserver === 'function') {
      observer = new MutationObserver(() => {
        if (!root.closest('[inert]')) start();
      });
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['inert'],
        subtree: true,
      });
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
    };
  }, [reducedMotion]);

  const width = heroWidth ?? frameWidth;
  const fontScale = Math.min(MAX_FONT_SCALE, Math.max(MIN_FONT_SCALE, width / frameWidth));
  const fontPx = Math.round(layout.fontSizePx * fontScale * 10) / 10;
  const active = delays !== null;
  const instant = reducedMotion || settled;

  return (
    <div
      ref={rootRef}
      className="pointer-events-none absolute inset-0"
      data-leonardo-margins={layoutName}
      data-started={active || instant ? 'true' : 'false'}
      data-settled={instant ? 'true' : 'false'}
    >
      {layout.items.map((item, index) => {
        const drawingDelay = delays?.[index * 2] ?? 0;
        const noteDelay = delays?.[index * 2 + 1] ?? 0;
        const { drawingBox, note } = item;
        return [
          <div
            key={`${item.id}-drawing`}
            aria-hidden="true"
            data-leonardo-drawing={item.id}
            className="absolute"
            style={{
              left: `${drawingBox.left}%`,
              top: `${drawingBox.top}%`,
              width: `${drawingBox.width}%`,
              height: `${drawingBox.height}%`,
            }}
          >
            {item.kind === 'original' ? (
              <OriginalDrawing active={active} instant={instant} delayMs={drawingDelay} />
            ) : (
              <SketchDrawing
                sketch={item.sketch}
                seed={itemSeed(item, index, 0x51ed)}
                strokeScale={layout.strokeScale}
                active={active}
                instant={instant}
                delayMs={drawingDelay}
              />
            )}
          </div>,
          <MirrorNote
            key={`${item.id}-note`}
            text={LEONARDO_TEXTS[note.key]}
            maxLines={note.maxLines}
            rotationDeg={note.rotationDeg}
            box={note.box}
            fontPx={fontPx}
            widthPx={(note.box.width / 100) * width}
            seed={itemSeed(item, index, 0xa11ce)}
            active={active}
            instant={instant}
            delayMs={noteDelay}
          />,
        ];
      })}
    </div>
  );
}
