import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

export const hangman: RichGuide = {
  hero: ["#d8702a", "#4a2418"],
  screen: "#f5dfc0",
  players: { min: 1, max: 1 },
  types: [
    { name: "Word and number", href: categoryPath("word-and-number-games") },
    { name: "Nostalgia", href: "/?category=nostalgia-games#games" },
  ],
  modes: [
    { icon: "map", color: "#1072ed", title: "Levels", players: "1,000 words", text: "334 Easy, 333 Medium and 333 Hard. Start with any of the three." },
    { icon: "repeat", color: "#c2410c", title: "Word generator", players: "Endless", text: "One random word after another, with a best streak for each difficulty." },
  ],
  stepIcons: ["play", "letters", "tap", "question", "bulb", "star"],
  featureIcons: ["map", "grid", "repeat", "bulb", "info", "letters", "star", "keys", "moon"],
  tipIcons: ["letters", "chart", "grid", "bulb"],
  guideLabel: "Save a try",
};
