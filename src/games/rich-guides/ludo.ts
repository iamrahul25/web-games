import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** The drawings are those of public/ludo/art.js. */
export const ludo: RichGuide = {
  art: "/ludo/guide-art.svg",
  hero: ["#1b4bb0", "#101a3a"],
  screen: "#182342",
  players: { min: 2, max: 4, faces: ["Rosie", "Basil", "Sunny", "Finn"] },
  types: [
    { name: "Board", href: categoryPath("board-games") },
    { name: "With friends", href: categoryPath("two-player-games") },
  ],
  modes: [
    { icon: "friends", color: "#c2255c", title: "Play with friends", players: "2 to 4 players", text: "Create a room and send the link. Everyone plays on their own phone or computer, without an account." },
    { icon: "bot", color: "#7c3aed", title: "Play against bots", players: "Single player", text: "One, two or three computer players on Easy, Normal or Hard. Win stars on each level." },
    { icon: "device", color: "#0f766e", title: "Share one device", players: "2 to 4 players", text: "Pass one phone, tablet or laptop round the table. Bots can take the empty seats." },
    { icon: "bolt", color: "#c2410c", title: "Quick game", players: "Half the time", text: "One token starts on the board, and two tokens home are enough to win." },
  ],
  stepIcons: ["friends", "art:Six", "art:Heart", "art:Star", "repeat", "art:Column", "art:Middle"],
  featureIcons: ["link", "friends", "bot", "art:Six", "art:Heart", "star", "bolt", "tap", "save"],
  tipIcons: ["art:Start", "eye", "art:Star", "players", "target"],
  guideLabel: "How to win",
  world: {
    label: "The board",
    title: "Who and what is on the board",
    text: "Every colour has a mark of its own, so you can tell the tokens apart without the colours.",
    groups: [
      { name: "The four tokens", color: "#3a80f5", items: [{ art: "Heart", name: "Heart", note: "Red" }, { art: "Clover", name: "Clover", note: "Green" }, { art: "Sun", name: "Sun", note: "Yellow" }, { art: "Diamond", name: "Diamond", note: "Blue" }] },
      { name: "Special squares", color: "#23a065", items: [{ art: "Start", name: "Start", note: "Roll a 6" }, { art: "Star", name: "Star", note: "Safe" }, { art: "Column", name: "Column", note: "Yours only" }, { art: "Middle", name: "Middle", note: "Home" }] },
      { name: "The computer players", color: "#e0922a", items: [{ art: "Rosie", name: "Rosie" }, { art: "Basil", name: "Basil" }, { art: "Sunny", name: "Sunny" }, { art: "Finn", name: "Finn" }] },
    ],
  },
};
