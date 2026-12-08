import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Cable Fix",
  src: "/cable-fix/index.html",
  slug: "cable-fix",
  heading: "Cable Fix: connect the broken cable",
  description:
    "A wire-connecting puzzle: a cable has been cut in two, so draw wires to join every pin to the pin of the same colour. Wires can't cross each other, can't touch the wrong pin and can't pass through the cable, so some have to go the long way round. 40 levels with up to 8 colours, four-way junctions, metal plates and clipped wires. Free in your browser.",
  short: "Join the matching pins of a cut cable without crossing wires. 40 levels.",
  genre: ["Puzzle", "Logic"],
  howTo: [
    "Drag from a pin to the other pin of the same colour to draw a wire.",
    "Wires can't cross other wires, touch a pin of another colour or pass through a cable, bolt or plate.",
    "Some wires have to go round the outside of a cable end, so plan the order.",
    "Drag back along a wire to undo it, or tap a wire to remove it. Wires with metal clips are fixed.",
    "Connect every colour without hints and with 2 redraws or fewer for 3 stars.",
  ],
  faq: [
    { q: "Is Cable Fix free?", a: "Yes. Cable Fix is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "How many levels does Cable Fix have?", a: "40 levels. They start with two cables and 4 colours and build up to four cables, 8 colours, metal plates and clipped wires." },
    { q: "Is every level solvable?", a: "Yes. Every level was checked by a solver, and the hint button draws one wire of that solution for you." },
    { q: "Does Cable Fix save my progress?", a: "Yes. Your stars and unlocked levels are saved in your browser on this device." },
  ],
};

const TITLE = "Cable Fix: Connect the Wires Puzzle Game";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/cable-fix" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/cable-fix", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["connect the wires", "cable puzzle", "connect same colors", "draw line puzzle", "logic puzzle", "free browser game", "Oolo Games"],
};

export default function CableFixPage() {
  return <EmbeddedGamePage game={GAME} />;
}
