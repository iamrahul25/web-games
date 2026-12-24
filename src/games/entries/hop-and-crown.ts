import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 17;

export const game: GameEntry = {
  slug: "hop-and-crown",
  title: "Hop & Crown",
  tagline: "Checkers. Jump them all. Wear the crown.",
  description:
    "Checkers, also called draughts, against five bots: Easy, Medium, Hard, Elite and Echo, who adapts to how well you play. Jumps are compulsory and chain into multi-jumps, and a piece that reaches the far row is crowned a king. Choose classic or flying kings and one of six boards, from plum to classic black and white. Undo, hints, a move book and saved games included.",
  tags: ["Board", "Strategy", "Classic"],
  status: "live",
  accent: "from-rose-200 via-pink-700 to-amber-500",
  levels: 5,
};

export const page: GamePage = {
  heading: "Hop & Crown: checkers against the computer",
  title: "Checkers Online vs Computer: Hop & Crown, Free",
  description: "Play checkers (draughts) free against the computer. Five bots from Easy to Elite plus one that adapts to you, classic or flying kings, hints, undo and six boards including classic black and white. No download, no sign-up.",
  short: "Play checkers against five bots, from Easy to Elite and one that adapts to you.",
  summary: "Play checkers against five bots, from Easy to Elite and one that adapts to you.",
  genre: [
    "Board",
    "Strategy",
    "Classic"
  ],
  keywords: [
    "checkers",
    "checkers online",
    "play checkers",
    "checkers vs computer",
    "draughts",
    "draughts online",
    "free checkers game",
    "flying kings checkers",
    "black and white checkers",
    "Oolo Games"
  ],
  howTo: [
    "Choose a bot, the rule for kings, who moves first and a board, then press Play.",
    "Tap a piece and then a glowing square, or drag the piece there. Pieces move one square diagonally forward.",
    "Jump over an enemy piece to the empty square behind it to capture it. If you can jump, you must.",
    "If the same piece can jump again from where it lands, keep going.",
    "Reach the far row and your piece becomes a king, which also moves and jumps backward.",
    "Take all of the bot's pieces, or leave it without a move, to win."
  ],
  faq: [
    {
      q: "Is this checkers game free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Are checkers and draughts the same game?",
      a: "Yes. Checkers is the American name and draughts the British one. The classic setting follows those rules, on 8 by 8 squares with 12 pieces each."
    },
    {
      q: "Do I have to capture?",
      a: "Yes. When a jump is possible you must take one, and the pieces that can jump are marked with a ring. If there are several jumps, you choose."
    },
    {
      q: "What does Adaptive mean?",
      a: "The Adaptive bot, Echo, watches how good your moves are and who wins. It starts gently, gets stronger as you do and eases off after losses."
    },
    {
      q: "Can I play on a black and white board?",
      a: "Yes. Pick the last board in the New game window or in Settings for classic black and white. There are five colour boards too."
    },
    {
      q: "Is my game saved if I leave?",
      a: "Yes. The game is saved in your browser after every move, and you carry on where you stopped."
    }
  ],
  share: {
    alt: "Hop & Crown, a checkers game against computer bots",
    title: "Hop & Crown",
    subtitle: "Checkers. Jump them all. Wear the crown.",
    badge: "Free checkers game"
  }
};

export const seo: GameSeo = {
  kind: "checkers (draughts) game against the computer",
  intro: [
    "Hop & Crown is checkers, known as draughts in Britain, on the usual board of 8 by 8 squares with 12 pieces a side. Pieces step diagonally forward and capture by jumping. If you can jump, you must, and one jump can lead straight to the next. A piece that reaches the far row becomes a king and may also move backward. You win by taking every enemy piece or leaving the bot without a move.",
    "Five bots sit across the board. Pebble is gentle, Juno grabs what you leave open, Rook reads combinations and Vesper looks as far ahead as time allows. Echo adapts: it watches your moves and results and plays just above your level. Your game is saved after every move, so you can leave and come back.",
  ],
  features: [
    "Five bots: Easy, Medium, Hard, Elite and an Adaptive one that follows how well you play",
    "Two rule sets: classic kings that step one square, or flying kings that cross the board",
    "Six boards: Plum, Walnut, Lagoon, Midnight, Candy and Classic black and white",
    "Hints, undo, fast moves and sound, all of them optional",
    "A move book that lists every turn in standard square numbers",
    "Up to three stars for each bot, plus win streaks and statistics",
    "Tap or drag on phones, tablets and computers, in light and dark mode",
  ],
  tips: [
    "Check for jumps first. The bot must take what you offer, and so must you.",
    "Keep your back row in place early on. It stops enemy kings.",
    "Move pieces side by side, so nothing can land behind them.",
    "Ahead by a piece? Trade one for one whenever you can.",
    "Hunt with two kings together. One king alone rarely catches another.",
  ],
  faq: [
    { q: "What are flying kings?", a: "A rule used in many countries. A flying king moves any distance along a free diagonal and can capture from afar. In this rule set ordinary pieces may also capture backward." },
    { q: "When is a game a draw?", a: "When the same position comes up three times, or after 40 moves by each side with no capture and no ordinary piece moved." },
    { q: "How do I earn stars?", a: "One star for your first win against a bot, two for three wins and all three for ten wins." },
    { q: "Do I have to take the most pieces?", a: "No. If several jumps are open, you choose any of them, but you must finish the one you start." },
  ],
};

export const guide: GameGuide = {
  heading: "How to win more games of checkers",
  paragraphs: [
    "Because jumps are compulsory, every piece you offer is an order. Before each move, look at which jumps it opens for the bot and where its piece would land. Giving up one piece is a good trade when it drags an enemy piece to a square from which you can jump two. The same rule works against you, so be suspicious of a free piece.",
    "Keep your back row at home as long as you can, because a full back row stops the bot from crowning. Move your pieces in pairs, so that the square behind each one is covered, and head for the middle, where a piece has two ways forward. Pieces on the edge cannot be jumped but have only one. Once you are ahead, trade piece for piece: three against two is much easier to win than eight against seven.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "checkers checker draughts draught chequers dama damas board king kings crown jump jumps capture flying black white red computer bot bots opponent classic kids";
