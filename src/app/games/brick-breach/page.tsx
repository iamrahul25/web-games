import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Brick Breach",
  src: "/brick-breach/index.html",
  slug: "brick-breach",
  heading: "Brick Breach: get the ball through the gap",
  description:
    "A brick-breaker with a twist. A giant wall of tiny bricks has a channel carved into it, shaped like a letter or number, with a narrow gap at the door. Bounce the ball through the gap, slip past the yellow key bricks and watch it carve lines through the whole wall. Split it with ×2 and ×3 boosters. 30 levels with narrower doors, roof hatches and trickier shapes. Free in your browser.",
  short: "Bounce the ball through a narrow gap into the wall and watch it carve through every brick. 30 levels.",
  genre: ["Arcade", "Brick breaker"],
  howTo: [
    "Slide your finger (or mouse) to move the paddle, then tap to launch the ball.",
    "Aim for the narrow gap in the grey wall. The edge of the paddle sends the ball at a sharper angle.",
    "Follow the channel to the yellow key bricks. Once the ball is through, it smashes every brick it passes.",
    "Tap ×2 or ×3 to split every ball. They work best once a ball is inside the wall.",
    "Clear the whole wall without dropping a ball for 3 stars.",
  ],
  faq: [
    { q: "Is Brick Breach free?", a: "Yes. Brick Breach is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "How many levels does Brick Breach have?", a: "30 levels. The doors get narrower, some open on the roof, and the channels take the shape of letters and numbers." },
    { q: "Why doesn't the ball bounce off the coloured bricks?", a: "In Brick Breach only the grey walls bounce the ball. Coloured bricks break as the ball passes through, so once it gets inside the wall it carves lines until everything is gone." },
    { q: "Does Brick Breach save my progress?", a: "Yes. Your stars and unlocked levels are saved in your browser on this device." },
  ],
};

const TITLE = "Brick Breach: Brick Breaker Through the Gap";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/brick-breach" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/brick-breach", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["brick breaker", "breakout game", "satisfying brick game", "ball through the gap", "arcade game", "free browser game", "Oolo Games"],
};

export default function BrickBreachPage() {
  return <EmbeddedGamePage game={GAME} />;
}
