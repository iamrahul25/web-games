import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** Boards and bots are those of public/hop-and-crown. */
export const hopAndCrown: RichGuide = {
  art: "/hop-and-crown/guide-art.svg",
  hero: ["#8b2c58", "#2c0f1f"],
  screen: "#77274b",
  players: { min: 1, max: 1 },
  types: [
    { name: "Board", href: categoryPath("board-games") },
    { name: "Strategy", href: "/?category=strategy#games" },
    { name: "Nostalgia", href: "/?category=nostalgia-games#games" },
  ],
  modes: [
    { icon: "crown", color: "#c2255c", title: "Classic kings", players: "One step", text: "Kings move one square, backward as well. The American and British rules." },
    { icon: "rocket", color: "#7c3aed", title: "Flying kings", players: "Any distance", text: "Kings cross the board along a free diagonal and capture from afar." },
    { icon: "bot", color: "#1072ed", title: "Five bots", players: "Pebble to Vesper, and Echo", text: "Easy, Medium, Hard and Elite, and Echo, who follows how well you play." },
  ],
  stepIcons: ["art:Plum", "tap", "arrow", "repeat", "crown", "trophy"],
  featureIcons: ["bot", "crown", "art:Walnut", "bulb", "pencil", "star", "phone"],
  tipIcons: ["eye", "shield", "layers", "swap", "crown"],
  guideLabel: "Win more games",
  world: {
    label: "Boards",
    title: "Six boards to play on",
    text: "Pick one before the game, or change it in Settings. It only changes the look.",
    groups: [
      { name: "Boards", color: "#c2255c", items: [{ art: "Plum", name: "Plum" }, { art: "Walnut", name: "Walnut" }, { art: "Lagoon", name: "Lagoon" }] },
      { name: "More boards", color: "#4338ca", items: [{ art: "Midnight", name: "Midnight" }, { art: "Candy", name: "Candy" }, { art: "Classic", name: "Black and white" }] },
    ],
  },
};
