import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 38;

export const game: GameEntry = {
  slug: "neon-link",
  title: "Neon Link",
  tagline: "Link every pair. Fill every cell.",
  description:
    "A connect-the-dots line puzzle: join each pair of matching dots with a glowing line, never cross, and fill the whole board. 30 levels up to 12×12 with walls, bridges and colour gates.",
  tags: ["Puzzle", "Logic", "Brain"],
  status: "live",
  accent: "from-fuchsia-500 via-violet-600 to-cyan-400",
  levels: 30,
};

export const page: GamePage = {
  heading: "Neon Link: connect the dots line puzzle",
  title: "Neon Link: Connect the Dots Line Puzzle",
  description: "Draw a glowing line between each pair of matching dots. Lines can't cross, and every cell on the board must be filled. Boards grow from 5×5 to 12×12, with blocked cells, walls between cells, bridges where two lines cross and colour gates only one line may pass. 30 levels, free in your browser.",
  short: "Connect every pair of dots, never cross, fill every cell. 30 levels with walls, bridges and colour gates.",
  summary: "Connect every pair of dots, never cross, fill every cell. 30 levels with walls, bridges and colour gates.",
  genre: [
    "Puzzle",
    "Logic"
  ],
  keywords: [
    "connect the dots",
    "dot connect puzzle",
    "line puzzle",
    "numberlink",
    "pipe puzzle",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Drag from a dot to the other dot of the same colour to draw a line.",
    "Lines can't cross or share a cell. Drawing over another line cuts it back.",
    "Finish when every pair is linked and every cell is filled.",
    "Dark holes can't be used, and glowing walls block a line from passing between two cells.",
    "On a bridge, one line goes over and one goes under, and both must be used. A colour gate only lets its own colour through.",
    "Tap a line to remove it. Draw each line once, with no hints, for three stars."
  ],
  faq: [
    {
      q: "Is Neon Link free?",
      a: "Yes. Neon Link is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels does Neon Link have?",
      a: "30 levels, from a 5×5 board with three pairs to 12×12 boards with 14 pairs, walls, bridges and colour gates."
    },
    {
      q: "Is every level solvable?",
      a: "Yes. Every level is built from a finished board, and the hint button shows one line of that solution."
    },
    {
      q: "Does Neon Link save my progress?",
      a: "Yes. Your stars, best moves and unlocked levels are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Neon Link: connect the dots line puzzle",
    title: "Neon Link",
    subtitle: "Link every pair. Never cross. Fill the board. 30 levels.",
    badge: "Free puzzle game"
  }
};

export const seo: GameSeo = {
  kind: "connect-the-dots line puzzle",
  intro: [
    "Neon Link is a glowing connect-the-dots puzzle. Draw a line between each pair of matching coloured dots, without letting lines cross, until every pair is linked and every cell on the board is filled.",
    "Boards grow from a gentle 5×5 to a dense 12×12. Later levels add dark holes you can't use, walls between cells, bridges where one line passes over another, and colour gates that let only one colour through.",
  ],
  features: [
    "30 levels on boards from 5×5 up to 12×12",
    "Walls, holes, bridges and colour gates in later levels",
    "Every level checked to be solvable",
    "Bright neon look with smooth drawing on touch screens",
    "Up to three stars for drawing each line once with no hints",
  ],
  tips: [
    "Connect pairs that sit next to each other or along an edge first. They rarely have more than one good route.",
    "Run lines along the border. Hugging the edge leaves more room in the middle.",
    "Every cell must be filled, so if a line leaves an empty pocket no other line can reach, reroute it.",
    "On bridges, remember both directions must be used. Plan which colour goes over and which goes under.",
  ],
  faq: [
    { q: "What kind of puzzle is Neon Link?", a: "Neon Link is a connect-the-dots line puzzle, related to the classic Numberlink puzzle, where matching pairs are joined by lines that fill the whole board." },
    { q: "Do I have to fill every cell?", a: "Yes. A level is solved only when every pair is connected and no empty cell is left." },
  ],
};

export const guide: GameGuide = {
  heading: "How to solve connect-the-dots puzzles",
  paragraphs: [
    "The rule people forget is that every cell must be filled. A board with all pairs linked but two cells empty is not solved, so lines often need to take the scenic route on purpose.",
    "Start with what is forced. A dot in a corner has few ways out, and a pair on the edge usually belongs on the edge. After each line, check that no other pair has been cut off and no dead-end cell is left over.",
  ],
};
