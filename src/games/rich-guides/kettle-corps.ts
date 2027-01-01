import type { RichGuide } from "./types";

/** Names and kinds are those of the weapons in public/kettle-corps. */
export const kettleCorps: RichGuide = {
  art: "/kettle-corps/guide-art.svg",
  hero: ["#b8571f", "#1c2c38"],
  screen: "#3a5560",
  players: { min: 1, max: 1 },
  types: [
    { name: "Action", href: "/?category=action#games" },
  ],
  modes: [
    { icon: "bot", color: "#1072ed", title: "Quick match", players: "1 to 20 bots", text: "Everybody for themselves, for three to five minutes or until someone reaches 15 or 30." },
    { icon: "players", color: "#7c3aed", title: "Build your own mix", players: "Easy to Elite", text: "Choose how many bots of each level you want, or Adaptive ones that follow your form." },
    { icon: "target", color: "#15803d", title: "Practice yard", players: "Every weapon", text: "Endless ammo and nobody shooting back." },
  ],
  stepIcons: ["bot", "keys", "phone", "wind", "art:Egg-Timer", "art:Pressure-Cooker"],
  featureIcons: ["art:Arc-Whisk", "art:Tea-Bomb", "bot", "chart", "wind", "target", "device"],
  tipIcons: ["wind", "bomb", "repeat", "art:Jam-Jar", "drop"],
  guideLabel: "How to win",
  world: {
    label: "Weapons",
    title: "All 12 weapons and three things to throw",
    text: "You start with two light weapons. The heavy ones lie in the arena.",
    groups: [
      { name: "Light and quick", color: "#1072ed", items: [{ art: "Popper", name: "Popper", note: "Pistol" }, { art: "Stitcher", name: "Stitcher", note: "SMG" }, { art: "Ticker", name: "Ticker", note: "Rifle" }] },
      { name: "Light and special", color: "#0f766e", items: [{ art: "Pepper-Mill", name: "Pepper Mill", note: "Shotgun" }, { art: "Long-Needle", name: "Long Needle", note: "Sniper" }, { art: "Pizza-Cutter", name: "Pizza Cutter", note: "Ricochet" }] },
      { name: "Heavy and hot", color: "#c0262d", items: [{ art: "Egg-Beater", name: "Egg Beater", note: "Minigun" }, { art: "Creme-Torch", name: "Crème Torch", note: "Flamer" }, { art: "Pressure-Cooker", name: "Pressure Cooker", note: "Rocket" }] },
      { name: "Heavy and clever", color: "#7c3aed", items: [{ art: "Dumpling-Lobber", name: "Dumpling Lobber", note: "Grenades" }, { art: "Arc-Whisk", name: "Arc Whisk", note: "Lightning" }, { art: "Whistler", name: "Whistler", note: "Charge beam" }] },
      { name: "To throw", color: "#b7791f", items: [{ art: "Egg-Timer", name: "Egg Timer", note: "Bomb" }, { art: "Jam-Jar", name: "Jam Jar", note: "Sticky trap" }, { art: "Tea-Bomb", name: "Tea Bomb", note: "Scalding cloud" }] },
    ],
  },
};
