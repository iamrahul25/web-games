import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 78;

export const game: GameEntry = {
  slug: "orbital-pinball",
  title: "Orbital Pinball",
  tagline: "Three balls. One shot at Admiral.",
  description:
    "Fire a steel ball around a neon space station. Hit five star bumpers for multiball, loop the glowing ramp and keep the combo going with two quick flippers.",
  tags: ["Arcade", "3D", "Physics", "Skill"],
  status: "live",
  accent: "from-cyan-400 via-indigo-700 to-pink-600",
  best: "best",
};

export const page: GamePage = {
  heading: "Orbital Pinball, a 3D arcade game in space",
  title: "Orbital Pinball | Free 3D Space Pinball Online",
  description: "Play Orbital Pinball online. Flip a steel ball through the orbit ramp, finish missions for multiball and chase your high score on a 3D arcade table.",
  short: "Ride the orbit ramp and start multiball on a 3D space pinball table.",
  summary: "A space pinball game with three balls, two flippers and a ramp that works in both directions.",
  genre: [
    "Arcade",
    "Physics"
  ],
  keywords: [
    "orbital pinball",
    "3d pinball online",
    "space pinball",
    "arcade game"
  ],
  howTo: [
    "Hold Space or the Launch ball button to pull the spring back. Release to fire.",
    "Press A and D or the left and right arrows to flip. On touchscreens, tap either side.",
    "Hit the star bumpers five times to bring two more balls into play.",
    "Aim for the A, B and C lanes to raise your multiplier. Follow the active mission to keep scoring bonuses.",
    "Press P to pause. Your run ends when you drain your last ball."
  ],
  faq: [
    {
      q: "How do I earn extra balls?",
      a: "Score 30,000 points for the first extra ball and 125,000 for the second."
    },
    {
      q: "Can I play on my phone?",
      a: "Yes. Hold the launch button, then release it and use both thumbs to flip."
    },
    {
      q: "How does multiball work?",
      a: "The first mission and every other mission after it can add two balls. Your stock only drops when the last ball on the table drains."
    },
    {
      q: "Can I turn off the music?",
      a: "Yes. Open Settings to switch music and sound effects on or off independently."
    }
  ],
  share: {
    alt: "A silver pinball between star bumpers and a curved neon ramp",
    title: "Orbital Pinball",
    subtitle: "Three balls. One shot at Admiral.",
    badge: "3D arcade game"
  }
};

export const seo: GameSeo = {
  kind: "3D space pinball game",
  intro: [
    "A spring sends your ball up the right lane of a table suspended above a blue planet. The first job is to find the three pink star bumpers at the top. Each one counts toward your first multiball.",
    "The flippers are the only tools you need to control a shot. Catch the ball near a hinge, let it roll or strike it on the move to find a different line up the table.",
  ],
  features: [
    "A raised two-way orbit and a covered tunnel",
    "Five repeating missions with increasing targets",
    "Three starting balls and two score-based extras",
    "Multiball and timed hit combos",
    "Five pilot ranks and six achievements",
    "Keyboard and multitouch flippers",
  ],
  tips: [
    "Try a different spring charge if your launch keeps finding the same lane.",
    "Leave the far flipper down while the ball rolls along the opposite side.",
    "Shoot through the spinner beneath the lowest bumper for a quick score.",
    "The early ball saver can return one quick drain.",
    "Try the left orbit, then the right, then the left again.",
  ],
  faq: [
    { q: "What do the letters above the bumpers mean?", a: "Light all three lanes to earn a bonus and increase your multiplier." },
    { q: "What is the highest rank?", a: "Admiral unlocks at 250,000 points." },
  ],
};

export const guide: GameGuide = {
  heading: "How to keep a rally going in Orbital Pinball",
  paragraphs: [
    "Watch the ball as it comes out of a side lane. Raise the near flipper early to slow it down. A brief release lets it roll toward the tip for a new angle.",
    "During multiball, focus on the ball closest to the drain. The star bumpers often keep the other balls busy while you line up your next shot.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "pinball endless high score space cadet 3d arcade flippers bumpers multiball windows xp";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 500_000_000;

/** The save also holds the best score of the day and of the week. Every score is a multiple of this (backend/src/routes/leaderboard.js). */
export const periodBest = 50;
