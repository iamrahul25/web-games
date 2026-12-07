import type { Metadata } from "next";
import EmbeddedGamePage, { type EmbeddedGame } from "@/components/game/EmbeddedGamePage";
import { SITE } from "@/lib/site";

const GAME: EmbeddedGame = {
  name: "Fair Slice",
  src: "/fair-slice/index.html",
  slug: "fair-slice",
  heading: "Fair Slice: cut the cake into equal pieces",
  description:
    "A knife circles the cake, pizza or roti. Tap to cut and try to make every slice exactly the same size. Each piece shows its share when you finish. 45 levels with 14 foods, from 2 slices to 10. Later levels add reversing and speeding knives, spinning plates, off-centre cuts, cut lines that disappear, candles you must not cut, and shapes like a heart cake and a cheese wedge. Free in your browser.",
  short: "Tap to cut. Make every slice the same size. Cakes, pizzas, rotis and more, 45 levels.",
  genre: ["Puzzle", "Timing"],
  howTo: [
    "Tap Start. The knife moves around the food (or slides along it).",
    "Tap anywhere to cut where the knife is. Round foods need one cut per slice. Long foods need one cut fewer.",
    "When you finish, every piece shows its share. Each one must be close to a fair share to pass.",
    "The closer every slice is to equal, the more stars you get.",
    "Off-centre levels cut from a silver pin, so equal slices need different angles. On wedges, equal pieces are not equally wide.",
    "Guide shows dashed lines where the cuts should go, but limits you to 1 star.",
  ],
  faq: [
    { q: "Is Fair Slice free?", a: "Yes. Fair Slice is free to play in your browser on oolo.live, with no download and no sign-up." },
    { q: "How many levels does Fair Slice have?", a: "45 levels and 14 foods: cake, pizza, roti, pie, cookie, donut, orange, burger, heart cake, chocolate bar, baguette, Swiss roll, cheese wedge and sub sandwich." },
    { q: "How is a fair slice measured?", a: "By area, not by angle. The game measures the exact area of every piece, which is why off-centre cuts and wedge shapes need unequal angles or widths." },
    { q: "Does Fair Slice save my progress?", a: "Yes. Your stars, best accuracy and unlocked levels are saved in your browser on this device." },
  ],
};

const TITLE = "Fair Slice: Cut the Cake Into Equal Pieces";

export const metadata: Metadata = {
  title: TITLE,
  description: GAME.description,
  alternates: { canonical: "/games/fair-slice" },
  openGraph: { siteName: SITE.name, locale: "en_US", title: TITLE, description: GAME.short, url: "/games/fair-slice", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: GAME.short },
  keywords: ["cut the cake equally", "cake cutting game", "pizza slicing game", "equal slices puzzle", "timing game", "free browser game", "Oolo Games"],
};

export default function FairSlicePage() {
  return <EmbeddedGamePage game={GAME} />;
}
