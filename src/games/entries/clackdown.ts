import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 84;

export const game: GameEntry = {
  slug: "clackdown",
  title: "Clackdown",
  tagline: "Type it. Break it.",
  description: "A typing game where every key you press flies off the keyboard and smashes a letter of a giant 3D word. 30 levels, a press that crushes slow typists, a daily set of words and a shop full of keyboards, worlds and ways to break things.",
  tags: [
    "Words",
    "Skill",
    "3D"
  ],
  status: "live",
  accent: "from-yellow-400 via-orange-500 to-red-600",
  levels: 30,
  best: "best.rush"
};

export const page: GamePage = {
  heading: "Clackdown: the typing game that breaks words",
  title: "Clackdown: Free 3D Typing Game Online",
  description: "Play Clackdown free in your browser. A 3D typing game where every key you press smashes the word in front of you. 30 levels, a 60 second rush, daily words and typing practice for your weak keys. PC, phone and tablet.",
  short: "Type giant 3D words and smash them to pieces, one key at a time.",
  summary: "A 3D typing game in which each key pressed fires its letter at a giant word and breaks it, with 30 levels and five other modes.",
  genre: [
    "Educational",
    "Arcade",
    "Word"
  ],
  keywords: [
    "clackdown",
    "typing game",
    "3d typing game",
    "typing practice",
    "fast typing game",
    "keyboard game",
    "words per minute",
    "wpm game",
    "learn to type game",
    "Oolo Games"
  ],
  howTo: [
    "Type the word you see. Every right key fires its letter and breaks it off the word.",
    "The letter to type next is lit, and its key glows on the 3D keyboard.",
    "On a phone or tablet, tap the keys of the 3D keyboard.",
    "Keep your combo going for more points and coins. A slip cuts it in half.",
    "In a press level a heavy press comes down on you. Every letter pushes it back up, and breaking the last word breaks the press.",
    "Spend your coins on new keyboards, worlds, sounds and ways to break a word."
  ],
  faq: [
    {
      q: "Is Clackdown free?",
      a: "Yes. It runs in your browser on oolo.live, with no download and no sign-up. Coins are earned by typing and can't be bought."
    },
    {
      q: "How do I get three stars on a level?",
      a: "Finish it with 96% accuracy at the speed it asks for. That is 24 words per minute in the first level and 50 in the last. The Chill pace in the options makes every goal easier."
    },
    {
      q: "Can I play on a phone?",
      a: "Yes, upright or sideways. You type on the big 3D keyboard with your thumbs. A keyboard connected to a tablet works too."
    },
    {
      q: "What is the best score?",
      a: "The most words you smashed in Rush, which lasts 60 seconds from your first key."
    },
    {
      q: "Does it help me type better?",
      a: "It can. The game remembers which keys you miss, shows them after every run, and Tune gives you words full of your three weakest ones."
    },
    {
      q: "Is my progress saved?",
      a: "Yes, in your browser. When you sign in, your stars, coins, items and best scores follow you to your other devices."
    }
  ],
  share: {
    alt: "Clackdown, giant 3D letters breaking to pieces above a black keyboard on a yellow stage",
    title: "Clackdown",
    subtitle: "Type it. Break it.",
    badge: "Free 3D typing game"
  }
};

export const seo: GameSeo = {
  kind: "3D typing game",
  intro: [
    "Clackdown puts a word as big as a wall behind your keyboard and lets you take it apart. Press a key and it shoots its letter across the stage. The letter cracks, chunks fly, and with the last one the whole word comes down. Type without a slip and the room heats up from a calm yellow to a glowing purple.",
    "Under all that rubble is a proper typing game. It measures your words per minute and accuracy, sets a speed for every level and remembers the keys you miss. Some levels teach one row of the keyboard, and others tease you: words that sink, spin, hang upside down, hop, or hide in the dark until you hit them."
  ],
  features: [
    "30 levels in five chapters, with three stars to win in each",
    "Five press levels, where slow typing gets you flattened",
    "Rush for 60 seconds, and Crush until the press wins",
    "A daily set of 25 words, the same for everybody, with a streak",
    "Zen mode with slow sentences and no score, and Tune to drill your weak keys",
    "57 items in six kinds, from a honeycomb keyboard to a black hole that eats words",
    "Three paces, missions and 22 trophies",
    "Works with a real keyboard or with your thumbs on the 3D one"
  ],
  tips: [
    "Accuracy first. A slip costs half your combo, and under 96% there is no third star however fast you are.",
    "Read ahead: the next two words are always at the top.",
    "In a press level a steady rhythm beats bursts, because every letter pushes the press up by the same amount.",
    "Golden words pay 12 extra coins. Don't rush them, a clean one is worth more.",
    "Rest your fingers on A, S, D, F and J, K, L before a level starts. Home Run uses nothing else.",
    "Look at the red keys on the results screen, then play Tune a few times."
  ],
  faq: [
    {
      q: "What does the Pace option do?",
      a: "It sets how fast you have to type for stars and how quickly the press comes down. Chill asks for 60% of the normal speed and Fast for half as much again."
    },
    {
      q: "Can I turn the shaking off?",
      a: "Yes. Calm effects in the options takes away most of the shaking, the flashes and the slow motion."
    }
  ]
};

export const guide: GameGuide = {
  heading: "How to win three stars and stop the press",
  paragraphs: [
    "Stars need two things at once: 96% accuracy and the speed of the level. Most missed third stars are lost on accuracy, so slow down until you stop slipping, and let the speed come back by itself. In a level of 50 letters you can afford two mistakes. Watch the lit letter while you learn, then switch the key light off in the options and see how much you still need it.",
    "The press falls at a steady speed and rises a little with every letter, so what counts is never stopping. Read the word after this one while your fingers finish the current one, because the gap between two words is where the press gains on you. A wrong key also lets it drop a bit. If it gets low, don't speed up in a panic: a clean, even run through the next short word brings it up again."
  ]
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "typing typer typist touch typing keyboard clack mechanical keyboard wpm words per minute typing test speed test type fast typeracer monkeytype zty nitro type keybr learn to type practice qwerty smash break destroy letters 3d asmr thock";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 250;
