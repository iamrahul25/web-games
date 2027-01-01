import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** What appears in the levels of public/buzz-off. */
export const buzzOff: RichGuide = {
  art: "/buzz-off/guide-art.svg",
  hero: ["#b7791f", "#5a3310"],
  screen: "#a9d6c0",
  players: { min: 1, max: 1 },
  types: [
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Relaxing", href: "/?category=relaxing#games" },
  ],
  modes: [
    { icon: "pencil", color: "#b7791f", title: "Save the hamster", players: "30 levels", text: "Easy, Medium, Hard and Expert. Each level unlocks the next." },
    { icon: "star", color: "#1072ed", title: "Go for 3 stars", players: "Half the ink left", text: "Keep half of your ink for three stars and a quarter for two." },
    { icon: "bulb", color: "#7c3aed", title: "Ask for a hint", players: "In every level", text: "It shows a shield that is known to hold." },
  ],
  stepIcons: ["pencil", "art:Bee", "search", "art:No-draw-zone", "star"],
  featureIcons: ["flag", "ruler", "art:Bee", "art:Lava", "bulb", "moon"],
  tipIcons: ["ruler", "art:Elevator", "art:Bee", "art:Water", "star"],
  guideLabel: "A shield that holds",
  world: {
    label: "In the levels",
    title: "Who and what you meet",
    text: "Your line can't be drawn through rocks, the hive, the hamster or a red zone.",
    groups: [
      { name: "The cast", color: "#b7791f", items: [{ art: "Hamster", name: "Hamster", note: "Keep it safe" }, { art: "Beehive", name: "Beehive", note: "Opens on release" }, { art: "Bee", name: "Bee", note: "Looks for gaps" }] },
      { name: "Deadly for a hamster", color: "#c0262d", items: [{ art: "Water", name: "Water" }, { art: "Lava", name: "Lava" }, { art: "Spikes", name: "Spikes" }] },
      { name: "Makes it harder", color: "#1072ed", items: [{ art: "Ice", name: "Ice", note: "Slippery" }, { art: "Falling-rock", name: "Falling rock", note: "Hits your line" }, { art: "No-draw-zone", name: "No-draw zone", note: "Stay out" }] },
      { name: "On the move", color: "#7c3aed", items: [{ art: "Raft", name: "Raft", note: "Floats" }, { art: "Elevator", name: "Elevator", note: "Goes up" }] },
    ],
  },
};
