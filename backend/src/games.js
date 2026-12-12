// Every game the site has. Events for any other slug are dropped. test/games.test.js checks this list against
// the site's registry (src/games/registry.ts), so a new game cannot be forgotten here.
export const GAME_SLUGS = new Set([
  "snapfit", "dig-drop", "ringlet", "pipe-bloom", "loot-lasso", "mowbot", "tile-tales", "water-sort", "buzz-off",
  "trail", "twofold", "wordwind", "parcel", "lumen-board", "tumble-brick", "glaze", "sprout-splash", "neon-link",
  "loop-line", "still-bug", "fair-slice", "critter-crate", "snip-island", "picto-sums", "brick-breach",
  "double-take", "cable-fix", "sizzle-sort", "stardrop",
]);

/** Games without levels: one endless run per attempt, recorded as level 0 with a score. */
export const ENDLESS = new Set(["stardrop"]);
