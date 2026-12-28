import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 98;

export const game: GameEntry = {
  slug: "jelly-stack",
  title: "Jelly Stack",
  tagline: "Drop it. Melt it. Burst it.",
  description: "A falling-block puzzle where every piece is real wobbling jelly. Drop soft pieces into a jam jar, let matching colors melt into one mass, and stretch a color from wall to wall to burst it. Fill the shake meter to rattle the jar when it gets tight, and climb the all-time leaderboard.",
  tags: [
    "Puzzle",
    "Block",
    "Arcade",
    "Physics"
  ],
  status: "live",
  accent: "from-rose-500 via-fuchsia-800 to-amber-400",
  best: "best"
};

export const page: GamePage = {
  heading: "Jelly Stack: the falling-block puzzle made of jelly",
  title: "Jelly Stack: Free Jelly Block Puzzle Online",
  description: "Play Jelly Stack free in your browser: drop wobbling jelly blocks into a jar, melt matching colors together and stretch one from wall to wall to burst it. Combos, chain reactions, a jar shake and an all-time leaderboard. No download, no sign-up.",
  short: "Drop wobbling jelly into a jar and stretch one color from wall to wall to burst it.",
  summary: "Soft jelly blocks fall into a jar. Matching colors melt together, and a mass that reaches both walls bursts.",
  genre: [
    "Puzzle",
    "Block puzzle",
    "Arcade"
  ],
  keywords: [
    "jelly stack",
    "jelly block game",
    "jelly puzzle game",
    "soft body physics game",
    "falling block puzzle",
    "squishy block game",
    "color matching puzzle",
    "endless high score game",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Move the falling jelly with the left and right arrow keys. On a phone, drag it with your finger.",
    "Press the up arrow or X to turn it, and Z to turn it back. On a phone, tap the jar.",
    "Hold the down arrow to lower it faster, or press Space to slam it down. On a phone, drag down slowly, or flick down to slam.",
    "Pieces of the same color melt together when they touch. Stretch one color from the left wall to the right wall and the whole mass bursts.",
    "Press C or tap Hold to keep a piece for later. When the shake meter is full, press E or tap Shake jar to rattle everything into place.",
    "The run ends when the jelly stays piled up at the top. Then you see your score, your best and the all-time leaderboard."
  ],
  faq: [
    {
      q: "Is Jelly Stack free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Can I play it on a phone?",
      a: "Yes. Drag to move the jelly, tap to turn it and flick down to slam it. Hold, Shake jar and Pause have their own buttons."
    },
    {
      q: "How do I get on the leaderboard?",
      a: "Sign in with Google and finish a run. Your best score of all time counts, and the end of every run shows the top players and your place."
    },
    {
      q: "Do I have to fill a whole row?",
      a: "No. One color only has to reach from the left wall to the right wall. The mass can be thin, slanted or lumpy, as long as its pieces are stuck together."
    },
    {
      q: "How many colors are there?",
      a: "Four, from the first piece on: red, orange, blue and green."
    }
  ],
  share: {
    alt: "Jelly Stack, a jam jar full of glossy red, orange, blue and green jelly blocks",
    title: "Jelly Stack",
    subtitle: "Drop it. Melt it. Burst it.",
    badge: "Free jelly block puzzle"
  }
};

export const seo: GameSeo = {
  kind: "soft-body block puzzle",
  intro: [
    "Jelly Stack is a falling-block puzzle in a jam jar. The seven block shapes are familiar, but each one is real soft jelly: it squashes when it lands, sags over an edge and leans on whatever is next to it. Two pieces of the same color stick where they touch and close up into one mass.",
    "There are no rows to fill. When a single color reaches from the left wall to the right wall, the whole mass lights up and bursts, however crooked it is. What was on top falls down, and it can join up and burst as well. Every four bursts take you up a level, where jelly falls faster and every burst is worth more."
  ],
  features: [
    "Soft-body jelly that squashes, sags, sticks and wobbles",
    "Matching colors that melt into one mass, in any shape",
    "Combos for bursts with one piece after another, and double points for chain reactions",
    "A jar shake that charges as you burst and join jelly",
    "A hold slot and a preview of the next pieces",
    "An all-time leaderboard at the end of every run, with your own place on it",
    "Drag, tap and flick controls on phones, full keyboard controls on a computer"
  ],
  tips: [
    "Build sideways. A low, wide mass bursts long before a tall one.",
    "Lay long pieces flat along the floor to start a color's bridge.",
    "Big masses pay more: every piece in a burst adds to its points.",
    "Hold a long piece for the last gap at a wall.",
    "Save the jar shake for when the pile is near the top. It presses the jelly flat and closes small gaps.",
    "Slam pieces to squash them wider. A hard landing can push jelly that last bit to the wall."
  ],
  faq: [
    {
      q: "How is the score counted in Jelly Stack?",
      a: "A burst gives 30 points for each piece in it, times your level and your combo (up to eight). A chain reaction doubles that. Joining two masses gives 20 points times your level, and slamming a piece from high up adds a few points."
    },
    {
      q: "When does Jelly Stack get harder?",
      a: "Every four bursts you go up a level. Jelly falls faster, and the next colors help you a little less often."
    }
  ]
};

export const guide: GameGuide = {
  heading: "How to burst more jelly in Jelly Stack",
  paragraphs: [
    "Think about width, not height. A color bursts as soon as one connected mass touches both walls, so two flat pieces side by side are worth more than four in a tower. Keep one color low and growing toward the walls, and use the other colors to fill the space on top without cutting it in half. If a piece fits nowhere, hold it or lay it in a corner, where it blocks the fewest bridges.",
    "The jelly itself can help. It sags into gaps and spreads when something lands on it, so a mass that stops just short of the wall may still get there after a hard slam or a jar shake. The best scores come late in a run: points grow with your level, so staying alive with a clean, low jar beats chasing one huge burst early. Bursting with one piece after another builds a combo, which multiplies the points up to eight times."
  ]
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "jelly tetris tetris tetromino soft body squishy wobbly gummy gelatin jello jam jar sticky falling fall drop block blocks stack stacking melt merge burst color colour colors colours match physics endless high score";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 100000000;
