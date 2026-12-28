/**
 * The games the Studio (/developer#studio) can record, and the moments worth filming in each. The page reads this, and so
 * does the recorder: demo/studio/games/<slug>.mjs has the autopilot that plays each moment.
 */

export interface Moment {
  id: string;
  label: string;
  /** What happens, in one sentence. */
  what: string;
  /** The words over the first two seconds. */
  hook: string;
  /** The bot nearly loses on purpose. */
  close?: boolean;
}

export interface StudioGame {
  slug: string;
  /** Under the game's name in the name tag. */
  sub: string;
  /** Where the name tag covers the least of this game. */
  tag: Place;
  /** Played by tapping, so a finger dot shows the moves. */
  finger?: boolean;
  moments: Moment[];
  /** For the post, after the hook. */
  caption: string;
  tags: string[];
}

export type Place = "top" | "middle" | "low";

export const STUDIO_GAMES: StudioGame[] = [
  {
    slug: "hill-hopper",
    sub: "Flip it. Land it.",
    tag: "low",
    moments: [
      { id: "flips", label: "Backflips on the Moon", what: "Long, floating jumps with a backflip in each one.", hook: "How many flips is too many?" },
      { id: "fumes", label: "Saved by the last drop", what: "The tank runs dry just before the fuel can.", hook: "0% fuel. Keep going.", close: true },
      { id: "crash", label: "One flip too many", what: "A clean flip, then one that ends on the driver's head.", hook: "Wait for the landing…", close: true },
    ],
    caption: "Gas, brake, and way too much air time.",
    tags: ["hillclimb", "racinggames", "physicsgame"],
  },
  {
    slug: "rink-rush",
    sub: "Air hockey, 1 on 1",
    tag: "middle",
    moments: [
      { id: "decider", label: "Next goal wins", what: "6–6 against a tough bot. One goal ends it.", hook: "6–6. Next goal wins.", close: true },
      { id: "fire", label: "On fire", what: "Goal after goal until the puck burns.", hook: "This puck is on FIRE" },
    ],
    caption: "Fast hands only.",
    tags: ["airhockey", "sportsgames", "1v1"],
  },
  {
    slug: "coil-clash",
    sub: "Eat. Grow. Coil.",
    tag: "low",
    moments: [
      { id: "hunt", label: "Take down rivals", what: "A big snake cuts others off and eats what is left.", hook: "Cut them off. Eat the rest." },
      { id: "squeeze", label: "Through the gap", what: "A small snake threads between much bigger ones.", hook: "Don't touch ANYTHING", close: true },
    ],
    caption: "One wrong turn and you are lunch.",
    tags: ["snakegame", "iogames", "arcadegames"],
  },
  {
    slug: "hedgerow-run",
    sub: "Endless runner",
    tag: "low",
    moments: [
      { id: "late", label: "Last-second dodges", what: "The runner turns away only when it is almost too late.", hook: "WAY too close", close: true },
      { id: "night", label: "Into Firefly Hollow", what: "Running from golden fields into the lantern-lit night.", hook: "Wait for the sunset…" },
    ],
    caption: "Hay bales, geese and one very fast fox.",
    tags: ["endlessrunner", "runnergame", "arcadegames"],
  },
  {
    slug: "tiltwood",
    sub: "3D tilt maze",
    tag: "low",
    moments: [
      { id: "holes", label: "Past every hole", what: "The marble rolls along the edges of the holes.", hook: "One wobble and it's over", close: true },
      { id: "finish", label: "The final stretch", what: "The last bends, then the drop into the cup.", hook: "So close to the cup…" },
    ],
    caption: "The wooden labyrinth from your childhood, in 3D.",
    tags: ["marblerun", "labyrinth", "satisfying"],
  },
  {
    slug: "carrom",
    sub: "Flick for a triple",
    tag: "low",
    moments: [
      { id: "decider", label: "Down to the last coins", what: "Both sides have two coins left. First to clear wins.", hook: "Two coins left. Each.", close: true },
      { id: "break", label: "The break", what: "A full board, a hard break and the first coins in.", hook: "Rate this break" },
    ],
    caption: "The board game of every summer holiday.",
    tags: ["carrom", "carromboard", "boardgames"],
  },
  {
    slug: "corner-pocket",
    sub: "8-ball pool",
    tag: "low",
    moments: [
      { id: "decider", label: "Black ball decider", what: "One ball each, then the 8. Slow motion on the last pot.", hook: "One ball. Then the 8.", close: true },
      { id: "clear", label: "Clearing the table", what: "Pot after pot without missing.", hook: "Can they clear the table?" },
    ],
    caption: "Chalk up.",
    tags: ["8ballpool", "billiards", "trickshot"],
  },
  {
    slug: "last-card",
    sub: "+2 · +4 · You win",
    tag: "middle",
    finger: true,
    moments: [
      { id: "race", label: "They have one card left", what: "Two rivals are one card from winning when you strike.", hook: "They have ONE card left…", close: true },
      { id: "combo", label: "+2, +4, wild, win", what: "Three cards, three hits, game over.", hook: "+2. +4. Bye." },
    ],
    caption: "Friendships have ended over less.",
    tags: ["cardgames", "familygames", "gamenight"],
  },
  {
    slug: "business-tycoon",
    sub: "Buy. Build. Bankrupt.",
    tag: "low",
    moments: [
      { id: "broke", label: "One roll from broke", what: "A player lands on the wrong square and goes bankrupt.", hook: "One roll from bankrupt", close: true },
      { id: "rent", label: "The big rent", what: "Someone stops on a built-up city and pays for it.", hook: "Don't land on THAT" },
    ],
    caption: "Property, rent and revenge.",
    tags: ["boardgames", "tycoon", "familygames"],
  },
  {
    slug: "pipe-bloom",
    sub: "Turn pipes, grow flowers",
    tag: "low",
    finger: true,
    moments: [
      { id: "leak", label: "The last leak", what: "One wrong turn floods the garden. Then the fix, and it blooms.", hook: "One pipe is wrong. See it?", close: true },
      { id: "double", label: "Two gardens in bloom", what: "Two puzzles solved without a pause.", hook: "Oddly satisfying" },
    ],
    caption: "Turn the pipes, water the flowers.",
    tags: ["puzzlegames", "satisfying", "brainteaser"],
  },
  {
    slug: "stardrop",
    sub: "Drop. Merge. Grow.",
    tag: "low",
    finger: true,
    moments: [
      { id: "rescue", label: "Saved at the line", what: "The jar is full to the line. One drop sets off a chain that clears it.", hook: "One more and it's over…", close: true },
      { id: "chain", label: "Merge after merge", what: "A half-full jar and a run of quick merges.", hook: "Wait for the big one…" },
    ],
    caption: "Peas become pumpkins. Don't ask how.",
    tags: ["mergegame", "satisfying", "suikagame"],
  },
];

/** The next games to get an autopilot (docs/short-video-guide.md says these suit clips best). */
export const STUDIO_NEXT = ["still-bug", "double-take", "picto-sums", "sizzle-sort", "fair-slice"];

export const studioGame = (slug: string) => STUDIO_GAMES.find((g) => g.slug === slug);

/** The text to paste under the post. */
export function postText(game: StudioGame, title: string, hook: string) {
  const first = hook.trim();
  const tags = ["browsergames", "freegames", ...game.tags, "oololive"].map((t) => `#${t}`).join(" ");
  return `${first ? `${first}\n\n` : ""}${title}: ${game.caption}\nPlay free at oolo.live, no download.\n\n${tags}`;
}
