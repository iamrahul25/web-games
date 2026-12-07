import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Snip Island",
  src: "/snip-island/index.html",
  slug: "snip-island",
  heading: "Snip Island: cut the island, save the animals",
  description:
    "A swipe-to-cut logic puzzle. Wolves and foxes share a little island with lambs, bunnies and chicks. Swipe across the sea to snip the island into pieces, so that no hungry predator is left on the same piece as its prey. Wolves eat lambs and bunnies, foxes eat chicks and bunnies. Cut around rocks, never through an animal, and watch out for animals that wander. 45 levels, from one cut to four. Free in your browser.",
  short: "Swipe across the sea to cut the island and keep the wolves away from the lambs. 45 levels.",
  genre: ["Puzzle", "Logic"],
  howTo: [
    "Swipe across the island, starting and ending in the water, to cut it into pieces.",
    "Every wolf and fox must end up on a different piece from the animals it eats.",
    "Wolves eat lambs and bunnies. Foxes eat chicks and bunnies. They leave everyone else alone.",
    "You can't cut through an animal or a rock. The cut line turns red if it isn't allowed.",
    "You only have a few cuts. Solve it in the fewest cuts without a hint for 3 stars.",
  ],
  faq: [
    { q: "Is Snip Island free?", a: "Yes. Snip Island is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "How many levels does Snip Island have?", a: "45 levels. They add rocks, foxes and chicks, friendly neighbours and wandering animals, and go up to four cuts." },
    { q: "Is every level solvable?", a: "Yes. Every island is built from a known set of cuts, and Hint shows the next one as a golden line." },
    { q: "Does Snip Island save my progress?", a: "Yes. Your stars and unlocked levels are saved in your browser on this device." },
  ],
};

const TITLE = "Snip Island: Cut the Island Puzzle";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/snip-island" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/snip-island", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["cut the island game", "save the animals puzzle", "swipe to cut puzzle", "wolf and sheep puzzle", "logic puzzle", "free browser game", "Oolo Games"],
};

export default function SnipIslandPage() {
  return <EmbeddedGamePage game={GAME} />;
}
