import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 18;

export const game: GameEntry = {
  slug: "ludo",
  title: "Ludo",
  tagline: "Roll a six. Run for home.",
  description:
    "The classic board game for two to four players. Play against computer players on three levels, or with friends: online in your own room, or on one device. Roll a six to leave the yard, capture whoever is in your way, rest on the stars and bring all four tokens home. One fair die for everyone, a quick game for short breaks, and unfinished games are saved.",
  tags: ["Board", "Classic", "Casual", "Multiplayer"],
  status: "live",
  accent: "from-red-400 via-amber-300 to-blue-500",
  levels: 3,
};

export const page: GamePage = {
  heading: "Ludo: play with friends online or against the computer",
  title: "Ludo Online: Play vs Computer or Friends, Free",
  description: "Play Ludo free in your browser, for 2 to 4 players. Make a room and send friends the link, share one device, or race bots on three levels. Fair dice, safe stars and a quick game. No download, no sign-up.",
  short: "The classic race for 2 to 4 players, with friends online or against bots.",
  summary: "The classic race for 2 to 4 players, with friends online or against bots.",
  genre: [
    "Board",
    "Family",
    "Classic"
  ],
  keywords: [
    "ludo",
    "ludo online",
    "play ludo",
    "ludo vs computer",
    "ludo with friends",
    "ludo online with friends",
    "ludo private room",
    "ludo 2 player",
    "ludo 4 player",
    "free ludo game",
    "Oolo Games"
  ],
  howTo: [
    "Choose how many people and bots play, then press Play. Two to four can sit at the board.",
    "Tap the die to roll. A 6 brings a token out of your yard onto its start square.",
    "Move one token clockwise by the number you rolled. If only one token can move, it moves by itself.",
    "Land on another colour to send its tokens back to their yard. On the eight star squares everyone is safe.",
    "You roll again after a 6, after a capture and when a token gets home. A third 6 in a row loses the turn.",
    "After one lap, a token turns into its own coloured column. It needs the exact number to reach the middle.",
    "All four tokens home wins. In a quick game, one token starts on the board and two home are enough."
  ],
  faq: [
    {
      q: "Is this Ludo game free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Can I play Ludo with friends?",
      a: "Yes, two to four of you. Press \"Play with friends online\", create a room and send them the link; everyone plays on their own phone or computer. Or share one device and pass it round. Bots can take the empty seats."
    },
    {
      q: "Do my friends need an account to join?",
      a: "No. They open your link or type the room code, enter a name and play. If someone loses the connection, a bot plays for them until they are back."
    },
    {
      q: "Are the dice fair?",
      a: "Yes. People and bots use the same random die, and each number comes up one time in six. After the game you can see how many sixes everyone rolled."
    },
    {
      q: "How long does a game take?",
      a: "About 5 minutes for two players and 15 for four. A quick game takes about half as long, and the Fast button speeds up the bots."
    },
    {
      q: "Is my game saved if I leave?",
      a: "Yes. The game is saved in your browser after every roll, and you carry on where you stopped."
    }
  ],
  share: {
    alt: "Ludo: the classic board game against bots or with friends",
    title: "Ludo",
    subtitle: "Roll a six, capture and race home. 2 to 4 players.",
    badge: "Free Ludo game"
  }
};

export const seo: GameSeo = {
  kind: "board game for one to four players",
  intro: [
    "Ludo is the board game of four colours, four tokens each and one die. A six brings a token out of your yard. It then runs once round the board and up its own coloured column to the middle. Land on someone else's token and it has to start again from its yard. The first player with all four tokens home wins.",
    "Here you can play alone against one, two or three computer players, or with up to four people: online, each on their own device in a room you create, or round one phone, tablet or laptop. You can also mix the two and let bots fill the empty seats. The die moves to whoever's turn it is, and every token carries a heart, a clover, a sun or a diamond, so you can tell the players apart without seeing the colours.",
  ],
  features: [
    "Play with friends online: create a room, send the link, no account needed",
    "Two to four players: people, bots or both at one board",
    "Easy, Normal and Hard bots that play in clearly different ways",
    "One fair die for everyone. The result shows how many sixes each player rolled",
    "Classic game with four tokens home, or a quick game with two",
    "A star for every bot you finish ahead of, up to three on each level",
    "A Fast button that nearly halves the waiting",
    "Touch, mouse and keyboard controls, light and dark mode",
    "The game is saved after every roll, so you can leave and carry on later",
  ],
  tips: [
    "Bring a new token out with a six while you have few on the board.",
    "Count the squares behind your token. Up to six squares away, one roll is enough to capture it.",
    "Stop on a star when you can. Nobody is captured there.",
    "Don't hurry one token home alone. With two or three on the way you can use more rolls.",
    "Capture the token that has come furthest. It costs its owner the most.",
  ],
  faq: [
    { q: "Do the bots get better rolls than I do?", a: "No. Every roll comes from the same random source, for people and for bots, and each number comes up one time in six. Bots can't see the next roll either. The harder ones only choose their tokens better." },
    { q: "What happens when I roll three sixes in a row?", a: "The third six is lost and the turn passes to the next player. What you did with the first two sixes stays." },
    { q: "Can two tokens block a square?", a: "No. Any number of tokens can pass or share a square. On a square without a star, landing on another colour sends all of its tokens there back to the yard." },
  ],
};

export const guide: GameGuide = {
  heading: "How to win more games of Ludo",
  paragraphs: [
    "You can't choose the roll, but nearly always you can choose the token. Before you move, look at the six squares behind each of your tokens. An opponent standing there needs just one number to send yours back. Leave the token on a star alone, and move the one that is in danger. When nothing is in danger, get a second and a third token out, because with more tokens on the board you can use more of your rolls.",
    "A capture costs your opponent every step that token has made, and it gives you another roll. So the best target is the token that is nearly home, not the one that has just started. Towards the end, bring your tokens into the home column at different distances from the middle. Then two or three different numbers help you, and you don't have to wait for a single one.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "parchisi parcheesi pachisi dice die token pawn race king computer bots friends two three four player party multiplayer online room kids";

/** Playing with friends online: the files the server needs. See docs/multiplayer.md. */
export const online = { rules: ["engine.js"] };
