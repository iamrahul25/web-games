import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Still Bug",
  src: "/still-bug/index.html",
  slug: "still-bug",
  heading: "Still Bug: find the insect that is not moving",
  description:
    "A board full of detailed insects. Every one of them twitches, flicks an antenna, buzzes its wings or cleans its legs, except one. Find the bug that is not moving before the clock runs out. Houseflies, ladybugs, ants, beetles, bees and mosquitoes in big and tiny sizes, with near-still decoys, a drifting camera, crawling bugs and moments where every bug freezes at once. 30 levels, free in your browser.",
  short: "Dozens of twitching insects, one perfectly still. Find it before time runs out. 30 levels.",
  genre: ["Puzzle", "Observation"],
  howTo: [
    "Press Start and watch the board. Every bug moves now and then, except one.",
    "Tap the bug that never moves. A wrong tap scares that bug away and costs 5 seconds.",
    "Moving bugs pause between movements, so watch for a few seconds before you tap.",
    "Later levels add decoys that barely move: only one leg or one antenna, with long pauses.",
    "Find the still bug quickly for 3 stars. Hint circles the area it is in, but caps you at 2 stars.",
  ],
  faq: [
    { q: "Is Still Bug free?", a: "Yes. Still Bug is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "How many levels does Still Bug have?", a: "30 levels, from 13 houseflies to 88 mixed insects with decoys, a drifting camera and crawling bugs." },
    { q: "Is the still bug the same every time?", a: "No. Each attempt picks a new still bug and a new arrangement, so you can't memorise the answer." },
    { q: "Does Still Bug save my progress?", a: "Yes. Your stars and unlocked levels are saved in your browser on this device." },
  ],
};

const TITLE = "Still Bug: Find the Bug That Is Not Moving";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/still-bug" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/still-bug", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["find the fly that is not moving", "find the bug not moving", "spot the odd one out", "observation game", "insect puzzle", "free browser game", "Oolo Games"],
};

export default function StillBugPage() {
  return <EmbeddedGamePage game={GAME} />;
}
