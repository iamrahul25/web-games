import type { RichGuide } from "./types";

/** Names, colors and effects are those of public/lumo-leap/data.js. */
export const lumoLeap: RichGuide = {
  art: "/lumo-leap/guide-art.svg",
  hero: ["#1f8a6a", "#2b2160"],
  screen: "#88d6b1",
  players: { min: 1, max: 1 },
  types: [
    { name: "Endless", href: "/?category=endless#games" },
    { name: "Action", href: "/?category=action#games" },
    { name: "3D", href: "/?category=3d#games" },
  ],
  modes: [
    { icon: "leaf", color: "#15803d", title: "Easy", players: "Sleepy bugs", text: "Wide gaps and slow bugs. Start here." },
    { icon: "arrow", color: "#1072ed", title: "Medium or Hard", players: "Sparks ×1.5 and ×2", text: "A proper commute, then fast lanes with short warnings." },
    { icon: "flame", color: "#c0262d", title: "Elite", players: "Sparks ×3", text: "The Gloom is right behind you." },
    { icon: "chart", color: "#7c3aed", title: "Adaptive", players: "Reads your play", text: "Gets harder or gentler with you." },
  ],
  stepIcons: ["tap", "keys", "art:River", "art:Millipede-Express", "art:The-Gloom", "art:Spark"],
  featureIcons: ["repeat", "chart", "art:Lantern-Dusk", "art:Bubble-shield", "art:Giant-bug", "art:Pip", "target", "device"],
  tipIcons: ["eye", "arrow", "art:River", "art:Millipede-Express", "art:Bubble-shield", "bolt"],
  guideLabel: "Cross more rows",
  world: {
    label: "Worlds",
    title: "Worlds, dangers and Lumos",
    text: "Every 60 rows of a Journey you reach another world.",
    groups: [
      { name: "Worlds", color: "#15803d", items: [{ art: "Meadowrise", name: "Meadowrise" }, { art: "Lantern-Dusk", name: "Lantern Dusk" }, { art: "Frostglow", name: "Frostglow" }, { art: "Mushroom-Midnight", name: "Mushroom Midnight" }] },
      { name: "Mind these", color: "#c0262d", items: [{ art: "Giant-bug", name: "Giant bug", note: "Hop the gaps" }, { art: "River", name: "River", note: "Use the pads" }, { art: "Millipede-Express", name: "Millipede Express", note: "Wait for it" }, { art: "The-Gloom", name: "The Gloom", note: "Keep moving" }] },
      { name: "Pick up", color: "#b7791f", items: [{ art: "Spark", name: "Spark", note: "To spend" }, { art: "Bubble-shield", name: "Bubble shield", note: "One mistake" }, { art: "Spark-magnet", name: "Spark magnet", note: "Pulls sparks" }, { art: "Slow-time", name: "Slow time", note: "A breather" }] },
      { name: "Four of the twelve Lumos", color: "#7c3aed", items: [{ art: "Pip", name: "Pip", note: "Yours already" }, { art: "Ember", name: "Ember", note: "60 sparks" }, { art: "Drizzle", name: "Drizzle", note: "60 sparks" }, { art: "Spore", name: "Spore", note: "120 sparks" }] },
    ],
  },
};
