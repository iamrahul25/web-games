import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 48;

export const game: GameEntry = {
  slug: "water-sort",
  title: "Water Sort",
  tagline: "Pour, stack, sort every colour.",
  description:
    "A liquid sorting puzzle: pour coloured water between glass tubes until each one holds a single colour. 40 hard levels up to 12 colours, with mystery layers and one-spare-tube challenges.",
  tags: ["Puzzle", "Sorting", "Brain"],
  status: "live",
  accent: "from-sky-300 via-blue-500 to-fuchsia-500",
  levels: 40,
};

export const page: GamePage = {
  heading: "Water Sort: pour and sort the coloured liquids",
  title: "Water Sort Puzzle: Pour and Sort the Colours",
  description: "A liquid sorting puzzle. Tap a tube, then tap another to pour: liquid only lands on the same colour or in an empty tube. Sort every colour into its own tube. 40 hard levels up to 12 colours, with mystery layers that hide their colour until they reach the top and levels with only one spare tube. Finish in par for three stars. Free in your browser.",
  short: "Pour coloured liquids between tubes until every tube holds one colour. 40 hard levels.",
  summary: "Pour coloured liquids between tubes until every tube holds one colour. 40 hard levels.",
  genre: [
    "Puzzle",
    "Sorting",
    "Brain"
  ],
  keywords: [
    "water sort",
    "water sort puzzle",
    "color sort",
    "liquid sort",
    "sort puzzle",
    "pour puzzle",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Tap a tube to pick it up, then tap another tube to pour into it.",
    "Liquid only pours onto the same colour or into an empty tube, and only as much as fits.",
    "Sort every colour into its own tube. A full tube of one colour gets a cork.",
    "A \"?\" layer hides its colour until everything above it has been poured away.",
    "Finish in par or fewer pours for 3 stars. Undo is free; Hint shows a good next pour; +Tube adds a spare tube but limits you to 2 stars."
  ],
  faq: [
    {
      q: "Is Water Sort free?",
      a: "Yes. Water Sort is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels does Water Sort have?",
      a: "40 levels in four groups: Easy, Medium, Hard and Expert. Each one unlocks the next."
    },
    {
      q: "Can every level be solved?",
      a: "Yes. Every level was checked by a solver before release, and par comes from a short solution it found."
    },
    {
      q: "Does Water Sort save my progress?",
      a: "Yes. Your stars and unlocked levels are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Water Sort: pour coloured liquids until every tube holds one colour",
    title: "Water Sort",
    subtitle: "Pour, stack and sort every colour into its own tube. 40 hard levels.",
    badge: "Free sorting puzzle"
  }
};

export const seo: GameSeo = {
  kind: "liquid sorting puzzle",
  intro: [
    "Water Sort is a calm but tricky sorting puzzle. Glass tubes hold layers of coloured liquid, all mixed up. Tap a tube, then tap another to pour: the top colour flows over, but only onto the same colour or into an empty tube, and only as much as fits. Sort every colour into a tube of its own.",
    "The early levels teach the pour. Later ones pack up to 12 colours into 14 tubes, hide buried layers behind a \"?\" until they reach the top, and leave you only one spare tube, so every pour has to count.",
  ],
  features: [
    "40 levels from Easy to Expert, every one checked solvable",
    "Tubes tilt as they pour, with the liquid staying level, a falling stream, splashes and bubbles",
    "Mystery \"?\" layers and one-spare-tube challenges",
    "Free undo, hints from a built-in solver and an extra-tube boost",
    "Three stars for finishing in par",
    "Light and dark looks, touch, mouse and keyboard controls",
  ],
  tips: [
    "Use empty tubes as a workspace, not a parking spot. Free one up again as soon as you can.",
    "Pour onto a colour only when it gets you closer to a full tube. Shuffling the same colour back and forth wastes moves.",
    "Look for the colour that is nearest the top in the most tubes and clear that one first.",
    "Before a pour, check what it uncovers. Exposing a colour that has nowhere to go can trap you.",
    "With only one spare tube, plan two or three pours ahead and undo freely when you hit a dead end.",
  ],
  faq: [
    { q: "What kind of game is Water Sort?", a: "It is a colour sorting puzzle in the water sort or liquid sort family: you pour coloured liquids between tubes until each tube holds one colour." },
    { q: "What happens if I get stuck?", a: "The game tells you when there is no way left to finish. Undo is free, Hint shows a good next pour, and +Tube adds one spare tube per level." },
  ],
};

export const guide: GameGuide = {
  heading: "How to solve hard water sort levels",
  paragraphs: [
    "Hard levels are decided by your empty tubes. Before the first pour, look for a move that empties a tube completely, because an empty tube can hold any colour and gives you room to fix mistakes. A pour that only moves a colour sideways is usually wasted.",
    "With hidden \"?\" layers you cannot plan the whole board, so plan to learn it: uncover layers while keeping one tube free, then use undo to go back and pour in a better order now that you know what was underneath.",
  ],
};
