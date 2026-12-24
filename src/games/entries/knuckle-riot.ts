import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 69;

export const game: GameEntry = {
  slug: "knuckle-riot",
  title: "Knuckle Riot",
  tagline: "One rooftop. Four fighters. No mercy.",
  description:
    "A 3D fighting game on a rain-soaked rooftop. Pick a fire karate kid, a lightning kicker, a giant wrestler or a steel-armed boxer, and beat the other three. Chain punches and kicks, launch rivals and juggle them in the air, smash them off the wall, throw them when they block, and end it with a super move that takes over the whole screen. Three levels against the computer, two players on one keyboard, and a training mode.",
  tags: ["Action", "Arcade", "3D", "Multiplayer"],
  status: "live",
  accent: "from-yellow-300 via-orange-500 to-red-600",
  levels: 3,
};

export const page: GamePage = {
  heading: "Knuckle Riot: a 3D rooftop fighting game",
  title: "Knuckle Riot: Free 3D Fighting Game Online",
  description: "Play Knuckle Riot free in your browser: a 3D fighting game with four fighters, combos, juggles, throws and cinematic supers. Fight the computer or a friend on one keyboard. No download, no sign-up.",
  short: "Four fighters, huge combos and supers on a rooftop.",
  summary: "Pick one of four fighters and chain punches, kicks, throws and supers on a rooftop, against the computer or a friend.",
  genre: [
    "Fighting",
    "Action",
    "Arcade"
  ],
  keywords: [
    "knuckle riot",
    "fighting game online",
    "free fighting game",
    "3d fighting game",
    "browser fighting game",
    "2 player fighting game",
    "combo fighting game",
    "street fighting game",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Move with A and D or the arrow keys, jump with W and crouch with S. Tap a direction twice to dash.",
    "Press J to punch, K to kick and L for a slow, heavy smash. Tap them in a row to chain hits.",
    "Press U for a special. Hold forward or down for two more.",
    "Hold away from your rival to block. Press I to throw someone who keeps blocking.",
    "Hits fill the super meter at the bottom. When it is full, press O.",
    "Win two rounds to win the fight, then beat all three rivals. On a phone, use the stick and the six buttons."
  ],
  faq: [
    {
      q: "Is Knuckle Riot free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Can two people play?",
      a: "Yes, on one keyboard. The left player uses W, A, S and D with F, G, H, R, T and Y. The right player uses the arrow keys with J, K, L, U, I and O. Gamepads work too."
    },
    {
      q: "Can I play it on a phone?",
      a: "Yes. It works best sideways, with a stick on the left and six buttons on the right."
    },
    {
      q: "Can I turn off the flashes?",
      a: "Yes. Pause a fight and tap Flashes. They are off from the start if your device asks for less motion."
    },
    {
      q: "It runs slowly. What can I do?",
      a: "The game lowers its picture quality by itself when it runs slow. Closing other tabs and turning on hardware acceleration in the browser also help."
    }
  ],
  share: {
    alt: "Knuckle Riot, a 3D fighting game on a rooftop at sunset",
    title: "Knuckle Riot",
    subtitle: "One rooftop. Four fighters. No mercy.",
    badge: "Free 3D fighting"
  }
};

export const seo: GameSeo = {
  kind: "fighting game",
  intro: [
    "Knuckle Riot is a one-on-one fighting game in 3D, set on a wet rooftop above a city while the sun goes down. Four fighters, best of three rounds, and a crowd that gets louder as the hits get bigger. Raze burns, Zari kicks like lightning, Mammoth throws people over the skyline and Piston has two steel arms.",
    "It is easy to start and has room to get good. Tapping punch gives you a chain, and every fighter has three specials, a throw and a super. Then come launchers, air combos, wall splats, overheads, low sweeps and the perfect guard.",
  ],
  features: [
    "Four fighters with their own speed, reach, weight, specials and super",
    "Chains of punches and kicks, launchers, air combos and wall splats",
    "Blocking, perfect guards, throws and throw escapes",
    "A cinematic super for each fighter, from a storm of fists to a slam from above the rooftops",
    "Three levels against the computer, with three rivals to beat in a row",
    "Two players on one keyboard, or with gamepads",
    "Training mode with no clock and a full super meter",
    "Every round is darker than the last: sunset, dusk, then night",
    "Keyboard, gamepad and touch, and flashes can be turned off",
  ],
  tips: [
    "Punch, punch, then down and smash. It launches, and you can follow with up held.",
    "Throw people who block all the time.",
    "Smash goes through one light hit, so use it when you expect a quick punch.",
    "Crouch and block to stop low kicks. Stand and block to stop jump attacks.",
    "Use your special from far away as a warning, and the forward special to close the gap.",
    "Save your super for the end of a combo: it can't miss while they are still reeling.",
  ],
  faq: [
    { q: "Which fighter should I start with?", a: "Raze. He is average in everything, his fire wave is easy to use and his chains are forgiving. Zari is the fastest but goes down sooner, Mammoth is slow with huge damage, and Piston is best up close." },
    { q: "How do I win three stars?", a: "Beat all three rivals in a row on that level. One win gives one star and two wins give two. Each level keeps its own best." },
  ],
};

export const guide: GameGuide = {
  heading: "How to win more fights in Knuckle Riot",
  paragraphs: [
    "Learn one combo and use it everywhere. Punch twice, then hold down and press smash to launch. Keep up held and you jump after them, where punch, kick and smash still connect, and the smash drives them into the floor hard enough to bounce. Later hits in a combo do less damage, so three or four good ones are often better than ten small ones.",
    "Defence is a game of three answers. Holding away blocks, but low kicks need a crouching block and the overhead punch needs a standing one. A throw beats any block, so throw someone who won't stop guarding, and press throw yourself to escape one. Block in the last instant before a hit and you get a perfect guard: it adds a chunk of super meter and leaves them open. Near a wall, finish with a smash. They splat against it and you get another free hit.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "fight fighter fighting fights street fighter tekken mortal kombat king of fighters beat em up brawl brawler boxing boxer wrestling wrestler karate martial arts kung fu kungfu punch kick smash combo combos juggle super ko knockout versus vs 1v1 two player 2 player arena rooftop 3d";
