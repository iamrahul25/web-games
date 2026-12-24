import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 32;

export const game: GameEntry = {
  slug: "brick-breach",
  title: "Brick Breach",
  tagline: "Hit the gap, carve the wall.",
  description:
    "A satisfying brick-breaker: bounce the ball through a narrow gap into a channel carved in a giant wall, slip past the yellow keys and watch it carve through every brick. 30 levels.",
  tags: ["Arcade", "Brick breaker", "Satisfying"],
  status: "live",
  accent: "from-teal-300 via-rose-500 to-fuchsia-700",
  levels: 30,
};

export const page: GamePage = {
  heading: "Brick Breach: get the ball through the gap",
  title: "Brick Breach: Brick Breaker Through the Gap",
  description: "A brick-breaker with a twist. A giant wall of tiny bricks has a channel carved into it, shaped like a letter or number, with a narrow gap at the door. Bounce the ball through the gap, slip past the yellow key bricks and watch it carve lines through the whole wall. Split it with ×2 and ×3 boosters. 30 levels with narrower doors, roof hatches and trickier shapes. Free in your browser.",
  short: "Bounce the ball through a narrow gap into the wall and watch it carve through every brick. 30 levels.",
  summary: "Bounce the ball through a narrow gap into the wall and watch it carve through every brick. 30 levels.",
  genre: [
    "Arcade",
    "Brick breaker"
  ],
  keywords: [
    "brick breaker",
    "breakout game",
    "satisfying brick game",
    "ball through the gap",
    "arcade game",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Slide your finger (or mouse) to move the paddle, then tap to launch the ball.",
    "Aim for the narrow gap in the grey wall. The edge of the paddle sends the ball at a sharper angle.",
    "Follow the channel to the yellow key bricks. Once the ball is through, it smashes every brick it passes.",
    "Tap ×2 or ×3 to split every ball. They work best once a ball is inside the wall.",
    "Clear the whole wall without dropping a ball for 3 stars."
  ],
  faq: [
    {
      q: "Is Brick Breach free?",
      a: "Yes. Brick Breach is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels does Brick Breach have?",
      a: "30 levels. The doors get narrower, some open on the roof, and the channels take the shape of letters and numbers."
    },
    {
      q: "Why doesn't the ball bounce off the coloured bricks?",
      a: "In Brick Breach only the grey walls bounce the ball. Coloured bricks break as the ball passes through, so once it gets inside the wall it carves lines until everything is gone."
    },
    {
      q: "Does Brick Breach save my progress?",
      a: "Yes. Your stars and unlocked levels are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Brick Breach: get the ball through the gap",
    title: "Brick Breach",
    subtitle: "Bounce the ball through the gap and carve up the wall. 30 levels.",
    badge: "Free arcade game"
  }
};

export const seo: GameSeo = {
  kind: "satisfying brick-breaker",
  intro: [
    "Brick Breach is a brick-breaker with a twist. A giant wall of tiny bricks has a channel carved into it, shaped like a letter or a number, with a narrow gap at the door. Bounce the ball through the gap, past the yellow key bricks, and watch it carve lines through the whole wall.",
    "Getting in is the skill. Once the ball is through, it smashes every brick it passes for a very satisfying clear. Split it with ×2 and ×3 boosters, and take on narrower doors, roof hatches and trickier shapes across 30 levels.",
  ],
  features: [
    "30 levels with letter and number shaped channels",
    "Giant walls of tiny bricks that shatter in long lines",
    "×2 and ×3 ball-splitting boosters",
    "Narrow doors and roof hatches in later levels",
    "Smooth paddle control with touch or mouse",
  ],
  tips: [
    "Hit the ball with the edge of the paddle for a sharper angle into the narrow gap.",
    "Save ×2 and ×3 until a ball is inside the wall. Split balls inside do far more damage.",
    "Watch the ball's path out of the channel. Keep the paddle under where it will come back down.",
    "For three stars, focus on not dropping a ball rather than clearing fast.",
  ],
  faq: [
    { q: "What kind of game is Brick Breach?", a: "It is an arcade brick-breaker, a breakout-style game where you bounce a ball with a paddle to clear a wall of bricks." },
    { q: "What do ×2 and ×3 do?", a: "They split every ball on screen into two or three. They work best once a ball is already inside the wall." },
  ],
};

export const guide: GameGuide = {
  heading: "Getting the ball through the gap",
  paragraphs: [
    "Most brick breakers ask you to chip away from the outside. Here the grey wall blocks that, and the whole level hinges on one accurate shot. The paddle sets the angle: the centre sends the ball straight, the edges send it sideways.",
    "Be patient with the entry and greedy afterwards. Once inside, every brick in the ball's path breaks, so a split with ×2 or ×3 can clear large parts of the wall while you concentrate on catching what comes back out.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "breakout block";
