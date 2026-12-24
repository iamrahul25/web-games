import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 73;

export const game: GameEntry = {
  slug: "dunefall",
  title: "Dunefall",
  tagline: "Every block lands as sand.",
  description:
    "A falling-block puzzle where nothing stays square. Each block is one color of sand: turn it, slide it and drop it, and when it lands it crumbles, pours and settles into slopes. Join one color in an unbroken band from the left wall to the right wall and the whole band is swept away, letting everything above it pour down, sometimes into the next sweep. A fourth color of sand arrives at level 3 and a fifth at level 6.",
  tags: ["Puzzle", "Block", "Arcade", "Relaxing"],
  status: "live",
  accent: "from-amber-300 via-rose-500 to-violet-800",
  best: "best",
};

export const page: GamePage = {
  heading: "Dunefall: the falling-block puzzle made of sand",
  title: "Dunefall: Free Falling Sand Block Puzzle Online",
  description: "Play Dunefall free in your browser: drop colored blocks that crumble into sand, and join one color from wall to wall to sweep it away. Chains, five colors of sand and faster levels. Works on phones with swipes or buttons. No download, no sign-up.",
  short: "Drop blocks that crumble into colored sand, and join one color from wall to wall.",
  summary: "Turn and drop colored blocks that land as sand. A band of one color from the left wall to the right wall is swept away.",
  genre: [
    "Puzzle",
    "Block puzzle",
    "Arcade"
  ],
  keywords: [
    "dunefall",
    "falling sand game",
    "sand block puzzle",
    "falling block puzzle",
    "sand physics game",
    "color matching puzzle",
    "block stacking game",
    "relaxing puzzle game",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Move the falling block with the left and right arrow keys. On a phone, drag it with your finger or use the arrow buttons.",
    "Press the up arrow or X to turn it, and Z to turn it back. On a phone, tap the glass or the turn button.",
    "Hold the down arrow to lower it faster, or press Space to drop it at once. On a phone, drag down, flick down or use the drop button.",
    "When a block lands it crumbles into sand, which pours down every slope and settles.",
    "Join one color in an unbroken band from the left wall to the right wall and it is swept away. Grains touching at a corner count.",
    "Sweeps that follow from the same landing make a chain and score more. The game ends when the sand piles up to the top."
  ],
  faq: [
    {
      q: "Is Dunefall free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Can I play it on a phone?",
      a: "Yes. Drag the block with your finger, tap to turn it and flick down to drop it, or use the buttons under the glass."
    },
    {
      q: "Do I have to fill a whole row?",
      a: "No. The sand of one color only has to reach from the left wall to the right wall without a break. The band can be thin, crooked or climb up a slope."
    },
    {
      q: "How many colors are there?",
      a: "Three to start with: clay, saffron and jade. Lapis joins at level 3 and plum at level 6, which makes bands harder to build."
    },
    {
      q: "Which score counts on my profile?",
      a: "Your best score from any game. It is also kept on the title screen."
    }
  ],
  share: {
    alt: "Dunefall, a falling-block puzzle where colored blocks crumble into layers of sand in a glass at sunset",
    title: "Dunefall",
    subtitle: "Every block lands as sand.",
    badge: "Free falling-sand puzzle"
  }
};

export const seo: GameSeo = {
  kind: "falling-sand block puzzle",
  intro: [
    "Dunefall is a falling-block puzzle in a glass of colored sand. Blocks fall from the top one at a time, each in a single color. You turn them, slide them and drop them, and the moment one lands it crumbles into hundreds of grains that pour down the slopes and settle, the way sand does.",
    "There are no rows to fill. Instead, join one color in an unbroken band from the left wall to the right wall, and the whole band flashes and is swept away. Everything above it pours down, and if that brings two layers of a color together, they go too, as a chain. Every five sweeps the blocks fall faster, and new colors of sand join at levels 3 and 6.",
  ],
  features: [
    "Real falling sand: every block crumbles into grains that roll down slopes and fill gaps",
    "Sweeps that follow any shape, from a thin crooked line to a thick layer",
    "Chain sweeps that multiply the points when one sweep sets off another",
    "Three colors of sand to start, with lapis at level 3 and plum at level 6",
    "A preview of the next block and an outline that shows where this one will land",
    "Drag, tap and flick controls or on-screen buttons on phones, and full keyboard controls on a computer",
    "A desert at dusk, a wooden sand-art frame and the hiss of pouring sand",
  ],
  tips: [
    "Lay blocks flat and keep each color in its own layer across the glass.",
    "Check the Next block before you drop this one, so you know which layer it is for.",
    "Drop a block beside a band of its own color: the sand spreads into it and can close a gap at a wall.",
    "Keep the middle low. Sand piled in the middle runs out to both walls, where it can finish a band.",
    "A block of a color you can't use does least harm in a corner.",
    "Build two layers of a color with another band between them: when the band in the middle goes, they can meet for a chain.",
  ],
  faq: [
    { q: "How is the score counted in Dunefall?", a: "Every grain in a sweep is worth one point, times the chain (two for the second sweep after one landing, three for the third) and a bonus that grows by a quarter for every level. Dropping a block at once (Space, or a flick) earns two points for every block of height it falls." },
    { q: "When does Dunefall get faster?", a: "Every five sweeps you go up a level and blocks fall faster. Lapis sand joins at level 3 and plum at level 6." },
  ],
};

export const guide: GameGuide = {
  heading: "How to sweep more sand in Dunefall",
  paragraphs: [
    "Think in bands, not rows. A sweep only needs one color to touch both walls without a break, and the band can be as thin or as crooked as you like. Lay blocks flat, keep each color in its own layer across the glass, and use the Next preview to see which layer the block after this one belongs to. A block that is the wrong color for every layer is best dropped in a corner, where it breaks the fewest bands.",
    "Let the sand do some of the work. Grains roll down every slope, so a block dropped beside a band of its color spreads into it and can close a gap at a wall by itself. The big scores come from chains: when one band goes, everything above it pours down, and if two layers of a color were only kept apart by that band, they can meet and be swept as well, for twice the points.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "sand sandtris sand tetris tetris tetromino falling fall drop block blocks brick bricks colour color colors colours match grains pour crumble desert dune dunes physics endless high score relaxing";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 50_000_000;
