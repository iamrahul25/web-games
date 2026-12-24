import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 62;

export const game: GameEntry = {
  slug: "snake-fill",
  title: "Snake Fill",
  tagline: "Grow. Coil. Fill every tile.",
  description:
    "A modern snake game with one big goal: cover every tile of the board. Swipe to steer, chain quick bites into combos, and level up endlessly as the snake speeds up and walls drop in. Five worlds with their own look and rules (Garden, Dunes, Frost, Neon and Inferno), golden fruit, power-ups, fill medals, missions, a daily gift and twelve skins.",
  tags: ["Arcade", "Classic", "Casual"],
  status: "live",
  accent: "from-lime-300 via-emerald-400 to-sky-400",
  best: "best.*.score",
};

export const page: GamePage = {
  heading: "Snake Fill: grow, coil and fill every tile",
  title: "Snake Fill: Snake Game Online",
  description: "A modern take on the classic snake game. Swipe or use the arrow keys to steer, eat fruit to grow and chain quick bites into combos for bigger points. Every run is endless: your score raises your level, the snake speeds up and, in the harder worlds, new walls drop onto the board. The ultimate goal is to cover every single tile. Five worlds with their own look, music and rules: Garden (walls wrap around), Dunes (solid walls), Frost (ice blocks fall every level), Neon (a glowing maze that grows) and Inferno (blazing speed and lava rocks). Golden fruit, coins, slow-mo, ghost and double-points power-ups, fill medals, missions, a daily gift and twelve skins. Free in your browser.",
  short: "Steer a growing snake, chain combos and try to fill the whole board. Five endless worlds from Garden to Inferno.",
  summary: "Steer a growing snake, chain combos and try to fill the whole board. Five endless worlds from Garden to Inferno.",
  genre: [
    "Arcade",
    "Classic",
    "Casual"
  ],
  keywords: [
    "snake game",
    "snake game online",
    "classic snake",
    "fill the board snake",
    "swipe snake game",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Swipe anywhere, or use the arrow keys or WASD, to steer the snake. Quick double swipes are queued, so tight turns work.",
    "Eat fruit to grow. Eat the next fruit before the ring around it runs out to build a combo worth up to five times the points.",
    "Don't run into a wall, a block or your own body. In Garden the edges wrap around instead.",
    "Your score raises your level: the snake speeds up, and in Frost, Neon and Inferno new walls drop in. Levels never end.",
    "Grab golden fruit for five times the points, coins for skins, and power-ups: Slow calms the pace, Ghost passes through anything, ×2 doubles your points.",
    "Fill 25%, 50% and 75% of the board for bronze, silver and gold medals. Cover every tile for the crown."
  ],
  faq: [
    {
      q: "Is Snake Fill free?",
      a: "Yes. Snake Fill is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels are there?",
      a: "Levels are endless. Each of the five worlds is one long run where your score raises your level, the speed climbs and walls keep arriving until you crash or fill the board."
    },
    {
      q: "Can you actually fill the whole board?",
      a: "Yes. When your snake covers every open tile you win the run, earn a big bonus and the crown medal for that world. Garden is the friendliest place to try."
    },
    {
      q: "Does Snake Fill save my progress?",
      a: "Yes. Best scores, fill medals, coins, skins, missions and your daily streak are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Snake Fill: grow, coil and fill every tile",
    title: "Snake Fill",
    subtitle: "Steer a growing snake, chain combos and try to fill the whole board. Five endless worlds.",
    badge: "Free arcade game"
  }
};

export const seo: GameSeo = {
  kind: "classic snake game",
  intro: [
    "Snake Fill takes the classic snake game and gives it one big goal: cover every tile on the board. You swipe or use the arrow keys to steer, eat fruit to grow, and chain quick bites into combos for bigger scores.",
    "Runs are endless. Your score raises your level, the snake speeds up and the harder worlds drop new walls onto the board. Five worlds, Garden, Dunes, Frost, Neon and Inferno, each change the rules enough to need a different plan.",
  ],
  features: [
    "Five worlds with their own look, music and rules",
    "Combos worth up to five times the points",
    "Golden fruit, coins and Slow, Ghost and double-points power-ups",
    "Bronze, silver, gold and crown medals for how much of the board you fill",
    "Missions, a daily gift and twelve skins",
  ],
  tips: [
    "Sweep the board in tidy rows once you are long. A zig-zag path wastes no space and rarely traps you.",
    "Keep a route back to your own tail. The tile it is leaving is always about to be free.",
    "In Garden, use the wrapping edges to escape or to reach fruit from the far side.",
    "Drop a combo rather than take a risky shortcut. A longer run scores more than one fast bite.",
  ],
  faq: [
    { q: "Is this the old Nokia-style snake game?", a: "It follows the same idea of steering a growing snake without hitting yourself, with swipe controls, worlds, power-ups and a fill-the-board goal added." },
    { q: "Which world is best for beginners?", a: "Garden. The edges wrap around, so there are no outer walls to crash into." },
  ],
};

export const guide: GameGuide = {
  heading: "Can you fill the whole board in Snake Fill?",
  paragraphs: [
    "Yes, and it is the real challenge of the game. Early on, take the shortest line to each fruit and build combos. Somewhere past a quarter of the board, switch to patient, regular sweeps so that the empty space stays in one piece instead of breaking into pockets you cannot leave.",
    "Each medal marks a step on the way: bronze at 25%, silver at 50%, gold at 75% and a crown for every tile. Garden is the friendliest world for a first crown, because its edges wrap around and give you an escape that the walled worlds do not.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "worm retro";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 500_000;
