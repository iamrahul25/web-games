import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** Ships, lengths and costs are those of public/broadside. */
export const broadside: RichGuide = {
  art: "/broadside/guide-art.svg",
  hero: ["#1d5c8c", "#0c2238"],
  screen: "#133d59",
  players: { min: 1, max: 2 },
  types: [
    { name: "Strategy", href: "/?category=strategy#games" },
    { name: "Board", href: categoryPath("board-games") },
    { name: "Brain", href: categoryPath("brain-games") },
  ],
  modes: [
    { icon: "bot", color: "#1072ed", title: "Against the computer", players: "4 ranks", text: "Recruit fires at random. Admiral works out where your ships can still be." },
    { icon: "friends", color: "#15803d", title: "Pass and play", players: "2 players", text: "Two people, one device. Hand it over after each turn." },
    { icon: "art:Sonar", color: "#7c3aed", title: "Tactical", players: "With weapons", text: "Hits fill a charge for sonar, a torpedo or an artillery strike." },
  ],
  stepIcons: ["friends", "art:Carrier", "target", "art:Destroyer", "art:Sonar"],
  featureIcons: ["star", "grid", "art:Torpedo", "wrench", "swap"],
  tipIcons: ["grid", "arrow", "art:Submarine", "art:Battleship"],
  guideLabel: "Find the fleet",
  world: {
    label: "Fleet",
    title: "The ships and the weapons",
    text: "Bigger grids add more ships: from four on 8×8 up to eight on 14×14.",
    groups: [
      { name: "Ships", color: "#1072ed", items: [{ art: "Carrier", name: "Carrier", note: "5 squares" }, { art: "Battleship", name: "Battleship", note: "4 squares" }, { art: "Cruiser", name: "Cruiser", note: "3 squares" }, { art: "Submarine", name: "Submarine", note: "3 squares" }, { art: "Destroyer", name: "Destroyer", note: "2 squares" }] },
      { name: "Tactical weapons", color: "#c2410c", items: [{ art: "Sonar", name: "Sonar", note: "Counts hidden hull" }, { art: "Torpedo", name: "Torpedo", note: "Runs down a line" }, { art: "Artillery", name: "Artillery", note: "Five shells" }] },
    ],
  },
};
