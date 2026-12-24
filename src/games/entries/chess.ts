import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 23;

export const game: GameEntry = {
  slug: "chess",
  title: "Chess",
  tagline: "Seven bots. One ladder. Your move.",
  description:
    "Classic chess against seven bots with their own faces, words and style, from Pip the beginner (400) to Octavia the grandmaster (2450). Choose your colour and a clock from 1 to 15 minutes, score points for fast wins and spare time, earn three stars per bot, and go through every game afterwards with a move-by-move review.",
  tags: ["Strategy", "Board", "Brain"],
  status: "live",
  accent: "from-lime-300 via-green-600 to-stone-800",
  levels: 7,
};

export const page: GamePage = {
  heading: "Chess: play against seven computer bots rated 400 to 2450",
  title: "Chess vs Computer: 7 Bots Rated 400 to 2450, Free",
  description: "Play chess free against the computer. Seven bots from a 400-rated beginner to a 2450-rated grandmaster, clocks from 1 to 15 minutes or none, a score and stars for every bot you beat, and a review that shows your mistakes after the game. No download, no sign-up.",
  short: "Play chess against seven bots rated 400 to 2450, on the clock, and climb the ladder.",
  summary: "Play chess against seven bots rated 400 to 2450, on the clock, and climb the ladder.",
  genre: [
    "Strategy",
    "Board",
    "Classic"
  ],
  keywords: [
    "chess",
    "play chess online",
    "chess vs computer",
    "chess bots",
    "chess against computer",
    "free chess game",
    "blitz chess",
    "chess with clock",
    "Oolo Games"
  ],
  howTo: [
    "Choose a bot, your colour and the time for each player, then press Play.",
    "Drag a piece, or tap it and then tap a marked square. You win by checkmate: attack the king so that it cannot escape.",
    "During the bot's turn you can already plan your next move. It is played at once if it is still allowed.",
    "On a clock, your time runs while you think. If it runs out, you lose.",
    "Every win scores points: more for stronger bots, faster clocks, time left and short games.",
    "Win without hints or undo for two stars, and do it on a clock for all three.",
    "After the game, Review marks your mistakes and shows the better move."
  ],
  faq: [
    {
      q: "Is this chess game free?",
      a: "Yes. All seven bots are free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How strong are the chess bots?",
      a: "They are rated about 400, 800, 1200, 1500, 1800, 2100 and 2450, from a beginner who leaves pieces hanging to a grandmaster."
    },
    {
      q: "Can I play without a clock?",
      a: "Yes. Choose the ∞ setting to think as long as you like. Clocks of 1, 3, 5, 10 and 15 minutes are there when you want pressure."
    },
    {
      q: "Can I take a move back or get a hint?",
      a: "Yes, as often as you like. Each one costs points, and a win with help earns one star and doesn't change your rating."
    },
    {
      q: "Is my game saved if I leave?",
      a: "Yes. An unfinished game waits in your browser with its clocks stopped, and you can carry on when you come back."
    }
  ],
  share: {
    alt: "Chess: play against seven bots rated 400 to 2450",
    title: "Chess",
    subtitle: "Seven bots from 400 to 2450. Beat them on the clock.",
    badge: "Free chess game"
  }
};

export const seo: GameSeo = {
  kind: "chess game against the computer",
  intro: [
    "Chess is the classic game for two, played here against seven computer opponents. Each has a name, a face and a rating, and each plays in a different way. Pip has only just learned the rules and forgets what is under attack. Otis is a solid club player. Octavia, at 2450, looks at half a million positions for every move.",
    "You decide how to play them: with White, Black or a random colour, on a clock from 1 to 15 minutes or with no clock at all. A win earns up to three stars and a score that rewards stronger bots, time left on your clock and short games. Your own rating goes up and down with your results.",
  ],
  features: [
    "Seven bots rated 400, 800, 1200, 1500, 1800, 2100 and 2450, all open from the start",
    "Six time settings: 1 min, 3 | 2, 5 min, 10 min, 15 | 10 and no clock",
    "A score, three stars and a fastest win to beat for every bot",
    "Game review with accuracy, marked mistakes, the better move and a graph of who was ahead",
    "Names of more than 100 openings as you play them",
    "Drag or tap to move, plan a move during the bot's turn, and draw arrows with the right mouse button",
    "Hints and undo when you are learning, at the price of points and stars",
    "Five board colours, sound you can switch off, and unfinished games saved in your browser",
  ],
  tips: [
    "Bring out knights and bishops before the queen, and castle in the first ten moves.",
    "Before you let go of a piece, check whether the bot can take it for free.",
    "When you are ahead, trade pieces. Fewer pieces make your advantage bigger.",
    "Plan your answer while the bot thinks. A move planned ahead costs almost no time.",
    "Look through a lost game with Review and find the first mistake, not the last one.",
  ],
  faq: [
    { q: "How do I get three stars against a bot?", a: "Win on any clock without using hints or undo. A win without a clock and without help earns two stars, and any win with help earns one." },
    { q: "Are the bot ratings exact?", a: "They are estimates. The bots are ordered by strength and were tuned in games against each other, but a rating on another site can differ by a few hundred points." },
    { q: "How is the score worked out?", a: "You get the bot's rating in points, plus extra for a faster clock, for time left, for winning in fewer than 60 moves and for playing without help. Every hint or undo takes 75 points off." },
  ],
};

export const guide: GameGuide = {
  heading: "How to climb the ladder of chess bots",
  paragraphs: [
    "Start with the bot just above the last one you beat. Pip (400) and Dana (800) lose because they leave pieces where you can take them, so before every move ask one question: what can be captured, by them and by me? That alone wins most games up to Otis (1200). Mei (1500) and Ravi (1800) rarely give anything away for free. Against them, develop every piece, castle early and look for forks and pins.",
    "Ingrid (2100) and Octavia (2450) punish small mistakes, so play them with a long clock first. When you lose, open the review and look for the first move marked with a question mark. The green arrow shows what would have been better. Fixing one kind of mistake per game takes you further than playing ten more games the same way.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "checkmate king queen knight bishop rook pawn computer bot elo rating opponent classic";
