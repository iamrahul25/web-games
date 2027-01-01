import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** The worlds are those of public/ninefold. */
export const ninefold: RichGuide = {
  art: "/ninefold/guide-art.svg",
  hero: ["#d8604a", "#4a2a7a"],
  screen: "#f2b69c",
  players: { min: 1, max: 1 },
  types: [
    { name: "Word and number", href: categoryPath("word-and-number-games") },
    { name: "Brain", href: categoryPath("brain-games") },
    { name: "Focus", href: "/?category=focus-games#games" },
  ],
  modes: [
    { icon: "map", color: "#1072ed", title: "Six worlds", players: "60 puzzles", text: "Solve three in a world and the next one opens." },
    { icon: "star", color: "#b7791f", title: "Three stars", players: "No mistakes", text: "And no hints. One or two of either still earn two stars." },
  ],
  stepIcons: ["grid", "tap", "pencil", "question", "bulb", "star", "map"],
  featureIcons: ["art:Daybreak", "pencil", "bulb", "undo", "clock", "keys", "moon"],
  tipIcons: ["chart", "grid", "eye", "lock", "hourglass"],
  guideLabel: "Solve without guessing",
  world: {
    label: "Worlds",
    title: "Six worlds, six difficulties",
    text: "Every puzzle has exactly one solution.",
    groups: [
      { name: "To get going", color: "#15803d", items: [{ art: "Daybreak", name: "Daybreak", note: "Beginner" }, { art: "Meadow", name: "Meadow", note: "Easy" }, { art: "Lagoon", name: "Lagoon", note: "Medium" }] },
      { name: "To think harder", color: "#7c3aed", items: [{ art: "Dusk", name: "Dusk", note: "Hard" }, { art: "Ember", name: "Ember", note: "Expert" }, { art: "Aurora", name: "Aurora", note: "Master" }] },
    ],
  },
};
