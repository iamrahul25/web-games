/** Every game, for the developer page. */
export interface DevGame {
  slug: string;
  title: string;
  /** localStorage key of the saved progress. */
  key: string;
}

export const GAMES: DevGame[] = [
  { slug: "dig-drop", title: "Dig & Drop", key: "oolo.dig-drop.progress.v1" },
  { slug: "trail", title: "Trail", key: "oolo.trail.progress.v1" },
  { slug: "twofold", title: "Twofold", key: "oolo.twofold.progress.v1" },
  { slug: "wordwind", title: "Wordwind", key: "oolo.wordwind.progress.v1" },
  { slug: "parcel", title: "Parcel", key: "oolo.parcel.progress.v1" },
  { slug: "stardrop", title: "Veggie Drop", key: "oolo.stardrop.scores.v1" },
  { slug: "lumen-board", title: "Lumen Board", key: "lumen-board-v1" },
  { slug: "tumble-brick", title: "Tumble Brick", key: "tumble-brick-v1" },
  { slug: "glaze", title: "Glaze", key: "glaze-v1" },
  { slug: "sprout-splash", title: "Sprout Splash", key: "sprout-splash-v1" },
  { slug: "neon-link", title: "Neon Link", key: "neon-link-v1" },
  { slug: "loop-line", title: "Loop Line", key: "loop-line-v1" },
  { slug: "still-bug", title: "Still Bug", key: "still-bug-v1" },
  { slug: "fair-slice", title: "Fair Slice", key: "fair-slice-v1" },
  { slug: "critter-crate", title: "Critter Crate", key: "critter-crate-v1" },
  { slug: "snip-island", title: "Snip Island", key: "snip-island-v1" },
  { slug: "picto-sums", title: "Picto Sums", key: "picto-sums-v1" },
  { slug: "brick-breach", title: "Brick Breach", key: "brick-breach-v1" },
  { slug: "double-take", title: "Double Take", key: "double-take-v1" },
  { slug: "cable-fix", title: "Cable Fix", key: "cable-fix-v1" },
  { slug: "sizzle-sort", title: "Sizzle Sort", key: "sizzle-sort-v1" },
  { slug: "buzz-off", title: "Buzz Off", key: "buzz-off-v1" },
  { slug: "water-sort", title: "Water Sort", key: "water-sort-v1" },
  { slug: "tile-tales", title: "Tile Tales", key: "tile-tales-v1" },
  { slug: "mowbot", title: "Mowbot", key: "mowbot-v1" },
  { slug: "loot-lasso", title: "Loot Lasso", key: "loot-lasso-v1" },
  { slug: "pipe-bloom", title: "Pipe Bloom", key: "pipe-bloom-v1" },
  { slug: "snapfit", title: "Snapfit", key: "snapfit-v1" },
  { slug: "tiltwood", title: "Tiltwood", key: "tiltwood-v1" },
  { slug: "sticker-slide", title: "Sticker Slide", key: "sticker-slide-v1" },
  { slug: "rink-rush", title: "Rink Rush", key: "rink-rush-v1" },
  { slug: "crowd-surge", title: "Crowd Surge", key: "crowd-surge-v1" },
  { slug: "fickle-floor", title: "Fickle Floor", key: "fickle-floor-v1" },
  { slug: "helix-drop", title: "Helix Drop", key: "helix-drop-v1" },
  { slug: "stack-tower", title: "Stack Tower", key: "stack-tower-v1" },
  { slug: "knife-toss", title: "Knife Toss", key: "knife-toss-v1" },
  { slug: "snake-fill", title: "Snake Fill", key: "snake-fill-v1" },
  { slug: "coil-clash", title: "Coil Clash", key: "coil-clash-v1" },
  { slug: "mind-meter", title: "Mind Meter", key: "mind-meter-v1" },
  { slug: "broadside", title: "Broadside", key: "broadside-v1" },
  { slug: "2048", title: "2048", key: "2048-v1" },
  { slug: "sunpane", title: "Sunpane", key: "sunpane-v1" },
  { slug: "jigsaw", title: "Jigsaw Puzzle", key: "jigsaw-v1" },
  { slug: "last-card", title: "Last Card", key: "last-card-v1" },
];
