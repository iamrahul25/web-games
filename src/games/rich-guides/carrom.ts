import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** Strikers, how to earn them and the boards are those of public/carrom. */
export const carrom: RichGuide = {
  art: "/carrom/guide-art.svg",
  hero: ["#b5793a", "#3a2218"],
  screen: "#e0bc88",
  players: { min: 1, max: 4 },
  types: [
    { name: "Board", href: categoryPath("board-games") },
    { name: "Nostalgia", href: "/?category=nostalgia-games#games" },
    { name: "Focus", href: "/?category=focus-games#games" },
  ],
  modes: [
    { icon: "target", color: "#c2410c", title: "Classic", players: "2 or 4 players", text: "White against black. Pocket all nine of your coins with the queen covered. Four players make two pairs." },
    { icon: "chart", color: "#1072ed", title: "Points", players: "2 to 4 players", text: "Any coin counts: white 20, black 10, the queen 50." },
    { icon: "bot", color: "#7c3aed", title: "Bots", players: "5 levels", text: "Easy to Elite, or Adaptive, which follows how you play." },
  ],
  stepIcons: ["friends", "arrow", "mouse", "keys", "repeat", "crown"],
  featureIcons: ["friends", "bot", "art:Birch", "eye", "art:Crown", "star", "phone", "save"],
  tipIcons: ["arrow", "drop", "crown", "undo", "eye"],
  guideLabel: "Win more boards",
  world: {
    label: "Strikers",
    title: "Eight strikers and three boards",
    text: "Most strikers have to be earned. They change the look, never the game.",
    groups: [
      { name: "Strikers", color: "#b7791f", items: [{ art: "Ivory", name: "Ivory" }, { art: "Marigold", name: "Marigold" }, { art: "Lagoon-striker", name: "Lagoon", note: "25 coins" }, { art: "Ruby", name: "Ruby", note: "3 queens" }] },
      { name: "More strikers", color: "#7c3aed", items: [{ art: "Comet", name: "Comet", note: "4 in one turn" }, { art: "Jade", name: "Jade", note: "5 wins" }, { art: "Orbit", name: "Orbit", note: "Beat Hard" }, { art: "Crown", name: "Crown", note: "Beat Elite" }] },
      { name: "Boards", color: "#8a5a2a", items: [{ art: "Birch", name: "Birch" }, { art: "Walnut", name: "Walnut" }, { art: "Lagoon-board", name: "Lagoon" }] },
    ],
  },
};
