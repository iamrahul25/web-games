import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** The foods are the game's own drawings (public/sizzle-sort/art.js). */
export const sizzleSort: RichGuide = {
  art: "/sizzle-sort/guide-art.svg",
  hero: ["#b8401f", "#4a1f2c"],
  screen: "#653519",
  players: { min: 1, max: 1 },
  types: [
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "Relaxing", href: "/?category=relaxing#games" },
  ],
  modes: [
    { icon: "flame", color: "#c2410c", title: "Work the grill", players: "60 levels", text: "From four grills and two foods up to fifteen grills and sixteen foods." },
    { icon: "bolt", color: "#b7791f", title: "Keep the combo", players: "Serve quickly", text: "Matches in a row pay more, so line up the next one early." },
    { icon: "wrench", color: "#1072ed", title: "Call for help", players: "Three helpers", text: "Tongs, a side grill, and iced tea that freezes the clock." },
  ],
  stepIcons: ["mouse", "target", "layers", "art:Covered-grill", "bolt"],
  featureIcons: ["flame", "art:Frozen-skewer", "wrench", "bolt", "tap"],
  tipIcons: ["eye", "grid", "art:Charcoal", "snow"],
  guideLabel: "Keep up with the grill",
  world: {
    label: "Foods",
    title: "The 16 foods and four surprises",
    text: "Three of a kind on one grill are served.",
    groups: [
      { name: "Veggies", color: "#3f8f2a", items: [{ art: "Corn", name: "Corn" }, { art: "Mushroom", name: "Mushroom" }, { art: "Tomatoes", name: "Tomatoes" }, { art: "Eggplant", name: "Eggplant" }] },
      { name: "Meat and fish", color: "#c0262d", items: [{ art: "Sausage", name: "Sausage" }, { art: "Drumstick", name: "Drumstick" }, { art: "Fish", name: "Fish" }, { art: "Shrimp", name: "Shrimp" }] },
      { name: "Street food", color: "#c2410c", items: [{ art: "Takoyaki", name: "Takoyaki" }, { art: "Veggie-kebab", name: "Veggie kebab" }, { art: "Tofu", name: "Tofu" }, { art: "Squid", name: "Squid" }] },
      { name: "The rest", color: "#b7791f", items: [{ art: "Pineapple", name: "Pineapple" }, { art: "Marshmallow", name: "Marshmallow" }, { art: "Chillies", name: "Chillies" }, { art: "Eggs", name: "Eggs" }] },
      { name: "Surprises", color: "#5d6b78", items: [{ art: "Covered-grill", name: "Covered grill", note: "Serve its tag" }, { art: "Frozen-skewer", name: "Frozen skewer", note: "Can't move" }, { art: "Charcoal", name: "Charcoal", note: "Blocks a spot" }, { art: "Foil-surprise", name: "Foil surprise", note: "What's inside?" }] },
    ],
  },
};
