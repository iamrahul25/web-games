import type { RichGuide } from "./types";

/** The veggies are the game's own drawings (src/games/stardrop/sprites.ts). */
export const stardrop: RichGuide = {
  art: "/stardrop/guide-art.svg",
  hero: ["#c25a1f", "#7a2433"],
  screen: "#f7d8af",
  players: { min: 1, max: 1 },
  types: [
    { name: "Endless", href: "/?category=endless#games" },
    { name: "Relaxing", href: "/?category=relaxing#games" },
  ],
  modes: [
    { icon: "repeat", color: "#c2410c", title: "Fill the jar", players: "Endless", text: "No levels and no clock. Merge until a veggie rests above the line." },
    { icon: "trophy", color: "#b7791f", title: "Beat your top five", players: "High scores", text: "Your five best runs are saved, and you can share a picture of your score." },
    { icon: "art:Pumpkin", color: "#15803d", title: "Grow a pumpkin", players: "20 veggies", text: "Nineteen merges up from the pea sits the one with the crown." },
  ],
  stepIcons: ["mouse", "art:Radish", "repeat", "info", "bomb", "trophy"],
  featureIcons: ["art:Tomato", "trophy", "camera", "ball", "bomb", "heart"],
  tipIcons: ["layers", "swap", "art:Pea", "bomb"],
  guideLabel: "Get a high score",
  world: {
    label: "Veggies",
    title: "All 20 veggies, in merging order",
    text: "Two of a kind make the next one.",
    groups: [
      { name: "1 to 4", color: "#5c8f26", items: [{ art: "Pea", name: "Pea" }, { art: "Radish", name: "Radish" }, { art: "Garlic", name: "Garlic" }, { art: "Pattypan-squash", name: "Pattypan squash" }] },
      { name: "5 to 8", color: "#c2255c", items: [{ art: "Red-onion", name: "Red onion" }, { art: "Mushroom", name: "Mushroom" }, { art: "Tomato", name: "Tomato" }, { art: "Turnip", name: "Turnip" }] },
      { name: "9 to 12", color: "#b7791f", items: [{ art: "Bell-pepper", name: "Bell pepper" }, { art: "Beetroot", name: "Beetroot" }, { art: "Potato", name: "Potato" }, { art: "Kohlrabi", name: "Kohlrabi" }] },
      { name: "13 to 16", color: "#7c3aed", items: [{ art: "Round-brinjal", name: "Round brinjal" }, { art: "Lotus-root", name: "Lotus root" }, { art: "Broccoli", name: "Broccoli" }, { art: "Purple-cabbage", name: "Purple cabbage" }] },
      { name: "17 to 20", color: "#c2410c", items: [{ art: "Cauliflower", name: "Cauliflower" }, { art: "Cabbage", name: "Cabbage" }, { art: "Kabocha", name: "Kabocha" }, { art: "Pumpkin", name: "Pumpkin" }] },
    ],
  },
};
