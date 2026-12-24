import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 40;

export const game: GameEntry = {
  slug: "glaze",
  title: "Glaze",
  tagline: "Turn the tiles. Close every loop.",
  description:
    "A relaxing loop puzzle: rotate tiles of curved lines until every end meets another and the pattern closes, then watch it fire into gold. 25 levels with pinned, double-turn and twin tiles.",
  tags: ["Puzzle", "Relaxing", "Brain"],
  status: "live",
  accent: "from-sky-200 via-blue-400 to-blue-800",
  levels: 25,
  zeroBased: true,
};

export const page: GamePage = {
  heading: "Glaze: close every loop puzzle",
  title: "Glaze: Close Every Loop Puzzle",
  description: "Tap tiles to rotate curved cobalt lines until every end meets another and the pattern forms closed loops, like painting a blue-and-white porcelain plate. Finished plates fire into gold. A free, relaxing loop puzzle with 25 levels, plus pinned, double-turn and twin tiles. Play instantly in your browser.",
  short: "Rotate the tiles until every line joins into closed loops. 25 levels, free in your browser.",
  summary: "Rotate the tiles until every line joins into closed loops. 25 levels, free in your browser.",
  genre: [
    "Puzzle",
    "Relaxing"
  ],
  keywords: [
    "loop puzzle",
    "infinity loop style game",
    "rotate tiles puzzle",
    "connect the lines puzzle",
    "relaxing puzzle",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Tap a tile to turn it a quarter turn clockwise. Right-click turns it the other way.",
    "Every line end must meet a line end on the next tile. Lines that still have a loose end look lighter.",
    "When nothing is left loose, every loop is closed and the plate turns gold.",
    "Pinned tiles can't turn. Tiles marked 2 spin half a circle per tap. Twin tiles share a colour and turn together.",
    "Match the par move count without hints for three stars."
  ],
  faq: [
    {
      q: "Is Glaze free?",
      a: "Yes. Glaze is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels does Glaze have?",
      a: "There are 25 levels, from a 3×4 grid to 8×12, with pinned, double-turn and twin tiles in later levels."
    },
    {
      q: "Is every level solvable?",
      a: "Yes. Every level is built from a finished pattern of closed loops and then scrambled."
    },
    {
      q: "Does Glaze save my progress?",
      a: "Yes. Your stars and unlocked levels are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Glaze: close every loop puzzle",
    title: "Glaze",
    subtitle: "Turn the tiles. Close every loop. 25 levels.",
    badge: "Free puzzle game"
  }
};

export const seo: GameSeo = {
  kind: "relaxing loop puzzle",
  intro: [
    "Glaze is a slow, calming puzzle with the look of painted blue-and-white porcelain. Every tile carries a piece of curved cobalt line. Rotate the tiles until each line end meets another and the whole pattern forms closed loops, and the plate fires into gold.",
    "Lines with a loose end are drawn lighter, so you can see at a glance what is still unfinished. Later plates add pinned tiles that can't turn, tiles that spin half a circle per tap, and twin tiles that turn together.",
  ],
  features: [
    "25 plates on grids from 3×4 up to 8×12",
    "Pinned, double-turn and twin tiles in later levels",
    "Loose ends drawn lighter so progress is easy to read",
    "Every level built from a finished pattern, so every level is solvable",
    "Par move counts and up to three stars per level",
  ],
  tips: [
    "Start at the edges. A line can never point off the plate, which fixes many edge tiles straight away.",
    "Watch the lighter lines. They show exactly which ends are still loose, so you know where to look next.",
    "Solve pinned tiles' neighbours first, since a pinned tile tells you exactly where its lines must go.",
    "For twin tiles, find a turn that suits both tiles before you tap.",
  ],
  faq: [
    { q: "What kind of game is Glaze?", a: "Glaze is a rotate-the-tiles loop puzzle: you turn tiles of curved lines until every line joins into a closed loop." },
    { q: "Is Glaze timed?", a: "No. There is no clock. Stars come from matching the par move count without hints." },
  ],
};

export const guide: GameGuide = {
  heading: "A puzzle for slowing down",
  paragraphs: [
    "Glaze has no timer pushing you. You turn a tile, a curve joins another, and little by little a scrambled plate becomes a pattern. When the last loose end closes, the plate fires into gold.",
    "If you like to be methodical, clear the border first and move inwards. If you prefer to drift, follow one lighter line until it closes into a loop and pick another. Both work, and hints are there if a corner will not come right.",
  ],
};
