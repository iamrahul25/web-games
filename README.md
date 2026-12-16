# Oolo Games

Free browser games of every kind (arcade, action, sports, strategy, puzzle and more), built with Next.js. Intended for https://oolo.live.

## Run

```bash
python app.py        # website and backend together (stops old Oolo servers; moves to a free port if needed)
npm install
npm run dev          # only the website, http://localhost:3000
npm run build        # production build
npm run check:levels # plays every Dig & Drop level's solution headlessly and checks it wins
npm run icons        # regenerate favicon.ico + PNG app icons from src/app/icon.svg
```

## Games

Every game has two URLs: `/game/<slug>` is its guide page (the one search engines index) and `/game/<slug>/play` is
the game. `/games` lists them all, and the old `/games/<slug>` URLs redirect permanently to the guide.

- **Dig & Drop** (`/game/dig-drop`): drag to dig tunnels through sand so coloured balls roll into matching jars. 50 levels.
  - Engine (pure TS, no DOM): `src/games/dig-drop/engine/`
  - Levels: `src/games/dig-drop/engine/levels.ts`. Each level stores a known solution, which powers the hint button, the star targets and `check:levels`. Add `--jitter` to retry each solution with imprecise strokes.
- **Jigsaw Puzzle** (`/game/jigsaw`): 20 photos, 12 to 300 pieces. Standalone page in `public/jigsaw/`.
  - Pictures: `public/jigsaw/pictures.js`. To add one, follow the steps at the top of `scripts/jigsaw-photo.py`, then run
    `npm run check:jigsaw`.
- **Chess** (`/game/chess`): seven bots rated 400 to 2450, clocks, scores and a game review. Standalone page in `public/chess/`.
  - Rules and engine (pure JS, no DOM): `public/chess/engine.js`. Bots think in `worker.js`; who they are and how strong they
    play is in `bots.js`, opening lines in `openings.js`.
  - `npm run check:chess` tests the rules, openings and bots. `node scripts/check-chess.mjs --ladder` lets the bots play each
    other after a change to their strength. `npm run gen:chess` redraws the pieces and portraits.
- **Last Card** (`/game/last-card`): an UNO-style card game for one player and three or four bots. Standalone page in `public/last-card/`.
  - Rules and bots (no DOM): `public/last-card/engine.js`. `npm run check:last-card` tests the rules and plays thousands of rounds.
- **Ludo** (`/game/ludo`): two to four players, bots on three levels and friends on one device. Standalone page in `public/ludo/`.
  - Rules, die and bots (no DOM): `public/ludo/engine.js`. `npm run check:ludo` tests the rules and the die, and lets the bot
    levels play each other.
- **Carrom** (`/game/carrom`): two to four players, bots on Easy, Medium, Hard, Elite and Adaptive, friends on one device. Standalone
  page in `public/carrom/`.
  - Physics, rules and bots (no DOM): `public/carrom/engine.js`. The same stroke always ends the same way, so bots try shots before
    they play one. `npm run check:carrom` tests the physics and rules, and lets the bot levels play each other (pass a number to set
    the boards per match, `0` to skip the matches).
- **Business Tycoon** (`/game/business-tycoon`): a board of 20 Indian cities for two to four players, bots on Easy, Medium, Hard, Elite
  and Adaptive, friends on one device. Standalone page in `public/business-tycoon/`.
  - Rules, board, cards and bots (no DOM): `public/business-tycoon/engine.js`. Elite bots play the next rounds out before they decide.
    `npm run check:business-tycoon` tests the rules and lets the bot levels play each other (pass a number to set the games per match,
    `0` to skip the matches).
- **Deedhaven** (`/game/deedhaven`): a property trading game in a harbour town of 28 squares for two to four players, with wind tokens, sealed
  bids and houses that grow floor by floor. Bots on Easy, Medium, Hard, Elite and Adaptive, friends on one device, five colour themes.
  Standalone page in `public/deedhaven/`.
  - Rules, board, messages and bots (no DOM): `public/deedhaven/engine.js`. Elite bots play the next rounds out before they decide.
    `npm run check:deedhaven` tests the rules and lets the bot levels play each other (pass a number to set the games per match, `0` to
    skip the matches). A colour theme is one line at the top of `style.css` and a name in `LOOKS` in `game.js`.
- **Moon Market** (`/game/moon-market`): a property card game at a night bazaar, one player against one to three bots on Easy, Medium, Hard,
  Elite and Adaptive. Collect full lanes of stalls, charge fees, steal, swap and block; the moon raises the fees every fourth round.
  Standalone page in `public/moon-market/`.
  - Deck, rules and bots (no DOM): `public/moon-market/engine.js`. Elite bots play the next turns out before they decide, with the cards they
    can't see dealt at random. `npm run check:moon-market` tests the rules and lets the bot levels play each other (pass a number to set the
    games per match, `0` to skip the matches). All cards are drawn in `art.js`.
- **Crater Duel** (`/game/crater-duel`): a tank artillery duel with 20 weapons, wind and diggable ground. Bots on four levels plus an
  Adaptive one, two players on one device, and a practice target. Standalone page in `public/crater-duel/`.
  - Rules, physics, weapons and bots (no DOM): `public/crater-duel/engine.js`. `npm run check:crater-duel` tests them and lets the
    bot levels play each other (pass a number to set the rounds per match, `0` to skip the matches).
- **Dots and Boxes** (`/game/dots-and-boxes`): two to four players, bots on Easy, Medium, Hard, Elite and Adaptive, friends on one
  device. Standalone page in `public/dots-and-boxes/`.
  - Rules and bots (no DOM): `public/dots-and-boxes/engine.js`. `npm run check:dots-and-boxes` tests the rules and the chain
    count, and lets the bot levels play each other.
- **Kettle Corps** (`/game/kettle-corps`): a retro 2D jetpack shooter, one player against 1 to 20 bots on Easy, Medium, Hard, Elite and
  Adaptive, in a random or hand-made mix. Standalone page in `public/kettle-corps/`.
  - Arena, physics, weapons and bots (no DOM): `public/kettle-corps/engine.js`. What a bot level is worth is one row in `SKILL`.
    `npm run check:kettle-corps` checks the arena and lets the bot levels play each other.
  - Sprites and tiles are character grids in `art.js`. On a phone held upright the whole stage is turned a quarter (`resize` in `game.js`),
    so the game is always landscape; pointer positions go through `loc()`.
- **Hill Hopper** (`/game/hill-hopper`): a hill climb driving game, endless runs scored by distance, with four scenes, four vehicles and a
  garage. Standalone page in `public/hill-hopper/`.
  - Track, car physics, scoring and prices (no DOM): `engine.js`. A scene is a row in `SCENES` plus its look in `LOOKS` (`scene.js` for
    Clover Valley and the shared brushes, `worlds.js` for the others). A vehicle is a row in `VEHICLES` plus its painters in `ART`
    (`car.js` for the jeep and the driver, `rides.js` for the others). `tune` applies upgrades and the suspension set-up.
  - `menu.js` is the garage and the scene list, `game.js` the loop, camera, HUD and save. `npm run check:hill-hopper` tests the physics
    of every scene with every vehicle.
  - `/hill-hopper/index.html?debug` adds `window.__hill`, whose `run(seconds)` lets an autopilot drive.
  - `?rich` plays on a separate save with a full purse, to try everything.
- **Ninefold** (`/game/ninefold`): Sudoku, 60 puzzles in six worlds. Standalone page in `public/ninefold/`.
  - Solver and grading (no DOM): `public/ninefold/engine.js`. `npm run check:ninefold` checks that every puzzle in `levels.js`
    has exactly one solution.
- **Hangman** (`/game/hangman`): 1,000 word levels and an endless word generator. Standalone page in `public/hangman/`.
  - Words, each with a category, a one-word hint and a meaning: `public/hangman/words.js`. Easy has 3-4 letters, Medium 5-6,
    Hard 7 or more. `npm run check:hangman` checks the list.
- **Marble Mosaic** (`/game/marble-mosaic`): roll a marble from wall to wall and paint every tile, 60 levels. Standalone page in
  `public/marble-mosaic/`.
  - Boards: `public/marble-mosaic/levels.js`. `npm run check:marble-mosaic` solves each one and checks its move goal.
- **Skyfin** (`/game/skyfin`): a one-tap flying game, one endless run. Standalone page in `public/skyfin/`.
  - Flight, gaps and the title screen's autopilot (no DOM): `public/skyfin/engine.js`. `npm run check:skyfin` lets the autopilot
    fly to see that every gap can be reached.
- **Corner Pocket** (`/game/corner-pocket`): pool for two to four players: 8 Ball, 9 Ball and Cutthroat, bots on Easy, Medium, Hard,
  Elite and Adaptive, friends on one device. Standalone page in `public/corner-pocket/`.
  - Ball physics, rules and bots (no DOM): `physics.js`, `rules.js` and `bot.js` (runs in a worker). `npm run check:corner-pocket`
    tests them and lets the bot levels play each other (pass a number to set the games per match, `0` to skip the matches).
  - The balls are drawn with WebGL in `balls.js`; the table, cue and faces are painted in `art.js`.
  - `/corner-pocket/index.html?debug` adds `window.__pool`, whose `run(seconds)` plays the game on in a background tab.

## Adding a game

1. Build it as a standalone page under `public/<slug>/`, or as a React app under `src/games/<slug>/` with a play page at
   `src/app/game/<slug>/play/page.tsx`.
2. Add an entry to `src/games/registry.ts` and its card art to `src/components/home/previews.ts`.
3. Add its page copy to `src/games/pages.ts`, `seo.ts` and `guides.ts`. The guide page, play page, share image and
   sitemap entry come from these.
