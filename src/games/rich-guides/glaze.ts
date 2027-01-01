import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

export const glaze: RichGuide = {
  hero: ["#3f6fc4", "#1c2f5c"],
  screen: "#bdcbeb",
  players: { min: 1, max: 1 },
  types: [
    { name: "Brain", href: categoryPath("brain-games") },
    { name: "Relaxing", href: "/?category=relaxing#games" },
    { name: "Puzzle", href: categoryPath("puzzle-games") },
  ],
  modes: [
    { icon: "map", color: "#1072ed", title: "Plate by plate", players: "25 plates", text: "From 3×4 tiles up to 8×12. Pinned, double-turn and twin tiles come later." },
    { icon: "star", color: "#b7791f", title: "Three stars", players: "In par", text: "There is no clock. Match the par move count without hints." },
  ],
  stepIcons: ["repeat", "loop", "sparkle", "lock", "star"],
  featureIcons: ["map", "lock", "eye", "shield", "star"],
  tipIcons: ["arrow", "eye", "lock", "link"],
  guideLabel: "Close every loop",
};
