import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 35;

export const game: GameEntry = {
  slug: "fair-slice",
  title: "Fair Slice",
  tagline: "Tap to cut. Make it fair.",
  description:
    "A cutting game: a knife circles the cake, pizza or roti and you tap to slice. Every piece must be the same size. 45 levels with 14 foods, reversing knives, spinning plates, off-centre cuts and candles to avoid.",
  tags: ["Puzzle", "Timing", "Casual"],
  status: "live",
  accent: "from-amber-100 via-rose-300 to-red-500",
  levels: 45,
};

export const page: GamePage = {
  heading: "Fair Slice: cut the cake into equal pieces",
  title: "Fair Slice: Cut the Cake Into Equal Pieces",
  description: "A knife circles the cake, pizza or roti. Tap to cut and try to make every slice exactly the same size. Each piece shows its share when you finish. 45 levels with 14 foods, from 2 slices to 10. Later levels add reversing and speeding knives, spinning plates, off-centre cuts, cut lines that disappear, candles you must not cut, and shapes like a heart cake and a cheese wedge. Free in your browser.",
  short: "Tap to cut. Make every slice the same size. Cakes, pizzas, rotis and more, 45 levels.",
  summary: "Tap to cut. Make every slice the same size. Cakes, pizzas, rotis and more, 45 levels.",
  genre: [
    "Puzzle",
    "Timing"
  ],
  keywords: [
    "cut the cake equally",
    "cake cutting game",
    "pizza slicing game",
    "equal slices puzzle",
    "timing game",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Tap Start. The knife moves around the food (or slides along it).",
    "Tap anywhere to cut where the knife is. Round foods need one cut per slice. Long foods need one cut fewer.",
    "When you finish, every piece shows its share. Each one must be close to a fair share to pass.",
    "The closer every slice is to equal, the more stars you get.",
    "Off-centre levels cut from a silver pin, so equal slices need different angles. On wedges, equal pieces are not equally wide.",
    "Guide shows dashed lines where the cuts should go, but limits you to 1 star."
  ],
  faq: [
    {
      q: "Is Fair Slice free?",
      a: "Yes. Fair Slice is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels does Fair Slice have?",
      a: "45 levels and 14 foods: cake, pizza, roti, pie, cookie, donut, orange, burger, heart cake, chocolate bar, baguette, Swiss roll, cheese wedge and sub sandwich."
    },
    {
      q: "How is a fair slice measured?",
      a: "By area, not by angle. The game measures the exact area of every piece, which is why off-centre cuts and wedge shapes need unequal angles or widths."
    },
    {
      q: "Does Fair Slice save my progress?",
      a: "Yes. Your stars, best accuracy and unlocked levels are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Fair Slice: cut the cake into equal pieces",
    title: "Fair Slice",
    subtitle: "Tap to cut. Make every slice equal. 45 levels.",
    badge: "Free puzzle game"
  }
};

export const seo: GameSeo = {
  kind: "timing and cutting game",
  intro: [
    "Fair Slice is a tap-to-cut timing game. A knife circles a cake, pizza or roti, and you tap to slice where the knife is. The goal is to make every piece the same size. When you finish, each piece shows its share so you see exactly how fair you were.",
    "There are 14 foods and 45 levels, from two slices to ten. Later levels add reversing and speeding knives, spinning plates, off-centre cuts, cut lines that disappear, candles you must not cut, and shapes like a heart cake and a cheese wedge.",
  ],
  features: [
    "45 levels with 14 different foods",
    "From 2 slices up to 10",
    "Reversing and speeding knives, spinning plates and off-centre cuts",
    "Each piece's share shown at the end",
    "A Guide option with dashed cut lines for practice",
  ],
  tips: [
    "For round foods, divide 360° by the number of slices. Four slices means a cut every quarter turn.",
    "Watch one full lap of the knife first to get a feel for its speed before you tap.",
    "Use your first cut as a reference point and count the gaps from there.",
    "On off-centre levels, slices near the pin need wider angles than slices far from it.",
  ],
  faq: [
    { q: "What foods are in Fair Slice?", a: "There are 14 foods, including cakes, pizza and roti, plus special shapes such as a heart cake and a cheese wedge." },
    { q: "Is Fair Slice a timing game or a puzzle?", a: "Both. You need good timing to tap at the right moment, and later levels need thought about angles and areas." },
  ],
};

export const guide: GameGuide = {
  heading: "Cutting equal slices by eye",
  paragraphs: [
    "Halves and quarters are easy to judge. Thirds, fifths and sevenths are not, which is where Fair Slice gets interesting. Think of the food as a clock: three slices are twenty minutes apart, five are twelve, six are ten.",
    "Turn on the Guide option to see dashed cut lines while you practise. Once the angles feel familiar, switch it off and try the reversing knives and spinning plates, where rhythm matters as much as judgement.",
  ],
};
