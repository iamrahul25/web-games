import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 82;

export const game: GameEntry = {
  slug: "low-fuel",
  title: "Low Fuel",
  tagline: "Full send, half a tank.",
  description: "A jetpack arena shooter against bots called Biscuit, Turnip and Zippo. Fly, shoot and lob grenades across six arenas, from mossy ruins to a foundry with a lava floor. Four modes, and a tank that runs dry at the worst moment.",
  tags: [
    "Action",
    "Shooter",
    "Arcade"
  ],
  status: "live",
  accent: "from-teal-400 via-slate-700 to-orange-500",
  levels: 6,
  best: "total.wave",
  sideways: true
};

export const page: GamePage = {
  heading: "Low Fuel: the jetpack arena shooter",
  title: "Low Fuel: Free Jetpack Shooter Game Online",
  description: "Play Low Fuel free in your browser. A 2D jetpack arena shooter against bots with six arenas, 15 weapons, four modes and four difficulties. Play on a PC with keyboard and mouse, or on a phone with two thumbs. No download.",
  short: "A side-on jetpack shooter against bots: six arenas, 15 weapons and never enough fuel.",
  summary: "A side-on 2D arena shooter with jetpacks, played against bots in free for all, team, flag and wave modes.",
  genre: [
    "Action",
    "Shooter",
    "Arcade"
  ],
  keywords: [
    "low fuel",
    "jetpack game",
    "jetpack shooter",
    "2d shooter",
    "arena shooter with bots",
    "offline shooter game",
    "side scrolling shooter",
    "capture the flag game",
    "Oolo Games"
  ],
  howTo: [
    "Pick an arena, a mode and how good the bots are, then press Start match.",
    "On a computer, run with A and D and hold W or Space to fly. Aim with the mouse and fire with the left button.",
    "On a phone, hold it sideways. The left thumb runs and flies, the right thumb aims and fires.",
    "Watch the fuel dial. The tank refills whenever you aren't thrusting, and fastest with your feet on the ground.",
    "Hold the right mouse button, or the grenade button on a phone, to aim a grenade, and let go to throw it.",
    "Fly over the arena for better weapons, health and power-ups. Spend the scrap you earn in the Hangar."
  ],
  faq: [
    {
      q: "Is Low Fuel free?",
      a: "Yes. It runs in your browser on oolo.live, with no download and no sign-up. Scrap is earned by playing and can't be bought."
    },
    {
      q: "Do I play against real people?",
      a: "No, against bots. You choose how many, from 1 to 11, and how good they are. Adaptive bots get better or worse with you."
    },
    {
      q: "Does it work on a phone?",
      a: "Yes. It is made for a phone held sideways, and turns by itself when yours doesn't. You get two thumb sticks and a little aim help, which you can switch off."
    },
    {
      q: "How do I get three stars in an arena?",
      a: "Win a match there. A win against Easy bots gives one star, against Medium two and against Hard three. Free for all, Team fight and Flag run all count."
    },
    {
      q: "What is the best score?",
      a: "The highest wave you reached in Last tank, where you stand alone against growing waves with three lives."
    },
    {
      q: "Is my progress saved?",
      a: "Yes, in your browser. When you sign in, your scrap, suits, stars and best wave follow you to your other devices."
    }
  ],
  share: {
    alt: "Low Fuel, a robot pilot in orange armor flying with a jetpack and firing across an arena",
    title: "Low Fuel",
    subtitle: "Full send, half a tank.",
    badge: "Free jetpack shooter"
  }
};

export const seo: GameSeo = {
  kind: "Jetpack arena shooter",
  intro: [
    "Low Fuel is a side-on shooter where everybody flies. You are a small robot with a jetpack, a gun and a tank that empties faster than you would like, and up to eleven bots want you out of the sky. The whole game sits in that fuel dial: height wins fights, and every second up there has to be paid for on the ground.",
    "The six arenas play differently. The ground in Coldharbor is ice, Glowmere is half under water, Cloudrig has low gravity and nothing below it, and the floor of Kiln is lava. The bots only use the buttons you have. They take cover, lead their shots, pick up better guns and run home when they are hurt."
  ],
  features: [
    "Six arenas with three stars to win in each",
    "Four modes: Free for all, Team fight, Flag run and the endless waves of Last tank",
    "15 weapons, from a tidy pistol to a flamethrower and blades that bounce around corners",
    "Six grenades, including one that empties every jetpack nearby",
    "Easy, Medium and Hard bots, and Adaptive ones that keep matches close",
    "Seven suits that change how you play, with 11 helmets, 12 paints and eight jet trails",
    "17 medals for good moments, and contracts that carry over between matches",
    "Keyboard and mouse, or two thumbs on a phone"
  ],
  tips: [
    "Tap the jet instead of holding it. Short bursts keep you moving for much longer than one long climb.",
    "Land before the dial is empty. The tank fills more than twice as fast on the ground, and a bot above you has to come down too.",
    "Fight from above when you can: the ground hides less of a target below you.",
    "Two pistols or two SMGs of the same kind can be fired together, so pick up the second one.",
    "Shoot the red drums when somebody lands beside them.",
    "Punch an incoming rocket and it goes back to where it came from."
  ],
  faq: [
    {
      q: "Which suit should I buy first?",
      a: "Skylark, for 350 scrap, if you like to stay in the air: it has a bigger tank that fills faster. Bulwark costs the same and takes many more hits, but it is slow and thirsty."
    },
    {
      q: "Can I play without the internet?",
      a: "The page needs a connection to load. After that a match runs on your own device, because the bots do too."
    }
  ]
};

export const guide: GameGuide = {
  heading: "How to win more matches in Low Fuel",
  paragraphs: [
    "Treat fuel as your real health. Most defeats start with an empty tank in the open, where you fall in a straight line and anyone can lead the shot. Plan each flight as a hop between two pieces of ground, and leave a quarter of the tank for getting out of trouble. While you are down, keep running: the tank fills anyway. Health comes back by itself after a few quiet seconds, so breaking off a fight you are losing costs you nothing.",
    "The gun you start with is meant to be replaced. Learn where the weapons float in your favorite arena and pass by whenever nobody is shooting at you. Every gun has a distance it likes: the Doorbell is a shotgun for tunnels, the Brisk and the Tacker rule the middle, and the Longshot wants an open view. If a match on Hard goes badly, lower the number of bots first. Five good opponents are a different game from eleven."
  ]
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "mini militia doodle army jetpack jet pack shooting game guns gun deathmatch team deathmatch ctf capture the flag 2d side scroller platform shooter bots offline soldat raze strike force heroes robots battle multiplayer war sniper rocket launcher landscape waves survival";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 1000;
