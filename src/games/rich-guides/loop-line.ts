import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** What is on the map in public/loop-line. */
export const loopLine: RichGuide = {
  art: "/loop-line/guide-art.svg",
  hero: ["#1f7fa8", "#1d3b5c"],
  screen: "#d0edf0",
  players: { min: 1, max: 1 },
  types: [
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Relaxing", href: "/?category=relaxing#games" },
    { name: "Brain", href: categoryPath("brain-games") },
  ],
  modes: [
    { icon: "pencil", color: "#c0262d", title: "Lay 25 railways", players: "One to five trains", text: "Draw the rails, press Go and get everyone home." },
    { icon: "star", color: "#b7791f", title: "Use less track", players: "For more stars", text: "A short loop in the right place beats a long detour." },
    { icon: "bulb", color: "#7c3aed", title: "Ask for a hint", players: "In every level", text: "It shows one set of tracks that works." },
  ],
  stepIcons: ["pencil", "play", "art:Loop", "art:Station", "clock", "star"],
  featureIcons: ["art:Station", "ruler", "art:Express", "clock", "undo"],
  tipIcons: ["arrow", "art:Loop", "clock", "art:Patrol-train"],
  guideLabel: "Time the trains",
  world: {
    label: "On the map",
    title: "Trains, tracks and obstacles",
    text: "Rails may cross. Trains may not touch.",
    groups: [
      { name: "Tracks", color: "#c0262d", items: [{ art: "Station", name: "Station", note: "Number is length" }, { art: "Crossing", name: "Crossing", note: "Mind the time" }, { art: "Loop", name: "Loop", note: "Makes a train wait" }] },
      { name: "Trains", color: "#1072ed", items: [{ art: "Express", name: "Express", note: "Faster" }, { art: "Slow-train", name: "Slow train", note: "Slower" }, { art: "Patrol-train", name: "Patrol train", note: "Circles forever" }] },
      { name: "Go around", color: "#15803d", items: [{ art: "Rock", name: "Rock" }, { art: "Tree", name: "Tree" }, { art: "Pond", name: "Pond" }] },
    ],
  },
};
