import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 57;

export const game: GameEntry = {
  slug: "crowd-surge",
  title: "Crowd Surge",
  tagline: "Multiply your crowd. Storm the fort.",
  description:
    "A 3D crowd runner over five island tracks. Steer through number gates to multiply your crowd, dodge saws, spike pads and hammers, crush rival crowds, storm the fort and climb ten multiplier steps for coins and skins.",
  tags: ["Arcade", "Runner", "3D"],
  status: "live",
  accent: "from-emerald-300 via-sky-400 to-orange-400",
  levels: 5,
};

export const page: GamePage = {
  heading: "Crowd Surge: a 3D crowd runner with number gates",
  title: "Crowd Surge: 3D Crowd Runner Game Online",
  description: "A 3D crowd runner across five island tracks. Steer your crowd through number gates that add, subtract, multiply or divide it, dodge spinning bars, saws, spike pads and giant hammers, recruit idle runners, crush rival crowds, storm the fort and climb ten multiplier steps for coins. Spend coins on crowd skins. Free in your browser.",
  short: "Multiply your crowd through number gates, dodge traps, crush rival crowds and climb the multiplier steps.",
  summary: "Multiply your crowd through number gates, dodge traps, crush rival crowds and climb the multiplier steps.",
  genre: [
    "Arcade",
    "Runner",
    "Action"
  ],
  keywords: [
    "crowd runner",
    "crowd runner game",
    "multiplier gate game",
    "count runner",
    "3D runner game",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Drag left and right (or use the arrow keys) to steer your crowd.",
    "Run through the gate that grows your crowd most: + and × are blue, − and ÷ are red.",
    "Dodge spinning bars, saws, spike pads and hammers; each one picks off runners it touches.",
    "Touch grey idle runners to recruit them. Run into a red crowd and the bigger crowd wins.",
    "Beat the crowd guarding the fort, then climb the steps: each step keeps a few runners and raises your multiplier."
  ],
  faq: [
    {
      q: "Is Crowd Surge free?",
      a: "Yes. Crowd Surge is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels are there?",
      a: "Five island tracks for now: Lagoon Run, Coral Coast, Candy Cove, Frost Bay and Ember Isle. More are on the way."
    },
    {
      q: "Does Crowd Surge save my progress?",
      a: "Yes. Unlocked levels, stars, coins and skins are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Crowd Surge: a 3D crowd runner with number gates",
    title: "Crowd Surge",
    subtitle: "Multiply your crowd through number gates, dodge traps, storm the fort and climb the multiplier steps.",
    badge: "Free 3D crowd runner"
  }
};

export const seo: GameSeo = {
  kind: "3D crowd runner",
  intro: [
    "Crowd Surge is a 3D runner where your score is the size of your crowd. You steer left and right through number gates that add, subtract, multiply or divide your runners, and pick up idle runners along the way.",
    "The arithmetic happens at speed. A multiply gate beats an add gate when your crowd is large, and the other way round when it is small. Dodge the saws, crush rival crowds, storm the fort and climb the multiplier steps at the end.",
  ],
  features: [
    "Five island tracks: Lagoon Run, Coral Coast, Candy Cove, Frost Bay and Ember Isle",
    "Number gates that add, subtract, multiply and divide",
    "Spinning bars, saws, spike pads and giant hammers",
    "Rival crowds, a fort to storm and ten multiplier steps",
    "Coins to spend on crowd skins",
  ],
  tips: [
    "Do the sum before the gate: ×2 is better than +10 only once you have more than ten runners.",
    "A thinner path past a hazard can save more runners than any gate gives back.",
    "Recruit idle runners early, so multiply gates have more to work with.",
    "Arrive at the fort with a surplus. Every runner left over helps you climb another step.",
  ],
  faq: [
    { q: "Is Crowd Surge a maths game?", a: "It is an arcade runner first, but picking gates is quick mental arithmetic with adding, subtracting, multiplying and dividing." },
    { q: "Can I play it with one hand?", a: "Yes. You only need to drag left and right." },
  ],
};

export const guide: GameGuide = {
  heading: "Winning strategy for Crowd Surge",
  paragraphs: [
    "Think of the track as a running total. Add gates are strongest at the start, while your crowd is small. Multiply gates are strongest once you have numbers. A subtract gate is sometimes better than a divide gate, so read both sides instead of just avoiding red.",
    "Then protect what you have. Saws and hammers take only the runners they touch, so a tight line through a gap keeps your total high for the fort. Whoever survives the final fight climbs the multiplier steps, and more runners means more coins for new skins.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "run running race";
