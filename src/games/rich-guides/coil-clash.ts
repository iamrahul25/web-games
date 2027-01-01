import type { RichGuide } from "./types";

/** Names and effects are those of TIERS, MODES and POW in public/coil-clash/game.js. */
export const coilClash: RichGuide = {
  art: "/coil-clash/guide-art.svg",
  hero: ["#2a2f7a", "#0b0e24"],
  screen: "#0f112c",
  players: { min: 1, max: 1 },
  types: [
    { name: "Action", href: "/?category=action#games" },
    { name: "Endless", href: "/?category=endless#games" },
  ],
  modes: [
    { icon: "leaf", color: "#15803d", title: "Chill", players: "20 bots", text: "Mostly sleepy Noodles and Wigglers. A relaxed buffet to grow on." },
    { icon: "trophy", color: "#1072ed", title: "Classic", players: "26 bots", text: "Every brain in the mix, from Noodle to Apex. The real arena." },
    { icon: "flame", color: "#c0262d", title: "Brutal", players: "32 bots", text: "Hunters, Elites and Apex predators everywhere. Stay sharp." },
  ],
  stepIcons: ["mouse", "art:Pellets", "bolt", "target", "art:Hunter", "art:Magnet"],
  featureIcons: ["art:Apex", "games", "art:Turbo", "art:Crown", "keys"],
  tipIcons: ["art:Pellets", "bolt", "art:Elite", "eye"],
  guideLabel: "How to survive",
  world: {
    label: "Snakes",
    title: "The six brains and three power-ups",
    text: "The dots under a bot's name show its brain, from one to six.",
    groups: [
      { name: "Easy meals", color: "#2ea65a", items: [{ art: "Noodle", name: "Noodle", note: "Bumps into things" }, { art: "Wiggler", name: "Wiggler", note: "Chases pellets" }, { art: "Slider", name: "Slider", note: "Good all-rounder" }] },
      { name: "Dangerous ones", color: "#d8304f", items: [{ art: "Hunter", name: "Hunter", note: "Cuts you off" }, { art: "Elite", name: "Elite", note: "Wraps around you" }, { art: "Apex", name: "Apex", note: "Hunts you first" }] },
      { name: "Power-ups", color: "#7c50da", items: [{ art: "Magnet", name: "Magnet", note: "Pulls pellets in" }, { art: "Turbo", name: "Turbo", note: "Free, faster boost" }, { art: "Double", name: "Double", note: "Bites count twice" }] },
    ],
  },
};
