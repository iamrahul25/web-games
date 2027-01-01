import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

export const oakAndIvory: RichGuide = {
  hero: ["#8a4a24", "#26140c"],
  screen: "#472213",
  players: { min: 1, max: 2 },
  types: [
    { name: "Board", href: categoryPath("board-games") },
    { name: "Strategy", href: "/?category=strategy#games" },
    { name: "Nostalgia", href: "/?category=nostalgia-games#games" },
  ],
  modes: [
    { icon: "bot", color: "#1072ed", title: "Against a bot", players: "5 levels", text: "Easy, Medium, Hard, Elite, or Adaptive, which plays just above your own level." },
    { icon: "friends", color: "#15803d", title: "Two players", players: "One device", text: "Ivory plays from the bottom, Ebony from the top." },
    { icon: "trophy", color: "#b7791f", title: "Matches", players: "To 1, 3, 5 or 7 points", text: "A gammon is worth 2 points and a backgammon 3." },
  ],
  stepIcons: ["friends", "dice", "tap", "bolt", "home", "trophy"],
  featureIcons: ["bot", "friends", "trophy", "eye", "undo", "bulb", "save"],
  tipIcons: ["home", "shield", "lock", "chart", "layers"],
  guideLabel: "Win the race",
};
