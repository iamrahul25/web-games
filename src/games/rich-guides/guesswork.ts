import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

export const guesswork: RichGuide = {
  hero: ["#2a9a7a", "#1f2c48"],
  screen: "#f0e2cc",
  players: { min: 1, max: 1 },
  types: [
    { name: "Word and number", href: categoryPath("word-and-number-games") },
    { name: "Brain", href: categoryPath("brain-games") },
  ],
  modes: [
    { icon: "sparkle", color: "#b7791f", title: "Daily word", players: "New at midnight", text: "The same word for everyone, with a streak and a result to share." },
    { icon: "repeat", color: "#15803d", title: "Free play", players: "No limit", text: "A new word every round." },
    { icon: "flame", color: "#c0262d", title: "Hard mode", players: "For both", text: "Every hint you find has to be used in your next guesses." },
  ],
  stepIcons: ["play", "keys", "target", "swap", "search", "trophy"],
  featureIcons: ["sparkle", "repeat", "flame", "chart", "grid", "palette", "phone", "moon"],
  tipIcons: ["letters", "repeat", "layers", "swap"],
  guideLabel: "Guess in fewer",
};
