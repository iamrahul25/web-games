import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 12;

export const game: GameEntry = {
  slug: "hill-hopper",
  title: "Hill Hopper",
  tagline: "Two pedals. One tank. How far can you go?",
  description:
    "A hill climb driving game with real bounce. Balance gas and brake over dunes, ice and moon craters, tilt in the air to land on your wheels, and reach the next fuel can before the tank runs dry. Earn coins for flips, wheelies and distance. Unlock four scenes and four vehicles, upgrade engine, suspension, tyres and tank, and set the springs the way you like them.",
  tags: ["Racing", "Physics", "Arcade", "Skill"],
  status: "live",
  accent: "from-sky-300 via-lime-400 to-orange-600",
  best: "best.*", // the furthest in each scene
};

export const page: GamePage = {
  heading: "Hill Hopper: the hill climb driving game",
  title: "Hill Hopper: Free Hill Climb Driving Game",
  description: "Play Hill Hopper free in your browser: a hill climb driving game with springy car physics, four scenes, four vehicles, upgrades and suspension tuning. Works on phones. No download, no sign-up.",
  short: "Balance gas and brake over steep hills, flip for coins and reach the next fuel can.",
  summary: "Balance gas and brake over steep hills, flip for coins and reach the next fuel can.",
  genre: [
    "Racing",
    "Driving",
    "Arcade"
  ],
  keywords: [
    "hill hopper",
    "hill climb game",
    "hill climb driving game",
    "games like hill climb racing",
    "physics driving game",
    "monster truck hill game",
    "uphill bike game",
    "car upgrade game",
    "free browser racing game",
    "Oolo Games"
  ],
  howTo: [
    "Press the right pedal, the right arrow or D for gas. Press the left pedal, the left arrow or A to brake and reverse.",
    "Keep the car balanced. If the driver's head touches the ground, the run is over.",
    "In the air, gas lifts the nose and the brake drops it. Land on both wheels.",
    "Pick up fuel cans before the tank is empty.",
    "Collect coins, and earn more with flips, wheelies, long jumps and every 250 metres.",
    "Spend coins in the garage on upgrades and vehicles, and open new scenes from the title screen."
  ],
  faq: [
    {
      q: "Is Hill Hopper free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Can I play it on a phone?",
      a: "Yes. There is a pedal under each thumb, and it works with the phone upright or sideways."
    },
    {
      q: "How do I unlock the other scenes and vehicles?",
      a: "With the coins you earn while driving. Scenes cost from 3,000 to 15,000 coins and vehicles from 4,000 to 20,000."
    },
    {
      q: "Does it have levels?",
      a: "No. Every run is endless and gets harder as you go. Your furthest distance in each scene is what counts."
    },
    {
      q: "Is my progress saved?",
      a: "Yes. Coins, vehicles, upgrades and best distances are kept in your browser on this device."
    }
  ],
  share: {
    alt: "Hill Hopper, a hill climb driving game with a dog in a jeep",
    title: "Hill Hopper",
    subtitle: "Two pedals. One tank. How far can you go?",
    badge: "Free driving game"
  }
};

export const seo: GameSeo = {
  kind: "physics-based hill climb driving game",
  intro: [
    "Hill Hopper is a side-view driving game about balance. Biscuit, a dog in a leather cap, sits at the wheel, and you have two pedals: gas and brake. The car leans, squats and bounces on its springs, so every hill asks how much speed is enough and how much will tip you over. A run ends when the tank is empty or Biscuit's head touches the ground.",
    "You start with a jeep in Clover Valley. Coins from the road, from stunts and from every 250 metres open three more scenes and three more vehicles, and pay for upgrades. Each place drives differently: sand is a little loose in Copper Canyon, the wheels spin on the ice of Frostbite Pass, and on the moon a jump can last three seconds.",
  ],
  features: [
    "Four scenes: Clover Valley, Copper Canyon, Frostbite Pass and the low-gravity Quiet Crater",
    "Four vehicles that handle differently: a jeep, a dirt bike, a monster truck and a racer",
    "Engine, suspension, tyre and fuel tank upgrades, eight levels each",
    "Free suspension set-up: ride height and spring stiffness, shown live on the parked car",
    "Coins for flips, wheelies, long jumps and distance, and gems for new paint",
    "A photo of how each run ended",
    "Two pedals on phones, arrow keys or A and D on a computer",
  ],
  tips: [
    "Let go of the gas when the nose rises, before the car tips.",
    "In the air, gas lifts the nose and the brake drops it.",
    "Stuck on a steep hill? Roll back and take a run-up.",
    "On ice, press the gas in short bursts so the wheels can grip.",
    "Softer springs soak up landings, stiffer ones keep you steady at speed.",
  ],
  faq: [
    { q: "How do I earn coins faster?", a: "Drive further, because coins are worth more the further you get and in the later scenes. A backflip or front flip pays 250, and long jumps, wheelies and every 250 metres pay a bonus too." },
    { q: "Are the hills the same in every run?", a: "Yes. Each scene has its own fixed road, so you can learn where the steep parts and the fuel cans are." },
    { q: "What do the suspension settings change?", a: "Ride height lifts or lowers the body over its wheels, and stiffness changes how far the springs give. Both are free and you can change them between runs." },
    { q: "Which vehicle is best?", a: "There is no single answer. The truck climbs almost anything but turns slowly in the air, the bike flips easily, and the racer is the fastest but low over the crests." },
  ],
};

export const guide: GameGuide = {
  heading: "How to drive further in Hill Hopper",
  paragraphs: [
    "Holding the gas all the way ends most runs early. Pulling hard lifts the front wheels, and on a steep slope that is enough to tip you over backwards. Let go for a moment when the nose starts to climb away from the hill, then press again once the front wheels are down. If you lose speed halfway up, don't fight it: roll back with the brake and take a longer run-up.",
    "In the air the pedals steer. Gas lifts the nose and the brake drops it, so use short taps to match the slope you are about to land on. Both wheels touching down together keeps your speed, while landing on the nose throws it away. With your first coins, buy engine and fuel tank levels for the jeep you have. A vehicle that reaches two more fuel cans each run soon pays for the next scene.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "hill climb climbing climber car cars jeep bike motorbike dirt motocross monster truck racer race racing drive driving driver road uphill mountain desert snow ice moon wheelie flip stunt jump fuel gas petrol coins garage upgrade suspension dog endless distance high score";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 1_000_000;
