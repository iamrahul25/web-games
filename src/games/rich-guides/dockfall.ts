import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

export const dockfall: RichGuide = {
  hero: ["#2c6f8c", "#14283c"],
  screen: "#4b9aba",
  players: { min: 1, max: 1 },
  types: [
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Block games", href: "/?category=block-games#games" },
    { name: "Endless", href: "/?category=endless#games" },
    { name: "Nostalgia", href: "/?category=nostalgia-games#games" },
  ],
  modes: [
    { icon: "repeat", color: "#c2410c", title: "Endless", players: "Faster with every ship", text: "Ten rows fill a ship. Start at any level up to 15. This score counts on your profile." },
    { icon: "flag", color: "#1072ed", title: "Rush order", players: "40 rows", text: "Clear them as fast as you can." },
    { icon: "clock", color: "#7c3aed", title: "High tide", players: "Two minutes", text: "The best score you can make before time is up." },
    { icon: "drop", color: "#15803d", title: "Calm water", players: "Can't be lost", text: "Never speeds up, and makes room when the hold is full." },
  ],
  stepIcons: ["arrow", "undo", "drop", "hourglass", "grid", "layers"],
  featureIcons: ["repeat", "flag", "clock", "drop", "eye", "moon", "phone", "palette"],
  tipIcons: ["layers", "bolt", "grid", "hourglass", "mouse", "star"],
  guideLabel: "Stack longer",
};
