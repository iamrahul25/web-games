import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 53;

export const game: GameEntry = {
  slug: "dig-drop",
  title: "Dig & Drop",
  tagline: "Dig the sand. Sort the balls.",
  description:
    "A physics puzzle: dig tunnels through the sand so every coloured ball rolls into the matching jar. 50 levels from very easy to master.",
  tags: ["Puzzle", "Physics", "Brain"],
  status: "live",
  accent: "from-amber-300 via-orange-400 to-rose-500",
  levels: 50,
  react: true,
};

export const page: GamePage = {
  heading: "Dig & Drop: sand digging ball sort puzzle",
  title: "Dig & Drop: Sand Digging Ball Sort Puzzle",
  description: "Dig tunnels through the sand and guide every coloured ball into the matching jar. A free physics puzzle game with 50 levels from very easy to master. Play instantly in your browser.",
  short: "Dig the sand, sort the balls. 50 brain-teasing levels, free in your browser.",
  summary: "A physics puzzle game: dig tunnels in the sand so every coloured ball rolls into the matching jar.",
  genre: [
    "Puzzle",
    "Physics"
  ],
  keywords: [
    "dig and drop",
    "sand puzzle game",
    "ball sort puzzle",
    "physics puzzle",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Pick a level. Coloured balls sit in the sand, and jars of matching colours wait at the bottom.",
    "Drag your finger or mouse across the sand to dig a tunnel.",
    "Balls roll and fall through the tunnels you dig. Guide each ball into the jar of the same colour. A ball in the wrong jar ends the level.",
    "Get every ball into its jar to clear the level. Dig as little sand as possible to earn up to three stars.",
    "Stuck? Tap the hint button to see a path that works, or restart and try a new route."
  ],
  faq: [
    {
      q: "Is Dig & Drop free?",
      a: "Yes. Dig & Drop is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels does Dig & Drop have?",
      a: "There are 50 levels, from very easy to master. Each level unlocks the next."
    },
    {
      q: "Does Dig & Drop save my progress?",
      a: "Yes. Your stars and unlocked levels are saved in your browser on this device."
    },
    {
      q: "Can I play Dig & Drop on my phone?",
      a: "Yes. It works on phones, tablets and computers with touch or mouse."
    }
  ],
  share: {
    alt: "Dig & Drop — sand digging ball sort puzzle game",
    title: "Dig & Drop",
    subtitle: "Dig the sand. Sort the balls. 50 brain-teasing levels.",
    badge: "Free puzzle game"
  }
};

export const seo: GameSeo = {
  kind: "physics puzzle",
  intro: [
    "Dig & Drop is a sand-digging puzzle where gravity does the work. Each level starts with coloured balls resting in a bank of sand and matching jars waiting below. Your finger is the shovel: carve a tunnel and the balls roll, bounce and drop along the path you leave behind.",
    "The challenge is routing. Two colours often share the same slope, so a careless tunnel can send a red ball into the blue jar. Good runs use short, clean tunnels that split the colours apart at just the right moment.",
  ],
  features: [
    "50 hand-made levels, from very easy warm-ups to master puzzles",
    "Real ball physics: balls roll, bounce and pile up in the tunnels you dig",
    "Up to three stars per level for digging as little sand as possible",
    "Hint button that shows a path that works",
    "Plays with touch or mouse on phone, tablet and computer",
  ],
  tips: [
    "Look at where every ball will end up before you dig. The first cut often decides the whole level.",
    "Dig in short strokes. A small gap lets one ball through while the others wait.",
    "Use slopes rather than straight drops when you need a ball to travel sideways.",
    "For three stars, aim for the shortest tunnel that still works. Restart and try a tighter route once you know the solution.",
  ],
  faq: [
    { q: "What kind of game is Dig & Drop?", a: "It is a physics puzzle game, in the family of sand-digging and ball-sorting puzzles, where you dig tunnels so coloured balls roll into matching jars." },
    { q: "Is Dig & Drop good for kids?", a: "Yes. The early levels are simple enough for children, and there is no chat, no text input and no account." },
  ],
};

export const guide: GameGuide = {
  heading: "How to get three stars in Dig & Drop",
  paragraphs: [
    "Three stars go to the runs that move the least sand. That changes how you play: instead of clearing wide channels, you look for the one cut that starts a ball rolling and lets the slope do the rest.",
    "A good habit is to solve a level first and improve it second. Once you know which colour has to go first, restart and cut shorter lines in that order. If two colours keep mixing, send one all the way home before you open the path for the next.",
  ],
};
