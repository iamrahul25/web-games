import type { RichGuide } from "./types";

/** Names and effects are those of public/low-fuel/js/maps.js and data.js. */
export const lowFuel: RichGuide = {
  art: "/low-fuel/guide-art.svg",
  hero: ["#b8501f", "#12343a"],
  screen: "#9fcbb8",
  players: { min: 1, max: 1 },
  types: [
    { name: "Action", href: "/?category=action#games" },
  ],
  modes: [
    { icon: "target", color: "#c0262d", title: "Free for all", players: "Up to 11 bots", text: "Everyone for themselves. First to the kill target wins." },
    { icon: "players", color: "#1072ed", title: "Team fight", players: "Two sides", text: "One shared score, and bots fill both teams." },
    { icon: "flag", color: "#15803d", title: "Flag run", players: "Two sides", text: "Steal their flag and bring it home while yours is safe." },
    { icon: "shield", color: "#7c3aed", title: "Last tank", players: "You alone", text: "Growing waves, three lives and a boss every fifth wave." },
  ],
  stepIcons: ["map", "keys", "phone", "art:Endless-Tank", "art:Popper", "art:Shell"],
  featureIcons: ["map", "flag", "target", "art:Blackout", "bot", "person", "trophy", "device"],
  tipIcons: ["art:Endless-Tank", "arrow", "rocket", "swap", "bomb", "undo"],
  guideLabel: "How to win",
  world: {
    label: "Arenas",
    title: "Six arenas, six grenades and four power-ups",
    text: "Every arena has three stars to win: one against Easy bots, two against Medium and three against Hard.",
    groups: [
      { name: "Arenas on land", color: "#4f7a4a", items: [{ art: "Mosswork", name: "Mosswork", note: "Ruins, a tunnel" }, { art: "Rustline", name: "Rustline", note: "Canyon, a wreck" }, { art: "Coldharbor", name: "Coldharbor", note: "Slippery ice" }] },
      { name: "Stranger arenas", color: "#7c3aed", items: [{ art: "Glowmere", name: "Glowmere", note: "Half under water" }, { art: "Cloudrig", name: "Cloudrig", note: "Low gravity" }, { art: "Kiln", name: "Kiln", note: "Lava below" }] },
      { name: "Grenades that bang", color: "#c0262d", items: [{ art: "Popper", name: "Popper", note: "Two seconds" }, { art: "Clinger", name: "Clinger", note: "Sticks" }, { art: "Campfire", name: "Campfire", note: "Leaves flames" }] },
      { name: "Sly grenades", color: "#6c7a1f", items: [{ art: "Old-Socks", name: "Old Socks", note: "Nasty cloud" }, { art: "Doormat", name: "Doormat", note: "Waits" }, { art: "Blackout", name: "Blackout", note: "Empties jetpacks" }] },
      { name: "Power-ups", color: "#b7791f", items: [{ art: "Shell", name: "Shell", note: "Soaks up damage" }, { art: "Hot-Rounds", name: "Hot Rounds", note: "Hit harder" }, { art: "Endless-Tank", name: "Endless Tank", note: "Free fuel" }, { art: "Smoke-Glass", name: "Smoke Glass", note: "Hard to see" }] },
    ],
  },
};
