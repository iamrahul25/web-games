import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Water Sort",
  src: "/water-sort/index.html",
  slug: "water-sort",
  heading: "Water Sort: pour and sort the coloured liquids",
  description:
    "A liquid sorting puzzle. Tap a tube, then tap another to pour: liquid only lands on the same colour or in an empty tube. Sort every colour into its own tube. 40 hard levels up to 12 colours, with mystery layers that hide their colour until they reach the top and levels with only one spare tube. Finish in par for three stars. Free in your browser.",
  short: "Pour coloured liquids between tubes until every tube holds one colour. 40 hard levels.",
  genre: ["Puzzle", "Sorting", "Brain"],
  howTo: [
    "Tap a tube to pick it up, then tap another tube to pour into it.",
    "Liquid only pours onto the same colour or into an empty tube, and only as much as fits.",
    "Sort every colour into its own tube. A full tube of one colour gets a cork.",
    "A \"?\" layer hides its colour until everything above it has been poured away.",
    "Finish in par or fewer pours for 3 stars. Undo is free; Hint shows a good next pour; +Tube adds a spare tube but limits you to 2 stars.",
  ],
  faq: [
    { q: "Is Water Sort free?", a: "Yes. Water Sort is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "How many levels does Water Sort have?", a: "40 levels in four groups: Easy, Medium, Hard and Expert. Each one unlocks the next." },
    { q: "Can every level be solved?", a: "Yes. Every level was checked by a solver before release, and par comes from a short solution it found." },
    { q: "Does Water Sort save my progress?", a: "Yes. Your stars and unlocked levels are saved in your browser on this device." },
  ],
};

const TITLE = "Water Sort Puzzle: Pour and Sort the Colours";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/water-sort" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/water-sort", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["water sort", "water sort puzzle", "color sort", "liquid sort", "sort puzzle", "pour puzzle", "free browser game", "Oolo Games"],
};

export default function WaterSortPage() {
  return <EmbeddedGamePage game={GAME} />;
}
