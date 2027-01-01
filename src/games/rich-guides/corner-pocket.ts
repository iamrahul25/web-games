import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

export const cornerPocket: RichGuide = {
  art: "/corner-pocket/guide-art.svg",
  hero: ["#1f7a45", "#10301f"],
  screen: "#1e5c2f",
  players: { min: 1, max: 4 },
  types: [
    { name: "Racing and sports", href: categoryPath("racing-and-sports-games") },
    { name: "Strategy", href: "/?category=strategy#games" },
    { name: "Focus", href: "/?category=focus-games#games" },
  ],
  modes: [
    { icon: "art:Eight", color: "#2a303c", title: "8 Ball", players: "2 or 4 players", text: "Pot all your solids or stripes, and then the 8." },
    { icon: "art:Nine", color: "#b7791f", title: "9 Ball", players: "2 to 4 players", text: "Always hit the lowest ball first. Whoever pots the 9 wins." },
    { icon: "art:Cutthroat", color: "#c0262d", title: "Cutthroat", players: "3 players", text: "Pot the balls of the others and keep your own on the table." },
  ],
  stepIcons: ["friends", "eye", "mouse", "art:Cue-ball", "art:Eight", "swap"],
  featureIcons: ["art:Cutthroat", "repeat", "bot", "target", "palette", "phone", "save"],
  tipIcons: ["target", "arrow", "undo", "tap", "shield"],
  guideLabel: "Run more balls",
};
