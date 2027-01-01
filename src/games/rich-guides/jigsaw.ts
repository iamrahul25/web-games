import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

export const jigsaw: RichGuide = {
  hero: ["#2a8a78", "#123f3c"],
  screen: "#e3f4f1",
  players: { min: 1, max: 1 },
  types: [
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Relaxing", href: "/?category=relaxing#games" },
  ],
  modes: [
    { icon: "leaf", color: "#15803d", title: "Small", players: "12 or 24 pieces", text: "A few minutes. One star for the picture." },
    { icon: "jigsaw", color: "#b7791f", title: "Medium", players: "48 pieces", text: "Two stars for the picture." },
    { icon: "mountain", color: "#c0262d", title: "Big", players: "108, 192 or 300 pieces", text: "All three stars. You can leave it and carry on later." },
  ],
  stepIcons: ["camera", "mouse", "jigsaw", "grid", "bulb", "search", "keys"],
  featureIcons: ["camera", "chart", "jigsaw", "eye", "grid", "search", "save", "phone"],
  tipIcons: ["grid", "palette", "jigsaw", "eye", "search"],
  guideLabel: "Finish a big one",
};
