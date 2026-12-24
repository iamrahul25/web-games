import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 64;

export const game: GameEntry = {
  slug: "mind-meter",
  title: "Mind Meter",
  tagline: "Nine tests. One brain. Where do you rank?",
  description:
    "Nine quick brain tests: reaction time, aim, sequence memory, digit span, visual memory, word memory, the chimp test, the Stroop colour test and Tap Storm click speed from 10 seconds to 10 minutes. Every result shows the share of people you beat, your rank among players, a brain map and a fact about the brain.",
  tags: ["Brain", "Puzzle", "Casual"],
  status: "live",
  accent: "from-fuchsia-400 via-violet-400 to-sky-400",
  best: "brainBest",
};

export const page: GamePage = {
  heading: "Mind Meter: nine brain tests for speed, memory and focus",
  title: "Mind Meter: Reaction Time and Memory Tests",
  description: "Nine quick brain tests in your browser, each with a clear picture of how it works. Lightning Reflex measures your reaction time, Target Rush your aim, Echo Pads your sequence memory, Digit Span how many numbers you can hold, Flash Grid your visual memory and Word Vault your memory for words. Chimp Challenge pits you against the famous chimpanzee number test, Color Clash tests your focus with the Stroop effect, and Tap Storm counts your taps in 10 seconds, 30 seconds, 1 minute or a 10 minute marathon. Every result shows the share of people you beat, where you sit on the curve of typical human scores, your rank among Mind Meter players and a fact about the brain. Your best scores build a brain map and a brain score. Free, no download, no sign-up.",
  short: "Nine quick brain tests: reaction time, aim, memory, focus and tap speed. See how you rank against everyone else.",
  summary: "Nine quick brain tests: reaction time, aim, memory, focus and tap speed. See how you rank against everyone else.",
  genre: [
    "Puzzle",
    "Brain",
    "Casual"
  ],
  keywords: [
    "reaction time test",
    "memory test",
    "brain test online",
    "click speed test",
    "chimp test",
    "stroop test",
    "number memory test",
    "Oolo Games"
  ],
  howTo: [
    "Pick a test card. Each one shows an animated how-to before you start.",
    "Lightning Reflex: tap the moment the screen turns green. Target Rush: hit 25 targets as fast as you can.",
    "Echo Pads, Digit Span, Flash Grid, Word Vault and Chimp Challenge test your memory: watch, then repeat.",
    "Color Clash: tap the colour of the ink, not the word it spells.",
    "Tap Storm: tap the big button as fast as you can for 10 seconds, 30 seconds, 1 minute or 10 minutes.",
    "After each test, see the share of people you beat, your rank among players and your personal best."
  ],
  faq: [
    {
      q: "Is Mind Meter free?",
      a: "Yes. Mind Meter is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How is my score compared with other people?",
      a: "Two ways. Each result is placed on a curve of typical human results for that kind of test, which gives the share of people you beat. When the live board is online it also shows your rank among everyone who played Mind Meter, using each player's best score."
    },
    {
      q: "Does my name appear on the leaderboard?",
      a: "If you are signed in, your first name and last initial appear, as on every oolo leaderboard. Your email is never shown. If you are not signed in, you appear as a guest with a short id, such as Guest 3f2b8c."
    },
    {
      q: "Is this an IQ test?",
      a: "No. Mind Meter measures specific skills, such as reaction time and short-term memory. Scores change with sleep, practice and focus, so treat them as a fun snapshot."
    }
  ],
  share: {
    alt: "Mind Meter: nine brain tests for speed, memory and focus",
    title: "Mind Meter",
    subtitle: "Nine quick brain tests: reaction, aim, memory, focus and tap speed. How do you rank?",
    badge: "Free brain game"
  }
};

export const seo: GameSeo = {
  kind: "brain test collection",
  intro: [
    "Mind Meter is a set of nine short brain tests you can take in your browser. Each one measures a single skill: reaction time, aim, sequence memory, digit span, visual memory, word memory, the chimp test, the Stroop colour test and click speed.",
    "A score means more when you have something to compare it with. After each test Mind Meter shows the share of people you beat, your rank among players and your personal best, and your best results build up into a brain map.",
  ],
  features: [
    "Nine tests covering speed, memory, focus and tapping",
    "An animated how-to before every test",
    "Tap Storm click-speed runs of 10 seconds, 30 seconds, 1 minute or 10 minutes",
    "A brain map and brain score built from your best results",
    "Anonymous leaderboard nicknames, with no account needed",
  ],
  tips: [
    "For reaction time, rest your finger just above the screen and wait for green. Guessing early only spoils the run.",
    "In Digit Span, group the numbers in twos or threes, as you would a phone number.",
    "In Color Clash, look for the ink colour first and let the word blur into a shape.",
    "Take each test a few times on different days. One run says little about your usual score.",
  ],
  faq: [
    { q: "What is a good reaction time?", a: "For a simple see-and-tap test, many adults land somewhere around 200 to 300 milliseconds. Your screen, mouse or touch panel adds some delay, so compare runs made on the same device." },
    { q: "What does the chimp test measure?", a: "It measures how well you can remember where numbers appeared on screen after they are hidden, a short-term visual memory task made famous by studies with chimpanzees." },
  ],
};

export const guide: GameGuide = {
  heading: "What the nine Mind Meter tests tell you",
  paragraphs: [
    "Lightning Reflex and Target Rush are about speed and accuracy. Echo Pads, Digit Span, Flash Grid, Word Vault and Chimp Challenge are memory tests, each with a different thing to hold: a sequence, numbers, a picture, words or positions. Color Clash tests focus, and Tap Storm counts how fast you can tap.",
    "Treat the results as a snapshot, not a verdict. Sleep, practice, focus and even the device you use all change a score. The useful comparison is with yourself: take the same test on the same device over a few weeks and watch your personal best move.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "reflex speed";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 1000; // the top of its scale
