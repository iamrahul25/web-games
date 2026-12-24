import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 27;

export const game: GameEntry = {
  slug: "2048",
  title: "2048",
  tagline: "Slide. Merge. Reach the sun.",
  description:
    "The classic number merging puzzle. Slide every tile at once, join matching numbers and double your way from 2 to 2048 and beyond. Each new highest tile lifts the scene from the sea floor past islands and clouds to the sun at 2048, each merge sends a ripple across the board, and every number plays its own soft mallet note. Three undos per game, and your board is saved when you leave.",
  tags: ["Puzzle", "Numbers", "Relaxing"],
  status: "live",
  accent: "from-amber-300 via-rose-500 to-indigo-600",
  best: "best",
};

export const page: GamePage = {
  heading: "2048: slide the tiles and join the numbers",
  title: "2048: Play the Number Merging Puzzle Online",
  description: "Play 2048 free in your browser. Swipe or use the arrow keys to slide every tile on a 4 by 4 board. Two tiles with the same number join into one tile worth double, so 2 and 2 make 4, 4 and 4 make 8, all the way up to 2048. After each move a new tile appears, and the game ends when the board is full and nothing matches. Each merge ripples across the board and plays a soft mallet note that climbs as the numbers grow. You get three undos per game, you can keep going past 2048, and your board and best score are saved on your device. Free, no download, no sign-up.",
  short: "Slide the tiles, join matching numbers and double your way to 2048, with rippling merges and soft mallet notes.",
  summary: "Slide the tiles, join matching numbers and double your way to 2048, with rippling merges and soft mallet notes.",
  genre: [
    "Puzzle",
    "Number puzzle",
    "Casual"
  ],
  keywords: [
    "2048",
    "2048 game",
    "play 2048 online",
    "number merge game",
    "sliding tile puzzle",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Swipe on the board, or press the arrow keys or WASD. Every tile slides as far as it can that way.",
    "Two tiles with the same number join into one worth double. A tile can join only once per move.",
    "After every move a new 2 appears on an empty square, or now and then a 4.",
    "Each merge adds the new tile's number to your score.",
    "Reach 2048 to win, then keep going for 4096 and more. The game ends when no tile can move.",
    "Made a mistake? Undo takes back a move, three times per game."
  ],
  faq: [
    {
      q: "Is 2048 free to play here?",
      a: "Yes. 2048 is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Can I keep playing after 2048?",
      a: "Yes. When you make the 2048 tile you can keep going on the same board and aim for 4096, 8192 and higher."
    },
    {
      q: "Does 2048 save my game?",
      a: "Yes. The board, your score, your best score and the undos you have left are saved in your browser, so you can close the page and carry on later."
    },
    {
      q: "Can I turn the sound off?",
      a: "Yes. The Sound button mutes everything, and the game remembers your choice."
    },
    {
      q: "Can I change how 2048 looks?",
      a: "Yes. The Look button switches between the climb, where the scene rises from the sea floor to the sun, and the classic board. You can switch in the middle of a game without losing anything."
    }
  ],
  share: {
    alt: "2048: slide the tiles and join the numbers",
    title: "2048",
    subtitle: "Slide the tiles, join matching numbers and double your way to the golden 2048.",
    badge: "Free number puzzle"
  }
};

export const seo: GameSeo = {
  kind: "number puzzle",
  intro: [
    "2048 is a sliding number puzzle on a 4 by 4 board. One swipe moves every tile at once, and two tiles with the same number join into one worth double. The goal is to build a single 2048 tile out of the 2s and 4s that keep arriving before the board fills up.",
    "This version is a climb. You start on the sea floor, and each new highest tile lifts the scene one stop higher: past the reef to the surface, over an island and mountain tops, through the clouds and by the moon, until 2048 takes you to the sun. Prefer it plain? The Look button switches to a calm classic board. Every merge sends a ripple through the tiles around it, and each number has its own note on a five-note scale, so a run of merges sounds like a small tune.",
  ],
  features: [
    "Swipe, drag, arrow key and WASD controls that never make you wait for an animation",
    "Two looks to switch between at any time: the climb, with a picture on every tile, or the classic board",
    "Merges that ripple across the board, stronger for bigger tiles",
    "Soft mallet notes that climb with the numbers, with a mute button",
    "Three undos per game",
    "Keep playing after 2048, with new dark tiles from 4096 up",
    "The board is saved, so you can leave and carry on later",
    "Light and dark themes in the classic look",
  ],
  tips: [
    "Pick one corner for your biggest tile and keep it there for the whole game.",
    "Use mostly two directions, such as down and left, and a third only when you have to.",
    "Keep the row with your biggest tile full, so it cannot slide away from its corner.",
    "Line tiles up in falling order next to the biggest one. Then one merge often sets off the next.",
    "Save your undos for the moment a new tile lands in the one square you needed.",
  ],
  faq: [
    { q: "How is the score counted in 2048?", a: "Each merge adds the number on the new tile. Joining two 64s gives you 128 points. Moves without a merge add nothing." },
    { q: "What is the chance of getting a 4?", a: "Each new tile is a 2 nine times out of ten and a 4 the rest of the time. It lands on a random empty square." },
  ],
};

export const guide: GameGuide = {
  heading: "The corner strategy for 2048",
  paragraphs: [
    "Most good 2048 games look alike: the biggest tile sits in one corner and never leaves it. Choose a corner, say bottom left, and play down and left as long as either one moves something. Press right when you are stuck, and press up only when nothing else works, because up is the move that lets a new 2 slip in under your biggest tile.",
    "Next, build a chain. Keep the bottom row in falling order, such as 512, 256, 128 and 64, and feed the small end. When another 64 arrives, the whole row folds up in four moves. If a small tile does get trapped in the corner, stop chasing points and clear the tiles around it first, or spend an undo while the mistake is still fresh.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "merge merging slide sliding swipe double endless high score";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 3_932_156; // the highest the rules allow
