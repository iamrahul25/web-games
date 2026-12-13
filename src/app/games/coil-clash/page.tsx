import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Coil Clash",
  src: "/coil-clash/index.html",
  slug: "coil-clash",
  heading: "Coil Clash: an endless snake arena against smart bots",
  description:
    "An endless snake arena in your browser. Steer a glowing snake around a huge hexagon arena, swallow pellets to grow longer and boost to cut other snakes off. Any snake whose head touches your body bursts into a feast of pellets. You share the arena with bots that have six different brains: Noodles barely look where they go, Wigglers chase the nearest snack, Sliders sniff out feasts, Hunters predict your path and try to cut you off, Elites boost out of trouble and coil around smaller snakes, and Apex predators hunt you first. Fallen bots keep coming back, so a run lasts as long as you survive. Level up through ranks from Hatchling to Eternal, grab Magnet, Turbo and Double power-ups, climb the live leaderboard and unlock sixteen skins. Pick Chill, Classic or Brutal to choose how sharp the bots are. Free, no download, no sign-up.",
  short: "Grow a glowing snake in an endless arena and outsmart bots with six brains, from sleepy Noodles to Apex predators.",
  genre: ["Arcade", "Action", "Casual"],
  howTo: [
    "Move your mouse to steer, or drag anywhere on a touch screen. The arrow keys or A and D also turn.",
    "Eat glowing pellets to grow. Big pellets from fallen snakes are worth much more.",
    "Hold click, Space or the bolt button to boost. Boosting burns a little length and leaves a trail of pellets.",
    "If your head touches another snake's body you crash. Make them crash into you instead and eat what they drop.",
    "In a head-on bump the bigger snake wins. Watch the dots under each bot's name: more dots means a smarter brain.",
    "Grab power-ups: Magnet pulls pellets in from afar, Turbo makes boosting free and faster, Double counts every bite twice.",
  ],
  faq: [
    { q: "Is Coil Clash free?", a: "Yes. Coil Clash is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "Am I playing against real people?", a: "No. Every other snake is a bot, so you can play any time, even offline. Bots come with six brain levels, and the arena mode you pick (Chill, Classic or Brutal) sets how many of the smart ones you meet." },
    { q: "How long does a game last?", a: "As long as you survive. The arena is endless: bots that crash come back as new snakes, and your rank keeps climbing the longer you grow." },
    { q: "Does Coil Clash save my progress?", a: "Yes. Your best length, most kills, top level, unlocked skins and settings are saved in your browser on this device." },
  ],
};

const TITLE = "Coil Clash: Snake Arena Game Online";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/coil-clash" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/coil-clash", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["snake io game", "snake arena game", "slither game online", "worm game", "snake game with bots", "free browser game", "Oolo Games"],
};

export default function CoilClashPage() {
  return <EmbeddedGamePage game={GAME} />;
}
