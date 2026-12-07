import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  "name": "Glaze",
  "src": "/glaze/index.html",
  "heading": "Glaze: close every loop puzzle",
  "description": "Tap tiles to rotate curved cobalt lines until every end meets another and the pattern forms closed loops, like painting a blue-and-white porcelain plate. Finished plates fire into gold. A free, relaxing loop puzzle with 25 levels, plus pinned, double-turn and twin tiles. Play instantly in your browser.",
  "short": "Rotate the tiles until every line joins into closed loops. 25 levels, free in your browser.",
  "genre": [
    "Puzzle",
    "Relaxing"
  ],
  "howTo": [
    "Tap a tile to turn it a quarter turn clockwise. Right-click turns it the other way.",
    "Every line end must meet a line end on the next tile. Lines that still have a loose end look lighter.",
    "When nothing is left loose, every loop is closed and the plate turns gold.",
    "Pinned tiles can't turn. Tiles marked 2 spin half a circle per tap. Twin tiles share a colour and turn together.",
    "Match the par move count without hints for three stars."
  ],
  "slug": "glaze",
  "faq": [
    {
      "q": "Is Glaze free?",
      "a": "Yes. Glaze is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      "q": "How many levels does Glaze have?",
      "a": "There are 25 levels, from a 3×4 grid to 8×12, with pinned, double-turn and twin tiles in later levels."
    },
    {
      "q": "Is every level solvable?",
      "a": "Yes. Every level is built from a finished pattern of closed loops and then scrambled."
    },
    {
      "q": "Does Glaze save my progress?",
      "a": "Yes. Your stars and unlocked levels are saved in your browser on this device."
    }
  ]
};

const TITLE = "Glaze: Close Every Loop Puzzle";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/glaze" },
  openGraph: {
    siteName: SITE.name,
    locale: "en_US",
    title: TITLE,
    description: GAME.short,
    url: "/games/glaze",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["loop puzzle", "infinity loop style game", "rotate tiles puzzle", "connect the lines puzzle", "relaxing puzzle", "free browser game", "Oolo Games"],
};

export default function GlazePage() {
  return <EmbeddedGamePage game={GAME} />;
}
