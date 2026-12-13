import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Broadside",
  src: "/broadside/index.html",
  slug: "broadside",
  heading: "Broadside: a one-on-one naval battle game",
  description:
    "Broadside is the classic sea battle for two: each side hides a fleet on its own grid, then you take turns calling squares on the enemy's grid until one fleet is gone. Play the computer at four ranks. The Recruit fires at random, the Officer sweeps a checkerboard and finishes what it finds, the Captain plots every place your ships could still be, and the Admiral adds sonar reads, well-timed heavy weapons and a fleet hidden to be hard to find. Pick a grid from 8x8 with four ships up to 14x14 with eight, decide whether ships may touch and whether a hit earns another shot, and switch on Tactical mode to charge up sonar, torpedoes and artillery. Two people can also play on one device, passing it between turns. Free, no download, no sign-up.",
  short: "The classic sea battle: hide your fleet, hunt theirs. Four computer ranks, grids up to 14x14, sonar, torpedoes and artillery.",
  genre: ["Strategy", "Board", "Classic"],
  howTo: [
    "Choose an opponent: the computer at one of four ranks, or a friend on the same device.",
    "Deploy your fleet: drag each ship onto your grid, tap a ship to turn it, or press Random.",
    "Take turns firing at the enemy grid. A white peg is a miss, a red ring is a hit.",
    "When every square of a ship is hit it sinks. Sink the whole enemy fleet before they sink yours.",
    "In Tactical mode, hits fill your charge: spend it on sonar to count hidden hull squares, a torpedo that runs down a line, or a five-shell artillery strike.",
  ],
  faq: [
    { q: "Is Broadside free?", a: "Yes. Broadside is free to play in your browser on oolo.live, with no download and no sign-up." },
    {
      q: "Does the computer cheat?",
      a: "No. Every rank sees only what you would see: its own shots, the hits, the misses and the ships it has sunk. The stronger ranks simply reason better about where your ships can still be.",
    },
    { q: "Can two people play?", a: "Yes. Choose Two players. Each player deploys in turn, and a cover screen hides the boards while you pass the device." },
    { q: "How is my score worked out?", a: "Beating the computer scores more at higher ranks, and more again for good accuracy and for ships you kept afloat." },
  ],
};

const TITLE = "Broadside: Free Naval Battle Game vs Computer or a Friend";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.short,
  alternates: { canonical: "/games/broadside" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/broadside", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["sea battle game", "naval battle game", "battleship game online", "fleet strategy game", "two player board game", "Oolo Games"],
};

export default function BroadsidePage() {
  return <EmbeddedGamePage game={GAME} />;
}
