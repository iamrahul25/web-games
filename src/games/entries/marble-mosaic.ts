import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 7;

export const game: GameEntry = {
  slug: "marble-mosaic",
  title: "Marble Mosaic",
  tagline: "Roll the marble. Paint every tile.",
  description:
    "A roll-and-paint puzzle. Swipe and the glass marble rolls until it hits a wall, colouring every tile on its way. Paint the whole board to finish the mosaic, in as few moves as you can. 60 levels in six colourful worlds, with undo, hints and a warning when there is no way left to finish.",
  tags: ["Puzzle", "Brain", "Relaxing"],
  status: "live",
  accent: "from-orange-200 via-rose-400 to-teal-500",
  levels: 60,
};

export const page: GamePage = {
  heading: "Marble Mosaic: roll the marble and paint every tile",
  title: "Marble Mosaic: Roll and Paint Maze Puzzle",
  description: "Play Marble Mosaic free in your browser. Swipe to roll a glass marble until it hits a wall and paint every tile it crosses. 60 levels with stars, undo and hints. No download, no sign-up.",
  short: "Roll a glass marble from wall to wall and paint every tile of the mosaic. 60 levels.",
  summary: "Roll a glass marble from wall to wall and paint every tile of the mosaic. 60 levels.",
  genre: [
    "Puzzle",
    "Maze",
    "Casual"
  ],
  keywords: [
    "marble mosaic",
    "roll and paint game",
    "paint the maze",
    "marble puzzle game",
    "ball maze painting game",
    "sliding ball puzzle",
    "swipe puzzle",
    "free puzzle game",
    "Oolo Games"
  ],
  howTo: [
    "Swipe, or press an arrow key, to roll the marble. It keeps going until it hits a wall.",
    "Every tile it crosses gets painted.",
    "Paint all the tiles to finish the level.",
    "Match the goal, the fewest moves possible, for three stars.",
    "Undo takes back a move, Restart clears the board and Hint shows the next roll."
  ],
  faq: [
    {
      q: "Is Marble Mosaic free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels are there?",
      a: "There are 60, in six worlds of ten. The first takes a single move and the last takes 18."
    },
    {
      q: "Can I get stuck?",
      a: "On some boards, yes. If there is no way left to paint every tile, the game tells you and the Undo button starts to pulse."
    },
    {
      q: "What if a level is too hard?",
      a: "Skip it. The three levels after the last one you solved are open, so you can come back to it later."
    },
    {
      q: "Is my progress saved?",
      a: "Yes. Your stars are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Marble Mosaic, a roll-and-paint puzzle with 60 levels",
    title: "Marble Mosaic",
    subtitle: "Roll the marble. Paint every tile",
    badge: "60 levels"
  }
};

export const seo: GameSeo = {
  kind: "roll-and-paint puzzle",
  intro: [
    "In Marble Mosaic you push a glass marble and it only stops at a wall. Every tile it rolls over takes on colour, and a level is done when no pale tile is left. The colours form a pattern that is different in every world.",
    "The boards start small and grow into mazes with side rooms and crossings. You can wander until everything is painted, or look for the shortest way: every level shows the fewest moves it can be done in.",
  ],
  features: [
    "60 levels in six worlds, each with its own colours and pattern",
    "A move goal on every level that is the true minimum",
    "Unlimited undo and hints",
    "A warning when the board can no longer be finished",
    "Swipe, arrow keys or WASD",
    "Sounds that climb up the scale as the board fills",
  ],
  tips: [
    "Look at the dead ends first. The marble has to go into each of them, so plan the way out too.",
    "Before you roll, find the wall that will stop you. Your stopping points matter more than the path.",
    "Rolling back over painted tiles is fine. It costs a move but sometimes sets up the next one.",
    "If you miss the goal by a move or two, try starting in another direction.",
  ],
  faq: [
    { q: "How are the stars counted?", a: "Reaching the goal earns three stars. A few moves more earns two, and finishing in any number of moves earns one." },
    { q: "What are the keyboard shortcuts?", a: "Arrow keys or WASD roll the marble. Z is undo, R restarts and H shows a hint." },
  ],
};

export const guide: GameGuide = {
  heading: "How to find the shortest way in Marble Mosaic",
  paragraphs: [
    "The marble cannot stop where you like, so stop thinking in tiles and start thinking in stopping points. From any spot there are at most four places the next roll can end. Follow them in your head and even a big board shrinks to a short list of stops. Solving a level means visiting them in an order that covers every lane between them.",
    "For three stars, work backwards. Find the tiles that only one lane can paint, usually a dead end or a lane along the edge. That lane must be part of every solution, so ask how you get to it. When two such lanes lie far apart, try to save one of them for last, because then you never have to come back out.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "maze paint painting colour roll rolling ball slide sliding swipe roller splat ice fill";
