import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 72;

export const game: GameEntry = {
  slug: "gulpington",
  title: "Gulpington",
  tagline: "Please mind the hole.",
  description:
    "You are a hole in a model village, and everything above you is dinner. Start with traffic cones and flower pots, grow with every bite, and work up to cars, buses, houses and the town hall. Something you are almost big enough to swallow is always in sight, with a ring that fills as you get closer. Rush through a village that keeps growing back, with no time limit, until one of seven rival holes swallows you, or clear a whole village on your own, in three villages, with power-ups and eight holes to unlock.",
  tags: ["Arcade", "Action", "Casual", "3D"],
  status: "live",
  accent: "from-violet-400 via-emerald-500 to-amber-300",
  levels: 12,
};

export const page: GamePage = {
  heading: "Gulpington: the hole game in a model village",
  title: "Gulpington: Free Hole Game, Swallow the Town",
  description: "Play Gulpington free in your browser: move a hole around a model village, swallow cones, then cars, then whole buildings, and outgrow seven rival holes for as long as you last. Works on phones. No download, no sign-up.",
  short: "Move a hole around a village and swallow cones, cars and buildings.",
  summary: "Move a hole around a model village. Swallow cones, then cars, then buildings, and outgrow seven rival holes.",
  genre: [
    "Arcade",
    "Action",
    "Casual"
  ],
  keywords: [
    "gulpington",
    "hole game",
    "hole game online",
    "black hole game",
    "swallow the city game",
    "eat everything game",
    "grow bigger game",
    "hole game with bots",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Move with the mouse, the arrow keys or WASD. On a phone, drag anywhere.",
    "Slide under anything narrower than you and it drops in. Every bite makes you wider.",
    "Follow the dotted ring: it marks your next bite and fills as you grow. The yellow sign shows how wide you need to be.",
    "Pick up the blue signs: Magnet pulls things in, Speed makes you faster and Big mouth makes you a size bigger for a few seconds.",
    "Swallow rival holes that are clearly smaller than you, and keep away from bigger ones. If one swallows you, the run is over.",
    "Town rush has no time limit: what was swallowed grows back out of sight, and points earn the stars. The menu shows how many you need. In Clean sweep, empty the village: the faster, the more stars."
  ],
  faq: [
    {
      q: "Is Gulpington free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Can I play it on a phone?",
      a: "Yes. Drag anywhere on the screen to steer. It works upright or sideways."
    },
    {
      q: "Am I playing against real people?",
      a: "No. The seven rivals are bots, so a run starts at once and you can pause whenever you like."
    },
    {
      q: "Can I play without rivals?",
      a: "Yes. Clean sweep gives you the whole village to yourself. A stopwatch runs along, and a faster sweep earns more stars."
    },
    {
      q: "Why won't something fall in?",
      a: "You are still too narrow for it. It shakes and leans when you are under it, so come back a size bigger."
    },
    {
      q: "Is my progress saved?",
      a: "Yes. Stars, best results and the holes you unlock are kept in your browser, and in your account when you sign in."
    }
  ],
  share: {
    alt: "Gulpington, a game where a hole swallows a model village",
    title: "Gulpington",
    subtitle: "Cones first. Then cars. Then the town hall.",
    badge: "Free hole game"
  }
};

export const seo: GameSeo = {
  kind: "hole game",
  intro: [
    "Gulpington is a hole game set in a model village on a tabletop. You are the hole. Slide under a traffic cone and it drops in, and you come out a little wider. Soon postboxes fit, then park benches, then cars, and by the middle of a good run you are taking houses off their street.",
    "The fun of it is always having something just out of reach. The game watches what is on your screen and marks one thing you are almost big enough to swallow, with a ring that fills as you grow. If there is nothing like that around, something the right size comes down by parachute, now and then a giant rubber duck.",
  ],
  features: [
    "More than fifty things to swallow, from flower pots and pigeons to cinemas, office towers and the town hall",
    "Town rush: endless, against seven rival holes on Easy, Normal or Hard",
    "Clean sweep: just you and the whole village, against the clock",
    "Three villages of 49 blocks each, in spring, at harvest and in deep snow, each with its own landmark",
    "Three power-ups: Magnet, Speed and Big mouth",
    "Three stars to earn on each of the twelve rounds",
    "Eight holes to unlock by swallowing more things",
    "Mouse, keyboard, touch or gamepad",
  ],
  tips: [
    "Streets are full of small things. Sweep along one instead of crossing empty grass.",
    "Go for the marked bite as soon as its ring is full. Bigger things are worth far more growth.",
    "Save Big mouth for something a size too large, such as the first house.",
    "Rivals with a red name are bigger than you. Turn away early, because bigger holes are also faster.",
    "Use Magnet in a crowded spot: things near your edge slide in by themselves.",
    "In Clean sweep, finish one corner of the village at a time, so you don't have to come back for a single flower pot.",
  ],
  faq: [
    { q: "How do I swallow a rival?", a: "Be clearly wider than they are and slide right over them. You get part of their points and some of their size, and they are back three seconds later, a bit smaller." },
    { q: "How long does a run last?", a: "As long as you do. The village grows back, very wide holes slowly shrink, and the rivals get a little hungrier every minute. A run ends when a bigger hole swallows you, and leaving from the pause sign keeps your points and stars." },
  ],
};

export const guide: GameGuide = {
  heading: "How to grow faster in Gulpington",
  paragraphs: [
    "The first twenty seconds are about numbers. Cones, flower pots and pigeons are tiny bites, but there are rows of them along the pavements, so steer down a street and take a whole line in one pass. Keep moving: a hole that stops to wait for one thing loses to a hole that eats ten small ones on the way past.",
    "After that, always eat near the top of your size. One car grows you more than a street of cones, and one house more than a car park. The dotted ring shows what is almost in reach, so eat small things around it until the ring is full, then take it. Look at the names over the rivals too. Red ones are bigger and will swallow you, green ones are smaller and worth chasing when they are close. Once you are among the widest, forget the small things and go from building to building, because a very wide hole slowly shrinks when it stops eating.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "hole.io hole io holeio hole holes black hole blackhole swallow swallowing eat eating eater devour gulp grow growing bigger biggest city town village building buildings house car cars cone cones destroy destruction rivals bots bot arena endless infinite no timer 3d donut county";
