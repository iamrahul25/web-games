// No-limit Texas Hold'em rules. A table is plain data, so it can be saved at any moment and picked up again.
// deal() and act() change the table and return the list of things that happened, for the screen to play back.
import { shuffled, score, handName, bestFive } from './cards.js';

export function makeTable({ who, stack, sb, bb, button = 0 }) {
  return {
    seats: who.map((w) => ({ who: w, stack, out: false, hole: [], bet: 0, total: 0, folded: true, allin: false, acted: false, actedAt: 0, pf: 0, ag: 0 })),
    sb, bb, button, handNo: 0, deck: [], board: [], street: 0, currentBet: 0, minRaise: bb, toAct: -1, over: true, aggressor: -1, raises: 0, result: null,
  };
}

const step = (t, i, ok) => {
  const n = t.seats.length;
  for (let k = 1; k <= n; k++) { const j = (i + k) % n; if (ok(t.seats[j])) return j; }
  return -1;
};
const playing = (s) => !s.out && !s.folded;
const live = (s) => playing(s) && !s.allin;
export const potSize = (t) => t.seats.reduce((a, s) => a + s.total, 0);

function put(s, amt) {
  const a = Math.min(amt, s.stack);
  s.stack -= a; s.bet += a; s.total += a;
  if (s.stack === 0) s.allin = true;
  return a;
}

export function deal(t, rng) {
  const ev = [];
  for (const s of t.seats) {
    if (s.stack <= 0) s.out = true;
    Object.assign(s, { hole: [], bet: 0, total: 0, folded: s.out, allin: false, acted: false, actedAt: 0, pf: 0, ag: 0 });
  }
  const alive = t.seats.filter((s) => !s.out).length;
  if (alive < 2) throw new Error('Not enough players');
  t.handNo++;
  if (t.handNo > 1 || t.seats[t.button].out) t.button = step(t, t.button, (s) => !s.out);
  Object.assign(t, { deck: shuffled(rng), board: [], street: 0, over: false, aggressor: -1, raises: 0, result: null, minRaise: t.bb });
  const sb = alive === 2 ? t.button : step(t, t.button, (s) => !s.out);
  const bb = step(t, sb, (s) => !s.out);
  t.sbSeat = sb; t.bbSeat = bb;
  ev.push({ t: 'start', button: t.button });
  ev.push({ t: 'post', i: sb, amt: put(t.seats[sb], t.sb), kind: 'sb' });
  ev.push({ t: 'post', i: bb, amt: put(t.seats[bb], t.bb), kind: 'bb' });
  t.currentBet = t.bb;
  const order = [];
  for (let k = 0, i = t.button; k < alive; k++) { i = step(t, i, (s) => !s.out); order.push(i); }
  for (let r = 0; r < 2; r++) for (const i of order) t.seats[i].hole.push(t.deck.pop());
  ev.push({ t: 'deal', order });
  t.toAct = bb;
  advance(t, ev);
  return ev;
}

// What the player to act may do.
export function options(t, i = t.toAct) {
  const s = t.seats[i];
  const toCall = Math.min(t.currentBet - s.bet, s.stack);
  const others = t.seats.filter((o, j) => j !== i && live(o));
  const reopened = !s.acted || t.currentBet - s.actedAt >= t.minRaise;
  // Nobody can call more than the richest rival has left.
  const cap = Math.max(0, ...others.map((o) => o.bet + o.stack));
  const maxTo = Math.min(s.bet + s.stack, Math.max(cap, 0));
  const canRaise = reopened && others.length > 0 && s.stack > toCall && maxTo > t.currentBet;
  const minTo = Math.min(t.currentBet + t.minRaise, maxTo);
  return { toCall, canCheck: toCall === 0, canRaise, minTo, maxTo, allInTo: s.bet + s.stack, pot: potSize(t) };
}

export function act(t, a) {
  if (t.over) throw new Error('Hand is over');
  const ev = [], i = t.toAct, s = t.seats[i], o = options(t, i);
  let type = a.type;
  if (type === 'raise' && !o.canRaise) type = 'call';
  if (type === 'check' && !o.canCheck) type = 'fold';
  if (type === 'call' && o.canCheck) type = 'check';
  if (type === 'fold') {
    s.folded = true;
    ev.push({ t: 'act', i, kind: 'fold' });
  } else if (type === 'check') {
    ev.push({ t: 'act', i, kind: 'check' });
  } else if (type === 'call') {
    const amt = put(s, o.toCall);
    if (t.street === 0) s.pf = Math.max(s.pf, 1);
    ev.push({ t: 'act', i, kind: 'call', amt, allin: s.allin });
  } else if (type === 'raise') {
    const to = Math.round(Math.max(o.minTo, Math.min(o.maxTo, Number(a.to) || o.minTo)));
    const by = to - t.currentBet, first = t.currentBet === 0;
    const amt = put(s, to - s.bet);
    t.currentBet = to;
    if (by >= t.minRaise) t.minRaise = by;
    t.aggressor = i; t.raises++;
    if (t.street === 0) s.pf = Math.min(3, t.raises + 1); else s.ag++;
    ev.push({ t: 'act', i, kind: first ? 'bet' : 'raise', amt, to, allin: s.allin });
  } else throw new Error('Unknown action ' + a.type);
  s.acted = true; s.actedAt = t.currentBet;
  advance(t, ev);
  return ev;
}

const needs = (t, s) => live(s) && (!s.acted || s.bet < t.currentBet);

function roundDone(t) {
  const act = t.seats.filter(live);
  if (!act.length) return true;
  if (act.length === 1) {
    const most = Math.max(0, ...t.seats.filter((s) => playing(s) && s !== act[0]).map((s) => s.bet));
    if (act[0].bet >= most) return true;
  }
  return !act.some((s) => needs(t, s));
}

function advance(t, ev) {
  if (t.seats.filter(playing).length === 1) { refund(t, ev); ev.push({ t: 'collect' }); return finish(t, ev, false); }
  while (roundDone(t)) {
    refund(t, ev);
    ev.push({ t: 'collect' });
    if (t.street === 3) return finish(t, ev, true);
    if (t.seats.filter(live).length <= 1 && !ev.some((e) => e.t === 'reveal') && !t.shown) {
      t.shown = true;
      ev.push({ t: 'reveal', seats: t.seats.map((s, i) => i).filter((i) => playing(t.seats[i])), early: true });
    }
    t.street++;
    const cards = [];
    for (let k = t.street === 1 ? 3 : 1; k > 0; k--) cards.push(t.deck.pop());
    t.board.push(...cards);
    ev.push({ t: 'street', street: t.street, cards });
    for (const s of t.seats) { s.bet = 0; s.acted = false; s.actedAt = 0; }
    t.currentBet = 0; t.minRaise = t.bb; t.aggressor = -1; t.raises = 0;
    t.toAct = t.button;
  }
  t.toAct = step(t, t.toAct, (s) => needs(t, s));
}

// A bet nobody matched goes back to whoever made it.
function refund(t, ev) {
  let hi = 0, second = 0, who = -1;
  t.seats.forEach((s, i) => {
    if (s.bet > hi) { second = hi; hi = s.bet; who = i; } else if (s.bet > second) second = s.bet;
  });
  if (who < 0 || hi === second || t.seats[who].folded) return;
  const s = t.seats[who], back = hi - second;
  s.stack += back; s.bet -= back; s.total -= back; s.allin = false;
  ev.push({ t: 'refund', i: who, amt: back });
}

export function sidePots(t) {
  const levels = [...new Set(t.seats.filter(playing).map((s) => s.total))].sort((a, b) => a - b);
  const pots = [];
  let from = 0;
  for (const lv of levels) {
    let amt = 0;
    for (const s of t.seats) amt += Math.max(0, Math.min(s.total, lv) - from);
    pots.push({ amt, seats: t.seats.map((s, i) => i).filter((i) => playing(t.seats[i]) && t.seats[i].total >= lv) });
    from = lv;
  }
  // Chips from folded players above the last level stay in the last pot.
  const extra = t.seats.reduce((a, s) => a + Math.max(0, s.total - from), 0);
  if (extra) pots[pots.length - 1].amt += extra;
  return pots;
}

function finish(t, ev, showdown) {
  const pots = sidePots(t), n = t.seats.length;
  const scores = {};
  if (showdown) {
    const from = t.aggressor >= 0 ? t.aggressor : step(t, t.button, playing);
    const seats = [];
    for (let k = 0; k < n; k++) { const i = (from + k) % n; if (playing(t.seats[i])) seats.push(i); }
    for (const i of seats) scores[i] = score([...t.seats[i].hole, ...t.board]);
    if (!t.shown) ev.push({ t: 'reveal', seats });
  }
  const res = pots.map((p) => {
    let win = p.seats;
    if (showdown) { const best = Math.max(...p.seats.map((i) => scores[i])); win = p.seats.filter((i) => scores[i] === best); }
    // Odd chips go to the first winner left of the button.
    win = win.slice().sort((a, b) => ((a - t.button - 1 + n) % n) - ((b - t.button - 1 + n) % n));
    const each = Math.floor(p.amt / win.length);
    let odd = p.amt - each * win.length;
    const winners = win.map((i) => { const amt = each + (odd-- > 0 ? 1 : 0); t.seats[i].stack += amt; return { i, amt }; });
    return { amt: p.amt, winners, name: showdown ? handName(scores[win[0]]) : '', five: showdown ? bestFive([...t.seats[win[0]].hole, ...t.board]) : [], hand: showdown ? scores[win[0]] : 0 };
  });
  t.over = true; t.toAct = -1; t.shown = false;
  t.result = { pots: res, showdown, scores };
  for (const s of t.seats) s.bet = 0;
  ev.push({ t: 'win', pots: res, showdown });
}

// Marks players without chips as out and returns them, best finisher first.
// Players who bust in the same hand rank by the chips they put in, as they started with more.
export function bust(t) {
  const gone = t.seats.map((s, i) => i).filter((i) => !t.seats[i].out && t.seats[i].stack === 0);
  gone.sort((a, b) => t.seats[b].total - t.seats[a].total);
  for (const i of gone) t.seats[i].out = true;
  return gone;
}
