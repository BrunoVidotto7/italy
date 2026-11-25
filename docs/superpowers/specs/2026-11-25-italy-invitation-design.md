# Codex Italiae — Design Document

**Date:** 2026-11-25
**Topic:** Interactive minimalist Italy trip invitation website for Isabela ("Zamel")
**Status:** Approved

---

## 1. Intent & The Why

This website is a deeply personal surprise invitation from **Bruno Vidotto** to **Isabela** (nicknamed **Zamel**), whose lifelong dream is to go to Italy. Rather than a brief tourist vacation, the real plan behind the invitation is a **3-month (90-day) Italian journey starting in Março 2027**: **10 days across Rome and Venice**, followed by **living in Palermo, Sicily, until completing 3 months**.

Isabela is an **architect**. That single fact defines the entire creative thesis: instead of a generic romantic page or cliché Italian postcard, the experience is crafted as an **interactive Renaissance architectural codex ("Códice em Pergaminho")** — speaking her visual and intellectual language (proportion, drafting geometry, structural elegance, typography, negative space, tactile paper) so she is genuinely impressed from the first frame.

The emotional arc relies on a **surprise twist**: the site opens like a curated architectural monograph about Italy, starting with live animated Da Vinci geometric sketches and moving through iconic Italian chapters. Only at the very end does the museum-like formality drop, calling her **"Zamel"** and revealing that this isn't a study of the past — it is the blueprint of their real 3-month life in Italy. The intentional single cliché — a classic **"Sim / Não"** invitation where **"Não"** dodges every attempt to click or tap — lands with maximum charm precisely because everything before it was so refined.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **Unforgettable first impression:** Opens smoothly after a bespoke architectural preloader directly into moving Da Vinci geometric line art (`De Divina Proportione` / Vitruvian drafting lines) reacting to pointer movement and scroll.
- **Tactile minimalist Italian identity:** Warm travertine/parchment canvas (`#d8cbb8`), charcoal ink (`#2c2c2c`), muted ochre (`#d49653`), high-contrast editorial serif, hairline drafting rules, and Roman-numeral chapters (grounded in the `./inspiration` references: `structured`, `amrit place`, `oryz`, and `lad-lab`).
- **Oryzo-inspired scroll choreography + clickable chapter studies:** Smooth inertial scrolling paired with scroll-scrubbed transitions and a meaningful clickable micro-interaction in every chapter (e.g., golden ratio grid, structural section views, hidden Venice foundations).
- **Zero-jank preloaded experience:** All fonts and chapter imagery preload cleanly behind an architectural loading screen before revealing the opening canvas.
- **Flawless surprise twist & runaway "Não":** Smoothly shifts into the personal reveal for Zamel, with a runaway "Não" button that works reliably on both desktop (mouse proximity/hover) and mobile (touch/tap), ending in an architectural **"Projeto Aprovado"** closing plate after she clicks **"Sim"**.

### Non-Goals
- No backend server, database, authentication, or form submission/email sending.
- No live travel APIs, maps SDKs, flight pickers, or booking integrations.
- No heavy custom Blender 3D textured models or photorealistic WebGL scenes.
- No mandatory background audio autoplay *(our call — keeps the opening serene and avoids browser autoplay friction; can be revisited if desired)*.

### Anti-Goals (What would make this a failure even if it works technically)
- **Tourist or romantic clichés:** No green-white-red Italian flag banners, no stock clipart, no generic hearts, no cheesy neon/rainbow confetti.
- **Tech/SaaS aesthetics:** No glassmorphism cards, glowing gradients, SaaS rounded dashboards, or cold sci-fi 3D look.
- **Broken or jumpy loading:** Images popping in mid-scroll, unstyled font flashes (FOUT), or scroll stutter on mobile Safari/Chrome.
- **Broken mobile runaway button:** A "Não" button that only responds to `:hover`, clips outside the viewport, or overlaps the "Sim" button on small screens.

---

## 3. Constraints

- **Devices:** Must feel native, responsive, and smooth (60fps target) on both **desktop/laptop** and **mobile** viewports (`375px` to `1440px+`).
- **Preloading:** Must show a minimal architectural preloader on initial load so fonts, images, and canvas are ready before the opening reveals — with a **safety timeout fallback** (e.g., max ~5 seconds or per-asset graceful fallback) so a flaky connection never traps her on the loading screen forever.
- **Deployment:** Pure static frontend build (`dist/`) deployable for free to Vercel, Netlify, or GitHub Pages with zero runtime server dependencies.
- **Language:** Narrative prose and UI controls in natural, poetic **Brazilian Portuguese**; chapter markers, coordinates, and architectural labels tastefully set in **Italian** (`Tavola I`, `Proporzione`, `Firenze`, `Napoli`, `Venezia`, `Palermo`).
- **Asset Reliability *(our call)*:** Curated high-resolution public-domain / Unsplash Italy photography should be **downloaded, optimized (WebP/JPEG), and bundled directly in the project** (`public/images/` or `src/assets/images/`) rather than hotlinked to third-party URLs, preventing broken links or CORS/preload failures.

---

## 4. Approaches Considered

### Approach 1 — Editorial Parchment Codex + 3D-Projected Ink Canvas + Curated Photography *(Chosen)*
- **How it works:** React + TypeScript + Vite + Tailwind CSS v4, powered by **Lenis** (inertial smooth scroll) and **GSAP + ScrollTrigger** (Oryzo-style scroll-pinned and scroll-scrubbed timelines). The opening hero features a custom high-DPR **HTML5 2D Canvas** that projects real 3D Da Vinci polyhedra and Vitruvian drafting rings using lightweight 3D rotation/projection math, rendered as crisp charcoal and ochre ink strokes directly on parchment (`#d8cbb8`). Chapters combine curated warm-graded Italian photography, scroll-drawn architectural SVG line illustrations, and clickable interactive toggles.
- **Trade-offs:** Locked 60fps on desktop and mobile, minimal bundle weight, 100% authentic hand-inked-on-paper look (matches the chosen Option B parchment palette), effortless static hosting. Does not feature photorealistic textured 3D Blender sculptures.

### Approach 2 — Continuous Full-Screen WebGL 3D Scene (Literal Oryzo Engine) *(Rejected)*
- **How it works:** React + Three.js / React Three Fiber rendering a persistent 3D WebGL stage across the entire scroll journey with procedural 3D architectural primitives.
- **Trade-offs:** Closest mechanically to Oryzo.ai, but without hand-sculpted Blender assets, procedural 3D meshes risk looking cold and synthetic — clashing directly with the warm Renaissance parchment aesthetic (Option B) — while adding heavy bundle weight and mobile GPU/battery risk.

### Approach 3 — Pure 2D Vector Editorial Book *(Rejected)*
- **How it works:** Same GSAP + Lenis scroll choreography and curated photography, but strictly 2D SVG animations and layered parallax with no 3D spatial projection.
- **Trade-offs:** Simplest and lightest to build, but sacrifices the living 3D depth in the Da Vinci opening strokes reacting to pointer/scroll movement.

**Why Approach 1 won:** It marries the tactile warmth and architectural authenticity of Option B (Códice em Pergaminho) with the kinetic, spatial Da Vinci opening and Oryzo-grade scroll pacing — without WebGL bloat or mobile jank.

---

## 5. Visual Design System — "Códice em Pergaminho" (Option B)

Synthesized from `./inspiration/structured` (Renaissance gallery, classical serif, circular vignettes), `./inspiration/amrit place` (warm parchment stock, ochre accents, framed rectangular actions, Roman-numeral chapters, deep charcoal ceremonial ending), `./inspiration/oryz` (scroll-scrubbed pacing, dashed hairlines, edge serial labels), and `./inspiration/lad-lab` (minimal vertical dot progress on right edge).

### Palette
| Token | Hex | Role |
|---|---|---|
| `--color-parchment` | `#d8cbb8` | Primary page canvas (warm printed stock — never pure `#ffffff`) |
| `--color-travertine` | `#bfb4a3` | Secondary tonal band (e.g., triptych / chapter alternation) |
| `--color-bone` | `#e7e5e4` | Subtle elevated sketchbook plate / interactive overlay surface |
| `--color-ink` | `#2c2c2c` | Primary typography, architectural line drawings, dark framed actions |
| `--color-ink-muted` | `#595855` | Secondary captions, coordinates, drafting callouts |
| `--color-rule` | `rgba(44, 44, 44, 0.20)` | 1px hairline dividers, table grids, drafting margins |
| `--color-ochre` | `#d49653` | Ceremonial accent: approval seal, key interactive highlights, closing numerals |
| `--color-sienna` | `#9a5b1f` | High-contrast ink accent on light parchment (annotations, active tags, golden ratio lines) |
| `--color-ceremony` | `#292622` | Deep warm charcoal reserved **exclusively** for Tavola VIII (the surprise twist & invitation room) |
| `--color-ceremony-text` | `#ffedd7` / `#d8cbb8` | Warm cream/parchment foreground inside the dark ceremonial twist |

### Typography *(our call on Google Fonts substitutes)*
- **Display & Chapter Headings:** `Bodoni Moda` (with `Cormorant Garamond` italic companion for poetic subtitles and architectural quotes). Weights `400`/`500`, uppercase for monumental titles, tight display tracking (`-0.03em` to `-0.04em`), compressed line-height (`0.85–0.92`).
- **Body, Metadata & Controls:** `DM Sans` (clean geometric substitute for Satoshi/Helvetica Now). Weights `400`/`500`, sentence case for readable prose (`15–17px`, line-height `1.55`), tracked uppercase micro-labels (`10–12px`, `letter-spacing: 0.14em`) for coordinates, Roman numerals, and architectural callouts.
- **Personal Signature *(used once)*:** `Bad Script` (preloaded alongside `Bodoni Moda` and `DM Sans` via `document.fonts.ready`) reserved strictly for Bruno Vidotto's handwritten signature and closing note on the final "Projeto Aprovado" plate.

### Tactile Details & UI Grammar
- **Paper texture:** Ultra-subtle SVG fractal-noise grain overlay (`opacity: 0.03–0.04`, `pointer-events: none`) across parchment surfaces so it feels like heavyweight cotton paper, never flat digital beige.
- **No drop shadows, no neon gradients:** Hierarchy comes from hairline `1px` rules, scale contrast, generous whitespace, and photography.
- **Buttons:** Framed rectangular actions (`border-radius: 2px`, `1px` offset outer outline inspired by Amrit Palace) for primary actions; hairline `1px` pill or bordered chips for interactive chapter toggles.
- **Persistent minimal chrome *(our call on spoiler-safe navigation)*:**
  - Top-left: subtle serial mark (`CODEX · ITALIA`)
  - Top-right: current chapter Roman numeral (`TAVOLA I / VIII`) paired with a **passive scroll-progress hairline** (no "skip" button that could spoil the surprise).
  - Right margin (desktop): minimal vertical chapter dots (`lad-lab` style). Dots `I`–`VII` are clickable to jump between study chapters; dot `VIII` (labeled `VIII · Epílogo`) starts muted and **non-clickable/locked** until she naturally scrolls into Tavola VII/VIII, at which point it unlocks so she can navigate freely back and forth without ever accidentally spoiling the twist on arrival.

---

## 6. Experience Flow & Chapter Specification

### Stage 0 — Architectural Preloader
- Full-viewport `#d8cbb8` parchment curtain.
- Centered animated SVG Da Vinci compass arc tracing `0° → 360°` as assets load, paired with a crisp numeric counter (`00` → `100`) and quiet Italian/Portuguese architectural status lines (`CALIBRANDO PROPORZIONI`, `PREPARANDO TAVOLE`).
- Preloads `document.fonts.ready` + every chapter photograph via `Image()` preloading with a graceful per-asset error handler and overall max-wait cap (~5s) so it always transitions cleanly.
- Exits via a smooth vertical curtain reveal / fade into Tavola I.

### Tavola I — Abertura: Da Vinci & Proporzione
- **Title *(our call)*:** `SULLE TRACCE DEL TEMPO` — subtitle: *"um caderno de proporção, pedra, água e luz"*. (Zero hint of a romantic invitation.)
- **Hero Visual:** Full-viewport (`100svh`) parchment canvas with our custom **3D-projected ink Canvas** rendering a rotating Leonardo *De Divina Proportione* polyhedron nested inside Vitruvian circle-and-square drafting lines, tick marks, and subtle construction axes.
  - Reacts smoothly with damped inertia to mouse movement (desktop) and gentle autonomous rotation + subtle scroll-driven unfolding/scaling (desktop & mobile).
- **Clickable Interaction:** Toggle button **"Ativar Malha Áurea · φ 1.618"** — draws animated golden spiral arcs, Vitruvian ratio ticks, and Italian drafting notes over the canvas. Plus a framed **"Iniciar Caderno ↓"** button that smoothly scrolls to Tavola II.

### Tavola II — Roma & o Império (Il Colosseo)
- **Theme:** Monumental permanence, Roman concrete, the structural poetry of the arch.
- **Visual & Scroll:** Full-bleed warm-graded editorial photograph of the Colosseum/Roman arches paired with a scroll-scrubbed architectural SVG elevation drawing of its three stacked classical orders (Dórico, Jônico, Coríntio) that draws itself as she scrolls through the section.
- **Clickable Interaction:** Interactive order selector (**I. Dórico · II. Jônico · III. Coríntio**) — clicking highlights that tier on the architectural elevation in sienna/ochre ink and reveals a concise architect-friendly structural note (load distribution, travertine keystones, proportion).

### Tavola III — Florença (Firenze · A Cúpula Impossível)
- **Theme:** Renaissance birth, perspective, and Filippo Brunelleschi's double-shell octagonal dome of Santa Maria del Fiore (built without wooden centering using *spina pesce* herringbone brickwork — an architect's favorite story).
- **Visual & Scroll:** 45:55 editorial split (inspired by Amrit Palace) pairing Florence/Duomo warm photography with a ruled architectural ledger and dome diagram.
- **Clickable Interaction:** Toggle **"Corte Estrutural / Fachada"** — smoothly morphs/overlays the architectural SVG between the exterior octagonal profile and the hidden double-shell inner ribs + *spina pesce* masonry annotation.

### Tavola IV — Nápoles & a Mesa Italiana (Napoli · A Arquitetura do Tempo)
- **Theme:** A warm sensory exhale between grand monuments — **Nápoles**, the true home of Neapolitan pizza, Vesuvius volcanic stone, San Marzano, and the Italian ritual of unhurried life.
- **Visual & Scroll:** Tonal shift to warm travertine (`#bfb4a3`) with tactile close-up editorial photography (Neapolitan pizza / cobbled Naples light) in circular or framed editorial vignettes (`structured` style).
- **Clickable Interaction:** Interactive **"Ritual Napolitano"** step tabs (`72h · Fermentação`, `485°C · Forno a Lenha`, `90s · Perfeição`, `Sem Pressa · A Mesa`) — clicking stamps an architectural spec note and shifts the highlighted vignette/caption.

### Tavola V — Veneza (Venezia · Geometria sobre a Água)
- **Theme:** An impossible city engineered on millions of submerged larch/alder pilings beneath the lagoon, Palladian facades, bridges, and reflections.
- **Visual & Scroll:** Split horizontal parallax scene with Venetian canal/architecture photography above a clean hairline horizon representing the waterline, and a reflective architectural sketch below.
- **Clickable Interaction:** Button **"Ver Abaixo da Linha d'Água"** — reveals an animated SVG architectural cross-section below the waterline showing the inverted forest of wooden pilings + Istrian stone foundation supporting the Venetian palazzo above.

### Tavola VI — Costa Amalfitana (Costiera Amalfitana · Pedra e Luz)
- **Theme:** Architecture carved vertically into sheer limestone cliffs meeting the Tyrrhenian Sea; Mediterranean light, terraces, lemon groves.
- **Visual & Scroll:** Amrit Palace-inspired **3-image vertical triptych** with generous parchment breathing room and scroll-parallaxing topographic contour lines drawn subtly behind the frames.
- **Clickable Interaction:** Toggle **"Curvas de Nível"** — overlays crisp topographic elevation contour lines (`+0m`, `+80m`, `+160m`, `+240m`) and sun-angle vectors across the coastal study.

### Tavola VII — Sicília & Palermo (Palermo · Onde o Tempo Fica)
- **Theme:** The quiet emotional hinge. Palermo's intoxicating mix of Arab-Norman domes, golden mosaics, Baroque balconies, warm limestone, and southern slowness.
- **Visual & Scroll:** Slower scroll pacing, wide negative space, warm sunlit Palermo photography. The editorial voice gradually softens from third-person architectural appreciation toward lived presence (*"alguns lugares a gente visita para fotografar; outros, para morar um pedaço da vida"*).
- **Clickable Interaction:** Button **"Abrir Nota de Margem"** — unfolds a ruled sketchbook margin note that gently bridges into the twist (*"E se tudo isso deixasse de ser só um caderno de referências…"*), leading directly into Tavola VIII.

### Tavola VIII — A Virada & O Convite para a Zamel
- **Dramatic Atmosphere Shift:** As she scrolls into Tavola VIII, the canvas transitions smoothly from warm parchment (`#d8cbb8`) into deep ceremonial charcoal (`#292622`) with warm cream text (`#ffedd7`) and ochre accents (`#d49653`). The museum tone drops completely.
- **Act 1 — The Reveal:**
  - Small eyebrow: `NOTA PESSOAL · MARÇO 2027`
  - Large display serif: **`Zamel,`**
  - Narrative reveal explaining that this codex isn't just about Italy — it's the realization of her dream starting in **Março 2027**: **10 dias em Roma e Veneza**, e depois **Palermo, na Sicília, até completar 3 meses**.
  - An animated **architectural itinerary diagram** traces an ochre line connecting three coordinate nodes:
    `I. ROMA & VENEZA (10 DIAS)` ─── `II. PALERMO, SICÍLIA (MORADA)` ─── `MARÇO 2027 · 90 DIAS NA ITÁLIA`
- **Act 2 — The Invitation ("Sim" / "Não"):**
  - Centered serif question: **"Você aceita viver esse sonho comigo na Itália?"**
  - Two framed buttons inside a dedicated **bounded interactive arena** (generous width/height on both desktop and mobile):
    - **"Sim"** — ochre-accented framed primary button (`#d49653` fill / `#292622` ink with offset outline).
    - **"Não"** — hairline ghost framed button (`1px solid #d8cbb8`).
  - **Runaway "Não" Mechanics (Desktop & Mobile):**
    - On **desktop (`pointerType === 'mouse'`)**: proximity detection + `mouseenter` triggers an immediate smooth spring displacement to a new valid `(x, y)` coordinate inside the arena.
    - On **mobile/touch (`pointerdown` / `touchstart` / `click`)**: immediately jumps to a new valid `(x, y)` coordinate and prevents any "rejected" state from ever firing.
    - **Collision & bounds safety:** Every target position is calculated strictly inside the arena's padded bounds, guaranteed to maintain minimum distance from both the previous position and the **"Sim"** button's bounding box (never overlapping "Sim", never escaping off-screen).
    - **Playful escalating footnotes:** Each dodge updates a restrained italic/micro caption below the arena (6–8 witty architectural/Italian lines, e.g., *"Erro de cálculo estrutural."*, *"Essa opção não passou na revisão da planta."*, *"Palermo já está no cronograma."*, *"A cúpula de Brunelleschi também parecia impossível."*, *"Só há uma alternativa aprovada."*), while the **"Sim"** button subtly grows in presence.
- **Act 3 — After Clicking "Sim" ("Projeto Aprovado"):**
  - Subtle, refined celebration: delicate **ochre & parchment geometric particles / golden sparks** rising on canvas (matching the Da Vinci aesthetic — zero tacky rainbow confetti).
  - Transitions smoothly to a formal **Architectural Title Block / Prancha Final** on warm parchment (`#d8cbb8`) framed by double `1px` drafting borders and a crisp animated ochre architectural stamp **`PROJETO APROVADO`**:
    - **Título:** `ITALIA · 90 GIORNI`
    - **Início:** `Março 2027`
    - **Coautora:** `Isabela (Zamel)`
    - **Assinatura:** `Bruno Vidotto`
    - **Fase I:** `Roma & Veneza · 10 dias`
    - **Fase II:** `Palermo, Sicília · até completar 3 meses`
    - **Status:** `Aprovado por unanimidade`
  - **Suggested Personal Closing Note *(isolated in `src/content/personal.ts` so Bruno can easily edit anytime)*:**
    > *"Você passou a vida desenhando espaços. Agora é a nossa vez de habitar o seu maior sonho — da primeira pedra em Roma ao último pôr do sol em Palermo."*
    > — *Bruno Vidotto*
  - A quiet **"Rever o Caderno"** button at the bottom to scroll back to Tavola I.

---

## 7. Decisions Made as Our Calls (For User Review)

These implementation and creative calls were filled in by us to keep the design cohesive; the user can override any of them before we plan:
1. **Stack:** React + TypeScript + Vite + Tailwind CSS v4 + GSAP (`ScrollTrigger`) + Lenis + HTML5 2D Canvas (3D math projection) + SVG architectural diagrams.
2. **Opening title:** `SULLE TRACCE DEL TEMPO` ("Sobre os Traços do Tempo") — feels like a real Italian architectural exhibition and keeps the surprise intact.
3. **Curated local photography:** High-resolution free-license photographs of Rome, Florence, Naples/pizza, Venice, Amalfi, and Palermo downloaded, compressed to WebP/JPEG, and bundled locally in the repo so the preloader is 100% reliable and never breaks due to external hotlinks.
4. **No background audio:** Left silent by default to preserve serenity and avoid browser autoplay blocks.
5. **Ceremonial dark twist for Tavola VIII:** Keeping Tavola I–VII in the chosen Option B warm parchment palette (`#d8cbb8` / `#bfb4a3`), and introducing a single deep charcoal room (`#292622`, directly from the Amrit Palace reference) ONLY for Tavola VIII so the emotional reveal to Zamel feels unmistakable, then returning to warm parchment for the final **"Projeto Aprovado"** blueprint plate.
6. **Spoiler-safe navigation:** Top-right shows only a passive chapter counter (`TAVOLA I / VIII`) and scroll hairline (no "skip" button). Right-edge dots allow jumping between `I`–`VII`, while dot `VIII · Epílogo` stays muted and locked until she naturally reaches Tavola VII/VIII — protecting the twist completely.
7. **Editable personal copy module:** All personal reveal copy, closing note, names, and dates live in a single clean file (`src/content/personal.ts`) so Bruno can tweak any word effortlessly before publishing.

---

## 8. Left to the Builder

- Exact Vite/TypeScript project setup, folder structure, and `.gitignore` (including ignoring `.superpowers/`).
- Exact 3D polyhedron vertex/edge tables, perspective projection math, and DPR canvas rendering loop.
- Handcrafted SVG paths for the Colosseum orders, Brunelleschi dome section, Venice pilings cross-section, Amalfi topographic contours, and itinerary schematic.
- Exact image curation, cropping, warm paper-grade CSS filters, and WebP optimization.
- Responsive typography clamping (`clamp()`), mobile stacking adjustments, and exact Lenis + GSAP ScrollTrigger lifecycle cleanup.
- Unit/component tests covering the preloader timeout/fallback behavior, chapter interactive toggles, and the runaway "Não" button's collision-free bounded positioning logic.
