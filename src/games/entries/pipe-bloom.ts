import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 52;

export const game: GameEntry = {
  slug: "pipe-bloom",
  title: "Pipe Bloom",
  tagline: "Turn the pipes. Make it bloom.",
  description:
    "A pipe-turning water puzzle: tap pipes to join the tap to a dry flower bed and watch the water rush through. Route around rocks, bolted, cracked and one-way pipes, ice and linked gears in as few taps as you can. 50 levels.",
  tags: ["Puzzle", "Brain", "Relaxing"],
  status: "live",
  accent: "from-sky-300 via-cyan-400 to-emerald-500",
  levels: 50,
};

export const page: GamePage = {
  heading: "Pipe Bloom: turn the pipes, water the garden",
  title: "Pipe Bloom: Pipe-Turning Water Puzzle",
  description: "A pipe-turning water puzzle with 50 levels. Tap pipes to turn them, join the water tank to the dry flower bed and watch the water rush through. Route around rocks, bolted pipes, cracked pipes, one-way pipes, ice and linked gears in as few taps as you can. Free in your browser.",
  short: "Turn the pipes, join the tap to the flower bed, and make the garden bloom. 50 levels.",
  summary: "Turn the pipes, join the tap to the flower bed, and make the garden bloom. 50 levels.",
  genre: [
    "Puzzle",
    "Brain",
    "Relaxing"
  ],
  keywords: [
    "pipe puzzle",
    "water flow puzzle",
    "connect the pipes",
    "plumber game",
    "rotate pipes",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Tap a pipe to give it a quarter turn clockwise. On a keyboard, move with the arrow keys and press Space.",
    "Join the water tank to the dry flower bed. Water flows the moment the pipes connect, and the level ends when it reaches the bed.",
    "You do not need every pipe. Most boards have several routes: the fewest taps earns 3 stars.",
    "Rocks block the way, bolted pipes do not turn, cracked pipes burst, arrow pipes flow one way, frozen pipes need a tap to break the ice, and gear pipes of one colour turn together.",
    "Undo is free, and Hint shows the next pipe to turn (3 per level)."
  ],
  faq: [
    {
      q: "Is Pipe Bloom free?",
      a: "Yes. Pipe Bloom is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels are there?",
      a: "50 levels, from Easy to Expert. Every level was checked by a solver, so each one can be finished."
    },
    {
      q: "Does Pipe Bloom save my progress?",
      a: "Yes. Your stars and unlocked levels are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Pipe Bloom: turn the pipes and water the garden",
    title: "Pipe Bloom",
    subtitle: "Turn the pipes. Let the water flow. Make the garden bloom. 50 levels.",
    badge: "Free pipe puzzle"
  }
};

export const seo: GameSeo = {
  kind: "pipe-turning water puzzle",
  intro: [
    "Pipe Bloom is a pipe-turning puzzle set in a sunny garden. A water tank sits on one edge of the board and a dry flower bed waits on another. Tap a pipe to give it a quarter turn, and the moment the pipes join up, water rushes from the tap to the bed and the flowers bloom.",
    "You do not have to use every pipe, and most gardens have more than one route. The challenge is to find the route that needs the fewest taps. Water flows live as you play, so you can watch it creep forward, spray out of open ends and burst through cracked pipes.",
  ],
  features: [
    "50 levels, from a 3 by 3 starter to 8 by 10 Expert gardens",
    "Six obstacles: rocks, bolted pipes, cracked pipes that burst, one-way pipes, frozen pipes and linked gears",
    "Live water that flows, leaks and splashes as you turn the pipes",
    "Several routes on most boards, and a par from the solver's fewest taps",
    "Free undo, and hints that point at the next pipe to turn",
    "Tap on phones, or use the arrow keys and Space on a keyboard",
  ],
  tips: [
    "Start from both ends. Work out how water can leave the tap and how it can reach the bed, then join the two.",
    "Straight pipes look the same after two taps and crosses never change, so pipes that are already lined up are free.",
    "Keep the water away from cracked pipes: a tee that leaks toward a crack is fine, a route through one is not.",
    "Frozen pipes cost an extra tap to break the ice, so a slightly longer route around them can be cheaper.",
    "Gear pipes of the same colour all turn together. Line those up first, then fix the rest.",
  ],
  faq: [
    { q: "Do I have to use every pipe?", a: "No. You only need one connected route from the tap to the flower bed. Extra pipes can stay as they are, even if they leak a little." },
    { q: "Is every Pipe Bloom level possible?", a: "Yes. Every level was generated and then solved by a computer search, and its par is the fewest taps that search found." },
  ],
};

export const guide: GameGuide = {
  heading: "Planning a garden in Pipe Bloom",
  paragraphs: [
    "Most boards allow several routes, which is what makes par interesting. The first route that waters the flowers is rarely the cheapest. Count the taps each pipe would need along two different paths and you will often find the longer-looking one wins.",
    "New obstacles arrive one at a time across the 50 levels: rocks, bolted pipes, cracked pipes, one-way pipes, ice and linked gears. Because water flows live, you can always test an idea and see where it leaks, then undo for free.",
  ],
};
