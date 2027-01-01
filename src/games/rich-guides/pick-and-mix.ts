import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** Names, effects and first levels are those of public/pick-and-mix (app.js and UNLOCK in levels.js). */
export const pickAndMix: RichGuide = {
  art: "/pick-and-mix/guide-art.svg",
  hero: ["#c2447a", "#4a1a4a"],
  screen: "#e9c25b",
  players: { min: 1, max: 1 },
  types: [
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Relaxing", href: "/?category=relaxing#games" },
  ],
  modes: [
    { icon: "map", color: "#c2255c", title: "The sweet road", players: "1,000 levels", text: "Ten worlds, and the first level of each is open from the start. Easy and hard levels come in waves." },
    { icon: "star", color: "#b7791f", title: "Three stars", players: "Any level again", text: "Score more points. Moves you have left turn into specials at the end." },
  ],
  stepIcons: ["swap", "target", "art:Striped", "art:Gobstopper", "heart", "keys"],
  featureIcons: ["map", "art:Wrapped", "art:Chocolate", "heart", "wrench", "coin", "phone"],
  tipIcons: ["target", "arrow", "art:Striped", "art:Gobstopper", "art:Chocolate", "wrench"],
  guideLabel: "Beat a hard level",
  world: {
    label: "Sweets",
    title: "Special sweets and all 13 obstacles",
    text: "The obstacles arrive one at a time. The number is the first level with each of them.",
    groups: [
      { name: "Special sweets", color: "#1072ed", items: [{ art: "Striped", name: "Striped", note: "Four in a line" }, { art: "Wrapped", name: "Wrapped", note: "An L or a T" }, { art: "Flying-saucer", name: "Flying saucer", note: "A square of four" }, { art: "Gobstopper", name: "Gobstopper", note: "Five in a line" }] },
      { name: "Early on", color: "#c2255c", items: [{ art: "Jam", name: "Jam", note: "Level 6" }, { art: "Icing", name: "Icing", note: "Level 11" }, { art: "Toffee-apple", name: "Toffee apple", note: "Level 17" }, { art: "Bootlaces", name: "Bootlaces", note: "Level 36" }, { art: "Chocolate", name: "Chocolate", note: "Level 76" }] },
      { name: "Further in", color: "#7c3aed", items: [{ art: "Gingerbread", name: "Gingerbread", note: "Level 101" }, { art: "Licorice-wheel", name: "Licorice wheel", note: "Level 131" }, { art: "Swirl-gate", name: "Swirl gates", note: "Level 161" }, { art: "Honey", name: "Honey", note: "Level 201" }] },
      { name: "Much later", color: "#b7791f", items: [{ art: "Paper-bag", name: "Paper bag", note: "Level 241" }, { art: "Fizzer", name: "Fizzer", note: "Level 301" }, { art: "Conveyor", name: "Conveyor", note: "Level 361" }, { art: "Cocoa-pot", name: "Cocoa pot", note: "Level 421" }] },
    ],
  },
};
