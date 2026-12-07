# Oolo Games

Browser puzzle games built with Next.js. Intended for https://oolo.live.

## Run

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build
npm run check:levels # plays every Dig & Drop level's solution headlessly and checks it wins
npm run icons        # regenerate favicon.ico + PNG app icons from src/app/icon.svg
```

## Games

- **Dig & Drop** (`/games/dig-drop`): drag to dig tunnels through sand so coloured balls roll into matching jars. 10 levels.
  - Engine (pure TS, no DOM): `src/games/dig-drop/engine/`
  - Levels: `src/games/dig-drop/engine/levels.ts`. Each level stores a known solution, which powers the hint button, the star targets and `check:levels`. Add `--jitter` to retry each solution with imprecise strokes.

## Adding a game

1. Build it under `src/games/<slug>/`.
2. Add a page at `src/app/games/<slug>/page.tsx`.
3. Add an entry to `src/games/registry.ts`. The home page and sitemap pick it up automatically.
