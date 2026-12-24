import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 74;

export const game: GameEntry = {
  slug: "lumo-leap",
  title: "Lumo Leap",
  tagline: "Look both ways for ladybugs.",
  description:
    "Hop a little light spirit across a world built for giant bugs. Dodge ladybugs and haulers on the roads, ride lily pads and leaf boats over the rivers, and wait for the bells before you cross a millipede track. Don't stop for long: the Gloom creeps up from behind. Four worlds from a spring meadow to a mushroom midnight, five difficulties, power-ups, missions, and twelve Lumos to dress up.",
  tags: ["Arcade", "Action", "Casual", "3D"],
  status: "live",
  accent: "from-emerald-300 via-orange-400 to-indigo-800",
  best: "best.*", // rows, on each difficulty
};

export const page: GamePage = {
  heading: "Lumo Leap: the endless road-crossing game",
  title: "Lumo Leap: Free 3D Road Crossing Game Online",
  description: "Play Lumo Leap free in your browser: hop across bug highways, drifting rivers and express millipede tracks before the Gloom catches up. Five difficulties, four worlds, twelve characters. Works on phones. No download, no sign-up.",
  short: "Hop across bug roads, rivers and millipede tracks before the Gloom catches up.",
  summary: "An endless 3D road-crossing game: hop past giant bugs, ride lily pads and keep ahead of the Gloom.",
  genre: [
    "Arcade",
    "Action",
    "Endless"
  ],
  keywords: [
    "lumo leap",
    "road crossing game",
    "cross the road game",
    "endless hopping game",
    "lane crossing game",
    "3d arcade game",
    "river crossing game",
    "one tap game",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Tap the screen, or press the up arrow, W or Space, to hop forward.",
    "Swipe left, right or down, or use the arrow keys or A, S and D, to hop any other way.",
    "On a road, hop through the gaps between the bugs. On a river, land on the lily pads and leaf boats, and hop off before they drift out of the picture.",
    "When the bells beside a track glow, the Millipede Express is coming. Wait for it to pass.",
    "Keep moving. The Gloom follows you up the screen and ends the run when it reaches you.",
    "Pick up sparks to spend on Lumos, hats, colors and trails, and grab the bubble shield, spark magnet and slow time when you see them."
  ],
  faq: [
    {
      q: "Is Lumo Leap free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up. Sparks are earned by playing and are never sold."
    },
    {
      q: "Can I play it on a phone?",
      a: "Yes. Tap to hop forward and swipe to hop any other way. You can also turn on direction buttons in the settings. It works upright or sideways."
    },
    {
      q: "Which difficulty should I pick?",
      a: "Start on Easy, where the bugs are slow and the gaps are wide. Adaptive watches how you play and gets harder or gentler with you."
    },
    {
      q: "What counts as my score?",
      a: "The number of rows you crossed. Each difficulty keeps its own best, and your highest run on any of them is the one on your profile."
    },
    {
      q: "Is my progress saved?",
      a: "Yes. Sparks, Lumos, outfits, worlds and best scores are kept in your browser, and in your account when you sign in."
    }
  ],
  share: {
    alt: "Lumo Leap, a small green light spirit hopping between giant ladybugs on a road",
    title: "Lumo Leap",
    subtitle: "Look both ways for ladybugs.",
    badge: "Free road-crossing game"
  }
};

export const seo: GameSeo = {
  kind: "3D road-crossing arcade game",
  intro: [
    "Lumo Leap is an endless 3D hopping game. You guide a Lumo, a small light spirit, one row at a time across roads full of giant bugs, rivers with drifting lily pads, and the tracks of the Millipede Express. Every row you cross is a point, and one bonk, splash or missed bell ends the run.",
    "You can't wait forever for a perfect gap, because the Gloom is always climbing up behind you. The rows are new in every run, there is always a way through, and every 60 rows of a Journey you reach another world: Meadowrise, Lantern Dusk, Frostglow and Mushroom Midnight.",
  ],
  features: [
    "Endless rows of roads, rivers, tracks and gardens, different every time and always possible to cross",
    "Five difficulties: Easy, Medium, Hard, Elite, and Adaptive, which reads your play",
    "Four worlds with their own light, colors and music",
    "A bubble shield, a spark magnet and slow time to pick up on the way",
    "Close calls: slip past a bug by a whisker for an extra spark",
    "Twelve Lumos, nine hats, eight dyes and five trails to collect with sparks",
    "Three missions at a time and a daily gift that grows with your streak",
    "Tap and swipe on phones, the arrow keys or WASD on a computer",
  ],
  tips: [
    "Look two rows ahead before you hop, so you never land in a lane with nowhere to go next.",
    "Hop sideways in a garden while you wait. Standing still is how the Gloom catches you.",
    "On a river, hop toward the pad that is drifting back to the middle, not the one leaving the picture.",
    "When the bells start, stay put. The express takes about a second to pass.",
    "Save the bubble shield for a long road. It forgives one bug, one splash or one visit from the Gloom.",
    "Go for close calls only when the next row is clear, so you can hop straight on.",
  ],
  faq: [
    { q: "How do I get more sparks in Lumo Leap?", a: "Pick up the sparks on the rows, make close calls, finish missions and take the daily gift. Harder difficulties multiply what a run earns: one and a half times on Medium, twice on Hard and three times on Elite." },
    { q: "What is a second wind?", a: "Once per run, after at least 8 rows, you can pay 30 sparks to get up again on the nearest garden and carry on with the same score." },
  ],
};

export const guide: GameGuide = {
  heading: "How to cross more rows in Lumo Leap",
  paragraphs: [
    "Hop in short bursts. A garden is the only row where nothing can hit you, so use it to read the next few lanes: how fast the bugs are, which way they go, and where the pads on the river will be by the time you get there. Then cross the whole stretch in one go. Stopping halfway over a road is much riskier than waiting one more second in the grass.",
    "Use the sides, but not the edges. Hopping one step left or right often opens a gap that would take seconds to arrive on its own, and it keeps you moving while the Gloom climbs. Near the edge of a river you have only a moment before the current carries you off, so always ride toward the middle. If a run ends early, look at what caught you: bugs mean you hopped too soon, the Gloom means you waited too long.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "crossy road crossyroad frogger frog chicken cross crossing road street traffic lane lanes hop hopping jump jumper endless runner river log logs lily pad train rail animal bug bugs ladybug cute casual 3d one tap swipe high score";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 20_000;
