import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 68;

export const game: GameEntry = {
  slug: "farwheel",
  title: "Farwheel",
  tagline: "A car, a full tank and worlds that never end.",
  description:
    "An open-world drive with no edge. Take a small rover anywhere you like: down winding highways, over dunes, through glowing forests and across the sea. Boost, hop and glide on fold-out wings, pick up shards and fuel, scan strange plants and animals, find lost freighters and old monoliths, and wake star gates that lead to new worlds under new skies.",
  tags: ["Racing", "Adventure", "3D", "Relaxing"],
  status: "live",
  accent: "from-teal-400 via-amber-300 to-orange-500",
  best: "best", // points, the most in any journey
};

export const page: GamePage = {
  heading: "Farwheel: an endless open-world drive",
  title: "Farwheel: Free Endless Open-World Driving Game in 3D",
  description: "Play Farwheel free in your browser: drive anywhere on worlds that never end. Boost, glide on fold-out wings, find landmarks, scan strange life and cross star gates. Works on phones, upright or sideways. No download, no sign-up.",
  short: "Drive anywhere on worlds that never end. Boost, glide, explore.",
  summary: "Drive a small rover anywhere on worlds that never end: boost, glide on fold-out wings, find landmarks and cross star gates.",
  genre: [
    "Racing",
    "Adventure",
    "Simulation"
  ],
  keywords: [
    "farwheel",
    "open world driving game",
    "endless driving game",
    "exploration game",
    "car exploration game",
    "3d driving game online",
    "browser driving game",
    "space driving game",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Drive with W, A, S and D or the arrow keys. On a phone, use the stick on the left.",
    "Hold Shift to boost. The blue ring is your charge: drifting with X refills it.",
    "Press Space to hop, then hold it in the air to open the wings and glide. S climbs and X dives.",
    "Press F to scan. Places near you show up on the map, and new plants and animals go in your journal.",
    "Stop at waystations to fill the tank, save a checkpoint and buy parts. Press B to make a camp anywhere.",
    "Find three relics at monoliths and sky runs, then drive through a star gate to reach another world."
  ],
  faq: [
    {
      q: "Is Farwheel free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Can I play it on a phone?",
      a: "Yes, upright or sideways. Turn the phone, or tap Play sideways on the title screen if its screen is locked upright. Phones start on Low graphics, which you can change in Settings."
    },
    {
      q: "It runs slowly. What can I do?",
      a: "Open Settings and pick a lower graphics level. Low is made for phones and older computers, and Ultra needs a strong graphics card. The game also lowers the level by itself when it runs slow, unless you turn that off."
    },
    {
      q: "Is my journey saved?",
      a: "Yes. Your place, parts, camps and finds are saved in your browser every few seconds. Your best points are also kept in your account when you sign in."
    },
    {
      q: "Is there a goal?",
      a: "Only if you want one. A small goal in the corner always suggests something to do next, and points move you up nine ranks. You can also ignore all of it and drive."
    },
    {
      q: "How do I reach another world?",
      a: "Carry three relics to a star gate. It wakes up, and driving through it takes you to a new world. You can return to worlds you know from the journal."
    }
  ],
  share: {
    alt: "Farwheel, an endless open-world driving game with a rover under a ringed planet",
    title: "Farwheel",
    subtitle: "A car, a full tank and worlds that never end.",
    badge: "Free open-world driving"
  }
};

export const seo: GameSeo = {
  kind: "open-world driving game",
  intro: [
    "Farwheel is a driving game without a finish line. The land is made as you drive, so it goes on for as long as you do: highways that wind past lakes and canyons, dirt tracks, dunes, mushroom forests, snowfields and seas. Point the rover at anything on the horizon and you can get there.",
    "There is always something to find on the way. Waystations fill the tank and sell parts, lost freighters still have cargo, monoliths hold relics, and sky runs are trails of hoops that you fly through on fold-out wings. Three relics wake a star gate, and behind each gate is another world with its own colours, plants, animals, gravity and planets in the sky.",
  ],
  features: [
    "Endless land with hills, canyons, dunes, forests, snow and sea, and roads that never stop",
    "Boost, drift, hop and glide: the car has rockets at the back and wings that fold out",
    "Seven kinds of place to find, from big jump ramps to star gates",
    "A scanner that finds places and names every plant and animal for your journal",
    "Parts, paints and boost colours to buy with the shards you collect",
    "Camps and checkpoints you can travel back to from the map, and a small round map while you drive",
    "Day, sunset and night, with weather that fits the land",
    "Four graphics levels, from Low for phones to Ultra",
    "Keyboard, gamepad and touch, upright or sideways on a phone, and a photo mode",
  ],
  tips: [
    "Scan often. The button is ready again after a few seconds, and it shows you where to go next.",
    "Drift through bends to refill the blue charge ring, then boost out of them.",
    "Fly from high ground. Hop off a ridge, open the wings and glide over whatever is below.",
    "When the tank runs low, scan: the nearest waystation shows up on the map.",
    "Make a camp before you explore somewhere rough. You can travel back to it in a second.",
    "Off the road the car is slower and slides more. Better tyres help a lot on sand and snow.",
  ],
  faq: [
    { q: "Is there really no end?", a: "Yes. The land is worked out from numbers as you drive, so there is no edge to reach. The same world is always the same, so a place you found is still there when you come back." },
    { q: "What happens when the fuel runs out?", a: "You don't lose anything. The car keeps crawling on sunlight, and you can look for orange fuel pods or travel back to a camp from the map." },
  ],
};

export const guide: GameGuide = {
  heading: "How to go further in Farwheel",
  paragraphs: [
    "Start with the waystations. Driving up to one fills the tank and saves a checkpoint, and its garage sells the six parts. Buy a charge cell first: boosting and flying both drink from the same blue ring, and drifting through a bend on the way refills it. Scan whenever the button is ready. It puts places within a kilometre and a half on your map, and the first scan of each plant and animal is worth 25 points.",
    "Relics are what take you to other worlds. Old monoliths give one each, and so does the first time you finish a sky run: hop off the ramp, hold the button to open the wings and follow the hoops, each of which tops up your charge. Carry three relics to a star gate and it wakes. Before you drive through, make a camp. You can travel back to camps and waystations from the map at any time, and every world you have seen stays in your journal.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "car cars driving drive driver open world openworld explore exploration explorer adventure planet planets space sci fi alien no mans sky infinite endless procedural road trip roadtrip highway rover buggy boost jump fly flying glide wings checkpoint camp map 3d sandbox free roam scenery relaxing slow roads";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 50_000_000; // one journey keeps adding up for as long as it is played
