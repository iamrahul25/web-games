import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

export const wordwind: RichGuide = {
  hero: ["#1f9a84", "#1c2c50"],
  screen: "#72bab1",
  players: { min: 1, max: 1 },
  types: [
    { name: "Word and number", href: categoryPath("word-and-number-games") },
    { name: "Puzzle", href: categoryPath("puzzle-games") },
  ],
  modes: [
    { icon: "map", color: "#1072ed", title: "Four groups", players: "20 themes", text: "Easy, Medium, Hard and Expert, from 4×4 up to 7×7. Experts get no first letters." },
    { icon: "star", color: "#b7791f", title: "Three stars", players: "Quick, no hints", text: "Solve it fast. A hint limits that run to one star." },
  ],
  stepIcons: ["grid", "pencil", "letters", "undo", "search", "star"],
  featureIcons: ["map", "letters", "eye", "bulb", "phone"],
  tipIcons: ["question", "letters", "arrow", "undo"],
  guideLabel: "Trace the words",
};
