import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** Districts and what a floor costs are those of public/deedhaven. */
export const deedhaven: RichGuide = {
  art: "/deedhaven/guide-art.svg",
  hero: ["#1f7a80", "#0f2a36"],
  screen: "#0c3b43",
  players: { min: 1, max: 4 },
  types: [
    { name: "Board", href: categoryPath("board-games") },
    { name: "Strategy", href: "/?category=strategy#games" },
  ],
  modes: [
    { icon: "bolt", color: "#c2410c", title: "Quick", players: "12 rounds", text: "Whoever is worth most at the end wins." },
    { icon: "map", color: "#1072ed", title: "Normal", players: "24 rounds", text: "Time to fill whole districts. Rents rise from round 15 on." },
    { icon: "crown", color: "#7c3aed", title: "Full game", players: "No limit", text: "Until only one player is left." },
  ],
  stepIcons: ["friends", "dice", "gavel", "home", "swap", "trophy"],
  featureIcons: ["friends", "bot", "art:Gull-Hill", "wind", "gavel", "art:Lantern", "clock", "palette", "star"],
  tipIcons: ["home", "wind", "search", "trade", "coin"],
  guideLabel: "Own the harbor",
  world: {
    label: "The harbor",
    title: "Six districts, and what else is on the board",
    text: "Every district has three plots. Two let you build two floors on each, three let you build four.",
    groups: [
      { name: "Cheaper districts", color: "#15803d", items: [{ art: "Old-Nets", name: "Old Nets", note: "40 a floor" }, { art: "Gull-Hill", name: "Gull Hill", note: "60 a floor" }, { art: "The-Ropeworks", name: "The Ropeworks", note: "80 a floor" }] },
      { name: "Dearer districts", color: "#7c3aed", items: [{ art: "Glass-Gardens", name: "Glass Gardens", note: "105 a floor" }, { art: "Clock-Quarter", name: "Clock Quarter", note: "130 a floor" }, { art: "Pearl-Shore", name: "Pearl Shore", note: "165 a floor" }] },
      { name: "Between them", color: "#1072ed", items: [{ art: "Ferry", name: "Ferries", note: "Three of them" }, { art: "Lantern", name: "Lanterns", note: "Higher rents" }, { art: "Fog-bank", name: "Fog bank", note: "Stuck for a bit" }, { art: "Message-in-a-bottle", name: "Bottles", note: "18 messages" }] },
    ],
  },
};
