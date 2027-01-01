import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** Treasures, junk and dangers are those of public/loot-lasso. */
export const lootLasso: RichGuide = {
  art: "/loot-lasso/guide-art.svg",
  hero: ["#8a5a2a", "#2e1a10"],
  screen: "#4f2f1a",
  players: { min: 1, max: 1 },
  types: [
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Brain", href: categoryPath("brain-games") },
  ],
  modes: [
    { icon: "map", color: "#15803d", title: "Three worlds", players: "30 levels", text: "Dusty Dunes, Bramble Meadow and Canyon Sunset. A solver checked that every level can be finished." },
    { icon: "star", color: "#b7791f", title: "Short ropes", players: "Up to three stars", text: "The less rope you use, the more stars you get." },
  ],
  stepIcons: ["mouse", "art:Sapphire", "art:Bomb", "art:Saw-blade", "undo"],
  featureIcons: ["map", "loop", "art:Gold-nugget", "art:Fire-vent", "star", "undo"],
  tipIcons: ["eye", "star", "art:Saw-blade", "art:Fire-vent", "undo"],
  guideLabel: "Draw the loop",
  world: {
    label: "Underground",
    title: "What lies in the ground",
    text: "Loop around what Rocco asks for, and keep the junk out.",
    groups: [
      { name: "Gems", color: "#1072ed", items: [{ art: "Sapphire", name: "Sapphire" }, { art: "Emerald", name: "Emerald" }, { art: "Ruby", name: "Ruby" }, { art: "Diamond", name: "Diamond" }] },
      { name: "More treasure", color: "#b7791f", items: [{ art: "Amethyst", name: "Amethyst" }, { art: "Topaz", name: "Topaz" }, { art: "Gold-nugget", name: "Gold nugget" }, { art: "Gold-coin", name: "Gold coin" }] },
      { name: "Junk", color: "#55606e", items: [{ art: "Rock", name: "Rock" }, { art: "Old-boot", name: "Old boot" }, { art: "Bone", name: "Bone" }, { art: "Tin-can", name: "Tin can" }, { art: "Bomb", name: "Bomb" }] },
      { name: "Cuts the rope", color: "#c0262d", items: [{ art: "Thorn-bush", name: "Thorn bush" }, { art: "Lava", name: "Lava" }, { art: "Saw-blade", name: "Saw blade", note: "Moves" }, { art: "Fire-vent", name: "Fire vent", note: "On and off" }] },
    ],
  },
};
