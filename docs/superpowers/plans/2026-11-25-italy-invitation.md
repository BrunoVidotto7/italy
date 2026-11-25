# Codex Italiae Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an interactive, minimalist, Renaissance-architectural Italian storytelling website ("Códice em Pergaminho") for Isabela ("Zamel") that opens with animated 3D-projected Da Vinci ink geometry, guides her through 7 scroll-and-click chapters of Italy, and culminates in a surprise personal invitation from Bruno Vidotto for a 3-month trip starting March 2027 (Rome, Venice, Palermo) with a runaway "Não" button and a "Projeto Aprovado" closing plate.

**Architecture:** Single-page React + TypeScript + Vite application styled with Tailwind CSS v4 and custom Option B parchment design tokens. Lenis provides inertial smooth scrolling synchronized with GSAP ScrollTrigger for Oryzo-inspired scroll pacing, paired with a custom high-DPR HTML5 2D Canvas engine for 3D-projected Da Vinci ink geometry, handcrafted architectural SVGs, and locally bundled optimized WebP photography preloaded behind an architectural curtain.

**Tech Stack:** React 19, TypeScript, Vite, Tailwind CSS v4, GSAP (`ScrollTrigger`), Lenis, HTML5 2D Canvas, Vitest, React Testing Library, `cwebp` (asset optimization).

**Spec:** `docs/superpowers/specs/2026-11-25-italy-invitation-design.md`

## Global Constraints

- **Palette (Option B Parchment):** `--color-parchment: #d8cbb8`, `--color-travertine: #bfb4a3`, `--color-bone: #e7e5e4`, `--color-ink: #2c2c2c`, `--color-ink-muted: #595855`, `--color-rule: rgba(44, 44, 44, 0.20)`, `--color-ochre: #d49653`, `--color-sienna: #9a5b1f`, `--color-ceremony: #292622`, `--color-ceremony-text: #ffedd7`. Never use pure `#ffffff` as page background, drop shadows, neon gradients, or tourist flag clichés.
- **Typography:** `Bodoni Moda` (display/chapter uppercase headings, tracking `-0.03em` to `-0.04em`, line-height `0.85–0.92`), `Cormorant Garamond` (italic subtitles/quotes), `DM Sans` (body prose, metadata, controls), `Bad Script` (strictly for Bruno Vidotto's signature and personal closing note).
- **Personalization (isolated in `src/content/personal.ts`):** Recipient `Isabela` / nickname `Zamel`, sender `Bruno Vidotto`, start date `Março 2027`, phases `Roma & Veneza · 10 dias` and `Palermo, Sicília · até completar 3 meses` (`90 dias`), suggested closing quote verbatim from spec.
- **Language:** Brazilian Portuguese prose & UI controls; restrained Italian editorial titles/labels (`SULLE TRACCE DEL TEMPO`, `TAVOLA I–VIII`, `Firenze`, `Napoli`, `Venezia`, `Palermo`).
- **Spoiler Protection:** Top-right shows only passive chapter counter (`TAVOLA I / VIII`) and scroll progress hairline (no skip button). Right-edge dots `I`–`VII` jump to chapters; dot `VIII` (`VIII · Epílogo`) stays locked until reaching Tavola VII/VIII.
- **Responsive & Asset Reliability:** Full support from `375px` mobile to `1440px+` desktop. All chapter photos bundled locally in `public/images/*.webp` (no fragile third-party hotlinks). Silent by default (no autoplay audio). Static build in `dist/`.
- **Repo Hygiene:** Ignore `.superpowers/`, `node_modules/`, and `dist/` in `.gitignore`.

## Review Focus

1. **Preloader hang on slow/failed image:** If any image stalls or rejects, `preloadAssets` must settle via per-image error tolerance and an overall `5000ms` safety cap so the site always opens. *(Pinned in Task 2)*
2. **Runaway "Não" clipping or overlapping "Sim" on narrow mobile (`375px`):** `computeRunawayPosition` must keep the button strictly inside padded arena bounds and non-overlapping with the "Sim" bounding rect with safety padding, using a deterministic fallback corner if random sampling saturates. *(Pinned in Task 7)*
3. **Mobile touch accidentally triggering a "Não" rejection:** On touch devices (`pointerdown` / `touchstart` / `click`), interacting with "Não" must dodge immediately and update the witty footnote without ever triggering a rejection state. *(Pinned in Task 7)*
4. **Early spoiler click on right-edge dot `VIII`:** Clicking dot `VIII` while `epilogueUnlocked` is `false` must be ignored (`disabled`), keeping the label neutral (`VIII · Epílogo`) until natural scroll reaches Tavola VII/VIII. *(Pinned in Task 3)*
5. **High-DPR / zero-dimension / `prefers-reduced-motion` Da Vinci canvas:** `projectPoint3D` and `DaVinciCanvas` must handle zero viewport sizes without `NaN`, clamp DPR cleanly, render a crisp static architectural pose under `prefers-reduced-motion: reduce`, and cancel `requestAnimationFrame` on unmount. *(Pinned in Task 4)*

---

## File Structure

```text
.gitignore
index.html
package.json
tsconfig.json
vite.config.ts
vitest.config.ts
public/
  images/
    roma-colosseum.webp
    firenze-duomo.webp
    napoli-pizza.webp
    napoli-street.webp
    venezia-canal.webp
    amalfi-1.webp
    amalfi-2.webp
    amalfi-3.webp
    palermo-architecture.webp
src/
  main.tsx
  App.tsx
  index.css
  styles/
    tokens.css
  content/
    personal.ts
    chapters.ts
  lib/
    preloader.ts
    navigationState.ts
    davinciGeometry.ts
    runawayPosition.ts
  hooks/
    useSmoothScroll.ts
  components/
    Preloader.tsx
    CodexChrome.tsx
    DaVinciCanvas.tsx
    CelebrationCanvas.tsx
    svg/
      ColosseumElevation.tsx
      BrunelleschiDome.tsx
      VeniceFoundation.tsx
      AmalfiContours.tsx
      ItinerarySchematic.tsx
    chapters/
      TavolaIDaVinci.tsx
      TavolaIIRoma.tsx
      TavolaIIIFirenze.tsx
      TavolaIVNapoli.tsx
      TavolaVVenezia.tsx
      TavolaVIAmalfi.tsx
      TavolaVIIPalermo.tsx
      TavolaVIIIInvite.tsx
```

---

### Task 1: Project Scaffolding, Design System Tokens, Content Config & Bundled Photography

**Files:**
- Create: `.gitignore`, `package.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `index.html`
- Create: `src/styles/tokens.css`, `src/index.css`, `src/main.tsx`
- Create: `src/content/personal.ts`, `src/content/chapters.ts`
- Create: `public/images/{roma-colosseum,firenze-duomo,napoli-pizza,napoli-street,venezia-canal,amalfi-1,amalfi-2,amalfi-3,palermo-architecture}.webp`
- Test: `src/content/__tests__/content.test.ts`

**Interfaces:**
- Produces:
  - `src/content/personal.ts`: `PERSONAL_CONFIG: PersonalConfig` (`recipientName`, `recipientNickname`, `senderName`, `startDate`, `totalDays`, `phases`, `revealEyebrow`, `revealParagraphs`, `inviteQuestion`, `dodgeFootnotes`, `closingQuote`, `approvalStampLabel`).
  - `src/content/chapters.ts`: `ChapterId` (`1 | 2 | 3 | 4 | 5 | 6 | 7 | 8`), `ChapterMeta` (`id`, `roman`, `slug`, `navLabel`, `italianTitle`, `portugueseTitle`, `coordinates`), `CHAPTERS: readonly ChapterMeta[]`, `CHAPTER_IMAGES: Record<ChapterImageKey, string>`, `ALL_PRELOAD_IMAGES: readonly string[]`.

- [ ] **Step 1: Initialize git repo, `.gitignore`, and npm/Vite/Tailwind/Vitest project**

Initialize git in `/Users/brunovidotto/Documents/bruno/projects/italy`, create `.gitignore` ignoring `node_modules/`, `dist/`, `.superpowers/`, `.DS_Store`, and scaffold `package.json` with dependencies `react`, `react-dom`, `gsap`, `lenis` and devDependencies `typescript`, `vite`, `@vitejs/plugin-react`, `tailwindcss`, `@tailwindcss/vite`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `@types/react`, `@types/react-dom`. Configure `tsconfig.json`, `vite.config.ts`, `vitest.config.ts` (`environment: 'jsdom'`, `setupFiles`), and `index.html` (`lang="pt-BR"`, title `Sulle Tracce del Tempo — Codex Italiae`, Google Fonts `<link>` loading `Bodoni Moda`, `Cormorant Garamond`, `DM Sans`, `Bad Script`). Run `npm install`.

- [ ] **Step 2: Create design system tokens and base stylesheet**

Create `src/styles/tokens.css` defining all Option B CSS custom properties verbatim from Global Constraints, typography helper classes (`.font-display`, `.font-serif-italic`, `.font-sans`, `.font-signature`), paper grain SVG noise overlay class (`.paper-grain`, `opacity: 0.035`, `pointer-events: none`), hairline rules (`.codex-rule`), and Amrit Palace framed action button styles (`.btn-framed`, `.btn-framed-ochre`, `.btn-chip`, `border-radius: 2px`, `1px` offset outer outline). Import Tailwind v4 and `tokens.css` in `src/index.css` and set parchment body defaults.

- [ ] **Step 3: Download and optimize curated Italy photographs to `public/images/*.webp`**

Fetch 9 high-resolution free-license architectural/editorial photographs (Wikimedia Commons / Unsplash open URLs) for Rome Colosseum, Florence Duomo, Neapolitan pizza, Naples alley, Venice Grand Canal, 3 Amalfi Coast scenes, and Palermo architecture. Resize/convert each to optimized WebP (max width `1600px`, quality `82`) via `cwebp` into `public/images/`. Verify every file exists and is > 15KB.

- [ ] **Step 4: Write failing content & asset integrity test**

```ts
// src/content/__tests__/content.test.ts
import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ALL_PRELOAD_IMAGES, CHAPTERS } from '../chapters';
import { PERSONAL_CONFIG } from '../personal';

describe('content configuration and local image manifest', () => {
  it('defines all 8 chapters in Roman order with a spoiler-safe VIII label', () => {
    expect(CHAPTERS).toHaveLength(8);
    expect(CHAPTERS.map((c) => c.roman)).toEqual(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']);
    expect(CHAPTERS[7].navLabel).toBe('VIII · Epílogo');
    expect(CHAPTERS[7].navLabel.toLowerCase()).not.toContain('zamel');
  });

  it('contains Bruno and Zamel personal reveal values verbatim', () => {
    expect(PERSONAL_CONFIG.recipientName).toBe('Isabela');
    expect(PERSONAL_CONFIG.recipientNickname).toBe('Zamel');
    expect(PERSONAL_CONFIG.senderName).toBe('Bruno Vidotto');
    expect(PERSONAL_CONFIG.startDate).toBe('Março 2027');
    expect(PERSONAL_CONFIG.totalDays).toBe(90);
    expect(PERSONAL_CONFIG.dodgeFootnotes.length).toBeGreaterThanOrEqual(6);
    expect(PERSONAL_CONFIG.closingQuote).toContain('Roma');
    expect(PERSONAL_CONFIG.closingQuote).toContain('Palermo');
  });

  it('resolves every preloaded image path to a non-empty local WebP in public/', () => {
    expect(ALL_PRELOAD_IMAGES.length).toBe(9);
    for (const url of ALL_PRELOAD_IMAGES) {
      expect(url.startsWith('/images/')).toBe(true);
      const diskPath = resolve(process.cwd(), 'public', url.slice(1));
      expect(existsSync(diskPath), `missing ${diskPath}`).toBe(true);
      expect(statSync(diskPath).size).toBeGreaterThan(15_000);
    }
  });
});
```

- [ ] **Step 5: Run test to verify it fails**

Run: `npx vitest run src/content/__tests__/content.test.ts`
Expected: FAIL because `src/content/chapters.ts` and `src/content/personal.ts` do not exist yet.

- [ ] **Step 6: Implement `src/content/personal.ts`, `src/content/chapters.ts`, and minimal `src/main.tsx` + placeholder `src/App.tsx`**

Create `src/content/personal.ts` with well-crafted Brazilian Portuguese copy, the verbatim closing quote (*"Você passou a vida desenhando espaços. Agora é a nossa vez de habitar o seu maior sonho — da primeira pedra em Roma ao último pôr do sol em Palermo."*), 7 witty architectural dodge footnotes, and itinerary phases (`Roma & Veneza · 10 dias`, `Palermo, Sicília · até completar 3 meses`). Create `src/content/chapters.ts` with all 8 chapter definitions, coordinates, chapter prose, and `CHAPTER_IMAGES` / `ALL_PRELOAD_IMAGES` pointing to `/images/*.webp`.

- [ ] **Step 7: Run tests and TypeScript check**

Run: `npx vitest run src/content/__tests__/content.test.ts && npx tsc --noEmit`
Expected: PASS (all 3 tests green, zero TS errors).

- [ ] **Step 8: Commit**

```bash
git add .gitignore package.json package-lock.json tsconfig.json vite.config.ts vitest.config.ts index.html public/images src/
git commit -m "feat: scaffold project, parchment design tokens, personal copy, and bundled Italy photography"
```

---

### Task 2: Architectural Preloader Engine & Curtain UI

**Files:**
- Create: `src/lib/preloader.ts`
- Create: `src/components/Preloader.tsx`
- Test: `src/lib/__tests__/preloader.test.ts`
- Test: `src/components/__tests__/Preloader.test.tsx`

**Interfaces:**
- Consumes: `ALL_PRELOAD_IMAGES` from `src/content/chapters.ts`.
- Produces:
  - `src/lib/preloader.ts`:
    - `export interface PreloadOptions { imageUrls: readonly string[]; fontsReady?: Promise<unknown>; timeoutMs?: number; loadImage?: (url: string) => Promise<void>; onProgress?: (percent: number) => void; }`
    - `export interface PreloadResult { loaded: number; failed: number; timedOut: boolean; }`
    - `export function preloadAssets(options: PreloadOptions): Promise<PreloadResult>`
  - `src/components/Preloader.tsx`:
    - `export interface PreloaderProps { imageUrls: readonly string[]; onReady: () => void; timeoutMs?: number; }`
    - `export function Preloader(props: PreloaderProps): JSX.Element | null`

- [ ] **Step 1: Write failing tests for `preloadAssets` (including error tolerance & 5000ms timeout cap from Review Focus #1) and `Preloader`**

```ts
// src/lib/__tests__/preloader.test.ts
import { describe, expect, it, vi } from 'vitest';
import { preloadAssets } from '../preloader';

describe('preloadAssets', () => {
  it('reports monotonic progress up to 100 and resolves when images and fonts load', async () => {
    const progress: number[] = [];
    const result = await preloadAssets({
      imageUrls: ['/a.webp', '/b.webp'],
      fontsReady: Promise.resolve(),
      loadImage: async () => {},
      onProgress: (p) => progress.push(p),
    });
    expect(result).toEqual({ loaded: 2, failed: 0, timedOut: false });
    expect(progress[progress.length - 1]).toBe(100);
    expect(progress.every((v, i) => i === 0 || v >= progress[i - 1])).toBe(true);
  });

  it('does not hang when an image fails to load', async () => {
    const result = await preloadAssets({
      imageUrls: ['/ok.webp', '/broken.webp'],
      fontsReady: Promise.resolve(),
      loadImage: async (url) => {
        if (url === '/broken.webp') throw new Error('404');
      },
    });
    expect(result).toEqual({ loaded: 1, failed: 1, timedOut: false });
  });

  it('settles cleanly via safety timeout if an asset stalls forever', async () => {
    vi.useFakeTimers();
    const promise = preloadAssets({
      imageUrls: ['/stalled.webp'],
      fontsReady: new Promise(() => {}),
      timeoutMs: 5000,
      loadImage: () => new Promise(() => {}),
    });
    await vi.advanceTimersByTimeAsync(5000);
    const result = await promise;
    expect(result.timedOut).toBe(true);
    vi.useRealTimers();
  });
});
```

Also write `src/components/__tests__/Preloader.test.tsx` asserting that `Preloader` displays the `00`–`100` numeric counter, renders the Da Vinci compass SVG (`data-testid="preloader-compass"`), invokes `onReady` after assets resolve, and exits cleanly.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/lib/__tests__/preloader.test.ts src/components/__tests__/Preloader.test.tsx`
Expected: FAIL with missing module errors.

- [ ] **Step 3: Implement `preloadAssets` in `src/lib/preloader.ts` and `Preloader` in `src/components/Preloader.tsx`**

In `src/lib/preloader.ts`: count `imageUrls.length + 1` (fonts step), track settled units via `Promise.all` where each unit catches its own error, race against a `setTimeout(..., timeoutMs ?? 5000)` that clears on normal completion, and emit `100` before resolving. Default `loadImage` creates `new Image()` and resolves on `onload` / rejects on `onerror`.
In `src/components/Preloader.tsx`: render a fixed full-viewport `#d8cbb8` curtain (`z-50`) with a centered SVG Da Vinci compass arc whose `stroke-dashoffset` tracks `percent`, tabular percentage readout (`00`–`100`), status labels (`CALIBRANDO PROPORZIONI` / `PREPARANDO TAVOLE` / `CODEX PRONTO`), and a smooth opacity/curtain lift transition calling `onReady()`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/lib/__tests__/preloader.test.ts src/components/__tests__/Preloader.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/preloader.ts src/components/Preloader.tsx src/lib/__tests__/preloader.test.ts src/components/__tests__/Preloader.test.tsx
git commit -m "feat: add architectural preloader engine with timeout fallback and compass curtain"
```

---

### Task 3: Spoiler-Safe Navigation State, Persistent Chrome & Smooth Scroll Hook

**Files:**
- Create: `src/lib/navigationState.ts`
- Create: `src/hooks/useSmoothScroll.ts`
- Create: `src/components/CodexChrome.tsx`
- Test: `src/lib/__tests__/navigationState.test.ts`
- Test: `src/components/__tests__/CodexChrome.test.tsx`

**Interfaces:**
- Consumes: `CHAPTERS`, `ChapterId` from `src/content/chapters.ts`.
- Produces:
  - `src/lib/navigationState.ts`:
    - `export function shouldUnlockEpilogue(activeChapter: ChapterId, alreadyUnlocked: boolean): boolean`
    - `export function canJumpToChapter(target: ChapterId, epilogueUnlocked: boolean): boolean`
  - `src/hooks/useSmoothScroll.ts`:
    - `export function useSmoothScroll(enabled: boolean): { scrollToSection: (slug: string) => void; scrollToTop: () => void }`
  - `src/components/CodexChrome.tsx`:
    - `export interface CodexChromeProps { activeChapter: ChapterId; scrollProgress: number; epilogueUnlocked: boolean; darkTheme: boolean; onNavigate: (chapter: ChapterId) => void; }`
    - `export function CodexChrome(props: CodexChromeProps): JSX.Element`

- [ ] **Step 1: Write failing tests for spoiler-safe navigation (Review Focus #4)**

```ts
// src/lib/__tests__/navigationState.test.ts
import { describe, expect, it } from 'vitest';
import { canJumpToChapter, shouldUnlockEpilogue } from '../navigationState';

describe('navigationState spoiler protection', () => {
  it('blocks jumping to Tavola VIII while epilogue is locked, allows I-VII', () => {
    expect(canJumpToChapter(1, false)).toBe(true);
    expect(canJumpToChapter(7, false)).toBe(true);
    expect(canJumpToChapter(8, false)).toBe(false);
    expect(canJumpToChapter(8, true)).toBe(true);
  });

  it('unlocks epilogue permanently once chapter 7 or 8 is reached', () => {
    expect(shouldUnlockEpilogue(6, false)).toBe(false);
    expect(shouldUnlockEpilogue(7, false)).toBe(true);
    expect(shouldUnlockEpilogue(8, false)).toBe(true);
    expect(shouldUnlockEpilogue(2, true)).toBe(true);
  });
});
```

Also write `src/components/__tests__/CodexChrome.test.tsx` asserting:
- Renders `CODEX · ITALIA` and `TAVOLA II / VIII` when `activeChapter={2}`.
- Renders NO "pular" / "skip" button anywhere in the header.
- Clicking dot `VIII` when `epilogueUnlocked={false}` is disabled and does NOT call `onNavigate`; clicking dot `III` calls `onNavigate(3)`.
- When `epilogueUnlocked={true}`, clicking dot `VIII` calls `onNavigate(8)`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/lib/__tests__/navigationState.test.ts src/components/__tests__/CodexChrome.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `navigationState.ts`, `useSmoothScroll.ts`, and `CodexChrome.tsx`**

In `src/hooks/useSmoothScroll.ts`: instantiate `Lenis` when `enabled` and `prefers-reduced-motion` is not active, sync with `gsap.ticker` and `ScrollTrigger.update`, clean up `lenis.destroy()` and ticker callback on unmount; `scrollToSection(slug)` uses `lenis.scrollTo('#<slug>')` or native `scrollIntoView({ behavior: 'smooth' })`.
In `src/components/CodexChrome.tsx`: fixed minimal top bar (`CODEX · ITALIA` left, passive `TAVOLA {roman} / VIII` + thin `1px` scroll progress bar right — zero skip controls), plus desktop right-margin vertical dots (`I`–`VIII`) adapting color seamlessly when `darkTheme` is true (Tavola VIII charcoal). Dot `VIII` uses `disabled={!epilogueUnlocked}` with muted styling and `aria-label="VIII · Epílogo"`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/lib/__tests__/navigationState.test.ts src/components/__tests__/CodexChrome.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/navigationState.ts src/hooks/useSmoothScroll.ts src/components/CodexChrome.tsx src/lib/__tests__/navigationState.test.ts src/components/__tests__/CodexChrome.test.tsx
git commit -m "feat: add spoiler-safe codex chrome, chapter dots, and Lenis smooth scroll hook"
```

---

### Task 4: Tavola I — Da Vinci 3D-Projected Ink Canvas & Opening Hero

**Files:**
- Create: `src/lib/davinciGeometry.ts`
- Create: `src/components/DaVinciCanvas.tsx`
- Create: `src/components/chapters/TavolaIDaVinci.tsx`
- Test: `src/lib/__tests__/davinciGeometry.test.ts`
- Test: `src/components/chapters/__tests__/TavolaIDaVinci.test.tsx`

**Interfaces:**
- Consumes: `CHAPTERS` from `src/content/chapters.ts`.
- Produces:
  - `src/lib/davinciGeometry.ts`:
    - `export interface Vec3 { x: number; y: number; z: number }`
    - `export interface ProjectedPoint { x: number; y: number; depth: number }`
    - `export const RHOMBICUBOCTAHEDRON_VERTICES: readonly Vec3[]`
    - `export const RHOMBICUBOCTAHEDRON_EDGES: readonly [number, number][]`
    - `export function rotatePoint3D(p: Vec3, rx: number, ry: number, rz?: number): Vec3`
    - `export function projectPoint3D(p: Vec3, width: number, height: number, scale: number, fov?: number): ProjectedPoint | null`
    - `export function buildGoldenSpiralPoints(cx: number, cy: number, maxRadius: number, steps?: number): Array<{ x: number; y: number }>`
  - `src/components/DaVinciCanvas.tsx`:
    - `export interface DaVinciCanvasProps { showGoldenMesh: boolean; scrollProgress: number; }`
    - `export function DaVinciCanvas(props: DaVinciCanvasProps): JSX.Element`
  - `src/components/chapters/TavolaIDaVinci.tsx`:
    - `export interface TavolaIDaVinciProps { scrollProgress: number; onStartReading: () => void; }`
    - `export function TavolaIDaVinci(props: TavolaIDaVinciProps): JSX.Element`

- [ ] **Step 1: Write failing tests for 3D geometry math & Tavola I (including Review Focus #5)**

```ts
// src/lib/__tests__/davinciGeometry.test.ts
import { describe, expect, it } from 'vitest';
import {
  RHOMBICUBOCTAHEDRON_EDGES,
  RHOMBICUBOCTAHEDRON_VERTICES,
  buildGoldenSpiralPoints,
  projectPoint3D,
  rotatePoint3D,
} from '../davinciGeometry';

describe('davinciGeometry', () => {
  it('defines a valid Da Vinci rhombicuboctahedron (24 vertices, 48 edges)', () => {
    expect(RHOMBICUBOCTAHEDRON_VERTICES).toHaveLength(24);
    expect(RHOMBICUBOCTAHEDRON_EDGES).toHaveLength(48);
    for (const [a, b] of RHOMBICUBOCTAHEDRON_EDGES) {
      expect(a).toBeGreaterThanOrEqual(0);
      expect(b).toBeLessThan(24);
    }
  });

  it('guards against zero or negative viewport dimensions without NaN', () => {
    expect(projectPoint3D({ x: 1, y: 0, z: 0 }, 0, 600, 120)).toBeNull();
    expect(projectPoint3D({ x: 1, y: 0, z: 0 }, 800, 0, 120)).toBeNull();
    const ok = projectPoint3D(rotatePoint3D({ x: 1, y: 0.5, z: 0 }, 0.4, 0.7), 1000, 800, 140);
    expect(ok).not.toBeNull();
    expect(Number.isFinite(ok!.x)).toBe(true);
    expect(Number.isFinite(ok!.y)).toBe(true);
  });

  it('builds finite golden spiral points for the φ overlay', () => {
    const pts = buildGoldenSpiralPoints(500, 400, 220, 40);
    expect(pts).toHaveLength(40);
    expect(pts.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true);
  });
});
```

Also write `src/components/chapters/__tests__/TavolaIDaVinci.test.tsx` asserting:
- Renders `SULLE TRACCE DEL TEMPO`, subtitle, and canvas element.
- Clicking `"Ativar Malha Áurea · φ 1.618"` toggles `aria-pressed="true"` and displays the golden ratio annotation (`φ = 1.618`).
- Clicking `"Iniciar Caderno"` invokes `onStartReading`.
- Under `prefers-reduced-motion: reduce`, renders without starting a continuous `requestAnimationFrame` loop; under normal motion, cancels `requestAnimationFrame` cleanly on unmount.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/lib/__tests__/davinciGeometry.test.ts src/components/chapters/__tests__/TavolaIDaVinci.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `davinciGeometry.ts`, `DaVinciCanvas.tsx`, and `TavolaIDaVinci.tsx`**

In `src/lib/davinciGeometry.ts`: generate the 24 normalized vertices `(±1, ±1, ±(1+√2))` and permutations of Leonardo's *De Divina Proportione* rhombicuboctahedron, compute the 48 edges connecting nearest-neighbor vertices (distance `2` pre-normalization), implement `rotatePoint3D`, `projectPoint3D` (returning `null` if `width <= 0 || height <= 0`), and `buildGoldenSpiralPoints`.
In `src/components/DaVinciCanvas.tsx`: draw Vitruvian circle & inscribed square, compass degree ticks, architectural centerlines, depth-shaded 3D polyhedron edges (front edges crisp `#2c2c2c`, back edges softer dashed ink, vertices with subtle `#9a5b1f` compass dots), and when `showGoldenMesh` is true, draw the animated golden spiral + `φ 1.618` drafting callouts in sienna/ochre. Clamp `window.devicePixelRatio` to `[1, 3]`, apply damped pointer inertia (`pointermove`), expand geometry subtly with `scrollProgress`, render a single crisp static frame if `prefers-reduced-motion: reduce`, and always `cancelAnimationFrame` on unmount.
In `src/components/chapters/TavolaIDaVinci.tsx`: full-viewport `min-h-[100svh]` parchment hero (`id="da-vinci"`), layered over `DaVinciCanvas` with editorial `Bodoni Moda` uppercase title `SULLE TRACCE DEL TEMPO`, italic subtitle, coordinates, framed `"Iniciar Caderno ↓"` button, and `"Ativar Malha Áurea · φ 1.618"` toggle chip.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/lib/__tests__/davinciGeometry.test.ts src/components/chapters/__tests__/TavolaIDaVinci.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/davinciGeometry.ts src/components/DaVinciCanvas.tsx src/components/chapters/TavolaIDaVinci.tsx src/lib/__tests__/davinciGeometry.test.ts src/components/chapters/__tests__/TavolaIDaVinci.test.tsx
git commit -m "feat: add Tavola I Da Vinci 3D-projected ink canvas and opening hero"
```

---

### Task 5: Monumental Chapters — Tavola II (Roma) & Tavola III (Florença)

**Files:**
- Create: `src/components/svg/ColosseumElevation.tsx`
- Create: `src/components/chapters/TavolaIIRoma.tsx`
- Create: `src/components/svg/BrunelleschiDome.tsx`
- Create: `src/components/chapters/TavolaIIIFirenze.tsx`
- Test: `src/components/chapters/__tests__/TavolaIIAndIII.test.tsx`

**Interfaces:**
- Consumes: `CHAPTERS`, `CHAPTER_IMAGES` from `src/content/chapters.ts`.
- Produces:
  - `src/components/chapters/TavolaIIRoma.tsx`: `export function TavolaIIRoma(): JSX.Element` (root `<section id="roma">`).
  - `src/components/chapters/TavolaIIIFirenze.tsx`: `export function TavolaIIIFirenze(): JSX.Element` (root `<section id="firenze">`).

- [ ] **Step 1: Write failing interactive tests for Tavola II and Tavola III**

Write `src/components/chapters/__tests__/TavolaIIAndIII.test.tsx` asserting:
- `TavolaIIRoma` renders `TAVOLA II`, Colosseum photograph (`/images/roma-colosseum.webp`), SVG elevation (`data-testid="colosseum-svg"`), and 3 clickable order buttons (`I. Dórico`, `II. Jônico`, `III. Coríntio`); clicking `III. Coríntio` marks it active (`aria-pressed="true"`), updates `data-active-order="corintio"` on the SVG, and renders the Corinthian structural note.
- `TavolaIIIFirenze` renders `TAVOLA III`, Florence Duomo photograph (`/images/firenze-duomo.webp`), Brunelleschi SVG (`data-testid="brunelleschi-svg"`), and the toggle button `"Corte Estrutural / Fachada"`; clicking toggles `data-view="corte"` and reveals the *spina pesce* herringbone double-shell architectural annotation.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/components/chapters/__tests__/TavolaIIAndIII.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `ColosseumElevation.tsx`, `TavolaIIRoma.tsx`, `BrunelleschiDome.tsx`, and `TavolaIIIFirenze.tsx`**

Build `ColosseumElevation.tsx` as a crisp architectural SVG with three stacked arched tiers (bottom Doric, middle Ionic, upper Corinthian) using hairline `#2c2c2c` strokes, scroll-drawable CSS class `.js-draw-path`, and `#9a5b1f` sienna highlight + dimension ticks on `activeOrder`.
Build `TavolaIIRoma.tsx` combining full-bleed warm-graded Rome photography, the elevation diagram, and the interactive 3-order selector.
Build `BrunelleschiDome.tsx` as an architectural SVG of Santa Maria del Fiore's octagonal dome smoothly transitioning between `fachada` (exterior ribs & lantern) and `corte` (double-shell inner vault + *spina pesce* brickwork callouts).
Build `TavolaIIIFirenze.tsx` using the Amrit Palace 45:55 editorial split layout with ruled ledger details, Florence Duomo photography, and the `"Corte Estrutural / Fachada"` toggle.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/components/chapters/__tests__/TavolaIIAndIII.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/svg/ColosseumElevation.tsx src/components/svg/BrunelleschiDome.tsx src/components/chapters/TavolaIIRoma.tsx src/components/chapters/TavolaIIIFirenze.tsx src/components/chapters/__tests__/TavolaIIAndIII.test.tsx
git commit -m "feat: add Tavola II Roma Colosseum elevation and Tavola III Firenze Brunelleschi dome"
```

---

### Task 6: Sensory & Coastal Chapters — Tavola IV (Nápoles), V (Veneza), VI (Amalfi) & VII (Palermo)

**Files:**
- Create: `src/components/svg/VeniceFoundation.tsx`
- Create: `src/components/svg/AmalfiContours.tsx`
- Create: `src/components/chapters/TavolaIVNapoli.tsx`
- Create: `src/components/chapters/TavolaVVenezia.tsx`
- Create: `src/components/chapters/TavolaVIAmalfi.tsx`
- Create: `src/components/chapters/TavolaVIIPalermo.tsx`
- Test: `src/components/chapters/__tests__/TavoleIVToVII.test.tsx`

**Interfaces:**
- Consumes: `CHAPTERS`, `CHAPTER_IMAGES` from `src/content/chapters.ts`.
- Produces:
  - `TavolaIVNapoli()` (`<section id="napoli">`)
  - `TavolaVVenezia()` (`<section id="venezia">`)
  - `TavolaVIAmalfi()` (`<section id="amalfi">`)
  - `TavolaVIIPalermo()` (`<section id="palermo">`)

- [ ] **Step 1: Write failing interactive tests for Tavole IV, V, VI, and VII**

Write `src/components/chapters/__tests__/TavoleIVToVII.test.tsx` asserting:
- `TavolaIVNapoli`: renders Nápoles & Pizza imagery (`/images/napoli-pizza.webp`) on travertine band (`#bfb4a3`), and clicking each `"Ritual Napolitano"` step (`72h`, `485°C`, `90s`, `Sem Pressa`) updates the active stamp and sensory spec note.
- `TavolaVVenezia`: renders Venice canal photography (`/images/venezia-canal.webp`), and clicking `"Ver Abaixo da Linha d'Água"` toggles `data-submerged="true"` on the foundation cross-section SVG revealing the submerged larch pilings annotation.
- `TavolaVIAmalfi`: renders 3 vertical triptych images (`/images/amalfi-1.webp`, `/images/amalfi-2.webp`, `/images/amalfi-3.webp`), and clicking `"Curvas de Nível"` toggles topographic elevation labels (`+0m`, `+80m`, `+160m`, `+240m`).
- `TavolaVIIPalermo`: renders Palermo photography (`/images/palermo-architecture.webp`), and clicking `"Abrir Nota de Margem"` unfolds the sketchbook margin note bridging toward the twist (`"caderno de referências"`).

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/components/chapters/__tests__/TavoleIVToVII.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `VeniceFoundation.tsx`, `AmalfiContours.tsx`, and Tavole IV–VII**

- `TavolaIVNapoli.tsx`: travertine (`--color-travertine`) band, Structured-style circular vignette + framed street photo, 4-tab `"Ritual Napolitano"` interactive strip (`72h · Fermentação`, `485°C · Forno a Lenha`, `90s · Perfeição`, `Sem Pressa · A Mesa`).
- `VeniceFoundation.tsx` & `TavolaVVenezia.tsx`: split waterline horizon with Venice photography above and expandable SVG cross-section below showing the submerged inverted forest of wooden pilings + Istrian stone bed when `"Ver Abaixo da Linha d'Água"` is toggled.
- `AmalfiContours.tsx` & `TavolaVIAmalfi.tsx`: Amrit Palace-inspired 3-column tall image triptych (`gap-4`, responsive stacking on mobile) with subtle topographic contour lines & elevation labels (`+0m`–`+240m`) toggled via `"Curvas de Nível"`.
- `TavolaVIIPalermo.tsx`: generous negative space, warm sunlit Palermo plate, unhurried poetic prose transitioning toward lived presence, and `"Abrir Nota de Margem"` ruled sketchbook unfold.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/components/chapters/__tests__/TavoleIVToVII.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/svg/VeniceFoundation.tsx src/components/svg/AmalfiContours.tsx src/components/chapters/TavolaIVNapoli.tsx src/components/chapters/TavolaVVenezia.tsx src/components/chapters/TavolaVIAmalfi.tsx src/components/chapters/TavolaVIIPalermo.tsx src/components/chapters/__tests__/TavoleIVToVII.test.tsx
git commit -m "feat: add Tavole IV-VII (Napoli, Venezia, Amalfi, Palermo) with architectural interactions"
```

---

### Task 7: Tavola VIII — Surprise Reveal, Runaway "Não" Arena & "Projeto Aprovado" Plate

**Files:**
- Create: `src/lib/runawayPosition.ts`
- Create: `src/components/svg/ItinerarySchematic.tsx`
- Create: `src/components/CelebrationCanvas.tsx`
- Create: `src/components/chapters/TavolaVIIIInvite.tsx`
- Test: `src/lib/__tests__/runawayPosition.test.ts`
- Test: `src/components/chapters/__tests__/TavolaVIIIInvite.test.tsx`

**Interfaces:**
- Consumes: `PERSONAL_CONFIG` from `src/content/personal.ts`.
- Produces:
  - `src/lib/runawayPosition.ts`:
    - `export interface Rect { x: number; y: number; width: number; height: number }`
    - `export interface RunawayInput { arenaWidth: number; arenaHeight: number; buttonWidth: number; buttonHeight: number; avoidRect: Rect; currentPos: { x: number; y: number }; padding?: number; avoidMargin?: number; minMove?: number; rng?: () => number; }`
    - `export function computeRunawayPosition(input: RunawayInput): { x: number; y: number }`
  - `src/components/chapters/TavolaVIIIInvite.tsx`:
    - `export interface TavolaVIIIInviteProps { onReplay: () => void; }`
    - `export function TavolaVIIIInvite(props: TavolaVIIIInviteProps): JSX.Element`

- [ ] **Step 1: Write failing tests for runaway geometry (Review Focus #2 & #3) and Tavola VIII flow**

```ts
// src/lib/__tests__/runawayPosition.test.ts
import { describe, expect, it } from 'vitest';
import { computeRunawayPosition } from '../runawayPosition';

function overlaps(a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

describe('computeRunawayPosition', () => {
  it.each([
    { label: 'mobile 375px arena', arenaWidth: 327, arenaHeight: 220 },
    { label: 'desktop arena', arenaWidth: 640, arenaHeight: 240 },
  ])('keeps Não strictly inside bounds and non-overlapping with Sim across 200 dodges ($label)', ({ arenaWidth, arenaHeight }) => {
    const buttonWidth = 110;
    const buttonHeight = 46;
    const padding = 12;
    const avoidRect = { x: arenaWidth / 2 - 120, y: arenaHeight / 2 - 23, width: 110, height: 46 };
    let currentPos = { x: arenaWidth / 2 + 20, y: arenaHeight / 2 - 23 };

    for (let i = 0; i < 200; i++) {
      const next = computeRunawayPosition({
        arenaWidth,
        arenaHeight,
        buttonWidth,
        buttonHeight,
        avoidRect,
        currentPos,
        padding,
        avoidMargin: 12,
        minMove: 48,
      });
      expect(next.x).toBeGreaterThanOrEqual(padding);
      expect(next.y).toBeGreaterThanOrEqual(padding);
      expect(next.x + buttonWidth).toBeLessThanOrEqual(arenaWidth - padding);
      expect(next.y + buttonHeight).toBeLessThanOrEqual(arenaHeight - padding);
      expect(
        overlaps(
          { x: next.x, y: next.y, w: buttonWidth, h: buttonHeight },
          { x: avoidRect.x, y: avoidRect.y, w: avoidRect.width, h: avoidRect.height }
        )
      ).toBe(false);
      currentPos = next;
    }
  });
});
```

Also write `src/components/chapters/__tests__/TavolaVIIIInvite.test.tsx` asserting:
- Initially renders Act 1 & Act 2 on ceremonial charcoal (`#292622`) with `NOTA PESSOAL · MARÇO 2027`, `Zamel,`, itinerary schematic (`Roma & Veneza`, `Palermo, Sicília`, `90 dias`), and both `"Sim"` and `"Não"` buttons.
- Firing `pointerDown` or `click` on `"Não"` (mobile touch path) moves the button, displays the first witty footnote from `PERSONAL_CONFIG.dodgeFootnotes`, and does NOT leave the invitation or trigger rejection.
- Repeated dodges cycle through footnotes cleanly.
- Clicking `"Sim"` transitions to Act 3 (`PROJETO APROVADO`) on warm parchment with `Isabela (Zamel)`, `Bruno Vidotto`, `Março 2027`, `PERSONAL_CONFIG.closingQuote`, and `"Rever o Caderno"` invoking `onReplay`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/lib/__tests__/runawayPosition.test.ts src/components/chapters/__tests__/TavolaVIIIInvite.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `runawayPosition.ts`, `ItinerarySchematic.tsx`, `CelebrationCanvas.tsx`, and `TavolaVIIIInvite.tsx`**

- `src/lib/runawayPosition.ts`: sample up to 40 candidate `(x, y)` coordinates inside `[padding, arenaWidth - buttonWidth - padding]` × `[padding, arenaHeight - buttonHeight - padding]` avoiding `avoidRect` expanded by `avoidMargin` and requiring distance `>= minMove` from `currentPos`. If all random samples fail (very tight mobile container), evaluate the 4 safe corners + top/bottom midpoints and pick the farthest non-overlapping valid position.
- `src/components/svg/ItinerarySchematic.tsx`: architectural ochre route line connecting `I. ROMA & VENEZA (10 DIAS)` → `II. PALERMO, SICÍLIA (MORADA)` → `MARÇO 2027 · 90 DIAS NA ITÁLIA`.
- `src/components/CelebrationCanvas.tsx`: lightweight canvas rendering subtle rising ochre (`#d49653`) & warm parchment geometric diamonds/compass sparks (`prefers-reduced-motion` draws static gentle constellation; cleans up animation frame on unmount).
- `src/components/chapters/TavolaVIIIInvite.tsx`: full-viewport ceremonial charcoal (`#292622`) reveal for Zamel; bounded interactive arena where `"Não"` dodges on `onMouseEnter`, pointer proximity within `24px`, `onPointerDown`, `onTouchStart`, and `onClick`; `"Sim"` subtly gains emphasis as `dodgeCount` increases and transitions smoothly to the double-bordered `#d8cbb8` architectural title block (`PROJETO APROVADO`, `Bad Script` signature/closing quote, `CelebrationCanvas`, and `"Rever o Caderno"`).

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/lib/__tests__/runawayPosition.test.ts src/components/chapters/__tests__/TavolaVIIIInvite.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/runawayPosition.ts src/components/svg/ItinerarySchematic.tsx src/components/CelebrationCanvas.tsx src/components/chapters/TavolaVIIIInvite.tsx src/lib/__tests__/runawayPosition.test.ts src/components/chapters/__tests__/TavolaVIIIInvite.test.tsx
git commit -m "feat: add Tavola VIII Zamel reveal, bounded runaway Não button, and Projeto Aprovado plate"
```

---

### Task 8: Root App Integration, GSAP ScrollTrigger Choreography & Final Verification

**Files:**
- Modify: `src/App.tsx`
- Create: `src/__tests__/App.test.tsx`

**Interfaces:**
- Consumes: `ALL_PRELOAD_IMAGES`, `CHAPTERS` from `src/content/chapters.ts`; `Preloader`, `CodexChrome`, `useSmoothScroll`, and all 8 `Tavola*` components.
- Produces: Complete root application `App()`.

- [ ] **Step 1: Write failing end-to-end integration test in `src/__tests__/App.test.tsx`**

Write `src/__tests__/App.test.tsx` (mocking `preloadAssets` to resolve immediately and `ScrollTrigger` safely in jsdom) asserting:
- Renders `Preloader` initially, reveals full codex once ready.
- Renders all 8 chapter sections (`#da-vinci`, `#roma`, `#firenze`, `#napoli`, `#venezia`, `#amalfi`, `#palermo`, `#epilogo`) in sequence.
- Dot `VIII` starts locked in `CodexChrome`.
- Dodging `"Não"` in `#epilogo` displays a witty architectural footnote, and clicking `"Sim"` reveals `"PROJETO APROVADO"` with `"Bruno Vidotto"` and `"Março 2027"`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/__tests__/App.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Wire `src/App.tsx` with GSAP ScrollTrigger choreography**

In `src/App.tsx`:
- Mount `Preloader` over the page (`imageUrls={ALL_PRELOAD_IMAGES}`) and mark `isReady` when complete.
- Connect `useSmoothScroll(isReady)`.
- Inside `gsap.context()` after `isReady`, register `ScrollTrigger` observers for:
  - Global scroll progress (`0..1`) and Hero Da Vinci scroll progress (`0..1`).
  - Active chapter tracking (`1..8`) updating `activeChapter` and `epilogueUnlocked` via `shouldUnlockEpilogue`, plus `darkTheme={activeChapter === 8}` for `CodexChrome`.
  - Scroll-scrubbed reveal animations for chapter headings, editorial photography parallax, and `.js-draw-path` architectural SVG line drawings (gracefully skipped when `prefers-reduced-motion: reduce`).
- Clean up `ctx.revert()` on unmount.

- [ ] **Step 4: Run full test suite, typecheck, and production build**

Run: `npx vitest run && npx tsc --noEmit && npm run build`
Expected: All unit/component/integration tests PASS, zero TypeScript errors, clean Vite production bundle in `dist/`.

- [ ] **Step 5: Live browser visual & responsive verification**

Start `npm run dev` briefly (or preview `dist/` via `npx vite preview`), inspect desktop (`1440px`) and mobile (`375px`) viewports (verify preloader, Da Vinci canvas ink motion, all 9 bundled WebP images loading cleanly with 200 OK, chapter interactions, spoiler-locked dot VIII, dark charcoal Tavola VIII transition, runaway "Não" physics, and "Projeto Aprovado" plate), then stop the dev server.

- [ ] **Step 6: Commit**

```bash
git add src/App.tsx src/__tests__/App.test.tsx
git commit -m "feat: integrate full Codex Italiae journey with GSAP ScrollTrigger choreography"
```
