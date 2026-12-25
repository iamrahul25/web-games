import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 63;

export const game: GameEntry = {
  slug: "coil-clash",
  title: "Coil Clash",
  tagline: "Eat. Grow. Outsmart the bots.",
  description:
    "An endless snake arena. Swallow glowing pellets to grow, boost to cut others off and turn every snake that crashes into you into a feast. Bots come with six brains, from sleepy Noodles to Apex predators that predict your path and coil around you. Ranks without end, power-ups, a live leaderboard and sixteen skins.",
  tags: ["Arcade", "Action", "Casual"],
  status: "live",
  accent: "from-emerald-300 via-sky-400 to-fuchsia-400",
  best: "best",
};

export const page: GamePage = {
  heading: "Coil Clash: an endless snake arena against smart bots",
  title: "Coil Clash: Snake Arena Game Online",
  description: "An endless snake arena in your browser. Steer a glowing snake around a huge hexagon arena, swallow pellets to grow longer and boost to cut other snakes off. Any snake whose head touches your body bursts into a feast of pellets. You share the arena with bots that have six different brains: Noodles barely look where they go, Wigglers chase the nearest snack, Sliders sniff out feasts, Hunters predict your path and try to cut you off, Elites boost out of trouble and coil around smaller snakes, and Apex predators hunt you first. Fallen bots keep coming back, so a run lasts as long as you survive. Level up through ranks from Hatchling to Eternal, grab Magnet, Turbo and Double power-ups, climb the live leaderboard and unlock sixteen skins. Pick Chill, Classic or Brutal to choose how sharp the bots are. Free, no download, no sign-up.",
  short: "Grow a glowing snake in an endless arena and outsmart bots with six brains, from sleepy Noodles to Apex predators.",
  summary: "Grow a glowing snake in an endless arena and outsmart bots with six brains, from sleepy Noodles to Apex predators.",
  genre: [
    "Arcade",
    "Action",
    "Casual"
  ],
  keywords: [
    "snake io game",
    "snake arena game",
    "slither game online",
    "worm game",
    "snake game with bots",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Move your mouse to steer, or drag anywhere on a touch screen. On a keyboard, the arrow keys or W A S D go left, right, up and down, and two together go diagonally.",
    "Eat glowing pellets to grow. Big pellets from fallen snakes are worth much more.",
    "Hold click, Space, Shift or the bolt button to boost. Boosting burns a little length and leaves a trail of pellets.",
    "If your head touches another snake's body you crash. Make them crash into you instead and eat what they drop.",
    "In a head-on bump the bigger snake wins. Watch the dots under each bot's name: more dots means a smarter brain.",
    "Grab power-ups: Magnet pulls pellets in from afar, Turbo makes boosting free and faster, Double counts every bite twice."
  ],
  faq: [
    {
      q: "Is Coil Clash free?",
      a: "Yes. Coil Clash is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Am I playing against real people?",
      a: "No. Every other snake is a bot, so you can play any time, even offline. Bots come with six brain levels, and the arena mode you pick (Chill, Classic or Brutal) sets how many of the smart ones you meet."
    },
    {
      q: "How long does a game last?",
      a: "As long as you survive. The arena is endless: bots that crash come back as new snakes, and your rank keeps climbing the longer you grow."
    },
    {
      q: "Does Coil Clash save my progress?",
      a: "Yes. Your best length, most kills, top level, unlocked skins and settings are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Coil Clash: an endless snake arena against smart bots",
    title: "Coil Clash",
    subtitle: "Grow a glowing snake in an endless arena and outsmart bots with six brains, from Noodle to Apex.",
    badge: "Free arcade game"
  }
};

export const seo: GameSeo = {
  kind: "snake arena game",
  intro: [
    "Coil Clash is an endless snake arena. You steer a glowing snake around a huge hexagon, swallow pellets to grow and boost to cut other snakes off. Any snake whose head touches your body bursts into a feast of pellets, and the same is true for you.",
    "Every other snake is a bot, with one of six brains. Noodles barely look where they go, while Apex predators hunt you first. That gives each run a curve: easy meals early on, then real fights as you grow long enough to coil around smaller snakes.",
  ],
  features: [
    "Six bot brains, from sleepy Noodles to Apex predators",
    "Chill, Classic and Brutal arenas",
    "Magnet, Turbo and Double power-ups",
    "Ranks from Hatchling to Eternal, a live leaderboard and sixteen skins",
    "Mouse, touch or keyboard steering",
  ],
  tips: [
    "While you are small, stay away from crowds and collect loose pellets near the quieter edges.",
    "Boost costs length, so save it for cutting someone off or getting out of a closing circle.",
    "Read the dots under a bot's name before you challenge it. More dots means it thinks further ahead.",
    "When a big snake bursts, grab the feast but watch for the others arriving to do the same.",
  ],
  faq: [
    { q: "Is Coil Clash an .io style snake game?", a: "It plays like the snake arena games people know from .io sites: eat, grow and make rivals crash into you. Here the rivals are bots, so it works without other players online." },
    { q: "Can I play Coil Clash on a phone?", a: "Yes. Drag anywhere to steer and hold the bolt button to boost." },
  ],
};

export const guide: GameGuide = {
  heading: "How to survive longer in Coil Clash",
  paragraphs: [
    "Early in a run, length matters more than kills. Collect pellets away from the busiest part of the hexagon until you are long enough to make a loop. Only then is it worth boosting in front of another head, because a failed cut at small size costs you the whole run.",
    "Once you are large, your body is the weapon. Curl around a smaller snake and tighten the circle slowly, keeping your own head on the outside. Watch for Hunters and Elites while you do it, since they look for exactly the moment you are busy.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "worm io";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 10_000_000;
