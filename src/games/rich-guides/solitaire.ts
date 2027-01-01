import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

export const solitaire: RichGuide = {
  hero: ["#1f6f4a", "#0f2f24"],
  screen: "#1c4a38",
  players: { min: 1, max: 1 },
  types: [
    { name: "Board", href: categoryPath("board-games") },
    { name: "Cards", href: "/?category=cards-games#games" },
    { name: "Relaxing", href: "/?category=relaxing#games" },
    { name: "Nostalgia", href: "/?category=nostalgia-games#games" },
  ],
  modes: [
    { icon: "layers", color: "#15803d", title: "Draw one", players: "Any time", text: "Turn over one card at a time, so you can reach all of them." },
    { icon: "layers", color: "#c2410c", title: "Draw three", players: "Harder", text: "Only the top one of three can be played. It takes more planning." },
    { icon: "sparkle", color: "#1072ed", title: "Daily deal", players: "New every day", text: "The same cards for everyone, and a streak for playing every day." },
  ],
  stepIcons: ["crown", "swap", "tap", "repeat", "crown", "undo"],
  featureIcons: ["shield", "layers", "sparkle", "bulb", "undo", "mouse", "palette", "save"],
  tipIcons: ["eye", "crown", "hourglass", "swap", "clock"],
  guideLabel: "Win more games",
};
