import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** The obstacles are those of public/connect-the-dots. */
export const connectTheDots: RichGuide = {
  art: "/connect-the-dots/guide-art.svg",
  hero: ["#1f8a7a", "#2a3a5c"],
  screen: "#fff8e7",
  players: { min: 1, max: 1 },
  types: [
    { name: "Brain", href: categoryPath("brain-games") },
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Relaxing", href: "/?category=relaxing#games" },
  ],
  modes: [
    { icon: "map", color: "#15803d", title: "Eight simpler packs", players: "400 levels", text: "At most one kind of obstacle. Good for learning them one by one." },
    { icon: "layers", color: "#c2410c", title: "Eighteen mixed packs", players: "900 levels", text: "Several obstacles on one board. The first level of every pack is open." },
  ],
  stepIcons: ["pencil", "scissors", "link", "star", "art:Tunnels", "undo"],
  featureIcons: ["map", "art:Bridges", "grid", "star", "bulb", "palette", "save"],
  tipIcons: ["arrow", "link", "search", "art:Bridges", "eye", "art:Keys"],
  guideLabel: "Solve harder boards",
  world: {
    label: "Obstacles",
    title: "Seven obstacles",
    text: "The question mark in the game explains every one that is on your board.",
    groups: [
      { name: "Change the way", color: "#1072ed", items: [{ art: "Bridges", name: "Bridges", note: "Two lanes" }, { art: "Warps", name: "Warps", note: "Across the row" }, { art: "Teleporters", name: "Teleporters", note: "In and out" }, { art: "Tunnels", name: "Tunnels", note: "Tap to turn" }] },
      { name: "Block the way", color: "#c2410c", items: [{ art: "Walls", name: "Walls", note: "No way through" }, { art: "Rotators", name: "Rotators", note: "Tap to turn" }, { art: "Keys", name: "Keys", note: "Open a door" }, { art: "Doors", name: "Doors", note: "Need a key" }] },
    ],
  },
};
