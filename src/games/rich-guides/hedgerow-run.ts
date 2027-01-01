import type { RichGuide } from "./types";

/** Names are those of public/hedgerow-run. */
export const hedgerowRun: RichGuide = {
  art: "/hedgerow-run/guide-art.svg",
  hero: ["#3f7d1e", "#1f3a24"],
  screen: "#7fa67a",
  players: { min: 1, max: 1 },
  types: [
    { name: "Endless", href: "/?category=endless#games" },
    { name: "Action", href: "/?category=action#games" },
  ],
  modes: [
    { icon: "repeat", color: "#15803d", title: "One endless run", players: "Gets faster", text: "Three stretches of lane, from a spring morning to a firefly dusk." },
    { icon: "target", color: "#1072ed", title: "Finish missions", players: "Sets of three", text: "Each finished set raises your score multiplier, up to ×30." },
    { icon: "coin", color: "#b7791f", title: "Visit the shop", players: "Runners and scarves", text: "Spend your coins on four runners, seven scarves and longer power-ups." },
  ],
  stepIcons: ["swap", "arrow", "art:Bunting", "art:Hay-cart", "art:Coin-magnet", "target"],
  featureIcons: ["device", "art:Hay-bale", "art:Spring-boots", "target", "art:Rufus", "art:Firefly-Hollow", "sound", "save"],
  tipIcons: ["eye", "art:Hay-cart", "art:Tractor", "art:Bunting", "arrow", "target"],
  guideLabel: "Run further",
  world: {
    label: "On the lane",
    title: "Runners, power-ups and obstacles",
    text: "Everything you meet between the hedgerows.",
    groups: [
      { name: "Stretches", color: "#15803d", items: [{ art: "Clover-Lane", name: "Clover Lane", note: "Morning" }, { art: "Golden-Fields", name: "Golden Fields", note: "Afternoon" }, { art: "Firefly-Hollow", name: "Firefly Hollow", note: "Dusk" }] },
      { name: "Runners", color: "#c2410c", items: [{ art: "Hazel", name: "Hazel", note: "Hare" }, { art: "Rufus", name: "Rufus", note: "Fox" }, { art: "Bramble", name: "Bramble", note: "Badger" }, { art: "Pip", name: "Pip", note: "Hedgehog" }] },
      { name: "Power-ups", color: "#7c3aed", items: [{ art: "Coin-magnet", name: "Coin magnet" }, { art: "Spring-boots", name: "Spring boots" }, { art: "Double-coins", name: "Double coins" }, { art: "Shield", name: "Shield" }] },
      { name: "Jump or roll", color: "#1072ed", items: [{ art: "Hay-bale", name: "Hay bale", note: "Jump" }, { art: "Goose", name: "Goose", note: "Jump" }, { art: "Bunting", name: "Bunting", note: "Roll" }] },
      { name: "Step aside", color: "#c0262d", items: [{ art: "Hay-cart", name: "Hay cart", note: "Or use the ramp" }, { art: "Tractor", name: "Tractor", note: "Comes at you" }] },
    ],
  },
};
