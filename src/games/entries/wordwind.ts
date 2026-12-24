import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 44;

export const game: GameEntry = {
  slug: "wordwind",
  title: "Wordwind",
  tagline: "Find the words. Wind through every square.",
  description:
    "A word puzzle: each outlined region hides one themed word. Trace it so it winds through every square of its region. 20 themed levels from 4×4 to 7×7.",
  tags: ["Puzzle", "Words", "Brain"],
  status: "live",
  accent: "from-emerald-300 via-teal-500 to-cyan-600",
  levels: 20,
  react: true,
};

export const page: GamePage = {
  heading: "Wordwind: word path puzzle",
  title: "Wordwind: Word Path Puzzle",
  description: "Every outlined region of the grid hides one word from the level theme. Trace each word letter by letter so it winds through every square of its region. A free word puzzle with 20 themed levels from 4×4 to 7×7, hints and a timer. Play instantly in your browser.",
  short: "Trace a hidden themed word through every square of each region. 20 levels, free in your browser.",
  summary: "A word puzzle: trace a hidden themed word through every square of each outlined region of a letter grid.",
  genre: [
    "Puzzle",
    "Word"
  ],
  keywords: [
    "wordwind",
    "word path puzzle",
    "hidden word game",
    "word puzzle",
    "themed word game",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Each outlined region holds one word that fits the level's theme.",
    "Press the circled first letter of a region and drag to trace the word, moving up, down, left or right.",
    "The word must pass through every square of its region exactly once.",
    "Drag back to erase letters. A wrong word shakes and clears so you can try another route.",
    "On Expert levels the first letters are not circled: work out where each word begins.",
    "Solve quickly for up to three stars. Using a hint gives one star for that run."
  ],
  faq: [
    {
      q: "Is Wordwind free?",
      a: "Yes. Wordwind is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels does Wordwind have?",
      a: "There are 20 themed levels in four groups: Easy, Medium, Hard and Expert, from 4×4 up to 7×7 grids. Each level unlocks the next."
    },
    {
      q: "What are the Wordwind themes?",
      a: "Each level has its own theme, such as fruit, animals, weather, space, music, gems and camping. Every word in a level fits its theme."
    },
    {
      q: "Does Wordwind save my progress?",
      a: "Yes. Your stars, best times and unlocked levels are saved in your browser on this device."
    },
    {
      q: "Can I play Wordwind on my phone?",
      a: "Yes. It works on phones, tablets and computers with touch or mouse."
    }
  ],
  share: {
    alt: "Wordwind: word path puzzle game",
    title: "Wordwind",
    subtitle: "Trace hidden themed words through every square. 20 levels.",
    badge: "Free puzzle game"
  }
};

export const seo: GameSeo = {
  kind: "themed word puzzle",
  intro: [
    "Wordwind mixes a word search with a path puzzle. The grid is split into outlined regions, and each region hides one word from the level's theme. Trace the word letter by letter so it winds through every square of its region exactly once.",
    "Knowing the theme helps you guess the word, and the shape of the region helps you find the route. On Expert levels the starting letters are no longer circled, so you also have to work out where each word begins.",
  ],
  features: [
    "20 themed levels on grids from 4×4 to 7×7",
    "Every word follows its region's shape, moving up, down, left or right",
    "Expert levels with hidden starting letters",
    "Hints, a timer and up to three stars per level",
    "Plays with touch or mouse on any device",
  ],
  tips: [
    "Read the theme first, then count the squares in each region. That tells you the word's length.",
    "Find rare letters like Q, Z, X or J. They usually narrow the word down fast.",
    "Narrow parts of a region often force the path. Trace those sections in your head before you start.",
    "If a word shakes and clears, the letters were right but the route was wrong. Try entering the region from another side.",
  ],
  faq: [
    { q: "Is Wordwind good for vocabulary?", a: "Yes. Each level has a theme, so you practise spelling and recalling related words while you solve." },
    { q: "What language is Wordwind in?", a: "Wordwind is in English." },
  ],
};

export const guide: GameGuide = {
  heading: "A word search where the path is the puzzle",
  paragraphs: [
    "In a normal word search you hunt for straight lines of letters. In Wordwind you already know the region, the theme and the length, and the question is how the word twists to fill the shape. It is part vocabulary, part route finding.",
    "That makes it a gentle way to practise spelling. Say the theme out loud, list a few words with the right number of letters, then check which of them can actually be traced through neighbouring squares.",
  ],
};
