import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 55;

export const game: GameEntry = {
  slug: "sticker-slide",
  title: "Sticker Slide",
  tagline: "Slide the tiles. Collect the stickers.",
  description:
    "A sliding picture puzzle with cute stickers: slide numbered tiles into their slots to finish each picture and add it to your sticker book. Shaped boards, spare parking slots, frozen tiles, rail tiles and tiles without numbers across five chapters. 50 levels from easy to very hard.",
  tags: ["Puzzle", "Brain", "Relaxing"],
  status: "live",
  accent: "from-pink-300 via-rose-400 to-fuchsia-500",
  levels: 50,
};

export const page: GamePage = {
  heading: "Sticker Slide: slide the tiles, collect the stickers",
  title: "Sticker Slide: Sliding Picture Tile Puzzle",
  description: "A sliding picture puzzle with 50 levels and 50 cute stickers to collect. Slide the numbered tiles into their matching slots to finish each sticker, park tiles in spare slots, work around frozen tiles and rail tiles, and match tiles without numbers by their picture. Five chapters from Cozy Critters to Dreamland, from very easy to very hard. Free in your browser.",
  short: "Slide the numbered tiles into place to finish each cute sticker. 50 levels from easy to very hard.",
  summary: "Slide the numbered tiles into place to finish each cute sticker. 50 levels from easy to very hard.",
  genre: [
    "Puzzle",
    "Brain",
    "Relaxing"
  ],
  keywords: [
    "sliding puzzle",
    "slide puzzle",
    "15 puzzle",
    "picture puzzle",
    "tile puzzle",
    "sticker game",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Tap a tile next to an empty slot to slide it in, or drag it. Tap a tile further along a line to push the whole row.",
    "Every tile has a number. Slide each one into the slot with the same number to finish the sticker.",
    "The + slots outside the picture are spare parking spots. Use them to make room, then empty them again.",
    "Frozen tiles never move. Tiles with arrows only slide along their rail.",
    "Tiles with a ? have no number: hold Peek (or the P key) to see the finished sticker and match them by picture.",
    "Finish close to the best move count for three stars. Three stars also earn a new hint."
  ],
  faq: [
    {
      q: "Is Sticker Slide free?",
      a: "Yes. Sticker Slide is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Is there an undo?",
      a: "Yes. Undo takes back as many moves as you like, and Restart puts the level back to the start."
    },
    {
      q: "Does Sticker Slide save my progress?",
      a: "Yes. Your sticker book, stars, best move counts and hints are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Sticker Slide: slide the tiles, collect the stickers",
    title: "Sticker Slide",
    subtitle: "Slide the numbered tiles into place and collect 50 cute stickers. Easy to very hard.",
    badge: "Free sliding picture puzzle"
  }
};

export const seo: GameSeo = {
  kind: "sliding picture tile puzzle",
  intro: [
    "Sticker Slide is a sliding tile puzzle with a sticker book to fill. Each level is a cute sticker, a honey bear, a sprinkle donut, a sea turtle or a baby dragon, cut into numbered tiles and shuffled on the board. Slide a tile into an empty slot next to it, and keep going until every tile sits in the slot with its own number.",
    "The boards grow from a tiny two-by-two warm-up to six-by-six puzzles in odd shapes. Spare parking slots outside the picture give you room to shuffle, frozen tiles never move, rail tiles only slide one way, and in the last chapter some tiles have no number at all, so you match them by the picture. Every level is scrambled with legal moves and solved by a computer to set its three-star target.",
  ],
  features: [
    "50 levels in five chapters: Cozy Critters, Sweet Treats, Garden Party, Ocean Dreams and Dreamland",
    "Fifty hand-drawn cute stickers to collect in your sticker book",
    "Tap or drag tiles; tap a tile further down a line to push the whole row",
    "Shaped boards, spare parking slots, frozen tiles, rail tiles and tiles without numbers",
    "Undo, restart, hold-to-peek at the finished picture, and hints that show the next best move",
    "Three stars for finishing near the best possible move count, and a music box tune",
  ],
  tips: [
    "Finish the top row first, then the left column, and work your way towards the bottom-right corner.",
    "Park a tile in a spare + slot to free up a stuck corner, but bring it back: the sticker is not done until every spare slot is empty.",
    "A rail tile can only slide along its arrows, so plan the other tiles around it.",
    "On the last chapter, hold Peek to see where a tile without a number belongs.",
    "Hints are limited. Earn a new one every time you get three stars on a level.",
  ],
  faq: [
    { q: "What kind of game is Sticker Slide?", a: "It is a sliding tile puzzle, like the classic 15 puzzle, with picture tiles, shaped boards and a sticker book to collect." },
    { q: "Can every level be solved?", a: "Yes. Every level is scrambled only with legal moves from the finished picture and then solved by a computer to set its par." },
  ],
};

export const guide: GameGuide = {
  heading: "A sliding puzzle with something to collect",
  paragraphs: [
    "Classic sliding puzzles give you one picture and a single empty square. Sticker Slide keeps that satisfying shuffle and adds a reason to play the next one: every solved board puts a new sticker in your book, across five themed chapters from Cozy Critters to Dreamland.",
    "The method that works on any size is to lock in the outside first. Solve a row, stop touching it, then solve a column, and the puzzle that remains is smaller every time. Parking slots and odd board shapes change the details, but not the idea.",
  ],
};
