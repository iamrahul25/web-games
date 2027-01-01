import type { RichGuide } from "./types";

/** Names and labels are those of public/snake-fill/game.js. */
export const snakeFill: RichGuide = {
  art: "/snake-fill/guide-art.svg",
  hero: ["#1f8a4c", "#123322"],
  screen: "#1c472d",
  players: { min: 1, max: 1 },
  types: [
    { name: "Endless", href: "/?category=endless#games" },
    { name: "Nostalgia", href: "/?category=nostalgia-games#games" },
    { name: "Action", href: "/?category=action#games" },
  ],
  modes: [
    { icon: "art:Garden", color: "#15803d", title: "Garden", players: "Easy", text: "The edges wrap around, so there are no outer walls to crash into." },
    { icon: "art:Dunes", color: "#b7791f", title: "Dunes and Frost", players: "Normal and Hard", text: "Real walls, and in Frost new ones drop in as your level climbs." },
    { icon: "art:Inferno", color: "#c0262d", title: "Neon and Inferno", players: "Expert and Insane", text: "Bigger, faster boards that keep growing walls." },
  ],
  stepIcons: ["keys", "flame", "shield", "chart", "art:Golden-fruit", "art:Crown"],
  featureIcons: ["art:Garden", "flame", "art:Ghost", "art:Gold", "target"],
  tipIcons: ["grid", "repeat", "art:Garden", "hourglass"],
  guideLabel: "Fill the board",
  world: {
    label: "Worlds",
    title: "Five worlds, five finds and four medals",
    text: "Each world keeps its own best score and medals.",
    groups: [
      { name: "Worlds", color: "#15803d", items: [{ art: "Garden", name: "Garden", note: "Easy" }, { art: "Dunes", name: "Dunes", note: "Normal" }, { art: "Frost", name: "Frost", note: "Hard" }, { art: "Neon", name: "Neon", note: "Expert" }, { art: "Inferno", name: "Inferno", note: "Insane" }] },
      { name: "On the board", color: "#b7791f", items: [{ art: "Golden-fruit", name: "Golden fruit", note: "Points ×5" }, { art: "Coin", name: "Coin", note: "For skins" }, { art: "Slow", name: "Slow", note: "Calmer" }, { art: "Ghost", name: "Ghost", note: "Through walls" }, { art: "Double", name: "Double", note: "Points ×2" }] },
      { name: "Medals", color: "#7c3aed", items: [{ art: "Bronze", name: "Bronze", note: "25%" }, { art: "Silver", name: "Silver", note: "50%" }, { art: "Gold", name: "Gold", note: "75%" }, { art: "Crown", name: "Crown", note: "Every tile" }] },
    ],
  },
};
