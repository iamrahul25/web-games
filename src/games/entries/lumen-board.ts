import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 42;

export const game: GameEntry = {
  slug: "lumen-board",
  title: "Lumen Board",
  tagline: "Turn the wires. Light every bulb.",
  description:
    "A circuit puzzle: tap tiles to turn the copper wires and carry power from the plug to every light bulb. 20 levels from 3×3 to 8×9.",
  tags: ["Puzzle", "Logic", "Circuit"],
  status: "live",
  accent: "from-emerald-400 via-teal-600 to-emerald-900",
  levels: 20,
  zeroBased: true,
};

export const page: GamePage = {
  heading: "Lumen Board: light every bulb circuit puzzle",
  title: "Lumen Board: Light Every Bulb Puzzle",
  description: "Tap tiles on a circuit board to turn the copper wires and carry power from the plug to every light bulb. Powered traces glow with flowing current and bulbs light up with sparks. A free connect-the-wires puzzle with 20 levels from 3×3 to 8×9, hints and undo. Play instantly in your browser.",
  short: "Turn the wires to carry power from the plug to every bulb. 20 levels, free in your browser.",
  summary: "Turn the wires to carry power from the plug to every bulb. 20 levels, free in your browser.",
  genre: [
    "Puzzle",
    "Logic"
  ],
  keywords: [
    "light all bulbs puzzle",
    "connect the wires game",
    "circuit puzzle",
    "rotate pipes puzzle",
    "logic puzzle",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Tap a tile to turn its wire a quarter turn clockwise. Right-click turns it the other way.",
    "Power flows from the plug through every wire that touches the next one.",
    "Light every bulb on the board to clear the level. Spare wires that lead nowhere are only there to mislead you.",
    "Use Undo to take a move back, or Hint to turn one wrong tile into place.",
    "Match the par move count without hints for three stars."
  ],
  faq: [
    {
      q: "Is Lumen Board free?",
      a: "Yes. Lumen Board is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels does Lumen Board have?",
      a: "There are 20 levels, from a 3×3 board with one bulb to an 8×9 board with ten bulbs. Each level unlocks the next."
    },
    {
      q: "Is every level solvable?",
      a: "Yes. Every level is built from a working circuit and then scrambled, so a solution always exists."
    },
    {
      q: "Does Lumen Board save my progress?",
      a: "Yes. Your stars and unlocked levels are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Lumen Board: light every bulb circuit puzzle",
    title: "Lumen Board",
    subtitle: "Turn the wires. Carry the power. Light every bulb. 20 levels.",
    badge: "Free puzzle game"
  }
};

export const seo: GameSeo = {
  kind: "circuit rotation puzzle",
  intro: [
    "Lumen Board is a circuit puzzle on a glowing green board. Each tile carries a piece of copper wire. Tap a tile to turn it and route power from the plug through the wires until every light bulb switches on.",
    "Powered wires glow with flowing current and bulbs light up with a burst of sparks, so you always see how far the power reaches. Later boards add spare wires that lead nowhere, put there to mislead you, so finding the one true circuit takes real thought.",
  ],
  features: [
    "20 levels on boards from 3×3 up to 8×9",
    "Live current: powered wires glow so you can follow the circuit",
    "Undo and hints that turn one wrong tile into place",
    "Par move counts and up to three stars per level",
    "Tap to turn clockwise, right-click to turn the other way",
  ],
  tips: [
    "Start at the plug and work outward. Only the tiles touching live wire matter at first.",
    "Bulbs are dead ends. Each one needs exactly one wire pointing into it, which often fixes its neighbour.",
    "Edge and corner tiles can't point off the board, so they have fewer useful positions.",
    "Ignore spare wires until the end. If a tile can't help power any bulb, it is probably a decoy.",
  ],
  faq: [
    { q: "What kind of game is Lumen Board?", a: "It is a rotate-the-tiles circuit puzzle, similar to pipe and wire-connecting puzzles, where you turn wire tiles to carry power to every bulb." },
    { q: "Can I turn tiles the other way?", a: "Yes. A tap or left-click turns a tile clockwise, and a right-click on a computer turns it anticlockwise." },
  ],
};

export const guide: GameGuide = {
  heading: "Lighting every bulb in Lumen Board",
  paragraphs: [
    "Circuit puzzles look like trial and error, but most tiles have only one sensible position. Straight wires against an edge must run along it, corners must turn inwards, and every bulb needs exactly one wire feeding it.",
    "Set those certain tiles first and leave them alone. What remains is usually a small knot in the middle of the board, where you can follow the glowing current and see exactly which turn breaks the circuit.",
  ],
};
