import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 91;

export const game: GameEntry = {
  slug: "trickle",
  title: "Trickle",
  tagline: "Dig the sand. Roll every marble home.",
  description: "Dig tunnels through layered sand and let gravity do the rest. Every marble has to roll into the jar of its own color, past stone, sea urchins, fans, portals and dynamite. 250 levels in five sets, from Shore to Ember.",
  tags: [
    "Puzzle",
    "Physics",
    "Relaxing"
  ],
  status: "live",
  accent: "from-amber-200 via-orange-300 to-teal-600",
  levels: 250
};

export const page: GamePage = {
  heading: "Trickle: the sand digging marble puzzle",
  title: "Trickle: Free Sand Digging Marble Puzzle Online",
  description: "Play Trickle free in your browser. Dig tunnels in the sand and roll every marble into the jar of its color. 250 physics levels, 18 tools and traps, free undo and hints. Works on phones, tablets and computers. No download.",
  short: "Dig tunnels in the sand and roll marbles into their jars. 250 levels.",
  summary: "A physics puzzle: dig tunnels through sand so that every marble rolls into the jar of its own color.",
  genre: [
    "Puzzle",
    "Physics"
  ],
  keywords: [
    "trickle game",
    "sand digging game",
    "marble puzzle",
    "dig sand puzzle",
    "sand physics game",
    "color marble game",
    "relaxing puzzle game",
    "Oolo Games"
  ],
  howTo: [
    "Drag through the sand to dig a tunnel. Marbles roll down whatever you open.",
    "Bring every marble to the jar of its own color. One in the wrong jar ends the level.",
    "Dig away as little sand as you can: the less you move, the more stars you keep.",
    "Undo takes back a whole dig, up to 25 of them, and costs nothing.",
    "A hint draws the next step of a way that is known to work.",
    "On a keyboard: Z undoes, R restarts, H gives a hint, M turns the sound off and Esc goes back."
  ],
  faq: [
    {
      q: "Is Trickle free?",
      a: "Yes. All 250 levels are free in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How do I get three stars?",
      a: "Move less sand. The three stars next to the marble count show how many you still have while you dig."
    },
    {
      q: "Can I start with the harder levels?",
      a: "Yes. The first level of each of the five sets is open from the start, and a switch in the settings opens every level."
    },
    {
      q: "Is it playable if I can't tell the colors apart?",
      a: "Yes. Turn on Shapes on marbles in the settings and every color gets a shape of its own."
    },
    {
      q: "Is my progress saved?",
      a: "Yes, in your browser, and in your account when you sign in."
    }
  ],
  share: {
    alt: "Trickle, colored marbles rolling down a tunnel dug through layered sand",
    title: "Trickle",
    subtitle: "Dig the sand. Roll every marble home.",
    badge: "Free, 250 levels"
  }
};

export const seo: GameSeo = {
  kind: "sand digging marble puzzle",
  intro: [
    "Trickle is a quiet puzzle about sand and gravity. Pockets of colored marbles lie buried in a glass box, and jars wait at the bottom. You draw tunnels with a finger or the mouse, the marbles roll down them, and every single one has to end in the jar of its own color.",
    "The first levels are just sand. Then come planks and stone, pearls that take on the color of the first marble they touch, gates with keys, portals, rings that double your marbles, belts, dynamite, boulders and sliding doors. The later sets also limit how much you may dig, so tunnels have to be shared."
  ],
  features: [
    "250 levels in five sets of 50: Shore, Dune, Canyon, Moonlight and Ember",
    "18 tools and traps, each explained the first time it turns up",
    "Sand and marbles that behave the same way every time, so a good plan works twice",
    "Free undo for your last 25 digs, and hints as often as you like",
    "Shapes on marbles for players who can't rely on color",
    "Three graphics settings and a frame-rate cap to save battery",
    "The first level of every set is open from the start"
  ],
  tips: [
    "Look at the jars first. When two pockets have to cross, empty one completely before you dig for the other.",
    "Dig from the jar upward and open the pocket last. Nothing moves until you do.",
    "Slopes beat vertical shafts. A marble that falls fast bounces, and a bounce is how marbles end up in the wrong jar.",
    "Two pockets of the same color can share a tunnel. That is the easiest way to three stars.",
    "Give sea urchins plenty of room. The tunnel is wider than your finger, and one touch pops a marble.",
    "Coal may stay where it is. If a lump lies next to your marbles, dig around it."
  ],
  faq: [
    {
      q: "What happens to marbles that stay buried?",
      a: "The level isn't finished until every marble is home. Only coal may be left in the sand."
    },
    {
      q: "What do pearls do?",
      a: "They have no jar of their own. A pearl takes the color of the first colored marble that touches it and then belongs in that jar."
    },
    {
      q: "Is there a time limit?",
      a: "No. Take as long as you like between digs."
    }
  ]
};

export const guide: GameGuide = {
  heading: "How to dig a tunnel that works",
  paragraphs: [
    "Every pocket is sealed until you break into it, which means you can prepare everything in peace. Dig the lower part of the tunnel first, right down into the jar, and join it to the pocket at the very end. If the route has a flaw, you will usually see it before a marble is in danger. When you do lose one, take back the last dig instead of starting over: the sand and the marbles return exactly as they were.",
    "Stars depend only on the amount of sand you remove. A gentle S-curve that dodges a rock is cheap; a wide detour is not. The real savings come from sharing. Lead two pockets of one color into the same shaft, or let a second color use the upper half of an old tunnel and branch off just before the jar. Order matters here: fill the lower jar first, and close nothing off, because you can't put sand back."
  ]
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "sand, dig this, sand balls, where is my water, marble run, tunnel, beach, jars, sorting, gravity";
