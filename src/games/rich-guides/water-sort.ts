import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

export const waterSort: RichGuide = {
  hero: ["#2f6fc4", "#3a2a78"],
  screen: "#dde5f9",
  players: { min: 1, max: 1 },
  types: [
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Brain", href: categoryPath("brain-games") },
    { name: "Relaxing", href: "/?category=relaxing#games" },
  ],
  modes: [
    { icon: "map", color: "#1072ed", title: "Four groups", players: "40 levels", text: "Easy, Medium, Hard and Expert. Each level opens the next, and every one can be solved." },
    { icon: "star", color: "#b7791f", title: "Three stars", players: "In par", text: "Finish in the number of pours the solver needed, or fewer." },
  ],
  stepIcons: ["tap", "drop", "palette", "question", "star"],
  featureIcons: ["map", "drop", "question", "undo", "star", "moon"],
  tipIcons: ["hourglass", "palette", "search", "eye", "undo"],
  guideLabel: "Solve hard levels",
};
