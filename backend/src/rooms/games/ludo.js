// Ludo online. The rules are the game's own (../rules/ is copied from public/ by `npm run gen:games`).
// A step is { die }, { die, token } when only one move is possible, or { token }. `settled`: no person is in the race
// any more, so the rest is placed as they stand.
import E from "../rules/ludo/engine.cjs";

/** The seats at the board for 2, 3 and 4 players, as in public/ludo/game.js: two sit opposite each other. */
const TABLES = { 2: [0, 2], 3: [0, 1, 2], 4: [0, 1, 2, 3] };
const seats = (g) => g.tokens.flatMap((t, s) => (t ? [s] : []));
const LEVEL = "normal";

export const ludo = {
  max: 4,
  options: (o) => ({ length: o.length === "quick" ? "quick" : "classic", bots: [0, 1, 2].includes(o.bots) ? o.bots : 0 }),
  start: ({ chairs, options }) => E.fresh({ seats: TABLES[chairs], quick: options.length === "quick" }),
  turn: (g) => (g.over ? [] : [seats(g).indexOf(g.turn)]),
  act(g, who, move, { person }) {
    const step = {}, all = seats(g);
    let token = move?.token;
    if (!g.die) {
      if (move?.roll !== true) return null;
      const r = E.roll(g);
      step.die = r.die;
      if (r.burnt || r.stuck || E.choices(g).length > 1) return step;
      token = E.choices(g)[0];
    }
    const m = Number.isInteger(token) ? E.move(g, token) : null;
    if (!m) return null;
    Object.assign(step, { token, steps: m.from < 0 ? 1 : m.to - m.from, hits: m.hits.length });
    if (m.finished && !g.over && !E.playing(g).some((s) => person(all.indexOf(s)))) { E.settle(g); step.settled = true; }
    return step;
  },
  auto: (g, who, random) => (g.die ? { token: E.think(g, LEVEL, random) } : { roll: true }),
  view: (g) => g,
  /** Place by chair, 0 is the winner. */
  over: (g) => (g.over ? seats(g).map((s) => g.places.indexOf(s)) : null),
  /** How long the step takes on the screens, about: the die, then the pawn square by square. */
  pause: (s) => (s.die ? 800 : 0) + (s.token === undefined ? (s.die ? 300 : 0) : 200 + s.steps * 160 + (s.hits ? 1200 : 0)),
  time: () => 25_000,
  intro: 1500,
};
