import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

export const pictoSums: RichGuide = {
  hero: ["#d8508a", "#4a2a7a"],
  screen: "#fffaf6",
  players: { min: 1, max: 1 },
  types: [
    { name: "Word and number", href: categoryPath("word-and-number-games") },
    { name: "Brain", href: categoryPath("brain-games") },
    { name: "Puzzle", href: categoryPath("puzzle-games") },
  ],
  modes: [
    { icon: "map", color: "#1072ed", title: "Five groups", players: "100 levels", text: "Easy, Medium, Hard, Expert and Genius. Each group adds a new trick." },
    { icon: "star", color: "#b7791f", title: "Three stars", players: "One or two tries", text: "Solve it without hints." },
  ],
  stepIcons: ["search", "arrow", "eye", "layers", "star"],
  featureIcons: ["map", "heart", "layers", "keys", "star"],
  tipIcons: ["search", "eye", "layers", "question"],
  guideLabel: "See through the tricks",
};
