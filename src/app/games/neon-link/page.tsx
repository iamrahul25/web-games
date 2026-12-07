import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Neon Link",
  src: "/neon-link/index.html",
  slug: "neon-link",
  heading: "Neon Link: connect the dots line puzzle",
  description:
    "Draw a glowing line between each pair of matching dots. Lines can't cross, and every cell on the board must be filled. Boards grow from 5×5 to 12×12, with blocked cells, walls between cells, bridges where two lines cross and colour gates only one line may pass. 30 levels, free in your browser.",
  short: "Connect every pair of dots, never cross, fill every cell. 30 levels with walls, bridges and colour gates.",
  genre: ["Puzzle", "Logic"],
  howTo: [
    "Drag from a dot to the other dot of the same colour to draw a line.",
    "Lines can't cross or share a cell. Drawing over another line cuts it back.",
    "Finish when every pair is linked and every cell is filled.",
    "Dark holes can't be used, and glowing walls block a line from passing between two cells.",
    "On a bridge, one line goes over and one goes under, and both must be used. A colour gate only lets its own colour through.",
    "Tap a line to remove it. Draw each line once, with no hints, for three stars.",
  ],
  faq: [
    { q: "Is Neon Link free?", a: "Yes. Neon Link is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "How many levels does Neon Link have?", a: "30 levels, from a 5×5 board with three pairs to 12×12 boards with 14 pairs, walls, bridges and colour gates." },
    { q: "Is every level solvable?", a: "Yes. Every level is built from a finished board, and the hint button shows one line of that solution." },
    { q: "Does Neon Link save my progress?", a: "Yes. Your stars, best moves and unlocked levels are saved in your browser on this device." },
  ],
};

const TITLE = "Neon Link: Connect the Dots Line Puzzle";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/neon-link" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/neon-link", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["connect the dots", "dot connect puzzle", "line puzzle", "numberlink", "pipe puzzle", "free browser game", "Oolo Games"],
};

export default function NeonLinkPage() {
  return <EmbeddedGamePage game={GAME} />;
}
