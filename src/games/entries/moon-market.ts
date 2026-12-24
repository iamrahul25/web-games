import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 19;

export const game: GameEntry = {
  slug: "moon-market",
  title: "Moon Market",
  tagline: "Open stalls. Collect fees. Mind the raccoon.",
  description:
    "A fast card game about property at a night bazaar, for you and one to three bots. Open stalls from Moss Tea to Wishing Crystals and be the first with three full lanes. Collect fees, fill your till, sneak and swap single stalls or move a rival's whole lane away overnight, and chase off what they play against you with a loud Shoo! The moon grows every round, and when it is full, the fee of every lane goes up. Bots play on Easy, Medium, Hard, Elite or Adaptive, which follows how you play.",
  tags: ["Cards", "Strategy"],
  status: "live",
  accent: "from-amber-200 via-violet-500 to-indigo-950",
  levels: 5,
};

export const page: GamePage = {
  heading: "Moon Market: the night bazaar property card game",
  title: "Moon Market: Property Card Game vs Bots Online, Free",
  description: "Play Moon Market, a free property card game, in your browser. Collect sets of stalls, charge fees, steal, swap and block against 1 to 3 bots on Easy, Medium, Hard, Elite or Adaptive. No download, no sign-up.",
  short: "Collect full lanes of stalls, charge fees, steal and block. You against 1 to 3 bots.",
  summary: "Collect full lanes of stalls, charge fees, steal and block. You against 1 to 3 bots.",
  genre: [
    "Card",
    "Strategy"
  ],
  keywords: [
    "moon market",
    "property card game",
    "property card game online",
    "set collection card game",
    "card game vs computer",
    "rent and steal card game",
    "fast card game online",
    "strategy card game",
    "free card game no download",
    "Oolo Games"
  ],
  howTo: [
    "Choose how many rivals you want, their level and the length of the game, then deal the cards.",
    "On your turn you draw two cards, or five if your hand is empty, and play up to three.",
    "Open stalls in their lanes, and put coins or spare action cards into your till. Tap a card to see what it can do, or drag it where it belongs.",
    "Play Rush Hour and other cards to collect fees. Rivals pay from their till, or with stalls if the till is too small.",
    "Take stalls with Sneak and Odd Swap, or a whole lane with Moonlight Flit. Keep a Shoo! to chase off what is played against you.",
    "The first player with three full lanes wins, or with two in a quick game."
  ],
  faq: [
    {
      q: "Is Moon Market free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up. The moons in it are only play money."
    },
    {
      q: "How many players can play?",
      a: "You play against one, two or three bots. Because everybody's cards are secret, it is a game for one person on one device."
    },
    {
      q: "What is the difference between the bot levels?",
      a: "Easy bots play their cards as they come. Medium bots plan a little, and Hard bots weigh every card and pay cleverly. Elite bots play the next turns out in their heads before they choose. No bot looks at your hand, and the deck is the same for everyone."
    },
    {
      q: "What does Adaptive mean?",
      a: "The Adaptive bots follow how you play. They remember how strong you are from game to game, and play better or worse as you pull ahead or fall behind, so the game stays open."
    },
    {
      q: "Is my game saved if I leave?",
      a: "Yes. The game is saved in your browser after every card, and you carry on where you stopped."
    }
  ],
  share: {
    alt: "Moon Market: open stalls and collect full lanes at a night bazaar",
    title: "Moon Market",
    subtitle: "Open stalls, collect fees, chase off the raccoon.",
    badge: "Free property card game"
  }
};

export const seo: GameSeo = {
  kind: "property card game for one player against one to three bots",
  intro: [
    "Moon Market is a card game about a bazaar that opens only at night. Eight lanes of stalls wait for an owner, from the two steps of Kettle Steps to the four pots of Noodle Bend, and the first player with three full lanes wins. A turn takes seconds: draw two cards, play up to three, pass on. A game takes about ten minutes.",
    "There is no board and no dice, only a deck of 102 cards and three rivals with sticky paws. Every card can do more than one thing. A Rush Hour can bring in fees from everybody or go into your till as money, a Shared Stall can stand in two lanes, and a Moonlight Flit takes a whole lane that somebody thought was safe.",
  ],
  features: [
    "One to three bots, and two lengths: first to two or first to three full lanes",
    "Easy, Medium, Hard and Elite bots, and an Adaptive level that follows how you play",
    "102 cards with their own drawings: 23 stalls, shared stalls, wagons, coins and 13 kinds of action",
    "A moon that grows round by round: when it is full, everybody draws more and lane fees go up",
    "Night Guards who send thieves home, and a Shoo! that can be answered with another Shoo!",
    "Drag a card onto a lane or into the till, or tap it to see all that it can do",
    "Up to three stars on each bot level, and a game that is saved after every card",
  ],
  tips: [
    "Keep small coins in the till. Nobody gives change, so paying two with a five costs you three.",
    "Lanes of two fill fastest, but everybody wants them. Noodle Bend takes four stalls and pays seven.",
    "Press a rival to see everything on their side before you choose whom to charge.",
    "Use shared stalls where they help now. Moving them later is free on your turn.",
    "When the moon is half full, think ahead: a Rush Hour one round later brings two moons more from everyone.",
  ],
  faq: [
    { q: "What happens if I can't pay a fee?", a: "You pay with what is on your side of the table: coins and cards in the till, then stalls, lights and guards if you have to. You never pay from your hand. If you have nothing on the table, you pay nothing." },
    { q: "Are full lanes safe?", a: "From Sneak and Odd Swap, yes. Only a Moonlight Flit takes a full lane, and you can stop it with a Shoo! or a Night Guard. You can also lose stalls when you have to pay and your till is too small." },
    { q: "What does the moon do?", a: "It grows one step each round: new, crescent, half, full. Under the full moon everybody draws one card more and the fee of every lane is two moons higher. Then it starts again." },
    { q: "How do stars work?", a: "You get one star for winning, one if you took 15 moons or more in fees, and one if every rival is still at least two full lanes short. Each bot level keeps its best result." },
  ],
};

export const guide: GameGuide = {
  heading: "How to win more games of Moon Market",
  paragraphs: [
    "Put money in the till early. You pay fees from your till first, so a few coins there keep your stalls where they are. Small coins are worth keeping, because nobody gives change: if you owe two and have only a five, the five is gone. A spare action card makes good money too when you can't use it.",
    "Full lanes are safe from Sneak and Odd Swap, so finish a lane rather than start three. Once you have two full lanes, everybody will turn on you: hold a Shoo! in your hand, put a Night Guard in your best lane, and try to keep the last stall you need in your hand until you can open it and win in the same turn. And watch the moon. A Rush Hour under the full moon brings two moons more from every rival.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "card cards deck property properties set collection collect sets deal rent fee fees steal swap trade block money bank market bazaar night stalls fox owl raccoon hedgehog two three four player bots family party quick";
