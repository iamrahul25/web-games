import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 20;

export const game: GameEntry = {
  slug: "deedhaven",
  title: "Deedhaven",
  tagline: "Buy plots. Build up. Catch the wind.",
  description:
    "A property trading game in a little harbour town, for two to four players. Sail round 28 squares, buy plots from Eel Alley to Admiral's Folly, and build houses floor by floor to raise the rent. Spend wind tokens to choose where you land, seal a secret bid in auctions, hang the lanterns over your best district and trade with the others. Play with friends on one device or with bots on Easy, Medium, Hard, Elite or Adaptive, which follows how you play. Choose from five colour themes.",
  tags: ["Board", "Strategy", "Multiplayer"],
  status: "live",
  accent: "from-amber-200 via-teal-500 to-cyan-950",
  levels: 5,
};

export const page: GamePage = {
  heading: "Deedhaven: the harbour property trading game",
  title: "Deedhaven: Property Trading Board Game Online, Free",
  description: "Play Deedhaven, a free property trading board game for 2 to 4 players, in your browser. Buy plots, build up floor by floor, bid in secret and trade against bots on Easy, Medium, Hard, Elite or Adaptive, or with friends on one device. No download, no sign-up.",
  short: "Buy harbour plots, build up, collect rent. 2 to 4 players, bots or friends.",
  summary: "Buy harbour plots, build up, collect rent. 2 to 4 players, bots or friends.",
  genre: [
    "Board",
    "Strategy"
  ],
  keywords: [
    "deedhaven",
    "property trading game",
    "property board game online",
    "property trading board game",
    "buy and rent board game",
    "real estate board game",
    "board game vs computer",
    "board game with friends on one device",
    "auction board game",
    "Oolo Games"
  ],
  howTo: [
    "Choose how many people and bots play, the bots' level, the length of the game and your colours, then press Play.",
    "Roll the dice and sail on. With a wind token you can go one square more or less than you rolled.",
    "Buy the plot you land on, or send it to auction, where everyone seals one secret bid. Others who land on your plots pay you rent.",
    "Own two plots of a district to build two floors on each, and all three to build four. Press Plots to build.",
    "Press Trade on your turn to swap plots and clams with another player.",
    "If you can't pay, pawn plots or sell floors. The last player left wins, or the richest one when the rounds are over."
  ],
  faq: [
    {
      q: "Is Deedhaven free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up. The clams in it are only play money."
    },
    {
      q: "Can I play it with friends?",
      a: "Yes, with up to four people on one device. The board shows whose turn it is, and bots can take the empty seats. In an auction the game asks you to hand the device on, so the bids stay secret."
    },
    {
      q: "What does Adaptive mean?",
      a: "The Adaptive bots follow how you play. They remember how strong you are from game to game, and play better or worse as you pull ahead or fall behind, so the game stays open. The dice are the same for everyone on every level."
    },
    {
      q: "Can I change the colours?",
      a: "Yes. There are five themes: Lagoon, Ember, Meadow, Midnight and Sherbet. Pick one before the game or press Colours at any time. Each one has a light and a dark version."
    },
    {
      q: "Is my game saved if I leave?",
      a: "Yes. The game is saved in your browser after every move, and you carry on where you stopped."
    }
  ],
  share: {
    alt: "Deedhaven: buy plots and build up in a harbour town",
    title: "Deedhaven",
    subtitle: "Buy plots, build up, catch the wind. 2 to 4 players.",
    badge: "Free property trading game"
  }
};

export const seo: GameSeo = {
  kind: "property trading board game for two to four players",
  intro: [
    "Deedhaven is a board game about a small harbour town and the people who would like to own it. You sail round 28 little islands joined by a pier, with 18 plots in six districts, from Old Nets to Pearl Shore, and three ferries. Buy plots, build houses on them floor by floor, and collect rent from everyone who stops there.",
    "Luck has less of a say than you might expect. Wind tokens let you go one square further or less far than you rolled, every plot that a player leaves goes to an auction with one secret bid each, and whoever reaches Lantern Square decides which district earns half as much again. You play as an otter, a crab, a puffin or a frog, each in its own boat.",
  ],
  features: [
    "Two to four players: people, bots or both at one board",
    "Easy, Medium, Hard and Elite bots, and an Adaptive level that follows how you play",
    "18 plots in six districts, three ferries, and houses that grow up to four floors on the board",
    "Wind tokens to choose between three squares after a roll",
    "Auctions with sealed bids, and trades with any mix of plots and money",
    "Lanterns that raise the rents of one district, a fog bank, and 18 messages in bottles",
    "Quick games of 12 rounds, normal ones of 24, or full games until one player is left",
    "Five colour themes, each in light and dark: Lagoon, Ember, Meadow, Midnight and Sherbet",
    "Up to three stars on each bot level, and a game that is saved after every move",
  ],
  tips: [
    "Collect pairs. Two plots of a district let you build two floors on each, without waiting for the third.",
    "Look at all three squares before you spend a wind token. The best use is often to miss a tall house.",
    "Press a square on the board to see its rents, its owner and what a floor costs.",
    "Keep one plot of a district that a rival wants. It holds them at two floors, and it is worth a lot in a trade.",
    "Rents rise from round 15 on, so keep more money back later in a game than at the start.",
  ],
  faq: [
    { q: "How do auctions work?", a: "Everyone writes down one bid, and nobody sees the others. The highest bid wins the plot and pays what it says. If two bids are equal, the player who comes first after the one who left the plot gets it." },
    { q: "What are wind tokens for?", a: "After a roll, a token takes you one square more or one square less. It also gets you out of the fog. You start with two, can hold three, and get new ones for doubles and at the Breakwater." },
    { q: "How do I get out of the fog?", a: "Roll 8 or more, spend a wind token, or pay a pilot 60 clams. After two tries without luck the fog lifts by itself." },
    { q: "Who wins when the rounds run out?", a: "The player who is worth most: money, plots and floors together. Floors count for what they cost, and a pawned plot counts for half its price." },
  ],
};

export const guide: GameGuide = {
  heading: "How to win more games of Deedhaven",
  paragraphs: [
    "Two plots of a district are already enough to build two floors on each, so go for pairs early. The second floor is where rent starts to hurt, and a pair with two floors on each plot earns well long before anybody has a whole district. Hold on to a single plot in a district that a rival is collecting: without it they can never build higher than two floors.",
    "Keep at least one wind token in hand. It takes you past a tall house, onto a plot you need, or out of the fog, and a double or a stop at the Breakwater brings a new one. When you reach Lantern Square, hang the lanterns where your own floors are, or take them away from a rival's best street. And in an auction, write down what the plot is worth to you, not a little less than its price: you have only one bid.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "harbour harbor haven property properties trading deeds land rent plots houses build floors auction bid trade dice landlord real estate town boats otter crab puffin frog two three four player bots friends family party multiplayer";
