import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Stack Tower",
  src: "/stack-tower/index.html",
  slug: "stack-tower",
  heading: "Stack Tower: drop it, slice it, build to the clouds",
  description:
    "A 3D stacking game on a floating island. A slab slides back and forth over your tower: tap to drop it. Whatever hangs over the edge is sliced off and tumbles away, so every slab is only as big as your last drop. Land three perfect drops in a row and the slab grows back. 100 levels from Easy to Expert with a boss tower every tenth level, diagonal glides, rush, ice, golden, heavy and crumbling slabs, surging and stretchy slabs, wind, scanner drones and power orbs, plus an Endless climb, a daily tower, gem-bought block skins and skies. Free in your browser.",
  short: "Tap to drop each sliding slab. Overhangs get sliced off, perfect drops grow it back. 100 levels, Endless and a daily tower.",
  genre: ["Arcade", "Casual", "3D"],
  howTo: [
    "A slab slides back and forth over the top of the tower. Tap, click or press Space to drop it.",
    "Any part that hangs over the edge is sliced off, and the next slab is only as big as what is left.",
    "Drop it right on top for a perfect. Three perfects in a row and your slab starts growing back.",
    "Reach the golden goal frame to clear a level. Perfect drops earn the second and third stars.",
    "Watch the chips under your height: ice slides on after the drop, wind changes the speed, crumbling slabs lose their ends unless perfect, and never drop while a drone's beam is on the tower.",
    "Keep gem slabs' gem end on the tower and land golden slabs perfectly for gems. Spend them on revives, block skins and skies.",
  ],
  faq: [
    { q: "Is Stack Tower free?", a: "Yes. Stack Tower is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "How many levels are there?", a: "One hundred levels in four tiers (Easy, Medium, Hard and Expert), with a taller boss tower every tenth level, plus an Endless climb and a new daily tower every day." },
    { q: "What are the special slabs?", a: "Rush slabs move fast, golden slabs pay gems for a perfect drop, ice slabs slide on after you tap, heavy slabs count as two floors, crumbling slabs lose their ends unless perfect, and some slabs glide diagonally, surge, stretch, blink or turn back early. Scanner drones and wind join later, and power orbs give Slow-mo, Auto-perfect or Widen." },
    { q: "Does Stack Tower save my progress?", a: "Yes. Unlocked levels, stars, gems, skins, skies and your best Endless height are saved in your browser on this device." },
  ],
};

const TITLE = "Stack Tower: 3D Block Stacking Game Online";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/stack-tower" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/stack-tower", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["stacking game", "stack blocks game", "tower building game", "3D arcade game", "tap timing game", "free browser game", "Oolo Games"],
};

export default function StackTowerPage() {
  return <EmbeddedGamePage game={GAME} />;
}
