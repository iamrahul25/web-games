import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

export const parcel: RichGuide = {
  hero: ["#d8702a", "#5a2448"],
  screen: "#adc693",
  players: { min: 1, max: 1 },
  types: [
    { name: "Brain", href: categoryPath("brain-games") },
    { name: "Puzzle", href: categoryPath("puzzle-games") },
  ],
  modes: [
    { icon: "map", color: "#1072ed", title: "Four groups", players: "20 levels", text: "Easy, Medium, Hard and Expert, from 5×5 up to 9×10. Each level opens the next." },
    { icon: "star", color: "#b7791f", title: "Three stars", players: "Quick, no hints", text: "Solve it fast. A hint limits that run to one star." },
  ],
  stepIcons: ["pencil", "question", "ruler", "grid", "undo", "star"],
  featureIcons: ["map", "layers", "shield", "bulb", "phone"],
  tipIcons: ["search", "ruler", "target", "eye"],
  guideLabel: "Cut it up right",
};
