import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 71;

export const game: GameEntry = {
  slug: "solitaire",
  title: "Solitaire",
  tagline: "Every deal can be won. Can you win it?",
  description:
    "Classic Klondike Solitaire with one promise: every deal is checked before you get it, so each one can be won. Draw one or draw three, tap or drag the cards, and take back as many moves as you like. Hints follow a line that wins, and if you have lost your way the game offers to take you back to where it could still be won. There is a new daily deal for everyone, four tables, large print cards and four suit colours.",
  tags: ["Cards", "Classic", "Relaxing", "Brain"],
  status: "live",
  accent: "from-emerald-400 via-emerald-700 to-rose-600",
  best: "stats.*.score", // draw one and draw three
};

export const page: GamePage = {
  heading: "Solitaire: classic Klondike where every deal can be won",
  title: "Solitaire: Free Online Klondike, Every Deal Winnable",
  description: "Play classic Klondike Solitaire free in your browser. Every deal can be won. Draw one or draw three, a new daily deal, unlimited undo and hints that show a winning line. Works on phones. No download, no sign-up.",
  short: "Classic Klondike Solitaire where every deal can be won.",
  summary: "Classic Klondike Solitaire. Every deal is checked so it can be won, with draw one or draw three and a new daily deal.",
  genre: [
    "Card",
    "Solitaire",
    "Classic"
  ],
  keywords: [
    "solitaire",
    "klondike solitaire",
    "free solitaire",
    "solitaire online",
    "winnable solitaire",
    "draw three solitaire",
    "daily solitaire",
    "patience card game",
    "free card game",
    "Oolo Games"
  ],
  howTo: [
    "Build each suit from ace to king on the four places at the top. Move all 52 cards there to win.",
    "In the columns, build down in turns of red and black: a red 6 goes on a black 7.",
    "Tap a card to send it to the best place, or drag it where you want it. Cards in order move together.",
    "Tap the stock to draw one or three cards. When it runs out, tap the empty place to go through it again.",
    "Only a king, with any cards on it, can start an empty column.",
    "Stuck? Undo as far as you like, or ask for a hint."
  ],
  faq: [
    {
      q: "Is Solitaire free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Can every deal really be won?",
      a: "Yes. A solver plays each deal to the end before you get it, and only deals with a winning line are dealt. A wrong move can still lose one, and then you can undo."
    },
    {
      q: "What is the difference between draw one and draw three?",
      a: "Draw one turns over one stock card at a time, so you can reach them all. Draw three turns over three and you can only play the top one, which takes more planning."
    },
    {
      q: "Is my game saved if I leave?",
      a: "Yes. The game is saved in your browser after every move, and you carry on where you stopped."
    }
  ],
  share: {
    alt: "Solitaire: classic Klondike where every deal can be won",
    title: "Solitaire",
    subtitle: "Every deal can be won. Can you win it?",
    badge: "Free card game"
  }
};

export const seo: GameSeo = {
  kind: "card game",
  intro: [
    "Solitaire, also called Klondike or Patience, is the card game most people mean when they say solitaire. Seven columns are dealt with most of the cards face down, and you sort the whole deck into four suits from ace to king by building the columns down in red and black.",
    "In most versions some deals can't be won however well you play. Here a solver plays every deal to the end first, and you only get the ones with a winning line. The same solver gives the hints, so a hint is the next step of a way to win. When a wrong turn has made the deal unwinnable, the game says so and offers to take you back.",
  ],
  features: [
    "Every deal is checked and can be won",
    "Draw one or draw three, with as many trips through the stock as you like",
    "A daily deal with the same cards for everyone, and a streak for playing every day",
    "Hints that follow a winning line, and a way back to the last position that could be won",
    "Unlimited undo, and a button that finishes the game once no card is hidden",
    "Tap to move or drag, and full keyboard control",
    "Large print cards, four suit colours and the stock on the left or right",
    "Four tables, your own statistics, and games that are saved after every move",
  ],
  tips: [
    "Uncover the face-down cards in the longest columns first.",
    "Keep an empty column for a king you can use right away.",
    "Don't hurry cards above the two up to the suits: you may need them to hold other cards.",
    "In draw three, taking one card from the stock changes which cards you can reach on the next trip.",
    "Finish within 15 minutes for a speed bonus.",
  ],
  faq: [
    { q: "How is the score counted?", a: "You get 10 points for a card sent up to its suit, 5 for a card played from the waste and 5 for a card turned over. Taking a card back down costs 15. A win within 15 minutes adds a point for every second left." },
    { q: "Can I play Solitaire with the keyboard?", a: "Yes. Use the arrow keys to choose a card and Enter to play it. D draws, U takes back a move and H gives a hint." },
  ],
};

export const guide: GameGuide = {
  heading: "How to win more games of Solitaire",
  paragraphs: [
    "Turn over the face-down cards first. They are what stands between you and the win, so when two moves are possible, take the one that uncovers a card, and begin with the columns that hide the most. Don't empty a column until you have a king to put there, because nothing else can go in it. If you have a choice of kings, pick the colour that gives your loose queens and jacks a home.",
    "Aces and twos can always go up at once. Be slower with the rest: a black 6 sent up too early can't hold the red 5 you need to move. In draw three, look through the whole stock once before you play from it, and remember that every card you take changes which ones come up next time. Since every deal here can be won, being stuck means there was a better move earlier, so go back and find it.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "klondike patience cards card deck draw one three stock waste foundation tableau king queen jack ace suits hearts spades clubs diamonds windows classic solitare soliter daily winnable single player";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 20_000;
