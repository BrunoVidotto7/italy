# Visual "Álbum de fotos" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Re-dress the whole family Italy site as a homemade photo album (taped
polaroids, handwriting, grid paper, sticky notes) with three signature
animations (photos dropping in, a plane flying over a hand-drawn map, confetti
on "Sim"), mobile first, keeping all content and playful interactions.

**Architecture:** A small set of shared album primitives (`Polaroid`,
`StickyNote`, `Doodle`, `HandwrittenReveal`) plus album CSS in `tokens.css`
replace the editorial "codex" look. A pure `dropDelays` helper drives a new
photo-drop step in the existing GSAP choreography. Each section is then
restyled onto the primitives; technical SVG drawings and ledgers are deleted.
The epilogue is rebuilt to match the approved mobile mockup, reusing
`computeRunawayPosition` and `CelebrationCanvas`.

**Tech Stack:** React 19, TypeScript, GSAP 3 (+ ScrollTrigger, MotionPathPlugin
from the `gsap` package), Lenis, Tailwind 4, Vitest + Testing Library.

**Spec:** `docs/superpowers/specs/2026-11-27-album-visual-design.md` (builds on
`docs/superpowers/specs/2026-11-27-familia-roma-veneza-design.md`). Approved
mockups: `docs/superpowers/specs/mockups/2026-11-27-album/` (`final.html` is the
binding reference for the epilogue; `album-site.html` and `animacoes.html` for
the rest). Open them in a browser to copy exact colours, sizes and timings.

## Global Constraints

- Branch `familia-roma-veneza`; do not touch `main`; no push, no deploy.
- No new npm dependencies. `MotionPathPlugin` ships inside `gsap`.
- Fonts (Google Fonts in `index.html`): **Caveat** (400–700), **Caveat Brush**,
  **Nunito** (400, 700, 800). Remove Bodoni Moda, Cormorant Garamond, DM Sans,
  Bad Script.
- Palette (CSS vars in `src/styles/tokens.css`): paper `#f4ecdc`, grid line
  `#e3d6bd`, note paper `#fffdf6`, ink `#3b2f22`, ink-muted `#8a7a66`, tomato
  `#c0392b` (hover/dark `#b23a26`), green `#1f8a4c`, olive `#6b8f3a`, yellow
  `#f2c94c`, sticky `#fff8b8`, blue `#1f6fa8`, tape yellow
  `rgba(255,230,140,.85)`, tape green `rgba(160,210,150,.8)`, tape pink
  `rgba(240,150,140,.8)`. No gold, no dark section backgrounds.
- Copy: everyday Brazilian Portuguese with a few easy Italian words ("Ciao!",
  "Mamma mia!", "Grazie", "Andiamo!"). Fixed swaps: "La Tavola" → "Hora de
  comer!", "Comanda della famiglia" → "O pedido da família", "VIAGGIO
  APPROVATO" → "APROVADO!", "Benvenuti in Italia" → "Nossa viagem pra Itália!".
- Visible text and `aria-label`s must not contain: `Prancha`, `CODEX`,
  `Codex`, `Tavola` + roman numeral, `VIAGGIO APPROVATO`, `Comanda della
  famiglia`, `códice`, plus the existing `FORBIDDEN_RE` words.
- Touch targets ≥ 44px. Layout checked first at 390×844, must not overflow at
  320px wide.
- `prefers-reduced-motion: reduce` → no drops, no flight, no write-on, no
  confetti; everything rendered in its final state.
- Humour never about the sacred (unchanged rule).
- `npm run check` passes at the end of every task.

## Review Focus

1. **320px phone, final screen** — the "não…" must stay fully inside the note
   and never land on "Sim!!!" → test in Task 8 (arena 300×190).
2. **Double/rapid tap on "Sim!!!"** — one celebration, one boarding pass, no
   re-mount flicker → test in Task 8.
3. **Reduced motion everywhere** — drops, flight, write-on and confetti skipped,
   content visible → tests in Tasks 2, 4 and 8.
4. **Touch devices and hover** — polaroid "straighten on hover" must only apply
   under `@media (hover: hover)` so a tap doesn't leave photos stuck straight
   → CSS rule in Task 1, checked in Task 9 visual pass.
5. **Rotating the phone / resizing after photos dropped** — photos stay in
   place (drops use `gsap.from` with `clearProps: 'transform,opacity'` and
   `once: true`) → assertion on the gsap mock in Task 2.

---

### Task 1: Album foundation (fonts, palette, primitives, gallery)

**Files:**
- Modify: `index.html` (font link), `src/styles/tokens.css` (palette, font
  stacks, album classes), `src/index.css` (body background/grid if set there)
- Create: `src/components/album/Polaroid.tsx`, `src/components/album/StickyNote.tsx`,
  `src/components/album/Doodle.tsx`
- Modify: `src/components/studies/StudyGallery.tsx`
- Test: `src/components/album/__tests__/album.test.tsx`

**Interfaces:**
- Produces:
  - `Polaroid(props: { src: string; alt: string; caption: string; detail?: string; tilt?: number; tape?: 'yellow' | 'green' | 'pink'; size?: 'sm' | 'md' | 'lg'; selected?: boolean; className?: string; dropGroup?: string }): JSX.Element`
    — renders `<figure class="polaroid js-photo-drop …" data-drop-group={dropGroup} data-selected style="--tilt: <tilt>deg">`, a tape `<span aria-hidden class="tape tape--<color>">`, the `<img>` (with `alt`), and `<figcaption>` with `caption` in Caveat and optional `detail` in small Nunito.
  - `StickyNote(props: { children: ReactNode; tilt?: number; className?: string; 'data-testid'?: string }): JSX.Element` — `<aside role="note" class="sticky-note">`.
  - `Doodle(props: { kind: 'star' | 'heart' | 'wave' | 'arrow'; className?: string }): JSX.Element` — inline `aria-hidden` SVG; paths copied from `final.html`.
  - CSS classes in `tokens.css`: `.album-paper` (grid background), `.font-hand` (Caveat), `.font-brush` (Caveat Brush), `.font-body` (Nunito), `.polaroid`, `.tape`, `.tape--yellow|green|pink`, `.sticky-note`, `.btn-blob` (tomato pill/blob, Caveat Brush, min-height 44px), `.btn-sketch` (dashed outline secondary button), `.ruled-paper` (notebook lines + red margin, from `final.html` `.note`).
  - `StudyGallery` keeps its exact props (`places`, `activePlaceId`, `tilts?`) but renders each place as a `Polaroid` (`caption = captionTitle`, `detail = captionDetail`, `selected`, `dropGroup = activePlaceId-independent group id = places[0].id`).

- [ ] **Step 1: Write the failing tests** in `album.test.tsx`:
  - `Polaroid renders image, caption, tape and drop hooks`: `getByRole('img', { name: alt })`; `getByText(caption)`; figure has classes `polaroid` and `js-photo-drop`; `data-drop-group` equals the prop; `style` contains `--tilt: -4deg` for `tilt={-4}`.
  - `Polaroid marks selection`: `selected` → `data-selected="true"`.
  - `StickyNote is a note`: `getByRole('note')` contains children.
  - `Doodle is decorative`: rendered `svg` has `aria-hidden="true"`.
  - `StudyGallery renders polaroids with selection`: 3 places, active id = 2nd → three `figure.polaroid`, only the 2nd has `data-selected="true"`.
- [ ] **Step 2: Run** `npx vitest run src/components/album` — Expected: FAIL (modules not found).
- [ ] **Step 3: Implement** the three primitives, the CSS and the new font link; switch `StudyGallery` to `Polaroid`. Hover lift/straighten only inside `@media (hover: hover)`. Keep the old CSS classes for now (later tasks stop using them; Task 9 deletes leftovers).
- [ ] **Step 4: Run** `npx vitest run src/components` — Expected: PASS (fix any existing gallery assertions that relied on the old caption markup, keeping their intent).
- [ ] **Step 5: Run** `npm run check` — Expected: PASS.
- [ ] **Step 6: Commit** `feat: album primitives, palette and fonts`.

### Task 2: Photo drops and heading pop in the choreography

**Files:**
- Create: `src/lib/photoDrop.ts`
- Modify: `src/lib/codexChoreography.ts`
- Test: `src/lib/__tests__/photoDrop.test.ts`, `src/__tests__/App.test.tsx`

**Interfaces:**
- Consumes: `.js-photo-drop` + `data-drop-group` from Task 1.
- Produces:
  - `dropDelays(count: number, isMobile: boolean): number[]` — seconds. Desktop: `i * 0.3`. Mobile: batches of 3: `Math.floor(i / 3) * 0.9 + (i % 3) * 0.3`.
  - `isMobileViewport(): boolean` — `matchMedia('(max-width: 640px)')`, `false` without `matchMedia`.
  - In `codexChoreography.ts`: `setupPhotoDrops(mainEl)` replaces `setupPhotoParallax`; `setupHeadingReveals` becomes a quick pop (`scale: 0.85, opacity: 0, y: 10`, `ease: 'back.out(2)'`, 0.5s). Both only when `!prefersReducedMotion()` (existing guard).

- [ ] **Step 1: Write failing tests** in `photoDrop.test.ts`:
  - `dropDelays(4, false)` → `[0, 0.3, 0.6, 0.9]`.
  - `dropDelays(6, true)` → `[0, 0.3, 0.6, 0.9, 1.2, 1.5]` (batches: 0,0.3,0.6 then 0.9,1.2,1.5).
  - `dropDelays(0, true)` → `[]`.
  - `isMobileViewport()` returns `true` when a stubbed `matchMedia` matches and `false` when `window.matchMedia` is undefined.
- [ ] **Step 2: Write failing App test** `drops photos once with clearProps and skips drops under reduced motion`: with the existing gsap mocks, after ready, `gsapFromMock` was called for elements with class `js-photo-drop` with vars containing `clearProps: 'transform,opacity'`, `ease` matching `/bounce|back/`, and `scrollTrigger.once === true`; with `matchMedia('(prefers-reduced-motion: reduce)')` matching, no `gsap.from` call targets a `.js-photo-drop` element.
- [ ] **Step 3: Run** `npx vitest run src/lib/__tests__/photoDrop.test.ts src/__tests__/App.test.tsx` — Expected: FAIL.
- [ ] **Step 4: Implement.** `setupPhotoDrops`: group `.js-photo-drop` elements by `data-drop-group` (ungrouped = own group); for each group one ScrollTrigger (`trigger` = first element's parent section, `start: 'top 75%'`, `once: true`) and per element `gsap.from(el, { y: -420, rotation: '+=random(-20,20)', opacity: 0, duration: 0.9, delay: dropDelays(...)[i], ease: 'bounce.out', clearProps: 'transform,opacity' })`. Rotation must end at the CSS `--tilt` (animate `y`/`opacity` on the figure and keep the tilt in CSS `rotate`, or use the `rotate` property — don't overwrite `transform` permanently). Tape "sticks" via a CSS class `is-dropped` added in `onComplete` (`.polaroid.is-dropped .tape` scaleX 0→1). Remove `setupPhotoParallax` and its `.codex-photo` usage.
- [ ] **Step 5: Run** `npx vitest run` — Expected: PASS.
- [ ] **Step 6: Run** `npm run check` — Expected: PASS.
- [ ] **Step 7: Commit** `feat: photos drop into the album as you scroll`.

### Task 3: Plain-Portuguese content, navigation and preloader

**Files:**
- Modify: `src/content/chapters.ts`, `src/content/prayers.ts`, `src/content/personal.ts`,
  `src/components/CodexChrome.tsx`, `src/components/Preloader.tsx`, `src/App.tsx`,
  every chapter file's header lines that read `roman`/`coordinates`/`italianTitle`
- Test: `src/content/__tests__/content.test.ts`, `src/components/__tests__/CodexChrome.test.tsx`,
  `src/components/__tests__/Preloader.test.tsx`, `src/__tests__/App.test.tsx`

**Interfaces:**
- Produces:
  - `ChapterMeta = { id: ChapterId; slug: string; navLabel: string; title: string; subtitle: string; prose: readonly string[] }` (drop `roman`, `italianTitle`, `portugueseTitle`, `coordinates`).
  - Titles/navLabels (exact): fede → title `Nossa viagem pra Itália!`, nav `Início`; roma → `Roma`/`Roma`; vaticano → `Vaticano`/`Vaticano`; venezia → `Veneza`/`Veneza`; tavola → `Hora de comer!`/`Hora de comer!`; epilogo → `A surpresa`/`A surpresa`. Subtitles and prose rewritten in the album voice (short, warm; e.g. Roma: "A cidade das igrejas, das fontes e das ruinhas de pedra. Tem igreja em cada esquina!"; Hora de comer!: "Lá, macarrão é coisa séria. Esses aqui a gente não pode deixar de provar:").
  - `Prayer = { id: string; text: string; source: string }`, PT only: `pater` "Pai nosso, que estais nos céus…" (Oração do Senhor), `ave` "Ave Maria, cheia de graça…" (Ave-Maria), `pace` "Paz e bem!" (São Francisco de Assis), `paura` "Não tenham medo!" (São João Paulo II).
  - `PersonalConfig` (replace the old shape):
    ```ts
    travellers: readonly string[]; // ['Regina','Carmen','Brenda','Mario']
    namesLine: string;             // 'Regina, Carmen, Brenda e Mario…'
    question: string;              // 'vocês topam conhecer a Itália com a gente?'
    questionHighlight: string;     // 'Itália'
    simLabel: string;              // 'Sim!!!'
    naoLabel: string;              // 'não…'
    simHint: string;               // '↑ toca aqui, vai!'
    dodgeQuips: readonly string[]; // 'Ei, volta aqui!','Tem carbonara, hein…','A Nonna vai ficar triste','Não vale fugir!','Pensa no gelato…','Esse botão tá quebrado'
    stampLabel: string;            // 'APROVADO!'
    senderName: string;            // 'Bruno'
    totalDays: number;             // 10
    boardingPass: {
      route: string;               // 'GRU → FCO'
      tagline: string;             // '10 dias de Itália!'
      title: string;               // 'Cartão de embarque da família'
      rows: readonly { label: string; value: string }[];
        // Quem vai: Regina, Carmen, Brenda e Mario · Ida: 18 de fevereiro ·
        // Roma + Vaticano: 19 a 25 de fevereiro · Veneza: 26 a 28 de fevereiro ·
        // Volta: 1º de março, em casa
      footer: string;              // 'Arrumem as malas!'
    };
    replayLabel: string;           // 'Ver o álbum de novo'
    ```
  - `CodexChrome`: top-left label `Nossa viagem pra Itália` in `.font-hand`; nav `aria-label="Navegação do site"`; progress bar `aria-label="Quanto já vimos do álbum"`; locked hint `Continue até Hora de comer! para ver a surpresa`; drop the roman "I / VI" counter and the `darkTheme` prop (remove from `App.tsx`).
  - `Preloader`: album paper, `.font-hand` "Arrumando as malas…", `aria-label="Carregando o álbum"`, keep progress logic untouched.

- [ ] **Step 1: Update tests first**: content test asserts the exact titles/navLabels above, PT-only prayers, and every `PersonalConfig` value above verbatim (rows in order); CodexChrome test asserts the header text `Nossa viagem pra Itália`, `getByRole('navigation', { name: 'Navegação do site' })`, the locked hint as the disabled dot's `title`; Preloader test asserts `Arrumando as malas…`; App test: add `CHIC_RE = /prancha|codex|códice|tavola\s+[ivx]+\b|viaggio approvato|comanda della famiglia/i` and assert it does not match `document.body.textContent` nor any `[aria-label]` value after ready; update the nav click to `name: 'Hora de comer!'`.
- [ ] **Step 2: Run** `npx vitest run` — Expected: FAIL on the new assertions.
- [ ] **Step 3: Implement** the content and component changes. Chapters still render with their old layouts in this task; only replace their header strip (roman/coordinates eyebrows) with the new `title` and remove references to deleted fields. The epilogue may temporarily render the new `PersonalConfig` fields in its current layout (Task 8 rebuilds it); remove its uses of deleted fields.
- [ ] **Step 4: Run** `npx vitest run` then `npm run check` — Expected: PASS.
- [ ] **Step 5: Commit** `feat: plain-Portuguese album copy, simple nav and preloader`.

### Task 4: Opening with the flight map

**Files:**
- Create: `src/components/album/HandwrittenReveal.tsx`, `src/components/fede/FlightMap.tsx`
- Modify: `src/components/chapters/TavolaIFede.tsx`
- Delete: `src/components/SanPietroCanvas.tsx`, `src/lib/sanPietroGeometry.ts`,
  `src/lib/__tests__/sanPietroGeometry.test.ts`, `src/components/fede/PrayerMargins.tsx`,
  the `SanPietroCanvas` cases in `src/components/__tests__/Canvas.test.tsx`
- Test: `src/components/album/__tests__/album.test.tsx`, `src/components/fede/__tests__/FlightMap.test.tsx`,
  `src/components/chapters/__tests__/TavolaIFede.test.tsx`

**Interfaces:**
- Consumes: `Polaroid`, `StickyNote`, `Doodle`, `CHAPTERS[0]`, `PRAYERS`.
- Produces:
  - `HandwrittenReveal(props: { as: 'h1' | 'h2' | 'p' | 'div'; text: string; play: boolean; delayMs?: number; durationMs?: number; className?: string; id?: string }): JSX.Element` — renders the full text always (accessible); visual reveal via CSS class `write-on` + `data-playing` and CSS vars `--write-delay`/`--write-duration` (clip-path `inset(0 100% 0 0)` → `inset(-20px -20px -20px 0)`, `steps(36)`, like `final.html`). Under reduced motion it renders `data-playing="done"` with no clip.
  - `FlightMap(props: { play: boolean }): JSX.Element` — SVG `viewBox="0 0 520 300"`, width 100%, dashed route path `M40 240 C 150 60, 300 60, 330 150 S 440 120, 470 80`, pins + handwritten labels São Paulo / Roma / Veneza, plane glyph from `animacoes.html`. Wrapped in a `<button type="button" aria-label="Ver o avião voar de novo" data-testid="flight-map" data-flight="idle|flying|done">`. One GSAP timeline (`MotionPathPlugin`, `autoRotate: true`, 3.5s, route revealed with stroke-dashoffset in sync); created in `useEffect` when `play` becomes true; click calls `timeline.restart()`; `timeline.kill()` on unmount. Reduced motion: no timeline, plane at the Veneza end, route fully drawn, `data-flight="done"`.
  - `TavolaIFede` keeps its props (`revealed`, `scrollProgress`, `onStartReading`; `scrollProgress` may become unused — remove it from props and `App.tsx` if so, together with `onHeroProgress` if nothing else uses it). Layout (mobile first, from `album-site.html` section 1): small tag "Fevereiro de 2027", `HandwrittenReveal as="h1"` with the title, one-line prose, `FlightMap play={revealed}`, a `Polaroid` of `vaticanoPiazza` ("Praça São Pedro") with a `StickyNote` "Não tenham medo! — São João Paulo II", `btn-blob` "Começar o passeio ↓" calling `onStartReading`.

- [ ] **Step 1: Write failing tests:**
  - `HandwrittenReveal always exposes its text`: `getByRole('heading', { level: 1, name: 'Nossa viagem pra Itália!' })`; with `play={false}` → `data-playing="false"`; rerender `play` → `"true"`; with reduced-motion stub → `"done"`.
  - `FlightMap starts flying when play turns true and replays on tap`: mock `gsap.timeline` returning `{ to, fromTo, restart: vi.fn(), kill: vi.fn() }`; `play={false}` → no timeline; rerender `play` → one timeline and `data-flight="flying"`; click `getByRole('button', { name: 'Ver o avião voar de novo' })` → `restart` called once; unmount → `kill` called.
  - `FlightMap reduced motion shows the finished route`: reduced-motion stub → no `gsap.timeline` call, `data-flight="done"`, labels `São Paulo`, `Roma`, `Veneza` visible.
  - `TavolaIFede`: h1 name `Nossa viagem pra Itália!`; `getByRole('note')` contains `Não tenham medo!`; clicking `Começar o passeio` calls `onStartReading`; no button named `Acender a cúpula`; `getByAltText` for the piazza photo.
- [ ] **Step 2: Run** `npx vitest run src/components` — Expected: FAIL.
- [ ] **Step 3: Implement**, delete the listed files, register `MotionPathPlugin` with `gsap.registerPlugin` inside `FlightMap`. Remove the `'Acender a cúpula'` entry from the App test's button list.
- [ ] **Step 4: Run** `npx vitest run` then `npm run check` — Expected: PASS.
- [ ] **Step 5: Commit** `feat: album opening with the plane flying São Paulo → Roma → Veneza`.

### Task 5: Roma and the Creation of Adam

**Files:**
- Modify: `src/components/chapters/TavolaIIRoma.tsx`, `src/components/CreationOfAdamInterlude.tsx`
- Delete: `src/components/svg/ColosseumElevation.tsx`, `src/components/svg/PantheonSection.tsx`
- Test: `src/components/chapters/__tests__/TavolaIIRoma.test.tsx`,
  `src/components/__tests__/CreationOfAdamInterlude.test.tsx`

**Interfaces:**
- Consumes: `Polaroid`, `StickyNote`, `Doodle`, `StudyGallery`, `TREVI_WISHES`/`pickWishIndex`, `PRAYERS`.
- Produces: no new exports. Removed from Roma: the classical-orders selector (`roma-order-note`), the Pantheon sphere toggle (`pantheon-sphere-note`), `roma-pantheon-ledger`, `StudyLedger` usage. Kept: the place selector (`roma-place-note`) and `TreviWish`.

- [ ] **Step 1: Update tests first:** Roma test — h2 `Roma`; the place selector still switches `roma-place-note` and gallery selection; Trevi toss still shows a wish (existing assertions); at least two `role="note"` sticky notes, one containing `Ave Maria, cheia de graça` and one carrying the Pantheon fact (text matching `/buraco|óculo/i`); `queryByTestId('roma-order-note')`, `queryByTestId('roma-pantheon-ledger')` and the sphere button are absent; no `svg[data-sphere]`. Adam test — the button is now named `Aproximar as mãos`, toggling it still reveals `creazione-note`, which is now a `role="note"`; the stage sits inside an element with class `polaroid`.
- [ ] **Step 2: Run** the two test files — Expected: FAIL.
- [ ] **Step 3: Implement** in the album style of `album-site.html` section 2: polaroids (dropGroup per gallery), Trevi with a `btn-blob` "Jogar a moedinha" and the wish in a `StickyNote`, Adam stage framed as a large polaroid with handwritten caption, its existing scroll/tap behaviour unchanged. Delete the two SVG components and their tests' cases.
- [ ] **Step 4: Run** `npx vitest run` then `npm run check` — Expected: PASS.
- [ ] **Step 5: Commit** `feat: Roma and the Creation of Adam in the album style`.

### Task 6: Vaticano and Veneza

**Files:**
- Modify: `src/components/chapters/TavolaIIIVaticano.tsx`, `src/components/chapters/TavolaIVVenezia.tsx`
- Delete: `src/components/svg/VeniceFoundation.tsx`, `src/components/svg/RialtoBridgeElevation.tsx`,
  `src/components/studies/StudyLedger.tsx` (no users left after this task)
- Test: `src/components/chapters/__tests__/TavolaIIIVaticano.test.tsx`,
  `src/components/chapters/__tests__/TavolaIVVenezia.test.tsx`

**Interfaces:**
- Consumes: primitives, `StudyGallery`, `DOME_STAGES`/`DOME_TOTAL_STEPS`/`nextStageIndex`, `PRAYERS`.
- Produces: no new exports. Removed: `vaticano-ledger`, `venezia-rialto-ledger`, the submerged and thrust toggles and their notes. Kept: Vaticano place selector + `vaticano-place-note`, `dome-climb`, `gondola`, Veneza place selector + `venezia-place-note`.

- [ ] **Step 1: Update tests first:** Vaticano — h2 `Vaticano`; six selectable places still work; dome climb still reaches 551 and shows the view (existing assertions), the counter element uses `.font-hand`; a `role="note"` contains `Pai nosso, que estais nos céus`; no `vaticano-ledger`. Veneza — h2 `Veneza`; place selector works; `gondola` present; a `role="note"` contains `Paz e bem!`; a note carries the pilings fact (`/estacas/i`); no `svg[data-submerged]`, `svg[data-thrust]`, `venezia-rialto-ledger`, or buttons named `/Abaixo da Linha d'Água|Linha de Empuxo/i`.
- [ ] **Step 2: Run** the two test files — Expected: FAIL.
- [ ] **Step 3: Implement** with polaroids, sticky notes and `btn-blob` buttons; dome counter large in Caveat Brush; gondola keeps its scroll behaviour. Delete the listed files.
- [ ] **Step 4: Run** `npx vitest run` then `npm run check` — Expected: PASS.
- [ ] **Step 5: Commit** `feat: Vaticano and Veneza in the album style`.

### Task 7: Hora de comer!

**Files:**
- Modify: `src/components/chapters/TavolaVTavola.tsx`, `src/content/tavola.ts` (only if copy needs simpler names), `src/lib/comanda.ts` (only user-facing strings)
- Test: `src/components/chapters/__tests__/TavolaVTavola.test.tsx`

**Interfaces:**
- Consumes: `Polaroid`, `StickyNote`, `DISHES`, `selectDish`/`isComandaComplete`/`comandaVerdict`.
- Produces: no new exports. Each dish = `Polaroid` (caption = dish name, detail = city/region) with a tilted sticker carrying the fun fact; "Quero …" buttons keep their accessible names; `data-testid="comanda"` becomes a waiter's pad (`.ruled-paper`, `.font-hand`) titled `O pedido da família`.

- [ ] **Step 1: Update tests first:** h2 `Hora de comer!`; 13 `figure.polaroid` dish cards; existing selection/verdict assertions unchanged; `getByTestId('comanda')` has text `O pedido da família` and not `Comanda della famiglia`.
- [ ] **Step 2: Run** the test file — Expected: FAIL.
- [ ] **Step 3: Implement** (grid: 2 columns on phones, 3–4 on desktop; drop group per course).
- [ ] **Step 4: Run** `npx vitest run` then `npm run check` — Expected: PASS.
- [ ] **Step 5: Commit** `feat: Hora de comer! as album polaroids and the family order pad`.

### Task 8: The surprise ending (match `final.html`)

**Files:**
- Create: `src/components/epilogo/BoardingPass.tsx`
- Modify: `src/components/chapters/TavolaVIEpilogo.tsx`, `src/components/CelebrationCanvas.tsx` (colours `#1f8a4c`, `#ffffff`, `#d93a2b`, `#f2c94c`; falling paper confetti)
- Delete: `src/components/svg/ItinerarySchematic.tsx`
- Test: `src/components/chapters/__tests__/TavolaVIEpilogo.test.tsx`, `src/__tests__/App.test.tsx`

**Interfaces:**
- Consumes: `PERSONAL_CONFIG` (Task 3 shape), `computeRunawayPosition`, `HandwrittenReveal`, `Polaroid`, `Doodle`, `CelebrationCanvas`.
- Produces: `BoardingPass(props: { pass: PersonalConfig['boardingPass'] }): JSX.Element` — `<article data-testid="boarding-pass" aria-label={pass.title}>` with the red top band (`route`, `tagline`), `h3` title, a `<dl>` of `rows`, and the `footer`. `TavolaVIEpilogo` keeps `{ onReplay }`.

Layout and behaviour (copy from `final.html`): album paper section with polaroids of Trevi, gelato, carbonara, Veneza in the corners and star/heart doodles; a `.ruled-paper` note with tape; `HandwrittenReveal` for `namesLine` (as `h2`, id `epilogo-heading`) then `question` (Caveat Brush tomato, `questionHighlight` in green), starting when the section scrolls into view; then the arena with the "Sim!!!" blob (tomato SVG blob + yellow ring drawn on, gentle bob) and `simHint` arrow, and the small dashed "não…". On each dodge: new position from `computeRunawayPosition` (existing touch/pointer handlers stay), `scale(max(0.6, 1 - 0.07 * dodgeCount))`, quip `dodgeQuips[(n-1) % length]` in `data-testid="dodge-footnote"` (`aria-live="polite"`). On "Sim!!!": `data-state="approved"`, note fades/blurs behind, `CelebrationCanvas` confetti, stamp `stampLabel` slams in, a plane crosses, `BoardingPass` slides up; a `btn-sketch` `replayLabel` calls `onReplay`.

- [ ] **Step 1: Write failing tests** (replace the old plate tests):
  - `shows the names and the question`: heading level 2 with name `Regina, Carmen, Brenda e Mario…`; text `vocês topam conhecer a Itália com a gente?` present; buttons `Sim!!!` and `não…`.
  - `não… dodges, shrinks and jokes`: three clicks on `não…` → `dodge-footnote` shows `Ei, volta aqui!`, then `Tem carbonara, hein…`, then `A Nonna vai ficar triste`; its inline `transform` contains `scale(0.79)` after 3 dodges.
  - `não… stays inside a 300×190 arena and off Sim`: mock `getBoundingClientRect` (arena 300×190 at 0,0; Sim 0,4,200,105; não 90×40) and dodge 20 times; each resulting `left/top` keeps the button within `[0, 300-90] × [0, 190-40]` and its rect never intersects Sim's.
  - `Sim shows stamp, confetti and boarding pass once`: double click `Sim!!!` → exactly one `boarding-pass`, one element with text `APROVADO!`, `data-state="approved"`; the pass lists, in order, `Regina, Carmen, Brenda e Mario`, `18 de fevereiro`, `19 a 25 de fevereiro`, `26 a 28 de fevereiro`, `1º de março, em casa`, and shows `GRU → FCO`, `10 dias de Itália!`, `Arrumem as malas!`.
  - `reduced motion`: reduced-motion stub → after Sim, no `CelebrationCanvas` canvas is rendered and the boarding pass is visible.
  - `replay`: clicking `Ver o álbum de novo` calls `onReplay`.
  - App test: rename the `VIAGGIO APPROVATO` test to assert `APROVADO!` and the boarding-pass dates after Sim.
- [ ] **Step 2: Run** `npx vitest run src/components/chapters/__tests__/TavolaVIEpilogo.test.tsx src/__tests__/App.test.tsx` — Expected: FAIL.
- [ ] **Step 3: Implement**; delete `ItinerarySchematic`. Arena on phones ≈ full note width × 190px.
- [ ] **Step 4: Run** `npx vitest run` then `npm run check` — Expected: PASS.
- [ ] **Step 5: Commit** `feat: album surprise ending with confetti and the family boarding pass`.

### Task 9: Sweep and mobile-first visual check

**Files:**
- Modify: `src/styles/tokens.css` (delete unused classes: `.codex-*`, `.btn-framed*`, `.btn-chip`, `.postcard`, `.paper-grain`, old font classes, old colour vars), `index.html` (meta description in the new voice), `README.md` (one paragraph on the album look)
- Test: `src/__tests__/App.test.tsx`

- [ ] **Step 1: Write failing test** `uses only album fonts`: `readFileSync('index.html')` does not match `/Bodoni|Cormorant|DM\+Sans|Bad\+Script/` and does match `Caveat\+Brush` and `Nunito`; `readFileSync('src/styles/tokens.css')` does not match `/Bodoni|Cormorant|--color-gold|--color-ceremony/`.
- [ ] **Step 2: Run** it — Expected: FAIL until the leftovers are removed. Remove them, then search `src` for any remaining use of deleted classes (`rg "codex-|btn-framed|btn-chip|postcard|font-display|font-serif-italic"`) and replace with album classes.
- [ ] **Step 3: Run** `npm run check` — Expected: PASS.
- [ ] **Step 4: Visual check** with `npm run dev` and headless Chrome screenshots: first **390×844** (each section, the opening after the flight, a dropped gallery, the final before and after "Sim!!!"), then **320×640** (final only) and **1440×900**. Check: nothing cut or overflowing, polaroids not overlapping text, "não…" reachable but escaping, boarding pass fully on screen, tapping a polaroid doesn't leave it stuck straight. Save screenshots under `/tmp/album-shots/` and report their paths.
- [ ] **Step 5: Commit** `chore: remove codex leftovers and refresh album copy`.
