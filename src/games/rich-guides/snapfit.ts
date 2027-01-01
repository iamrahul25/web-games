import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** Themes and blocks are those of public/snapfit/game.js. */
export const snapfit: RichGuide = {
  art: "/snapfit/guide-art.svg",
  hero: ["#3f6fd0", "#2a2070"],
  screen: "#3084d0",
  players: { min: 1, max: 1 },
  types: [
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Brain", href: categoryPath("brain-games") },
  ],
  modes: [
    { icon: "map", color: "#1072ed", title: "Ten themes", players: "30 levels", text: "A computer solver cleared every one, so each can be finished." },
    { icon: "star", color: "#b7791f", title: "Three stars", players: "In par", text: "Rebuild all the pictures in the fewest moves the solver found, before time runs out." },
  ],
  stepIcons: ["mouse", "jigsaw", "grid", "scissors", "art:Arrow-block", "clock"],
  featureIcons: ["map", "art:Candy-Lane", "art:Bolted-block", "sparkle", "chart", "undo"],
  tipIcons: ["jigsaw", "grid", "swap", "art:Arrow-block", "art:Frozen-block"],
  guideLabel: "Make room",
  world: {
    label: "Themes",
    title: "Ten themes and three special blocks",
    text: "Each theme has four pictures to rebuild.",
    groups: [
      { name: "Themes 1 to 5", color: "#15803d", items: [{ art: "Sunny-Farm", name: "Sunny Farm" }, { art: "Fruit-Stand", name: "Fruit Stand" }, { art: "Snack-Shack", name: "Snack Shack" }, { art: "Candy-Lane", name: "Candy Lane" }, { art: "Ocean-Deep", name: "Ocean Deep" }] },
      { name: "Themes 6 to 10", color: "#7c3aed", items: [{ art: "Campsite", name: "Campsite" }, { art: "Wild-Jungle", name: "Wild Jungle" }, { art: "Deep-Space", name: "Deep Space" }, { art: "Music-Hall", name: "Music Hall" }, { art: "Magic-Realm", name: "Magic Realm" }] },
      { name: "Special blocks", color: "#1072ed", items: [{ art: "Arrow-block", name: "Arrow block", note: "One way only" }, { art: "Bolted-block", name: "Bolted block", note: "Never moves" }, { art: "Frozen-block", name: "Frozen block", note: "Thaws later" }] },
    ],
  },
};
