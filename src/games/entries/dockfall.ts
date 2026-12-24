import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 70;

export const game: GameEntry = {
  slug: "dockfall",
  title: "Dockfall",
  tagline: "Stack the cargo. Send the ship.",
  description:
    "A falling-block puzzle at a container port. The crane lowers cargo into the hold: turn it, slide it and drop it so whole rows fill up. Every full row is lifted onto the ship, ten rows send it to sea, and the next one is faster. Play Endless, race through 40 rows, score all you can in two minutes, or stack in Calm water, where nothing speeds up and you can't lose.",
  tags: ["Puzzle", "Block", "Arcade", "Classic"],
  status: "live",
  accent: "from-amber-300 via-rose-500 to-indigo-700",
  best: "best.endless", // the other modes keep their own bests
};

export const page: GamePage = {
  heading: "Dockfall: the falling-block puzzle at the docks",
  title: "Dockfall: Free Falling Block Puzzle Online",
  description: "Play Dockfall free in your browser: turn and drop falling cargo, fill whole rows and load the ship. Endless, a 40-row race, a two-minute score run and a calm mode you can't lose. Works on phones with swipes or buttons. No download, no sign-up.",
  short: "Turn and drop falling cargo, fill whole rows and load the ship.",
  summary: "Turn and drop falling cargo to fill whole rows. Every row is lifted onto the ship, and ten rows send it to sea.",
  genre: [
    "Puzzle",
    "Block puzzle",
    "Arcade"
  ],
  keywords: [
    "dockfall",
    "falling block game",
    "falling block puzzle",
    "block stacking game",
    "line clearing game",
    "classic block game online",
    "40 line sprint",
    "relaxing block puzzle",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Move the falling piece with the left and right arrow keys. On a phone, slide your finger left or right.",
    "Press the up arrow or X to turn it right, and Z to turn it left. On a phone, tap.",
    "Hold the down arrow to lower it faster, or press Space to drop it at once. On a phone, slide down or flick down.",
    "Press C or Shift to put a piece in Hold and take it back later. On a phone, flick up.",
    "Fill a row from wall to wall and it is lifted onto the ship. Fill up to four at once for far more points.",
    "Ten rows fill a ship and take you to the next level. The run ends when the cargo piles up over the top."
  ],
  faq: [
    {
      q: "Is Dockfall free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Can I play it on a phone?",
      a: "Yes, upright or sideways. Play with swipes, or switch to on-screen buttons in Settings."
    },
    {
      q: "What modes are there?",
      a: "Endless gets faster with every ship. Rush order is a race through 40 rows. High tide gives you two minutes for your best score. Calm water never speeds up, and when the hold is full it makes room instead of ending the run."
    },
    {
      q: "Can I stop and carry on later?",
      a: "Yes. Endless and Calm water runs are saved in your browser after every piece. Choose Continue on the title screen."
    },
    {
      q: "Which score counts on my profile?",
      a: "Your best Endless score. Rush order, High tide and Calm water keep their own bests on the title screen."
    },
    {
      q: "The keys feel too slow or too fast. Can I change that?",
      a: "Yes. Settings has the delay before a held key repeats and how fast it repeats after that."
    }
  ],
  share: {
    alt: "Dockfall, a falling-block puzzle where cargo containers fill the hold of a ship at sunset",
    title: "Dockfall",
    subtitle: "Stack the cargo. Send the ship.",
    badge: "Free falling-block puzzle"
  }
};

export const seo: GameSeo = {
  kind: "falling-block puzzle",
  intro: [
    "Dockfall is a falling-block puzzle set in a container port. A crane lowers cargo into the hold of a ship, one piece at a time. You turn it, slide it sideways and drop it, and whenever a row is filled from wall to wall it is lifted out and flies onto the deck.",
    "Ten rows fill a ship. She sounds her horn and sails, the light over the harbour changes, and the next ship wants loading a little faster. The run ends when the cargo piles up over the top.",
  ],
  features: [
    "Endless play that speeds up with every ship, from any starting level up to 15",
    "Rush order: clear 40 rows against the clock",
    "High tide: the best score you can make in two minutes",
    "Calm water: a slow mode that never speeds up and can't be lost",
    "A Hold slot, a list of the next pieces and an outline that shows where a piece will land",
    "Eight skies over the harbour, from first light to the northern lights",
    "Swipe controls or on-screen buttons on phones, and full keyboard controls on a computer",
    "A mark on every piece, so colour is never the only clue",
  ],
  tips: [
    "Keep the stack flat. It leaves a place for every piece.",
    "Leave one side column open and save a long container for it: four rows at once is worth 800, a single row 100.",
    "Don't cover empty cells. A hole can't be filled until the rows above it are gone.",
    "Use Hold for a long container you don't need yet, or a piece that would spoil your stack.",
    "A piece that has landed can still be slid and turned for a moment. Use it to tuck pieces under an edge.",
    "Two four-row clears in a row score half as much again, so finish one and start the next.",
  ],
  faq: [
    { q: "How is the score counted in Dockfall?", a: "One row is worth 100, two at once 300, three 500 and four 800, times your level in Endless. Clearing rows with piece after piece adds a growing combo bonus, dropping pieces earns a little more, and emptying the whole hold earns a big bonus." },
    { q: "When does Dockfall get faster?", a: "In Endless, every ten rows. The ship is full, sails away, and you go up a level. The other modes keep one speed." },
  ],
};

export const guide: GameGuide = {
  heading: "How to stack longer in Dockfall",
  paragraphs: [
    "Keep the top of the stack flat. A flat top takes almost any piece, while towers and deep gaps wait for one that may be a while coming. Leave one column open at the side, usually the right, and build the other nine up four rows high. Then stand a long container in the gap and all four rows go at once, for eight times the points of a single row.",
    "Most runs end because of holes, not speed. Before you drop a piece, look at what it covers: an empty cell under a container can't be filled until everything above it is gone. If nothing fits well, put the piece in Hold and take the next one, and read the Next list so you always know where the piece after this one will go. When the stack gets high, forget the big clears and take any row you can.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "tetris tetromino falling fall drop brick bricks row rows line lines stack stacking container containers cargo crate crane harbour harbor port dock ship retro endless high score sprint timed relaxing";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 20_000_000;
