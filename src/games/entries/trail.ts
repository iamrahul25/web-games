import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 46;

export const game: GameEntry = {
  slug: "trail",
  title: "Trail",
  tagline: "One line. Every square. In order.",
  description:
    "A logic puzzle: draw one line that fills every square of the grid and passes through the numbers in order, around the walls. 20 levels from 4×4 to 8×8.",
  tags: ["Puzzle", "Logic", "Brain"],
  status: "live",
  accent: "from-teal-300 via-sky-500 to-violet-600",
  levels: 20,
  react: true,
};

export const page: GamePage = {
  heading: "Trail: number path puzzle",
  title: "Trail: Number Path Puzzle",
  description: "Draw one line that fills every square of the grid and passes through the numbers in order. A free logic puzzle with 20 levels from 4×4 to 8×8, walls, hints and a timer. Play instantly in your browser.",
  short: "Draw one line through every square, hitting the numbers in order. 20 levels, free in your browser.",
  summary: "A logic puzzle: draw one line that fills every square of the grid and passes through the numbers in order.",
  genre: [
    "Puzzle",
    "Logic"
  ],
  keywords: [
    "trail puzzle",
    "number path puzzle",
    "one line puzzle",
    "connect the numbers",
    "logic puzzle",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Press on the number 1 and drag to draw your trail. You can only move up, down, left or right.",
    "Pass through the numbers in order: 1, then 2, then 3, and so on.",
    "Fill every square of the grid exactly once. The trail ends on the highest number.",
    "Thick lines are walls. Your trail cannot cross them.",
    "Drag back over your trail, or tap any square on it, to undo part of it. Use Hint if you get stuck.",
    "Solve quickly for up to three stars. Using a hint gives one star for that run."
  ],
  faq: [
    {
      q: "Is Trail free?",
      a: "Yes. Trail is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels does Trail have?",
      a: "There are 20 levels in four groups: Easy, Medium, Hard and Expert, from 4×4 up to 8×8 grids. Each level unlocks the next."
    },
    {
      q: "Does every Trail level have one answer?",
      a: "Yes. Every level has exactly one solution, checked by a solver."
    },
    {
      q: "Does Trail save my progress?",
      a: "Yes. Your stars, best times and unlocked levels are saved in your browser on this device."
    },
    {
      q: "Can I play Trail on my phone?",
      a: "Yes. It works on phones, tablets and computers. On a computer you can also use the arrow keys."
    }
  ],
  share: {
    alt: "Trail: number path puzzle game",
    title: "Trail",
    subtitle: "Draw one line through every square. Hit the numbers in order. 20 levels.",
    badge: "Free puzzle game"
  }
};

export const seo: GameSeo = {
  kind: "number path logic puzzle",
  intro: [
    "Trail is a one-line logic puzzle. Start on the 1 and draw a single path that visits every square of the grid exactly once, passing through 2, 3, 4 and onwards in order, and finishing on the highest number.",
    "It sounds simple, but the numbers and walls quickly force your hand. Corners, dead ends and narrow corridors each allow only a few ways in and out, and spotting those forced moves is the heart of the puzzle. Every level has exactly one solution.",
  ],
  features: [
    "20 levels in four groups: Easy, Medium, Hard and Expert",
    "Grids from 4×4 up to 8×8, with walls on harder boards",
    "Every puzzle checked by a solver to have exactly one answer",
    "Timer, hints and up to three stars per level",
    "Arrow-key controls on a computer, drag controls on touch screens",
  ],
  tips: [
    "Start with corners. A corner square has only two neighbours, so the path must go in one side and out the other.",
    "Count the squares between consecutive numbers. If 4 and 5 are far apart, the path between them has to wander.",
    "Walls create corridors. A square boxed in on three sides must be the end of a turn, so plan around it early.",
    "Don't leave single squares stranded. If a move cuts off a pocket the trail can't come back to, undo it.",
  ],
  faq: [
    { q: "What kind of puzzle is Trail?", a: "Trail is a number path puzzle, sometimes called a one-line or Hamiltonian path puzzle: you draw one line through every square while visiting the numbers in order." },
    { q: "Is Trail hard?", a: "The Easy levels take a minute or two. Expert levels on 8×8 grids with walls are a real logic test for puzzle fans." },
  ],
};

export const guide: GameGuide = {
  heading: "How to solve number path puzzles",
  paragraphs: [
    "Guessing from the number 1 works on a 4×4 board and fails on an 8×8. The better method is to fill in what cannot be any other way: corners, squares hemmed in by walls and corridors one square wide. Those short pieces then join up into the full route.",
    "Keep checking that the empty squares still form one connected area. If your line splits the board in two, one side can never be reached, so undo straight away. That single habit solves most levels that look impossible.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "maze";
