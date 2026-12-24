import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 76;

export const game: GameEntry = {
  slug: "full-send-racing",
  title: "Full Send Racing",
  tagline: "Drift late. Boost early.",
  description:
    "A fast 3D arcade racer against seven bots. Drift through the bends to charge a boost, burn nitro on the straights, and ram rivals off the road. Ten tracks from green hills to a volcano, a new circuit every day, twelve cars to buy, upgrade and paint, bots that adapt to you, time attack against your own ghost, and an endless dash through traffic.",
  tags: ["Racing", "3D", "Arcade"],
  status: "live",
  accent: "from-orange-500 via-red-600 to-slate-900",
  levels: 10,
  best: "endless",
};

export const page: GamePage = {
  heading: "Full Send Racing: 3D arcade car racing",
  title: "Full Send Racing: Free 3D Car Racing Game Online",
  description: "Play Full Send Racing free in your browser: a fast 3D car racing game with drifting, nitro, takedowns, 10 tracks and 12 cars to upgrade and paint. Five bot levels, time attack and traffic mode. Works on phones. No download.",
  short: "Drift, boost and ram your way past seven bots on ten 3D tracks.",
  summary: "A 3D arcade racer against seven bots, with drifting, nitro, takedowns, ten tracks and twelve cars to upgrade.",
  genre: [
    "Racing",
    "Arcade",
    "Driving"
  ],
  keywords: [
    "full send racing",
    "car racing game",
    "3d racing game",
    "drift game",
    "free racing game online",
    "racing game with bots",
    "time attack",
    "traffic racing",
    "no download racing game",
    "Oolo Games"
  ],
  howTo: [
    "Drive with W or the up arrow and steer with A and D or the left and right arrows. S brakes. On a phone the car speeds up by itself, and you steer with your left thumb.",
    "Hold Space in a bend to drift. The longer you hold it, the stronger the boost you get when you let go.",
    "Press Shift for nitro. The tank fills from drifts, near misses, coins and cans on the road.",
    "Ram a rival while you boost to take them out. Blue arrows on the road give you a free push.",
    "Win for three stars on a track. Second place gives two and third place gives one.",
    "Races pay coins and XP. XP opens new tracks. Coins buy cars, upgrades and new looks in the garage."
  ],
  faq: [
    {
      q: "Is Full Send Racing free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up. Coins are earned by racing and are never sold."
    },
    {
      q: "Can I play it on a phone?",
      a: "Yes, sideways or upright. You can steer with buttons, by sliding your thumb or by tilting the phone, and the graphics adjust to it."
    },
    {
      q: "How do I open more tracks?",
      a: "Tracks open as your driver level goes up. Every race gives XP, more of it for good places, more laps and harder bots."
    },
    {
      q: "How strong are the bots?",
      a: "You choose: Easy, Medium, Hard or Elite. Adaptive bots learn from your results and keep the races close."
    },
    {
      q: "What is Traffic Rush?",
      a: "An endless drive against the clock through traffic. Every stage you reach adds time, and near misses raise your score. It ends when the time runs out."
    },
    {
      q: "Is my progress saved?",
      a: "Yes. Cars, coins, upgrades, stars and best laps are kept in your browser, and in your account when you sign in."
    }
  ],
  share: {
    alt: "Full Send Racing, an orange car with white stripes boosting past rivals on a coast road at sunset",
    title: "Full Send Racing",
    subtitle: "Drift late. Boost early.",
    badge: "Free 3D racing, 10 tracks"
  }
};

export const seo: GameSeo = {
  kind: "arcade racing game",
  intro: [
    "Full Send Racing is a 3D car racing game for the browser, built for speed and close packs. Eight cars start, you are one of them, and the way to the front is to brake as little as possible: throw the car into a drift, hold it through the bend and let go for a boost.",
    "There are ten tracks, each with its own look and its own trick. Thunder Eight jumps over itself on a bridge, Golden Dunes is one long flat-out lap, and Ember Ridge climbs a volcano. A Daily Circuit with a new layout every day comes on top. In between you spend your winnings in the garage, on twelve cars from a hot hatch to a prototype.",
  ],
  features: [
    "Ten tracks with jumps, tunnels, boost pads and their own scenery, plus a new Daily Circuit every day",
    "Drifts that charge a boost in three steps, nitro, slipstreams and takedowns",
    "Five bot levels, one of them learning how you drive",
    "Twelve cars, each with engine, turbo, tires and nitro to upgrade",
    "Paint, liveries, spoilers, wheels, underglow and nitro flames in any color",
    "Time attack against the ghost of your best lap",
    "Traffic Rush, an endless run against the clock from day into night",
    "Missions that pay coins and never run out",
    "Keyboard, gamepad, touch buttons, slide or tilt steering",
  ],
  tips: [
    "Hit nitro right as the lights go green for a perfect start.",
    "Start the drift before the bend, not in it. The car needs a moment to turn in.",
    "Let go of the drift as soon as the road is straight, so the boost carries you down it.",
    "Drive close behind a rival to fill your nitro, then swing out and use it to pass.",
    "Buy tires first. Grip helps in every bend, while top speed only helps on the straights.",
    "More laps pay more coins per race, and they give you time to come back from a bad start.",
  ],
  faq: [
    { q: "Which car should I buy first?", a: "The Ronin for 2,500 coins. Its drifts charge the boost 30% faster, which makes it quicker around a lap than its top speed suggests. After that, save up for the Vento, which does everything well." },
    { q: "Does it work with a gamepad?", a: "Yes. Plug it in, press a button and drive: triggers for gas and brake, the left stick to steer, and buttons for drift and nitro." },
  ],
};

export const guide: GameGuide = {
  heading: "How to win your first races in Full Send Racing",
  paragraphs: [
    "Win the start. Hold the gas through the red lights and press nitro at the moment they turn green. That alone usually takes you past two or three cars. Then stay off the grass: a small lift of the gas before a tight bend costs far less than the seconds you lose climbing back onto the road.",
    "From there it is all about the drift. Turn in, hold the drift button, and keep steering gently into the bend while the bar fills. Blue is a small boost, orange a bigger one, and pink the biggest. Do not chase pink in a short bend, because a blue boost on the exit beats a pink one into the barrier. Save the nitro for straights, and use it on the last lap when the bots push hardest.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "need for speed nfs asphalt mario kart forza horizon gran turismo burnout trackmania madalin stunt cars smashy road road rash ridge racer outrun out run crossy traffic racer traffic rider car cars racing race racer drift drifting nitro boost driving drive speed fast 3d supercar hypercar garage tuning upgrade time attack ghost lap f1 formula kart rally highway endless takedown";
