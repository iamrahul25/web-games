import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Knife Toss",
  src: "/knife-toss/index.html",
  slug: "knife-toss",
  heading: "Knife Toss: aim true, never hit a knife",
  description:
    "A calm, satisfying knife-throwing game. A target spins in the middle of a dusk-lit stage: tap to throw your knife into it, and never touch a knife that is already there. Hit the gems on the rim, land your last knife and the target bursts apart. 100 levels from Easy to Expert with swinging, stop-and-go, rushing and wild spins, jumpy targets that turn back on every hit, steel plates, orbiting pebbles and smaller targets, plus ten bosses that each drop a new knife. An Endless run, a daily challenge, 22 knives to collect, soft synthesised sound and ambient music. Free in your browser.",
  short: "Tap to throw knives into a spinning target without hitting another knife. 100 levels, ten bosses, Endless and a daily challenge.",
  genre: ["Arcade", "Casual", "Timing"],
  howTo: [
    "A target spins in the middle. Tap, click or press Space to throw your knife straight up into it.",
    "Never hit a knife that is already in the target: knife on knife bounces off and ends the try.",
    "Throw every knife in your stack to burst the target. Clear all of a level's targets to win.",
    "Hit the gems on the rim for gems. Hit every gem and finish without a second chance for three stars.",
    "Watch the spin: some targets swing back, rest between spins, rush faster and faster, or turn back every time a knife goes in.",
    "Later levels add steel plates (knives bounce off them) and pebbles that circle the target: throw once a pebble has passed.",
    "Beat the boss on every tenth level to win its knife. Spend gems on more knives or on a second chance.",
  ],
  faq: [
    { q: "Is Knife Toss free?", a: "Yes. Knife Toss is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "How many levels are there?", a: "One hundred levels in four tiers (Easy, Medium, Hard and Expert), with a boss target every tenth level, plus an Endless run and a new daily challenge every day." },
    { q: "How do I get new knives?", a: "Twelve knives are sold for gems in the Forge, and each of the ten bosses drops its own knife the first time you beat it." },
    { q: "Does Knife Toss save my progress?", a: "Yes. Unlocked levels, stars, gems, knives and your best Endless score are saved in your browser on this device." },
  ],
};

const TITLE = "Knife Toss: Knife Throwing Game Online";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/knife-toss" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/knife-toss", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["knife throwing game", "knife game", "throw knives at a spinning target", "timing game", "tap arcade game", "free browser game", "Oolo Games"],
};

export default function KnifeTossPage() {
  return <EmbeddedGamePage game={GAME} />;
}
