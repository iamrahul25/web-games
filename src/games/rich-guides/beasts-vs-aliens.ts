import type { RichGuide } from "./types";

/** Names and roles are those of public/beasts-vs-aliens. */
export const beastsVsAliens: RichGuide = {
  art: "/beasts-vs-aliens/guide-art.svg",
  hero: ["#3f8f2a", "#3a1f5c"],
  screen: "#7cc257",
  players: { min: 1, max: 1 },
  types: [
    { name: "Strategy", href: "/?category=strategy#games" },
    { name: "Action", href: "/?category=action#games" },
  ],
  modes: [
    { icon: "leaf", color: "#15803d", title: "Sunny farm", players: "Levels 1 to 4", text: "Eggs fall from the sky, and you learn one new animal at a time." },
    { icon: "moon", color: "#4f46e5", title: "Night farm", players: "Levels 5 to 7", text: "No eggs fall at night, and Cloakers hide in the dark." },
    { icon: "bolt", color: "#7c3aed", title: "Stormy moor", players: "Levels 8 to 10", text: "Lightning and fog, with the Mothership at the end." },
  ],
  stepIcons: ["layers", "tap", "art:Hen", "target", "wheel", "keys"],
  featureIcons: ["map", "art:Cow", "art:Blorp", "layers", "bolt", "wheel", "star"],
  tipIcons: ["art:Hen", "art:Tortoise", "art:Llama", "art:Cow", "art:Glowbug", "art:Snowy-Owl"],
  guideLabel: "Hold the lanes",
  world: {
    label: "Animals and aliens",
    title: "Thirteen animals, fourteen aliens",
    text: "Win a level to get a new animal. Choose up to eight before each one.",
    groups: [
      { name: "Energy and help", color: "#15803d", items: [{ art: "Hen", name: "Hen", note: "Lays eggs" }, { art: "Cow", name: "Cow", note: "Gives churns" }, { art: "Rooster", name: "Rooster", note: "Support" }, { art: "Glowbug", name: "Glowbug", note: "Shows Cloakers" }] },
      { name: "Shooters", color: "#1072ed", items: [{ art: "Porcupine", name: "Porcupine", note: "Quills" }, { art: "Snowy-Owl", name: "Snowy Owl", note: "Slows" }, { art: "Llama", name: "Llama", note: "Over shields" }, { art: "Beehive", name: "Beehive", note: "Swarm" }] },
      { name: "In the way", color: "#8a5a2a", items: [{ art: "Tortoise", name: "Tortoise", note: "Wall" }, { art: "Bear", name: "Bear", note: "Heavy wall" }, { art: "Goat", name: "Goat", note: "Knocks back" }, { art: "Skunk", name: "Skunk", note: "Area" }, { art: "Mole", name: "Mole", note: "Trap" }] },
      { name: "First aliens", color: "#7c3aed", items: [{ art: "Blorp", name: "Blorp", note: "Basic" }, { art: "Domehead", name: "Domehead", note: "Armored" }, { art: "Zipper", name: "Zipper", note: "Fast" }, { art: "Splitter", name: "Splitter", note: "Splits" }] },
      { name: "Tricky aliens", color: "#c2255c", items: [{ art: "Shieldbearer", name: "Shieldbearer", note: "Shield" }, { art: "Hopper", name: "Hopper", note: "Jumps" }, { art: "Blinker", name: "Blinker", note: "Teleports" }, { art: "Cloaker", name: "Cloaker", note: "Hidden" }, { art: "Saucer", name: "Saucer", note: "Flies" }] },
      { name: "Worst of all", color: "#c0262d", items: [{ art: "Gobbler", name: "Gobbler", note: "Tank" }, { art: "Grabbler", name: "Grabbler", note: "Snatches" }, { art: "Medic", name: "Medic", note: "Heals" }, { art: "Broodmother", name: "Broodmother", note: "Spawns" }, { art: "Mothership", name: "Mothership", note: "Boss" }] },
    ],
  },
};
