import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** The insects are those of public/still-bug. */
export const stillBug: RichGuide = {
  art: "/still-bug/guide-art.svg",
  hero: ["#5a8a3a", "#2a3a1a"],
  screen: "#7bac59",
  players: { min: 1, max: 1 },
  types: [
    { name: "Brain", href: categoryPath("brain-games") },
    { name: "Focus", href: "/?category=focus-games#games" },
  ],
  modes: [
    { icon: "map", color: "#15803d", title: "Level by level", players: "30 levels", text: "From 13 houseflies to 88 mixed insects. The still bug is a new one every time." },
    { icon: "star", color: "#b7791f", title: "Three stars", players: "Find it fast", text: "A hint limits you to two." },
  ],
  stepIcons: ["eye", "art:Ladybug", "hourglass", "art:Ant", "star"],
  featureIcons: ["map", "art:Mosquito", "eye", "search", "star"],
  tipIcons: ["hourglass", "grid", "art:Beetle", "shield"],
  guideLabel: "Spot it sooner",
  world: {
    label: "Insects",
    title: "Six kinds of insects",
    text: "They all move now and then. Only one on the board never does.",
    groups: [
      { name: "Small ones", color: "#15803d", items: [{ art: "Housefly", name: "Houseflies" }, { art: "Ladybug", name: "Ladybugs" }, { art: "Ant", name: "Ants" }] },
      { name: "More of them", color: "#b7791f", items: [{ art: "Beetle", name: "Beetles" }, { art: "Bee", name: "Bees" }, { art: "Mosquito", name: "Mosquitoes" }] },
    ],
  },
};
