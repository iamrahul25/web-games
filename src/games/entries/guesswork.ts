import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 8;

export const game: GameEntry = {
  slug: "guesswork",
  title: "Guesswork",
  tagline: "Five letters. Six tries. Crack the word.",
  description:
    "Find the hidden five-letter word in six guesses. Every guess colours its tiles: green for a letter in the right spot, gold for one that belongs somewhere else and grey for one that is not in the word. Play the daily word, the same for everyone, and keep a day streak, or play endless free rounds. Hard mode, high-contrast colours, a result grid to share, and an on-screen keyboard you can hide when you type on your own.",
  tags: ["Puzzle", "Words", "Brain"],
  status: "live",
  accent: "from-emerald-300 via-teal-500 to-amber-400",
  best: "stats.*.best", // the longest streak, of daily words or of free rounds
  counts: { unit: "wins", text: "Most words found in a row" },
};

export const page: GamePage = {
  heading: "Guesswork: guess the five-letter word in six tries",
  title: "Guesswork: Daily Five-Letter Word Guessing Game, Free",
  description: "Guess the hidden five-letter word in six tries. Coloured tiles show which letters are in the right spot, in the wrong spot or not in the word. A new daily word, endless free play and hard mode. Free, no sign-up.",
  short: "Find the hidden five-letter word in six guesses. A new daily word, or endless free play.",
  summary: "Find the hidden five-letter word in six guesses. A new daily word, or endless free play.",
  genre: [
    "Word",
    "Puzzle",
    "Brain"
  ],
  keywords: [
    "five letter word game",
    "5 letter word game",
    "word guessing game",
    "daily word game",
    "daily word puzzle",
    "guess the word",
    "unlimited word game",
    "free word game online",
    "Oolo Games"
  ],
  howTo: [
    "Press Daily word for today's puzzle, or Free play for a new word every round.",
    "Type any five-letter word, with the on-screen keys or your own keyboard, and press Enter.",
    "A green tile means the letter is in the word, in that spot.",
    "A gold tile means the letter is in the word, but in another spot.",
    "A grey tile means the letter is not in the word. The keyboard keeps the colours, so you can see which letters are left.",
    "Find the word within six guesses to win and keep your streak going."
  ],
  faq: [
    {
      q: "Is Guesswork free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "When does the daily word change?",
      a: "At midnight in your own time zone. Everyone gets the same daily word on the same day. Free play has no limit: press Next word for another one."
    },
    {
      q: "What is hard mode?",
      a: "In hard mode a green letter has to stay in its spot and a gold letter has to be used in every later guess. Turn it on in Settings. It starts with your next new round."
    },
    {
      q: "Can I hide the on-screen keyboard?",
      a: "Yes. Press the keyboard button at the top of the game, or switch it off in Settings, and type on your own keyboard. Press the button or Show keyboard to bring it back."
    },
    {
      q: "What happens when a letter appears twice?",
      a: "Each tile is coloured on its own. If you use a letter twice and the word has it once, only one of your tiles turns green or gold and the other turns grey."
    },
    {
      q: "Is my progress saved?",
      a: "Yes. Your statistics, streaks and the round you are playing are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Guesswork, a five-letter word guessing game",
    title: "Guesswork",
    subtitle: "Five letters. Six tries. Crack the word.",
    badge: "New word daily"
  }
};

export const seo: GameSeo = {
  kind: "five-letter word guessing game",
  intro: [
    "Guesswork hides one five-letter word and gives you six guesses to find it. Each guess has to be a real word. When you press Enter its tiles turn over: green for a letter in the right spot, gold for a letter that is in the word but somewhere else, and grey for a letter the word does not have. The on-screen keyboard keeps those colours, so every guess narrows the search.",
    "There are two ways to play. The daily word is the same for every player and changes at midnight, with a streak that counts the days in a row you solve it. Free play gives you a new word every round, as many as you like. The answers are 810 everyday English words, and more than 12,000 words are accepted as guesses.",
  ],
  features: [
    "A daily word, the same for everyone, with a day streak and a countdown to the next one",
    "Endless free play with a fresh word every round",
    "Hard mode, where every hint you find must be used",
    "Statistics for each mode: games played, win rate, streaks and a chart of guesses per win",
    "A result grid to share that shows your guesses without giving away the word",
    "High-contrast orange and blue colours",
    "Play by touch, by mouse or on your own keyboard, and hide the on-screen keyboard if you like",
    "Light and dark themes",
  ],
  tips: [
    "Open with a word that has three vowels or common letters, such as R, S, T, L and N.",
    "Your second guess can use five new letters, even if it cannot be the answer.",
    "Remember that letters can repeat. If few letters are left, try a double.",
    "Gold tells you where a letter is not. Move it to a spot it has not tried yet.",
  ],
  faq: [
    { q: "How many words can be the answer?", a: "810 common English words. More than 12,000 words are accepted as guesses, so you can use rarer words to test letters." },
    { q: "Can I share my result?", a: "Yes. Share copies a grid of coloured squares, one row per guess, which shows how you got there without the letters." },
  ],
};

export const guide: GameGuide = {
  heading: "How to find the word in fewer guesses",
  paragraphs: [
    "Treat your first two guesses as questions, not attempts. A first word with three vowels or with R, S, T, L and N tells you a lot about the shape of the answer, and a second word made of five different letters covers most of the rest of the common ones. Even when you could already guess a real candidate, five fresh letters often save you a guess later.",
    "Then use every colour. Green letters are fixed, gold letters belong somewhere you have not put them yet, and grey letters are gone. Before typing, list the words that fit all three. When several fit and they differ in only one letter, such as LIGHT, MIGHT, NIGHT and SIGHT, spend one guess on a word that tests several of those letters at once instead of trying them one by one. Hard mode does not allow that, which is why it is hard.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "wordle word words guess guessing five 5 letter letters daily puzzle vocabulary spelling green gold yellow grey tiles hard mode streak unlimited english";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 10_000;
