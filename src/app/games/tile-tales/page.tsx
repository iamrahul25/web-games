import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Tile Tales",
  src: "/tile-tales/index.html",
  slug: "tile-tales",
  heading: "Tile Tales: rebuild the picture, tile by tile",
  description:
    "A picture tile puzzle with 10 hand-illustrated scenes. Each picture is cut into tiles and shuffled. Drag a tile onto another to swap them: tiles that belong together snap into one piece and move as a group. Rebuild every picture, from a 20-tile winter village to a 70-tile underwater world. Free in your browser.",
  short: "Swap tiles to rebuild 10 illustrated scenes. Matching tiles snap together and move as one piece.",
  genre: ["Puzzle", "Jigsaw", "Relaxing"],
  howTo: [
    "Drag a tile and drop it on another to swap them. You can also tap a tile, then tap where it should go.",
    "When two tiles sit side by side the way they do in the picture, they snap into one piece. Pieces move together, wherever they are on the board.",
    "Drop a piece and the tiles in its way slide into the space it left.",
    "Hold Peek to see the finished picture. Hint shows a tile and where it fits.",
    "Finish in fewer moves for more stars: 3 stars needs about 0.7 moves per tile.",
  ],
  faq: [
    { q: "Is Tile Tales free?", a: "Yes. Tile Tales is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "How many pictures are there?", a: "10 illustrated scenes, from 20 tiles up to 70 tiles. Each one you finish unlocks the next." },
    { q: "Does Tile Tales save my progress?", a: "Yes. Your stars and unlocked pictures are saved in your browser on this device." },
  ],
};

const TITLE = "Tile Tales: Picture Tile Swap Puzzle";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/tile-tales" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/tile-tales", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["picture puzzle", "tile swap puzzle", "jigsaw puzzle online", "image puzzle", "swap puzzle", "free browser game", "Oolo Games"],
};

export default function TileTalesPage() {
  return <EmbeddedGamePage game={GAME} />;
}
