import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Critter Crate",
  src: "/critter-crate/index.html",
  slug: "critter-crate",
  heading: "Critter Crate: pack the critters into the box",
  description:
    "A block-fitting puzzle starring squishy critters. Drag foxes, pandas, frogs, piggies, penguins, tigers and more off the shelf and into the cardboard crate until every square is filled. They blink, watch your finger, squish when they land and fall asleep once they're settled. 45 levels, from 3 critters to 12, with bigger crates and critters you must turn later on. Free in your browser.",
  short: "Drag the squishy critters into the crate until every square is filled. 45 levels.",
  genre: ["Puzzle", "Block"],
  howTo: [
    "Drag a critter from the shelf onto the crate. It snaps into place if it fits.",
    "Fill every square of the crate to finish the level. Critters can't overlap.",
    "Drag a placed critter to move it again, or drop it back on the shelf.",
    "From level 16 some critters are turned the wrong way. Tap a critter on the shelf to turn it.",
    "Finish quickly without hints for 3 stars. Hint puts one critter in its spot.",
  ],
  faq: [
    { q: "Is Critter Crate free?", a: "Yes. Critter Crate is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "How many levels does Critter Crate have?", a: "45 levels, from 3 critters in a small crate to 12 critters in a big one where every piece needs turning." },
    { q: "Is every level solvable?", a: "Yes. Each crate is made by cutting it into critter shapes, so there is always at least one way to fill it. Hint shows that solution piece by piece." },
    { q: "Does Critter Crate save my progress?", a: "Yes. Your stars and unlocked levels are saved in your browser on this device." },
  ],
};

const TITLE = "Critter Crate: Animal Block Puzzle";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/critter-crate" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/critter-crate", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["animal block puzzle", "fit the animals in the box", "polyomino puzzle", "block fitting game", "cute puzzle game", "free browser game", "Oolo Games"],
};

export default function CritterCratePage() {
  return <EmbeddedGamePage game={GAME} />;
}
