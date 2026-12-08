import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Sizzle Sort",
  src: "/sizzle-sort/index.html",
  slug: "sizzle-sort",
  heading: "Sizzle Sort: the night market grill-sorting puzzle",
  description:
    "A grill-sorting puzzle set in a night market. Drag skewers from grill to grill and line up three of a kind to serve them before the clock runs out. When a grill is cleared, the next plate of food slides up. 60 levels with covered grills, frozen skewers, charcoal and foil-wrapped surprises, plus helpers like tongs, a side grill and iced tea to freeze the clock. Free in your browser.",
  short: "Sort skewers on the grill: three of a kind are served. 60 levels against the clock.",
  genre: ["Puzzle", "Sorting", "Match 3"],
  howTo: [
    "Drag a skewer onto another grill with a free spot, or tap a skewer and then tap a grill.",
    "Three of the same food on one grill are served. Serve them all before the clock runs out.",
    "When a grill is empty, the plate under it moves up onto the grill. The plate shows what's coming next.",
    "Covered grills open when you serve the food on the tag. Ice, charcoal and foil break when you serve a match on the same grill or the one next to it.",
    "Serve matches quickly in a row for combos, and use helpers when the grills get crowded.",
  ],
  faq: [
    { q: "Is Sizzle Sort free?", a: "Yes. Sizzle Sort is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "How many levels does Sizzle Sort have?", a: "60 levels. They start with four grills and two foods and build up to fifteen grills, sixteen foods and every obstacle, with a hard level every few stages." },
    { q: "Is every level solvable?", a: "Yes. Every level was played through by a solver before it was added, so there is always a way to serve everything without helpers." },
    { q: "What if I run out of room?", a: "If every grill fills up, you can add a side grill, use the tongs or toss the grills, or just try the level again." },
    { q: "Does Sizzle Sort save my progress?", a: "Yes. Your stars, unlocked levels and helpers are saved in your browser on this device." },
  ],
};

const TITLE = "Sizzle Sort: Grill Sorting Match 3 Puzzle Game";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/sizzle-sort" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/sizzle-sort", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["grill sort", "food sort game", "match 3 sorting", "triple match puzzle", "skewer puzzle", "free browser game", "Oolo Games"],
};

export default function SizzleSortPage() {
  return <EmbeddedGamePage game={GAME} />;
}
