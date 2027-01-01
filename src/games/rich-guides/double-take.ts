import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

/** The scenes are those of public/double-take. */
export const doubleTake: RichGuide = {
  art: "/double-take/guide-art.svg",
  hero: ["#d8705a", "#5a3a6a"],
  screen: "#f7e5cc",
  players: { min: 1, max: 1 },
  types: [
    { name: "Brain", href: categoryPath("brain-games") },
    { name: "Relaxing", href: "/?category=relaxing#games" },
  ],
  modes: [
    { icon: "map", color: "#15803d", title: "Level by level", players: "40 levels", text: "From 3 differences up to 10, in pictures that get busier." },
    { icon: "star", color: "#b7791f", title: "Three stars", players: "No hints", text: "Find them all with two misses or fewer. There is no time limit." },
  ],
  stepIcons: ["eye", "tap", "palette", "search", "star"],
  featureIcons: ["art:Spring-Park", "chart", "palette", "search", "tap"],
  tipIcons: ["grid", "palette", "swap", "art:Main-Street"],
  guideLabel: "Find them all",
  world: {
    label: "Scenes",
    title: "All 14 scenes",
    text: "They come back with new differences, and more of them.",
    groups: [
      { name: "Outdoors", color: "#15803d", items: [{ art: "Spring-Park", name: "Spring Park" }, { art: "Sunny-Beach", name: "Sunny Beach" }, { art: "Happy-Farm", name: "Happy Farm" }, { art: "Picnic-from-Above", name: "Picnic from Above" }] },
      { name: "Home and town", color: "#c2410c", items: [{ art: "Cosy-Kitchen", name: "Cosy Kitchen" }, { art: "Sunny-Bedroom", name: "Sunny Bedroom" }, { art: "Main-Street", name: "Main Street" }, { art: "Toy-Shop", name: "Toy Shop" }] },
      { name: "Far away", color: "#1072ed", items: [{ art: "Candy-Land", name: "Candy Land" }, { art: "Moon-Base", name: "Moon Base" }, { art: "Under-the-Sea", name: "Under the Sea" }] },
      { name: "Late in the day", color: "#4338ca", items: [{ art: "Night-Desk", name: "Night Desk" }, { art: "Sunset-Station", name: "Sunset Station" }, { art: "Night-Market", name: "Night Market" }] },
    ],
  },
};
