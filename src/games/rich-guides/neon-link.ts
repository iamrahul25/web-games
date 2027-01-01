import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

export const neonLink: RichGuide = {
  hero: ["#a02fc4", "#16123c"],
  screen: "#0a0e29",
  players: { min: 1, max: 1 },
  types: [
    { name: "Brain", href: categoryPath("brain-games") },
    { name: "Puzzle", href: categoryPath("puzzle-games") },
  ],
  modes: [
    { icon: "map", color: "#1072ed", title: "Level by level", players: "30 levels", text: "From 5×5 with three pairs to 12×12 with 14." },
    { icon: "star", color: "#b7791f", title: "Three stars", players: "One go each", text: "Draw every line once, without hints." },
  ],
  stepIcons: ["pencil", "scissors", "grid", "lock", "layers", "star"],
  featureIcons: ["map", "lock", "shield", "sparkle", "star"],
  tipIcons: ["link", "arrow", "search", "layers"],
  guideLabel: "Link them all",
};
