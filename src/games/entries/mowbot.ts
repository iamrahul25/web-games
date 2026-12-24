import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 50;

export const game: GameEntry = {
  slug: "mowbot",
  title: "Mowbot",
  tagline: "Swipe to roll. Mow it all.",
  description:
    "A sliding maze puzzle: swipe a little robot mower across the lawn until every patch of grass is cut. Dodge saw blades, ponds, spikes and patrol saws; use mud, arrow pads, portals and gates. 45 levels.",
  tags: ["Puzzle", "Maze", "Brain"],
  status: "live",
  accent: "from-lime-300 via-green-500 to-emerald-600",
  levels: 45,
};

export const page: GamePage = {
  heading: "Mowbot: mow every patch of grass",
  title: "Mowbot: Sliding Lawn Mower Maze Puzzle",
  description: "A sliding lawn-mowing puzzle with 45 levels. Swipe and Mowbot, a little robot mower, rolls until something stops it. Mow every patch of grass while you dodge saw blades, ponds, spike traps and patrol saws, and use mud, arrow pads, portals and garden gates to steer. Free in your browser.",
  short: "Swipe a robot mower through 45 garden mazes. Mow all the grass, dodge the saws.",
  summary: "Swipe a robot mower through 45 garden mazes. Mow all the grass, dodge the saws.",
  genre: [
    "Puzzle",
    "Maze",
    "Brain"
  ],
  keywords: [
    "maze puzzle",
    "sliding puzzle",
    "lawn mower game",
    "fill the maze",
    "ice slide puzzle",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Swipe, or use the arrow keys or WASD. Mowbot rolls in that direction until it hits a hedge.",
    "Every grass tile Mowbot rolls over gets mowed. Mow all of it to finish the level.",
    "Saw blades, ponds and raised spikes break Mowbot. Spikes flip up and down after every move, and patrol saws step along their track.",
    "Mud stops Mowbot on the spot. Arrow pads turn it, portals warp it, and the button opens and closes the wooden gates. Tall grass needs two passes.",
    "Finish within par moves for 3 stars. Undo is free, and Hint shows the next move (3 per level)."
  ],
  faq: [
    {
      q: "Is Mowbot free?",
      a: "Yes. Mowbot is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels are there?",
      a: "45 levels, from Medium to Expert. Every level was checked by a solver, so each one can be finished."
    },
    {
      q: "Does Mowbot save my progress?",
      a: "Yes. Your stars and unlocked levels are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Mowbot: swipe a robot mower through garden mazes",
    title: "Mowbot",
    subtitle: "Swipe to roll. Mow every patch. Dodge the saws. 45 garden mazes.",
    badge: "Free maze puzzle"
  }
};

export const seo: GameSeo = {
  kind: "sliding maze puzzle",
  intro: [
    "Mowbot is a sliding maze puzzle about a small robot lawn mower. Swipe in any direction and Mowbot rolls until a hedge stops it, mowing every patch of grass it passes. Your goal is to mow the whole lawn.",
    "The garden fights back. Saw blades and ponds wait at the end of careless slides, spike plates flip up after every move, and patrol saws march along their tracks. Mud, arrow pads, portals, tall grass and a button that swings the garden gates turn each lawn into a route-planning puzzle.",
  ],
  features: [
    "45 levels from Medium to Expert, each checked by a solver",
    "8 kinds of tiles: saws, ponds, spikes, patrol saws, mud, arrow pads, portals and gates",
    "Tall grass that needs a second pass",
    "Free undo, and hints that show the next move",
    "Par moves for three stars",
    "Swipe on phones, arrow keys or WASD on a keyboard",
  ],
  tips: [
    "Before you move, look at where each slide ends. The tile Mowbot stops on matters more than the tiles it crosses.",
    "Dead ends are the hardest spots to reach. Work out how to get in and back out of them first.",
    "Spikes and patrol saws move once per move, so count moves ahead: an extra move can wait out a trap.",
    "Mud is a brake. Use it to stop in the middle of a long corridor.",
    "Undo is free. Test a risky slide, look, then take it back.",
  ],
  faq: [
    { q: "What kind of game is Mowbot?", a: "It is a sliding maze puzzle, like the classic ice-slide puzzles: you choose a direction and the mower rolls until it hits a wall, and you must cover every grass tile." },
    { q: "Is every Mowbot level possible?", a: "Yes. Every level was generated and then solved by a computer search, and its par is the solver's best move count." },
  ],
};

export const guide: GameGuide = {
  heading: "Thinking in slides: how to solve Mowbot",
  paragraphs: [
    "The robot never stops halfway, so the lawn is really a map of stopping points. Trace where each swipe would end, then where you could go from there. Patches that only one slide can reach decide the order of the whole solution.",
    "Later gardens add tiles that change the rules of a slide: mud stops you early, arrow pads push you, portals move you and a button swings the gates. Because undo is free, the quickest way to learn a new tile is simply to roll over it and watch.",
  ],
};
