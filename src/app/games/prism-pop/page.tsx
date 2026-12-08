import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Prism Pop",
  src: "/prism-pop/index.html",
  slug: "prism-pop",
  heading: "Prism Pop: the glowing block puzzle",
  description:
    "A block puzzle: drag glossy blocks from the tray onto an 8×8 board and fill a whole row or column to make it pop. Clear several lines at once or keep clearing turn after turn for combos. Play endless Classic for a high score, or collect diamonds, hearts and stars across 40 Adventure levels. Free in your browser.",
  short: "Drag blocks onto the board and fill rows and columns to clear them. Classic and 40 Adventure levels.",
  genre: ["Puzzle", "Block puzzle"],
  howTo: [
    "Drag a block from the tray onto the board. Blocks can't be rotated.",
    "Fill a whole row or column and it clears. Lines that are about to clear light up while you drag.",
    "Clear several lines at once, or clear on turns close together, for combo points.",
    "You get three new blocks once all three are placed. The game ends when none of the blocks left will fit.",
    "In Adventure, clear the lines holding gems to collect them and finish the level.",
  ],
  faq: [
    { q: "Is Prism Pop free?", a: "Yes. Prism Pop is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "What modes are there?", a: "Classic is endless: play for the highest score. Adventure has 40 levels where you collect gems hidden in patterned boards." },
    { q: "Does Prism Pop save my game?", a: "Yes. Your best score and Adventure progress are saved in this browser, and an unfinished Classic game resumes where you left it." },
  ],
};

const TITLE = "Prism Pop: Block Puzzle Game";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/prism-pop" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/prism-pop", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["block puzzle", "block blast style", "8x8 block game", "line clear puzzle", "free browser game", "Oolo Games"],
};

export default function PrismPopPage() {
  return <EmbeddedGamePage game={GAME} />;
}
