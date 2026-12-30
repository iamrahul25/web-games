import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 21;

export const game: GameEntry = {
  slug: "business-tycoon",
  title: "Business Tycoon",
  tagline: "Buy cities. Build hotels. Own the map.",
  description:
    "The Indian business board game for two to four players. Roll the dice round 20 cities from Patna to Mumbai, buy what you land on or bid for it, and collect rent in rupees. Complete a region to build houses and hotels, trade with the others, and take your chances with Kismat and Khazana cards. Play online at a table of four, with friends in a room of your own, on one device, or with bots on Easy, Medium, Hard, Elite or Adaptive, which follows how you play. Choose a quick game, a normal one, or play until one is left.",
  tags: ["Board", "Strategy", "Multiplayer"],
  status: "live",
  accent: "from-amber-300 via-pink-600 to-rose-950",
  levels: 5,
};

export const page: GamePage = {
  heading: "Business Tycoon: the Indian business board game",
  title: "Business Game Online: Play Business Tycoon India, Free",
  description: "Play the Indian business board game free in your browser, for 2 to 4 players. Buy cities from Patna to Mumbai, collect rent, trade and build hotels online with friends, on one device or against bots. No download, no sign-up.",
  short: "Buy Indian cities, collect rent, build hotels. 2 to 4 players, bots or friends.",
  summary: "Buy Indian cities, collect rent, build hotels. 2 to 4 players, bots or friends.",
  genre: [
    "Board",
    "Strategy"
  ],
  keywords: [
    "business game",
    "business game online",
    "business tycoon",
    "indian business game",
    "business board game",
    "business game india",
    "play business game with friends",
    "business game vs computer",
    "property trading board game",
    "vyapar game",
    "Oolo Games"
  ],
  howTo: [
    "Press Play online for a table of four, Play with friends for a room of your own, or play against bots or on one device.",
    "Roll the dice. You get ₹1,500 each time you pass Start, and a double lets you roll again.",
    "Buy the city you land on, or leave it and everyone bids for it. Others who land on your cities pay you rent.",
    "Own every city of a region to double its rent, then press Cities to build up to three houses and a hotel.",
    "Press Trade on your turn to swap cities and money with another player. They can accept, say no, or change your offer and send it back.",
    "If you can't pay, sell buildings or take loans on your cities. The last player left wins, or the richest one when the rounds are over."
  ],
  faq: [
    {
      q: "Is Business Tycoon free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up. The rupees in it are only play money."
    },
    {
      q: "Can I play it with friends?",
      a: "Yes. Press Play with friends, create a room and send the link by WhatsApp, or tell them the code: up to four people play, each on their own device, without an account. Everyone picks an avatar, and the room counts who won how often. Or pass one device round. Bots can take the empty seats."
    },
    {
      q: "Can I play online without a room?",
      a: "Yes. Press Play online and you get a seat at a table of four. When too few people are around, computer players with everyday names take the free seats, so you never wait long. People who come in the first rounds take over from them."
    },
    {
      q: "What does Adaptive mean?",
      a: "The Adaptive bots follow how you play. They remember how strong you are from game to game, and play better or worse as you pull ahead or fall behind, so the game stays open. The dice are the same for everyone on every level."
    },
    {
      q: "How long does a game take?",
      a: "A quick game is 15 rounds, about 5 to 10 minutes, and everyone starts with three cities. A normal one is 30 rounds, about 10 to 20 minutes. A full game goes on until one player is left. Rents go up from round 20, so it does come to an end."
    },
    {
      q: "Is my game saved if I leave?",
      a: "Yes. The game is saved in your browser after every move, and you carry on where you stopped."
    }
  ],
  share: {
    alt: "Business Tycoon: buy Indian cities and build hotels",
    title: "Business Tycoon",
    subtitle: "Buy cities, build hotels, own the map. 2 to 4 players.",
    badge: "Free Indian business game"
  }
};

export const seo: GameSeo = {
  kind: "Indian property board game for two to four players",
  intro: [
    "Business Tycoon is a board game about buying and building in India. You roll two dice round a board of 36 squares, with 20 cities in seven regions, from Patna, Lucknow and Varanasi to Delhi and Mumbai. Buy the cities you land on, collect rent from everyone who stops there, and put up houses and hotels once a whole region is yours.",
    "You can play online, at a table of four or with friends in a room of your own, alone against one, two or three computer players, with up to four people on one phone, tablet or laptop, or mix the two. Every city has its own landmark, from the Hawa Mahal in Jaipur to the Howrah Bridge in Kolkata, and you choose which of the four players you are: Meera, Bunty, Lalita or Kabir. Railways, roadways, airways and shipping are for sale too.",
  ],
  features: [
    "Online for two to four players: a quick table, or a room for your friends with a link and a code",
    "Emoji and quick lines to send each other while you play online",
    "Two to four players: people, bots or both at one board",
    "Easy, Medium, Hard and Elite bots, and an Adaptive level that follows how you play",
    "20 Indian cities in seven regions, four transport lines and two utilities",
    "Auctions for every city that a player leaves, and trades with any mix of cities and money, which the other player can change and send back",
    "Bots that make offers of their own and name their price when yours is too low",
    "Kismat and Khazana cards, a police raid, income tax, a club house and a rest house",
    "Quick games of 15 rounds with three cities to start from, normal ones of 30, or full games until one player is left",
    "Up to three stars on each bot level: win, build a hotel, and be worth twice as much as the next player",
    "Light and dark mode, and a game that is saved after every move",
  ],
  tips: [
    "Buy early, even single cities. They stop others from completing a region and help you trade.",
    "Press a square on the board to see its rents, its owner and what a house costs.",
    "Get to three houses before you save for a hotel. That is where rent grows most.",
    "In the late game, jail can be the safest square on the board. Roll for a double and stay off other people's hotels.",
    "Don't let a city go to auction when a rival needs it for a region, unless you can outbid them.",
  ],
  faq: [
    { q: "What happens when I don't buy a city?", a: "It goes to auction. Everyone can bid, you too, and the highest bidder gets it." },
    { q: "How do loans work?", a: "You get half the price of a city from the bank, and the city earns no rent until you pay back 55% of its price. You can only take a loan when the region has no houses." },
    { q: "How do I get out of jail?", a: "Pay ₹500, use a bail card, or roll a double. After the third try without a double you pay the fine and move on." },
    { q: "Who wins when the rounds run out?", a: "The player who is worth most: cash, cities and buildings together. Buildings count for what they cost, and a city on loan counts for half its price." },
  ],
};

export const guide: GameGuide = {
  heading: "How to win more games of Business Tycoon",
  paragraphs: [
    "Early on, buy nearly everything you land on. A single city earns little, but every city you own is one that nobody else can use to complete a region, and it is worth something in a trade later. The regions on the left side of the board are a good place to build, because players come past them on their way out of jail. The third house is where rent jumps, so three houses on a cheap region usually earn more than one house on a dear one.",
    "Regions are rarely completed by dice alone, so trade. Look for a swap that completes a region for you and a weaker one for the other player, and add money if you have to. Then keep some cash back: look at who owns the squares ahead of you, and hold enough for the worst rent you could meet. If you run short, take loans on single cities first. Selling houses gives back only half of what they cost.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "business game vyapar vyapari monopoly india indian city cities property properties land rent rupee rupees money hotel house trade auction dice mumbai delhi two three four player bots friends family party multiplayer online room classic";

/** With friends in a room, or at an open table with whoever is there. */
export const online = { rules: ["engine.js"] };
