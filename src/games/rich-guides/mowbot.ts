import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** The tiles are those of public/mowbot. */
export const mowbot: RichGuide = {
  art: "/mowbot/guide-art.svg",
  hero: ["#3f8a2a", "#1c3a1a"],
  screen: "#308830",
  players: { min: 1, max: 1 },
  types: [
    { name: "Brain", href: categoryPath("brain-games") },
    { name: "Puzzle", href: categoryPath("puzzle-games") },
  ],
  modes: [
    { icon: "map", color: "#15803d", title: "Level by level", players: "45 levels", text: "From Medium to Expert. A solver finished every one of them." },
    { icon: "star", color: "#b7791f", title: "Three stars", players: "In par", text: "Mow everything in the solver's best number of moves." },
  ],
  stepIcons: ["arrow", "art:Tall-grass", "art:Saw-blade", "art:Arrow-pad", "star"],
  featureIcons: ["map", "art:Portal", "art:Tall-grass", "undo", "star", "phone"],
  tipIcons: ["eye", "arrow", "art:Spikes", "art:Mud", "undo"],
  guideLabel: "Plan the slides",
  world: {
    label: "The lawn",
    title: "What is on the grass",
    text: "New tiles turn up a few at a time.",
    groups: [
      { name: "Break Mowbot", color: "#c0262d", items: [{ art: "Saw-blade", name: "Saw blade" }, { art: "Pond", name: "Pond" }, { art: "Spikes", name: "Spikes", note: "Up and down" }, { art: "Patrol-saw", name: "Patrol saw", note: "Steps along" }] },
      { name: "Change the way", color: "#1072ed", items: [{ art: "Mud", name: "Mud", note: "Stops you" }, { art: "Arrow-pad", name: "Arrow pad", note: "Turns you" }, { art: "Portal", name: "Portal", note: "Warps you" }, { art: "Gate", name: "Gate", note: "Needs the button" }, { art: "Tall-grass", name: "Tall grass", note: "Mow it twice" }] },
    ],
  },
};
