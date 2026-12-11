import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Snapfit",
  src: "/snapfit/index.html",
  slug: "snapfit",
  heading: "Snapfit: slide the blocks, snap the pictures",
  description:
    "A sliding picture puzzle with 30 levels. Every picture is cut into pieces and scattered across colourful blocks. Slide the blocks through the gaps, line the pieces up and watch each picture snap together: cows and pigs, burgers, cupcakes, octopuses, rockets, dragons and more. Plan around arrow blocks, bolted blocks and frozen blocks before the timer runs out. Free in your browser.",
  short: "Slide the blocks, line up the pieces and snap every picture back together. 30 levels.",
  genre: ["Puzzle", "Brain", "Relaxing"],
  howTo: [
    "Drag a block to slide it. Blocks slide only through empty space, but they can go around corners.",
    "Each picture at the top is cut into pieces spread over several blocks. Line the pieces up in the right formation and the picture snaps together and clears.",
    "The formation can be anywhere on the board. Only how the pieces sit next to each other matters.",
    "One block can carry pieces of two pictures. When one of them snaps, the block breaks into smaller blocks.",
    "Arrow blocks slide only the way the arrows point, bolted blocks never move, and frozen blocks thaw after the number of pictures on them have snapped.",
    "Rebuild every picture before the timer runs out. Finish in par moves for 3 stars. Undo is free and Hint shows a good next move (3 per level).",
  ],
  faq: [
    { q: "Is Snapfit free?", a: "Yes. Snapfit is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "How many levels are there?", a: "30 levels across ten picture themes, from a sunny farm to a magic realm. Every level was cleared by a computer solver, so each one can be finished." },
    { q: "Does Snapfit save my progress?", a: "Yes. Your stars and unlocked levels are saved in your browser on this device." },
  ],
};

const TITLE = "Snapfit: Sliding Picture Block Puzzle";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/snapfit" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/snapfit", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["picture puzzle", "sliding block puzzle", "slide puzzle", "picture slide game", "brain teaser", "free browser game", "Oolo Games"],
};

export default function SnapfitPage() {
  return <EmbeddedGamePage game={GAME} />;
}
