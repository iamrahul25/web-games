import type { RichGuide } from "./types";

export const orbitalPinball: RichGuide = {
  hero: ["#4a2f9c", "#0a1030"],
  screen: "#0a0f2b",
  players: { min: 1, max: 1 },
  types: [
    { name: "3D", href: "/?category=3d#games" },
    { name: "Nostalgia", href: "/?category=nostalgia-games#games" },
    { name: "Action", href: "/?category=action#games" },
  ],
  modes: [
    { icon: "rocket", color: "#1072ed", title: "Chase a high score", players: "Three balls", text: "Two extra balls wait at 30,000 and 125,000 points." },
    { icon: "target", color: "#c2255c", title: "Fly the missions", players: "Five, repeating", text: "Each round raises the targets. The first mission can add two balls to the table." },
    { icon: "crown", color: "#b7791f", title: "Climb the ranks", players: "Five pilot ranks", text: "Admiral unlocks at 250,000 points, and there are six achievements on the way." },
  ],
  stepIcons: ["rocket", "keys", "star", "chart", "play"],
  featureIcons: ["loop", "target", "ball", "bolt", "crown", "keys"],
  tipIcons: ["rocket", "arrow", "repeat", "shield", "swap"],
  guideLabel: "Keep a rally going",
};
