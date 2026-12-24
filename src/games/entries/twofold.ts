import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 45;

export const game: GameEntry = {
  slug: "twofold",
  title: "Twofold",
  tagline: "Merge the pairs. Fold it to one.",
  description:
    "A number puzzle: drag a tile onto a matching neighbour to merge them into one tile of double value, until the whole board folds into a single tile. 20 levels from 3×3 to 6×5.",
  tags: ["Puzzle", "Numbers", "Brain"],
  status: "live",
  accent: "from-fuchsia-400 via-violet-500 to-indigo-600",
  levels: 20,
  react: true,
};

export const page: GamePage = {
  heading: "Twofold: merge numbers puzzle",
  title: "Twofold: Merge Numbers Puzzle",
  description: "Drag a tile onto a matching neighbour to merge them into one tile of double value. Plan your merges so the whole board folds into a single tile. A free number puzzle with 20 levels from 3×3 to 6×5, hints and a timer. Play instantly in your browser.",
  short: "Merge matching neighbours until one tile remains. 20 levels, free in your browser.",
  summary: "A number puzzle: merge matching neighbouring tiles, doubling their value, until one tile remains.",
  genre: [
    "Puzzle",
    "Logic"
  ],
  keywords: [
    "twofold puzzle",
    "merge numbers puzzle",
    "number merge game",
    "doubling puzzle",
    "logic puzzle",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Drag a tile onto a neighbour above, below, left or right that shows the same number. You can also tap one tile, then tap its match.",
    "The two tiles merge into one tile of double value on the square you dropped onto. The square you dragged from stays empty.",
    "Tiles never slide into empty squares, so plan the order of your merges carefully.",
    "Win by folding the whole board into a single tile.",
    "Stuck? Undo, restart, or use Hint to see a winning next merge.",
    "Solve quickly for up to three stars. Using a hint gives one star for that run."
  ],
  faq: [
    {
      q: "Is Twofold free?",
      a: "Yes. Twofold is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels does Twofold have?",
      a: "There are 20 levels in four groups: Easy, Medium, Hard and Expert, from 3×3 boards up to 6×5 boards with holes. Each level unlocks the next."
    },
    {
      q: "Can every Twofold level be solved?",
      a: "Yes. Every board is built backwards from a single tile, so there is always at least one way to fold it into one tile."
    },
    {
      q: "Does Twofold save my progress?",
      a: "Yes. Your stars, best times and unlocked levels are saved in your browser on this device."
    },
    {
      q: "Can I play Twofold on my phone?",
      a: "Yes. It works on phones, tablets and computers with touch or mouse."
    }
  ],
  share: {
    alt: "Twofold: merge numbers puzzle game",
    title: "Twofold",
    subtitle: "Merge matching neighbours. Every merge doubles. 20 levels.",
    badge: "Free puzzle game"
  }
};

export const seo: GameSeo = {
  kind: "number merge puzzle",
  intro: [
    "Twofold is a calm number puzzle about folding a board down to one tile. Drag a tile onto a neighbour that shows the same number and they merge into a single tile worth double. The square you dragged from is left empty, and tiles never slide to fill the gaps.",
    "Because nothing moves on its own, the order of your merges matters. Merge the wrong pair first and a lonely tile can end up stranded with no matching neighbour. Each level is a small planning problem that rewards thinking two or three moves ahead.",
  ],
  features: [
    "20 levels on boards from 3×3 to 6×5",
    "Every level can be solved, and Hint shows a winning next merge",
    "Undo and restart at any time",
    "Timer and up to three stars per level",
    "Drag or tap controls on phone, tablet and computer",
  ],
  tips: [
    "Look for tiles with only one possible partner and merge those first.",
    "Keep empty squares in mind: a gap can cut a tile off from the rest of the board.",
    "Work from the edges inward. Tiles in the middle have more neighbours, so they stay flexible for longer.",
    "Think about the final tile. Big tiles need to end up next to each other, so build them close together.",
  ],
  faq: [
    { q: "Is Twofold like 2048?", a: "Both games double numbers by merging matching tiles, but Twofold is a fixed puzzle with no random new tiles and no sliding. Each level has a set board that you must fold into one tile." },
    { q: "Is Twofold good for practising maths?", a: "It is a light way to practise doubling and powers of two, and mostly a planning puzzle." },
  ],
};

export const guide: GameGuide = {
  heading: "Planning your merges in Twofold",
  paragraphs: [
    "Every merge removes one tile and leaves a hole behind. The board only stays solvable while the tiles that remain can still reach each other, so think of each move as choosing where the next gap will be.",
    "It helps to work backwards. The last tile is made from two halves of its value, each made from two halves again. Find the groups on the board that can build those halves side by side, and merge each group towards the other.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "2048";
