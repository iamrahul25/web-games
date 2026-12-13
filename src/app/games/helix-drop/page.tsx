import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Helix Drop",
  src: "/helix-drop/index.html",
  slug: "helix-drop",
  heading: "Helix Drop: spin the tower, drop the ball",
  description:
    "A 3D tower-drop arcade game. Spin the helix tower so your bouncing ball falls through the gaps, floor after floor, and never lands on red. Fall three floors in a row to become a fireball and smash straight through. 100 levels from Easy to Expert, with spinning floors, cracked and glass slabs, jelly pads, spike traps, sweeping blades, ghost floors and sliders, plus shields, drills, gems, ten ball skins and an Endless mode. Free in your browser.",
  short: "Spin the tower and drop the ball through the gaps. Dodge red, smash floors as a fireball. 100 levels plus Endless.",
  genre: ["Arcade", "Casual", "3D"],
  howTo: [
    "Drag left and right (or use the arrow keys) to spin the tower. The ball bounces on its own.",
    "Line the ball up with a gap so it falls to the next floor. Reach the glowing floor at the bottom to clear the level.",
    "Never land on a red slab. Watch for spikes that pop up, blades sweeping under floors and red sliders running round a ring.",
    "Fall three floors without bouncing and the ball turns into a fireball that smashes the next floor, red slabs and all.",
    "Grab gems above the gaps to buy ball skins and revives. Shields save you once; drills smash through four floors.",
    "Earn up to three stars a level: finish it, finish without a revive, and collect every gem.",
  ],
  faq: [
    { q: "Is Helix Drop free?", a: "Yes. Helix Drop is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "How many levels are there?", a: "One hundred levels in four tiers (Easy, Medium, Hard and Expert), with a longer boss tower every tenth level, plus an Endless mode that keeps going down." },
    { q: "What are the different floors?", a: "Plain slabs, red danger slabs, cracked slabs that break, jelly pads that bounce you high, spike traps that rise and fall, ghost floors that fade away, glass floors that shatter, spinning floors, blades and sliders. A new one arrives every few levels." },
    { q: "Does Helix Drop save my progress?", a: "Yes. Unlocked levels, stars, gems, skins and your best Endless depth are saved in your browser on this device." },
  ],
};

const TITLE = "Helix Drop: 3D Tower Ball Drop Game Online";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/helix-drop" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/helix-drop", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["helix tower game", "ball drop game", "tower ball game", "3D arcade game", "bouncing ball game", "free browser game", "Oolo Games"],
};

export default function HelixDropPage() {
  return <EmbeddedGamePage game={GAME} />;
}
