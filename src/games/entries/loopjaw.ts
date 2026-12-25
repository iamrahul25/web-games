import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 86;

export const game: GameEntry = {
  slug: "loopjaw",
  title: "Loopjaw",
  tagline: "Ten boards, one long snake.",
  description: "Pixel art snake with ten boards that each break the rules in their own way: falling bricks, portals, black ice, lasers, saws, walls that close in and a rival after your food. Collect power-ups, finish missions and unlock new snakes.",
  tags: [
    "Arcade",
    "Retro",
    "Snake"
  ],
  status: "live",
  accent: "from-pink-300 via-indigo-600 to-violet-950",
  best: "best.*"
};

export const page: GamePage = {
  heading: "Loopjaw: retro snake on ten boards",
  title: "Loopjaw: Play Retro Pixel Snake Free Online",
  description: "Play Loopjaw free in your browser: pixel art snake on ten boards with falling bricks, portals, ice, lasers, saws and a rival snake. Power-ups, missions, 13 snakes and 10 themes. Phone, tablet and PC. No download.",
  short: "Retro snake on ten boards, from open field to rival.",
  summary: "A retro pixel art snake game with ten boards, each with a rule of its own, power-ups, missions and unlockable snakes.",
  genre: [
    "Arcade",
    "Snake"
  ],
  keywords: [
    "loopjaw",
    "snake game",
    "retro snake",
    "pixel snake",
    "snake with walls",
    "snake with portals",
    "snake online free",
    "classic snake",
    "Oolo Games"
  ],
  howTo: [
    "Swipe to steer, or use the arrow keys or WASD. You can keep your finger on the screen and swipe again.",
    "Eat to grow and score. A bite is worth 10 points times your level, and five bites make the next, faster level.",
    "Eat again quickly for a combo, and catch the golden star after each level. It is worth five bites.",
    "Don't hit walls, edges or your own body. Each board adds a danger of its own.",
    "Grab power-ups: Magnet, Slow, Double, Shield and Trim, which cuts a third off your tail.",
    "Space pauses and R restarts. On a phone you can turn on arrow buttons in Settings."
  ],
  faq: [
    {
      q: "Is Loopjaw free?",
      a: "Yes. It runs in your browser on oolo.live, with no download and no sign-up. Coins are earned by playing and can't be bought."
    },
    {
      q: "Which boards are there?",
      a: "Open Field, Brickfall, Four Rooms, Wormholes, Black Ice, Laser Gates, Sawmill, The Squeeze, Lights Out and Rival. All ten are open from the start."
    },
    {
      q: "Does it work on a phone?",
      a: "Yes, upright or sideways. Swipe anywhere on the screen, or turn on arrow buttons in Settings."
    },
    {
      q: "How do I unlock snakes and themes?",
      a: "Buy them with coins, or keep playing: every point you ever score counts, and the total opens them one after another for free."
    },
    {
      q: "What counts as my best score?",
      a: "Each board keeps its own best. On the leaderboard your highest one counts."
    },
    {
      q: "Is my progress saved?",
      a: "Yes, in your browser. When you sign in, your best scores, coins and items follow you to your other devices."
    }
  ],
  share: {
    alt: "Loopjaw, a pink pixel art snake on a dark blue board at night, about to eat",
    title: "Loopjaw",
    subtitle: "Ten boards, one long snake.",
    badge: "Free retro snake game"
  }
};

export const seo: GameSeo = {
  kind: "Retro snake game",
  intro: [
    "Loopjaw is the snake you know, drawn in chunky pixels, on ten boards that don't leave you alone. On one every bite drops another brick. On the next a wall splits the board in two and portals are the only way across. There is ice you can't steer on, a sawmill that shortens your tail, and a board where the lights are out.",
    "Runs are short and each board keeps its own best score. Levels come every five bites and make the snake faster, so points grow quickly for anyone who stays alive. Coins and missions unlock new snakes, from a fox to a dragon."
  ],
  features: [
    "Ten boards with their own rules, from Easy to Insane, all open from the start",
    "Five power-ups, golden stars and combos up to nine",
    "A rival snake that hunts the same food, and that you can make crash",
    "Missions that pay coins and get harder as you finish them",
    "13 snakes and 10 themes to unlock with coins or lifetime points",
    "One continue per run, for coins you have earned",
    "Forgiving turns: a turn made a moment too late still counts"
  ],
  tips: [
    "You can enter up to three turns ahead. Tap a quick U-turn early instead of trying to hit both cells.",
    "Follow your own tail when space gets tight. The cell it leaves is free, unless you have just eaten.",
    "Points per bite grow with the level, so surviving slowly beats rushing for combos.",
    "On Black Ice, line up before you slide on. Turns only work again once your head is off the ice.",
    "In Sawmill, cross right behind a saw. It has to go to the wall and come back.",
    "On Rival, cut across in front of the other snake. When it crashes into you, you get points and coins."
  ],
  faq: [
    {
      q: "Which board is best for a beginner?",
      a: "Open Field. It has no walls at all: you leave on one side and come back on the other, so only your own body can stop you."
    },
    {
      q: "Does the snake keep getting faster?",
      a: "Up to a point. Every level adds a little speed until about level 14, and then it stays the same."
    }
  ]
};

export const guide: GameGuide = {
  heading: "How to live longer in Loopjaw",
  paragraphs: [
    "Most runs end the same way: the snake is long, the food is in a corner, and there is no way back out. So decide on the exit before you go in. If the food lies in a pocket, enter along one wall and leave along the other, and keep your body folded in neat rows instead of wandering across the middle. A tidy snake of thirty takes less room than a messy one of fifteen.",
    "Use the board's own trick for yourself. Bricks in Brickfall can shield a lane, portals in Wormholes let you leave a crowded half in one step, and in Sawmill a saw that slices your tail also gives you room again. In The Squeeze the only thing that pushes the walls back is a new level, so when they start to close, stop collecting coins and eat."
  ]
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "snake nokia snake classic snake retro pixel worm slither eat apple grow tail old phone game 8 bit arcade portals bricks lasers saw blades maze snake";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 2000000;
