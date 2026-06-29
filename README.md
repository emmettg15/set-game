# SET — a daily card puzzle

A polished, responsive web app for the card game **SET**, featuring a Wordle-style
**Daily Challenge**, relaxed **Classic** free play, and three mini-games (**Blitz**,
**Survival**, **2-Player Duel**). No backend — daily puzzles are generated
deterministically from the date, and all stats/streaks live in `localStorage`.

Built with **React + Vite + TypeScript**. Cards are drawn as crisp **SVG** (real
`<pattern>` striped fills), with a colorblind-friendly mode and reduced-motion support.

## Running locally

```bash
npm install
npm run dev      # start the dev server (http://localhost:5173)
npm test         # run the lib/set unit tests (Vitest)
npm run build    # type-check + production build to dist/
npm run preview  # serve the production build locally
```

Requires Node 18+ (developed on Node 20).

## Deploying to Vercel

This is a static Vite SPA, so deployment is zero-config:

1. Push the repo to GitHub/GitLab/Bitbucket.
2. In Vercel, **Import Project** → it auto-detects the Vite framework.
   - **Build command:** `npm run build`
   - **Output directory:** `dist`
3. Deploy. No environment variables or backend are needed.

(There is no client-side router, so no SPA rewrite rules are required.)

## How the Daily Challenge stays deterministic (no backend)

Every player gets the **same** puzzle for a given calendar date without a server:

- The date is taken as the player's **local** date, formatted `YYYY-MM-DD`.
- A 32-bit seed is derived from a hash of that string (`hashOf` in
  [`src/lib/set/rng.ts`](src/lib/set/rng.ts)).
- The full 81-card deck is shuffled with a seeded `mulberry32` PRNG and the first
  12 cards form the board.
- The board must contain a healthy number of sets. `generateDailyBoard`
  ([`src/lib/set/daily.ts`](src/lib/set/daily.ts)) requires **≥ 6 distinct sets**
  and prefers the **6–10** band. If a board falls short it deterministically
  re-hashes `"YYYY-MM-DD#attempt"` (attempt = 1, 2, …) and regenerates.

Because every step is pure and seeded, the loop lands on the **identical board**
for everyone on that date. This is covered by tests in
[`src/lib/set/set.test.ts`](src/lib/set/set.test.ts) (determinism + always ≥ 6 sets).

## Game logic (`lib/set/`)

All rules live in a pure, React-free, unit-tested module:

| File | Responsibility |
| --- | --- |
| [`cards.ts`](src/lib/set/cards.ts) | `Card` model, `makeDeck()` (81 unique cards), attribute decoders |
| [`isSet.ts`](src/lib/set/isSet.ts) | `isSet(a,b,c)` (mod-3 rule) + `thirdCardAttrs` |
| [`findSets.ts`](src/lib/set/findSets.ts) | `findAllSets`, `findOneSet`, `hasSet` |
| [`rng.ts`](src/lib/set/rng.ts) | `mulberry32`, `hashOf`, seeded `shuffled` |
| [`daily.ts`](src/lib/set/daily.ts) | deterministic daily-board generator |

**A SET** is 3 cards where, for each of the 4 attributes (number, color, shape,
shading), the values are all-same or all-different. Encoded as integers in
`{0,1,2}`, that is exactly: the three values sum to a multiple of 3 for every
attribute.

## Adding a new mini-game

Modes are driven by a single registry, so adding one is a small, isolated change:

1. Create a component that accepts `ModeProps` (`{ onExit }`), e.g.
   `src/modes/mymode/MyMode.tsx`. Reuse the shared
   [`useBoard`](src/hooks/useBoard.ts) refilling-board engine, the
   [`Card`](src/components/Card.tsx) / [`CardGrid`](src/components/CardGrid.tsx)
   components, and [`GameShell`](src/components/GameShell.tsx) for the header/HUD.
2. Add an entry to `MODES` in [`src/modes/registry.ts`](src/modes/registry.ts):

   ```ts
   {
     id: 'mymode',
     title: 'My Mode',
     tagline: 'One-line description.',
     icon: '🎲',
     accent: 'var(--accent)',
     component: MyMode,
   }
   ```

The home menu and the router in [`App.tsx`](src/App.tsx) are generated from that
array — no other wiring is needed. To persist a best score, add a field under the
namespaced key in [`src/state/storage.ts`](src/state/storage.ts) and bump
`SCHEMA_VERSION` if you change the shape (migrations branch in `migrate`).

## Settings & accessibility

- **Theme** — light / dark / system.
- **Colorblind-friendly mode** — high-contrast palette (orange / blue / near-black)
  plus a per-color letter glyph (R / G / P) on each card.
- **Sound** — UI toggle is present; audio is wired as future work (Web Audio).
- Respects `prefers-reduced-motion`; large tap targets; mobile-first responsive grid.

## Roadmap / future work

- Real audio cues (Web Audio, no assets) behind the existing sound toggle.
- "Find the Missing Card" and Endless/zen mini-games (the registry is ready).
- Online multiplayer for the duel (requires a backend).
