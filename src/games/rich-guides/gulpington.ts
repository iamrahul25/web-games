import type { RichGuide } from "./types";

/** Names and sizes are those of public/gulpington/models.js. */
export const gulpington: RichGuide = {
  art: "/gulpington/guide-art.svg",
  hero: ["#4b3a9c", "#1f4a2c"],
  screen: "#7b9a63",
  players: { min: 1, max: 1 },
  types: [
    { name: "Endless", href: "/?category=endless#games" },
    { name: "3D", href: "/?category=3d#games" },
    { name: "Action", href: "/?category=action#games" },
  ],
  modes: [
    { icon: "bot", color: "#7c3aed", title: "Town rush", players: "7 rival holes", text: "Endless, on Easy, Normal or Hard. Points earn the stars." },
    { icon: "clock", color: "#15803d", title: "Clean sweep", players: "Just you", text: "Empty the whole village against the clock. The faster, the more stars." },
    { icon: "map", color: "#1072ed", title: "Three villages", players: "49 blocks each", text: "Spring, harvest and deep snow, each with its own landmark." },
  ],
  stepIcons: ["mouse", "art:Traffic-cone", "target", "art:Magnet", "swap", "clock"],
  featureIcons: ["art:House", "repeat", "clock", "art:Windmill", "art:Magnet", "star", "palette", "joystick"],
  tipIcons: ["art:Flower-pot", "target", "art:Big-mouth", "eye", "art:Magnet", "map"],
  guideLabel: "How to grow",
  world: {
    label: "To swallow",
    title: "From flower pots to the town hall",
    text: "Fifteen of the more than fifty things in the villages, smallest first.",
    groups: [
      { name: "Small bites", color: "#15803d", items: [{ art: "Flower-pot", name: "Flower pot" }, { art: "Traffic-cone", name: "Traffic cone" }, { art: "Pigeon", name: "Pigeon" }, { art: "Postbox", name: "Postbox" }] },
      { name: "Getting bigger", color: "#c2410c", items: [{ art: "Park-bench", name: "Park bench" }, { art: "Phone-box", name: "Phone box" }, { art: "Little-car", name: "Little car" }, { art: "Taxi", name: "Taxi" }] },
      { name: "A proper meal", color: "#1072ed", items: [{ art: "Ice-cream-van", name: "Ice-cream van" }, { art: "Double-decker-bus", name: "Double-decker bus" }, { art: "House", name: "House" }, { art: "Cinema", name: "Cinema" }] },
      { name: "Landmarks", color: "#b7791f", items: [{ art: "Town-hall", name: "Town hall" }, { art: "Windmill", name: "Windmill" }, { art: "Rubber-duck", name: "Rubber duck", note: "By parachute" }] },
      { name: "Power-ups", color: "#2f6fc4", items: [{ art: "Magnet", name: "Magnet", note: "Pulls things in" }, { art: "Speed", name: "Speed", note: "Faster" }, { art: "Big-mouth", name: "Big mouth", note: "A size bigger" }] },
    ],
  },
};
