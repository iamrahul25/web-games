import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 9;

export const game: GameEntry = {
  slug: "wordgrove",
  title: "Wordgrove",
  tagline: "Grow words. Score big. Climb 100 levels.",
  description:
    "A crossword tile game on a 15 by 15 board with bonus squares. Lay letter tiles from your rack to build words that cross the ones already there, land on double and triple squares and use all seven tiles for a 40-point bonus. Climb 100 levels from Easy to Elite: reach a score in a few turns, play one long word, or beat a grove bot. Or play a full quick match against a bot on four levels.",
  tags: ["Puzzle", "Words", "Board"],
  status: "live",
  accent: "from-amber-200 via-emerald-600 to-green-900",
  levels: 100,
};

export const page: GamePage = {
  heading: "Wordgrove: a crossword tile game with 100 levels",
  title: "Crossword Tile Word Game Online: Wordgrove, Free",
  description: "Build crossing words from seven letter tiles on a 15 by 15 board with double and triple squares. 100 levels from Easy to Elite and quick matches against four word bots. Free in your browser, no sign-up.",
  short: "Build crossing words from letter tiles and climb 100 levels.",
  summary: "Build crossing words from seven letter tiles on a board with bonus squares, climb 100 levels or beat a word bot.",
  genre: [
    "Puzzle",
    "Words",
    "Board"
  ],
  keywords: [
    "word game",
    "crossword tile game",
    "word board game",
    "letter tile game",
    "word game vs computer",
    "free word game",
    "spelling game",
    "word puzzle levels",
    "Oolo Games"
  ],
  howTo: [
    "Press Play levels and pick a level, or Quick match for a full game against a bot.",
    "Drag tiles from your rack onto the board, or tap a tile and then a square.",
    "Place tiles in one line, touching the tiles already on the board. The first word covers the centre square.",
    "Every new word you make must be in the word list. Press Play to score it, or Recall to take the tiles back.",
    "Coloured squares double or triple a letter or the whole word. Using all seven tiles adds 40 points.",
    "Meet the level's goal within its turns to win and earn up to three stars."
  ],
  faq: [
    {
      q: "Is Wordgrove free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "What kinds of levels are there?",
      a: "Three. In a score level you reach a target score within a few turns. In a long-word level you play one word of the length asked. In a duel you finish ahead of a grove bot. Every 25th level is a boss duel."
    },
    {
      q: "What do the coloured squares do?",
      a: "Light blue doubles a letter and dark blue triples it. Yellow doubles the whole word and red triples it. A square only counts in the turn you cover it."
    },
    {
      q: "What are the blank tiles?",
      a: "There are two wild tiles. When you place one, choose any letter for it. It is worth no points."
    },
    {
      q: "Can I swap my tiles?",
      a: "Yes. Swap trades the tiles you choose for new ones from the bag, but it uses your turn."
    },
    {
      q: "Is my progress saved?",
      a: "Yes. Your stars and unlocked levels are saved in your browser."
    }
  ],
  share: {
    alt: "Wordgrove, a crossword tile word game with 100 levels",
    title: "Wordgrove",
    subtitle: "Grow words. Score big. Climb 100 levels.",
    badge: "Free word game"
  }
};

export const seo: GameSeo = {
  kind: "crossword tile word game with levels and word bots",
  intro: [
    "Wordgrove is a word game on a green board of 15 by 15 squares. You hold seven letter tiles on a wooden rack and lay them in a line to make words that cross the words already there. Each letter has a value, and coloured squares double or triple a letter or a whole word. Use all seven tiles at once for 40 points more.",
    "There are 100 levels in four tiers, Easy, Medium, Hard and Elite. Some ask for a score within a few turns, some for one long word, and some are duels against a grove bot, with a boss duel at the end of each tier. Quick match is a full game against a bot on any of the four levels.",
  ],
  features: [
    "100 levels from Easy to Elite, with up to three stars each",
    "Score targets, long-word challenges and duels against grove bots",
    "Quick matches against four bots, from gentle to the best play every turn",
    "Double and triple letter and word squares on a 15 by 15 board",
    "Drag or tap tiles, shuffle, recall, swap and ask for a hint",
    "A live score preview that checks every word before you play",
    "A tile tracker that shows which letters are still in the bag",
  ],
  tips: [
    "Look for the coloured squares first. A word that crosses two of them can score far more.",
    "Play heavy letters such as Q, Z, X and J on a double or triple letter square.",
    "Two-letter words let you lay a word alongside another and score every pair.",
    "Keep a good mix of vowels and consonants on your rack, and swap a bad rack early.",
    "Hold on to S and the wild tiles for a big play or all seven tiles at once.",
  ],
  faq: [
    { q: "Which words count?", a: "Words from the built-in English word list. Names, abbreviations and words with hyphens do not count." },
    { q: "How are stars earned?", a: "Each level shows its goals before you start. Meet the first to win one star, and beat the higher marks for two and three." },
    { q: "Can I replay a level?", a: "Yes. Every level you have reached stays open, so you can go back for more stars." },
    { q: "How strong are the bots?", a: "The Easy bot knows fewer words and plays modest moves. The Elite bot knows every word and picks the best play each turn." },
  ],
};

export const guide: GameGuide = {
  heading: "How to score more in Wordgrove",
  paragraphs: [
    "Points come from the squares more than the letters. Before you look for long words, look for the double and triple word squares the board leaves open, and for ways to reach them. A short word that crosses a triple word square often beats a long word in the middle. Heavy letters such as Z, Q and X are worth most on a letter square that also forms two words.",
    "Learn the two-letter words. They let you lay a word parallel to another and score every pair you make. Keep a rack that mixes vowels and consonants, play duplicate letters early and hold an S or a wild tile for a play that uses all seven tiles. In a duel, avoid opening a triple word square that the bot can reach next turn.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "word words crossword tiles tile letters letter rack board spelling vocabulary anagram bingo bonus double triple score bot bots computer match levels english";
