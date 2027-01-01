import type { RichGuide } from "./types";

/** Names, labels and effects are those of public/loopjaw/js/data.js. */
export const loopjaw: RichGuide = {
  art: "/loopjaw/guide-art.svg",
  hero: ["#7a2a6b", "#1d1638"],
  screen: "#312656",
  players: { min: 1, max: 1 },
  types: [
    { name: "Endless", href: "/?category=endless#games" },
    { name: "Nostalgia", href: "/?category=nostalgia-games#games" },
    { name: "Action", href: "/?category=action#games" },
  ],
  modes: [
    { icon: "art:Open-Field", color: "#15803d", title: "Take it easy", players: "Easy to Normal", text: "Open Field, Brickfall and Four Rooms. Good boards to learn on." },
    { icon: "art:Wormholes", color: "#c2410c", title: "Make it tricky", players: "Tricky", text: "Portals, ice you can't steer on, and laser gates that open and close." },
    { icon: "art:Rival", color: "#c0262d", title: "Go for it", players: "Hard to Insane", text: "Saws, a shrinking board, darkness, and a rival snake after the same food." },
  ],
  stepIcons: ["keys", "star", "flame", "shield", "art:Magnet", "play"],
  featureIcons: ["grid", "art:Double", "art:Rival", "target", "palette", "coin", "undo"],
  tipIcons: ["arrow", "repeat", "chart", "art:Black-Ice", "art:Sawmill", "art:Rival"],
  guideLabel: "How to live longer",
  world: {
    label: "Boards",
    title: "The ten boards and five power-ups",
    text: "All ten boards are open from the start, and each keeps its own best score.",
    groups: [
      { name: "Easy and Normal", color: "#15803d", items: [{ art: "Open-Field", name: "Open Field", note: "No walls" }, { art: "Brickfall", name: "Brickfall", note: "Bricks drop" }, { art: "Four-Rooms", name: "Four Rooms", note: "Walls inside" }] },
      { name: "Tricky", color: "#b7791f", items: [{ art: "Wormholes", name: "Wormholes", note: "Portals" }, { art: "Black-Ice", name: "Black Ice", note: "No steering" }, { art: "Laser-Gates", name: "Laser Gates", note: "Watch the beam" }] },
      { name: "Hard and up", color: "#c0262d", items: [{ art: "Sawmill", name: "Sawmill", note: "Cuts your tail" }, { art: "The-Squeeze", name: "The Squeeze", note: "Shrinks" }, { art: "Lights-Out", name: "Lights Out", note: "Dark" }, { art: "Rival", name: "Rival", note: "Two snakes" }] },
      { name: "Power-ups", color: "#7c3aed", items: [{ art: "Magnet", name: "Magnet", note: "Pulls food" }, { art: "Slow", name: "Slow", note: "Slower" }, { art: "Double", name: "Double", note: "Points ×2" }, { art: "Shield", name: "Shield", note: "One crash" }, { art: "Trim", name: "Trim", note: "Shorter tail" }] },
    ],
  },
};
