import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** Bots, ratings and titles are those of public/chess. */
export const chess: RichGuide = {
  art: "/chess/guide-art.svg",
  hero: ["#5f7a3a", "#2a211a"],
  screen: "#b9906b",
  players: { min: 1, max: 1 },
  types: [
    { name: "Board", href: categoryPath("board-games") },
    { name: "Strategy", href: "/?category=strategy#games" },
    { name: "Brain", href: categoryPath("brain-games") },
    { name: "Focus", href: "/?category=focus-games#games" },
  ],
  modes: [
    { icon: "clock", color: "#c2410c", title: "On the clock", players: "1 to 15 minutes", text: "Five time settings. Win without help for all three stars." },
    { icon: "hourglass", color: "#15803d", title: "No clock", players: "As long as you like", text: "Win without help for two stars." },
    { icon: "search", color: "#1072ed", title: "Review", players: "After the game", text: "Your accuracy, your mistakes marked, and the better move for each." },
  ],
  stepIcons: ["art:Pip", "crown", "hourglass", "clock", "star", "trophy", "search"],
  featureIcons: ["art:Octavia", "clock", "star", "chart", "question", "mouse", "bulb", "palette"],
  tipIcons: ["bolt", "eye", "swap", "hourglass", "search"],
  guideLabel: "Climb the ladder",
  world: {
    label: "Bots",
    title: "Seven bots, from beginner to grandmaster",
    text: "All of them are open from the start. Each keeps your score, your stars and your fastest win.",
    groups: [
      { name: "To learn with", color: "#15803d", items: [{ art: "Pip", name: "Pip", note: "400, Beginner" }, { art: "Dana", name: "Dana", note: "800, Café player" }, { art: "Otis", name: "Otis", note: "1200, Club regular" }] },
      { name: "To be beaten by", color: "#c2410c", items: [{ art: "Mei", name: "Mei", note: "1500, Tournaments" }, { art: "Ravi", name: "Ravi", note: "1800, Expert" }, { art: "Ingrid", name: "Ingrid", note: "2100, Master" }, { art: "Octavia", name: "Octavia", note: "2450, Grandmaster" }] },
    ],
  },
};
