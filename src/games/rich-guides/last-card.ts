import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** Cards and what they are worth are those of public/last-card. */
export const lastCard: RichGuide = {
  art: "/last-card/guide-art.svg",
  hero: ["#a3284e", "#2c0f24"],
  screen: "#5c1432",
  players: { min: 1, max: 1 },
  types: [
    { name: "Board", href: categoryPath("board-games") },
    { name: "Cards", href: "/?category=cards-games#games" },
  ],
  modes: [
    { icon: "bot", color: "#1072ed", title: "Table of four", players: "You and three bots", text: "Easy, Normal or Hard. Harder bots are worth more points." },
    { icon: "players", color: "#15803d", title: "Table of five", players: "You and four bots", text: "More cards to watch, and more people to draw them." },
    { icon: "swap", color: "#7c3aed", title: "House rules", players: "Your choice", text: "Switch stacking on or off, let a 7 swap hands, or let a 0 pass every hand on." },
  ],
  stepIcons: ["players", "art:Skip", "repeat", "art:Reverse", "art:Draw-two", "swap", "sound", "keys"],
  featureIcons: ["players", "bot", "art:Wild", "layers", "swap", "sound", "bolt", "phone", "save"],
  tipIcons: ["art:Wild", "sound", "art:Reverse", "palette", "eye"],
  guideLabel: "Win more rounds",
  world: {
    label: "Cards",
    title: "The cards that change a round",
    text: "All the others carry a color and a number. The points are what the winner gets for each card left in the others' hands.",
    groups: [
      { name: "In four colors", color: "#c2255c", items: [{ art: "Skip", name: "Skip", note: "20 points" }, { art: "Reverse", name: "Reverse", note: "20 points" }, { art: "Draw-two", name: "+2", note: "20 points" }] },
      { name: "Fit on anything", color: "#4338ca", items: [{ art: "Wild", name: "Wild", note: "50 points" }, { art: "Wild-four", name: "Wild +4", note: "50 points" }] },
    ],
  },
};
