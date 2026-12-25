import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 29;

export const game: GameEntry = {
  slug: "stardrop",
  title: "Veggie Drop",
  tagline: "Drop, merge, grow a pumpkin.",
  description:
    "A cute drop-and-merge game: two of a kind become something bigger, from a tiny pea to a crowned pumpkin. 20 kawaii veggies, endless play: fill the jar to the brim and beat your high score.",
  tags: ["Casual", "Physics", "Relaxing"],
  status: "live",
  accent: "from-amber-400 via-orange-500 to-rose-500",
  best: "*.score",
  react: true,
  saveKey: "oolo.stardrop.scores.v1",
};

export const page: GamePage = {
  heading: "Veggie Drop: cute vegetable merge game",
  title: "Veggie Drop: Cute Vegetable Merge Game",
  description: "Drop cute veggies into a glass jar. When two of the same kind touch they merge into something bigger: a pea becomes a radish, then garlic, a tomato, a potato, broccoli, a cabbage and finally the crowned Pumpkin. A bright, juicy merge game with 20 kawaii vegetables, real physics, Hammer and Swap power-ups, endless play with a high score table and soft, bubbly sound. Play free in your browser.",
  short: "Drop, merge and grow 20 cute veggies from a tiny pea to a crowned pumpkin. Endless play, beat your high score, free in your browser.",
  summary: "A cute drop-and-merge physics game: combine matching vegetables to grow from a tiny pea to a crowned pumpkin.",
  genre: [
    "Puzzle",
    "Casual"
  ],
  keywords: [
    "veggie drop",
    "vegetable merge game",
    "veggie merge game",
    "merge game",
    "drop and merge game",
    "cute merge game",
    "physics puzzle",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Move your finger or mouse over the jar to aim, then release to drop the piece.",
    "When two veggies of the same kind touch, they merge into the next one in the chain: Pea, Radish, Garlic, Pattypan squash, Red onion, Mushroom, Tomato, Turnip, Bell pepper, Beetroot, Potato, Kohlrabi, Round brinjal, Lotus root, Broccoli, Purple cabbage, Cauliflower, Cabbage, Kabocha and the crowned Pumpkin.",
    "There are no levels. Keep dropping and merging to fill the jar to the brim. Every merge adds to your score.",
    "Veggies may touch or cross the dotted line, but if one rests wholly above it for a moment, the jar is full and the game ends.",
    "Stuck? Each run gives you 10 Hammers to smash any piece and 3 Swaps to trade the current piece with the next one.",
    "When the game ends you see your top scores, and you can share a picture of your score with the link to play."
  ],
  faq: [
    {
      q: "Is Veggie Drop free?",
      a: "Yes. Veggie Drop is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Does Veggie Drop have levels?",
      a: "No. It is endless: play until the jar is full and try to beat your high score."
    },
    {
      q: "What do the Hammer and Swap do?",
      a: "The Hammer smashes one veggie of your choice out of the jar, handy when a small one is stuck under big ones or the pile is close to the line. Swap trades the veggie you are holding with the next one. You get 10 Hammers and 3 Swaps per run."
    },
    {
      q: "Does Veggie Drop save my progress?",
      a: "Yes. Your top 5 scores are saved in your browser on this device."
    },
    {
      q: "Can I play Veggie Drop on my phone?",
      a: "Yes. It works on phones, tablets and computers with touch, mouse or keyboard (arrow keys to aim, Space to drop)."
    }
  ],
  share: {
    alt: "Veggie Drop: a cute vegetable merge game",
    title: "Veggie Drop",
    subtitle: "Drop, merge and grow 20 cute veggies from a pea to a pumpkin. Endless, beat your high score.",
    badge: "Free merge game"
  }
};

export const seo: GameSeo = {
  kind: "vegetable merge game",
  intro: [
    "Veggie Drop is a cute drop-and-merge game with real physics. Drop kawaii vegetables into a glass jar. When two of the same kind touch they merge into the next one up: a pea becomes a radish, then garlic, a pattypan squash and a red onion, on through tomato, potato and broccoli, all the way to a crowned pumpkin.",
    "The veggies are big next to the jar, so every drop counts. There are no levels: keep dropping and merging for as long as you can fill the jar, and the run ends when a veggie rests above the dotted line. Hammer and Swap power-ups help when the jar gets crowded, and your top scores are saved so you can chase a new high score and share it.",
  ],
  features: [
    "20 hand-drawn kawaii veggies, from Pea to Pumpkin",
    "Endless play with a saved top-5 high score table",
    "Share a picture of your score and the link to play",
    "Real physics with chunky, bouncy pieces and juicy splashes",
    "10 Hammers and 3 Swaps per run",
    "Soft, bubbly sounds and a light music-box tune",
  ],
  tips: [
    "Keep the biggest veggies in one corner and build smaller ones next to them, like a staircase.",
    "Check the next veggie before you drop. Swap it if it would land in the wrong place.",
    "Don't drop small veggies on top of big ones. They get stuck and block merges.",
    "Use a Hammer to clear a single blocking veggie instead of letting the pile reach the line.",
  ],
  faq: [
    { q: "What is the merge order in Veggie Drop?", a: "Pea, Radish, Garlic, Pattypan squash, Red onion, Mushroom, Tomato, Turnip, Bell pepper, Beetroot, Potato, Kohlrabi, Round brinjal, Lotus root, Broccoli, Purple cabbage, Cauliflower, Cabbage, Kabocha and finally the crowned Pumpkin." },
    { q: "When does a game of Veggie Drop end?", a: "When any veggie rests wholly above the dotted line for a couple of seconds. Veggies touching or crossing the line are fine." },
  ],
};

export const guide: GameGuide = {
  heading: "How to get a high score in Veggie Drop",
  paragraphs: [
    "Merge games are won by order. Keep your largest veggie against one side of the jar and line up the next sizes beside it, so each merge lands next to the piece it will merge with next and can set off a chain.",
    "Space is your real resource. A small veggie buried under big ones never merges, so think twice before dropping into a gap you cannot refill. Keep a Hammer in reserve for the moment the pile nears the dotted line.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "fruit vegetable";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 1_000_000;
