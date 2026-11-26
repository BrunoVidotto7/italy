# Tavola I Leonardo Margins — Implementation Plan

**Spec:** `docs/superpowers/specs/2026-11-25-tavola-i-leonardo-margins-design.md`
**Reference implementation (port from it):** `docs/superpowers/specs/2026-11-25-tavola-i-leonardo-margins-mockup.html` — functions `skOct`, `skArch`, `skGolden`, helpers `arc/circ/quad/subdiv/wobble/toD`, `TX` texts, `drawSketch`, `drawOriginal`, `breakFree`, `writeBlock`, layout `DESK`/`MOB`.

**Ground rules:** work directly on `main`; the working tree contains the user's uncommitted work — do **not** modify, stage, revert or commit any file not listed here; do not commit at all. Do not touch `App.tsx`, `src/content/chapters.ts`, or other chapters. Run `npx vitest run` and `npx tsc --noEmit` (or `npm run build`) at the end of each task.

## File structure
```
index.html                                   (modify: add Mrs Saint Delafield to the Google Fonts link)
public/images/leonardo-vitruvio.jpg          (already added)
src/content/leonardoMargins.ts               (texts it/pt + layout specs desktop/mobile)
src/lib/leonardoSketches.ts                  (pure geometry: oct, arch, golden → strokes + labels)
src/lib/handwriting.ts                       (seeded rng, line breaking, per-line/per-char jitter specs, reveal timing)
src/lib/__tests__/leonardoSketches.test.ts
src/lib/__tests__/handwriting.test.ts
src/components/leonardo/SketchDrawing.tsx    (SVG, pen animation, nib, labels)
src/components/leonardo/OriginalDrawing.tsx  (image + sweep-mask reveal + nib)
src/components/leonardo/MirrorNote.tsx       (handwritten mirrored block, reveal, hover/tap translation)
src/components/leonardo/LeonardoMargins.tsx  (layout, start-when-not-inert, reduced motion)
src/components/leonardo/__tests__/LeonardoMargins.test.tsx
src/components/chapters/TavolaIDaVinci.tsx   (modify: render <LeonardoMargins /> between canvas layer and content)
```

## Task 1 — Pure modules (content, sketches, handwriting) + tests
- `leonardoMargins.ts`: `LEONARDO_TEXTS` (`v1`, `arco`, `cogn`, `mate`; `{ it, pt }` copied verbatim from mockup `TX`), `DESKTOP_ITEMS` and `MOBILE_ITEMS` (kind `original|sketch`, sketch name, note key, maxLines, rotation, box as percentages of the hero).
- `leonardoSketches.ts`: `type Stroke = { points: [number,number][]; width; opacity; color: 'ink'|'construction'|'accent'; fast?: boolean }`, `type Sketch = { strokes; labels: {x,y,text}[] }`, `buildSketch(name: 'oct'|'arch'|'golden', rng): Sketch` (port geometry; apply `subdiv` + `wobble` with the injected rng), `strokesToPath(points)`.
- `handwriting.ts`: `createRng(seed)` (mulberry32), `breakLines(text, maxChars range, maxLines, rng)` (word-wrap with irregular targets, truncate to maxLines), `lineStyle(rng)` (indent %, rotation, opacity drift, size factor), `charJitter(rng)`, `writingDurations(lines, minCps=7, maxTotalMs=17000)`.
- Tests: oct has 8 apses + labels a/b; arch keystone stroke uses accent; golden has labels incl. φ; all points finite and inside 0–200; rng determinism; breakLines never exceeds maxLines, preserves word order, no empty lines; durations respect min cps and max total.

## Task 2 — Components, integration, font
- `SketchDrawing`: renders `<svg viewBox="0 0 200 200">`; when `active`, animates strokes sequentially (dashoffset by length at ~125 u/s, fast strokes 0.8×, min durations 280/110 ms, pauses 160/60 ms), nib circle follows `getPointAtLength`; then labels fade in. `instant` prop renders final state. Calls `onDone`.
- `OriginalDrawing`: `<img src="/images/leonardo-vitruvio.jpg">` with `filter: grayscale(1) contrast(2.6) brightness(1.18) sepia(.35); mix-blend-mode: multiply`, mask = linear sweep ∩ radial vignette (see mockup), 15 s reveal with zig-zag nib; `instant` → fully revealed. Ensure no ancestor between it and the hero background creates an isolated stacking context that breaks multiply (no transform/opacity/z-index on its wrappers).
- `MirrorNote`: block rotated; inner `.it` mirrored; each line its own element with per-char spans (jitter) and clip-path reveal right→left in visual terms (`inset(-30% X% -30% 0)` in local coords), nib dot; `.pt` translation overlay shown on hover and on tap (toggle state, `aria-label` with Portuguese text, `role="note"`), font `"Mrs Saint Delafield", cursive`.
- `LeonardoMargins`: `aria-hidden` decorative wrapper except notes' accessible translation; chooses desktop/mobile layout via `matchMedia('(min-width: 1024px)')`; starts when the section's closest `[inert]` ancestor disappears (MutationObserver on document subtree attributes `inert`, plus initial check) and fonts are loaded (`document.fonts.load('26px "Mrs Saint Delafield"')`, guarded); random start stagger 0–2.2 s; reduced motion → all `instant`. Cleans up on unmount.
- `index.html`: add `family=Mrs+Saint+Delafield` to the existing fonts URL.
- `TavolaIDaVinci.tsx`: insert `<LeonardoMargins />` as an absolutely positioned layer above the canvas layer and below the text content (`pointer-events-none` except notes). Do not change anything else.
- Tests (`LeonardoMargins.test.tsx`, jsdom): with reduced motion mocked → renders 4 notes (desktop media mocked true) with Italian text present and Portuguese translation available; with an `inert` ancestor → does not start (no nib/progress) until `inert` is removed; mobile layout renders 2 items. Keep existing TavolaIDaVinci tests passing.

## Task 3 — Verification
- `npx vitest run`, `npx tsc --noEmit`, `npx vite build --outDir <tmp>` (do not overwrite the project's `dist/`).
- Visual check at 1440×900 and 390×844 (headless Chrome screenshots after ~25 s): nothing overlaps title/buttons/header/footer/dots; drawings and notes complete and stay still.
