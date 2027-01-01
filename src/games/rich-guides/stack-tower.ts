import type { RichGuide } from "./types";

/** The slabs, hazards and orbs of public/stack-tower. */
export const stackTower: RichGuide = {
  art: "/stack-tower/guide-art.svg",
  hero: ["#7a4fc0", "#b0507c"],
  screen: "#c0a9ee",
  players: { min: 1, max: 1 },
  types: [
    { name: "Endless", href: "/?category=endless#games" },
    { name: "3D", href: "/?category=3d#games" },
    { name: "Action", href: "/?category=action#games" },
  ],
  modes: [
    { icon: "flag", color: "#1072ed", title: "100 levels", players: "Easy to Expert", text: "Reach the golden frame. Every tenth level is a taller boss tower." },
    { icon: "repeat", color: "#c2410c", title: "Endless", players: "As high as you can", text: "No goal frame, just the best height you have managed." },
    { icon: "globe", color: "#7c3aed", title: "Daily tower", players: "New every day", text: "The same kind of climb with a new tower each day." },
  ],
  stepIcons: ["tap", "scissors", "target", "flag", "info", "art:Golden-slab"],
  featureIcons: ["flag", "repeat", "art:Ice-slab", "art:Slow-mo", "palette"],
  tipIcons: ["clock", "target", "eye", "art:Drone"],
  guideLabel: "Build it taller",
  world: {
    label: "Slabs",
    title: "Special slabs, hazards and orbs",
    text: "The chips under your height tell you what is coming.",
    groups: [
      { name: "Good and odd slabs", color: "#b7791f", items: [{ art: "Golden-slab", name: "Golden slab", note: "Perfect pays gems" }, { art: "Heavy-slab", name: "Heavy slab", note: "Two floors" }, { art: "Rush-slab", name: "Rush slab", note: "Fast" }] },
      { name: "Take care", color: "#c0262d", items: [{ art: "Ice-slab", name: "Ice slab", note: "Slides on" }, { art: "Crumbling-slab", name: "Crumbling slab", note: "Loses its ends" }, { art: "Drone", name: "Drone", note: "Wait for it" }, { art: "Wind", name: "Wind", note: "Changes speed" }] },
      { name: "Power orbs", color: "#7c3aed", items: [{ art: "Slow-mo", name: "Slow-mo", note: "Slower" }, { art: "Auto-perfect", name: "Auto-perfect", note: "Lands right" }, { art: "Widen", name: "Widen", note: "More room" }] },
    ],
  },
};
