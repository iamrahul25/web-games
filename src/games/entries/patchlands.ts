import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 66;

export const game: GameEntry = {
  slug: "patchlands",
  title: "Patchlands",
  tagline: "Loop your thread. Claim the quilt.",
  description:
    "A land-grab game on a cutting mat. Steer a spool of thread out of your patch and loop back home to sew everything inside into your land. Cross a rival's loose thread and their whole patch comes apart, but yours can be snipped too. Eight to fourteen rivals at five levels, from sleepy Rookies to Masters, on Easy, Medium, Hard, Elite or Adaptive, with power-ups, sixteen fabrics and three mats.",
  tags: ["Arcade", "Action", "Strategy", "Casual"],
  status: "live",
  accent: "from-rose-300 via-amber-300 to-teal-500",
  levels: 5,
};

export const page: GamePage = {
  heading: "Patchlands: the land-grab game on a cutting mat",
  title: "Patchlands: Free Land Grab Game vs Bots",
  description: "Play Patchlands free in your browser: loop your thread to claim land, snip rivals before they get home and cover the mat in your fabric. Easy, Medium, Hard, Elite and Adaptive bots. Works on phones. No download, no sign-up.",
  short: "Loop your thread to claim land and snip rivals before they get home.",
  summary: "Loop your thread to claim land on a cutting mat, and snip rivals' threads before they get home.",
  genre: [
    "Arcade",
    "Action",
    "Strategy"
  ],
  keywords: [
    "patchlands",
    "land grab game",
    "territory game online",
    "games like paper io",
    "area capture game",
    "conquer land game",
    "io game with bots",
    "territory io game offline",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Steer with the mouse, the arrow keys or WASD. On a phone, drag anywhere. Your spool never stops moving.",
    "Leave your patch and thread trails behind you. Get back to your own land and everything inside the loop is yours.",
    "Cross a rival's thread while they are out and they come apart. Watch your own thread: they can do the same to you.",
    "Don't cross your own thread. Only on Easy is that safe.",
    "Pick up Zip for speed, Waxed thread that can't be snipped and Free swatches of instant land. Buttons unlock new fabrics.",
    "Hold 10% of the mat for one star, 20% for two and 40% for three, on each of the five difficulties."
  ],
  faq: [
    {
      q: "Is Patchlands free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Can I play it on a phone?",
      a: "Yes. Drag anywhere on the screen to steer. It works upright or sideways."
    },
    {
      q: "Am I playing against real people?",
      a: "No. The rivals are bots, so a game starts at once and you can pause whenever you like."
    },
    {
      q: "How do the difficulties differ?",
      a: "Easy has eight slow rivals, mostly Rookies. Medium has ten and Hard twelve quicker ones. Elite has fourteen, most of them Snippers and Masters who hunt your thread. The pips under a name show that rival's level, from one to five."
    },
    {
      q: "What does Adaptive mean?",
      a: "Adaptive rivals follow how you play. They remember how well you did from run to run, and new ones come in sharper while you are doing well or gentler after a bad run."
    },
    {
      q: "Can I just watch the bots play?",
      a: "Yes. Press Watch next to Play, pick how good your bot is and who it faces, and it plays in your place. Watched runs are only for fun: they earn no stars or buttons and don't count in your scores or stats."
    },
    {
      q: "Is my progress saved?",
      a: "Yes. Stars, best results, buttons and fabrics are kept in your browser, and in your account when you sign in."
    }
  ],
  share: {
    alt: "Patchlands, a land-grab game where spools of thread claim fabric on a cutting mat",
    title: "Patchlands",
    subtitle: "Loop your thread. Claim the quilt.",
    badge: "Free land-grab game"
  }
};

export const seo: GameSeo = {
  kind: "land-grab arena game",
  intro: [
    "Patchlands is a land-grab game set on a sewing table. You are a spool of thread with a small patch of fabric on a round cutting mat. Leave the patch and thread unwinds behind you. Get back home and everything inside the loop drops in as new fabric and stitches itself to your land.",
    "While you are out, that thread is your weak spot. If a rival crosses it, your whole patch comes apart. The same goes for them: snip a rival's thread and their land bursts into scraps and buttons. So every trip is a choice between a safe little bite and a big greedy loop.",
  ],
  features: [
    "Five difficulties: Easy, Medium, Hard, Elite and an Adaptive mode that follows how you play",
    "Rivals at five levels, Rookie to Master, with pips on their name tags so you know who you are facing",
    "Three stars to earn on each difficulty, for holding 10%, 20% and 40% of the mat",
    "Three power-ups: Zip for speed, Waxed thread that can't be snipped, and a Free swatch of instant land",
    "Sixteen fabrics, from gingham to houndstooth, unlocked with the buttons you collect, and three cutting mats",
    "A tape measure that shows your share, your best and the rivals just ahead and behind",
    "Mouse, keyboard or touch steering",
  ],
  tips: [
    "Take small loops along your own edge until you have room to breathe.",
    "Come home at a right angle. Running alongside your patch leaves your thread out for longer.",
    "Check the pips before you pick a fight: one pip is a Rookie, five is a Master.",
    "When the edges of the screen turn red, somebody is close to your thread. Turn for home.",
    "Land you take from a rival counts for you and against them, so loop through their patch when they are away.",
    "Thread and rim work together: hug the edge of the mat and the sliver beside it becomes yours too.",
  ],
  faq: [
    { q: "What happens if two spools bump into each other?", a: "Whoever is on their own land wins. If both are out, the one with the longer thread comes apart." },
    { q: "What is the golden thimble?", a: "The spool with the most land on the mat wears it, so you can always see who is in front." },
  ],
};

export const guide: GameGuide = {
  heading: "How to claim more land in Patchlands",
  paragraphs: [
    "Every trip is a bet. The longer your thread, the more land you close in, and the longer anyone can snip it. Early on, take many small bites right along your own edge: a shallow loop ten steps wide is nearly as good as a deep one and you are never far from home. Go deep only when you have looked around and nobody is near, or with waxed thread, which cannot be snipped until it wears off.",
    "Rivals are weakest when they are greedy. The pips under a name show a rival's level. Rookies and Stitchers wander a long way out and often miss you coming, so wait at the edge of their patch and cross the thread behind them. Tailors turn for home as soon as you move in, so cut off the short way back instead of chasing. Snippers and Masters come for your thread, and the best answer is to be standing on your own land when they arrive: on home ground, a head-on bump goes your way.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "paper io paperio paper.io splix io land territory territories area grab claim capture conquer zone line trail cut fabric cloth sewing sew stitch quilt patch patchwork thread spool needle scissors arena bots bot 3d";
