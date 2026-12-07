import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  "name": "Tumble Brick",
  "src": "/tumble-brick/index.html",
  "heading": "Tumble Brick: 3D block rolling puzzle",
  "description": "Roll a tall brick across floating tiles and drop it standing upright into the glowing hole. Dodge fragile tiles, lava, crumbling floors and one-way arrows, flip bridges with switches and jump through portals. A free 3D block puzzle with 25 levels. Play instantly in your browser.",
  "short": "Roll the brick and drop it upright into the hole. 25 levels with lava, switches and portals.",
  "genre": [
    "Puzzle",
    "3D",
    "Logic"
  ],
  "howTo": [
    "Roll the brick with the arrow keys, WASD, a swipe or the on-screen pad. Each roll tips it onto its next side.",
    "Standing up, the brick covers one tile. Lying down, it covers two.",
    "Drop the brick standing upright into the glowing hole to clear the level.",
    "Cracked orange tiles break under a standing brick. Lava burns on touch. Sandy tiles crumble once you roll off them.",
    "Arrow tiles only let you roll onto them in the arrow's direction. Round switches flip the plank bridges when any part of the brick lands on them; X switches need the brick standing up.",
    "Stand on a portal to jump to its twin. Falling off only takes you back one step."
  ],
  "slug": "tumble-brick",
  "faq": [
    {
      "q": "Is Tumble Brick free?",
      "a": "Yes. Tumble Brick is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      "q": "How many levels does Tumble Brick have?",
      "a": "There are 25 levels. New obstacles arrive every few levels: fragile tiles, lava, switches and bridges, crumbling tiles, one-way arrows and portals."
    },
    {
      "q": "Is every level solvable?",
      "a": "Yes. Every level was checked by a solver, and par is its shortest solution."
    },
    {
      "q": "Can I play Tumble Brick on my phone?",
      "a": "Yes. Swipe on the board or use the on-screen pad."
    }
  ]
};

const TITLE = "Tumble Brick: 3D Block Rolling Puzzle";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/tumble-brick" },
  openGraph: {
    siteName: SITE.name,
    locale: "en_US",
    title: TITLE,
    description: GAME.short,
    url: "/games/tumble-brick",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["block rolling puzzle", "roll the block game", "block escape", "3D puzzle game", "bloxorz style puzzle", "free browser game", "Oolo Games"],
};

export default function TumbleBrickPage() {
  return <EmbeddedGamePage game={GAME} />;
}
