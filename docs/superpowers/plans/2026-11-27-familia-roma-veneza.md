# Itália em Família (Roma, Vaticano, Veneza, La Tavola) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the Isabela romantic codex into a fun, Catholic-themed family surprise site covering Roma, Vaticano, Veneza and a food section, ending in the runaway-"Não" trip reveal for Regina, Carmen, Brenda and Mario.

**Architecture:** Adapt the existing React app in place on branch `familia-roma-veneza`. Drop Napoli/Amalfi/Sicília/Palermo and the Da Vinci/Leonardo hero; add a San Pietro hero, a Vaticano chapter and a La Tavola chapter; re-theme tokens. Pure logic for each new interaction lives in `src/lib/*` with unit tests; components stay thin.

**Tech Stack:** React 19, TypeScript, Vite 6, Tailwind 4, GSAP + ScrollTrigger, Lenis, Vitest + Testing Library, `cwebp` (at `/opt/homebrew/bin/cwebp`) for images.

**Spec:** `docs/superpowers/specs/2026-11-27-familia-roma-veneza-design.md`

## Global Constraints

- Work only on branch `familia-roma-veneza`; never touch `main`. No deploy config.
- No new runtime dependencies. Only change is a Google Fonts family added in `index.html`.
- UI copy in pt-BR, section titles in Italian.
- Tone: warm and playful; **no humor about sacraments, saints, the Pope or sacred images**. Humor only about family situations (queues, food, photos, getting lost).
- No flag-tricolor decoration, clipart or emoji in UI.
- Forbidden anywhere in `src/` (outside tests asserting absence): `isabela|zamel|palermo|90 dias|casamento|napoli|amalfi|sicília|sicilia|leonardo|da vinci|vitruv`.
- Photos: free licence only (Unsplash, Pexels, Wikimedia Commons with reuse-permitting licence), downloaded to `public/images/*.webp`, max width 1600 px, `cwebp -q 82`, each file > 15 000 and < 400 000 bytes, one line per file in `public/images/CREDITS.md`.
- Trip data verbatim: travellers **Regina, Carmen, Brenda e Mario**; **18 de fevereiro a 1º de março de 2027**; **12 dias**; phase I **Roma & Vaticano · 8 dias (18–25 fev)**; phase II **Veneza · 4 dias (26 fev–1º mar)**; sender **Bruno**.
- `prefers-reduced-motion`: every new animation shows its finished state without motion.
- Every new interactive control is a real `<button>`, keyboard reachable, min 44×44 px hit area.
- `npm run check` must pass at the end of every task.

## Review Focus

1. **Rapid repeated taps** on Trevi coin / dome climb / comanda: no stacked animations, state never exceeds bounds, wish never repeats twice in a row. (Tests in Tasks 5, 6, 8.)
2. **Reduced motion** on the new hero canvas, coin and gondola: final state rendered immediately, no rAF loop left running. (Tests in Tasks 4, 5, 7.)
3. **Locked epilogue**: jumping to VI before reaching La Tavola is blocked, and the hint names La Tavola (not Palermo). (Task 1.)
4. **Image weight on mobile**: 34 preloaded images; oversize files make the preloader hit its timeout. Size cap is enforced by the manifest test. (Task 2.)
5. **Leftover old-site copy** in alt text, aria-labels or SVG titles (not just visible text). Checked by scanning full `outerHTML` / source. (Task 10.)

---

## File map

| File | Responsibility |
|---|---|
| `src/content/chapters.ts` | 6 chapter metas + image manifest (`CHAPTER_IMAGES`) |
| `src/content/personal.ts` | Family reveal copy and trip data |
| `src/content/prayers.ts` (new) | Hero margin prayers (la/it + pt) |
| `src/content/tavola.ts` (new) | Dish cards |
| `src/lib/navigationState.ts` | Epilogue unlock at chapter 5 |
| `src/lib/sanPietroGeometry.ts` (new) | Pure line geometry of St Peter's façade/dome/colonnade |
| `src/lib/treviWishes.ts` (new) | Wish list + non-repeating picker |
| `src/lib/domeClimb.ts` (new) | Dome stages + advance |
| `src/lib/comanda.ts` (new) | Dinner-order selection logic |
| `src/components/SanPietroCanvas.tsx` (new) | Replaces `DaVinciCanvas` |
| `src/components/fede/PrayerMargins.tsx` (new) | Replaces `leonardo/*` |
| `src/components/chapters/TavolaIFede.tsx` (new) | Hero, replaces `TavolaIDaVinci` |
| `src/components/chapters/TavolaIIRoma.tsx` | Rewritten copy, churches, Trevi coin |
| `src/components/chapters/TavolaIIIVaticano.tsx` (new) | Vatican chapter + dome climb |
| `src/components/chapters/TavolaIVVenezia.tsx` | Rewritten copy, mosaics, gondola |
| `src/components/chapters/TavolaVTavola.tsx` (new) | Food chapter + comanda |
| `src/components/chapters/TavolaVIEpilogo.tsx` | Renamed from `TavolaVIIIInvite.tsx` |
| `src/styles/tokens.css`, `index.html` | New palette, handwriting font, postcard/stamp classes |
| `public/images/CREDITS.md` (new) | Photo credits |

---

### Task 1: Cut to six chapters and renumber

**Files:**
- Delete: `src/components/chapters/TavolaIIINapoli.tsx`, `TavolaVAmalfi.tsx`, `TavolaVISicilia.tsx`, `TavolaVIIPalermo.tsx`, `src/components/chapters/__tests__/TavoleIIIToVII.test.tsx` (move its Venezia cases into new `TavolaIVVenezia.test.tsx` first), `src/components/svg/NapoliOvenSection.tsx`, `AmalfiContours.tsx`, `SiciliaCoastProfile.tsx`, `PalermoArchStudy.tsx`, images `public/images/{napoli,amalfi,sicilia,palermo}-*.webp`
- Rename: `TavolaVIIIInvite.tsx` → `TavolaVIEpilogo.tsx` (export `TavolaVIEpilogo`, props `TavolaVIEpilogoProps`), and its test file
- Modify: `src/content/chapters.ts`, `src/App.tsx`, `src/lib/navigationState.ts`, `src/components/CodexChrome.tsx:22`, `src/components/CreationOfAdamInterlude.tsx` (docblock only), tests `navigationState.test.ts`, `content.test.ts`, `App.test.tsx`, `CodexChrome.test.tsx`

**Interfaces:**
- Produces:
  - `type ChapterId = 1 | 2 | 3 | 4 | 5 | 6`
  - `ChapterMeta.roman: 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI'`
  - `CHAPTERS` slugs in order: `fede`, `roma`, `vaticano`, `venezia`, `tavola`, `epilogo`; navLabels `I · Benvenuti`, `II · Roma`, `III · Vaticano`, `IV · Venezia`, `V · La Tavola`, `VI · Epílogo`
  - Epilogue chapter id `6`, unlock chapter id `5`
  - `CHAPTER_IMAGES` keeps only `roma*`, `adam*`, `venezia*` keys in this task (Task 2 extends it)

- [ ] **Step 1: Update failing tests**

`navigationState.test.ts`:
```ts
expect(canJumpToChapter(5, false)).toBe(true);
expect(canJumpToChapter(6, false)).toBe(false);
expect(canJumpToChapter(6, true)).toBe(true);
expect(shouldUnlockEpilogue(4, false)).toBe(false);
expect(shouldUnlockEpilogue(5, false)).toBe(true);
expect(shouldUnlockEpilogue(6, false)).toBe(true);
```
`content.test.ts`: `CHAPTERS` length 6, romans `['I'..'VI']`, slugs as above, `CHAPTERS[5].navLabel === 'VI · Epílogo'`. Drop the Isabela personal-config test for now (rewritten in Task 9). Image manifest test expects `ALL_PRELOAD_IMAGES.length === 10` for now (Task 2 raises it to 34). Pizza origin is written "Nápoles" in pt-BR, which does not trip the `napoli` ban.
`CodexChrome.test.tsx`: locked hint text is `'Continue até La Tavola para revelar o Epílogo'`.
`App.test.tsx`: update section ids rendered, `darkTheme` when active chapter is 6, and **delete the DOM sha256 fingerprint assertions** for removed sections (fingerprints for remaining sections are re-recorded in Task 10).

- [ ] **Step 2: Run** `npx vitest run src/lib src/content src/components/__tests__/CodexChrome.test.tsx` → FAIL on chapter counts/ids.

- [ ] **Step 3: Implement** the new `CHAPTERS` (placeholder prose for `vaticano`, `tavola` is fine; final copy lands in Tasks 6 and 8), set `EPILOGUE_UNLOCK_CHAPTER = 5`, `EPILOGUE_CHAPTER = 6`, update the hint constant, `App.tsx` `STUDY_PLATES` = `TavolaIIRoma`, `CreationOfAdamInterlude`, `TavolaIVVenezia`; `darkTheme={activeChapter === 6}`; epilogue uses `CHAPTERS[5]`. Delete the listed files.

- [ ] **Step 4: Run** `npm run check` → PASS.

- [ ] **Step 5: Commit** `refactor: cut to Roma/Veneza and renumber chapters for family edition`

---

### Task 2: Photographs, credits and manifest

**Files:**
- Create: `public/images/CREDITS.md`, new `public/images/*.webp`
- Modify: `src/content/chapters.ts` (`ChapterImageKey`, `CHAPTER_IMAGES`), `src/content/__tests__/content.test.ts`

**Interfaces:**
- Produces `CHAPTER_IMAGES` with exactly these keys → files (kebab-case of the key, `.webp`):
  - Roma (kept or replaced): `romaColosseum`, `romaPantheon`, `romaTrevi`, `romaTrastevere`; new `romaMaggiore` (Santa Maria Maggiore), `romaLaterano` (San Giovanni in Laterano), `romaSantaMariaTrastevere`
  - `adamLeft`, `adamRight` (kept)
  - Vaticano: `vaticanoPiazza`, `vaticanoBasilica` (nave/baldacchino), `vaticanoPieta`, `vaticanoSistina`, `vaticanoScala` (Bramante/Momo spiral), `vaticanoGuardia` (Swiss Guard), `vaticanoCupolaVista` (view of Rome from the dome)
  - Venezia: `veneziaCanal`, `veneziaSanMarco`, `veneziaRialto`, `veneziaCalli`; new `veneziaMosaici` (gold mosaics inside San Marco)
  - Tavola: `tavolaCarbonara`, `tavolaCacioPepe`, `tavolaAmatriciana`, `tavolaLasagna`, `tavolaRagu`, `tavolaPizza`, `tavolaSuppli`, `tavolaCicchetti`, `tavolaTiramisu`, `tavolaGelato`, `tavolaCannoli`, `tavolaPannaCotta`, `tavolaEspresso`
  - Total **34**. Leonardo image is removed in Task 4.

- [ ] **Step 1: Write the failing test** in `content.test.ts`:
```ts
it('ships 34 credited local WebP images within the size budget', () => {
  const credits = readFileSync(resolve(process.cwd(), 'public/images/CREDITS.md'), 'utf8');
  expect(ALL_PRELOAD_IMAGES).toHaveLength(34);
  for (const url of ALL_PRELOAD_IMAGES) {
    const diskPath = resolve(process.cwd(), 'public', url.slice(1));
    expect(existsSync(diskPath), `missing ${diskPath}`).toBe(true);
    const size = statSync(diskPath).size;
    expect(size).toBeGreaterThan(15_000);
    expect(size).toBeLessThan(400_000);
    expect(credits, `no credit for ${url}`).toContain(url.replace('/images/', ''));
  }
});
```
- [ ] **Step 2: Run** `npx vitest run src/content` → FAIL.
- [ ] **Step 3: Source photos.** Search Unsplash / Pexels / Wikimedia Commons; download originals with `curl -L`; convert `cwebp -q 82 -resize 1600 0 in.jpg -o public/images/<name>.webp` (use `-resize 0 1600` for portraits taller than wide). Food must be bright, sharp, close-up, appetising; reject dark, blurry or ad-like shots. For the kept Roma/Venezia/Adam files: if their original source cannot be identified, **replace** them with a credited photo of the same subject. `CREDITS.md` format, one row per file:
  `| roma-trevi.webp | Author Name | https://source/url | Unsplash License |`
  Never hotlink. Delete downloaded originals after conversion.
- [ ] **Step 4: Run** `npm run check` → PASS.
- [ ] **Step 5: Commit** `feat(assets): add credited Vaticano, church and Italian food photography`

---

### Task 3: Warm, playful theme

**Files:**
- Modify: `src/styles/tokens.css`, `index.html` (Google Fonts URL), `src/components/Preloader.tsx` (labels), `src/components/__tests__/Preloader.test.tsx`

**Interfaces:**
- Produces CSS custom properties (keep existing names so components keep working, change values to a brighter, sunnier set) plus new ones: `--color-gold`, `--color-laguna`, `--color-tomato`, `--color-basil`. `--font-signature` becomes `'Caveat', 'Bad Script', cursive` (add `family=Caveat:wght@400..700` to the fonts URL; drop `Mrs Saint Delafield` if no longer referenced).
- Produces utility classes in `tokens.css`: `.postcard` (white border ~10px, soft shadow, `rotate(var(--tilt, -1.5deg))`), `.stamp` (dashed/perforated border, uppercase, slight rotation), `.sticker` (rounded pill, gold/tomato background). Later tasks apply these.
- Preloader labels: `<45%` → `'PREPARANDO AS MALAS'`, `<100%` → `'ESQUENTANDO O FORNO'`, `100%` → `'ANDIAMO!'`.

- [ ] **Step 1:** Update `Preloader.test.tsx` expectations for the three labels → run `npx vitest run src/components/__tests__/Preloader.test.tsx` → FAIL.
- [ ] **Step 2:** Implement labels, palette, font, classes. Exact colour values are the builder's call within the spec §6 (sunny parchment, Roman terracotta/ochre, mosaic gold, lagoon blue, tomato red; no tricolor flag).
- [ ] **Step 3: Run** `npm run check` → PASS.
- [ ] **Step 4: Commit** `style: warm family palette, handwriting font and postcard primitives`

---

### Task 4: Hero "Benvenuti in Italia" (San Pietro)

**Files:**
- Create: `src/lib/sanPietroGeometry.ts`, `src/lib/__tests__/sanPietroGeometry.test.ts`, `src/components/SanPietroCanvas.tsx`, `src/content/prayers.ts`, `src/components/fede/PrayerMargins.tsx`, `src/components/chapters/TavolaIFede.tsx`, `src/components/chapters/__tests__/TavolaIFede.test.tsx`
- Delete: `TavolaIDaVinci.tsx` (+test), `DaVinciCanvas.tsx`, `src/components/leonardo/` (+tests), `src/lib/davinciGeometry.ts`, `davinciScene.ts`, `leonardoSketches.ts`, `handwriting.ts` (+ their tests), `src/content/leonardoMargins.ts`, `public/images/leonardo-vitruvio.jpg`
- Modify: `src/App.tsx`, `src/components/__tests__/Canvas.test.tsx`, `src/content/chapters.ts` (chapter I copy)

**Interfaces:**
- `sanPietroGeometry.ts`:
  ```ts
  export interface Segment { readonly x1: number; readonly y1: number; readonly x2: number; readonly y2: number; readonly group: 'dome' | 'facade' | 'colonnade' | 'obelisk'; }
  export function buildSanPietroSegments(width: number, height: number): readonly Segment[];
  export function visibleSegmentCount(total: number, drawProgress: number): number; // clamps progress to [0,1], returns Math.round(total * p)
  ```
  Dome = ribbed hemisphere + lantern + cross; façade = columns + pediment; colonnade = two elliptical arms embracing the piazza; obelisk centred. All coordinates inside `[0,width]×[0,height]`.
- `SanPietroCanvas` props: `{ lit: boolean; scrollProgress: number }`. Draws segments progressively on mount (rAF, ~2.5 s), parallax/scale with `scrollProgress`, warm glow behind the dome when `lit`. Reduced motion → draw all segments in one frame, no loop. Uses `resolveCanvasMetrics` / `observeCanvasResize` from `src/lib/canvas.ts`; cancels rAF and observer on unmount.
- `prayers.ts`:
  ```ts
  export interface Prayer { readonly id: string; readonly original: string; readonly language: 'la' | 'it'; readonly pt: string; readonly source: string; }
  export const PRAYERS: readonly Prayer[];
  ```
  Exactly these four: `pater` "Pater noster, qui es in caelis" (la, Pai-Nosso); `ave` "Ave Maria, gratia plena" (la, Ave-Maria); `pace` "Pace e bene" (it, São Francisco de Assis); `paura` "Non abbiate paura!" (it, São João Paulo II).
- `PrayerMargins`: renders each prayer as a `<button>` in `font-signature`, absolutely placed in the hero margins (hidden below `sm`, stacked row on mobile), `aria-describedby` → translation; translation visible on hover, focus or tap (toggle `aria-expanded`).
- `TavolaIFede` props `{ scrollProgress: number; onStartReading: () => void }`; `<section id="fede">`, `h1` "BENVENUTI IN ITALIA", subtitle about fé, mesa farta e a primeira vez na Europa; button "Começar a viagem" → `onStartReading`; button "Acender a cúpula" toggles `lit` (`aria-pressed`).
- `App.tsx` uses `TavolaIFede`, `onStartReading={() => scrollToSection('roma')}`.

- [ ] **Step 1: Write failing tests**
  - `sanPietroGeometry.test.ts`: every segment within bounds for `(400,300)` and `(1440,900)`; contains all four groups; `visibleSegmentCount(100, -1) === 0`, `(100, 0.5) === 50`, `(100, 2) === 100`.
  - `TavolaIFede.test.tsx`: heading "BENVENUTI IN ITALIA"; clicking "Começar a viagem" calls `onStartReading` once; "Acender a cúpula" flips `aria-pressed` false→true; each of 4 prayer buttons, when clicked, sets `aria-expanded="true"` and its Portuguese translation is in the document.
  - `Canvas.test.tsx`: replace DaVinci cases with `SanPietroCanvas`: (a) reduced motion → exactly one `requestAnimationFrame` call or none and every segment stroked; (b) unmount cancels the pending frame; (c) record a new inline-snapshot digest of drawing commands at full progress (intentional new fingerprint).
- [ ] **Step 2: Run** `npx vitest run src/lib/__tests__/sanPietroGeometry.test.ts src/components` → FAIL.
- [ ] **Step 3: Implement** the interfaces above; delete the Da Vinci/Leonardo files.
- [ ] **Step 4: Run** `npm run check` → PASS (also confirms no dangling imports).
- [ ] **Step 5: Commit** `feat: San Pietro hero with prayer margins replacing Da Vinci`

---

### Task 5: Roma for the family + Trevi coin

**Files:**
- Create: `src/lib/treviWishes.ts`, `src/lib/__tests__/treviWishes.test.ts`
- Modify: `src/components/chapters/TavolaIIRoma.tsx`, its test, `src/content/chapters.ts` (chapter II prose)

**Interfaces:**
- `treviWishes.ts`:
  ```ts
  export const TREVI_WISHES: readonly string[]; // ≥ 8 short pt-BR wishes, family/food humour, e.g. 'Voltar a Roma (a lenda garante)', 'Mais um gelato antes do jantar', 'Que ninguém se perca do grupo na Via del Corso'
  export function pickWishIndex(previous: number | null, random: () => number): number; // in [0, length), never === previous
  ```
- Roma component: keep Colosseum orders, Pantheon sphere toggle, gallery mechanics. Rewrite **all** copy (prose, order notes, gallery notes, ledger rows) warm, max one curious number per item. Gallery places become: `pantheon`, `trevi`, `trastevere`, `maggiore`, `laterano`, `santaMariaTrastevere` (gallery grid may need `md:grid-cols-3` → two rows). Photos get `.postcard` frames with varied `--tilt`.
- New "Jogue a moeda" button over/near the Trevi photo: on click a coin element animates an arc into the fountain (GSAP, ~0.9 s) then the chosen wish appears in an `aria-live="polite"` region. While an animation is in flight the button is `disabled` (no stacking). Reduced motion → no arc, wish appears immediately. Legend line: "Moeda com a mão direita, por cima do ombro esquerdo."

- [ ] **Step 1: Write failing tests**
  - `treviWishes.test.ts`: `pickWishIndex(null, () => 0) === 0`; with `random` always returning `0` and `previous = 0` result `!== 0`; 200 calls chained with `Math.random` never repeat consecutively and stay in range.
  - `TavolaIIRoma.test.tsx` (update existing): six gallery places selectable; under reduced motion (`matchMedia` mock) clicking "Jogue a moeda" shows a wish from `TREVI_WISHES` in the live region; two quick clicks without reduced motion → button `disabled` after first click; no forbidden words in section `outerHTML`.
- [ ] **Step 2: Run** `npx vitest run src/lib/__tests__/treviWishes.test.ts src/components/chapters/__tests__/TavolaIIRoma.test.tsx` → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `npm run check` → PASS.
- [ ] **Step 5: Commit** `feat(roma): family copy, Roman churches and Trevi coin wish`

---

### Task 6: Creation of Adam bridge + Vaticano chapter with dome climb

**Files:**
- Create: `src/lib/domeClimb.ts`, `src/lib/__tests__/domeClimb.test.ts`, `src/components/chapters/TavolaIIIVaticano.tsx`, `src/components/chapters/__tests__/TavolaIIIVaticano.test.tsx`
- Modify: `src/components/CreationOfAdamInterlude.tsx` (header/eyebrow/docblock: Capela Sistina as door to the Vatican; no Napoli), its test, `src/App.tsx` (insert after interlude), `src/content/chapters.ts` (chapter III prose)

**Interfaces:**
- `domeClimb.ts`:
  ```ts
  export interface DomeStage { readonly steps: number; readonly label: string; }
  export const DOME_TOTAL_STEPS = 551;
  export const DOME_STAGES: readonly DomeStage[]; // exactly:
  // { 0, 'Pé da escada — respira fundo' }, { 231, 'Terraço: os mosaicos da cúpula bem de perto' },
  // { 320, 'Entre as duas cascas da cúpula — a parede inclina!' }, { 480, 'Escada em caracol, só cabe um por vez' },
  // { 551, 'Topo! Roma inteira aos seus pés' }
  export function nextStageIndex(current: number): number; // min(current + 1, DOME_STAGES.length - 1)
  ```
- `TavolaIIIVaticano`: `<section id="vaticano">`, `CHAPTERS[2]`. Selector + `StudyGallery` over places `piazza`, `basilica`, `pieta`, `sistina`, `scala`, `guardia` (images from Task 2), each with warm, reverent note; `StudyLedger` with Vatican facts. Dome climb widget: "Subir mais um lance" button advances `nextStageIndex`, shows `steps / 551` and label, a progress bar; at the last stage the button is replaced by "Descer e subir de novo" (reset to 0) and `vaticanoCupolaVista` photo is revealed. Humour allowed only on queues/stairs/no-photo rule ("na Sistina não pode foto, então guardem na memória").

- [ ] **Step 1: Write failing tests**
  - `domeClimb.test.ts`: stages ascending, first `0`, last `551 === DOME_TOTAL_STEPS`; `nextStageIndex(0) === 1`; `nextStageIndex(4) === 4`; 10 calls from 0 end at 4.
  - `TavolaIIIVaticano.test.tsx`: heading present; six places selectable (`data-selected`); clicking climb 4× shows "551 / 551" and the view photo; clicking more does not change it; reset returns to "0 / 551"; no forbidden words.
  - `CreationOfAdamInterlude.test.tsx`: no `/napoli/i`.
- [ ] **Step 2: Run** the three test files → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `npm run check` → PASS.
- [ ] **Step 5: Commit** `feat(vaticano): new Vatican chapter with dome climb`

---

### Task 7: Veneza for the family + mosaics + gondola

**Files:**
- Modify: `src/components/chapters/TavolaIVVenezia.tsx`, `src/components/chapters/__tests__/TavolaIVVenezia.test.tsx`, `src/content/chapters.ts` (chapter IV prose)

**Interfaces:**
- Keep foundation/Rialto mechanics and SVGs; rewrite all copy warm (incl. ledgers). Add `veneziaMosaici` to the gallery with emphasis on the golden mosaics of San Marco. Postcard frames.
- Gondola: a small inline SVG gondola (`data-testid="gondola"`) crosses the section horizontally, scrubbed by a ScrollTrigger created inside the component's `gsap.context` (reverted on unmount). Reduced motion → static gondola at rest position, no ScrollTrigger.

- [ ] **Step 1: Write failing tests:** mosaics place selectable; gondola rendered; with reduced motion no `ScrollTrigger.create` call from this component (mock as in `App.test.tsx`); unmount calls context `revert`; no forbidden words.
- [ ] **Step 2: Run** `npx vitest run src/components/chapters/__tests__/TavolaIVVenezia.test.tsx` → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `npm run check` → PASS.
- [ ] **Step 5: Commit** `feat(venezia): family copy, San Marco mosaics and gondola`

---

### Task 8: La Tavola + "Monte o seu jantar"

**Files:**
- Create: `src/content/tavola.ts`, `src/lib/comanda.ts`, `src/lib/__tests__/comanda.test.ts`, `src/components/chapters/TavolaVTavola.tsx`, `src/components/chapters/__tests__/TavolaVTavola.test.tsx`
- Modify: `src/App.tsx` (after Venezia), `src/content/chapters.ts` (chapter V prose)

**Interfaces:**
- `tavola.ts`:
  ```ts
  export type DishCourse = 'primo' | 'secondo' | 'dolce' | 'caffe';
  export type DishId = 'carbonara' | 'cacioPepe' | 'amatriciana' | 'lasagna' | 'ragu' | 'pizza' | 'suppli' | 'cicchetti' | 'tiramisu' | 'gelato' | 'cannoli' | 'pannaCotta' | 'espresso';
  export interface Dish { readonly id: DishId; readonly course: DishCourse; readonly italianName: string; readonly origin: string; readonly fact: string; readonly imageSrc: string; readonly imageAlt: string; }
  export const DISHES: readonly Dish[]; // 13, in DishId order
  ```
  Courses: primo = carbonara, cacioPepe, amatriciana, lasagna, ragu; secondo ("Secondo ou pizza") = pizza, suppli, cicchetti; dolce = tiramisu, gelato, cannoli, pannaCotta; caffe = espresso. Facts are short and funny, e.g. carbonara "Carbonara de verdade não leva creme — e os romanos levam isso muito a sério."; espresso "Cappuccino só de manhã. Depois do almoço, os italianos vão te olhar torto."
- `comanda.ts`:
  ```ts
  export type ComandaCourse = Exclude<DishCourse, 'caffe'>;
  export type ComandaSelection = Readonly<Partial<Record<ComandaCourse, DishId>>>;
  export const COMANDA_COURSES: readonly ComandaCourse[]; // ['primo','secondo','dolce']
  export function selectDish(selection: ComandaSelection, dish: Dish): ComandaSelection; // replaces that course; ignores 'caffe'; selecting the same dish again deselects it
  export function isComandaComplete(selection: ComandaSelection): boolean;
  export function comandaVerdict(selection: ComandaSelection): string; // complete → 'Ottima scelta! A nonna aprova.'; otherwise 'Falta escolher: <cursos faltando em pt>'
  ```
- `TavolaVTavola`: `<section id="tavola">`, `CHAPTERS[4]`, the most colourful section (tomato/basil/gold). Menu grid of postcard-style dish cards grouped by course; each card shows photo, Italian name, origin, fact. Each comanda-course card has a "Quero este" toggle button (`aria-pressed`). A "Comanda della famiglia" ticket (`data-testid="comanda"`, `.stamp` styling) lists chosen dishes and `comandaVerdict`. One shared comanda; no persistence.

- [ ] **Step 1: Write failing tests**
  - `comanda.test.ts`: empty → incomplete, verdict lists primo, secondo, dolce; selecting carbonara then cacioPepe keeps only cacioPepe as primo; selecting cacioPepe twice clears primo; selecting espresso returns the same selection; full selection → complete and `'Ottima scelta! A nonna aprova.'`.
  - `TavolaVTavola.test.tsx`: 13 dish names rendered with images having non-empty alt; pressing "Quero este" on Carbonara, Pizza, Tiramisù shows all three in the comanda and the complete verdict; no forbidden words.
- [ ] **Step 2: Run** the two test files → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `npm run check` → PASS.
- [ ] **Step 5: Commit** `feat(tavola): Italian food chapter with family dinner order`

---

### Task 9: Family reveal epilogue

**Files:**
- Modify: `src/content/personal.ts`, `src/components/chapters/TavolaVIEpilogo.tsx`, `src/components/svg/ItinerarySchematic.tsx`, tests `TavolaVIEpilogo.test.tsx`, `content.test.ts`

**Interfaces:**
- `PersonalConfig` becomes:
  ```ts
  export interface PersonalConfig {
    readonly travellers: readonly string[];        // ['Regina', 'Carmen', 'Brenda', 'Mario']
    readonly greeting: string;                     // 'Regina, Carmen, Brenda e Mario,'
    readonly senderName: string;                   // 'Bruno'
    readonly dateRange: string;                    // '18 de fevereiro a 1º de março de 2027'
    readonly totalDays: number;                    // 12
    readonly phases: readonly ItineraryPhase[];    // same 2-phase type as today
    readonly revealEyebrow: string; readonly revealParagraphs: readonly string[];
    readonly inviteQuestion: string;               // 'Vocês topam conhecer a Itália com a gente?'
    readonly dodgeFootnotes: readonly string[];    // ≥ 6, family humour, e.g. 'Resposta negada pela nonna.', 'Sem "não" antes do tiramisù.'
    readonly closingQuote: string; readonly approvalStampLabel: string; // 'VIAGGIO APPROVATO'
    readonly projectTitle: string;                 // 'ITALIA IN FAMIGLIA · 12 GIORNI'
    readonly approvalStatus: string;
  }
  ```
  Phases: `fase-1` `I` label `'Roma & Vaticano · 8 dias (18–25 fev)'`; `fase-2` `II` label `'Veneza · 4 dias (26 fev–1º mar)'`. Reveal copy: first time in Europe, faith in Rome and the Vatican, food, no jokes about sacred things.
- Epilogue `h2` renders `greeting`; summary ledger rows: `Datas` → `dateRange`, `Duração` → `12 dias`, `Viajantes` → travellers joined `', '` with ` e ` before the last, `Assinatura` → sender, `Fase I`, `Fase II`. Header footer `{dateRange} · {totalDays} DIAS` uppercase as today.
- `ItinerarySchematic`: two stops Roma → Veneza, aria-label `'Itinerário: I. Roma e Vaticano por 8 dias, II. Veneza por 4 dias, de 18 de fevereiro a 1º de março de 2027'`.
- Runaway "Não", dedup and celebration logic unchanged.

- [ ] **Step 1: Write failing tests:** `content.test.ts` asserts the verbatim values above and `JSON.stringify(PERSONAL_CONFIG)` has no forbidden word; `TavolaVIEpilogo.test.tsx` updates text expectations (`/Regina, Carmen, Brenda e Mario/`, `'VIAGGIO APPROVATO'`, itinerary aria-label) while keeping all dodge/dedup/cleanup tests.
- [ ] **Step 2: Run** `npx vitest run src/content src/components/chapters/__tests__/TavolaVIEpilogo.test.tsx` → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `npm run check` → PASS.
- [ ] **Step 5: Commit** `feat(epilogo): family trip reveal for Regina, Carmen, Brenda and Mario`

---

### Task 10: Leftover sweep, fingerprints, README, visual check

**Files:**
- Modify: `src/__tests__/App.test.tsx`, `README.md`, `index.html` (`<title>` / meta description)

- [ ] **Step 1: Write the failing test** in `App.test.tsx`: after render, `document.body.outerHTML` does not match `/isabela|zamel|palermo|90 dias|casamento|napoli|amalfi|sic[ií]lia|leonardo|da vinci|vitruv/i`; sections appear in order `fede, roma, creazione, vaticano, venezia, tavola, epilogo`. Also add a source scan test: every `.ts/.tsx` under `src/` excluding `__tests__` has no forbidden word.
- [ ] **Step 2: Run** `npx vitest run src/__tests__/App.test.tsx` → FAIL until all leftovers (aria-labels, alts, docblocks, `<title>`) are cleaned.
- [ ] **Step 3:** Clean leftovers; re-record DOM sha256 fingerprints for every section (intentional new baseline). Rewrite README intro/structure for the family edition (keep run/check instructions).
- [ ] **Step 4: Run** `npm run check` → PASS.
- [ ] **Step 5: Visual check:** `npm run dev`, open at 1440×900 and 390×844 (Playwright screenshots saved under `/tmp/familia-shots/`). Confirm: preloader → hero draws; prayer translations; Trevi coin; dome climb to 551; gondola; comanda; locked epilogue until La Tavola; "Não" dodges on touch; Sim → VIAGGIO APPROVATO. Fix any issue found, re-run `npm run check`.
- [ ] **Step 6: Commit** `chore: sweep old-site leftovers, refresh fingerprints and README`
