import type { RichGuide } from "./types";

/** Names and classes are those of public/fuseline/game.js. */
export const fuseline: RichGuide = {
  art: "/fuseline/guide-art.svg",
  hero: ["#a8501f", "#1f2530"],
  screen: "#63503f",
  players: { min: 1, max: 1 },
  types: [
    { name: "Action", href: "/?category=action#games" },
    { name: "3D", href: "/?category=3d#games" },
  ],
  modes: [
    { icon: "bomb", color: "#c2410c", title: "Bomb Defusal", players: "5 against 5", text: "Plant the bomb or defuse it. Buy between rounds; first to 7 wins." },
    { icon: "players", color: "#1072ed", title: "Team Deathmatch", players: "Two teams", text: "No bomb, just the better team." },
    { icon: "swap", color: "#7c3aed", title: "Gun Game", players: "One gun after another", text: "Each stage hands you the next gun. Two kills for every death on the way to a win earn three stars." },
    { icon: "shield", color: "#15803d", title: "Survival", players: "Growing waves", text: "See how long you last. Wave 15 is worth three stars." },
    { icon: "target", color: "#b7791f", title: "Aim Range", players: "Practice", text: "Learn how each gun kicks, in peace." },
  ],
  stepIcons: ["keys", "bomb", "coin", "eye", "target", "bot"],
  featureIcons: ["bomb", "games", "art:VK-7", "wrench", "flame", "bot", "palette", "trophy", "device"],
  tipIcons: ["target", "eye", "search", "coin", "wind", "wrench"],
  guideLabel: "How to win rounds",
  world: {
    label: "Weapons",
    title: "The eleven guns and the knife",
    text: "Every gun kicks the same way each time, so you can learn it.",
    groups: [
      { name: "Pistols", color: "#5d6b78", items: [{ art: "Wren-9", name: "Wren 9" }, { art: "Kestrel-45", name: "Kestrel .45" }, { art: "Hammer-50", name: "Hammer .50" }] },
      { name: "Up close", color: "#c2410c", items: [{ art: "Swift-9", name: "Swift-9", note: "SMG" }, { art: "Hornet-PDW", name: "Hornet PDW", note: "SMG" }, { art: "Breaker-12", name: "Breaker 12", note: "Shotgun" }] },
      { name: "Rifles", color: "#1072ed", items: [{ art: "VK-7", name: "VK-7", note: "Hits hard" }, { art: "Aegis-M5", name: "Aegis M5", note: "Kicks less" }, { art: "Lancer-AR", name: "Lancer AR", note: "Against armor" }] },
      { name: "Far and silent", color: "#15803d", items: [{ art: "Pathfinder", name: "Pathfinder", note: "Sniper" }, { art: "Longbow", name: "Longbow", note: "Sniper" }, { art: "Talon", name: "Talon", note: "Knife" }] },
    ],
  },
};
