import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 94;

export const game: GameEntry = {
  slug: "slackwater",
  title: "Slackwater",
  tagline: "Every time you step, everything else steps too.",
  description: "The sea has stopped moving and the drowned city stands dry. Guide Tamsin Orr along the lines cut in its floors and walls, past herons, crabs and millstones that move only when she does. 120 boards in six worlds, no timers, and any number of moves back.",
  tags: [
    "Puzzle",
    "Adventure",
    "3D"
  ],
  status: "live",
  accent: "from-teal-700 via-cyan-500 to-amber-100",
  levels: 120,
  sideways: true
};

export const page: GamePage = {
  heading: "Slackwater: a turn-based 3D puzzle adventure",
  title: "Slackwater: Free Turn-Based 3D Puzzle Adventure",
  description: "Play Slackwater free in your browser. A turn-based puzzle adventure on carved stone: 120 boards in six worlds, creatures that move only when you do, exact hints and hidden bottles that tell the story. For phones, tablets and computers. No download.",
  short: "Step, and everything else steps too. 120 boards on carved stone.",
  summary: "A turn-based 3D puzzle adventure with 120 boards in six worlds of a drowned city.",
  genre: [
    "Puzzle",
    "Adventure"
  ],
  keywords: [
    "slackwater game",
    "turn based puzzle game",
    "isometric puzzle game",
    "puzzle adventure online",
    "step by step puzzle",
    "3d puzzle browser game",
    "relaxing puzzle adventure",
    "Oolo Games"
  ],
  howTo: [
    "Move along the lines on the stone: swipe, click the next node, or use the arrow keys or WASD.",
    "Everything else moves only when you do. Look at where each creature is going before you take a step.",
    "Come at a heron from the side or from behind. It strikes the node in front of it.",
    "Stand on a lever, valve or bell and tap its button, or press Space. With a harpoon in hand, tap a marked creature to throw.",
    "Take back any number of moves with Z, start again with R, and ask for the next right step with H.",
    "Finish a board for two stars, or by the shortest way there is for three. Look around for bottles as you go."
  ],
  faq: [
    {
      q: "Is there a timer?",
      a: "No. Nothing moves until you do, so you can think as long as you like."
    },
    {
      q: "What if I get stuck on a board?",
      a: "The hint always knows a right next step, and it tells you when there is no way out any more and how many moves to take back. \"Show me the way\" in the pause menu plays the whole answer, for one star."
    },
    {
      q: "What are the bottles for?",
      a: "There are 60 hidden in the scenery, ten in each world. Each holds a line of the story, and they unlock five coats for Tamsin."
    },
    {
      q: "Can I play it on a phone?",
      a: "Yes, in a wide picture. Hold the phone upright and the game turns itself, so you turn the phone sideways to play."
    },
    {
      q: "Is my progress saved?",
      a: "Yes, in your browser. Stars, bottles and your coat also go to your account when you sign in."
    }
  ],
  share: {
    alt: "Slackwater, a tide-reader on the carved stone of a drowned city",
    title: "Slackwater",
    subtitle: "Every time you step, everything else steps too.",
    badge: "Free, 120 boards"
  }
};

export const seo: GameSeo = {
  kind: "turn-based 3D puzzle adventure",
  intro: [
    "Sixty days without a tide. The boats at Harrow Quay lie on their sides in the mud, and where the sea pulled back there are steps. Slackwater follows Tamsin Orr, who reads tides for a living, down into the old city to see what is holding this one. The places are small, carved from stone and drawn in clean, flat color, and each is a puzzle you walk through.",
    "The rule never changes: one step for you, one step for everything else. A crab paces its line, a hound copies your footsteps, a millstone rolls on whatever is in its way. Because nothing is random and nothing is hurried, every board can be worked out by looking at it, and every mistake can be taken back."
  ],
  features: [
    "120 boards in six worlds, each world with its own place, colors and music",
    "More than 20 mechanics, each taught on the first board that has it",
    "Creatures and machines that move only when you do",
    "Unlimited moves back, and hints that know the exact answer",
    "60 hidden bottles with the city's own story, and five coats to earn",
    "The shortest answer is known for every board: find it for three stars",
    "Four picture settings, for old phones and large screens"
  ],
  tips: [
    "Count before you walk. If a crab is on your node when you arrive, take a step back and forth first to change the beat.",
    "A creature can stand on a plate for you. If a platform goes back as soon as you step off its plate, look for a crab to do the job.",
    "A hound follows your exact footsteps, one step behind. Don't turn around, and lead it over a cracked slab.",
    "When the shortest number is higher than the way looks, the board wants a detour. Ask what has to be moved, taken or lured away first.",
    "The big animal marks a row and strikes it two moves later. Stand where you want it to hit, then leave.",
    "Look at the edges of the scenery. Bottles glint where the path doesn't go, and the board map shows which boards still hide one."
  ],
  faq: [
    {
      q: "How long is Slackwater?",
      a: "The shortest answers to all 120 boards add up to 2,883 moves, if you already know every one of them. Finding them takes a good deal longer."
    },
    {
      q: "Does it get hard?",
      a: "Yes, slowly. The first boards take five to ten moves and teach one thing each. The last world combines everything, with answers of 30 moves and more."
    },
    {
      q: "Do I have to find the shortest way?",
      a: "No. Any way out opens the next board. The shortest one is there for the third star."
    }
  ]
};

export const guide: GameGuide = {
  heading: "How to read a board",
  paragraphs: [
    "Start at the way out and walk backward in your head. The last few steps usually leave no choice, and that tells you what has to be true when you get there: a platform up, the water low, a heron gone. Then find the one thing on the board that can make it so. Most boards are built around a single surprise, and the note under the board's name is a fair hint at it.",
    "When a plan fails by one step, don't throw it away. Time is counted in moves here, so being one early or one late is a small, separate problem: look for a dead end where you can step in and out, or a second way around that is one node longer. And if you want the third star, finish first. The map remembers your moves and shows the shortest number, and the gap between the two is often just one of those detours."
  ]
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "lara croft go, hitman go, monument valley, tide, isometric, heron, tamsin, square enix, step puzzle, atmospheric";
