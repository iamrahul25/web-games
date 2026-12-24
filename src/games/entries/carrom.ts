import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 22;

export const game: GameEntry = {
  slug: "carrom",
  title: "Carrom",
  tagline: "Pull back. Let go. Pocket the lot.",
  description:
    "The board game of flicked coins, for two to four players. Slide the striker along your base line, pull back and let go, and send your coins into the corner pockets. Cover the queen before anyone can finish. Real sliding, knocking and spin, wooden sounds, and bots on Easy, Medium, Hard, Elite or Adaptive, which follows your play shot by shot. Classic white against black, or a game for points. Earn new strikers, and carry on with an unfinished board later.",
  tags: ["Board", "Physics", "Multiplayer"],
  status: "live",
  accent: "from-amber-200 via-orange-500 to-teal-700",
  levels: 5,
};

export const page: GamePage = {
  heading: "Carrom: play against the computer or with friends",
  title: "Carrom Online: Play vs Computer or Friends, Free",
  description: "Play Carrom free in your browser, for 2 to 4 players. Flick the striker, pocket your coins and cover the queen against computer players on Easy, Medium, Hard, Elite or Adaptive, or with friends on one device. No download, no sign-up.",
  short: "Flick the striker, pocket your coins, cover the queen. 2 to 4 players, bots or friends.",
  summary: "Flick the striker, pocket your coins, cover the queen. 2 to 4 players, bots or friends.",
  genre: [
    "Board",
    "Physics",
    "Sports"
  ],
  keywords: [
    "carrom",
    "carrom online",
    "play carrom",
    "carrom board game",
    "carrom vs computer",
    "carrom with friends",
    "carrom 2 player",
    "carrom 4 player",
    "free carrom game",
    "Oolo Games"
  ],
  howTo: [
    "Choose how many people and bots play, the bots' level and the kind of game, then press Play.",
    "Slide the striker along your base line with the rail under the board, or drag it sideways.",
    "Press anywhere on the board, pull back and let go. The further you pull, the harder the stroke. Let go near where you started to cancel.",
    "On a keyboard, A and D place the striker, the left and right arrows aim, up and down set the power and Enter shoots.",
    "Pocket one of your own coins and you go again. One of the other side's coins counts for them.",
    "Pocket the queen and then one of your coins to cover it. Pocket all nine of your coins, with the queen covered, to win the board."
  ],
  faq: [
    {
      q: "Is this Carrom game free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Can I play Carrom with friends?",
      a: "Yes, with up to four people on one device. The board turns to whoever plays. Bots can take the empty seats, and four players make two pairs in a classic game."
    },
    {
      q: "What does Adaptive mean?",
      a: "The Adaptive bots follow how you play. They remember how strong you are from board to board, aim less steadily when you fall behind and better when you run away with it, so most boards stay open until the last coins."
    },
    {
      q: "What is the difference between Classic and Points?",
      a: "In Classic one side plays white and the other black, and the first to pocket all nine coins with the queen covered wins. In Points everyone takes any coin: white is 20, black is 10 and the queen is 50. Three players always play for points."
    },
    {
      q: "Is my game saved if I leave?",
      a: "Yes. The board is saved in your browser after every stroke, and you carry on where you stopped."
    }
  ],
  share: {
    alt: "Carrom: flick the striker and pocket your coins",
    title: "Carrom",
    subtitle: "Flick, pocket, cover the queen. 2 to 4 players.",
    badge: "Free Carrom game"
  }
};

export const seo: GameSeo = {
  kind: "flicking board game for two to four players",
  intro: [
    "Carrom is played on a square wooden board with a pocket in every corner. You flick a heavy disc, the striker, from your base line to knock your nine coins into the pockets. One coin is special: the red queen in the middle has to be pocketed and covered with one of your own coins before anyone can win the board.",
    "Here you can play alone against one, two or three computer players, or with up to four people who pass one phone, tablet or laptop round, or mix the two. The board turns to whoever plays. Coins slide, spin and knock into each other the way wooden discs do on a powdered board, and every knock is heard where it happens and as hard as it was.",
  ],
  features: [
    "Two to four players: people, bots or both at one board, and pairs when four play",
    "Easy, Medium, Hard and Elite bots, and an Adaptive level that follows how you play, shot by shot",
    "Classic Carrom with white, black and the queen, or a game for points where every coin counts",
    "Physics with friction, spin and hits off the frame, and an aim line up to the first coin",
    "Eight strikers to earn and three boards to choose from",
    "Up to three stars on each bot level: win, cover the queen, and win by a good margin",
    "Touch, mouse and keyboard controls, light and dark mode",
    "The board is saved after every stroke, so you can leave and carry on later",
  ],
  tips: [
    "Use the rail under the board to place the striker first. A better place beats a better angle.",
    "Pull only as far as you need. Soft strokes drop into the pocket, hard ones bounce off the frame.",
    "Pocket the queen when you have an easy coin ready to cover it.",
    "Coins behind your base line can't be hit straight. Bounce the striker off the far side of the frame.",
    "Watch where the striker goes after the hit. If it follows the coin into the pocket, you lose the turn and a coin.",
  ],
  faq: [
    { q: "Who goes first?", a: "You break in your first game, and the start moves on to the next player in every new game. In a classic game whoever breaks plays white." },
    { q: "What does covering the queen mean?", a: "After you pocket the queen, you have to pocket one of your own coins with the same stroke or the next one. If you don't, the queen goes back to the middle." },
    { q: "What happens when the striker falls into a pocket?", a: "You lose the turn, the coins you pocketed with that stroke come back, and one more of yours goes back on the board. In a game for points it costs ten points." },
  ],
};

export const guide: GameGuide = {
  heading: "How to win more boards of Carrom",
  paragraphs: [
    "Think of the line first and the power second. For a coin to go into a pocket, the striker has to touch it on the side exactly opposite that pocket. Slide the striker along the base line until the striker, that point on the coin and the pocket are nearly in one line. Straight shots forgive a small mistake, thin ones don't. Most misses come from hitting too hard: a gentle stroke drops into the pocket, where a fast one knocks off the frame, and it leaves your other coins where they were.",
    "Then plan for the queen. Nobody can finish while the queen is on the board, and it has to be covered at once with one of your own coins. So go for the queen when you already have an easy coin waiting at a pocket, and don't leave it until you have only one coin left. When nothing is on, push one of your coins to the mouth of a pocket or leave your rival's coins behind the base line, where they can only be reached off the frame.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "carom karrom carrum caroom board striker coins queen flick finger pool pocket disc india two three four player bots friends family party multiplayer classic";
