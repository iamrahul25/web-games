import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 65;

export const game: GameEntry = {
  slug: "broadside",
  title: "Broadside",
  tagline: "Hide your fleet. Sink theirs.",
  description:
    "A one-on-one naval battle. Hide your fleet, then trade shots across the water until one side has nothing left afloat. Four computer ranks from a trigger-happy Recruit to an Admiral that plots every square, grids from 8x8 to 14x14, a Tactical mode with sonar, torpedoes and artillery, and pass-and-play for two people on one device.",
  tags: ["Strategy", "Logic", "Brain"],
  status: "live",
  accent: "from-amber-300 via-sky-500 to-slate-700",
  best: "best",
};

export const page: GamePage = {
  heading: "Broadside: a one-on-one naval battle game",
  title: "Broadside: Free Online Naval Battle Game",
  description: "Broadside is the classic sea battle for two: each side hides a fleet on its own grid, then you take turns calling squares on the enemy's grid until one fleet is gone. Play the computer at four ranks. The Recruit fires at random, the Officer sweeps a checkerboard and finishes what it finds, the Captain plots every place your ships could still be, and the Admiral adds sonar reads, well-timed heavy weapons and a fleet hidden to be hard to find. Pick a grid from 8x8 with four ships up to 14x14 with eight, decide whether ships may touch and whether a hit earns another shot, and switch on Tactical mode to charge up sonar, torpedoes and artillery. Two people can also play on one device, passing it between turns. Free, no download, no sign-up.",
  short: "The classic sea battle: hide your fleet, hunt theirs. Four computer ranks, grids up to 14x14, sonar, torpedoes and artillery.",
  summary: "The classic sea battle: hide your fleet, hunt theirs. Four computer ranks, grids up to 14x14, sonar, torpedoes and artillery.",
  genre: [
    "Strategy",
    "Board",
    "Classic"
  ],
  keywords: [
    "sea battle game",
    "naval battle game",
    "battleship game online",
    "fleet strategy game",
    "two player board game",
    "Oolo Games"
  ],
  howTo: [
    "Choose an opponent: the computer at one of four ranks, or a friend on the same device.",
    "Deploy your fleet: drag each ship onto your grid, tap a ship to turn it, or press Random.",
    "Take turns firing at the enemy grid. A white peg is a miss, a red ring is a hit.",
    "When every square of a ship is hit it sinks. Sink the whole enemy fleet before they sink yours.",
    "In Tactical mode, hits fill your charge: spend it on sonar to count hidden hull squares, a torpedo that runs down a line, or a five-shell artillery strike."
  ],
  faq: [
    {
      q: "Is Broadside free?",
      a: "Yes. Broadside is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Does the computer cheat?",
      a: "No. Every rank sees only what you would see: its own shots, the hits, the misses and the ships it has sunk. The stronger ranks simply reason better about where your ships can still be."
    },
    {
      q: "Can two people play?",
      a: "Yes. Choose Two players. Each player deploys in turn, and a cover screen hides the boards while you pass the device."
    },
    {
      q: "How is my score worked out?",
      a: "Beating the computer scores more at higher ranks, and more again for good accuracy and for ships you kept afloat."
    }
  ],
  share: {
    alt: "Broadside: a one-on-one naval battle",
    title: "Broadside",
    subtitle: "Hide your fleet. Hunt theirs. Four computer ranks, sonar, torpedoes and artillery.",
    badge: "Free strategy game"
  }
};

export const seo: GameSeo = {
  kind: "naval battle strategy game",
  intro: [
    "Broadside is a one-on-one sea battle in your browser. You hide a fleet on your own grid, your opponent hides theirs, and you take turns calling squares until one side has nothing left afloat. You can play the computer or pass one device between two people.",
    "Luck only gets you so far. Every miss rules out places a ship could be, and every hit tells you where to aim next. Good captains read the empty water as carefully as the hits, and hide their own ships where a searching opponent is slow to look.",
  ],
  features: [
    "Four computer ranks: Recruit, Officer, Captain and Admiral",
    "Grids from 8×8 with four ships up to 14×14 with eight",
    "Tactical mode with sonar, torpedoes and artillery",
    "Rules you can choose: whether ships may touch and whether a hit earns another shot",
    "Pass-and-play for two people on one device",
  ],
  tips: [
    "Search in a checkerboard pattern. A ship at least two squares long cannot hide between your shots.",
    "After a hit, try the four neighbouring squares. Once a second hit shows the direction, follow it to both ends.",
    "Keep track of which ships are still afloat. There is no point searching a gap too small for the shortest one.",
    "Do not bunch your own fleet in the corners. Spread it out so one lucky find does not lead to the next.",
  ],
  faq: [
    { q: "What kind of game is Broadside?", a: "It is a turn-based naval battle, the hidden-fleet guessing game many people first played on squared paper, with computer opponents and an optional Tactical mode." },
    { q: "What is Tactical mode?", a: "Hits fill a charge that you can spend on sonar to count hidden hull squares, a torpedo that runs down a line, or a five-shell artillery strike." },
  ],
};

export const guide: GameGuide = {
  heading: "Choosing your opponent in Broadside",
  paragraphs: [
    "The four ranks play very differently. The Recruit fires at random, so it is a good place to learn the controls. The Officer sweeps a checkerboard and finishes what it finds. The Captain works out every place your ships could still be, and the Admiral adds sonar reads, well-timed heavy weapons and a fleet hidden to be hard to find.",
    "None of them peek at your board. Each rank only knows its own hits, misses and sunk ships, so when the Admiral finds you it is reasoning, not cheating. Want more room to hide? Move from the 8×8 grid up towards 14×14, where the fleet grows from four ships to eight.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "battleship warship ship war board two player";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 200_000;
