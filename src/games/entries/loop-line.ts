import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 37;

export const game: GameEntry = {
  slug: "loop-line",
  title: "Loop Line",
  tagline: "Draw the rails. Time the trains.",
  description:
    "A train timing puzzle: draw rails between matching stations, press Go and get every train home without a crash, drawing loops to make one wait. 25 levels with obstacles, express trains and patrols.",
  tags: ["Puzzle", "Timing", "Brain"],
  status: "live",
  accent: "from-teal-200 via-sky-400 to-red-400",
  levels: 25,
};

export const page: GamePage = {
  heading: "Loop Line: draw the rails, time the trains",
  title: "Loop Line: Train Timing Puzzle",
  description: "Draw rails from each numbered station to the station of the same colour, then press Go. Every train leaves at the same moment, and none of them may crash. Draw loops and detours to make a train wait while another one passes. Later levels add rocks, trees and ponds, express and slow trains, and grey patrol trains that circle forever. 25 levels, free in your browser.",
  short: "Draw the rails, press Go, and get every train home without a crash. Loops make a train wait. 25 levels.",
  summary: "Draw the rails, press Go, and get every train home without a crash. Loops make a train wait. 25 levels.",
  genre: [
    "Puzzle",
    "Timing"
  ],
  keywords: [
    "train puzzle",
    "draw the rails game",
    "train track game",
    "train collision puzzle",
    "timing puzzle",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Drag from a numbered station to the station of the same colour to lay a track.",
    "When every train has a track, press Go. All trains leave at the same time and at the same speed, unless marked express (⚡) or slow (🐢).",
    "Trains may cross each other's rails, but two trains must never touch. Draw a loop or a longer route to make a train wait.",
    "The number on a station is the train's length. Long trains take longer to clear a crossing.",
    "The time next to each destination shows when that train will be fully home.",
    "Use less track for more stars. Hint shows one working track, and a crash just sends you back to edit your rails."
  ],
  faq: [
    {
      q: "Is Loop Line free?",
      a: "Yes. Loop Line is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels does Loop Line have?",
      a: "25 levels, from a single train to five trains with obstacles, express and slow trains and patrol trains."
    },
    {
      q: "Is every level solvable?",
      a: "Yes. For every level a program confirmed that the direct routes would crash, then found a working set of tracks with loops and ran the trains in the same simulation the game uses. The hint button shows those tracks."
    },
    {
      q: "Does Loop Line save my progress?",
      a: "Yes. Your stars and unlocked levels are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Loop Line: draw the rails, time the trains",
    title: "Loop Line",
    subtitle: "Draw the rails. Loop to wait. No crashes. 25 levels.",
    badge: "Free puzzle game"
  }
};

export const seo: GameSeo = {
  kind: "train timing puzzle",
  intro: [
    "Loop Line is a puzzle about timing trains. Draw rails from each numbered station to the station of the same colour, then press Go. Every train sets off at the same moment and at the same speed, and none of them may touch.",
    "Rails are allowed to cross, so the real puzzle is time. If two trains would reach a crossing together, draw a loop or a longer route to make one of them wait. Later levels add rocks, trees and ponds, express and slow trains, and grey patrol trains that circle forever.",
  ],
  features: [
    "25 levels of track drawing and timing",
    "Train length matters: longer trains take longer to clear a crossing",
    "Express and slow trains, obstacles and patrol trains",
    "Arrival times shown next to each destination",
    "Fewer rails for more stars, and a crash just sends you back to edit",
  ],
  tips: [
    "Draw the most direct route first, press Go, and watch where the crash happens.",
    "Delay the shorter train, not the longer one. A small loop adds just enough time.",
    "Check the arrival times. If two trains reach a crossing at the same time, one needs a detour.",
    "Patrol trains repeat the same circuit, so time your crossings for when they are on the far side.",
  ],
  faq: [
    { q: "Can trains cross each other's tracks in Loop Line?", a: "Yes. Rails may cross, but two trains must never touch, so you have to time when each train passes each crossing." },
    { q: "What do the numbers on the stations mean?", a: "The number is the train's length. Longer trains take longer to pass through a crossing." },
  ],
};

export const guide: GameGuide = {
  heading: "Timing the trains in Loop Line",
  paragraphs: [
    "Because every train leaves at once and moves at the same speed, distance is time. Count the rail pieces from each station to the crossing. Equal counts mean a crash, and adding a small loop to one line shifts its arrival.",
    "Express and slow trains break the simple count, and longer trains block a crossing for longer. Change one line at a time and run it again. The crash point shows you exactly which train needs to wait and by how much.",
  ],
};
