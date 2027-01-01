import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

export const dotsAndBoxes: RichGuide = {
  hero: ["#a83a66", "#4a1633"],
  screen: "#f0b8cb",
  players: { min: 2, max: 4 },
  types: [
    { name: "Board", href: categoryPath("board-games") },
    { name: "With friends", href: categoryPath("two-player-games") },
  ],
  modes: [
    { icon: "friends", color: "#c2255c", title: "Play with friends", players: "2 to 4 players", text: "Create a room and send the link. Everyone draws on their own phone or computer, without an account." },
    { icon: "bot", color: "#7c3aed", title: "Play against bots", players: "Single player", text: "Easy, Medium, Hard, Elite, or Adaptive, which gets stronger when you win and gentler when you lose." },
    { icon: "device", color: "#0f766e", title: "Share one device", players: "2 to 4 players", text: "Pass one phone, tablet or laptop round the table, as you would a sheet of paper." },
  ],
  stepIcons: ["friends", "pencil", "heart", "grid", "eye", "trophy"],
  featureIcons: ["link", "friends", "bot", "grid", "star", "tap", "save"],
  tipIcons: ["pencil", "search", "link", "swap", "grid"],
  guideLabel: "How to win",
};
