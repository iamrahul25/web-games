import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 30;

export const game: GameEntry = {
  slug: "sizzle-sort",
  title: "Sizzle Sort",
  tagline: "Three on the grill. Order up!",
  description:
    "A night-market grill-sorting puzzle: drag skewers between grills and line up three of a kind to serve them before the clock runs out. Covered grills, ice, charcoal and foil surprises. 60 levels.",
  tags: ["Puzzle", "Match 3", "Sorting"],
  status: "live",
  accent: "from-orange-400 via-rose-500 to-fuchsia-700",
  levels: 60,
};

export const page: GamePage = {
  heading: "Sizzle Sort: the night market grill-sorting puzzle",
  title: "Sizzle Sort: Grill Sorting Match 3 Puzzle Game",
  description: "A grill-sorting puzzle set in a night market. Drag skewers from grill to grill and line up three of a kind to serve them before the clock runs out. When a grill is cleared, the next plate of food slides up. 60 levels with covered grills, frozen skewers, charcoal and foil-wrapped surprises, plus helpers like tongs, a side grill and iced tea to freeze the clock. Free in your browser.",
  short: "Sort skewers on the grill: three of a kind are served. 60 levels against the clock.",
  summary: "Sort skewers on the grill: three of a kind are served. 60 levels against the clock.",
  genre: [
    "Puzzle",
    "Sorting",
    "Match 3"
  ],
  keywords: [
    "grill sort",
    "food sort game",
    "match 3 sorting",
    "triple match puzzle",
    "skewer puzzle",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Drag a skewer onto another grill with a free spot, or tap a skewer and then tap a grill.",
    "Three of the same food on one grill are served. Serve them all before the clock runs out.",
    "When a grill is empty, the plate under it moves up onto the grill. The plate shows what's coming next.",
    "Covered grills open when you serve the food on the tag. Ice, charcoal and foil break when you serve a match on the same grill or the one next to it.",
    "Serve matches quickly in a row for combos, and use helpers when the grills get crowded."
  ],
  faq: [
    {
      q: "Is Sizzle Sort free?",
      a: "Yes. Sizzle Sort is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels does Sizzle Sort have?",
      a: "60 levels. They start with four grills and two foods and build up to fifteen grills, sixteen foods and every obstacle, with a hard level every few stages."
    },
    {
      q: "Is every level solvable?",
      a: "Yes. Every level was played through by a solver before it was added, so there is always a way to serve everything without helpers."
    },
    {
      q: "What if I run out of room?",
      a: "If every grill fills up, you can add a side grill, use the tongs or toss the grills, or just try the level again."
    },
    {
      q: "Does Sizzle Sort save my progress?",
      a: "Yes. Your stars, unlocked levels and helpers are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Sizzle Sort: the night market grill-sorting puzzle",
    title: "Sizzle Sort",
    subtitle: "Line up three skewers on the grill and serve them before time runs out!",
    badge: "Free puzzle game"
  }
};

export const seo: GameSeo = {
  kind: "match-3 sorting puzzle",
  intro: [
    "Sizzle Sort is a sorting puzzle set at a busy night-market grill. Drag skewers from grill to grill and line up three of the same food to serve them before the clock runs out. When a grill is cleared, the next plate of food slides up onto it.",
    "With 60 levels, the grills fill up with surprises: covered grills that open when you serve the food on their tag, frozen skewers, charcoal and foil-wrapped food. Helpers like tongs, a side grill and iced tea that freezes the clock get you out of a tight spot.",
  ],
  features: [
    "60 levels of grill sorting against the clock",
    "Covered grills, ice, charcoal and foil surprises",
    "Helpers: tongs, a side grill and iced tea to freeze the clock",
    "Combos for serving matches quickly in a row",
    "Drag or tap controls",
  ],
  tips: [
    "Check the plates under each grill. They show what's coming next, so plan space for it.",
    "Keep one grill as empty as you can. A free spot makes every move easier.",
    "Serve matches next to ice, charcoal and foil to break them early.",
    "Save iced tea for the end of a level, when the board is busiest.",
  ],
  faq: [
    { q: "What kind of game is Sizzle Sort?", a: "It is a match-3 sorting puzzle: move skewers between grills to group three of the same food and serve them." },
    { q: "Is Sizzle Sort timed?", a: "Yes. Each level has a clock. Iced tea freezes it for a short time when you need a breather." },
  ],
};

export const guide: GameGuide = {
  heading: "Keeping up with the grill in Sizzle Sort",
  paragraphs: [
    "Sorting games usually let you think forever. This one has a clock, so the skill is spotting the next easy match while you finish the current one. Quick serves in a row build a combo.",
    "Do not spend every free slot at once. A full grill has nowhere to move to, while one open space lets you swap your way to three of a kind. Check what is waiting on the plate below before you clear a grill.",
  ],
};
