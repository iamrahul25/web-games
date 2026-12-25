import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 85;

export const game: GameEntry = {
  slug: "rollsplash",
  title: "Rollsplash",
  tagline: "It rolls until it can't.",
  description: "Swipe a ball through a maze and it rolls until something stops it, painting every tile on the way. Cover the whole floor to finish the level. Levels without end, lava and other liquids to pour, and a treasure to uncover every five levels.",
  tags: [
    "Puzzle",
    "Casual",
    "Brain"
  ],
  status: "live",
  accent: "from-lime-300 via-green-500 to-orange-500",
  best: "best"
};

export const page: GamePage = {
  heading: "Rollsplash: roll the ball, paint the maze",
  title: "Rollsplash: Free Paint the Maze Ball Game Online",
  description: "Play Rollsplash free in your browser. Swipe a ball through a maze and paint every tile it rolls over. Endless levels, hints, keys, treasure chests and dozens of balls and liquids to unlock. Phone, tablet and PC. No download.",
  short: "Swipe the ball, paint every tile, fill the maze.",
  summary: "A sliding ball puzzle in which the ball rolls until it hits a wall and paints every tile it crosses, with endless levels.",
  genre: [
    "Puzzle",
    "Casual"
  ],
  keywords: [
    "rollsplash",
    "paint the maze",
    "ball maze game",
    "roller paint game",
    "slide to paint",
    "ball puzzle",
    "maze painting game",
    "swipe puzzle",
    "Oolo Games"
  ],
  howTo: [
    "Swipe in a direction, or press an arrow key. The ball rolls until a wall stops it.",
    "Every tile it rolls over gets painted. Paint the whole floor to finish the level.",
    "Tiles with four white studs catch the ball, but only after a run-up of at least two tiles.",
    "Roll over keys. Three of them open the treasure room, where you pick three chests.",
    "Stuck? The bulb shows arrows to follow, and the blaster paints up to six dry tiles for you.",
    "Every fifth level uncovers a treasure and usually unlocks a new ball, liquid, theme or effect."
  ],
  faq: [
    {
      q: "Is Rollsplash free?",
      a: "Yes. It runs in your browser on oolo.live, with no download and no sign-up. Coins are earned by playing and can't be bought."
    },
    {
      q: "How many levels are there?",
      a: "There is no last one you need to worry about: the game builds new mazes as you go, the same for every player. Boards grow until about level 60."
    },
    {
      q: "Can I get stuck?",
      a: "No. Every maze is built so that you can always reach the tiles that are left, whatever you did before. You can also start a level again at any time."
    },
    {
      q: "Does it work on a phone?",
      a: "Yes, upright or sideways. Swipe anywhere on the board. A long drag that turns a corner counts as two swipes."
    },
    {
      q: "What is the best score?",
      a: "The number of levels you have finished."
    },
    {
      q: "Is my progress saved?",
      a: "Yes, in your browser, even in the middle of a level. When you sign in, your level, coins and items follow you to your other devices."
    }
  ],
  share: {
    alt: "Rollsplash, a soccer ball rolling through a hedge maze and leaving a trail of glowing lava",
    title: "Rollsplash",
    subtitle: "It rolls until it can't.",
    badge: "Free ball puzzle game"
  }
};

export const seo: GameSeo = {
  kind: "Paint the maze puzzle",
  intro: [
    "Rollsplash is a maze puzzle with one rule. The ball doesn't stop where you want, it stops where it has to: at a wall, a hedge or a tile with studs. On its way it paints every tile, and the level is done when no dry tile is left.",
    "That makes every swipe a small question. The nearest dry tile is often the one you can't stop on, so you look for the wall that sends you there. It is calm, there is no clock, and the floor fills with glossy lava, honey or liquid gold while you think."
  ],
  features: [
    "Endless levels, each one checked by the game so that it can always be finished",
    "Boards that grow from a simple ring to mazes of 9 by 12 tiles",
    "28 balls, 19 animated liquids, 12 plain colors, 12 themes and 12 effects to unlock",
    "Seven hidden treasures, one for every five levels",
    "Keys, a treasure room with nine chests and a weekly cup with coin prizes",
    "Hints that show the way from wherever the ball is",
    "No clock, no lives and nothing to lose"
  ],
  tips: [
    "Look at where the ball will stop, not at what it will paint. The stops are what you really play with.",
    "Dead ends and single tiles at the edge are the hardest to reach, so plan them first and let the open floor fill by itself.",
    "Studs only catch a ball with a run-up. From the tile right next to them you roll straight over.",
    "Going back the way you came costs nothing. No move is ever wrong, only longer.",
    "Save the blaster for the end, when a few single tiles are left in awkward corners.",
    "Every tenth level charges the power cell, which gives you a free hint and a free blast."
  ],
  faq: [
    {
      q: "Do the balls and liquids change how the game plays?",
      a: "No, they only change how it looks and sounds. A gold ball rolls just as far as a soccer ball."
    },
    {
      q: "What is the weekly cup?",
      a: "A count of the levels you finish from Monday to Sunday. At 5, 15, 30 and 60 levels you can collect coins."
    }
  ]
};

export const guide: GameGuide = {
  heading: "How to fill every maze in Rollsplash",
  paragraphs: [
    "Start by finding the places where the ball can stop. In a corridor there are only two, one at each end, and in an open room there are usually fewer than you think. Every dry tile lies between two stops, so instead of asking how to get to a tile, ask which two stops it lies between and how to reach one of them. Most levels fall apart into three or four of these lines.",
    "Do the edges first. A tile in the middle of the floor gets painted by accident sooner or later, but a notch in the hedge needs a push from one exact spot. When only one of those is left, follow it backward: which stop leads into it, and which stop leads to that one? Two or three steps back you nearly always meet a place you have already been."
  ]
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "roller splat amaze ball paint maze slide ball swipe ball roll the ball painting puzzle color fill floor fill maze ball lava slime satisfying relax slide until wall ice slide puzzle roller maze";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 9998;
