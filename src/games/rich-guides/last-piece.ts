import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** Characters, habits and tables are those of public/last-piece/js. */
export const lastPiece: RichGuide = {
  art: "/last-piece/guide-art.svg",
  hero: ["#8a5230", "#1f2440"],
  screen: "#6b442e",
  players: { min: 1, max: 1 },
  types: [
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Relaxing", href: "/?category=relaxing#games" },
  ],
  modes: [
    { icon: "jigsaw", color: "#1072ed", title: "Alone", players: "24 to 140 pieces", text: "Your own pace. An unfinished puzzle waits until you come back." },
    { icon: "players", color: "#15803d", title: "Shared table", players: "With computer players", text: "Everybody works on one picture. Whoever fits the most pieces comes first." },
    { icon: "flag", color: "#c2410c", title: "Race", players: "With computer players", text: "Everybody has their own puzzle. The first finished picture wins." },
  ],
  stepIcons: ["star", "mouse", "jigsaw", "repeat", "bulb", "trophy"],
  featureIcons: ["camera", "chart", "players", "art:Nana-Bea", "scissors", "art:Walnut", "save"],
  tipIcons: ["grid", "layers", "undo", "map", "art:Rosa", "art:Mika"],
  guideLabel: "Work the table",
  world: {
    label: "At the table",
    title: "Six characters and four tables",
    text: "The computer players each work in their own way, at the level you choose.",
    groups: [
      { name: "Characters", color: "#c2410c", items: [{ art: "Nana-Bea", name: "Nana Bea", note: "Edge first" }, { art: "Otis", name: "Otis", note: "Sorts by color" }, { art: "Juno", name: "Juno", note: "Fast, all over" }] },
      { name: "More characters", color: "#7c3aed", items: [{ art: "Dr-Finch", name: "Dr. Finch", note: "Builds aside" }, { art: "Mika", name: "Mika", note: "Keeps one back" }, { art: "Rosa", name: "Rosa", note: "Passes pieces" }] },
      { name: "Tables", color: "#8a5a2a", items: [{ art: "Walnut", name: "Walnut" }, { art: "Oak", name: "Oak" }, { art: "Green-felt", name: "Green felt" }, { art: "Slate", name: "Slate" }] },
    ],
  },
};
