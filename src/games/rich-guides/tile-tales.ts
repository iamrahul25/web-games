import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** Pictures, sizes and levels are those of public/tile-tales. */
export const tileTales: RichGuide = {
  art: "/tile-tales/guide-art.svg",
  hero: ["#a8582e", "#22355a"],
  screen: "#25406b",
  players: { min: 1, max: 1 },
  types: [
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Relaxing", href: "/?category=relaxing#games" },
  ],
  modes: [
    { icon: "map", color: "#c2410c", title: "Ten pictures", players: "20 to 70 tiles", text: "Each picture you finish opens the next." },
    { icon: "star", color: "#b7791f", title: "Three stars", players: "Few moves", text: "About 0.7 moves per tile. Joined pieces move as one, so plan ahead." },
  ],
  stepIcons: ["swap", "jigsaw", "arrow", "eye", "star"],
  featureIcons: ["art:Winter-Village", "grid", "jigsaw", "eye", "clock", "phone"],
  tipIcons: ["search", "layers", "arrow", "eye", "star"],
  guideLabel: "Build faster",
  world: {
    label: "Pictures",
    title: "All ten pictures",
    text: "They grow from 20 tiles to 70.",
    groups: [
      { name: "Medium", color: "#15803d", items: [{ art: "Winter-Village", name: "Winter Village", note: "20 tiles" }, { art: "Bear-Bakery", name: "Bear Bakery", note: "24 tiles" }, { art: "Grandpas-Garden", name: "Grandpa's Garden", note: "30 tiles" }, { art: "Robot-Workshop", name: "Robot Workshop", note: "35 tiles" }] },
      { name: "Hard", color: "#b7791f", items: [{ art: "Day-at-the-Zoo", name: "Day at the Zoo", note: "42 tiles" }, { art: "Family-Picnic", name: "Family Picnic", note: "48 tiles" }, { art: "Evening-Mela", name: "Evening Mela", note: "48 tiles" }] },
      { name: "Expert", color: "#c0262d", items: [{ art: "Mountain-Trail", name: "Mountain Trail", note: "63 tiles" }, { art: "Jungle-Canopy", name: "Jungle Canopy", note: "63 tiles" }, { art: "Under-the-Sea", name: "Under the Sea", note: "70 tiles" }] },
    ],
  },
};
