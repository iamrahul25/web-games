import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Pipe Bloom",
  src: "/pipe-bloom/index.html",
  slug: "pipe-bloom",
  heading: "Pipe Bloom: turn the pipes, water the garden",
  description:
    "A pipe-turning water puzzle with 50 levels. Tap pipes to turn them, join the water tank to the dry flower bed and watch the water rush through. Route around rocks, bolted pipes, cracked pipes, one-way pipes, ice and linked gears in as few taps as you can. Free in your browser.",
  short: "Turn the pipes, join the tap to the flower bed, and make the garden bloom. 50 levels.",
  genre: ["Puzzle", "Brain", "Relaxing"],
  howTo: [
    "Tap a pipe to give it a quarter turn clockwise. On a keyboard, move with the arrow keys and press Space.",
    "Join the water tank to the dry flower bed. Water flows the moment the pipes connect, and the level ends when it reaches the bed.",
    "You do not need every pipe. Most boards have several routes: the fewest taps earns 3 stars.",
    "Rocks block the way, bolted pipes do not turn, cracked pipes burst, arrow pipes flow one way, frozen pipes need a tap to break the ice, and gear pipes of one colour turn together.",
    "Undo is free, and Hint shows the next pipe to turn (3 per level).",
  ],
  faq: [
    { q: "Is Pipe Bloom free?", a: "Yes. Pipe Bloom is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "How many levels are there?", a: "50 levels, from Easy to Expert. Every level was checked by a solver, so each one can be finished." },
    { q: "Does Pipe Bloom save my progress?", a: "Yes. Your stars and unlocked levels are saved in your browser on this device." },
  ],
};

const TITLE = "Pipe Bloom: Pipe-Turning Water Puzzle";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/pipe-bloom" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/pipe-bloom", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["pipe puzzle", "water flow puzzle", "connect the pipes", "plumber game", "rotate pipes", "free browser game", "Oolo Games"],
};

export default function PipeBloomPage() {
  return <EmbeddedGamePage game={GAME} />;
}
