import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** Names and effects are those of public/farwheel/world.js (places) and game.js (PARTS). */
export const farwheel: RichGuide = {
  art: "/farwheel/guide-art.svg",
  hero: ["#b0421f", "#2a2f4f"],
  screen: "#566057",
  players: { min: 1, max: 1 },
  types: [
    { name: "Driving", href: categoryPath("racing-and-sports-games") },
    { name: "3D", href: "/?category=3d#games" },
  ],
  modes: [
    { icon: "wheel", color: "#c2410c", title: "Just drive", players: "No finish line", text: "Follow the highway or leave it. The land is made as you go, so there is no edge to reach." },
    { icon: "compass", color: "#0f766e", title: "Explore", players: "7 kinds of place", text: "Scan the land, fill your journal with plants and animals, and find freighters and monoliths." },
    { icon: "wind", color: "#1072ed", title: "Fly", players: "Fold-out wings", text: "Hop off a ridge, open the wings and follow the hoops of a sky run." },
    { icon: "globe", color: "#7c3aed", title: "Reach new worlds", players: "3 relics a gate", text: "Carry three relics to a star gate. Behind it is a world with its own colours, plants and gravity." },
  ],
  stepIcons: ["wheel", "rocket", "art:Wings", "art:Scanner", "art:Waystation", "art:Star-gate"],
  featureIcons: ["mountain", "rocket", "map", "art:Scanner", "art:Shard", "flag", "moon", "chart", "camera"],
  tipIcons: ["art:Scanner", "wheel", "art:Wings", "fuel", "flag", "art:Tyre"],
  guideLabel: "How to go further",
  world: {
    label: "Places",
    title: "Places to find and parts to buy",
    text: "Finding a place gives you points. The garage at every waystation sells six parts for the shards you collect.",
    groups: [
      { name: "On the map", color: "#d97706", items: [{ art: "Waystation", name: "Waystation", note: "Fuel and garage" }, { art: "Star-gate", name: "Star gate", note: "To a new world" }, { art: "Monolith", name: "Old monolith", note: "Holds a relic" }, { art: "Freighter", name: "Lost freighter", note: "Has cargo" }] },
      { name: "Off the road", color: "#22946f", items: [{ art: "Sky-run", name: "Sky run", note: "Fly the hoops" }, { art: "Kicker", name: "Big kicker", note: "A huge jump" }, { art: "Bones", name: "Titan bones", note: "A giant skeleton" }] },
      { name: "Parts for speed", color: "#e2502e", items: [{ art: "Engine", name: "Engine", note: "Top speed" }, { art: "Charge", name: "Charge cell", note: "Longer boosts" }, { art: "Wings", name: "Wings", note: "Longer flights" }] },
      { name: "Parts for distance", color: "#1f8f9e", items: [{ art: "Tank", name: "Fuel tank", note: "Fewer stops" }, { art: "Tyre", name: "Tyres", note: "Grip off road" }, { art: "Scanner", name: "Scanner", note: "Sees further" }] },
    ],
  },
};
