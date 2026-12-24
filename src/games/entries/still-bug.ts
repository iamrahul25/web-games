import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 36;

export const game: GameEntry = {
  slug: "still-bug",
  title: "Still Bug",
  tagline: "Every bug twitches. Except one.",
  description:
    "An observation game: a board full of detailed, twitching insects, and one that never moves. Find it before the clock runs out. 30 levels with decoys, tiny bugs, a drifting camera and crawling insects.",
  tags: ["Puzzle", "Observation", "Brain"],
  status: "live",
  accent: "from-stone-200 via-amber-300 to-red-500",
  levels: 30,
};

export const page: GamePage = {
  heading: "Still Bug: find the insect that is not moving",
  title: "Still Bug: Find the Bug That Is Not Moving",
  description: "A board full of detailed insects. Every one of them twitches, flicks an antenna, buzzes its wings or cleans its legs, except one. Find the bug that is not moving before the clock runs out. Houseflies, ladybugs, ants, beetles, bees and mosquitoes in big and tiny sizes, with near-still decoys, a drifting camera, crawling bugs and moments where every bug freezes at once. 30 levels, free in your browser.",
  short: "Dozens of twitching insects, one perfectly still. Find it before time runs out. 30 levels.",
  summary: "Dozens of twitching insects, one perfectly still. Find it before time runs out. 30 levels.",
  genre: [
    "Puzzle",
    "Observation"
  ],
  keywords: [
    "find the fly that is not moving",
    "find the bug not moving",
    "spot the odd one out",
    "observation game",
    "insect puzzle",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Press Start and watch the board. Every bug moves now and then, except one.",
    "Tap the bug that never moves. A wrong tap scares that bug away and costs 5 seconds.",
    "Moving bugs pause between movements, so watch for a few seconds before you tap.",
    "Later levels add decoys that barely move: only one leg or one antenna, with long pauses.",
    "Find the still bug quickly for 3 stars. Hint circles the area it is in, but caps you at 2 stars."
  ],
  faq: [
    {
      q: "Is Still Bug free?",
      a: "Yes. Still Bug is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels does Still Bug have?",
      a: "30 levels, from 13 houseflies to 88 mixed insects with decoys, a drifting camera and crawling bugs."
    },
    {
      q: "Is the still bug the same every time?",
      a: "No. Each attempt picks a new still bug and a new arrangement, so you can't memorise the answer."
    },
    {
      q: "Does Still Bug save my progress?",
      a: "Yes. Your stars and unlocked levels are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Still Bug: find the insect that is not moving",
    title: "Still Bug",
    subtitle: "Every bug twitches but one. Find it. 30 levels.",
    badge: "Free puzzle game"
  }
};

export const seo: GameSeo = {
  kind: "observation game",
  intro: [
    "Still Bug is an observation game that tests your attention. The board is covered with detailed insects: houseflies, ladybugs, ants, beetles, bees and mosquitoes. Every one of them twitches, flicks an antenna, buzzes its wings or cleans its legs, except one. Find the bug that never moves before the clock runs out.",
    "Moving bugs pause between movements, so a quick glance isn't enough. Later levels add decoys that barely move, tiny bugs, a drifting camera, crawling insects and moments when every bug freezes at once.",
  ],
  features: [
    "30 levels with big and tiny insects",
    "Near-still decoys, a drifting camera and crawling bugs",
    "Moments where every bug freezes at once",
    "A hint that circles the area the still bug is in",
    "Up to three stars for finding it quickly",
  ],
  tips: [
    "Don't tap straight away. Watch the board for a few seconds and let the moving bugs show themselves.",
    "Scan in sections, such as row by row, instead of looking at the whole board at once.",
    "Watch legs and antennae, not just wings. Decoys often move only one small part.",
    "A wrong tap costs 5 seconds, so be sure before you tap.",
  ],
  faq: [
    { q: "What kind of game is Still Bug?", a: "It is an observation and attention game, a kind of spot-the-odd-one-out where you find the one insect that never moves." },
    { q: "Is Still Bug scary for people who dislike insects?", a: "The insects are drawn in a friendly, detailed style and stay small on the board, but every level is full of bugs, so it may not suit everyone." },
  ],
};

export const guide: GameGuide = {
  heading: "A test of attention in disguise",
  paragraphs: [
    "Spotting movement is easy. Spotting the absence of movement is much harder, because your eyes keep jumping to whatever just twitched. Still Bug turns that into a game that gets sharper level by level.",
    "Try fixing your gaze on one small group and counting slowly. Any bug that moves can be crossed off. Work across the board like that and the last suspect is usually the one that has been sitting there all along.",
  ],
};
