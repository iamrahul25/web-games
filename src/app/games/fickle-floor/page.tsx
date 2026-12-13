import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Fickle Floor",
  src: "/fickle-floor/index.html",
  slug: "fickle-floor",
  heading: "Fickle Floor: a troll platformer where the level cheats",
  description:
    "A one-screen troll platformer where the room is out to get you. Floors drop away, spikes pop up, doors run off, ceilings crush, gravity flips and controls reverse. Sixty hand-made rooms across six worlds, from Meadow to The Void, each with its own nasty surprise. Die, learn the trick, and beat it. Free in your browser.",
  short: "Run, jump and reach the door, while the room drops floors, pops spikes and moves the door. 60 trap-filled rooms.",
  genre: ["Platformer", "Arcade", "Puzzle"],
  howTo: [
    "Run with the arrow keys or A and D, and jump with Space, W or the up arrow. On a phone, use the buttons on screen.",
    "Reach the door to clear the room. Hold jump for a higher jump, tap it for a short hop.",
    "Every room hides at least one trap: a floor that drops, spikes that pop up, a door that runs away, a ceiling that falls.",
    "When a trap gets you, you restart the room at once. Remember what happened and try a different way.",
    "Some rooms flip gravity, reverse your controls, turn off the lights or make the floor icy. Read the status pill under the top bar.",
    "Press R to restart a room, and Esc to pause.",
  ],
  faq: [
    { q: "Is Fickle Floor free?", a: "Yes. Fickle Floor is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "How many levels are there?", a: "Sixty rooms in six worlds of ten: Meadow, Dunes, Lilac Caves, Frostbite, Ember and The Void. Each world adds new tricks and gets harder." },
    { q: "Is every level possible?", a: "Yes. Every room has been checked by a solver that plays it with the game's own rules, so there is always a way through once you know the trick." },
    { q: "Does Fickle Floor save my progress?", a: "Yes. Unlocked rooms and your fewest deaths in each are saved in your browser on this device." },
  ],
};

const TITLE = "Fickle Floor: Troll Platformer Game Online";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/fickle-floor" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/fickle-floor", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["troll platformer", "trap platformer", "troll game", "rage platformer", "hard platformer", "2D platformer online", "free browser game", "Oolo Games"],
};

export default function FickleFloorPage() {
  return <EmbeddedGamePage game={GAME} />;
}
