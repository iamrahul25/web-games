import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Rink Rush",
  src: "/rink-rush/index.html",
  slug: "rink-rush",
  heading: "Rink Rush: fast air hockey on ice against bots",
  description:
    "A fast air hockey game on a glossy ice rink. Take on 25 bot opponents in a career across five tiers, Rookie, Pro, Ace, Elite and Legend, from easy to insane, each match played first to a target score. Or set up a quick match at any difficulty, first to 3, 5, 7 or 10. Bank shots, speed readouts, slow-motion match points and an On Fire streak. Free in your browser.",
  short: "Fast air hockey on ice. Beat 25 bots across five tiers from Rookie to Legend, or play a quick match.",
  genre: ["Arcade", "Sports", "Action"],
  howTo: [
    "Move your mallet with the mouse, your finger or the arrow keys. It stays on your half of the table, the left side (the bottom when you play upright).",
    "Hit the puck into the goal on the far side. The first to reach the match's target score wins.",
    "Swing through the puck for a hard shot. The faster your mallet moves, the faster the puck flies; your speed shows in km/h.",
    "Bounce shots off the side rails to get past the bot's mallet, and stay between the puck and your goal when you defend.",
    "Career: five tiers of five bots, Easy, Medium, Hard, Very hard and Insane. Win a match to unlock the next one. Let in fewer goals for more stars.",
    "On a phone, turn it sideways: the game goes full screen in landscape. You can also choose to play upright.",
  ],
  faq: [
    { q: "Is Rink Rush free?", a: "Yes. Rink Rush is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "How many difficulty levels are there?", a: "Five: Easy (Rookie), Medium (Pro), Hard (Ace), Very hard (Elite) and Insane (Legend). Each career tier has five bots that get a little sharper, and each match has its own target score, from first to 3 up to first to 7." },
    { q: "Can I play on my phone?", a: "Yes. Turn your phone sideways and the game fills the screen in landscape. If you prefer, you can play upright with your goal at the bottom." },
    { q: "Does Rink Rush save my progress?", a: "Yes. Your unlocked matches, stars, wins and hardest shot are saved in your browser on this device." },
  ],
};

const TITLE = "Rink Rush: Air Hockey Game Online vs Bots";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/rink-rush" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/rink-rush", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["air hockey", "air hockey game", "hockey game online", "ice hockey game", "air hockey vs computer", "2D sports game", "free browser game", "Oolo Games"],
};

export default function RinkRushPage() {
  return <EmbeddedGamePage game={GAME} />;
}
