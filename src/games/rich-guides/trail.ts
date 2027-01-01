import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

export const trail: RichGuide = {
  hero: ["#3a6fd8", "#3a2a6a"],
  screen: "#eca076",
  players: { min: 1, max: 1 },
  types: [
    { name: "Brain", href: categoryPath("brain-games") },
    { name: "Puzzle", href: categoryPath("puzzle-games") },
  ],
  modes: [
    { icon: "map", color: "#1072ed", title: "Four groups", players: "20 levels", text: "Easy, Medium, Hard and Expert. Each level opens the next." },
    { icon: "star", color: "#b7791f", title: "Three stars", players: "Quick, no hints", text: "Solve it fast. A hint limits that run to one star." },
  ],
  stepIcons: ["pencil", "arrow", "flag", "lock", "undo", "star"],
  featureIcons: ["map", "grid", "shield", "clock", "keys"],
  tipIcons: ["compass", "ruler", "lock", "search"],
  guideLabel: "Find the one way",
};
