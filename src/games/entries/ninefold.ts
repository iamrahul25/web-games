import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 11;

export const game: GameEntry = {
  slug: "ninefold",
  title: "Ninefold",
  tagline: "Sudoku, one calm world at a time.",
  description:
    "A colourful Sudoku with 60 puzzles in six worlds, from gentle Daybreak to masterful Aurora. Fill every row, column and 3x3 box with the numbers 1 to 9. Pencil in notes, take back moves, and ask for hints that explain the next step instead of just giving the answer. Every puzzle has exactly one solution.",
  tags: ["Puzzle", "Logic", "Brain"],
  status: "live",
  accent: "from-orange-300 via-rose-400 to-violet-600",
  levels: 60,
};

export const page: GamePage = {
  heading: "Ninefold: Sudoku in six worlds",
  title: "Ninefold: Free Online Sudoku with 60 Levels",
  description: "Play Sudoku free in your browser. Ninefold has 60 puzzles from beginner to master, with pencil notes, undo, a timer, stars and hints that explain the logic. No download, no sign-up.",
  short: "Sudoku with 60 puzzles from beginner to master, pencil notes and hints that explain the logic.",
  summary: "Sudoku with 60 puzzles from beginner to master, pencil notes and hints that explain the logic.",
  genre: [
    "Puzzle",
    "Number puzzle",
    "Logic"
  ],
  keywords: [
    "sudoku",
    "sudoku online",
    "free sudoku",
    "play sudoku",
    "easy sudoku",
    "hard sudoku",
    "sudoku with hints",
    "sudoku with notes",
    "sudoku for beginners",
    "ninefold",
    "Oolo Games"
  ],
  howTo: [
    "Fill the grid so that every row, every column and every 3x3 box has the numbers 1 to 9, once each.",
    "Tap a cell, then tap a number. Tap the same number again to clear it.",
    "Switch on Notes to pencil in the numbers a cell could be. Placing a number tidies the notes around it.",
    "A wrong number turns red and counts as a mistake. Erase it or try another.",
    "Hint fills in one cell and tells you why the number belongs there.",
    "No mistakes and no hints earn three stars, one or two earn two, and more earn one.",
    "Solve three levels in a world to open the next one."
  ],
  faq: [
    {
      q: "Is Ninefold free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Is Ninefold the same as Sudoku?",
      a: "Yes. It follows the classic Sudoku rules on a 9x9 grid. The six worlds set the difficulty: Beginner, Easy, Medium, Hard, Expert and Master."
    },
    {
      q: "Does every puzzle have one solution?",
      a: "Yes. All 60 puzzles have exactly one solution, so you never have to choose between two right answers."
    },
    {
      q: "How do the hints work?",
      a: "A hint looks for the next simple step, fills it in and explains it, for example that a 7 fits only one cell in a box. If the puzzle needs an advanced pattern at that point, it says so and fills in a cell for you."
    },
    {
      q: "Can I stop and carry on later?",
      a: "Yes. The puzzle, your notes and the time are saved in your browser, and Continue brings you back to it."
    }
  ],
  share: {
    alt: "Ninefold, a Sudoku game with 60 puzzles in six worlds",
    title: "Ninefold",
    subtitle: "Sudoku, one calm world at a time",
    badge: "60 levels"
  }
};

export const seo: GameSeo = {
  kind: "Sudoku puzzle game",
  intro: [
    "Ninefold is Sudoku with a journey around it. The rules are the classic ones: fill the 9x9 grid so that each row, column and 3x3 box has every number from 1 to 9. The 60 puzzles are spread over six worlds, each with its own colours, and each world asks for a little more than the last.",
    "Daybreak gives you about 40 numbers to start from, Aurora about 25. The first two worlds can be solved by looking for the only place or the only number that fits. From Lagoon on it helps to write notes, and the last two worlds call for advanced Sudoku techniques such as the X-wing.",
  ],
  features: [
    "60 puzzles in six worlds, from Beginner to Master, each with one solution",
    "Pencil notes that tidy themselves when you place a number",
    "Hints that explain the step in plain words",
    "Wrong numbers are marked at once, and you can undo your moves",
    "A timer, a best time and up to three stars per level",
    "Keyboard control, with Shift for notes",
    "Light and dark themes",
  ],
  tips: [
    "Start with the number that appears most often. The pad shows how many of each are left.",
    "Look for rows, columns and boxes with only one or two empty cells.",
    "Choose a placed number to light up every other one like it, then look for boxes that still need it.",
    "When two cells in a box have the same two notes and no others, those numbers are locked there. Remove them from the rest of the box.",
    "Don't guess. There is always a logical next step, and a wrong number costs a star.",
  ],
  faq: [
    { q: "What are the keyboard shortcuts?", a: "Use the arrow keys to move, 1 to 9 to place a number and Shift with a number for a note. N switches notes on or off, Z is undo, H is a hint and P is pause." },
    { q: "Do I have to play the levels in order?", a: "Within a world, yes. The next world opens as soon as you have solved three levels in the one before." },
  ],
};

export const guide: GameGuide = {
  heading: "How to get better at Sudoku, world by world",
  paragraphs: [
    "In Daybreak and Meadow, one habit takes you far. Take a number, say 4, and look at a box without one. The 4s in the rows and columns around it rule out most cells, and often a single cell is left. Go through all nine numbers like that, then start over, because every number you placed changes the picture. When a hint says that a number has only one place it can go, this is what it means.",
    "From Lagoon on, that runs dry and notes become useful. Two patterns open many grids. If a number fits only in one line of a box, you can remove it from the rest of that line. And if two cells of a row, column or box hold the same two notes, no other cell there can have either number. Ember and Aurora add patterns across the whole grid, such as the X-wing, where one number is limited to the same two columns in two rows.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "sudoku number numbers 9x9 grid logic digits soduku sudoko suduku math classic notes pencil";
