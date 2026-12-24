import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 5;

export const game: GameEntry = {
  slug: "hedgerow-run",
  title: "Hedgerow Run",
  tagline: "Three lanes. One hare. Mind the geese.",
  description:
    "An endless runner down a country lane. Switch lanes, jump hay bales and wandering geese, roll under the bunting, run up ramps onto the hay carts and dodge tractors coming the other way. The lane goes from morning meadows to golden fields to a firefly-lit dusk. Grab magnets, spring boots and double coins, finish missions to raise your score multiplier, and spend your coins on new runners, scarves and longer power-ups.",
  tags: ["Arcade", "Action", "Skill", "Casual"],
  status: "live",
  accent: "from-sky-300 via-lime-400 to-amber-500",
  best: "best",
};

export const page: GamePage = {
  heading: "Hedgerow Run: the endless lane runner",
  title: "Hedgerow Run: Free Endless Runner Game",
  description: "Play Hedgerow Run free in your browser: an endless three-lane runner down a country lane. Jump bales, roll under bunting, ride the hay carts, finish missions and unlock new runners. Works on phones. No download, no sign-up.",
  short: "Switch lanes, jump, roll and ride the hay carts down an endless country lane.",
  summary: "An endless three-lane runner: switch lanes, jump, roll and ride the hay carts down a country lane.",
  genre: [
    "Arcade",
    "Action",
    "Runner"
  ],
  keywords: [
    "hedgerow run",
    "endless runner game",
    "lane runner game",
    "3 lane runner",
    "games like subway surfers",
    "games like temple run",
    "running game online",
    "swipe runner game",
    "free browser runner game",
    "Oolo Games"
  ],
  howTo: [
    "Swipe left or right, or press the arrow keys or A and D, to switch lanes.",
    "Swipe up, or press the up arrow, W or Space, to jump over hay bales, hurdles and geese.",
    "Swipe down, or press the down arrow or S, to roll under the bunting. In the air it drops you straight down.",
    "Run up a ramp onto the hay carts and along the tops. Carts and tractors can't be jumped from the lane.",
    "Pick up coins and power-ups: a coin magnet, spring boots, double coins and a shield that saves you once.",
    "Finish all three missions to raise your score multiplier, and spend coins in the shop."
  ],
  faq: [
    {
      q: "Is Hedgerow Run free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Can I play it on a phone?",
      a: "Yes. Swipe to switch lanes, jump and roll. It works upright or sideways."
    },
    {
      q: "Does it have levels?",
      a: "No. Every run is endless and gets faster as you go, through three stretches of the lane: Clover Lane, Golden Fields and Firefly Hollow."
    },
    {
      q: "What does the score multiplier do?",
      a: "Your distance counts that many times towards your score. It starts at x1 and goes up by one each time you finish a set of three missions, up to x30."
    },
    {
      q: "Is my progress saved?",
      a: "Yes. Coins, runners, scarves, upgrades, missions and best scores are kept in your browser, and in your account when you sign in."
    }
  ],
  share: {
    alt: "Hedgerow Run, an endless lane runner with a hare in a red scarf",
    title: "Hedgerow Run",
    subtitle: "Three lanes. One hare. Mind the geese.",
    badge: "Endless runner"
  }
};

export const seo: GameSeo = {
  kind: "endless lane runner",
  intro: [
    "Hedgerow Run sends a hare down a country lane between two hedgerows, and the lane never ends. There are three lanes. Swipe or press the arrow keys to move between them, jump the low things, roll under the high ones and step aside from the things you can't get over. The longer you run, the faster the lane comes at you.",
    "The lane changes as the day goes on. Clover Lane is a green spring morning, Golden Fields is an amber afternoon among autumn trees, and Firefly Hollow is a dusk of lanterns, stars and fireflies. Hay carts wait along the way with ramps up to their tops, geese wander from lane to lane, and runaway bales and tractors come the other way.",
  ],
  features: [
    "Three lanes, with swipe controls on phones and arrow keys or WASD on a keyboard",
    "Hay bales, hurdles, bunting, hay carts with ramps, wandering geese, runaway bales and tractors",
    "Four power-ups: coin magnet, spring boots, double coins and a shield",
    "Missions in sets of three that raise your score multiplier up to x30",
    "A shop with four runners, seven scarves and power-up upgrades",
    "Three stretches of lane, from morning to golden afternoon to a firefly dusk",
    "Music and sound effects, each with its own switch",
    "Progress saved to your account when you sign in",
  ],
  tips: [
    "Watch the lane two obstacles ahead, not the one in front of you.",
    "Ramps are the safe way past a row of carts: run along the tops and collect the coins up there.",
    "A red sign means something is coming the other way. Move early.",
    "Jumping into the bunting hurts. Roll under it instead.",
    "Down in mid-air drops you to the ground at once, which is handy before a bar.",
    "Finish your missions: the multiplier counts on every metre you run.",
  ],
  faq: [
    { q: "What happens if I brush the side of a cart?", a: "The first bump knocks you back to your lane. A second bump within a few seconds ends the run." },
    { q: "How do I get onto the carts without a ramp?", a: "With spring boots. They let you jump high enough to land on a cart from the lane." },
  ],
};

export const guide: GameGuide = {
  heading: "How to run further in Hedgerow Run",
  paragraphs: [
    "Most runs end on the second obstacle of a pair, not the first. After you dodge something, look straight ahead to the next row before you relax. Each row always leaves you a way through: a free lane, a bale you can jump or bunting you can roll under. Carts and tractors are the only things you have to go around, so when you see one, move early and pick the lane you want to be in after it, not just the one next to you.",
    "Use the carts. A ramp in front of a cart takes you onto its top, where the coins are and where nothing low can trip you. From the top you can drop into any lane. Save the jump for the far end of the last cart so you land running. With spring boots you can jump onto a cart from the lane, which turns a wall of carts into a road. And finish your missions: every set of three adds one to your multiplier, and later in a run that is worth far more than coins.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "endless runner run running lane lanes three 3 subway surfers temple run swipe jump roll slide dodge hare rabbit fox badger hedgehog farm country hay cart tractor goose geese coins magnet missions multiplier high score";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 1_000_000;
