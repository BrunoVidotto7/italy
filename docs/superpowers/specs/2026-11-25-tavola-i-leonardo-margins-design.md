# Tavola I — Leonardo working in the margins

**Date:** 2026-11-25
**Status:** Approved (user: "vamos seguir… somente as escritas e desenhos")
**Reference mockup:** `docs/superpowers/specs/2026-11-25-tavola-i-leonardo-margins-mockup.html` (the approved browser mockup; its `<script>` contains working sketch generators, texts and the pen engine — port from it).

## Intent

The opening screen (Tavola I) felt too plain. Bruno wants more animated Da Vinci references, without touching the centre: around the existing hero (rotating polyhedron, Vitruvian rings, title, buttons) Leonardo's drawings and mirror-written notes appear **being drawn and written in real time**, as if his hand were filling the page. It must impress Isabela (an architect) and feel like a page of Leonardo's notebook.

## Goals
- Centre of Tavola I stays exactly as it is (canvas, title, buttons, header, footer).
- In the margins, **all items start together** and draw/write **slowly** (~15 s to complete), then **stay still** ("enche e para"; no cycling).
- Items (desktop, ≥1024 px):
  - Left top: Leonardo's **original Vitruvian Man** image, revealed top→bottom as if being drawn (sweep mask + moving nib), multiplied onto the parchment.
  - Under it: mirror-written note — Vitruvius text (`v1`), up to 5 lines.
  - Left bottom: **arch** study (voussoirs, keystone in sienna, thrust line, load arrow) + note `arco` (2 lines).
  - Right top: **central-plan church** (octagon with 8 apses, Ms. B) + note `cogn` (2 lines).
  - Right bottom: **golden-section construction** (labels a b c d m e φ) + note `mate` (2 lines).
- Mobile/tablet (<1024 px): two bands — above the ring: Vitruvian original + `v1` (4 lines); below the ring: arch + `arco` (3 lines).
- Writing looks hand-made, not typeset: font **Mrs Saint Delafield** (Google Fonts), ~26 px desktop / ~21 px mobile, mirrored (scaleX(-1)), revealed right→left with a nib dot, irregular line lengths and indents, per-line rotation (±1.4°), per-character jitter (±0.9 px, ±4°), ink opacity varying 0.55–0.97, whole block rotated a couple of degrees.
- Hover (desktop) / tap (touch) on a note shows the Portuguese translation (crossfade).
- Sketch strokes drawn at constant pen speed with slight hand wobble and a nib dot; labels in the handwriting font fade in afterwards.

## Non-goals / anti-goals
- **No aged-paper background effect** (tried and rejected). Background stays the site's parchment.
- No changes to other chapters, the preloader, navigation, or `App.tsx`.
- Nothing may overlap the title, buttons, header rows, footer prose, the right-edge chapter dots, or obscure the ring centre. Must not look cluttered ("menos escritas").
- No jank: animation must not block the hero canvas (use rAF; one loop per item is fine, ~8 items).

## Constraints
- Start only after the preloader lifts. `App` keeps hero content `inert` until ready, so the margins component waits until no ancestor has `[inert]` (MutationObserver / rAF check), then starts. Do not modify `App.tsx` (the user has uncommitted work there).
- `prefers-reduced-motion: reduce`: render everything in its final state immediately, no animation.
- Do not edit `src/content/chapters.ts` / preload list (user has uncommitted work there). The Leonardo image is loaded by the component itself (`/images/leonardo-vitruvio.jpg`, already added to `public/images/`, public-domain scan of the Accademia drawing).
- Texts are real Leonardo passages (Italian) with Portuguese translations — use exactly the `TX` entries `v1`, `arco`, `cogn`, `mate` from the mockup.
- Unmount/cleanup cancels all animation frames and observers.

## Approaches considered
1. **Overlay HTML/SVG margins component inside Tavola I (chosen).** SVG paths animated by stroke-dashoffset at constant speed, HTML text blocks revealed with clip-path, image revealed with mask gradient. Matches the mockup exactly; cheap; testable.
2. Draw everything on the existing canvas. Rejected: couples with the centre (which must stay as is) and makes text/hover/translation hard.
3. Pre-rendered video/Lottie. Rejected: heavy, not crisp, no hover translation.

## Decisions (from the session)
- Composition explored: replacing the centre, notebook spread, temple+body — all rejected; centre stays.
- Original Leonardo drawing included; everything appears together, slowly; fill-and-stop.
- Handwriting option 1 (Mrs Saint Delafield), larger, fewer blocks (4).
- Aged paper background rejected.

## Left to the builder
- Exact responsive positioning (mockup uses 1440×900 coordinates; translate to percentages/columns relative to the hero, keeping clear of the ring and chrome).
- Seeded randomness for jitter (deterministic in tests).
- Exact durations within: sketch speed ≈125 units/s in a 200-unit box, writing ≥7 chars/s but each block finished within ~17 s, image reveal ≈15 s, random start stagger 0–2.2 s.
