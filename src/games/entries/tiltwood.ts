import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 54;

export const game: GameEntry = {
  slug: "tiltwood",
  title: "Tiltwood",
  tagline: "Tilt the board. Roll the marble home.",
  description:
    "A 3D wooden labyrinth: tilt the board with your phone, a joystick or the mouse and roll a steel marble past the holes into the glowing cup. Grab keys to lower gates, save checkpoints and glide over frost and moss across five worlds. 30 levels.",
  tags: ["Arcade", "Physics", "Relaxing"],
  status: "live",
  accent: "from-amber-200 via-orange-400 to-rose-500",
  levels: 30,
};

export const page: GamePage = {
  heading: "Tiltwood: tilt the board, roll the marble home",
  title: "Tiltwood: 3D Tilt Maze Marble Game",
  description: "A 3D wooden labyrinth with 30 levels. Tilt the board with your phone, a floating joystick, your mouse or the arrow keys and roll a steel marble past the holes into the glowing cup. Grab keys to lower golden gates, save checkpoints, glide over slippery frost and slow down on soft moss across five worlds, from Maple Morning to Ebony & Gold. Free in your browser.",
  short: "Tilt the wooden board and roll the marble past the holes into the glowing cup. 30 levels in 3D.",
  summary: "Tilt the wooden board and roll the marble past the holes into the glowing cup. 30 levels in 3D.",
  genre: [
    "Arcade",
    "Physics",
    "Relaxing"
  ],
  keywords: [
    "tilt maze",
    "labyrinth game",
    "marble maze",
    "ball maze game",
    "3D maze",
    "tilt game",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Tilt the board and the marble rolls downhill. On a phone, tilt the phone itself (Controls → Tilt) or drag anywhere on the board like a joystick.",
    "On a computer, drag on the board, use the arrow keys or WASD, or switch Controls to Mouse and just move the mouse over the board.",
    "Roll the marble into the glowing cup to finish the level. Holes swallow the marble and send it back to the start or your last checkpoint.",
    "Roll over a teal ring to save a checkpoint. Collect a key to lower the matching gate; with two keys, the silver one comes first.",
    "Frosted glass is slippery and green moss slows the marble right down.",
    "Earn a star for finishing, one for no falls and one for beating the par time. Stars unlock new marbles."
  ],
  faq: [
    {
      q: "Is Tiltwood free?",
      a: "Yes. Tiltwood is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Can I play by tilting my phone?",
      a: "Yes. Choose Use phone tilt on the start card, or tap Controls until it says Tilt. Tap the board at any time to level it to how you are holding the phone."
    },
    {
      q: "Does Tiltwood save my progress?",
      a: "Yes. Your stars, best times, unlocked levels and chosen marble are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Tiltwood: tilt the board, roll the marble home",
    title: "Tiltwood",
    subtitle: "Tilt the wooden board. Dodge the holes. Roll the marble home. 30 levels in 3D.",
    badge: "Free 3D tilt maze"
  }
};

export const seo: GameSeo = {
  kind: "3D tilt maze marble game",
  intro: [
    "Tiltwood is a wooden labyrinth in 3D. A steel marble sits on a lacquered board full of walls and holes, and the only way to move it is to tip the whole board. Lean it gently and the marble starts to roll; lean too far and it races past the corner and into a hole.",
    "Every level ends at a glowing cup. On the way there are holes to steer around, teal checkpoint rings, keys that lower golden gates, slippery frosted glass and patches of soft moss that slow the marble right down. The board is built and checked by a solver, so there is always a safe line through.",
  ],
  features: [
    "30 levels across five worlds: Maple Morning, Rosewood, Sage Grove, Twilight Walnut and Ebony & Gold",
    "Real 3D board with lighting, soft shadows and a marble that rolls, bounces off the walls and drops into the holes",
    "Four ways to play: tilt your phone, drag a floating joystick, move the mouse, or use the arrow keys",
    "Keys and gates, checkpoints, slippery frost and slow moss",
    "Three stars per level: finish, no falls, and beat the par time. Stars unlock new marbles",
    "Calm, generated music and soft wooden sound effects",
  ],
  tips: [
    "Small tilts win. Lean the board a little, let the marble pick up speed, then lean back the other way to stop it.",
    "Stop against a wall before a hole, then roll along the wall: the wall keeps your line straight.",
    "Use the moss to slow down and line up, and brake early before you reach frost.",
    "When a key is off to the side, take it first. The gate will not open without it.",
    "On a phone, tap the board to level it to however you are holding the phone.",
  ],
  faq: [
    { q: "What kind of game is Tiltwood?", a: "It is a tilt maze, also called a labyrinth or marble maze game: you tilt the board so a ball rolls through a maze without falling into the holes." },
    { q: "Can every level be finished?", a: "Yes. Each board is checked by a solver that keeps a safe route clear from the start, past every key, to the cup." },
  ],
};

export const guide: GameGuide = {
  heading: "Controlling the marble in Tiltwood",
  paragraphs: [
    "A real wooden labyrinth rewards gentle hands, and so does this one. The marble keeps its speed, so think about stopping before you start moving. Most falls happen just after a straight run, when there is not enough board left to brake.",
    "Pick the control that feels natural. Tilting a phone is the closest to the real toy, a floating joystick is the steadiest on a sofa or bus, and a mouse or arrow keys work well on a computer. You can switch and replay a level to beat its par time.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "maze ball balance";
