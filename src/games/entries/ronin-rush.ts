import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 79;

export const game: GameEntry = {
  slug: "ronin-rush",
  title: "Ronin Rush",
  tagline: "Outrun the rooftops. Outsmart the Oni.",
  description:
    "Sprint across the rooftops of old Japan with a blade in your hand and a scarf in the wind. Jump spikes and gaps, slide under gates, dash straight through walls, and double jump along the blue sky gems. Then a giant Oni mask fills the sky: dodge its attacks, or send its own fireballs back to break it. Five difficulties, three painted landscapes, a boss mode and five outfits to earn.",
  tags: ["Arcade", "Action", "Casual"],
  status: "live",
  accent: "from-amber-200 via-red-500 to-stone-900",
  best: "bests.*", // meters, on each difficulty
};

export const page: GamePage = {
  heading: "Ronin Rush: the endless rooftop runner",
  title: "Ronin Rush: Free Endless Ninja Runner Game Online",
  description: "Play Ronin Rush free in your browser: jump, slide and dash across the rooftops of old Japan, chain perfect coin trails and turn an Oni's fireballs back on it. Five difficulties and a boss mode. Works on phones. No download, no sign-up.",
  short: "Jump, slide and dash across the rooftops of old Japan and beat the Oni in your way.",
  summary: "An endless rooftop runner: jump, slide and dash past traps, follow the coins and reflect the fireballs of the Oni.",
  genre: [
    "Arcade",
    "Action",
    "Endless"
  ],
  keywords: [
    "ronin rush",
    "ninja runner game",
    "endless runner",
    "samurai game",
    "rooftop running game",
    "side scrolling runner",
    "jump and slide game",
    "boss battle runner",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Pick one of five difficulties and press Start run. Your ronin runs by itself, and the mark above each obstacle shows the move it needs.",
    "Jump with Space, W or the up arrow, or tap the screen. Jump again in the air to cross wide gaps and reach the blue sky gems.",
    "Slide with S or the down arrow, or the Slide button, to pass under gates and high blades. In the air it makes you dive.",
    "Dash with Shift, D or the right arrow, or the Dash button, to smash walls, wheels, spikes and blades.",
    "When the Oni appears, dash into its red fireballs to send them back, and slide under its blue attacks. Every diamond beside its name is one more hit.",
    "Press F or tap Focus to slow time for a moment. Coins, gems and reflected fireballs charge it again."
  ],
  faq: [
    {
      q: "Is Ronin Rush free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up. Every outfit is earned by playing."
    },
    {
      q: "Can I play it on a phone?",
      a: "Yes. Tap anywhere to jump, and use the buttons for Slide, Dash and Focus. It works upright or sideways."
    },
    {
      q: "Which difficulty should I pick?",
      a: "Easiest is the slowest and starts you with a shield. Each step up runs faster and puts the obstacles closer together in time, up to Difficult."
    },
    {
      q: "What counts as my score?",
      a: "The meters you ran. Each difficulty keeps its own best, and your longest normal run on any of them is the one on your profile. Oni Rush has bests of its own."
    },
    {
      q: "Is my progress saved?",
      a: "Yes. Best runs, coins, gems and outfits are kept in your browser, and in your account when you sign in."
    }
  ],
  share: {
    alt: "Ronin Rush, a ronin with a red scarf sprinting over the rooftops of old Japan",
    title: "Ronin Rush",
    subtitle: "Outrun the rooftops. Outsmart the Oni.",
    badge: "Free endless runner"
  }
};

export const seo: GameSeo = {
  kind: "endless rooftop runner",
  intro: [
    "Ronin Rush is a side-scrolling endless runner set on the tiled rooftops of old Japan. Your ronin never stops running, so all you decide is when to jump, slide and dash. The run gets faster with every meter, and it ends at the first trap you miss without a shield.",
    "Between the traps an Oni, a floating demon mask, takes over the sky. You can dodge until it gives up, but a well-timed dash turns its fireballs around, and two or three of them break the mask. After each fight the scenery changes: Petal Shrine at sunset, Moonlit Keep in the snow, and the ink-washed Mist Valley.",
  ],
  features: [
    "Five difficulties, from Easiest with a shield to start with, up to Difficult",
    "Spikes, wheels, blades, gates, walls, gaps and wide chasms, each with its own best move",
    "Sky routes: three blue gems in a row, and each one gives you another jump in the air",
    "Oni fights that you win by reflecting fireballs",
    "Oni Rush, a boss mode with one fight after another",
    "Focus, which slows time to half speed when a stretch gets tight",
    "Perfect coin trails to chain, and a shield for every 12 trail coins",
    "Five outfits to unlock in the Dojo",
  ],
  tips: [
    "Follow the coins. They trace the safe line past every obstacle, and all five in a trail make it perfect.",
    "Save your dash. It takes about a second to come back, less after it smashes something, and a red wall can't be passed without it.",
    "Double jump late, near the top of the first jump, to get across a wide chasm.",
    "Slide in the air when you jumped too early. You drop straight down and are ready for the next gate.",
    "Against the Oni, wait until the fireball is almost on you, then dash. Never dash into a blue attack: slide.",
    "Keep Focus for an Oni fight. Reflected fireballs charge it again quickly.",
  ],
  faq: [
    { q: "How do I get a shield in Ronin Rush?", a: "Pick up 12 trail coins, or defeat an Oni. The shield takes one hit for you. On Easiest you also start with one." },
    { q: "How do I unlock the outfits?", a: "Glacier needs 30 coins, Sunblade a chain of 4 perfect trails, Jade spirit one defeated Oni, and Eclipse 9 sky gems. Crimson is yours from the start. Choose them in the Dojo." },
  ],
};

export const guide: GameGuide = {
  heading: "How to run farther in Ronin Rush",
  paragraphs: [
    "Read the marks, not the traps. Every obstacle carries a sign for the move it needs: an arrow up to jump, two arrows for a double jump, an arrow down to slide, and a red double arrow to dash. Look at the next sign while you are still landing, and you always know what comes. Most runs end because of a hurried second move, so let one finish before you start the next.",
    "Your dash is the strongest tool and the easiest to waste. It breaks spikes, wheels and blades too, but the red walls leave you no other way, so jump whatever you can jump and keep the dash ready. Coins matter for more than outfits: 12 of them make a shield, and a shield is one free mistake. In an Oni fight, count the diamonds. The first two Oni need two reflected fireballs and every third one needs three.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "ninja samurai shinobi katana sword japan japanese runner running run endless infinite jump slide dash dodge obstacle rooftop roof parkour vector subway surfers temple run geometry dash demon yokai boss side scroller sidescroller ink reflex reflexes";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 1_000_000;
