# Itália em Família

An interactive travel album for a family trip through Italy — Roma, Vaticano and
Veneza, 10 days in Italy from 19 to 28 de fevereiro de 2027 (flights leave São Paulo on 18/02 and land back on 01/03). Built with React,
TypeScript, GSAP, Lenis, hand-drawn SVG and Canvas studies, and credited
photography from Pexels, Flickr (CC) and Wikimedia Commons (see
`public/images/CREDITS.md`). The editorial interface is in Brazilian Portuguese,
with Italian chapter titles and a handwritten signature font.

## Run locally

Use Node.js 22.13 or newer in the 22.x line (or Node.js 24+) and npm.

```sh
npm ci
npm run dev
```

```sh
npm run check       # lint, formatting, tests, and production build
npm run preview    # serve the production build after npm run build
```

No backend, environment variables, or credentials are required. Photography is
served from `public/images`; web fonts are loaded from Google Fonts.

## Code structure

- `src/App.tsx` composes the notebook and owns reading progress and navigation.
- `src/components/chapters` contains each plate's layout and local interactions.
- `src/components/studies` shares identical gallery and ledger presentation.
- `src/components/` owns the handwritten margins and their reveal lifecycle.
- `src/components/svg` contains architectural drawing components.
- `src/content` holds chapter metadata, , layouts, and invite copy.
- `src/lib` contains geometry, asset loading, canvas sizing, and scroll choreography.
- `src/hooks/useSmoothScroll.ts` owns Lenis and its GSAP ticker subscription.
- `src/styles/tokens.css` defines the existing palette, typography, and shared styles.

State stays with the component that owns the interaction. Geometry is separate
from React rendering; animation effects release their frames, observers, listeners,
and GSAP contexts on unmount. Reduced motion retains the finished illustrations
and uses native scrolling. The epilogue navigation unlocks permanently at La Tavola; replay scrolls to the beginning without resetting the accepted invitation.
Stable study elements avoid rebuilding the chapter and SVG trees on every reading
progress update, while preserving their independent local state.

## Regression protection

Vitest and Testing Library exercise navigation, study selectors, invitation
interactions, preloader failures, motion preferences, and animation cleanup.
Characterization the rendered chapter section-id set
canvas drawing commands captured before refactoring. They complement readable
behavior assertions rather than replace them. Do not update these the rendered chapter section-id set
without reviewing the intentional visual or behavior change.

GitHub Actions runs `npm run check` on pushes and pull requests.

## Startup diagnostics

One structured browser-console event is emitted when preloading settles:

- Working: `event="codex.preload" outcome="success"`.
- Degraded assets: `event="codex.preload" outcome="degraded"` at warning level.
- Cause: inspect `cause` (`timeout` or `image_load`), `loaded`, `failed`, and `timedOut`.

Asset failure or timeout never blocks entry. These are local console diagnostics,
not a remote analytics or logging integration. Animation frames are not logged.

## Engineering references

- [React: synchronizing with effects](https://react.dev/learn/synchronizing-with-effects)
- [GSAP: React integration and animation cleanup](https://gsap.com/resources/React/)
- [TypeScript: narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
- [Testing Library: guiding principles](https://testing-library.com/docs/guiding-principles/)

The refactor preserves the current screen markup, content, styling, drawing
geometry, animation timings, and interaction rules. It does not introduce a new
framework, global state library, design system, or remote telemetry.
