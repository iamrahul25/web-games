import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

export const game2048: RichGuide = {
  hero: ["#b8486a", "#2a2450"],
  screen: "#6c4278",
  players: { min: 1, max: 1 },
  types: [
    { name: "Word and number", href: categoryPath("word-and-number-games") },
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Nostalgia", href: "/?category=nostalgia-games#games" },
    { name: "Endless", href: "/?category=endless#games" },
  ],
  modes: [
    { icon: "trophy", color: "#b7791f", title: "To 2048", players: "1 player", text: "Join the tiles until one says 2048." },
    { icon: "repeat", color: "#c2410c", title: "And beyond", players: "As far as you get", text: "Keep going on the same board, for 4096 and more." },
    { icon: "palette", color: "#1072ed", title: "Two looks", players: "Switch any time", text: "The climb, from the sea floor to the sun, or the classic board." },
  ],
  stepIcons: ["arrow", "layers", "sparkle", "chart", "trophy", "undo"],
  featureIcons: ["arrow", "palette", "flame", "sound", "undo", "repeat", "save", "moon"],
  tipIcons: ["home", "swap", "lock", "chart", "undo"],
  guideLabel: "Keep your corner",
};
