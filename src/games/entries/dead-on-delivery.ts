import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 81;

export const game: GameEntry = {
  slug: "dead-on-delivery",
  title: "Dead on Delivery",
  tagline: "The customers are dead. Deliver anyway.",
  description: "A cartoon zombie shooter about a parcel courier with a very bad route. Hold off waves of undead customers on ten streets, from Maple Street to the Sorting Hub, and beat the boss at the end of each. Spend your tips on 20 odd weapons, boot zombies into each other, and open a parcel at every level for a new power.",
  tags: [
    "Action",
    "3D",
    "Arcade"
  ],
  status: "live",
  accent: "from-indigo-500 via-rose-400 to-orange-500",
  levels: 10,
  best: "over.*",
  sideways: true
};

export const page: GamePage = {
  heading: "Dead on Delivery: the zombie courier shooter",
  title: "Dead on Delivery: Free 3D Zombie Shooter Online",
  description: "Play Dead on Delivery free in your browser. A cartoon third-person zombie shooter with ten routes, ten bosses, 20 weapons and 31 powers. Boot zombies into each other, deliver express orders and survive overtime. PC and phone. No download.",
  short: "A cartoon third-person shooter: one courier, ten routes and a lot of undead customers.",
  summary: "A third-person 3D wave shooter in which a parcel courier fights zombies on ten routes, each ending with a boss.",
  genre: [
    "Action",
    "Shooter",
    "Arcade"
  ],
  keywords: [
    "dead on delivery",
    "zombie shooter",
    "zombie game online",
    "3d zombie game",
    "third person shooter browser",
    "wave shooter",
    "roguelite shooter",
    "free shooting game",
    "Oolo Games"
  ],
  howTo: [
    "Pick a route and press Play. Clear every wave, then beat the boss to finish the route and open the next one.",
    "On a computer, move with WASD, aim with the mouse and shoot with the left button. Space jumps, Shift dashes, and right click or F kicks.",
    "On a phone, hold it sideways. The left thumb moves, the right thumb looks around, and the gun fires by itself when a zombie is in your sights.",
    "Every time you level up, choose one of three parcels. Each gives you a power for the rest of the shift.",
    "Press R again while the marker crosses the bright zone for a perfect reload with stronger shots.",
    "Spend your tips on weapons, upgrades and training between shifts."
  ],
  faq: [
    {
      q: "Is Dead on Delivery free?",
      a: "Yes. It runs in your browser on oolo.live, with no download and no sign-up. Tips are earned by playing and can't be bought."
    },
    {
      q: "Does it work on a phone?",
      a: "Yes. It is made for a phone held sideways, and turns by itself when yours doesn't. It has touch controls and auto-fire, which you can switch off in the settings."
    },
    {
      q: "How do I get three stars on a route?",
      a: "Clear it without your health ever dropping below half. Staying above a quarter gives two stars, and any other clear gives one."
    },
    {
      q: "What is Overtime?",
      a: "After you beat a boss you can stay on the route. The waves keep coming, a boss joins every fifth one, and your best number of waves is your score."
    },
    {
      q: "Do I lose anything when I am beaten?",
      a: "Only the powers from that shift. You keep the tips and the experience you earned."
    },
    {
      q: "Is my progress saved?",
      a: "Yes, in your browser. When you sign in, your weapons, tips, uniforms and stars follow you to your other devices."
    }
  ],
  share: {
    alt: "Dead on Delivery, a courier with a parcel on the back shooting at zombies in a sunny suburb",
    title: "Dead on Delivery",
    subtitle: "The customers are dead. Deliver anyway.",
    badge: "Free 3D zombie shooter"
  }
};

export const seo: GameSeo = {
  kind: "3D zombie shooter",
  intro: [
    "Dead on Delivery is a third-person shooter drawn like a comic. You are a parcel courier, the customers have all turned into zombies, and the parcels still have to arrive. Each route is a small open place with its own crowd, its own danger and its own boss: a snowed-in ski village, a night metro where the express doesn't stop, a harbor with a crane that drops containers.",
    "It is quick and physical. A kick sends a zombie flying into the ones behind it, a shot at the ground with a big gun throws you into the air, and propane tanks do what you hope. A shift lasts eight to fifteen waves, and every level you gain in it lets you pick a new power, so no two shifts play the same."
  ],
  features: [
    "Ten routes with a boss each, and three stars to earn on every one",
    "20 weapons, from a coin pistol to bees, saw blades and a black hole, each with four upgrades",
    "31 powers to combine during a shift",
    "12 kinds of zombies, elites, and a Golden Tipper to chase",
    "Express orders: carry a parcel to the green marker for a heal and a free power",
    "Overtime, an endless run after every boss",
    "12 uniforms with bonuses, 14 missions and a daily parcel",
    "Mouse and keyboard, touch controls or a gamepad"
  ],
  tips: [
    "Kick when two or more get close. The zombies you send flying knock over the ones behind them.",
    "Lead the crowd past a red tank before you shoot it. On other routes look for soda pallets, coolant tanks and firework crates.",
    "Keep moving in circles. Most zombies are slower than you, and a crowd that follows you is easy to hit.",
    "Tap reload a second time in the bright zone. The perfect reload is faster, and the next magazine hits 30% harder.",
    "Save Express mode for the boss or for a wave that has you cornered: your ammo doesn't run out and the zombies slow down.",
    "Go back to an early route with better gear for the missing stars."
  ],
  faq: [
    {
      q: "Is it scary or bloody?",
      a: "No. It is a cartoon: the zombies are goofy, and they burst into green goo."
    },
    {
      q: "Which weapon should I buy first?",
      a: "The Doorknocker, a shotgun, costs only 250 tips and clears the crowds of the first route much faster than the starting pistol."
    }
  ]
};

export const guide: GameGuide = {
  heading: "How to survive a shift in Dead on Delivery",
  paragraphs: [
    "Most defeats come from standing still. Pick an open spot, run a wide circle around it and let the crowd line up behind you. Dash through a gap before it closes, not after: the dash makes you untouchable for a moment, and it comes back in little more than a second. Kick whatever reaches you, and shoot the special ones first. Joggers and Skaters reach you before the rest, Night Nurses heal the crowd and Referees speed it up, so they are worth a detour.",
    "Choose powers that fit the gun in your hand. Fast weapons gain the most from fire, frost and lightning, since every shot can set them off. Slow, heavy ones want damage, critical hits and shots that pass through. Extra health and Bubble Lining look dull next to exploding zombies, but they are what gets you through a boss with your health above half, and that is where the third star comes from."
  ]
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "zombies zombie shooting game gun guns third person tps wave survival horde undead roguelite roguelike boss dead ahead left 4 dead call of duty zombies sunset overdrive vampire survivors courier delivery parcel package mailman postman cartoon cel shaded shooter fps gamepad landscape";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 10000;
