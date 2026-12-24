import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 26;

export const game: GameEntry = {
  slug: "sunpane",
  title: "Sunpane",
  tagline: "Fill a line. Let the light in.",
  description:
    "An endless block puzzle. Drag glossy blocks onto an 8 by 8 board and fill a row or column to burst it into light and tumbling cubes. Streaks multiply your score, and the sky behind the board moves from first light to the northern lights. No timer: the run goes on as long as you can make room.",
  tags: ["Puzzle", "Block", "Relaxing"],
  status: "live",
  accent: "from-amber-300 via-rose-500 to-violet-600",
  best: "best",
};

export const page: GamePage = {
  heading: "Sunpane: the endless block puzzle under seven skies",
  title: "Sunpane: Free Online Block Puzzle, Endless Play",
  description: "Play Sunpane free in your browser. Drag glossy blocks onto an 8 by 8 board. Fill a whole row or column and it bursts into light and tumbling cubes, making room for more. Fill several lines at once or keep a streak going to multiply your points, up to ten times. Every few lines the sky behind the board changes, from first light through golden hour to the northern lights, and brings a Reglaze that swaps your pieces for three new ones. There is no timer and no last level: the run goes on until nothing fits. Prefer something calmer? Switch to the stained glass look in Settings. Your run and best score are saved on your device. Free, no download, no sign-up.",
  short: "Drag glossy blocks onto the board, fill rows and columns, and chase your best score through seven skies.",
  summary: "Drag glossy blocks onto the board, fill rows and columns, and chase your best score through seven skies.",
  genre: [
    "Puzzle",
    "Block puzzle",
    "Casual"
  ],
  keywords: [
    "block puzzle",
    "endless block puzzle",
    "stained glass game",
    "line clearing puzzle",
    "high score puzzle",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Drag one of the three pieces onto the board. Pieces can't be turned.",
    "Fill a whole row or column and it bursts, leaving those squares empty again.",
    "Fill two or more lines with one piece for far more points.",
    "Keep a streak going: each piece that fills a line raises your multiplier. The three lights show how many pieces you have left before it goes out.",
    "Reach a new sky to earn a Reglaze, which swaps your pieces for three new ones.",
    "On a keyboard, press 1, 2 or 3 to pick up a piece, the arrow keys to move it and Enter to set it. R is Reglaze."
  ],
  faq: [
    {
      q: "Is Sunpane free?",
      a: "Yes. Sunpane is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Does Sunpane ever end?",
      a: "There is no last level and no timer. A run ends only when none of your pieces fit and you have no Reglaze left."
    },
    {
      q: "Does Sunpane save my game?",
      a: "Yes. The board, your pieces, your score and your best score are saved in your browser, so you can close the page and carry on later."
    },
    {
      q: "Can I turn the sound off?",
      a: "Yes. Open Settings in the game to switch the music or all sound off. The game remembers your choice."
    },
    {
      q: "Can I change how Sunpane looks?",
      a: "Yes. Settings has two looks: glossy blocks and stained glass. You can switch in the middle of a run without losing anything."
    }
  ],
  share: {
    alt: "Sunpane: the endless block puzzle under seven skies",
    title: "Sunpane",
    subtitle: "Fill rows and columns with glossy blocks and let the light burst through.",
    badge: "Free block puzzle"
  }
};

export const seo: GameSeo = {
  kind: "endless block puzzle",
  intro: [
    "Sunpane is an endless block puzzle with glossy blocks and a sky that changes as you play. You get three pieces at a time and set them anywhere they fit on an 8 by 8 grid. A full row or column bursts into light and leaves room for the next pieces.",
    "Nothing hurries you, but every piece matters. Early hands are dealt kindly, so there is always an order that fits all three. As the skies go by, larger and more awkward pieces turn up and the help fades, which makes each new sky harder to reach.",
  ],
  features: [
    "Endless play with one goal: your best score",
    "Streaks that multiply your points up to ten times",
    "Seven painted skies, from first light to the northern lights",
    "Two looks to switch between: glossy blocks, or stained glass that bursts into shards",
    "Glass chimes that climb as your streak grows, over quiet music you can switch off",
    "A preview of every line a piece would fill, before you let go",
    "Seven colours, with symbols you can switch on so colour is never the only clue",
    "Touch, mouse and keyboard controls, with your run saved",
  ],
  tips: [
    "Look at all three pieces before you set the first one, and plan the order.",
    "Keep room for a 3 by 3 block. It is the piece that ends most runs.",
    "Avoid single empty squares. They are hard to fill and spoil both a row and a column.",
    "With a streak alive, spread your full lines out: one every second or third piece keeps the multiplier growing.",
    "Save a Reglaze for when nothing fits. You can hold up to three.",
  ],
  faq: [
    { q: "How is the score counted in Sunpane?", a: "Each block you set is worth 1 point. One line is worth 10, two at once 30, three 60 and four 100, all multiplied by your streak. A line of a single colour adds 50 before the multiplier, and emptying the whole board adds 300." },
    { q: "How does the streak work?", a: "Every piece that fills a line raises the streak by one. Three pieces in a row without a full line put it out." },
  ],
};

export const guide: GameGuide = {
  heading: "How to last longer in Sunpane",
  paragraphs: [
    "Space is your real score. Build from the edges and corners, where a piece has fewer open sides, and keep the middle of the board free for the big ones. Before you set a piece, ask what it leaves behind: one smooth empty area is worth much more than the same number of squares scattered about.",
    "Then learn to use the streak. It survives two pieces without a line, so you don't have to clear every turn. Get two or three lines almost full, finish one, place a piece that prepares the next, and finish that one. A double line at a streak of five is worth as much as fifteen single lines.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "blast brick grid fit drag tile endless high score";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 2_000_000;
