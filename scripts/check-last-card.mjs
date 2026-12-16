// Checks the Last Card rules, then plays whole rounds between bots to see that every round ends, no card is ever lost
// and the harder bots really win more.
//   node scripts/check-last-card.mjs
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const E = createRequire(import.meta.url)("../public/last-card/engine.js");
const { CARDS, WILD } = E;

/** Repeatable random numbers. */
function seeded(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const [RED, YELLOW, GREEN, BLUE] = [0, 1, 2, 3];
const find = (c, v, n = 0) => CARDS.map((k, i) => i).filter((i) => CARDS[i].c === c && CARDS[i].v === v)[n];
/** A round with these hands and this card turned up; everything else is in the deck. */
function table(hands, up, more = {}) {
  const used = new Set([...hands.flat(), up]);
  const g = E.fresh({ players: hands.length }, seeded(1));
  const deck = CARDS.map((_, i) => i).filter((i) => !used.has(i));
  return Object.assign(g, { hands: hands.map((h) => h.slice()), pile: [up], deck, colour: CARDS[up].c, turn: 0 }, more);
}
const all = (g) => [...g.hands.flat(), ...g.deck, ...g.pile].sort((a, b) => a - b);

// the deck
assert.equal(CARDS.length, 108);
assert.equal(CARDS.filter((c) => c.c === WILD).length, 8);
assert.equal(CARDS.filter((c) => c.v === "0").length, 4);
assert.equal(CARDS.filter((c) => c.v === "7").length, 8);
assert.equal(CARDS.reduce((s, c) => s + c.pts, 0), 1240);

const r5 = find(RED, "5"), r7 = find(RED, "7"), b5 = find(BLUE, "5"), b7 = find(BLUE, "7"), g1 = find(GREEN, "1"), y1 = find(YELLOW, "1");
const spare = [find(GREEN, "2"), find(GREEN, "3"), find(GREEN, "4")];
const others = [[y1, spare[0]], [find(YELLOW, "2"), spare[1]], [find(YELLOW, "3"), spare[2]]];

// matching by colour or number
{
  const g = table([[r7, b5, g1, find(WILD, "wild")], ...others], r5);
  assert.deepEqual(E.options(g), [r7, b5, find(WILD, "wild")]);
  assert.equal(E.play(g, g1, GREEN), null, "a card that doesn't match is refused");
  assert.equal(E.play(g, find(WILD, "wild")), null, "a wild card needs a colour");
  const e = E.play(g, find(WILD, "wild"), GREEN);
  assert.deepEqual([e.colour, g.colour, g.turn], [GREEN, GREEN, 1]);
}
// skip and reverse
{
  const g = table([[find(RED, "skip"), b7, g1], ...others], r5);
  assert.equal(E.play(g, find(RED, "skip")).skipped, 1);
  assert.equal(g.turn, 2);
  const h = table([[find(RED, "turn"), b7, g1], ...others], r5);
  assert.equal(E.play(h, find(RED, "turn")).turned, true);
  assert.deepEqual([h.dir, h.turn], [-1, 3]);
}
// draw two without stacking: the next player takes them and misses a turn
{
  const g = table([[find(RED, "plus2"), b7, g1], ...others], r5, { stack: false });
  const e = E.play(g, find(RED, "plus2"));
  assert.deepEqual([e.take.seat, e.take.cards.length, g.hands[1].length, g.turn, g.owed], [1, 2, 4, 2, 0]);
}
// stacking: +2 on +2, +4 on either, and never +2 on +4
{
  const g = table([[find(RED, "plus2"), b7, g1], [find(BLUE, "plus2"), y1, r7], [find(WILD, "plus4"), find(GREEN, "plus2"), spare[1]], [find(YELLOW, "plus2"), spare[2], find(RED, "9")]], r5);
  assert.equal(E.play(g, find(RED, "plus2")).owed, 2);
  assert.deepEqual(E.options(g), [find(BLUE, "plus2")], "only a draw card may answer, not any red card");
  assert.equal(E.play(g, find(BLUE, "plus2")).owed, 4);
  assert.equal(E.play(g, find(WILD, "plus4"), YELLOW).owed, 8);
  assert.deepEqual(E.options(g), []);
  const e = E.draw(g);
  assert.deepEqual([e.owed, e.cards.length, e.ends, g.turn, g.owed, g.hands[3].length], [8, 8, true, 0, 0, 11]);
}
// drawing: a card that fits may be played at once, and nothing else
{
  const g = table([[b7, g1], ...others], r5);
  g.deck.push(r7);
  const e = E.draw(g);
  assert.deepEqual([e.ends, g.turn, g.drawn, E.options(g)], [false, 0, r7, [r7]]);
  assert.equal(E.draw(g), null, "only one card per turn");
  assert.ok(E.keep(g));
  assert.deepEqual([g.turn, g.drawn, E.keep(g)], [1, -1, false]);
  const h = table([[b7, g1], ...others], r5);
  h.deck.push(find(GREEN, "9"));
  assert.equal(E.draw(h).ends, true, "a card that doesn't fit ends the turn");
}
// the last card call
{
  const g = table([[r7, b5], ...others], r5);
  assert.equal(E.call(g, 0), true);
  E.play(g, r7);
  assert.equal(E.caught(g, 0), null, "called in time");
  const h = table([[r7, b5], ...others], r5);
  E.play(h, r7);
  assert.ok(E.exposed(h, 0));
  assert.equal(E.caught(h, 0).cards.length, 2);
  assert.equal(h.hands[0].length, 3);
  assert.equal(E.call(h, 0), false, "too many cards to call");
}
// a 7 swaps hands with the player you choose, when that rule is on
{
  const deal = (more) => table([[r7, b5, g1], ...others], r5, more);
  const plain = deal({});
  assert.equal(E.play(plain, r7).moves, null, "off unless chosen");
  const g = deal({ swap: true });
  g.lacks[2] = [1, 0, 0, 0];
  for (const bad of [undefined, 0, 4, -1]) assert.equal(E.play(g, r7, RED, Math.random, bad), null, "a 7 needs someone else to swap with");
  assert.equal(g.hands[0].length, 3, "a refused card stays in the hand");
  assert.equal(E.play(g, r7, RED, Math.random, 2).moves.length, 2);
  assert.deepEqual([g.hands[0], g.hands[2], g.hands[1], g.hands[3]], [others[1], [b5, g1], others[0], others[2]]);
  assert.deepEqual([g.turn, g.lacks[0], g.lacks[2]], [1, [1, 0, 0, 0], [0, 0, 0, 0]]);
}
// a 0 passes every hand on, the way play is going
for (const dir of [1, -1]) {
  const r0 = find(RED, "0"), g = table([[r0, b5, g1], ...others], r5, { rotate: true, dir });
  const was = [[b5, g1], ...others];
  assert.equal(E.play(g, r0).moves.length, 4);
  was.forEach((h, s) => assert.deepEqual(g.hands[(s + dir + 4) % 4], h));
  assert.equal(g.turn, dir > 0 ? 1 : 3);
}
// a single card that changes hands needs no call, and going out on a 7 or a 0 simply wins
{
  const g = table([[r7, b5], ...others], r5, { swap: true });
  E.play(g, r7, RED, Math.random, 1);
  assert.deepEqual([g.hands[1], E.exposed(g, 1), E.exposed(g, 0)], [[b5], false, false]);
  for (const id of [r7, find(RED, "0")]) {
    const h = table([[id], ...others], r5, { swap: true, rotate: true });
    const e = E.play(h, id);
    assert.deepEqual([e.won, e.moves, h.over, h.hands[0].length], [true, null, 0, 0]);
  }
}
// winning with a draw card still costs the next player
{
  const g = table([[find(RED, "plus2")], ...others], r5);
  const e = E.play(g, find(RED, "plus2"));
  assert.deepEqual([e.won, g.over, g.hands[1].length, g.owed], [true, 0, 4, 0]);
  assert.equal(E.points(g, "hard"), E.points(g, "easy") * 3);
  assert.deepEqual(E.options(g), []);
}
// an empty deck: the pile comes back, and with nothing left to take the turn still passes
{
  const g = table([[b7, g1], ...others], r5);
  g.pile = [...g.deck, r5];
  g.deck = [];
  const n = g.pile.length;
  assert.equal(E.draw(g, seeded(3)).shuffled, true);
  assert.equal(g.deck.length + g.pile.length + 1, n);
  const h = table([[b7, g1], ...others], r5, { deck: [] });
  const e = E.draw(h);
  assert.deepEqual([e.cards.length, e.ends, h.turn], [0, true, 1]);
}

// whole rounds
function round(levels, opts, rnd) {
  const g = E.fresh({ players: levels.length, ...opts }, rnd);
  let turns = 0;
  while (g.over < 0) {
    const seat = g.turn, m = E.think(g, levels[seat], rnd);
    if (m.act === "play") assert.ok(E.play(g, m.id, m.colour, rnd, m.other), "bots only play what is allowed");
    else assert.ok(m.act === "draw" ? E.draw(g, rnd) : E.keep(g));
    if (E.exposed(g, seat)) {
      if (rnd() > E.FORGETS[levels[seat]]) E.call(g, seat);
      else E.caught(g, seat, rnd);
    }
    if (!(turns++ % 40)) assert.deepEqual(all(g), CARDS.map((_, i) => i), "every card is somewhere, once");
    assert.ok(turns < 5000, "the round ends");
  }
  return { g, turns };
}
const mid = (l) => l.sort((a, b) => a - b)[l.length >> 1];
for (const players of [4, 5]) {
  for (const [stack, swap, rotate] of [[true, false, false], [false, false, false], [true, true, false], [true, false, true], [true, true, true]]) {
    const rnd = seeded(players * 10 + stack), turns = [], pts = [], wins = Array(players).fill(0);
    for (let i = 0; i < 2000; i++) {
      const r = round(Array(players).fill("normal"), { stack, swap, rotate }, rnd);
      turns.push(r.turns);
      pts.push(E.points(r.g, "easy"));
      wins[r.g.over]++;
    }
    assert.ok(Math.max(...wins) / Math.min(...wins) < 1.35, "no seat has an edge");
    console.log(`${players} players, stacking ${stack ? "on " : "off"}${swap ? ", 7 swaps" : ""}${rotate ? ", 0 rotates" : ""}: median ${mid(turns)} turns (longest ${Math.max(...turns)}), ${mid(pts)} points`);
  }
}
const share = (a, b, opts = {}) => {
  const rnd = seeded(77);
  let won = 0;
  for (let i = 0; i < 6000; i++) {
    const at = i % 4;
    if (round([0, 1, 2, 3].map((s) => (s === at ? a : b)), opts, rnd).g.over === at) won++;
  }
  return won / 60;
};
const [ne, hn, he] = [share("normal", "easy"), share("hard", "normal"), share("hard", "easy")];
console.log(`One against three at a table of four (25% is even): normal among easy ${ne.toFixed(1)}%, hard among normal ${hn.toFixed(1)}%, hard among easy ${he.toFixed(1)}%`);
assert.ok(ne > 27 && hn > 25.5 && he > ne, "harder bots win more");
const both = { swap: true, rotate: true };
const [sn, sh] = [share("normal", "easy", both), share("hard", "easy", both)];
console.log(`The same with swaps and rotation on: normal among easy ${sn.toFixed(1)}%, hard among easy ${sh.toFixed(1)}%`);
assert.ok(sn > 27 && sh > 27, "harder bots use the swaps better");
