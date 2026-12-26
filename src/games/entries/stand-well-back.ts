import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 95;

export const game: GameEntry = {
  slug: "stand-well-back",
  title: "Stand Well Back",
  tagline: "Pinball that builds fireworks.",
  description: "A pinball table on a barge in the harbor. Targets, lanes and ramps pack colored stars into a shell, and the mortar in the middle launches exactly the shell you packed. After the last ball, every firework of the night goes up again in one grand finale, and you keep the photograph.",
  tags: [
    "Arcade",
    "3D",
    "Satisfying"
  ],
  status: "live",
  accent: "from-indigo-950 via-red-600 to-amber-300",
  best: "best"
};

export const page: GamePage = {
  heading: "Stand Well Back: pinball that builds fireworks",
  title: "Stand Well Back: Free 3D Pinball With Fireworks",
  description: "Play Stand Well Back free in your browser: 3D pinball that packs and launches fireworks. 24 fireworks to make, 18 kits, four venues, a new show every night and a grand finale you can photograph. For phones, tablets and computers. No download.",
  short: "Pack a shell, hit the mortar, light up the harbor.",
  summary: "A 3D pinball game in which every shot packs stars into a firework, which the table then launches.",
  genre: [
    "Arcade",
    "Pinball"
  ],
  keywords: [
    "stand well back game",
    "fireworks pinball",
    "3d pinball online",
    "free pinball game",
    "pinball browser game",
    "fireworks game",
    "pinball on phone",
    "Oolo Games"
  ],
  howTo: [
    "Hold Space, or anywhere on a touch screen, and let go to launch the ball. The glowing band is the skill shot.",
    "Flip with Z and /, the arrow keys, or a tap on the left or right half of the screen.",
    "Hit anything with a lit arrow to pack a star. A shell holds five, and matching colors make better fireworks.",
    "Hit the mortar in the middle to launch the shell you have packed. The first of each kind in a show pays double.",
    "Good shells draw a crowd, which multiplies everything by up to ten. Lose the ball and your shell is spoiled.",
    "Choose one of three kits before each ball. After every few shells a barrage starts: three balls, and every hit is a firework."
  ],
  faq: [
    {
      q: "How is a firework made?",
      a: "By the stars in the shell. Five slots are read like a poker hand: a pair, three of a color, two pairs, all five colors. There are 24 kinds, from the squib to The Works."
    },
    {
      q: "What happens after the last ball?",
      a: "The grand finale. Every firework you launched goes up again in time with a brass band, and you get a long-exposure photograph of it to keep."
    },
    {
      q: "How do I unlock more?",
      a: "Fill orders for stamps. Stamps raise your rank, and ranks open kits, venues and balls."
    },
    {
      q: "Can I play it on a phone?",
      a: "Yes, held upright or sideways. Tap the left and right half for the flippers, and swipe up to nudge."
    },
    {
      q: "Is my progress saved?",
      a: "Yes, in your browser. Orders, ranks, the album and your best shows also go to your account when you sign in. Photos stay on the device."
    }
  ],
  share: {
    alt: "Stand Well Back, a pinball table that launches fireworks",
    title: "Stand Well Back",
    subtitle: "Pinball that builds fireworks.",
    badge: "Free, no download"
  }
};

export const seo: GameSeo = {
  kind: "3D fireworks pinball game",
  intro: [
    "Stand Well Back is one pinball table with one big idea: everything you hit goes into a firework. The red targets pack red stars, the wheel packs gold, the top lanes white. When you like what you have, send the ball into the mortar in the middle, and the shell bursts over the harbor just as you packed it, with rings, willow tails and crackle if you earned them.",
    "That makes every ball a small gamble. Launch now for a modest Posy, or go for a fifth star and risk losing the lot down the middle. The crowd on the quay grows with every good shell and multiplies your score, and when the last ball drains the whole night goes up once more while the band plays."
  ],
  features: [
    "24 fireworks to make, each with its own burst, kept in an album",
    "18 kits to choose from between balls, from a middle post to a third flipper",
    "Four venues with house rules and their own closing tune",
    "48 orders, 15 ranks and eight balls to earn",
    "Tonight's show: the same table for everyone, new every day",
    "A grand finale and a photograph after every show, and up to twelve photos to keep",
    "Real physics at 1,000 steps a second, with nudging and tilt"
  ],
  tips: [
    "Hold the flipper up and let the ball roll to a stop on it. A ball you control hits what you aim at.",
    "Don't wait for five stars every time. Three matching ones already pay as much as four different colors, and they pay nothing until they are launched.",
    "Bumpers and the wheel add powder. A bigger shell multiplies whatever is in it, so visit the bumpers just before you launch.",
    "Both ramps in a row split the stars and double the shell. Shoot the left one, then the right.",
    "New kinds pay double and bring more people. Start a show with a few different small shells, and go for the large ones once the quay is full.",
    "In a barrage, three hits load the mortar. Send the next ball straight up the middle for a salvo."
  ],
  faq: [
    {
      q: "What can I do when the ball heads for the gap?",
      a: "Nudge the table with Up, X or the period key, or swipe up. Shove it too often and it tilts, and the flippers stop until the ball is gone."
    },
    {
      q: "What does the crowd do?",
      a: "It is your multiplier, from one to ten. It grows with good and new shells and shrinks when you lose a ball. A big enough crowd also earns an extra ball once a show."
    },
    {
      q: "Does it run on an older device?",
      a: "Usually. Graphics adjust themselves to the speed of your device, and you can also set them to low yourself."
    }
  ]
};

export const guide: GameGuide = {
  heading: "Pack or launch?",
  paragraphs: [
    "A shell is worth more in three ways, and they multiply: the hand of stars, the size, and the effects. The hand is the slow part, because each star needs a shot. Size is nearly free, since every bumper adds powder. Effects are single shots with a big return: a ramp is worth half as much again, both in a row are worth double. So with three stars in the shell, a ramp on the way to the mortar is often better than a fourth star.",
    "Then there is the crowd. It multiplies every shell after it, so the order of the night matters: start with quick, different shells while they are new and pay double, let the crowd grow, and save the patient five-star hands for a full quay. The kits push the same way. Dry Matches and Loyal Crowd protect what you have built, Matched Pair and Purist reward one great shell. Choose for the show you are having, not for the one you planned."
  ]
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "flipper, fireworks, arcade table, pinball fx, space cadet, 4th of july, new year, sparkler, rockets";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 1000000000;
