import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

const coins = (n: number) => (n ? `${n.toLocaleString("en")} coins` : "Free");

/** Names and prices are those of public/hill-hopper/engine.js. */
export const hillHopper: RichGuide = {
  art: "/hill-hopper/guide-art.svg",
  hero: ["#3a62a8", "#1c2748"],
  screen: "#aab9e0",
  players: { min: 1, max: 1, faces: ["Biscuit"] },
  types: [
    { name: "Racing", href: categoryPath("racing-and-sports-games") },
    { name: "Endless", href: "/?category=endless#games" },
  ],
  modes: [
    { icon: "art:Clover-Valley", color: "#3f8f3a", title: "Clover Valley", players: coins(0), text: "Rolling farmland. A good place to learn." },
    { icon: "art:Copper-Canyon", color: "#c2410c", title: "Copper Canyon", players: coins(3000), text: "Tall dunes and long jumps. Sand is a little loose." },
    { icon: "art:Frostbite-Pass", color: "#2563b8", title: "Frostbite Pass", players: coins(8000), text: "Ice and powder. Go easy on the gas or the wheels just spin." },
    { icon: "art:Quiet-Crater", color: "#5b4fc0", title: "Quiet Crater", players: coins(15000), text: "A third of the gravity. Jumps go on and on." },
  ],
  stepIcons: ["tap", "art:Biscuit", "repeat", "art:Fuel", "art:Coin", "wrench"],
  featureIcons: ["mountain", "art:Grasshopper", "art:Engine", "art:Suspension", "art:Coin", "camera", "keys"],
  tipIcons: ["art:Jeep", "repeat", "undo", "snow", "art:Suspension"],
  guideLabel: "How to drive further",
  world: {
    label: "Garage",
    title: "What is in the garage",
    text: "Four vehicles that handle differently, and four upgrades with eight levels each. Everything is paid for with the coins you earn on the road.",
    groups: [
      { name: "Vehicles", color: "#d8342b", items: [{ art: "Jeep", name: "Biscuit's Jeep", note: coins(0) }, { art: "Grasshopper", name: "Grasshopper", note: coins(4000) }, { art: "Big-Tilly", name: "Big Tilly", note: coins(10000) }, { art: "Silver-Comet", name: "Silver Comet", note: coins(20000) }] },
      { name: "Upgrades", color: "#b7791f", items: [{ art: "Engine", name: "Engine", note: "More pull" }, { art: "Suspension", name: "Suspension", note: "Softer landings" }, { art: "Tyre", name: "Tyres", note: "More grip" }, { art: "Fuel", name: "Fuel tank", note: "Further on a can" }] },
    ],
  },
};
