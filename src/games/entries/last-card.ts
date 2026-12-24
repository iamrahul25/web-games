import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 24;

export const game: GameEntry = {
  slug: "last-card",
  title: "Last Card",
  tagline: "Match it. Stack it. Call it.",
  description:
    "The classic colour and number card game, for you and three or four bots. Match the top card, hit the next player with a Skip, a Reverse or a +4, and stack draw cards until someone has to take them all. Call your last card before a bot notices, and catch the bots when they forget. Three bot levels, quick rounds, and a table that takes on the colour in play.",
  tags: ["Cards", "Strategy", "Casual"],
  status: "live",
  accent: "from-rose-400 via-amber-400 to-blue-600",
  best: "best",
};

export const page: GamePage = {
  heading: "Last Card: the colour and number card game for 4 or 5 players",
  title: "Last Card: Free Online Card Game With Bots, 4 or 5 Players",
  description: "Play Last Card free in your browser, the classic card game of matching colours and numbers, with three or four bots at the table. Skip, reverse, stack +2 and +4 cards, choose the colour with a wild, and call your last card before someone catches you. Three bot levels, quick rounds, no download, no sign-up.",
  short: "Match colours and numbers, stack draw cards and empty your hand before three or four bots do.",
  summary: "Match colours and numbers, stack draw cards and empty your hand before three or four bots do.",
  genre: [
    "Card game",
    "Strategy",
    "Family"
  ],
  keywords: [
    "card game online",
    "colour matching card game",
    "card game with bots",
    "play cards against computer",
    "4 player card game",
    "5 player card game",
    "games like UNO",
    "crazy eights online",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Choose a table of 4 or 5 players and how good the bots are, then tap Deal. Everyone gets seven cards.",
    "On your turn, tap a raised card to play it, or pull it up to the pile. It must match the colour, number or symbol of the top card.",
    "Nothing fits? Tap the deck to draw a card. If that one fits, you can play it straight away.",
    "Skip makes the next player miss a turn, Reverse turns play around, and +2 and Wild +4 make the next player draw. A Wild lets you choose the colour.",
    "With stacking on, answer a draw card with one of your own and the next player has to deal with the total.",
    "Want more chaos? Switch on two extra rules when you start a new game. With 7 swaps hands, whoever plays a 7 swaps all their cards with a player they choose. With 0 rotates hands, a 0 passes every hand on to the next player in the direction of play.",
    "Tap Last card! when you play down to one card. Forget it and a bot may catch you for two cards. When a bot forgets, tap Catch!",
    "On a keyboard, choose a card with the left and right arrow keys and press Enter. D draws, K keeps the drawn card, 1 to 4 pick a colour or a player to swap with, L calls your last card and C catches a bot."
  ],
  faq: [
    {
      q: "Is Last Card free?",
      a: "Yes. Last Card is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many people can play?",
      a: "You play against three or four bots, so there are four or five players at the table. There is no online play with other people."
    },
    {
      q: "Do the bots cheat?",
      a: "No. They see their own cards and what is on the table, the same as you. Harder bots save their wild cards, remember who had to draw on which colour and stop players who are about to win."
    },
    {
      q: "How is my score worked out?",
      a: "When you win, you score the cards the others still hold: numbers count their own value, Skip, Reverse and +2 count 20, and wild cards count 50. The total is doubled against Normal bots and tripled against Hard ones."
    }
  ],
  share: {
    alt: "Last Card: the colour and number card game for 4 or 5 players",
    title: "Last Card",
    subtitle: "Match it, stack it, and call your last card before the bots catch you.",
    badge: "Free card game"
  }
};

export const seo: GameSeo = {
  kind: "card game",
  intro: [
    "Last Card is the well-known card game of matching colours and numbers, played against three or four bots. Everyone starts with seven cards. On your turn you play one that matches the card on the pile by colour, number or symbol, or draw one. The first player with an empty hand wins the round.",
    "The table shows you what matters. It takes on the colour in play, a light points at whoever's turn it is and the arrows show which way play goes. Cards you can play stand up out of your hand. Every colour also has its own shape, so you can play without telling red from green.",
  ],
  features: [
    "Tables of four or five: you and three or four bots",
    "Easy, Normal and Hard bots, which see only what a player at the table would see",
    "Skip, Reverse, +2, Wild and Wild +4 cards in a full deck of 108",
    "Stacking for +2 and +4 cards, which you can switch off",
    "Two optional hand swap rules: a 7 swaps your hand with a player you choose, and a 0 passes every hand round the table",
    "A last card call, with a penalty for anyone caught forgetting it, bots included",
    "A Fast button that halves the waiting",
    "Touch, mouse and keyboard controls",
    "The round is saved, so you can leave and carry on later",
  ],
  tips: [
    "Keep a wild card for the end. It fits on anything, so it can be the card that wins.",
    "With two cards left, tap Last card! before you play. Then nobody can catch you.",
    "Look at the arrows before you play a Reverse. It may hand the turn to someone with one card.",
    "When you choose a colour, the small numbers show how many cards of it you hold.",
    "Remember who had to draw on which colour. Playing that colour again often costs them another card.",
  ],
  faq: [
    { q: "Is Last Card the same as UNO?", a: "It belongs to the same family of games as UNO and Crazy Eights and plays much the same way. Last Card has its own cards and look, and it is not made by or connected with the makers of UNO." },
    { q: "How does stacking work?", a: "When someone plays a +2, you may answer with your own +2 or a +4, and the next player faces the total. On a +4 only another +4 works. Whoever cannot add to it takes all the cards and misses their turn. You can switch stacking off when you start a new game." },
    { q: "Can I play with the 7-0 rule?", a: "Yes. Both halves are switches in the New game window, and both start switched off. With 7 swaps hands on, whoever plays a 7 must swap all their cards with a player they choose. With 0 rotates hands on, a 0 passes every hand to the next player in the direction of play. If a 7 or a 0 is your last card, you simply win." },
    { q: "What happens when the deck runs out?", a: "The pile is shuffled and becomes the new deck. Only its top card stays." },
  ],
};

export const guide: GameGuide = {
  heading: "How to win more rounds of Last Card",
  paragraphs: [
    "Wild cards always fit, so they are worth most at the end. Play your ordinary cards first and hold a wild back as your way out. When you do have a choice of colours, stay with the one you hold most of, and use a matching number to steer back to it when someone changes the colour.",
    "Watch the numbers beside the faces. While everyone holds five or more cards, keep your Skips and draw cards. Once the player after you is down to two, spend them at once. If you win, you score what the others still hold, and if you lose, only the round is gone. So there is no reason to save a +4 for later when someone is about to go out.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "uno cards colour number wild skip reverse draw stack four five player bots family party";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 10_000;
