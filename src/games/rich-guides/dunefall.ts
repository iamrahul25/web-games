import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** Colors and levels are those of public/dunefall. */
export const dunefall: RichGuide = {
  art: "/dunefall/guide-art.svg",
  hero: ["#a8503a", "#2a1c42"],
  screen: "#733250",
  players: { min: 1, max: 1 },
  types: [
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Block games", href: "/?category=block-games#games" },
    { name: "Endless", href: "/?category=endless#games" },
    { name: "Relaxing", href: "/?category=relaxing#games" },
  ],
  modes: [
    { icon: "repeat", color: "#c2410c", title: "One endless run", players: "1 player", text: "Every five sweeps you go up a level and the blocks fall faster. Your best score is kept." },
  ],
  stepIcons: ["arrow", "undo", "drop", "mountain", "art:Jade", "repeat"],
  featureIcons: ["art:Saffron", "swap", "repeat", "art:Lapis", "eye", "phone", "sound"],
  tipIcons: ["layers", "eye", "arrow", "mountain", "grid", "repeat"],
  guideLabel: "Sweep more sand",
  world: {
    label: "Sand",
    title: "Five colors of sand",
    text: "More colors make it harder to join one from wall to wall.",
    groups: [
      { name: "From the start", color: "#c2410c", items: [{ art: "Clay", name: "Clay" }, { art: "Saffron", name: "Saffron" }, { art: "Jade", name: "Jade" }] },
      { name: "Later", color: "#4338ca", items: [{ art: "Lapis", name: "Lapis", note: "From level 3" }, { art: "Plum", name: "Plum", note: "From level 6" }] },
    ],
  },
};
