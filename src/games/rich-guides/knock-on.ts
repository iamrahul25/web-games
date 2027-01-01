import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** Pieces and what they do are those of public/knock-on/pieces.js. */
export const knockOn: RichGuide = {
  art: "/knock-on/guide-art.svg",
  hero: ["#5b54a8", "#26224f"],
  screen: "#d5d4f5",
  players: { min: 1, max: 1 },
  types: [
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "3D", href: "/?category=3d#games" },
    { name: "Brain", href: categoryPath("brain-games") },
  ],
  modes: [
    { icon: "map", color: "#1072ed", title: "Ten chapters", players: "100 levels", text: "Three unsolved levels are always open, so one hard level never blocks you." },
    { icon: "star", color: "#b7791f", title: "Three pips", players: "First push", text: "Solve a level on the first push and without a hint. You can play any solved level again." },
  ],
  stepIcons: ["mouse", "undo", "art:Domino", "sound", "star", "keys"],
  featureIcons: ["map", "art:Roller", "art:Fishbowl", "eye", "key", "bulb", "keys"],
  tipIcons: ["undo", "art:Splitter", "art:Tall-domino", "art:Roller", "art:Crate", "repeat"],
  guideLabel: "Plan the chain",
  world: {
    label: "Pieces",
    title: "All 13 pieces, and what stands in the way",
    text: "Push the red starter, and every piece passes the fall on in its own way.",
    groups: [
      { name: "Everyday pieces", color: "#1072ed", items: [{ art: "Domino", name: "Domino", note: "Straight on" }, { art: "Corner", name: "Corner", note: "Quarter turn" }, { art: "Tall-domino", name: "Tall domino", note: "Two squares" }, { art: "Slant", name: "Slant", note: "Diagonal" }, { art: "Splitter", name: "Splitter", note: "Left and right" }] },
      { name: "Special pieces", color: "#c2410c", items: [{ art: "Roller", name: "Roller", note: "Rolls on" }, { art: "Hammer", name: "Hammer", note: "Smashes pots" }, { art: "Bomb", name: "Bomb", note: "All four sides" }, { art: "Key", name: "Key", note: "Opens padlocks" }] },
      { name: "Clever pieces", color: "#15803d", items: [{ art: "Tin-phone", name: "Tin phone", note: "Work in pairs" }, { art: "Sleeper", name: "Sleeper", note: "Waits two beats" }, { art: "Parrot", name: "Parrot", note: "Copies" }, { art: "Plank", name: "Plank", note: "Bridges a gap" }] },
      { name: "In the way", color: "#7c3aed", items: [{ art: "Fishbowl", name: "Fishbowl", note: "Don't break it" }, { art: "Cracked-pot", name: "Cracked pot", note: "Needs smashing" }, { art: "Padlock", name: "Padlock", note: "Needs a key" }, { art: "Ticker", name: "Ticker", note: "Right beat only" }, { art: "Crate", name: "Crate", note: "Two hits at once" }] },
    ],
  },
};
