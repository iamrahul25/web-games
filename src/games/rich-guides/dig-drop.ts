import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

export const digDrop: RichGuide = {
  hero: ["#b5793a", "#4a2c18"],
  screen: "#e4c087",
  players: { min: 1, max: 1 },
  types: [
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Brain", href: categoryPath("brain-games") },
    { name: "Relaxing", href: "/?category=relaxing#games" },
  ],
  modes: [
    { icon: "map", color: "#b7791f", title: "Level by level", players: "50 levels", text: "From very easy warm-ups to master puzzles. Each one opens the next." },
    { icon: "star", color: "#c2410c", title: "Three stars", players: "Less digging", text: "Clear a level again with a shorter tunnel." },
  ],
  stepIcons: ["ball", "mouse", "palette", "star", "bulb"],
  featureIcons: ["map", "ball", "star", "bulb", "phone"],
  tipIcons: ["eye", "mouse", "arrow", "repeat"],
  guideLabel: "Get three stars",
};
