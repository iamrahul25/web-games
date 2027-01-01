import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** Tests and how long they take are those of public/mind-meter. */
export const mindMeter: RichGuide = {
  art: "/mind-meter/guide-art.svg",
  hero: ["#6a3fc4", "#1a1540"],
  screen: "#1f1946",
  players: { min: 1, max: 1 },
  types: [
    { name: "Brain", href: categoryPath("brain-games") },
    { name: "Focus", href: "/?category=focus-games#games" },
  ],
  modes: [
    { icon: "clock", color: "#c2410c", title: "Quick ones", players: "About 30 seconds", text: "Lightning Reflex, Target Rush and Color Clash." },
    { icon: "hourglass", color: "#1072ed", title: "Take your time", players: "One to four minutes", text: "The five memory tests go on until you miss." },
    { icon: "bolt", color: "#c2255c", title: "Tap Storm", players: "10 seconds to 10 minutes", text: "Four lengths, from a sprint to a marathon." },
  ],
  stepIcons: ["play", "art:Lightning-Reflex", "art:Chimp-Challenge", "art:Color-Clash", "art:Tap-Storm", "chart"],
  featureIcons: ["grid", "play", "art:Tap-Storm", "chart", "trophy"],
  tipIcons: ["art:Lightning-Reflex", "art:Digit-Span", "art:Color-Clash", "repeat"],
  guideLabel: "Get a fair result",
  world: {
    label: "Tests",
    title: "All nine tests",
    text: "Play them in any order. Together they make up your brain map.",
    groups: [
      { name: "Speed and focus", color: "#c2410c", items: [{ art: "Lightning-Reflex", name: "Lightning Reflex", note: "30 seconds" }, { art: "Target-Rush", name: "Target Rush", note: "30 seconds" }, { art: "Color-Clash", name: "Color Clash", note: "30 seconds" }, { art: "Tap-Storm", name: "Tap Storm", note: "10 s to 10 min" }] },
      { name: "Memory", color: "#4338ca", items: [{ art: "Echo-Pads", name: "Echo Pads", note: "1 to 3 min" }, { art: "Digit-Span", name: "Digit Span", note: "1 to 2 min" }, { art: "Flash-Grid", name: "Flash Grid", note: "1 to 3 min" }, { art: "Word-Vault", name: "Word Vault", note: "2 to 4 min" }, { art: "Chimp-Challenge", name: "Chimp Challenge", note: "1 to 3 min" }] },
    ],
  },
};
