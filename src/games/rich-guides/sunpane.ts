import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** The skies are those of public/sunpane/art.js. */
export const sunpane: RichGuide = {
  art: "/sunpane/guide-art.svg",
  hero: ["#a84a6a", "#1e1a4a"],
  screen: "#1e1a41",
  players: { min: 1, max: 1 },
  types: [
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Block games", href: "/?category=block-games#games" },
    { name: "Endless", href: "/?category=endless#games" },
    { name: "Relaxing", href: "/?category=relaxing#games" },
  ],
  modes: [
    { icon: "repeat", color: "#c2410c", title: "One endless run", players: "1 player", text: "No levels and no timer. It ends when none of your pieces fit and you have no Reglaze left. Your run is saved." },
  ],
  stepIcons: ["mouse", "grid", "star", "flame", "art:Dusk", "keys"],
  featureIcons: ["repeat", "flame", "art:Northern-lights", "palette", "sound", "eye", "shield", "save"],
  tipIcons: ["eye", "grid", "search", "flame", "undo"],
  guideLabel: "Last longer",
  world: {
    label: "Skies",
    title: "Seven skies behind the glass",
    text: "Every new sky earns you a Reglaze: three fresh pieces when you need them.",
    groups: [
      { name: "By day", color: "#b7791f", items: [{ art: "First-light", name: "First light" }, { art: "Morning", name: "Morning" }, { art: "High-noon", name: "High noon" }, { art: "Golden-hour", name: "Golden hour" }] },
      { name: "By night", color: "#4338ca", items: [{ art: "Dusk", name: "Dusk" }, { art: "Moonrise", name: "Moonrise" }, { art: "Northern-lights", name: "Northern lights" }] },
    ],
  },
};
