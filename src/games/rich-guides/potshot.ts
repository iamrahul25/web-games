import type { RichGuide } from "./types";

/** Weapon families, their sizes and the landscapes are those of public/potshot/js/weapons.js and data.js. */
export const potshot: RichGuide = {
  art: "/potshot/guide-art.svg",
  hero: ["#a85a2a", "#1f4a5c"],
  screen: "#9ec9c0",
  players: { min: 1, max: 2 },
  types: [
    { name: "Strategy", href: "/?category=strategy#games" },
    { name: "Action", href: "/?category=action#games" },
  ],
  modes: [
    { icon: "map", color: "#c2410c", title: "The tour", players: "10 rivals", text: "Beat them one by one. Each hands over a paint the first time, and there are three stars to earn against each." },
    { icon: "bot", color: "#1072ed", title: "Quick match", players: "4 bot levels", text: "Easy, Medium, Hard or Ace, with your own settings for wind, volleys and edges." },
    { icon: "friends", color: "#15803d", title: "Two players", players: "One screen", text: "Pick your crates in turn, then take turns to shoot." },
    { icon: "target", color: "#7c3aed", title: "Practice range", players: "No rival", text: "Every weapon is free to try, with a target you can move." },
  ],
  stepIcons: ["art:Tricks", "target", "art:Shells", "star", "arrow", "keys"],
  featureIcons: ["art:Splitters", "art:Dirt", "trophy", "bot", "friends", "art:Rust-Moon", "wrench", "target"],
  tipIcons: ["eye", "art:Diggers", "art:Bouncers", "art:Sparks", "search", "art:Sky"],
  guideLabel: "Find the range",
  world: {
    label: "Weapons",
    title: "Ten weapon families and eight landscapes",
    text: "66 weapons in all. Each family has its own way of reaching the other tank.",
    groups: [
      { name: "Straight at them", color: "#c2410c", items: [{ art: "Shells", name: "Shells", note: "9 weapons" }, { art: "Splitters", name: "Splitters", note: "11 weapons" }, { art: "Fire", name: "Fire", note: "4 weapons" }] },
      { name: "From the side", color: "#1072ed", items: [{ art: "Bouncers", name: "Bouncers", note: "7 weapons" }, { art: "Sky", name: "Sky", note: "4 weapons" }, { art: "Seekers", name: "Seekers", note: "5 weapons" }] },
      { name: "Out of the ordinary", color: "#7c3aed", items: [{ art: "Diggers", name: "Diggers", note: "8 weapons" }, { art: "Dirt", name: "Dirt", note: "5 weapons" }, { art: "Sparks", name: "Sparks", note: "6 weapons" }, { art: "Tricks", name: "Tricks", note: "7 weapons" }] },
      { name: "Landscapes by day", color: "#15803d", items: [{ art: "Allotment", name: "Allotment" }, { art: "Sandpit", name: "Sandpit" }, { art: "Snow-Day", name: "Snow Day" }, { art: "Layer-Cake", name: "Layer Cake" }] },
      { name: "Landscapes after dark", color: "#4338ca", items: [{ art: "Lampglow", name: "Lampglow" }, { art: "Rust-Moon", name: "Rust Moon" }, { art: "Cinder-Cone", name: "Cinder Cone" }, { art: "Moonlit-Fen", name: "Moonlit Fen" }] },
    ],
  },
};
