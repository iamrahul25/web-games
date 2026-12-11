import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Ringlet",
  src: "/ringlet/index.html",
  slug: "ringlet",
  heading: "Ringlet: twist the rings, set them free",
  description:
    "A ring-twisting release puzzle with 30 levels. Tap rings to turn them, slip every clasp into a gap and watch the freed rings float away, taking kittens, flowers, cupcakes, fish and stars with them. Plan around full rings, bolts, ice, backward turners and twin rings within the move limit. Free in your browser.",
  short: "Twist the rings, slip every clasp into a gap and set them all free. 30 levels.",
  genre: ["Puzzle", "Brain", "Relaxing"],
  howTo: [
    "Tap a ring or rod to give it a quarter turn. On a keyboard, move with the arrow keys and press Space.",
    "A clasp is the short arm that sticks out of a piece. When it touches the ring next to it, the two are locked together, shown by a small white clip.",
    "A piece with no locks floats away. Freeing one piece can free its neighbours too, so releases chain.",
    "Clear the whole board before you run out of moves. Clear it in par moves for 3 stars.",
    "Full rings have no gap, bolted pieces never turn, frozen pieces need a tap to crack the ice, pink-arrow pieces turn backwards, and twin rings with a chain badge turn together.",
    "Undo is free, and Hint shows a good next move (3 per level).",
  ],
  faq: [
    { q: "Is Ringlet free?", a: "Yes. Ringlet is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "How many levels are there?", a: "30 levels across five themes, from Medium to Expert. Every level was cleared by a computer solver, so each one can be finished within its move limit." },
    { q: "Does Ringlet save my progress?", a: "Yes. Your stars and unlocked levels are saved in your browser on this device." },
  ],
};

const TITLE = "Ringlet: Ring-Twisting Release Puzzle";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/ringlet" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/ringlet", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["ring puzzle", "rotate rings", "untangle rings", "ring release puzzle", "brain teaser", "free browser game", "Oolo Games"],
};

export default function RingletPage() {
  return <EmbeddedGamePage game={GAME} />;
}
