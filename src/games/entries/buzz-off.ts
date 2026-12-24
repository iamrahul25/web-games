import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 47;

export const game: GameEntry = {
  slug: "buzz-off",
  title: "Buzz Off",
  tagline: "Draw a shield. Survive the swarm.",
  description:
    "A draw-to-save physics puzzle: draw one line to shield a little hamster from angry bees, let go and hold out for 10 seconds while the swarm pushes and searches for gaps. 30 levels with water, lava, spikes, ice, rocks and rafts.",
  tags: ["Puzzle", "Physics", "Cute"],
  status: "live",
  accent: "from-yellow-200 via-amber-400 to-orange-500",
  levels: 30,
};

export const page: GamePage = {
  heading: "Buzz Off: draw to save the hamster from the bees",
  title: "Buzz Off: Draw to Save the Hamster from the Bees",
  description: "A draw-to-save physics puzzle. Draw one line to shield a little hamster from a swarm of angry bees, then let go: your line drops with real physics and the bees attack for 10 seconds, pushing on your shield and searching for any gap. Use less ink for three stars. 30 levels with water, lava, spikes, ice, falling rocks, no-draw zones and drifting rafts. Free in your browser.",
  short: "Draw one line to shield the hamster, then survive the swarm for 10 seconds. 30 physics levels.",
  summary: "Draw one line to shield the hamster, then survive the swarm for 10 seconds. 30 physics levels.",
  genre: [
    "Puzzle",
    "Physics",
    "Casual"
  ],
  keywords: [
    "draw to save",
    "save the hamster",
    "bee game",
    "draw a line game",
    "physics drawing puzzle",
    "protect from bees",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Press and drag on the picture to draw one line. Let go and the line becomes solid and drops with gravity.",
    "As soon as you let go, the bees leave the hive and attack the hamster for 10 seconds. Keep every bee off it until the clock runs out.",
    "Bees fly around walls and search your shield for gaps, and the swarm pushes on it, so lean it on the ground or a wall and close every opening.",
    "You can't draw through rocks, the hive, the hamster or red no-draw zones. Watch out for water, lava and spikes: don't let your shield shove the hamster in.",
    "Ink is limited. Keep at least half of it for 3 stars and a quarter for 2. Stuck? Tap Hint to see a shield that works."
  ],
  faq: [
    {
      q: "Is Buzz Off free?",
      a: "Yes. Buzz Off is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels does Buzz Off have?",
      a: "30 levels in four groups: Easy, Medium, Hard and Expert. Each one unlocks the next."
    },
    {
      q: "Can every level be beaten?",
      a: "Yes. Every level has a known shield that survives the swarm, checked by a computer player over many bee flights before release. The Hint button shows it."
    },
    {
      q: "Does Buzz Off save my progress?",
      a: "Yes. Your stars and unlocked levels are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Buzz Off: draw a line to save the hamster from the bees",
    title: "Buzz Off",
    subtitle: "Draw one line. Shield the hamster. Survive the swarm. 30 levels.",
    badge: "Free physics puzzle"
  }
};

export const seo: GameSeo = {
  kind: "draw-to-save physics puzzle",
  intro: [
    "Buzz Off is a draw-to-save puzzle. A little hamster sits in the open and a beehive hangs nearby. Draw one line to protect it, then let go: the line turns solid, drops with real physics and the bees pour out of the hive. Keep every bee off the hamster until the 10-second clock runs out.",
    "The bees are smart. They fly around rocks and walls, search your shield for any gap, and the whole swarm pushes against it. A shield leaning on nothing tips over, so the trick is to anchor it on the ground, a wall or a ledge and close every opening, with as little ink as possible.",
  ],
  features: [
    "30 hand-made levels from Easy to Expert",
    "Real rigid-body physics: your line falls, tips, slides and takes hits",
    "Bees that path-find around terrain and hunt for gaps",
    "Water, lava, spikes, ice, falling rocks, no-draw zones, rafts and elevators",
    "Three stars for saving ink, and a hint that shows a shield that works",
    "Light and dark looks, touch and mouse controls",
  ],
  tips: [
    "Rest both ends of your shield on solid ground. An arch over the hamster is stable; a loose stick gets pushed over.",
    "Use walls and ledges. A short line leaning against a wall can seal a whole corner.",
    "Leave no gap wider than a bee. The swarm will find it.",
    "Draw a little above where you want the shield and let it settle, but never so it lands on the hamster and pushes it into water, lava or spikes.",
    "For three stars keep at least half of your ink. Short lids and lean-tos beat big domes.",
  ],
  faq: [
    { q: "What kind of game is Buzz Off?", a: "It is a draw-to-save physics puzzle, in the family of draw-a-line rescue games, where you draw a shield to protect a hamster from a swarm of bees for 10 seconds." },
    { q: "Is Buzz Off good for kids?", a: "Yes. There is no text input and no account, the hamster only gets a few cartoon bumps, and the early levels are gentle." },
  ],
};

export const guide: GameGuide = {
  heading: "Drawing a shield that holds",
  paragraphs: [
    "Your line is a solid object the moment you let go, so draw it the way you would build a shelter. Ask where its weight will rest. Two supports and a low shape survive a pushing swarm far better than a tall, thin wall.",
    "Terrain does half the work if you let it. A ledge can be your roof, a wall can be one whole side, and a short line across a gap may be all that is needed. Using less ink is also how you earn the third star.",
  ],
};
