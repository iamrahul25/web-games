import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** The tiles of public/tumble-brick. */
export const tumbleBrick: RichGuide = {
  art: "/tumble-brick/guide-art.svg",
  hero: ["#c25a2e", "#5a2430"],
  screen: "#fbd3b4",
  players: { min: 1, max: 1 },
  types: [
    { name: "3D", href: "/?category=3d#games" },
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Brain", href: categoryPath("brain-games") },
  ],
  modes: [
    { icon: "cube", color: "#1072ed", title: "Roll 25 levels", players: "One brick", text: "New tiles arrive every few levels, from cracked ones to portals." },
    { icon: "trophy", color: "#b7791f", title: "Match par", players: "Shortest solution", text: "Par is the best a solver could do. Can you get there?" },
    { icon: "undo", color: "#15803d", title: "Learn by falling", players: "One step back", text: "Falling off only costs you the last move, so try things." },
  ],
  stepIcons: ["keys", "art:Brick", "art:Glowing-hole", "art:Cracked-tile", "art:Round-switch", "art:Portal"],
  featureIcons: ["flag", "art:Lava", "undo", "keys", "device"],
  tipIcons: ["undo", "art:Brick", "art:Cracked-tile", "art:X-switch"],
  guideLabel: "How the brick rolls",
  world: {
    label: "Tiles",
    title: "The brick and its nine tiles",
    text: "Each tile looks different, so you can plan the whole way before you roll.",
    groups: [
      { name: "You and the goal", color: "#1072ed", items: [{ art: "Brick", name: "Brick", note: "One tile or two" }, { art: "Glowing-hole", name: "Glowing hole", note: "Drop in upright" }] },
      { name: "Handle with care", color: "#c0262d", items: [{ art: "Cracked-tile", name: "Cracked tile", note: "Don't stand" }, { art: "Lava", name: "Lava", note: "Don't touch" }, { art: "Sand", name: "Sand", note: "Crumbles behind you" }] },
      { name: "Ways across", color: "#0f766e", items: [{ art: "Arrow", name: "Arrow", note: "One way" }, { art: "Bridge", name: "Bridge", note: "Flips" }, { art: "Portal", name: "Portal", note: "To its twin" }] },
      { name: "Switches", color: "#7c3aed", items: [{ art: "Round-switch", name: "Round switch", note: "Any part will do" }, { art: "X-switch", name: "X-switch", note: "Standing only" }] },
    ],
  },
};
