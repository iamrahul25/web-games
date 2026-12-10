import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Loot Lasso",
  src: "/loot-lasso/index.html",
  slug: "loot-lasso",
  heading: "Loot Lasso: draw a rope, haul the treasure",
  description:
    "A rope-drawing treasure puzzle with 30 levels. Draw one rope from Rocco the raccoon, loop it around the gems he asks for and bring it back to him. The rope cinches tight and hauls everything inside up to the surface, so leave the rocks, boots and bombs outside. Rescue Pip the bunny and steer around bedrock, thorn bushes, lava, saw blades and fire vents. Free in your browser.",
  short: "Draw one loop around the gems Rocco needs. The rope pulls tight and hauls them up. 30 levels.",
  genre: ["Puzzle", "Drawing", "Physics"],
  howTo: [
    "Drag from Rocco down into the ground. The rope follows your finger and digs a path between the items.",
    "Loop around every gem Rocco asks for (shown top right), then bring the rope back to Rocco to close the loop.",
    "The rope pulls tight and hauls up everything inside the loop. Junk, the wrong gems and bombs must stay outside.",
    "The rope can't go through bedrock. Thorns, lava, saw blades and fire vents cut it, and the cut piece is lost.",
    "Drag back over the rope or tap Undo to rewind. Use less rope for more stars. Hint shows a loop that works (3 per level).",
  ],
  faq: [
    { q: "Is Loot Lasso free?", a: "Yes. Loot Lasso is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "How many levels are there?", a: "30 levels across three worlds: Dusty Dunes, Bramble Meadow and Canyon Sunset. A solver checks that every level can be finished." },
    { q: "Does Loot Lasso save my progress?", a: "Yes. Your stars, best rope lengths and unlocked levels are saved in your browser on this device." },
  ],
};

const TITLE = "Loot Lasso: Draw the Rope, Pull the Treasure";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/loot-lasso" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/loot-lasso", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["draw puzzle", "rope puzzle", "lasso game", "treasure puzzle", "line drawing game", "free browser game", "Oolo Games"],
};

export default function LootLassoPage() {
  return <EmbeddedGamePage game={GAME} />;
}
