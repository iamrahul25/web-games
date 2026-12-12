import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Tiltwood",
  src: "/tiltwood/index.html",
  slug: "tiltwood",
  heading: "Tiltwood: tilt the board, roll the marble home",
  description:
    "A 3D wooden labyrinth with 30 levels. Tilt the board with your phone, a floating joystick, your mouse or the arrow keys and roll a steel marble past the holes into the glowing cup. Grab keys to lower golden gates, save checkpoints, glide over slippery frost and slow down on soft moss across five worlds, from Maple Morning to Ebony & Gold. Free in your browser.",
  short: "Tilt the wooden board and roll the marble past the holes into the glowing cup. 30 levels in 3D.",
  genre: ["Arcade", "Physics", "Relaxing"],
  howTo: [
    "Tilt the board and the marble rolls downhill. On a phone, tilt the phone itself (Controls → Tilt) or drag anywhere on the board like a joystick.",
    "On a computer, drag on the board, use the arrow keys or WASD, or switch Controls to Mouse and just move the mouse over the board.",
    "Roll the marble into the glowing cup to finish the level. Holes swallow the marble and send it back to the start or your last checkpoint.",
    "Roll over a teal ring to save a checkpoint. Collect a key to lower the matching gate; with two keys, the silver one comes first.",
    "Frosted glass is slippery and green moss slows the marble right down.",
    "Earn a star for finishing, one for no falls and one for beating the par time. Stars unlock new marbles.",
  ],
  faq: [
    { q: "Is Tiltwood free?", a: "Yes. Tiltwood is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "Can I play by tilting my phone?", a: "Yes. Choose Use phone tilt on the start card, or tap Controls until it says Tilt. Tap the board at any time to level it to how you are holding the phone." },
    { q: "Does Tiltwood save my progress?", a: "Yes. Your stars, best times, unlocked levels and chosen marble are saved in your browser on this device." },
  ],
};

const TITLE = "Tiltwood: 3D Tilt Maze Marble Game";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/tiltwood" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/tiltwood", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["tilt maze", "labyrinth game", "marble maze", "ball maze game", "3D maze", "tilt game", "free browser game", "Oolo Games"],
};

export default function TiltwoodPage() {
  return <EmbeddedGamePage game={GAME} />;
}
