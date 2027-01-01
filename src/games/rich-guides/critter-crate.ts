import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** The animals are those of public/critter-crate/game.js. */
export const critterCrate: RichGuide = {
  art: "/critter-crate/guide-art.svg",
  hero: ["#2f8f84", "#5a3420"],
  screen: "#84b9b0",
  players: { min: 1, max: 1 },
  types: [
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Block games", href: "/?category=block-games#games" },
    { name: "Relaxing", href: "/?category=relaxing#games" },
  ],
  modes: [
    { icon: "map", color: "#15803d", title: "Level by level", players: "45 levels", text: "From 3 critters in a small crate to 12 in a big one." },
    { icon: "star", color: "#b7791f", title: "Three stars", players: "Quick, no hints", text: "Finish fast and without help." },
  ],
  stepIcons: ["mouse", "grid", "art:Fox", "undo", "star"],
  featureIcons: ["map", "art:Bunny", "repeat", "shield", "bulb"],
  tipIcons: ["art:Bear", "grid", "search", "art:Penguin"],
  guideLabel: "Pack the crate",
  world: {
    label: "Critters",
    title: "Meet the twelve critters",
    text: "Each one is a block with a face. They react as you play.",
    groups: [
      { name: "Woodland", color: "#c2410c", items: [{ art: "Fox", name: "Fox" }, { art: "Bear", name: "Bear" }, { art: "Bunny", name: "Bunny" }, { art: "Raccoon", name: "Raccoon" }] },
      { name: "Far away", color: "#1072ed", items: [{ art: "Panda", name: "Panda" }, { art: "Penguin", name: "Penguin" }, { art: "Tiger", name: "Tiger" }, { art: "Koala", name: "Koala" }] },
      { name: "Close to home", color: "#15803d", items: [{ art: "Frog", name: "Frog" }, { art: "Piggy", name: "Piggy" }, { art: "Cow", name: "Cow" }, { art: "Pup", name: "Pup" }] },
    ],
  },
};
