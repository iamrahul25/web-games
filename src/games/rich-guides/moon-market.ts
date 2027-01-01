import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** Lanes, fees and cards are those of public/moon-market. */
export const moonMarket: RichGuide = {
  art: "/moon-market/guide-art.svg",
  hero: ["#5b3fa0", "#1c1640"],
  screen: "#f8e4e4",
  players: { min: 1, max: 1 },
  types: [
    { name: "Board", href: categoryPath("board-games") },
    { name: "Cards", href: "/?category=cards-games#games" },
    { name: "Strategy", href: "/?category=strategy#games" },
  ],
  modes: [
    { icon: "bolt", color: "#c2410c", title: "Quick game", players: "Two full lanes", text: "The first to fill two lanes wins." },
    { icon: "moon", color: "#7c3aed", title: "Full game", players: "Three full lanes", text: "The first to fill three lanes wins." },
    { icon: "bot", color: "#1072ed", title: "Rivals", players: "One to three bots", text: "Easy, Medium, Hard, Elite, or Adaptive, which follows how you play." },
  ],
  stepIcons: ["bot", "layers", "home", "art:Rush-Hour", "art:Sneak", "trophy"],
  featureIcons: ["bot", "art:Restock", "art:Noodle-Bend", "moon", "art:Night-Guard", "mouse", "star"],
  tipIcons: ["coin", "art:Noodle-Bend", "eye", "swap", "moon"],
  guideLabel: "Fill your lanes",
  world: {
    label: "The market",
    title: "Eight lanes and 13 kinds of action",
    text: "The fee is what a rival pays for a full lane, in moons.",
    groups: [
      { name: "Lanes of two and three", color: "#0f8a84", items: [{ art: "Kettle-Steps", name: "Kettle Steps", note: "2 stalls, fee 3" }, { art: "Sugar-Corner", name: "Sugar Corner", note: "3 stalls, fee 4" }, { art: "Paper-Alley", name: "Paper Alley", note: "3 stalls, fee 4" }, { art: "Bloom-Walk", name: "Bloom Walk", note: "3 stalls, fee 5" }] },
      { name: "Dearer lanes", color: "#b7791f", items: [{ art: "Fiddle-Yard", name: "Fiddle Yard", note: "3 stalls, fee 5" }, { art: "Clock-Court", name: "Clock Court", note: "3 stalls, fee 6" }, { art: "Noodle-Bend", name: "Noodle Bend", note: "4 stalls, fee 7" }, { art: "Gem-Arcade", name: "Gem Arcade", note: "2 stalls, fee 7" }] },
      { name: "Get paid", color: "#15803d", items: [{ art: "Rush-Hour", name: "Rush Hour", note: "Lane fee" }, { art: "Big-Spender", name: "Big Spender", note: "Any lane" }, { art: "Moon-Toll", name: "Moon Toll", note: "5 from one" }, { art: "Street-Fair", name: "Street Fair", note: "2 from all" }] },
      { name: "Take and swap", color: "#c2255c", items: [{ art: "Magpie", name: "Magpie", note: "From a till" }, { art: "Sneak", name: "Sneak", note: "One stall" }, { art: "Odd-Swap", name: "Odd Swap", note: "Stall for stall" }, { art: "Moonlight-Flit", name: "Moonlight Flit", note: "A full lane" }] },
      { name: "Help yourself", color: "#4338ca", items: [{ art: "Shoo", name: "Shoo!", note: "Stops a card" }, { art: "Restock", name: "Restock", note: "Draw two" }, { art: "Rummage", name: "Rummage", note: "From discards" }, { art: "String-Lights", name: "String Lights", note: "Higher fee" }, { art: "Night-Guard", name: "Night Guard", note: "Stops a thief" }] },
    ],
  },
};
