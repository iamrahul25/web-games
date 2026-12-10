import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Mowbot",
  src: "/mowbot/index.html",
  slug: "mowbot",
  heading: "Mowbot: mow every patch of grass",
  description:
    "A sliding lawn-mowing puzzle with 45 levels. Swipe and Mowbot, a little robot mower, rolls until something stops it. Mow every patch of grass while you dodge saw blades, ponds, spike traps and patrol saws, and use mud, arrow pads, portals and garden gates to steer. Free in your browser.",
  short: "Swipe a robot mower through 45 garden mazes. Mow all the grass, dodge the saws.",
  genre: ["Puzzle", "Maze", "Brain"],
  howTo: [
    "Swipe, or use the arrow keys or WASD. Mowbot rolls in that direction until it hits a hedge.",
    "Every grass tile Mowbot rolls over gets mowed. Mow all of it to finish the level.",
    "Saw blades, ponds and raised spikes break Mowbot. Spikes flip up and down after every move, and patrol saws step along their track.",
    "Mud stops Mowbot on the spot. Arrow pads turn it, portals warp it, and the button opens and closes the wooden gates. Tall grass needs two passes.",
    "Finish within par moves for 3 stars. Undo is free, and Hint shows the next move (3 per level).",
  ],
  faq: [
    { q: "Is Mowbot free?", a: "Yes. Mowbot is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "How many levels are there?", a: "45 levels, from Medium to Expert. Every level was checked by a solver, so each one can be finished." },
    { q: "Does Mowbot save my progress?", a: "Yes. Your stars and unlocked levels are saved in your browser on this device." },
  ],
};

const TITLE = "Mowbot: Sliding Lawn Mower Maze Puzzle";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/mowbot" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/mowbot", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["maze puzzle", "sliding puzzle", "lawn mower game", "fill the maze", "ice slide puzzle", "free browser game", "Oolo Games"],
};

export default function MowbotPage() {
  return <EmbeddedGamePage game={GAME} />;
}
