import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** The drawings are those of public/pipe-bloom/game.js. */
export const pipeBloom: RichGuide = {
  art: "/pipe-bloom/guide-art.svg",
  hero: ["#2f7d2a", "#143d22"],
  screen: "#5fbd49",
  players: { min: 1, max: 1 },
  types: [
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Brain", href: categoryPath("brain-games") },
  ],
  modes: [
    { icon: "leaf", color: "#15803d", title: "Water 50 gardens", players: "Easy to Expert", text: "From a 3 by 3 starter to 8 by 10 boards, with a new obstacle every few levels." },
    { icon: "star", color: "#b7791f", title: "Go for 3 stars", players: "Fewest taps", text: "Most boards have several routes. Find the cheapest one and match the solver." },
    { icon: "bulb", color: "#7c3aed", title: "Take it easy", players: "Undo and hints", text: "Undo is free, and three hints in every level show the next pipe to turn." },
  ],
  stepIcons: ["art:Bend", "art:Bed", "star", "art:Gears", "undo"],
  featureIcons: ["leaf", "art:Rock", "drop", "art:Tee", "undo", "tap"],
  tipIcons: ["art:Tank", "art:Straight", "art:Cracked", "art:Frozen", "art:Gears"],
  guideLabel: "Find the route",
  world: {
    label: "Pipes",
    title: "Pipes and obstacles",
    text: "Four kinds of pipe and six things that make them harder to join.",
    groups: [
      { name: "The pipes", color: "#1583c9", items: [{ art: "Straight", name: "Straight", note: "Two ends" }, { art: "Bend", name: "Bend", note: "Two ends" }, { art: "Tee", name: "Tee", note: "Three ends" }, { art: "Cross", name: "Cross", note: "No need to turn" }] },
      { name: "In the way", color: "#a8632a", items: [{ art: "Rock", name: "Rock", note: "Blocks the way" }, { art: "Bolted", name: "Bolted", note: "Does not turn" }, { art: "Cracked", name: "Cracked", note: "Bursts" }] },
      { name: "With a twist", color: "#7c50da", items: [{ art: "One-way", name: "One-way", note: "Follow the arrows" }, { art: "Frozen", name: "Frozen", note: "Break the ice" }, { art: "Gears", name: "Linked gears", note: "Turn together" }] },
    ],
  },
};
