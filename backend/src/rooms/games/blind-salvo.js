// Blind Salvo online. The rules are the game's own (../rules/ is copied from public/ by `npm run gen:games`).
// First both players place their fleets, at the same time: a move is { fleet: [{ x, y, rot, flip }] }. Then they take
// turns: { wid, x, y, dir }. Nobody is ever sent where the other fleet lies: see hide() and hideShot() in pack.js.
import { BOARDS, boardById, WEAPONS } from "../rules/blind-salvo/boards.js";
import { think } from "../rules/blind-salvo/brain.js";
import { fleetFits, makeTerrain, Match, randomFleet } from "../rules/blind-salvo/engine.js";
import { hide, hideShot, pack, unpack } from "../rules/blind-salvo/pack.js";

/** How well the bot shoots that stands in for a player: Medium. */
const SKILL = 0.3;
const whole = (n, max) => Number.isInteger(n) && n >= 0 && n < max;

/** A fleet from a page: every ship once, in one piece, on free water. */
function cleanFleet(board, terrain, fleet) {
  if (!Array.isArray(fleet) || fleet.length !== board.fleet.length) return null;
  const places = [];
  for (const p of fleet) {
    if (!p || !whole(p.x, board.w) || !whole(p.y, board.h) || !whole(p.rot, 4)) return null;
    places.push({ x: p.x, y: p.y, rot: p.rot, flip: p.flip === true });
  }
  return fleetFits(board, terrain, places) ? places : null;
}

function shoot(g, move, random) {
  const board = boardById(g.board), W = typeof move?.wid === "string" && Object.hasOwn(board.arms, move.wid) && board.arms[move.wid];
  if (!W || !whole(move.x, board.w) || !whole(move.y, board.h)) return null;
  const dir = W.dirs ? move.dir : 0;
  if (!whole(dir, W.dirs || 1)) return null;
  const match = unpack(g.match, board, g.terrain, random), out = match.shoot(move.wid, move.x, move.y, dir);
  if (!out) return null;
  g.match = pack(match);
  return out;
}

export const blindSalvo = {
  max: 2,
  options: (o) => ({ board: BOARDS.some((b) => b.id === o.board) ? o.board : "open" }),
  start({ options, round, random }) {
    const board = boardById(options.board);
    return { board: board.id, terrain: makeTerrain(board, random), first: round % 2, fleets: [null, null], match: null };
  },
  turn: (g) => (!g.match ? [0, 1].filter((p) => !g.fleets[p]) : g.match.winner < 0 ? [g.match.turn] : []),
  act(g, who, move, { random }) {
    if (g.match) return shoot(g, move, random);
    const board = boardById(g.board), fleet = cleanFleet(board, g.terrain, move?.fleet);
    if (!fleet) return null;
    g.fleets[who] = fleet;
    if (g.fleets.some((f) => !f)) return { placed: who };
    g.match = pack(new Match(board, g.terrain, g.fleets, random, g.first));
    return { placed: who, battle: true };
  },
  auto(g, who, random) {
    const board = boardById(g.board);
    if (!g.match) {
      for (;;) { const fleet = randomFleet(board, g.terrain, random, 0.85); if (fleet) return { fleet }; }
    }
    const match = unpack(g.match, board, g.terrain, random), sea = match.seas[1 - who];
    return think(sea, sea.view(), Object.keys(board.arms).filter((id) => id !== "cannon" && match.ready(who, id)), SKILL, random);
  },
  view: (g, who) => ({
    board: g.board, terrain: g.terrain, first: g.first, placed: g.fleets.map(Boolean),
    fleets: g.fleets.map((f, p) => (p === who ? f : null)),
    match: g.match && hide(g.match, boardById(g.board), who),
  }),
  /** Every step brings the seas as they are after it, so the page has nothing to work out. */
  seen: (g, step, who) => ({ ...(step.shot ? hideShot(step, boardById(g.board), who) : step), match: g.match && hide(g.match, boardById(g.board), who) }),
  over: (g) => (g.match && g.match.winner >= 0 ? [0, 1].map((p) => (p === g.match.winner ? 0 : 1)) : null),
  /** About as long as main.js needs to show it. */
  pause(s) {
    if (!s.shot) return s.battle ? 1500 : 0;
    const W = WEAPONS[s.shot.wid], n = s.shot.events.length, hit = s.shot.events.some((e) => e.t === "hit");
    const flight = W.kind === "scan" ? 800 : W.stops ? 500 : 500 + n * 90;
    const after = { again: 500, mined: 1800, skip: 1200, erupt: 3000 };
    return 500 + flight + (hit ? 1150 : 620) + s.then.reduce((ms, t) => ms + (after[t.t] ?? 0), 0);
  },
  time: (g) => (g.match ? 45_000 : 120_000),
  intro: 600,
};
