import type { RichGuide } from "./types";

/** The worlds and board parts of public/tiltwood. */
export const tiltwood: RichGuide = {
  art: "/tiltwood/guide-art.svg",
  hero: ["#9a5a26", "#43261a"],
  screen: "#f3e1c6",
  players: { min: 1, max: 1 },
  types: [
    { name: "3D", href: "/?category=3d#games" },
    { name: "Relaxing", href: "/?category=relaxing#games" },
  ],
  modes: [
    { icon: "tilt", color: "#c2410c", title: "Tilt your phone", players: "Phone or tablet", text: "Lean the phone and the board leans with it. Tap the board to level it." },
    { icon: "joystick", color: "#1072ed", title: "Drag like a joystick", players: "Touch or mouse", text: "Press anywhere on the board and pull." },
    { icon: "keys", color: "#7c3aed", title: "Mouse or keys", players: "Computer", text: "Move the mouse over the board, or use the arrow keys or WASD." },
  ],
  stepIcons: ["tilt", "mouse", "art:Glowing-cup", "art:Checkpoint", "art:Frosted-glass", "star"],
  featureIcons: ["art:Maple-Morning", "cube", "tilt", "art:Key", "star", "heart"],
  tipIcons: ["tilt", "art:Hole", "art:Moss", "art:Key", "phone"],
  guideLabel: "Control the marble",
  world: {
    label: "Worlds",
    title: "Five worlds, and what is on the board",
    text: "Thirty boards in five kinds of wood.",
    groups: [
      { name: "Worlds", color: "#9a5a26", items: [{ art: "Maple-Morning", name: "Maple Morning" }, { art: "Rosewood", name: "Rosewood" }, { art: "Sage-Grove", name: "Sage Grove" }, { art: "Twilight-Walnut", name: "Twilight Walnut" }, { art: "Ebony-and-Gold", name: "Ebony & Gold" }] },
      { name: "Where to go", color: "#b7791f", items: [{ art: "Glowing-cup", name: "Glowing cup", note: "The goal" }, { art: "Checkpoint", name: "Checkpoint", note: "Saves your place" }, { art: "Key", name: "Key", note: "Opens a gate" }, { art: "Gate", name: "Gate", note: "Needs its key" }] },
      { name: "Mind the floor", color: "#0f766e", items: [{ art: "Hole", name: "Hole", note: "Back you go" }, { art: "Frosted-glass", name: "Frosted glass", note: "Slippery" }, { art: "Moss", name: "Moss", note: "Slows you down" }] },
    ],
  },
};
