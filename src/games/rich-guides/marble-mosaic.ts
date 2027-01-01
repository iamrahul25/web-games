import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** The worlds are those of public/marble-mosaic. */
export const marbleMosaic: RichGuide = {
  art: "/marble-mosaic/guide-art.svg",
  hero: ["#d8604a", "#143b31"],
  screen: "#143a2f",
  players: { min: 1, max: 1 },
  types: [
    { name: "Brain", href: categoryPath("brain-games") },
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Relaxing", href: "/?category=relaxing#games" },
  ],
  modes: [
    { icon: "map", color: "#15803d", title: "Level by level", players: "60 levels", text: "Six worlds of ten. Three levels are open at a time, so you can skip a hard one." },
    { icon: "star", color: "#b7791f", title: "Three stars", players: "The fewest moves", text: "The goal is the true minimum, from 1 move to 18." },
  ],
  stepIcons: ["arrow", "palette", "grid", "star", "undo"],
  featureIcons: ["art:Peach-Grove", "star", "undo", "shield", "keys", "sound"],
  tipIcons: ["search", "eye", "repeat", "swap"],
  guideLabel: "Paint in fewer rolls",
  world: {
    label: "Worlds",
    title: "Six worlds",
    text: "Each has its own colors and pattern, and ten levels.",
    groups: [
      { name: "Levels 1 to 30", color: "#c2410c", items: [{ art: "Peach-Grove", name: "Peach Grove" }, { art: "Lagoon", name: "Lagoon" }, { art: "Lemonade", name: "Lemonade" }] },
      { name: "Levels 31 to 60", color: "#4338ca", items: [{ art: "Raspberry", name: "Raspberry" }, { art: "Glacier", name: "Glacier" }, { art: "Night-Garden", name: "Night Garden" }] },
    ],
  },
};
