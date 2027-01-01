import type { RichGuide } from "./types";

/** Names and styles are those of public/knuckle-riot. */
export const knuckleRiot: RichGuide = {
  art: "/knuckle-riot/guide-art.svg",
  hero: ["#a3402a", "#2a1626"],
  screen: "#633f3f",
  players: { min: 1, max: 2 },
  types: [
    { name: "Action", href: "/?category=action#games" },
    { name: "3D", href: "/?category=3d#games" },
  ],
  modes: [
    { icon: "bot", color: "#c0262d", title: "Against the computer", players: "3 levels", text: "Three rivals in a row. Each one you beat is a star, and each level keeps its own best." },
    { icon: "friends", color: "#15803d", title: "Two players", players: "Keyboard or gamepads", text: "Share one keyboard, or plug in gamepads." },
    { icon: "target", color: "#7c3aed", title: "Training", players: "No clock", text: "A full super meter and all the time you need." },
  ],
  stepIcons: ["keys", "bolt", "star", "shield", "art:Piston", "trophy"],
  featureIcons: ["players", "repeat", "shield", "sparkle", "bot", "friends", "target", "art:Night", "phone"],
  tipIcons: ["bolt", "swap", "art:Mammoth", "shield", "arrow", "star"],
  guideLabel: "Win the round",
  world: {
    label: "Fighters",
    title: "Four fighters and three times of day",
    text: "Each has their own speed, reach, weight, specials and super. Every round is darker than the last.",
    groups: [
      { name: "Fighters", color: "#c2410c", items: [{ art: "Raze", name: "Raze", note: "Street karate" }, { art: "Zari", name: "Zari", note: "Lightning feet" }, { art: "Mammoth", name: "Mammoth", note: "Mountain wrestler" }, { art: "Piston", name: "Piston", note: "Steel boxer" }] },
      { name: "Rounds", color: "#4338ca", items: [{ art: "Sunset", name: "Sunset", note: "Round 1" }, { art: "Dusk", name: "Dusk", note: "Round 2" }, { art: "Night", name: "Night", note: "Round 3" }] },
    ],
  },
};
