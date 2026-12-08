import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Double Take",
  src: "/double-take/index.html",
  slug: "double-take",
  heading: "Double Take: spot the difference",
  description:
    "A relaxing spot-the-difference game with 40 hand-drawn scenes: a sunny park, a cosy kitchen, a candy table, the beach, outer space, a farm, a picnic, under the sea, a bedroom, a town street, a desk and a train station. Find 3 differences in the first pictures and up to 10 in the last: missing things, new colours, tiny details and sneaky flips. Free in your browser.",
  short: "Find the differences between two cute pictures. 40 scenes, from 3 differences to 10.",
  genre: ["Puzzle", "Spot the difference"],
  howTo: [
    "Compare the two pictures. Some things in the bottom picture have changed.",
    "Tap a difference on either picture to circle it in both.",
    "Differences can be missing or extra things, new colours, small details or something flipped the other way.",
    "Stuck? The magnifier circles one difference for a few seconds. You get 3 per level.",
    "Find them all without hints and with 2 misses or fewer for 3 stars.",
  ],
  faq: [
    { q: "Is Double Take free?", a: "Yes. Double Take is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "How many levels does Double Take have?", a: "40 levels across 12 scenes. The first have 3 differences and the last have 10, with smaller and subtler changes as you go." },
    { q: "Is there a time limit?", a: "No. A timer shows how long you took, but there is no rush. Stars only depend on misses and hints." },
    { q: "Does Double Take save my progress?", a: "Yes. Your stars, best times and unlocked levels are saved in your browser on this device." },
  ],
};

const TITLE = "Double Take: Spot the Difference Game";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/double-take" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/double-take", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["spot the difference", "find the differences", "find 5 differences", "picture puzzle", "relaxing game", "free browser game", "Oolo Games"],
};

export default function DoubleTakePage() {
  return <EmbeddedGamePage game={GAME} />;
}
