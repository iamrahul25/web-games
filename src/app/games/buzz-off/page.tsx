import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Buzz Off",
  src: "/buzz-off/index.html",
  slug: "buzz-off",
  heading: "Buzz Off: draw to save the hamster from the bees",
  description:
    "A draw-to-save physics puzzle. Draw one line to shield a little hamster from a swarm of angry bees, then let go: your line drops with real physics and the bees attack for 10 seconds, pushing on your shield and searching for any gap. Use less ink for three stars. 30 levels with water, lava, spikes, ice, falling rocks, no-draw zones and drifting rafts. Free in your browser.",
  short: "Draw one line to shield the hamster, then survive the swarm for 10 seconds. 30 physics levels.",
  genre: ["Puzzle", "Physics", "Casual"],
  howTo: [
    "Press and drag on the picture to draw one line. Let go and the line becomes solid and drops with gravity.",
    "As soon as you let go, the bees leave the hive and attack the hamster for 10 seconds. Keep every bee off it until the clock runs out.",
    "Bees fly around walls and search your shield for gaps, and the swarm pushes on it, so lean it on the ground or a wall and close every opening.",
    "You can't draw through rocks, the hive, the hamster or red no-draw zones. Watch out for water, lava and spikes: don't let your shield shove the hamster in.",
    "Ink is limited. Keep at least half of it for 3 stars and a quarter for 2. Stuck? Tap Hint to see a shield that works.",
  ],
  faq: [
    { q: "Is Buzz Off free?", a: "Yes. Buzz Off is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "How many levels does Buzz Off have?", a: "30 levels in four groups: Easy, Medium, Hard and Expert. Each one unlocks the next." },
    { q: "Can every level be beaten?", a: "Yes. Every level has a known shield that survives the swarm, checked by a computer player over many bee flights before release. The Hint button shows it." },
    { q: "Does Buzz Off save my progress?", a: "Yes. Your stars and unlocked levels are saved in your browser on this device." },
  ],
};

const TITLE = "Buzz Off: Draw to Save the Hamster from the Bees";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/buzz-off" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/buzz-off", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["draw to save", "save the hamster", "bee game", "draw a line game", "physics drawing puzzle", "protect from bees", "free browser game", "Oolo Games"],
};

export default function BuzzOffPage() {
  return <EmbeddedGamePage game={GAME} />;
}
