// Every game the site has, with its number of levels. Events and profiles for any other slug are dropped.
// test/games.test.js checks this list against the site's registry (src/games/registry.ts), so a new game cannot be
// forgotten here.
export const LEVELS = {
  snapfit: 30, "dig-drop": 50, "pipe-bloom": 50, "loot-lasso": 30, mowbot: 45, "tile-tales": 10,
  "water-sort": 40, "buzz-off": 30, trail: 20, twofold: 20, wordwind: 20, parcel: 20, "lumen-board": 20,
  "tumble-brick": 25, glaze: 25, "sprout-splash": 30, "neon-link": 30, "loop-line": 25, "still-bug": 30,
  "fair-slice": 45, "critter-crate": 45, "picto-sums": 100, "brick-breach": 30, "double-take": 40,
  "sizzle-sort": 60, stardrop: 0, tiltwood: 30, "sticker-slide": 50, "rink-rush": 25,
  "crowd-surge": 5, "fickle-floor": 60, "helix-drop": 100, "stack-tower": 100, "knife-toss": 100, "snake-fill": 0,
  "coil-clash": 0, "mind-meter": 0, broadside: 0, 2048: 0, sunpane: 0, jigsaw: 20, chess: 7,
  "last-card": 0, carrom: 5, "business-tycoon": 5, deedhaven: 5, "moon-market": 5, ludo: 3, "crater-duel": 5, "kettle-corps": 5, "hill-hopper": 0, "dots-and-boxes": 5, "hop-and-crown": 5, "oak-and-ivory": 5,
  ninefold: 60, hangman: 1000, wordgrove: 100, guesswork: 0, "marble-mosaic": 60, skyfin: 0, "hedgerow-run": 0, "corner-pocket": 5, "beasts-vs-aliens": 10, "snakes-and-ladders": 3, patchlands: 5, "bumper-cup": 12, farwheel: 0, "knuckle-riot": 3, dockfall: 0, solitaire: 0, gulpington: 12, dunefall: 0, "lumo-leap": 0, fuseline: 5, "full-send-racing": 10, "pen-fight": 50, "orbital-pinball": 0, "ronin-rush": 0,
};

export const GAME_SLUGS = new Set(Object.keys(LEVELS));

/** Games without levels: one endless run per attempt, recorded as level 0 with a score. */
export const ENDLESS = new Set(["stardrop", "snake-fill", "coil-clash", "mind-meter", "broadside", "2048", "sunpane", "last-card", "skyfin", "hill-hopper", "hedgerow-run", "farwheel", "dockfall", "solitaire", "dunefall", "lumo-leap", "orbital-pinball", "ronin-rush"]);

/**
 * The highest score each endless game takes from a browser. Scores come from the players' own browsers, so this only
 * stops the impossible: far above any real run, or the exact top where a game has one. test/games.test.js checks that
 * every endless game is listed.
 */
export const BEST_MAX = {
  "mind-meter": 1000, // the top of its scale
  2048: 3_932_156, // the highest the rules allow
  guesswork: 0, // keeps no score
  "last-card": 10_000, solitaire: 20_000, skyfin: 10_000, "lumo-leap": 20_000, "pen-fight": 10_000,
  "stack-tower": 20_000, "helix-drop": 100_000, "knife-toss": 1_000_000, "snake-fill": 500_000, broadside: 200_000,
  stardrop: 1_000_000, sunpane: 2_000_000, "hill-hopper": 1_000_000, "hedgerow-run": 1_000_000, "ronin-rush": 1_000_000,
  "coil-clash": 10_000_000, dockfall: 20_000_000, dunefall: 50_000_000,
  farwheel: 50_000_000, // one journey keeps adding up for as long as it is played
  "orbital-pinball": 500_000_000,
};
/**
 * Games whose own save also holds the best score of the day and of the week, so that their boards for those show runs
 * of that time, with the number every score is a multiple of. The save packs them so that the highest value is always
 * the newest period: day number * PERIOD_STEP + score / multiple (games-src/orbital-pinball/main.ts writes them).
 */
export const PERIOD_BEST = { "orbital-pinball": 50 };
export const PERIOD_STEP = 20_000_001;
/** For the level games that keep a record of an extra mode (shown on the profile, never ranked). */
export const BEST_MAX_OTHER = 1_000_000;
