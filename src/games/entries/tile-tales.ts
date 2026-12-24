import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 49;

export const game: GameEntry = {
  slug: "tile-tales",
  title: "Tile Tales",
  tagline: "Swap the tiles. Snap the scene.",
  description:
    "A picture tile puzzle: swap tiles to rebuild 10 illustrated scenes. Tiles that belong together snap into one piece and move as a group. From 20 to 70 tiles.",
  tags: ["Puzzle", "Relaxing", "Brain"],
  status: "live",
  accent: "from-amber-200 via-orange-400 to-rose-500",
  levels: 10,
};

export const page: GamePage = {
  heading: "Tile Tales: rebuild the picture, tile by tile",
  title: "Tile Tales: Picture Tile Swap Puzzle",
  description: "A picture tile puzzle with 10 hand-illustrated scenes. Each picture is cut into tiles and shuffled. Drag a tile onto another to swap them: tiles that belong together snap into one piece and move as a group. Rebuild every picture, from a 20-tile winter village to a 70-tile underwater world. Free in your browser.",
  short: "Swap tiles to rebuild 10 illustrated scenes. Matching tiles snap together and move as one piece.",
  summary: "Swap tiles to rebuild 10 illustrated scenes. Matching tiles snap together and move as one piece.",
  genre: [
    "Puzzle",
    "Jigsaw",
    "Relaxing"
  ],
  keywords: [
    "picture puzzle",
    "tile swap puzzle",
    "jigsaw puzzle online",
    "image puzzle",
    "swap puzzle",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Drag a tile and drop it on another to swap them. You can also tap a tile, then tap where it should go.",
    "When two tiles sit side by side the way they do in the picture, they snap into one piece. Pieces move together, wherever they are on the board.",
    "Drop a piece and the tiles in its way slide into the space it left.",
    "Hold Peek to see the finished picture. Hint shows a tile and where it fits.",
    "Finish in fewer moves for more stars: 3 stars needs about 0.7 moves per tile."
  ],
  faq: [
    {
      q: "Is Tile Tales free?",
      a: "Yes. Tile Tales is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many pictures are there?",
      a: "10 illustrated scenes, from 20 tiles up to 70 tiles. Each one you finish unlocks the next."
    },
    {
      q: "Does Tile Tales save my progress?",
      a: "Yes. Your stars and unlocked pictures are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Tile Tales: swap tiles to rebuild illustrated scenes",
    title: "Tile Tales",
    subtitle: "Swap the tiles. Snap the pieces. Rebuild 10 illustrated scenes.",
    badge: "Free picture puzzle"
  }
};

export const seo: GameSeo = {
  kind: "picture tile swap puzzle",
  intro: [
    "Tile Tales is a relaxing picture puzzle with a twist. Each hand-drawn scene is cut into tiles and shuffled. Drag a tile onto another to swap them, and watch the picture come back together.",
    "The twist is how pieces join. Put two tiles side by side the way they sit in the picture and they snap into one piece, even if that piece is in the wrong spot. Pieces move as a group, and the tiles in their way slide aside, so you can build a corner anywhere and slide it home later.",
  ],
  features: [
    "10 detailed illustrations: a winter village, a bear bakery, a zoo, a jungle, a mela and more",
    "From 20 tiles up to 70 tiles, Medium to Expert",
    "Tiles snap into pieces that move together",
    "Hold Peek to see the picture; hints show a tile and where it fits",
    "Three stars for few moves, a timer to beat",
    "Touch, mouse and pinch-to-zoom on phones",
  ],
  tips: [
    "Start with the corners and edges, or with one bright object you can spot quickly.",
    "You don't have to build in place. Join a few tiles anywhere, then drag the whole piece home in one move.",
    "Before you drop a big piece, look at where the tiles in its way will slide to.",
    "Hold Peek for a second instead of guessing; it costs nothing.",
    "For three stars, plan swaps that place two tiles at once.",
  ],
  faq: [
    { q: "What kind of game is Tile Tales?", a: "It is a picture tile swap puzzle, a cousin of the jigsaw: you swap square tiles to rebuild an illustration, and matching tiles snap into pieces that move as one." },
    { q: "Is Tile Tales good for kids?", a: "Yes. The scenes are friendly cartoons, there is no timer pressure and no text to type, and Peek and Hint help when someone gets stuck." },
  ],
};

export const guide: GameGuide = {
  heading: "A calmer kind of jigsaw",
  paragraphs: [
    "Tile Tales sits between a jigsaw and a swap puzzle. There are no loose pieces to lose and nothing to rotate, yet you still get the small click of pieces joining, because matching neighbours snap together wherever they are on the board.",
    "That makes it a good game to wind down with, or to do alongside a child. Each of the ten scenes is busy with details, so start with something easy to name, a window, a face or a lantern, and grow the picture outward from it.",
  ],
};
