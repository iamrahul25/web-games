import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 90;

export const game: GameEntry = {
  slug: "knock-on",
  title: "Knock-On",
  tagline: "Set the pieces. Push once. Ring the bell.",
  description: "A 3D domino puzzle. Fill the gaps in the chain with dominoes, corners, rollers, bombs and parrots, then give it one push and watch it run to the bell. 100 levels in ten chapters, with 13 pieces to place and new obstacles all the way through.",
  tags: [
    "Puzzle",
    "3D",
    "Brain"
  ],
  status: "live",
  accent: "from-teal-200 via-amber-300 to-rose-500",
  levels: 100
};

export const page: GamePage = {
  heading: "Knock-On: the domino chain-reaction puzzle",
  title: "Knock-On: Free 3D Domino Chain Reaction Puzzle",
  description: "Play Knock-On free in your browser. Place dominoes, corners, rollers and bombs, push once and ring the bell. 100 chain-reaction levels in ten chapters with 13 pieces. Works on phones, tablets and computers. No download.",
  short: "Build a domino chain, push once and ring the bell. 100 levels.",
  summary: "A 3D puzzle: place the pieces from your tray so that one push starts a domino chain that rings every bell.",
  genre: [
    "Puzzle",
    "Logic"
  ],
  keywords: [
    "knock-on game",
    "domino puzzle",
    "domino chain reaction game",
    "3d domino game online",
    "falling dominoes puzzle",
    "chain reaction puzzle",
    "free brain game",
    "Oolo Games"
  ],
  howTo: [
    "Drag pieces from your tray onto the board, or tap a piece and then a square.",
    "Tap a placed piece to turn it. Drag it back to the tray to take it off, or hold it over another piece to swap the two.",
    "Press Push. The red starter falls, and the chain runs as far as your pieces carry it.",
    "Every bell has to ring, and no fishbowl may break.",
    "Solve it on the first push for three pips, within three pushes for two, and after that for one. A hint limits the level to two.",
    "On a keyboard: arrows move, 1 to 9 pick a piece, Enter places, R turns, Space pushes, Z undoes, H hints."
  ],
  faq: [
    {
      q: "Is Knock-On free?",
      a: "Yes. All 100 levels are free in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "What if I am stuck on a level?",
      a: "Three unsolved levels are open at any time, so you can go on and come back. A hint places one correct piece."
    },
    {
      q: "How do I get three pips?",
      a: "Solve the level with your first push and without a hint. You can play any solved level again to get the missing ones."
    },
    {
      q: "Does it work on a phone?",
      a: "Yes, upright or sideways. Drag pieces with a finger; the board shows where the piece will stand."
    },
    {
      q: "Is my progress saved?",
      a: "Yes, in your browser, and in your account when you sign in."
    }
  ],
  share: {
    alt: "Knock-On, a chain of falling dominoes on its way to a golden bell",
    title: "Knock-On",
    subtitle: "Set the pieces. Push once. Ring the bell.",
    badge: "Free, 100 levels"
  }
};

export const seo: GameSeo = {
  kind: "domino chain-reaction puzzle",
  intro: [
    "Knock-On is a puzzle about cause and effect. Each board has a red starter, one or more bells, and squares in between that you have to fill with the pieces in your tray. You get as much time as you like to set them up. Then you push once, and the chain either reaches the bell or shows you exactly where it stopped.",
    "It begins with plain dominoes and corners. Every chapter then adds something: tall dominoes that jump a gap, slants that change lane, splitters for two bells, rollers, hammers and bombs, tin phones on a string, sleepers that fall two beats late, and a parrot that copies whatever hits it. The last chapter uses everything at once."
  ],
  features: [
    "100 levels in ten chapters, each with a tested answer",
    "13 pieces to place, from corners and rollers to tin phones and parrots",
    "Gaps, pillars, cracked pots, fishbowls, padlocks, tickers and crates in the way",
    "A chain that falls in full 3D, with a marker on the spot where it stopped",
    "Three unsolved levels open at any time, so one hard level never blocks you",
    "Hints that build on what you have already placed",
    "Mouse, touch and full keyboard control"
  ],
  tips: [
    "Work backward from the bell. The last piece has to fall toward it, which usually leaves only one or two options.",
    "Look at the special pieces in the tray first. A roller or a splitter fits in far fewer places than a plain domino.",
    "A tall domino lands two squares away. Use it to clear a gap or a fishbowl, and keep the square in between empty.",
    "A roller goes on until something stops it. Check what is at the end of its lane before you place one.",
    "When something needs two hits on the same beat, count the squares on both branches. They have to be equally long.",
    "Failed pushes only cost pips. If you can't see the answer, push to find out where the chain breaks, solve it, and replay for three."
  ],
  faq: [
    {
      q: "Can a level have more than one answer?",
      a: "Some do. Any setup that rings every bell and leaves the fishbowls whole counts."
    },
    {
      q: "Do I have to use every piece?",
      a: "No. Quite a few levels give you more pieces than you need."
    },
    {
      q: "Is there a time limit?",
      a: "No. Nothing moves until you push."
    }
  ]
};

export const guide: GameGuide = {
  heading: "How to plan a domino chain",
  paragraphs: [
    "Think in beats. Every piece that falls strikes its next square one beat later, so a chain is not only a route but also a schedule. In the early chapters that hardly matters. From the tickers on it is everything: a ticker only falls when it is hit on a lit beat, and a crate only tips when two hits arrive together. If your chain is right but a beat too early, look for a longer way round or put a sleeper in it.",
    "Fixed pieces, the ones that stand on a dark plate, are the best clues on the board. The designer could not move them, so the chain has to pass through them in the direction they face. Join those first and let the loose pieces fill what is left. A corner in the tray almost always belongs on a square where the lane simply cannot go on."
  ]
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "domino, dominoes, chain reaction, rube goldberg, falling blocks, incredible machine, toppling, push, bell";
