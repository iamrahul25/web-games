import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 56;

export const game: GameEntry = {
  slug: "rink-rush",
  title: "Rink Rush",
  tagline: "Fast air hockey on ice. Beat the bots.",
  description:
    "Fast air hockey on a glossy ice rink against bots that get sharper tier by tier: Rookie, Pro, Ace, Elite and Legend, from easy to insane. 25 career matches, each first to a target score, plus quick matches at any difficulty. Bank shots, speed readouts and slow-motion match points.",
  tags: ["Arcade", "Sports", "Physics"],
  status: "live",
  accent: "from-sky-300 via-blue-500 to-orange-500",
  levels: 25,
};

export const page: GamePage = {
  heading: "Rink Rush: fast air hockey on ice against bots",
  title: "Rink Rush: Air Hockey Game Online vs Bots",
  description: "A fast air hockey game on a glossy ice rink. Take on 25 bot opponents in a career across five tiers, Rookie, Pro, Ace, Elite and Legend, from easy to insane, each match played first to a target score. Or set up a quick match at any difficulty, first to 3, 5, 7 or 10. Bank shots, speed readouts, slow-motion match points and an On Fire streak. Free in your browser.",
  short: "Fast air hockey on ice. Beat 25 bots across five tiers from Rookie to Legend, or play a quick match.",
  summary: "Fast air hockey on ice. Beat 25 bots across five tiers from Rookie to Legend, or play a quick match.",
  genre: [
    "Arcade",
    "Sports",
    "Action"
  ],
  keywords: [
    "air hockey",
    "air hockey game",
    "hockey game online",
    "ice hockey game",
    "air hockey vs computer",
    "2D sports game",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Move your mallet with the mouse, your finger or the arrow keys. It stays on your half of the table, the left side (the bottom when you play upright).",
    "Hit the puck into the goal on the far side. The first to reach the match's target score wins.",
    "Swing through the puck for a hard shot. The faster your mallet moves, the faster the puck flies; your speed shows in km/h.",
    "Bounce shots off the side rails to get past the bot's mallet, and stay between the puck and your goal when you defend.",
    "Career: five tiers of five bots, Easy, Medium, Hard, Very hard and Insane. Win a match to unlock the next one. Let in fewer goals for more stars.",
    "On a phone, turn it sideways: the game goes full screen in landscape. You can also choose to play upright."
  ],
  faq: [
    {
      q: "Is Rink Rush free?",
      a: "Yes. Rink Rush is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many difficulty levels are there?",
      a: "Five: Easy (Rookie), Medium (Pro), Hard (Ace), Very hard (Elite) and Insane (Legend). Each career tier has five bots that get a little sharper, and each match has its own target score, from first to 3 up to first to 7."
    },
    {
      q: "Can I play on my phone?",
      a: "Yes. Turn your phone sideways and the game fills the screen in landscape. If you prefer, you can play upright with your goal at the bottom."
    },
    {
      q: "Does Rink Rush save my progress?",
      a: "Yes. Your unlocked matches, stars, wins and hardest shot are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Rink Rush: fast air hockey on ice against bots",
    title: "Rink Rush",
    subtitle: "Fast air hockey on ice. Beat 25 bots across five tiers, from Rookie to Legend.",
    badge: "Free air hockey game"
  }
};

export const seo: GameSeo = {
  kind: "air hockey sports game",
  intro: [
    "Rink Rush is air hockey on an ice rink. You hold the mallet on the left half of the table, a bot holds the right, and a rubber puck glides between you with almost no friction. Hit it into the bot's goal before it gets one past you. Every match is played to a target score, and the first to reach it wins.",
    "The bots come in five tiers. Rookies are slow to react and hit softly, so they are a good place to learn. Pros read straight shots, Aces predict bounces off the rails and aim for the corners of your goal, Elites play bank shots, and Legends move fast, react almost at once and shoot at full power. The career has five bots in each tier, with targets from first to 3 up to first to 7, and the fifth bot of each tier is a boss.",
  ],
  features: [
    "25 career matches across five bot tiers: Rookie (easy), Pro (medium), Ace (hard), Elite (very hard) and Legend (insane)",
    "Quick match against any tier, first to 3, 5, 7 or 10",
    "Fast, smooth puck physics with rail bounces, goal posts and shots up to 174 km/h",
    "Speed readouts, sparks, rail lights, goal lamps, slow-motion match points and an On Fire streak after two goals in a row",
    "Up to three stars per match for letting in few goals; your hardest shot is saved as a record",
    "Plays with mouse, touch or keyboard; full screen in landscape on phones, or upright if you prefer",
  ],
  tips: [
    "Swing through the middle of the puck. A glancing hit loses most of the power.",
    "When the puck is on the bot's side, wait in front of your goal rather than at the centre line.",
    "Bank shots off the top or bottom rail are hard to read, even for an Elite bot.",
    "Let a fast puck come to you: a still mallet in the right spot blocks better than a wild swing.",
    "For three stars on a boss match, play safe and keep the bot to one goal or none.",
  ],
  faq: [
    { q: "What kind of game is Rink Rush?", a: "It is an air hockey game, a fast two-player table sport, played here against computer opponents on an ice-rink table." },
    { q: "Is there a two-player mode?", a: "Not yet. Every match is against a bot, with five difficulty tiers to choose from." },
  ],
};

export const guide: GameGuide = {
  heading: "Working up the Rink Rush career",
  paragraphs: [
    "The career is 25 matches, five in each tier, ending every tier with a boss. Rookies give you time to learn how the puck comes off the rails. Pros punish straight shots, so from there on start using angles. Against Aces and Elites, a bank shot from an unexpected side scores more often than raw power.",
    "Quick match lets you practise against any tier, first to 3, 5, 7 or 10, without touching your career stars. It is the easiest way to learn a Legend's speed before you meet one with three stars on the line.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "sport";
