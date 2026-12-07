import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  "name": "Lumen Board",
  "src": "/lumen-board/index.html",
  "heading": "Lumen Board: light every bulb circuit puzzle",
  "description": "Tap tiles on a circuit board to turn the copper wires and carry power from the plug to every light bulb. Powered traces glow with flowing current and bulbs light up with sparks. A free connect-the-wires puzzle with 20 levels from 3×3 to 8×9, hints and undo. Play instantly in your browser.",
  "short": "Turn the wires to carry power from the plug to every bulb. 20 levels, free in your browser.",
  "genre": [
    "Puzzle",
    "Logic"
  ],
  "howTo": [
    "Tap a tile to turn its wire a quarter turn clockwise. Right-click turns it the other way.",
    "Power flows from the plug through every wire that touches the next one.",
    "Light every bulb on the board to clear the level. Spare wires that lead nowhere are only there to mislead you.",
    "Use Undo to take a move back, or Hint to turn one wrong tile into place.",
    "Match the par move count without hints for three stars."
  ],
  "slug": "lumen-board",
  "faq": [
    {
      "q": "Is Lumen Board free?",
      "a": "Yes. Lumen Board is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      "q": "How many levels does Lumen Board have?",
      "a": "There are 20 levels, from a 3×3 board with one bulb to an 8×9 board with ten bulbs. Each level unlocks the next."
    },
    {
      "q": "Is every level solvable?",
      "a": "Yes. Every level is built from a working circuit and then scrambled, so a solution always exists."
    },
    {
      "q": "Does Lumen Board save my progress?",
      "a": "Yes. Your stars and unlocked levels are saved in your browser on this device."
    }
  ]
};

const TITLE = "Lumen Board: Light Every Bulb Puzzle";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/lumen-board" },
  openGraph: {
    siteName: SITE.name,
    locale: "en_US",
    title: TITLE,
    description: GAME.short,
    url: "/games/lumen-board",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["light all bulbs puzzle", "connect the wires game", "circuit puzzle", "rotate pipes puzzle", "logic puzzle", "free browser game", "Oolo Games"],
};

export default function LumenBoardPage() {
  return <EmbeddedGamePage game={GAME} />;
}
