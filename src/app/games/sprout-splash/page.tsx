import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Sprout Splash",
  src: "/sprout-splash/index.html",
  slug: "sprout-splash",
  heading: "Sprout Splash: dig a path for the water",
  description:
    "Drag your finger to dig tunnels through the dirt and guide flowing water down to a thirsty sprout in its pot. Water only runs down and sideways, so plan your route around rocks, collect the golden flowers on the way and keep the pot filling. Later levels add water-eating moss, toxic ooze, gates to tap open and lava that turns water to stone. 30 levels of increasing difficulty, free in your browser.",
  short: "Dig tunnels and guide the water to a thirsty sprout. 30 levels with moss, ooze, gates and lava.",
  genre: ["Puzzle", "Physics"],
  howTo: [
    "Drag over the dirt to dig. The water starts flowing as soon as your tunnel reaches it.",
    "Water only runs down and sideways, never uphill, and it can't pass through rock.",
    "Fill the sprout's pot to 100% to finish the level. Lead the water past the golden flowers to collect up to three.",
    "Empty caves and dead ends swallow water. Moss soaks it up and grows, so keep your tunnel away from it.",
    "Purple ooze turns water toxic and wilts the sprout. Lava turns water into stone, which can block your tunnel.",
    "Tap a gate to open it and tap again to close it.",
  ],
  faq: [
    { q: "Is Sprout Splash free?", a: "Yes. Sprout Splash is free to play in your browser on oolo.live, with no download and no sign-up." },
    {
      q: "How many levels does Sprout Splash have?",
      a: "There are 30 levels. New obstacles arrive as you go: rocks and caves first, then moss, toxic ooze, gates and lava, and finally all of them together.",
    },
    {
      q: "Can every level be finished?",
      a: "Yes. Every level was checked by a program that dug a tunnel through it with the same water simulation, watered the sprout and reached all three flowers.",
    },
    { q: "Does Sprout Splash save my progress?", a: "Yes. Your flowers and unlocked levels are saved in your browser on this device." },
  ],
};

const TITLE = "Sprout Splash: Dig the Water Puzzle";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/sprout-splash" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/sprout-splash", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["water puzzle", "dig the dirt game", "guide the water", "physics puzzle", "water flow game", "free browser game", "Oolo Games"],
};

export default function SproutSplashPage() {
  return <EmbeddedGamePage game={GAME} />;
}
