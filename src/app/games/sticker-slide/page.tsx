import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Sticker Slide",
  src: "/sticker-slide/index.html",
  slug: "sticker-slide",
  heading: "Sticker Slide: slide the tiles, collect the stickers",
  description:
    "A sliding picture puzzle with 50 levels and 50 cute stickers to collect. Slide the numbered tiles into their matching slots to finish each sticker, park tiles in spare slots, work around frozen tiles and rail tiles, and match tiles without numbers by their picture. Five chapters from Cozy Critters to Dreamland, from very easy to very hard. Free in your browser.",
  short: "Slide the numbered tiles into place to finish each cute sticker. 50 levels from easy to very hard.",
  genre: ["Puzzle", "Brain", "Relaxing"],
  howTo: [
    "Tap a tile next to an empty slot to slide it in, or drag it. Tap a tile further along a line to push the whole row.",
    "Every tile has a number. Slide each one into the slot with the same number to finish the sticker.",
    "The + slots outside the picture are spare parking spots. Use them to make room, then empty them again.",
    "Frozen tiles never move. Tiles with arrows only slide along their rail.",
    "Tiles with a ? have no number: hold Peek (or the P key) to see the finished sticker and match them by picture.",
    "Finish close to the best move count for three stars. Three stars also earn a new hint.",
  ],
  faq: [
    { q: "Is Sticker Slide free?", a: "Yes. Sticker Slide is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "Is there an undo?", a: "Yes. Undo takes back as many moves as you like, and Restart puts the level back to the start." },
    { q: "Does Sticker Slide save my progress?", a: "Yes. Your sticker book, stars, best move counts and hints are saved in your browser on this device." },
  ],
};

const TITLE = "Sticker Slide: Sliding Picture Tile Puzzle";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/sticker-slide" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/sticker-slide", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["sliding puzzle", "slide puzzle", "15 puzzle", "picture puzzle", "tile puzzle", "sticker game", "free browser game", "Oolo Games"],
};

export default function StickerSlidePage() {
  return <EmbeddedGamePage game={GAME} />;
}
