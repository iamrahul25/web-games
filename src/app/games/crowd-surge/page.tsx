import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Crowd Surge",
  src: "/crowd-surge/index.html",
  slug: "crowd-surge",
  heading: "Crowd Surge: a 3D crowd runner with number gates",
  description:
    "A 3D crowd runner across five island tracks. Steer your crowd through number gates that add, subtract, multiply or divide it, dodge spinning bars, saws, spike pads and giant hammers, recruit idle runners, crush rival crowds, storm the fort and climb ten multiplier steps for coins. Spend coins on crowd skins. Free in your browser.",
  short: "Multiply your crowd through number gates, dodge traps, crush rival crowds and climb the multiplier steps.",
  genre: ["Arcade", "Runner", "Action"],
  howTo: [
    "Drag left and right (or use the arrow keys) to steer your crowd.",
    "Run through the gate that grows your crowd most: + and × are blue, − and ÷ are red.",
    "Dodge spinning bars, saws, spike pads and hammers; each one picks off runners it touches.",
    "Touch grey idle runners to recruit them. Run into a red crowd and the bigger crowd wins.",
    "Beat the crowd guarding the fort, then climb the steps: each step keeps a few runners and raises your multiplier.",
  ],
  faq: [
    { q: "Is Crowd Surge free?", a: "Yes. Crowd Surge is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "How many levels are there?", a: "Five island tracks for now: Lagoon Run, Coral Coast, Candy Cove, Frost Bay and Ember Isle. More are on the way." },
    { q: "Does Crowd Surge save my progress?", a: "Yes. Unlocked levels, stars, coins and skins are saved in your browser on this device." },
  ],
};

const TITLE = "Crowd Surge: 3D Crowd Runner Game Online";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/crowd-surge" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/crowd-surge", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["crowd runner", "crowd runner game", "multiplier gate game", "count runner", "3D runner game", "free browser game", "Oolo Games"],
};

export default function CrowdSurgePage() {
  return <EmbeddedGamePage game={GAME} />;
}
