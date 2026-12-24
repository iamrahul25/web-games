import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 6;

export const game: GameEntry = {
  slug: "skyfin",
  title: "Skyfin",
  tagline: "Swim the sky. Slip between the spires.",
  description:
    "A one-tap flying game about a little fish that swims through the sky. Tap to swim up, let go to sink, and slip through the gaps between floating rock spires. The gaps get tighter, some spires start to move, and the sky turns from day to dusk to a night full of stars. Win four medals and unlock new fish.",
  tags: ["Arcade", "Skill", "Casual"],
  status: "live",
  accent: "from-sky-300 via-cyan-500 to-indigo-700",
  best: "best",
};

export const page: GamePage = {
  heading: "Skyfin: tap to fly through the gaps",
  title: "Skyfin: Free One-Tap Flying Game",
  description: "Play Skyfin free in your browser. Tap to help a sky-fish swim up and slip through the gaps between floating spires. Win medals, unlock new fish and beat your best score. No download, no sign-up.",
  short: "Tap to swim up and slip through the gaps between floating rock spires. One life, one button.",
  summary: "Tap to swim up and slip through the gaps between floating rock spires. One life, one button.",
  genre: [
    "Arcade",
    "Skill",
    "Casual"
  ],
  keywords: [
    "skyfin",
    "one tap game",
    "tap to fly game",
    "flying fish game",
    "one button game",
    "games like flappy bird",
    "endless arcade game",
    "high score game",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Tap, click or press Space to swim up. Between taps the fish sinks.",
    "Steer through the gap between the upper and the lower spire. Every gap is one point.",
    "Touch a spire or fall into the clouds and the run is over.",
    "Reach 10, 25, 50 and 100 points for the Bronze, Silver, Gold and Crystal medals.",
    "Each of those scores also unlocks a new fish on the title screen.",
    "Press P or Escape to pause and M to switch the sound off."
  ],
  faq: [
    {
      q: "Is Skyfin free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Does Skyfin have levels?",
      a: "No. It is one endless run that slowly gets harder. Your best score is what counts."
    },
    {
      q: "How do I unlock the other fish?",
      a: "With your best score. Coral opens at 10 points, Sunny at 25, Nebula at 50 and Prism at 100."
    },
    {
      q: "Does it get harder?",
      a: "Yes. The gaps shrink and come faster, and after the first dozen some spires move up and down."
    },
    {
      q: "Is my best score saved?",
      a: "Yes, in your browser on this device, together with the number of runs and the fish you chose."
    }
  ],
  share: {
    alt: "Skyfin, a one-tap flying game with a sky-fish",
    title: "Skyfin",
    subtitle: "Swim the sky. Slip between the spires",
    badge: "One tap"
  }
};

export const seo: GameSeo = {
  kind: "one-tap arcade game",
  intro: [
    "Skyfin is a flying game with a single control. A small round fish swims through the open sky, and each tap gives it one stroke upwards. Floating rock spires come towards you in pairs, and you have to pass through the gap between them.",
    "A run starts gently, with wide gaps near the middle. Then the gaps get smaller and come faster, and some spires begin to drift up and down. Every 15 points the light changes, from day to dusk to a night with stars and northern lights, and on to the next morning.",
  ],
  features: [
    "One button: tap, click, Space, W or the up arrow",
    "Four medals at 10, 25, 50 and 100 points",
    "Five fish, four of them unlocked by your best score",
    "A sky that moves through day, dusk, night and dawn",
    "Pause at any time, with a countdown before you fly on",
    "Sound effects with a mute button",
  ],
  tips: [
    "Tap in a steady rhythm instead of in bursts.",
    "Aim a little below the middle of the gap, because the next tap takes you up.",
    "Look at the next gap, not at the fish.",
    "When the next gap is lower, just wait. Falling is quicker than it looks.",
    "In front of a moving spire, watch which way it goes before you line up.",
  ],
  faq: [
    { q: "Are the spires the same in every run?", a: "No. Each run is different, but a gap is never out of reach of the one before it." },
    { q: "What happens when I switch tabs?", a: "The game pauses by itself. When you come back, press Resume and a short countdown starts." },
  ],
};

export const guide: GameGuide = {
  heading: "How to get past 25 points in Skyfin",
  paragraphs: [
    "Many runs end because of one tap too many. Each tap gives the same upward speed, however fast the fish was falling, so there is no need to panic when it drops quickly: one tap always catches it. Let it sink until it is just under the middle of the gap, tap once, and you pass through with room above and below.",
    "From about a dozen points on, some spires move. Their gap swings slowly up and down, so do not aim at where it is now but at where it will be when you get there. If a low gap follows a high one, stop tapping as soon as your tail is clear of the first spire, because the way down takes time.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "flappy bird flap fly flying fish tap one button endless jump high score sky wings";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 10_000;
