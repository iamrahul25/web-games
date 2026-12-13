import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Snake Fill",
  src: "/snake-fill/index.html",
  slug: "snake-fill",
  heading: "Snake Fill: grow, coil and fill every tile",
  description:
    "A modern take on the classic snake game. Swipe or use the arrow keys to steer, eat fruit to grow and chain quick bites into combos for bigger points. Every run is endless: your score raises your level, the snake speeds up and, in the harder worlds, new walls drop onto the board. The ultimate goal is to cover every single tile. Five worlds with their own look, music and rules: Garden (walls wrap around), Dunes (solid walls), Frost (ice blocks fall every level), Neon (a glowing maze that grows) and Inferno (blazing speed and lava rocks). Golden fruit, coins, slow-mo, ghost and double-points power-ups, fill medals, missions, a daily gift and twelve skins. Free in your browser.",
  short: "Steer a growing snake, chain combos and try to fill the whole board. Five endless worlds from Garden to Inferno.",
  genre: ["Arcade", "Classic", "Casual"],
  howTo: [
    "Swipe anywhere, or use the arrow keys or WASD, to steer the snake. Quick double swipes are queued, so tight turns work.",
    "Eat fruit to grow. Eat the next fruit before the ring around it runs out to build a combo worth up to five times the points.",
    "Don't run into a wall, a block or your own body. In Garden the edges wrap around instead.",
    "Your score raises your level: the snake speeds up, and in Frost, Neon and Inferno new walls drop in. Levels never end.",
    "Grab golden fruit for five times the points, coins for skins, and power-ups: Slow calms the pace, Ghost passes through anything, ×2 doubles your points.",
    "Fill 25%, 50% and 75% of the board for bronze, silver and gold medals. Cover every tile for the crown.",
  ],
  faq: [
    { q: "Is Snake Fill free?", a: "Yes. Snake Fill is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "How many levels are there?", a: "Levels are endless. Each of the five worlds is one long run where your score raises your level, the speed climbs and walls keep arriving until you crash or fill the board." },
    { q: "Can you actually fill the whole board?", a: "Yes. When your snake covers every open tile you win the run, earn a big bonus and the crown medal for that world. Garden is the friendliest place to try." },
    { q: "Does Snake Fill save my progress?", a: "Yes. Best scores, fill medals, coins, skins, missions and your daily streak are saved in your browser on this device." },
  ],
};

const TITLE = "Snake Fill: Snake Game Online";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/snake-fill" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/snake-fill", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["snake game", "snake game online", "classic snake", "fill the board snake", "swipe snake game", "free browser game", "Oolo Games"],
};

export default function SnakeFillPage() {
  return <EmbeddedGamePage game={GAME} />;
}
