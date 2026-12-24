import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 39;

export const game: GameEntry = {
  slug: "sprout-splash",
  title: "Sprout Splash",
  tagline: "Dig the dirt. Guide the water.",
  description:
    "A water physics puzzle: dig tunnels so the flowing water reaches a thirsty sprout, collecting flowers on the way, past moss, toxic ooze, gates and lava. 30 levels.",
  tags: ["Puzzle", "Physics", "Brain"],
  status: "live",
  accent: "from-sky-300 via-blue-500 to-orange-400",
  levels: 30,
};

export const page: GamePage = {
  heading: "Sprout Splash: dig a path for the water",
  title: "Sprout Splash: Dig the Water Puzzle",
  description: "Drag your finger to dig tunnels through the dirt and guide flowing water down to a thirsty sprout in its pot. Water only runs down and sideways, so plan your route around rocks, collect the golden flowers on the way and keep the pot filling. Later levels add water-eating moss, toxic ooze, gates to tap open and lava that turns water to stone. 30 levels of increasing difficulty, free in your browser.",
  short: "Dig tunnels and guide the water to a thirsty sprout. 30 levels with moss, ooze, gates and lava.",
  summary: "Dig tunnels and guide the water to a thirsty sprout. 30 levels with moss, ooze, gates and lava.",
  genre: [
    "Puzzle",
    "Physics"
  ],
  keywords: [
    "water puzzle",
    "dig the dirt game",
    "guide the water",
    "physics puzzle",
    "water flow game",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Drag over the dirt to dig. The water starts flowing as soon as your tunnel reaches it.",
    "Water only runs down and sideways, never uphill, and it can't pass through rock.",
    "Fill the sprout's pot to 100% to finish the level. Lead the water past the golden flowers to collect up to three.",
    "Empty caves and dead ends swallow water. Moss soaks it up and grows, so keep your tunnel away from it.",
    "Purple ooze turns water toxic and wilts the sprout. Lava turns water into stone, which can block your tunnel.",
    "Tap a gate to open it and tap again to close it."
  ],
  faq: [
    {
      q: "Is Sprout Splash free?",
      a: "Yes. Sprout Splash is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels does Sprout Splash have?",
      a: "There are 30 levels. New obstacles arrive as you go: rocks and caves first, then moss, toxic ooze, gates and lava, and finally all of them together."
    },
    {
      q: "Can every level be finished?",
      a: "Yes. Every level was checked by a program that dug a tunnel through it with the same water simulation, watered the sprout and reached all three flowers."
    },
    {
      q: "Does Sprout Splash save my progress?",
      a: "Yes. Your flowers and unlocked levels are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Sprout Splash: dig a path for the water",
    title: "Sprout Splash",
    subtitle: "Dig tunnels. Guide the water. Grow the sprout. 30 levels.",
    badge: "Free puzzle game"
  }
};

export const seo: GameSeo = {
  kind: "water physics puzzle",
  intro: [
    "Sprout Splash is a water-flow puzzle. A thirsty sprout waits in a pot at the bottom of the dirt and a pool of water sits above it. Drag your finger to dig a tunnel and the water starts flowing the moment your tunnel reaches it.",
    "Water only runs down and sideways, so the route has to slope the right way around solid rock. Collect golden flowers along the path for extra stars, and steer clear of hazards: moss that soaks up water, toxic ooze that wilts the sprout, and lava that turns water to stone.",
  ],
  features: [
    "30 levels that grow steadily harder",
    "Flowing water physics that follows the tunnels you dig",
    "Golden flowers to collect for up to three stars",
    "Moss, toxic ooze, tap-to-open gates and lava",
    "Plays with touch or mouse on any device",
  ],
  tips: [
    "Plan the full route before you touch the water. Once it flows, it doesn't wait.",
    "Avoid empty caves and dead ends. They fill with water before any reaches the pot.",
    "Dig a gentle downward slope past each flower instead of a straight drop.",
    "Keep tunnels away from moss and ooze, and close gates until the water is ready to go through.",
  ],
  faq: [
    { q: "How many levels does Sprout Splash have?", a: "There are 30 levels. New hazards such as moss, ooze, gates and lava are added as you go." },
    { q: "How do I get three stars in Sprout Splash?", a: "Fill the sprout's pot and lead the water past all three golden flowers on the way." },
  ],
};

export const guide: GameGuide = {
  heading: "Guiding water to the sprout",
  paragraphs: [
    "Water cannot climb, and that one rule is the whole puzzle. Picture your tunnel as a slide: every stretch must run down or level towards the pot, and rock you cannot dig forces you to plan around it.",
    "Flowers reward a longer route, hazards punish a careless one. Clear a level the simple way first, then redraw it to pass each flower. Gates let you hold water back until the rest of the path is ready.",
  ],
};
