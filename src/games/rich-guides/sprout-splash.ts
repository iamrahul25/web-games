import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** What lies in the dirt in public/sprout-splash. */
export const sproutSplash: RichGuide = {
  art: "/sprout-splash/guide-art.svg",
  hero: ["#1f78b8", "#7a3a1f"],
  screen: "#bb6138",
  players: { min: 1, max: 1 },
  types: [
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Relaxing", href: "/?category=relaxing#games" },
  ],
  modes: [
    { icon: "drop", color: "#1072ed", title: "Water 30 sprouts", players: "30 levels", text: "Each one a bit harder than the last, with new hazards on the way." },
    { icon: "art:Golden-flower", color: "#b7791f", title: "Collect the flowers", players: "Up to 3 stars", text: "Lead the water past all three golden flowers." },
    { icon: "repeat", color: "#15803d", title: "Try another route", players: "As often as you like", text: "The water always flows the same way down, so a better tunnel pays off." },
  ],
  stepIcons: ["pencil", "art:Rock", "art:Sprout", "art:Moss", "art:Ooze", "art:Gate"],
  featureIcons: ["chart", "drop", "art:Golden-flower", "art:Lava", "device"],
  tipIcons: ["map", "art:Empty-cave", "art:Golden-flower", "art:Gate"],
  guideLabel: "Guide the water",
  world: {
    label: "In the dirt",
    title: "Goals and hazards",
    text: "Rock can't be dug. Everything else is up to you.",
    groups: [
      { name: "What you want", color: "#15803d", items: [{ art: "Sprout", name: "Sprout", note: "Fill to 100%" }, { art: "Golden-flower", name: "Golden flower", note: "Up to three" }, { art: "Gate", name: "Gate", note: "Tap to open" }] },
      { name: "In the way", color: "#6d7b78", items: [{ art: "Rock", name: "Rock", note: "Dig around it" }, { art: "Empty-cave", name: "Empty cave", note: "Swallows water" }] },
      { name: "Bad for water", color: "#c0262d", items: [{ art: "Moss", name: "Moss", note: "Soaks it up" }, { art: "Ooze", name: "Ooze", note: "Wilts the sprout" }, { art: "Lava", name: "Lava", note: "Turns it to stone" }] },
    ],
  },
};
