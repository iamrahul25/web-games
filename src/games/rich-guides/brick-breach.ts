import type { RichGuide } from "./types";

export const brickBreach: RichGuide = {
  hero: ["#a8324f", "#1c1430"],
  screen: "#1a1019",
  players: { min: 1, max: 1 },
  types: [
    { name: "Relaxing", href: "/?category=relaxing#games" },
    { name: "Action", href: "/?category=action#games" },
  ],
  modes: [
    { icon: "target", color: "#c0262d", title: "Break 30 walls", players: "Letters and numbers", text: "Each wall has its own channel. The doors get narrower, and some open on the roof." },
    { icon: "ball", color: "#1072ed", title: "Split the ball", players: "×2 and ×3", text: "Save them until a ball is inside, then watch the lines spread." },
    { icon: "star", color: "#b7791f", title: "Go for 3 stars", players: "No ball dropped", text: "Clear the whole wall without losing a single ball." },
  ],
  stepIcons: ["mouse", "target", "key", "ball", "star"],
  featureIcons: ["letters", "grid", "ball", "arrow", "device"],
  tipIcons: ["arrow", "ball", "eye", "star"],
  guideLabel: "Through the gap",
};
