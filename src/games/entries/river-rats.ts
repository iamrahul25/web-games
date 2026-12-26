import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 93;

export const game: GameEntry = {
  slug: "river-rats",
  title: "River Rats",
  tagline: "Texas Hold'em against ten animals who can't quite hide a bluff.",
  description: "Poker on the river. Sit down with an otter, a pike, a heron and seven more, play six-player tournaments or cash tables at four venues, and learn what each of them does when they bluff. Play chips only: nothing is bought, sold or cashed out.",
  tags: [
    "Cards",
    "Strategy",
    "Casual"
  ],
  status: "live",
  accent: "from-red-600 via-amber-500 to-slate-800",
  levels: 4
};

export const page: GamePage = {
  heading: "River Rats: Texas Hold'em against bots",
  title: "River Rats: Free Texas Hold'em Poker vs. Bots",
  description: "Play River Rats free in your browser. Texas Hold'em against ten animal rivals with habits you can read. Six-player tournaments, cash tables and four venues, with play chips only. Works on phones, tablets and computers. No download.",
  short: "Texas Hold'em against ten animals with tells. Play chips only.",
  summary: "Texas Hold'em poker with play chips against ten animal rivals, each with a habit that gives a bluff away.",
  genre: [
    "Card game",
    "Strategy"
  ],
  keywords: [
    "river rats game",
    "texas holdem vs computer",
    "free poker no money",
    "poker against bots",
    "play chips poker",
    "offline poker game",
    "poker tournament game",
    "Oolo Games"
  ],
  howTo: [
    "Choose a venue and how sharp the rivals are, then sit down at a six-player tournament or a cash table.",
    "Make the best five cards from your two and the five on the table, or bet so well that everyone else folds.",
    "Fold, check or call, or raise. Set the size with the slider, the plus and minus buttons or one of the presets.",
    "In a tournament the blinds climb every 6 hands and the top three are paid. Win one to open the next venue.",
    "Watch the rivals before they bet. Each has a habit when they bluff, and the ones you catch go in your notebook.",
    "On a keyboard: F folds, C checks or calls, R raises, the arrows and 1 to 4 set the bet, S skips a hand you folded."
  ],
  faq: [
    {
      q: "Is River Rats played for money?",
      a: "No. It uses play chips only. They can't be bought, sold or cashed out, and the house tops you up for free when you run low."
    },
    {
      q: "How do I get stars?",
      a: "Win a tournament. Easy rivals are worth one star, normal ones two and hard ones three, at each of the four venues."
    },
    {
      q: "Do the rivals see my cards?",
      a: "No. They decide from their own cards, the table and the betting, and a test checks that they never use anything else."
    },
    {
      q: "I'm new to poker. Can I start here?",
      a: "Yes. The notebook explains the rules and the hand ranks, and a helper names your hand and estimates your chance to win."
    },
    {
      q: "Is my progress saved?",
      a: "Yes. The hand you are in is kept in your browser after every move. Chips, stars and the notebook also go to your account when you sign in."
    }
  ],
  share: {
    alt: "River Rats, animals around a poker table by the river",
    title: "River Rats",
    subtitle: "Texas Hold'em against ten animals who can't quite hide a bluff.",
    badge: "Free, play chips only"
  }
};

export const seo: GameSeo = {
  kind: "Texas Hold'em poker game",
  intro: [
    "River Rats is Texas Hold'em with company. Marlow the otter plays nearly everything and hates to fold. Fenn the turtle folds for an hour and then takes your stack. Slim the pike never stops betting. Ten rivals in all, each with a style of their own and a small habit that slips out when they are bluffing.",
    "You start at the Bait Shop with 2,000 play chips. A tournament won there opens the Houseboat, then the Paddle Steamer and in the end the Lighthouse, where the best on the river play until morning. If you would rather not play for a place, sit down at a cash table and leave whenever you like."
  ],
  features: [
    "Ten rivals with their own styles, and a notebook for the tells you spot",
    "Six-player tournaments with climbing blinds, and cash tables at four venues",
    "Easy, normal and hard rivals, worth one, two and three stars",
    "A hand helper with your hand's name and your chance to win, which you can turn off",
    "Four-color suits, three game speeds and low graphics for older devices",
    "The hand in progress is saved after every move",
    "Play chips only, with free top-ups"
  ],
  tips: [
    "Play fewer hands than you want to. Most two-card hands aren't worth the first bet, and folding them costs nothing.",
    "Play more hands when you act late. Knowing what the others did is worth almost as much as a good card.",
    "Don't bluff the ones who hate to fold. Marlow and Tuck call to see it, so bet your good hands against them instead.",
    "Look at a rival before a big raise, not after. The habits show just before the chips go in, and sharper tables hide them more often.",
    "In a tournament, count your stack in big blinds. Under about ten of them, go all in or fold instead of just calling.",
    "Compare the price with your chance. If you have to pay a quarter of the final pot, you need to win more than one time in four."
  ],
  faq: [
    {
      q: "What is the difference between a tournament and a cash table?",
      a: "In a tournament everyone starts with the same stack and plays until one has it all; the top three are paid. At a cash table your chips are what you brought, and you can take them home at any time."
    },
    {
      q: "What happens if I run out of chips?",
      a: "When you have too few for the smallest tournament, a button gives you 1,000 more, as often as you need it."
    },
    {
      q: "Are the cards dealt fairly?",
      a: "Yes. The deck is shuffled with your browser's secure random numbers, and the rivals get no better cards than you."
    }
  ]
};

export const guide: GameGuide = {
  heading: "How to read the table",
  paragraphs: [
    "Every rival in River Rats has two sides. The style tells you what they usually do: the frog waits for good cards, so believe her raises; the duck bets first and thinks later, so don't. The tell only appears around a bluff. One sighting proves nothing, because now and then someone does the same with a real hand. It counts when you have seen the habit and then the cards, and that is exactly when the notebook writes it down.",
    "The venues change the mix. At the Bait Shop people call too much, which makes strong hands worth a great deal and bluffs worth very little. Further up the river the players fold more, so a well-timed bet wins pots without a hand. If a venue feels too tough, change the rivals to easy, win the tournament, and come back for the other two stars with a fuller notebook."
  ]
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "poker, texas holdem, hold'em, cards, bluff, chips, tournament, zynga, governor of poker, casino";
