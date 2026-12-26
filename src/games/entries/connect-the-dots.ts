import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 89;

export const game: GameEntry = {
  slug: "connect-the-dots",
  title: "Connect the Dots",
  tagline: "Link the colors. Fill every cell.",
  description: "Drag from dot to dot to link matching colors, never cross a line, and cover the whole grid. 1,300 levels in 26 packs, from tiny 3 by 3 boards to 12 by 14 ones, with walls, bridges, warps, teleporters, tunnels, rotators, keys and doors along the way.",
  tags: [
    "Puzzle",
    "Logic",
    "Relaxing"
  ],
  status: "live",
  accent: "from-amber-200 via-orange-300 to-emerald-400",
  levels: 1300
};

export const page: GamePage = {
  heading: "Connect the Dots: link the colors, fill the grid",
  title: "Connect the Dots: Free Line Puzzle with 1,300 Levels",
  description: "Play Connect the Dots free in your browser. Link matching dots without crossing lines and fill every cell. 1,300 levels in 26 packs with seven obstacles, five themes and a colorblind mode. Works on phones, tablets and computers. No download.",
  short: "Link matching dots without crossing and fill every cell. 1,300 levels.",
  summary: "A line puzzle: join each pair of matching dots with a path, without crossing another path, until the whole grid is covered.",
  genre: [
    "Puzzle",
    "Logic"
  ],
  keywords: [
    "connect the dots",
    "connect the dots game",
    "dot linking puzzle",
    "line puzzle online",
    "connect colors game",
    "fill the grid puzzle",
    "numberlink online",
    "free logic puzzle",
    "Oolo Games"
  ],
  howTo: [
    "Press on a dot and drag to the other dot of the same color to draw a line.",
    "Lines can't cross. Drawing over another line cuts it back, and pulling away again restores it.",
    "Link every pair and cover every cell of the grid to solve the level.",
    "Each time you switch to another line counts as one move. Fewer moves earn more stars.",
    "Tap a tunnel or a rotator to turn it. The question mark explains every obstacle in the level.",
    "Undo takes back your last drag. On a keyboard: Z undo, R restart, H hint, Esc back to the pack."
  ],
  faq: [
    {
      q: "Is Connect the Dots free?",
      a: "Yes. All 1,300 levels are free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels are there?",
      a: "1,300 levels in 26 packs of 50. Eight packs have at most one kind of obstacle and eighteen mix several."
    },
    {
      q: "How do I get three stars?",
      a: "Draw every line in one go, without coming back to one you left. A level with six pairs needs six moves for three stars, and a hint limits the level to two."
    },
    {
      q: "Do I have to finish the packs in order?",
      a: "No. The first level of every pack is open from the start, and solving a level opens the next one in that pack."
    },
    {
      q: "Is my progress saved?",
      a: "Yes. Stars and half-finished boards are kept in your browser, and stars also in your account when you sign in."
    }
  ],
  share: {
    alt: "Connect the Dots, a sunny board with colored lines joining matching dots",
    title: "Connect the Dots",
    subtitle: "Link the colors. Fill every cell.",
    badge: "Free, 1,300 levels"
  }
};

export const seo: GameSeo = {
  kind: "line-drawing logic puzzle",
  intro: [
    "Connect the Dots is a line puzzle on a grid. Every board holds pairs of colored dots. You drag a line from each dot to its partner, no two lines may cross, and at the end no cell may be left empty. That last rule is what makes it a puzzle: joining the pairs is often easy, covering the whole board at the same time is not.",
    "The first pack is only dots, from 3 by 3 up to 8 by 8. After that seven obstacles each get a pack of their own, and eighteen more packs mix them, up to one with all seven on boards as large as 12 by 14. Every pack is open from its first level, so you can start with the obstacle you like."
  ],
  features: [
    "1,300 levels in 26 packs of 50, every one checked by solving it",
    "Seven obstacles: walls, bridges, warps, teleporters, tunnels, rotators, and keys with doors",
    "Grids from 3 by 3 to 12 by 14",
    "Three stars per level for few moves",
    "Hints that draw one correct line, and one more hint for every fifth level you solve",
    "Five color themes, including a dark one, and symbols on the dots for colorblind players",
    "A half-finished board is still there when you come back"
  ],
  tips: [
    "Start with dots in corners and along the edges. Their lines usually have only one sensible way to go.",
    "Two dots next to each other are rarely joined directly on a big board. Look for the empty corner their line has to cover.",
    "A cell with only two free neighbors is always passed straight through by one line. Find those first.",
    "On a bridge both lanes have to be used, so there is always one line going across and one going over.",
    "Plan before you touch the board. Coming back to a line you left costs a move, and with it a star.",
    "With a key and a door, finish the line through the key first. The door stays shut until that line is complete."
  ],
  faq: [
    {
      q: "Do walls have to be filled?",
      a: "No. Walls are the only cells that stay empty. Everything else, bridges and doors included, has to be covered."
    },
    {
      q: "Can I play it with colorblindness?",
      a: "Yes. Colorblind mode is on from the start: it uses an accessible palette and puts a symbol on every dot. You can turn it off in the settings."
    }
  ]
};

export const guide: GameGuide = {
  heading: "How to read a full-grid line puzzle",
  paragraphs: [
    "The useful question is not how to join two dots but how every cell gets covered. Corners are the best place to ask it. A corner cell has two neighbors, so a line that is not ending there must come in from one and leave by the other. Mark those bends in your head and the edges of the board begin to draw themselves.",
    "Next, look for lines that would close off a pocket. If a line leaves two empty cells behind it with no dot next to them, nothing can fill that pocket any more and the line has to go another way. On large boards this one test rules out most wrong ideas. Leave the longest line for last: it tends to snake through whatever the others did not need."
  ]
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "flow free, numberlink, link dots, join the dots, color lines, pipes, draw lines, arukone, flow puzzle, dot to dot";
