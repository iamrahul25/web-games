import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

export const lumenBoard: RichGuide = {
  hero: ["#1f8068", "#0d2624"],
  screen: "#10332d",
  players: { min: 1, max: 1 },
  types: [
    { name: "Brain", href: categoryPath("brain-games") },
    { name: "Puzzle", href: categoryPath("puzzle-games") },
  ],
  modes: [
    { icon: "map", color: "#1072ed", title: "Level by level", players: "20 levels", text: "From a 3×3 board with one bulb to 8×9 with ten." },
    { icon: "star", color: "#b7791f", title: "Three stars", players: "In par", text: "Match the par move count without hints." },
  ],
  stepIcons: ["repeat", "bolt", "bulb", "undo", "star"],
  featureIcons: ["map", "bolt", "undo", "star", "mouse"],
  tipIcons: ["bolt", "bulb", "ruler", "scissors"],
  guideLabel: "Follow the current",
};
