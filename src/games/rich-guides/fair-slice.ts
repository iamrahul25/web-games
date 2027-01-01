import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** The 14 foods are those of public/fair-slice. */
export const fairSlice: RichGuide = {
  art: "/fair-slice/guide-art.svg",
  hero: ["#c2452f", "#6a2433"],
  screen: "#f5dac1",
  players: { min: 1, max: 1 },
  types: [
    { name: "Relaxing", href: "/?category=relaxing#games" },
    { name: "Brain", href: categoryPath("brain-games") },
  ],
  modes: [
    { icon: "scissors", color: "#c0262d", title: "Cut 45 levels", players: "2 to 10 slices", text: "New foods, faster knives and plates that turn." },
    { icon: "star", color: "#b7791f", title: "Cut it fair", players: "For more stars", text: "The closer the pieces are to equal, the more stars." },
    { icon: "ruler", color: "#1072ed", title: "Use the guide", players: "For practice", text: "Dashed lines show where to cut, for one star at most." },
  ],
  stepIcons: ["play", "tap", "chart", "star", "ruler", "eye"],
  featureIcons: ["art:Pizza", "scissors", "repeat", "chart", "ruler"],
  tipIcons: ["ruler", "eye", "target", "compass"],
  guideLabel: "Cut by eye",
  world: {
    label: "Foods",
    title: "All 14 foods",
    text: "Pieces are measured by area, not by angle.",
    groups: [
      { name: "Sweet and round", color: "#c2255c", items: [{ art: "Cake", name: "Cake" }, { art: "Pie", name: "Pie" }, { art: "Cookie", name: "Cookie" }, { art: "Donut", name: "Donut" }] },
      { name: "Also round", color: "#c2410c", items: [{ art: "Pizza", name: "Pizza" }, { art: "Roti", name: "Roti" }, { art: "Orange", name: "Orange" }, { art: "Burger", name: "Burger" }] },
      { name: "Long ones", color: "#8a5a2a", items: [{ art: "Chocolate-bar", name: "Chocolate bar" }, { art: "Baguette", name: "Baguette" }, { art: "Swiss-roll", name: "Swiss roll" }, { art: "Sub-sandwich", name: "Sub sandwich" }] },
      { name: "Odd shapes", color: "#b7791f", items: [{ art: "Heart-cake", name: "Heart cake" }, { art: "Cheese-wedge", name: "Cheese wedge" }] },
    ],
  },
};
