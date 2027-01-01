import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** The tubes are those of public/stirred/game.js; the mixes are its levels Bubblegum, Peach skin, Terracotta and Orchid. */
export const stirred: RichGuide = {
  art: "/stirred/guide-art.svg",
  hero: ["#a8324f", "#1f3f73"],
  screen: "#c1c3c5",
  players: { min: 1, max: 1 },
  types: [
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Relaxing", href: "/?category=relaxing#games" },
    { name: "3D", href: "/?category=3d#games" },
  ],
  modes: [
    { icon: "palette", color: "#c2255c", title: "Match 50 colors", players: "Five sets of ten", text: "First coats, Soft light, Earth and stone, New tubes and Master mixer." },
    { icon: "eye", color: "#7c3aed", title: "Levels with a twist", players: "Memory, rescue, few pours", text: "Mix from memory, save a tin that already holds paint, or make do with a few pours." },
    { icon: "drop", color: "#0f766e", title: "Free mix", players: "No target, no score", text: "All seven tubes, and nobody tells you what to make." },
  ],
  stepIcons: ["drop", "repeat", "target", "bulb", "keys"],
  featureIcons: ["palette", "cube", "chart", "bulb", "eye", "art:Magenta", "heart"],
  tipIcons: ["art:White", "ruler", "art:Red", "art:Terracotta", "drop", "eye"],
  guideLabel: "How to match",
  world: {
    label: "Paints",
    title: "The seven tubes, and four colors to try",
    text: "The paint mixes like real pigments, so what works here works in a real tin too.",
    groups: [
      { name: "From the first set", color: "#2456b8", items: [{ art: "Red", name: "Red" }, { art: "Yellow", name: "Yellow" }, { art: "Blue", name: "Blue" }, { art: "White", name: "White" }] },
      { name: "Joining later", color: "#3a3d46", items: [{ art: "Black", name: "Black", note: "Strong" }, { art: "Magenta", name: "Magenta", note: "Strong" }, { art: "Green", name: "Green" }] },
      { name: "Try mixing", color: "#c2255c", items: [{ art: "Bubblegum", name: "Bubblegum", note: "White, some red" }, { art: "Peach-skin", name: "Peach skin", note: "Add yellow" }, { art: "Terracotta", name: "Terracotta", note: "Red, yellow, black" }, { art: "Orchid", name: "Orchid", note: "White, magenta" }] },
    ],
  },
};
