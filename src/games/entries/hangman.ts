import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 10;

export const game: GameEntry = {
  slug: "hangman",
  title: "Hangman",
  tagline: "Guess the word before the drawing is done.",
  description:
    "The classic word guessing game with 1,000 words, sorted from Easy to Hard. Read the category and the one-word hint, guess one letter at a time and solve the word before six mistakes finish the stick figure. Then see what the word means. Earn up to three stars per level, ask for a letter when you are stuck, or play endless random words in the word generator and build a streak.",
  tags: ["Puzzle", "Words", "Casual"],
  status: "live",
  accent: "from-amber-200 via-orange-400 to-rose-500",
  levels: 1000,
};

export const page: GamePage = {
  heading: "Hangman: guess the word one letter at a time",
  title: "Hangman Online: 1,000 Free Word Levels",
  description: "Play Hangman free in your browser. 1,000 words in 35 categories, from short and easy to long and hard, each with a hint and its meaning, plus an endless word generator. No sign-up.",
  short: "Guess the hidden word before the stick figure is finished. 1,000 words, or endless random ones.",
  summary: "Guess the hidden word before the stick figure is finished. 1,000 words, or endless random ones.",
  genre: [
    "Word",
    "Puzzle",
    "Classic"
  ],
  keywords: [
    "hangman",
    "hangman online",
    "play hangman",
    "hangman game free",
    "word guessing game",
    "hangman word generator",
    "hangman with hints",
    "guess the word",
    "Oolo Games"
  ],
  howTo: [
    "Press Play for your next level, or open Levels and choose Easy, Medium or Hard.",
    "Look at the category, the one-word hint and the number of letters, then tap a letter or type it on your keyboard.",
    "A right letter shows up everywhere it is in the word. A wrong one adds a part to the drawing.",
    "Six mistakes and the figure is finished. Solve the word before that.",
    "Show letter fills in one letter of the word, but costs you one of the six tries.",
    "Up to one lost try earns three stars, two or three earn two, and more earn one."
  ],
  faq: [
    {
      q: "Is this Hangman game free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many wrong guesses do I get?",
      a: "Six. Every wrong letter draws one part of the figure: the head, the body, two arms and two legs. Show letter uses up one try as well."
    },
    {
      q: "How long are the words?",
      a: "Easy words have 3 or 4 letters, Medium words 5 or 6, and Hard words 7 or more. You can start with any of the three."
    },
    {
      q: "What is the word generator?",
      a: "It gives you one random word after another from the same 1,000 words, at the difficulty you pick or mixed. It counts how many you solve in a row."
    },
    {
      q: "What happens when I don't solve a word?",
      a: "You see the word with its meaning and can try the level again. The next level opens either way, so one hard word never blocks you."
    },
    {
      q: "Is my progress saved?",
      a: "Yes. Your stars, missed levels and best streaks are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Hangman, a word guessing game with 1,000 levels",
    title: "Hangman",
    subtitle: "Guess the word before the drawing is done",
    badge: "1,000 levels"
  }
};

export const seo: GameSeo = {
  kind: "word guessing game",
  intro: [
    "Hangman is the word game many people know from the back of a school notebook. One word is hidden behind blanks, you guess letters, and every wrong one adds a line to the drawing. Find the word before the figure is complete.",
    "This version has 1,000 words in 35 categories, from animals, fruit and jobs to space, countries and feelings. Easy has short everyday words of three or four letters, Medium has five or six, and Hard starts at seven. Every word comes with a one-word hint, and after each round you read what it means, so you learn new words as you play. The first level of each difficulty is open from the start. The figure looks more worried with every mistake, and jumps for joy when you save it.",
  ],
  features: [
    "1,000 word levels: 334 Easy, 333 Medium and 333 Hard",
    "35 categories, shown before your first guess",
    "An endless word generator with a best streak for each difficulty",
    "A one-word hint for every word",
    "The meaning of the word after every round",
    "A button that shows one letter for the price of a try",
    "Up to three stars per level",
    "Play by touch, by mouse or on your own keyboard",
    "Light and dark themes",
  ],
  tips: [
    "Start with the vowels, E and A first.",
    "After the vowels, try R, T, N, S and L before rare letters such as J, Q, X or Z.",
    "Use the category. In Countries, an ending such as IA or LAND is likely.",
    "Use Show letter early, while you can spare the try. With one try left it is switched off.",
  ],
  faq: [
    { q: "What makes a word hard?", a: "Mostly its length and how common it is. Easy has short everyday words, while Hard has long ones and more that may be new to you. Within a difficulty, words with rare letters tend to come later." },
    { q: "Can I play with a keyboard?", a: "Yes. Type letters to guess them, press ? to show a letter and Escape to go back." },
  ],
};

export const guide: GameGuide = {
  heading: "Which letters to guess first in Hangman",
  paragraphs: [
    "Every right letter gives you information, and every wrong one costs one of six tries. So begin with letters that are in many words: E, A, R, T, O, I, N and S. Two vowels in the right places often show the shape of the word, and the category does the rest. As soon as you can think of real words that fit, stop following the list and test those.",
    "The length of the word changes the plan. The Easy words have only three or four letters, so a letter from the list can easily miss. Start with the one-word hint instead, and think of short words that fit it. The Hard words have seven letters or more. There the usual letters nearly always hit something, and endings such as ING, ER or TION give you several at once. Read the meaning after each round, because a word you have just learned is a word you will know next time.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "hang man guess letter spelling vocabulary alphabet stick figure word generator kids english";
