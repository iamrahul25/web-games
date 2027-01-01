import type { RichGuide } from "./types";

/** Weapons and how many of each you get are those of public/crater-duel. */
export const craterDuel: RichGuide = {
  art: "/crater-duel/guide-art.svg",
  hero: ["#5b3f8c", "#1f1838"],
  screen: "#331e43",
  players: { min: 1, max: 2 },
  types: [
    { name: "Strategy", href: "/?category=strategy#games" },
    { name: "Action", href: "/?category=action#games" },
  ],
  modes: [
    { icon: "bot", color: "#1072ed", title: "Against a bot", players: "5 levels", text: "Easy, Medium, Hard, Elite, or Adaptive, which gets sharper when you win and gentler when you lose." },
    { icon: "friends", color: "#15803d", title: "Two players", players: "One device", text: "Pass the device after each shot." },
    { icon: "target", color: "#7c3aed", title: "Practice", players: "No rival", text: "A target that never shoots, and every weapon without limit." },
  ],
  stepIcons: ["friends", "target", "art:Colossus", "fuel", "wind", "art:Jump-Jets", "trophy"],
  featureIcons: ["art:Twin-Shot", "art:Mud-Pie", "undo", "fuel", "wind", "bot", "friends", "sound"],
  tipIcons: ["search", "art:Sniper", "art:Burrower", "art:Colossus", "arrow"],
  guideLabel: "How to win",
  world: {
    label: "Weapons",
    title: "All 20 weapons",
    text: "The Pebble never runs out. Of the others you get between one and five.",
    groups: [
      { name: "Shells", color: "#c2410c", items: [{ art: "Pebble", name: "Pebble", note: "No limit" }, { art: "Boomer", name: "Boomer", note: "4, big blast" }, { art: "Sniper", name: "Sniper", note: "3, fast" }, { art: "Leech", name: "Leech", note: "3, heals you" }, { art: "Colossus", name: "Colossus", note: "Only one" }] },
      { name: "Several at once", color: "#1072ed", items: [{ art: "Twin-Shot", name: "Twin Shot", note: "5" }, { art: "Trio-Fan", name: "Trio Fan", note: "4" }, { art: "Scatter-Pod", name: "Scatter Pod", note: "3" }, { art: "Skyfall", name: "Skyfall", note: "2" }] },
      { name: "Find their own way", color: "#b7791f", items: [{ art: "Hopper", name: "Hopper", note: "4" }, { art: "Roller", name: "Roller", note: "3" }, { art: "Burrower", name: "Burrower", note: "3" }, { art: "Flame-Pot", name: "Flame Pot", note: "3" }, { art: "Seeker", name: "Seeker", note: "2" }] },
      { name: "Move the ground", color: "#8a5a2a", items: [{ art: "Mud-Pie", name: "Mud Pie", note: "4" }, { art: "Hill-Dropper", name: "Hill Dropper", note: "2" }, { art: "Ditch-Digger", name: "Ditch Digger", note: "3" }] },
      { name: "Stay alive", color: "#15803d", items: [{ art: "Jump-Jets", name: "Jump Jets", note: "2, fly off" }, { art: "Repair-Kit", name: "Repair Kit", note: "2, heals 40" }, { art: "Force-Field", name: "Force Field", note: "2, soaks up 50" }] },
    ],
  },
};
