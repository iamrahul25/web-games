import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

export const jellyStack: RichGuide = {
  hero: ["#8c2a4a", "#2a0f1e"],
  screen: "#3c0c23",
  players: { min: 1, max: 1 },
  types: [
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Block games", href: "/?category=block-games#games" },
    { name: "Endless", href: "/?category=endless#games" },
  ],
  modes: [
    { icon: "repeat", color: "#c2255c", title: "One endless run", players: "1 player", text: "Every four bursts you go up a level and the jelly falls faster. The run ends when it stays piled up at the top." },
    { icon: "chart", color: "#b7791f", title: "All-time leaderboard", players: "Best score counts", text: "Sign in with Google, and the end of every run shows the top players and your own place." },
  ],
  stepIcons: ["arrow", "undo", "mouse", "drop", "hourglass", "trophy"],
  featureIcons: ["ball", "palette", "star", "flame", "eye", "chart", "phone"],
  tipIcons: ["arrow", "layers", "chart", "hourglass", "flame", "mouse"],
  guideLabel: "Burst more jelly",
};
