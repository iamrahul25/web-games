import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 92;

export const game: GameEntry = {
  slug: "pick-and-mix",
  title: "Pick & Mix",
  tagline: "Swap sweets, fill the order, empty the shop.",
  description: "A match-three sweet shop with 1,000 levels in ten worlds. Line up sweets, make striped, wrapped and flying ones, and finish every order before your moves run out. No lives, no timers and nothing to buy with real money.",
  tags: [
    "Match 3",
    "Puzzle",
    "Casual"
  ],
  status: "live",
  accent: "from-pink-300 via-rose-400 to-fuchsia-700",
  levels: 1000
};

export const page: GamePage = {
  heading: "Pick & Mix: match three in a sweet shop",
  title: "Pick & Mix: Free Match 3 Game, 1,000 Levels",
  description: "Play Pick & Mix free in your browser. A match-three sweet shop with 1,000 levels in ten worlds, special sweets, 13 obstacles and four tools. No lives, no waiting, no real money. Works on phones, tablets and computers.",
  short: "Match three in a sweet shop: 1,000 levels, no lives, no waiting.",
  summary: "A match-three game in a sweet shop: swap sweets, make special ones and fill each order before the moves run out.",
  genre: [
    "Match-three",
    "Puzzle"
  ],
  keywords: [
    "pick and mix game",
    "match 3 game",
    "match three online",
    "candy matching game",
    "free match 3 no lives",
    "sweet shop game",
    "swap candies puzzle",
    "Oolo Games"
  ],
  howTo: [
    "Swap two sweets next to each other, by swiping or by tapping both. Three or more in a line clear.",
    "Finish the order at the top before you run out of moves: collect colors, scoop up jam, crack icing and more.",
    "Four in a line make a striped sweet, an L or a T a wrapped one, five in a line a gobstopper. Later a square of four makes a flying saucer.",
    "Swap two special sweets with each other for something much bigger.",
    "From level 10, clear Humbug's favorite sweet to fill him up, then tap him for three specials.",
    "On a keyboard, move with the arrows, press Enter to pick up a sweet and an arrow to swap it."
  ],
  faq: [
    {
      q: "Is Pick & Mix free?",
      a: "Yes. All 1,000 levels are free in your browser on oolo.live. The coins are earned by playing and can't be bought."
    },
    {
      q: "Are there lives or waiting times?",
      a: "No. You can try a level as often as you like, right away."
    },
    {
      q: "Can I skip a level I can't beat?",
      a: "The first level of each of the ten worlds is open from the start, and a switch in the settings opens every level."
    },
    {
      q: "How do I get three stars?",
      a: "Score more points. Moves you have left turn into specials at the end, so finishing early pays twice."
    },
    {
      q: "Is my progress saved?",
      a: "Yes, in your browser. Stars, coins and tools are also kept in your account when you sign in."
    }
  ],
  share: {
    alt: "Pick & Mix, a tray full of glossy sweets in a match-three sweet shop",
    title: "Pick & Mix",
    subtitle: "Swap sweets, fill the order, empty the shop.",
    badge: "Free, 1,000 levels"
  }
};

export const seo: GameSeo = {
  kind: "match-three puzzle",
  intro: [
    "Pick & Mix is a match-three game without the small print. There are no lives to lose, no timers to sit out and no shop that wants your card. What it does have is 1,000 levels in ten worlds, from Sherbet Shore to the Gobstopper Galaxy, and a tray of sweets that pop, roll and burst very nicely.",
    "Each level is an order to fill. At first that means collecting hearts or orange slices. Then the shelves fill up: jam to scoop, icing to crack, toffee apples to bring down, chocolate that creeps, honey that spreads, fizzers with a countdown and belts that move everything along."
  ],
  features: [
    "1,000 levels in ten worlds, in four difficulties that come in waves",
    "Striped, wrapped and flying sweets, gobstoppers, and a bigger bang for any two of them together",
    "13 obstacles that arrive a few at a time, each one explained",
    "Humbug, who drops three specials when he is full of his favorite sweet",
    "Four tools, three starting boosts and free specials for a winning streak",
    "No lives, no waiting and nothing for real money",
    "Swipe, tap or play with the keyboard, upright or sideways"
  ],
  tips: [
    "Look at the order first and the points second. A big chain that doesn't touch the goal is a wasted move.",
    "Match low on the board when nothing else is urgent. Everything above falls, and falling sweets make matches for free.",
    "Keep two specials until they are next to each other. Swapped together they do far more than one after the other.",
    "A gobstopper swapped with a striped sweet stripes every sweet of that color. It is worth a few moves of preparation.",
    "Deal with chocolate at once. It takes one more sweet on every turn you leave it alone.",
    "Save the tongs for the last move or two. They swap any two neighbors, match or not, and cost no move."
  ],
  faq: [
    {
      q: "What happens when I run out of moves?",
      a: "You can add five moves for coins, or try again for nothing."
    },
    {
      q: "What are the coins for?",
      a: "Tools, starting boosts and extra moves. You earn them by winning levels, from the daily treat and from the star jar."
    },
    {
      q: "Which levels are the hardest?",
      a: "The ones marked Jawbreaker. They turn up more often in the later worlds, and never two in a row until the very end."
    }
  ]
};

export const guide: GameGuide = {
  heading: "How to win a hard level",
  paragraphs: [
    "Before the first swap, find the part of the board that will hold you up. It is usually a corner behind icing, a column that a toffee apple has to come down, or jam in a place where sweets hardly fall. Spend your first moves there, while the board is still full of choices. Points come by themselves later; the blocked corner doesn't.",
    "Then think in specials rather than in matches. A striped sweet made in the right row clears it from end to end, and a flying saucer picks what you need most by itself. If you have the choice between clearing three sweets now and setting up four for the next move, set up the four. And if the level still won't give in, use the boosts before you start: they are earned quickly, and they sit on the board from the first move."
  ]
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "candy crush, homescapes, bejeweled, jewel, candy, sweets, gems, swap, connect three, no lives";
