import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 43;

export const game: GameEntry = {
  slug: "parcel",
  title: "Parcel",
  tagline: "Split the grid. One clue per patch.",
  description:
    "A logic puzzle: split the grid into rectangles so each holds exactly one clue, matching the clue's shape and size. 20 levels from 5×5 to 9×10.",
  tags: ["Puzzle", "Logic", "Brain"],
  status: "live",
  accent: "from-amber-300 via-orange-500 to-rose-500",
  levels: 20,
  react: true,
};

export const page: GamePage = {
  heading: "Parcel: rectangle split puzzle",
  title: "Parcel: Rectangle Split Puzzle",
  description: "Split the grid into rectangles so each one holds exactly one clue. Clues show the shape (square, tall, wide or any) and sometimes the size. A free logic puzzle with 20 levels from 5×5 to 9×10, hints and a timer. Play instantly in your browser.",
  short: "Split the grid into rectangles, one clue in each. 20 levels, free in your browser.",
  summary: "A logic puzzle: split the grid into rectangles so each holds exactly one clue matching its shape and size.",
  genre: [
    "Puzzle",
    "Logic"
  ],
  keywords: [
    "parcel puzzle",
    "rectangle puzzle",
    "divide the grid puzzle",
    "area puzzle",
    "logic puzzle",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Each clue sits inside one patch. Press a square and drag to draw a rectangle around a clue.",
    "A clue's outline shows the patch shape: a square, a tall rectangle, a wide rectangle, or a dashed outline for any shape.",
    "If the clue shows a number, the patch must cover exactly that many squares.",
    "Every patch holds exactly one clue, and the patches must fill the whole grid without overlapping.",
    "Tap a patch to remove it. Drawing over patches replaces them. Use Hint if you get stuck.",
    "Solve quickly for up to three stars. Using a hint gives one star for that run."
  ],
  faq: [
    {
      q: "Is Parcel free?",
      a: "Yes. Parcel is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels does Parcel have?",
      a: "There are 20 levels in four groups: Easy, Medium, Hard and Expert, from 5×5 up to 9×10 grids. Each level unlocks the next."
    },
    {
      q: "Does every Parcel level have one answer?",
      a: "Yes. Every level has exactly one solution, checked by a solver."
    },
    {
      q: "Does Parcel save my progress?",
      a: "Yes. Your stars, best times and unlocked levels are saved in your browser on this device."
    },
    {
      q: "Can I play Parcel on my phone?",
      a: "Yes. It works on phones, tablets and computers with touch or mouse."
    }
  ],
  share: {
    alt: "Parcel: rectangle split puzzle game",
    title: "Parcel",
    subtitle: "Split the grid into rectangles. One clue in each. 20 levels.",
    badge: "Free puzzle game"
  }
};

export const seo: GameSeo = {
  kind: "rectangle logic puzzle",
  intro: [
    "Parcel is a grid-dividing logic puzzle. Split the whole board into rectangles so that each rectangle holds exactly one clue. A clue's outline tells you the patch shape (square, tall, wide or any) and a number, when shown, gives its exact size in squares.",
    "The fun is in deduction. Clues near the edges or close together leave only a few possible rectangles, and each patch you place removes options for its neighbours. Every level has exactly one solution, so careful logic always finds it without guessing.",
  ],
  features: [
    "20 levels on grids from 5×5 up to 9×10",
    "Shape clues and size clues that combine in tricky ways",
    "Every puzzle has exactly one answer",
    "Hints, a timer and up to three stars per level",
    "Drag to draw rectangles on touch screens or with a mouse",
  ],
  tips: [
    "Start with clues that have a size and are boxed in by the edge or other clues. They often have only one fit.",
    "A square clue with a number like 9 must be exactly 3×3. Use that to place big patches early.",
    "Look for squares that only one clue can reach. Those squares belong to that clue's patch.",
    "Tall and wide clues can't be squares, which rules out more options than you might expect.",
  ],
  faq: [
    { q: "What kind of puzzle is Parcel?", a: "Parcel is a rectangle-division logic puzzle, related to puzzles known as Shikaku, with extra shape clues for square, tall and wide patches." },
    { q: "Do I need to guess in Parcel?", a: "No. Every level has one solution that you can reach by logic alone." },
  ],
};

export const guide: GameGuide = {
  heading: "How to solve rectangle puzzles without guessing",
  paragraphs: [
    "For each clue, picture every rectangle it could be. A size clue of 6 can be 2×3, 3×2, 1×6 or 6×1, and most of those run off the grid or swallow a second clue. When only one survives, draw it.",
    "Then switch the question around and look at an awkward empty square. Ask which clues could possibly reach it. If only one can, you have learned something about that patch even before you know its full shape.",
  ],
};
