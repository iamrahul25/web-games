import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** Worlds and tricks of public/fickle-floor. */
export const fickleFloor: RichGuide = {
  art: "/fickle-floor/guide-art.svg",
  hero: ["#a8472a", "#3b1f2a"],
  screen: "#f6dfc2",
  players: { min: 1, max: 1 },
  types: [
    { name: "Action", href: "/?category=action#games" },
    { name: "Brain", href: categoryPath("brain-games") },
  ],
  modes: [
    { icon: "art:Meadow", color: "#15803d", title: "Clear 60 rooms", players: "Six worlds of ten", text: "Each world adds new tricks and gets harder." },
    { icon: "undo", color: "#c2410c", title: "Die, learn, repeat", players: "Instant restarts", text: "Every trap is a lesson, and you are back in the room at once." },
    { icon: "trophy", color: "#b7791f", title: "Fewest deaths", players: "A record per room", text: "Go back and do it clean once you know the trick." },
  ],
  stepIcons: ["keys", "art:Runaway-door", "art:Falling-floor", "undo", "art:Flipped-gravity", "play"],
  featureIcons: ["art:Meadow", "art:Runaway-door", "art:Flipped-gravity", "device", "trophy"],
  tipIcons: ["eye", "arrow", "info", "bulb"],
  guideLabel: "Why it's fun to lose",
  world: {
    label: "Worlds",
    title: "Six worlds and six dirty tricks",
    text: "Ten rooms in each world. The tricks are only a taste.",
    groups: [
      { name: "Brighter worlds", color: "#15803d", items: [{ art: "Meadow", name: "Meadow" }, { art: "Dunes", name: "Dunes" }, { art: "Lilac-Caves", name: "Lilac Caves" }] },
      { name: "Darker worlds", color: "#c0262d", items: [{ art: "Frostbite", name: "Frostbite" }, { art: "Ember", name: "Ember" }, { art: "The-Void", name: "The Void" }] },
      { name: "Under your feet", color: "#c2410c", items: [{ art: "Falling-floor", name: "Falling floor", note: "Keep moving" }, { art: "Pop-up-spikes", name: "Pop-up spikes", note: "Out of nowhere" }, { art: "Runaway-door", name: "Runaway door", note: "Off it goes" }] },
      { name: "Rules that change", color: "#7c3aed", items: [{ art: "Crushing-ceiling", name: "Crushing ceiling", note: "Mind your head" }, { art: "Flipped-gravity", name: "Flipped gravity", note: "Up is down" }, { art: "Lights-out", name: "Lights out", note: "Look closely" }] },
    ],
  },
};
