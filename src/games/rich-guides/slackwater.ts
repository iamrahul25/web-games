import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** Worlds, creatures and things are those of public/slackwater/game.js. */
export const slackwater: RichGuide = {
  art: "/slackwater/guide-art.svg",
  hero: ["#2c5f8a", "#101a38"],
  screen: "#293b6b",
  players: { min: 1, max: 1 },
  types: [
    { name: "Puzzle", href: categoryPath("puzzle-games") },
    { name: "3D", href: "/?category=3d#games" },
    { name: "Strategy", href: "/?category=strategy#games" },
    { name: "Relaxing", href: "/?category=relaxing#games" },
  ],
  modes: [
    { icon: "map", color: "#1072ed", title: "The way through", players: "120 boards", text: "Six worlds, one after the other. Any way out of a board opens the next one." },
    { icon: "star", color: "#b7791f", title: "The shortest way", players: "Three stars", text: "The shortest answer is known for every board. Find it for the third star." },
    { icon: "search", color: "#15803d", title: "Bottles", players: "60 hidden", text: "Ten in every world. Each holds a line of the story, and they unlock five coats." },
  ],
  stepIcons: ["arrow", "eye", "art:Heron", "art:Lever", "undo", "star"],
  featureIcons: ["map", "art:Valve", "art:Crab", "bulb", "search", "target", "wrench"],
  tipIcons: ["hourglass", "art:Plate", "art:Tidehound", "swap", "art:Millstone", "search"],
  guideLabel: "Read a board",
  world: {
    label: "The city",
    title: "Six worlds and what lives there",
    text: "Everything here moves only when you do.",
    groups: [
      { name: "First worlds", color: "#0f8a9c", items: [{ art: "The-Landing", name: "The Landing" }, { art: "Kelpwood", name: "Kelpwood" }, { art: "The-Cisterns", name: "The Cisterns" }] },
      { name: "Later worlds", color: "#7c3aed", items: [{ art: "The-Brineworks", name: "The Brineworks" }, { art: "The-Belfry", name: "The Belfry" }, { art: "The-Long-Chain", name: "The Long Chain" }] },
      { name: "Look out for", color: "#c2410c", items: [{ art: "Heron", name: "Heron", note: "Strikes ahead" }, { art: "Crab", name: "Crab", note: "Walks its line" }, { art: "Tidehound", name: "Tidehound", note: "Follows you" }, { art: "Millstone", name: "Millstone", note: "Never stops" }] },
      { name: "Put to use", color: "#b7791f", items: [{ art: "Lever", name: "Lever", note: "Moves things" }, { art: "Plate", name: "Plate", note: "Needs weight" }, { art: "Valve", name: "Valve", note: "Moves the water" }, { art: "Harpoon", name: "Harpoon", note: "One throw" }] },
    ],
  },
};
