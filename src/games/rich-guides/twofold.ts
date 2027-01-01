import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

export const twofold: RichGuide = {
  hero: ["#6a4fd0", "#22204f"],
  screen: "#9fa7ec",
  players: { min: 1, max: 1 },
  types: [
    { name: "Word and number", href: categoryPath("word-and-number-games") },
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Brain", href: categoryPath("brain-games") },
  ],
  modes: [
    { icon: "map", color: "#1072ed", title: "Four groups", players: "20 levels", text: "Easy, Medium, Hard and Expert, from 3×3 boards to 6×5. Each level opens the next." },
    { icon: "star", color: "#b7791f", title: "Three stars", players: "Quick, no hints", text: "Fold the board fast. A hint limits that run to one star." },
  ],
  stepIcons: ["mouse", "layers", "hourglass", "trophy", "undo", "star"],
  featureIcons: ["map", "shield", "undo", "clock", "phone"],
  tipIcons: ["search", "grid", "arrow", "layers"],
  guideLabel: "Fold it into one",
};
