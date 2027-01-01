import type { RichGuide } from "./types";

/** What a run meets, from public/ronin-rush. */
export const roninRush: RichGuide = {
  art: "/ronin-rush/guide-art.svg",
  hero: ["#b52a24", "#2a1518"],
  screen: "#e08a72",
  players: { min: 1, max: 1 },
  types: [
    { name: "Action", href: "/?category=action#games" },
    { name: "Endless", href: "/?category=endless#games" },
  ],
  modes: [
    { icon: "leaf", color: "#15803d", title: "Start easy", players: "Easiest", text: "The slowest run, and it starts you with a shield." },
    { icon: "flame", color: "#c0262d", title: "Run faster", players: "Five difficulties", text: "Each step up is faster and puts the obstacles closer together. Every one keeps its own best." },
    { icon: "art:Oni", color: "#7c3aed", title: "Oni Rush", players: "Boss mode", text: "One Oni fight after another, with bests of its own." },
  ],
  stepIcons: ["play", "arrow", "art:Gate", "bolt", "art:Oni", "art:Focus"],
  featureIcons: ["chart", "art:Spikes", "art:Sky-gem", "art:Oni", "flame", "art:Focus", "art:Coin", "person"],
  tipIcons: ["art:Coin", "bolt", "art:Chasm", "arrow", "art:Fireball", "art:Focus"],
  guideLabel: "How to run farther",
  world: {
    label: "Traps",
    title: "What is on the rooftops",
    text: "A mark above each obstacle shows the move it needs.",
    groups: [
      { name: "Jump over", color: "#c2410c", items: [{ art: "Spikes", name: "Spikes" }, { art: "Wheel", name: "Wheel" }, { art: "Chasm", name: "Chasm", note: "Jump twice" }] },
      { name: "Slide or smash", color: "#1072ed", items: [{ art: "Gate", name: "Gate", note: "Slide" }, { art: "High-blade", name: "High blade", note: "Slide or dash" }, { art: "Wall", name: "Wall", note: "Dash only" }] },
      { name: "Oni fights", color: "#c0262d", items: [{ art: "Oni", name: "Oni", note: "A mask in the sky" }, { art: "Fireball", name: "Fireball", note: "Dash into it" }, { art: "Blue-attack", name: "Blue attack", note: "Slide under" }] },
      { name: "Pick up", color: "#b7791f", items: [{ art: "Coin", name: "Coin", note: "12 make a shield" }, { art: "Sky-gem", name: "Sky gem", note: "Another jump" }, { art: "Focus", name: "Focus", note: "Slows time" }] },
    ],
  },
};
