import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

export const rinkRush: RichGuide = {
  hero: ["#1d6fb8", "#122148"],
  screen: "#d4e7f7",
  players: { min: 1, max: 1 },
  types: [
    { name: "Racing and sports", href: categoryPath("racing-and-sports-games") },
    { name: "Action", href: "/?category=action#games" },
  ],
  modes: [
    { icon: "trophy", color: "#b7791f", title: "Career", players: "25 matches", text: "Five tiers of five bots, each with its own target score. Win to unlock the next, let in few goals for more stars." },
    { icon: "bolt", color: "#1072ed", title: "Quick match", players: "Any tier", text: "First to 3, 5, 7 or 10, from Rookie to Legend." },
  ],
  stepIcons: ["mouse", "target", "bolt", "arrow", "trophy", "phone"],
  featureIcons: ["trophy", "bolt", "wind", "flame", "star", "phone"],
  tipIcons: ["target", "shield", "arrow", "hourglass", "star"],
  guideLabel: "Climb the tiers",
};
