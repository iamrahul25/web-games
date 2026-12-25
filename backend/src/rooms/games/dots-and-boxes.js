// Dots and Boxes online. The rules are the game's own (../rules/ is copied from public/ by `npm run gen:games`).
// A move is { edge } and so is the step, with how many boxes it closed. The chairs are the seats.
import E from "../rules/dots-and-boxes/engine.cjs";

const LEVEL = "medium";

export const dotsAndBoxes = {
  max: 4,
  options: (o) => ({ size: Object.hasOwn(E.SIZES, o.size) ? o.size : "medium", bots: [0, 1, 2].includes(o.bots) ? o.bots : 0 }),
  /** Whoever starts moves on by one with every game in the room. */
  start: ({ chairs, options, round }) => E.fresh({ w: E.SIZES[options.size], seats: Array.from({ length: chairs }, (_, i) => i), start: round }),
  turn: (g) => (g.over ? [] : [g.turn]),
  act(g, who, move) {
    const edge = move?.edge;
    if (!Number.isInteger(edge) || g.line[edge] !== 0) return null;
    return { edge, got: E.play(g, edge).got.length };
  },
  auto: (g, who, random) => ({ edge: E.think(g, LEVEL, random) }),
  view: (g) => g,
  /** Place by chair: how many have more boxes. Equal is a tie. */
  over: (g) => (g.over ? g.seats.map((s) => g.seats.filter((o) => g.score[o] > g.score[s]).length) : null),
  pause: (s) => (s.got > 1 ? 800 : s.got ? 570 : 200),
  time: () => 30_000,
  intro: 900,
};
