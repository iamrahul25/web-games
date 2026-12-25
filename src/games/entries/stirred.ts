import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 83;

export const game: GameEntry = {
  slug: "stirred",
  title: "Stirred",
  tagline: "Pour. Stir. Pretend you meant that.",
  description: "Match 50 paint colors by pouring from tubes and stirring the tin. The paint mixes the way real paint does: blue and yellow make green, black takes over, and white changes everything. No clock, as many tries as you like, and your best match counts.",
  tags: [
    "Puzzle",
    "Relaxing",
    "3D"
  ],
  status: "live",
  accent: "from-zinc-200 via-rose-300 to-sky-500",
  levels: 50
};

export const page: GamePage = {
  heading: "Stirred: the paint mixing game",
  title: "Stirred: Free Paint and Color Mixing Game Online",
  description: "Play Stirred free in your browser. Pour paint from up to seven tubes, stir it and match 50 colors. The paint mixes like the real thing, and every match gets a score out of 100. Phone, tablet and PC. No download.",
  short: "Pour, stir and match 50 colors with paint that mixes like the real thing.",
  summary: "A calm color matching puzzle in which the player pours paint from tubes and stirs it to match 50 target colors.",
  genre: [
    "Puzzle",
    "Casual",
    "Simulation"
  ],
  keywords: [
    "stirred",
    "paint mixing game",
    "color mixing game",
    "color matching game",
    "mix colors online",
    "relaxing puzzle",
    "paint simulator",
    "color theory game",
    "Oolo Games"
  ],
  howTo: [
    "Look at the target color, then hold a tube to pour. A quick tap lets one drop fall, and the longer you hold, the faster it flows.",
    "Press Stir. The paddle works by itself, or drag in the tin to stir by hand.",
    "Your color is compared with the target and gets a score up to 100. At 60 the next level opens.",
    "Read the hint under the score, then add more paint to the same tin or start with a clean one.",
    "On a keyboard, 1 to 7 pour, Space stirs, Z takes back a pour and Enter goes on."
  ],
  faq: [
    {
      q: "Is Stirred free?",
      a: "Yes. It runs in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How do I get all three drops on a level?",
      a: "Score 92 or more. 78 gives two drops and 60 gives one. Only your best score counts, so you can try as often as you like."
    },
    {
      q: "What if I can't match a color?",
      a: "After three tries the next level opens anyway. You can come back to the color whenever you want from the color wall."
    },
    {
      q: "Does it work on a phone?",
      a: "Yes, upright or sideways. The tubes sit right under your thumbs. It needs a browser with WebGL 2, which every current one has."
    },
    {
      q: "Is my progress saved?",
      a: "Yes, in your browser. When you sign in, your drops and best scores follow you to your other devices."
    }
  ],
  share: {
    alt: "Stirred, a tin of yellow and blue paint being stirred into green",
    title: "Stirred",
    subtitle: "Pour. Stir. Pretend you meant that.",
    badge: "Free paint mixing game"
  }
};

export const seo: GameSeo = {
  kind: "Paint mixing puzzle",
  intro: [
    "Stirred gives you a clean tin, a few tubes of paint and a color to match. You pour, you stir, and you watch streaks of yellow and blue turn into a green that is either exactly right or a little too dark. Then you get a score, a short hint and as many new tries as you want.",
    "The colors aren't mixed like light on a screen. Every tube absorbs and scatters light the way a real pigment does, so what you know about paint works here, and what you learn here works with real paint. A drop of black goes a long way, magenta and white make orchid, and white doesn't only make a color lighter: it makes it cooler too."
  ],
  features: [
    "50 colors to match in five sets, from Bubblegum to The last tin",
    "Paint that mixes like real pigments, drawn thick and glossy in 3D",
    "A score out of 100, based on how different two colors look to a person",
    "A hint after every try: what is missing, or what there is too much of",
    "Levels with a twist: match from memory, rescue a tin that already holds paint, or make do with a few pours",
    "Free mix with all seven tubes and no target",
    "No clock, no lives and no limit on tries"
  ],
  tips: [
    "Pour the lightest color first and add the strong ones in single drops. Black, blue and magenta take over quickly.",
    "Only the proportions count, not the amount. A small tin mixes exactly the same color as a full one.",
    "If a color is too dark, white helps, but it also washes the color out. A drop of the main color brings it back.",
    "Brown is a dark orange: start with red and yellow, then add a little black.",
    "Leave room in the tin. If the first stir is close, a few more drops are quicker than starting over.",
    "On a memory level, name the parts of the color for yourself before it hides: mostly white, some blue, a touch of black."
  ],
  faq: [
    {
      q: "Is there a time limit?",
      a: "No. On four levels the target hides after a few seconds and you mix from memory, but you can take all the time you want for that."
    },
    {
      q: "Can I just play with the paint?",
      a: "Yes. Free mix is at the end of the color wall: every tube, no target and no score."
    }
  ]
};

export const guide: GameGuide = {
  heading: "How to match any color in Stirred",
  paragraphs: [
    "Take the target apart before you pour. First decide how light it is, because that tells you how much white it needs, and pastels need far more than you expect: Bubblegum is seven parts white and one part red. Then find the main color, and only then ask what bends it. Coral leans to yellow, lavender needs a bit of red with the blue, and anything that looks dusty or muted has some black in it.",
    "Work in two stirs instead of one. Aim a little too light in the first, since a dark mix takes a lot of white to save and a light one needs only a drop. The score and the hint tell you what is missing, and Add more paint keeps the tin, so the second stir is a small correction. Once you are above 90 the last points come from single drops: tap a tube, don't hold it."
  ]
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "paint mixing color mixing colour mixing mix colours paint mixer color match colour match color sorting paint pour pouring stir can tin pigment art painting asmr satisfying calm relax palette bob ross kubelka munk i love hue color theory brush";
