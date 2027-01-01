import type { RichGuide } from "./types";

/** The floors and pickups of public/helix-drop. */
export const helixDrop: RichGuide = {
  art: "/helix-drop/guide-art.svg",
  hero: ["#1a7c86", "#0b2f3c"],
  screen: "#1f7179",
  players: { min: 1, max: 1 },
  types: [
    { name: "3D", href: "/?category=3d#games" },
    { name: "Action", href: "/?category=action#games" },
    { name: "Endless", href: "/?category=endless#games" },
  ],
  modes: [
    { icon: "flag", color: "#1072ed", title: "100 levels", players: "Easy to Expert", text: "Reach the glowing floor at the bottom. Every tenth level is a longer boss tower." },
    { icon: "repeat", color: "#c2410c", title: "Endless", players: "Keeps going down", text: "No last floor. Your best depth is saved." },
    { icon: "star", color: "#b7791f", title: "Go for 3 stars", players: "Every level", text: "Finish, finish without a revive, and collect every gem." },
  ],
  stepIcons: ["mouse", "arrow", "art:Red", "art:Fireball", "art:Gem", "star"],
  featureIcons: ["flag", "art:Fireball", "art:Jelly-pad", "art:Drill", "mouse"],
  tipIcons: ["eye", "hourglass", "art:Fireball", "art:Drill"],
  guideLabel: "When to be bold",
  world: {
    label: "Floors",
    title: "Nine floors and four finds",
    text: "A new kind of floor arrives every few levels.",
    groups: [
      { name: "Floors", color: "#0f766e", items: [{ art: "Plain", name: "Plain", note: "Bounce away" }, { art: "Cracked", name: "Cracked", note: "Breaks" }, { art: "Jelly-pad", name: "Jelly pad", note: "Bounces high" }] },
      { name: "Here now, then gone", color: "#7c3aed", items: [{ art: "Ghost-floor", name: "Ghost floor", note: "Fades away" }, { art: "Glass-floor", name: "Glass floor", note: "Shatters" }, { art: "Spikes", name: "Spikes", note: "Rise and fall" }] },
      { name: "Never touch", color: "#c0262d", items: [{ art: "Red", name: "Red", note: "Ends the run" }, { art: "Slider", name: "Slider", note: "Runs round" }, { art: "Blade", name: "Blade", note: "Sweeps below" }] },
      { name: "On your side", color: "#b7791f", items: [{ art: "Fireball", name: "Fireball", note: "Three floors" }, { art: "Shield", name: "Shield", note: "Saves you once" }, { art: "Drill", name: "Drill", note: "Four floors" }, { art: "Gem", name: "Gem", note: "To spend" }] },
    ],
  },
};
