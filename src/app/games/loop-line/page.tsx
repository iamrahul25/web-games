import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Loop Line",
  src: "/loop-line/index.html",
  slug: "loop-line",
  heading: "Loop Line: draw the rails, time the trains",
  description:
    "Draw rails from each numbered station to the station of the same colour, then press Go. Every train leaves at the same moment, and none of them may crash. Draw loops and detours to make a train wait while another one passes. Later levels add rocks, trees and ponds, express and slow trains, and grey patrol trains that circle forever. 25 levels, free in your browser.",
  short: "Draw the rails, press Go, and get every train home without a crash. Loops make a train wait. 25 levels.",
  genre: ["Puzzle", "Timing"],
  howTo: [
    "Drag from a numbered station to the station of the same colour to lay a track.",
    "When every train has a track, press Go. All trains leave at the same time and at the same speed, unless marked express (⚡) or slow (🐢).",
    "Trains may cross each other's rails, but two trains must never touch. Draw a loop or a longer route to make a train wait.",
    "The number on a station is the train's length. Long trains take longer to clear a crossing.",
    "The time next to each destination shows when that train will be fully home.",
    "Use less track for more stars. Hint shows one working track, and a crash just sends you back to edit your rails.",
  ],
  faq: [
    { q: "Is Loop Line free?", a: "Yes. Loop Line is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "How many levels does Loop Line have?", a: "25 levels, from a single train to five trains with obstacles, express and slow trains and patrol trains." },
    {
      q: "Is every level solvable?",
      a: "Yes. For every level a program confirmed that the direct routes would crash, then found a working set of tracks with loops and ran the trains in the same simulation the game uses. The hint button shows those tracks.",
    },
    { q: "Does Loop Line save my progress?", a: "Yes. Your stars and unlocked levels are saved in your browser on this device." },
  ],
};

const TITLE = "Loop Line: Train Timing Puzzle";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/loop-line" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/loop-line", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["train puzzle", "draw the rails game", "train track game", "train collision puzzle", "timing puzzle", "free browser game", "Oolo Games"],
};

export default function LoopLinePage() {
  return <EmbeddedGamePage game={GAME} />;
}
