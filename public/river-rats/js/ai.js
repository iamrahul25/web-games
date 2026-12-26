// The rivals' brains. They see only what a player at the table could see: their own cards, the board and the bets.
import { score, holeIndex } from './cards.js';
import { PREFLOP } from './preflop.js';
import { options } from './engine.js';

export const handRank = (h) => PREFLOP[holeIndex(h[0], h[1])];

const deck = new Uint8Array(52), mine = new Uint8Array(7), theirs = new Uint8Array(7);

// Chance of winning by dealing the rest of the hand many times.
// opps: [{ cap, ag }]. cap is the weakest share of hands they would have played, ag how often they have bet since.
export function equity(hole, board, opps, iters, rng) {
  let base = 0;
  for (let i = 0; i < 52; i++) if (i !== hole[0] && i !== hole[1] && !board.includes(i)) deck[base++] = i;
  const nb = board.length;
  mine[0] = hole[0]; mine[1] = hole[1];
  for (let i = 0; i < nb; i++) mine[2 + i] = theirs[2 + i] = board[i];
  let won = 0;
  for (let k = 0; k < iters; k++) {
    let n = base;
    const draw = () => { const j = Math.floor(rng() * n); const c = deck[j]; deck[j] = deck[--n]; deck[n] = c; return c; };
    const hands = [];
    for (const o of opps) {
      let a = 0, b = 0, best = -1;
      // Pick a hand this player would plausibly hold. More betting means more candidates and the best one kept.
      for (let c = 0; c <= Math.min(o.ag, 2); c++) {
        let x = 0, y = 0;
        for (let tries = 0; tries < 14; tries++) {
          const i = Math.floor(rng() * n); let j = Math.floor(rng() * (n - 1)); if (j >= i) j++;
          x = deck[i]; y = deck[j];
          if (PREFLOP[holeIndex(x, y)] <= o.cap) break;
        }
        if (o.ag === 0 || nb < 3) { a = x; b = y; break; }
        theirs[0] = x; theirs[1] = y;
        const s = score(theirs, 2 + nb);
        if (s > best) { best = s; a = x; b = y; }
      }
      hands.push(a, b);
      for (const c of [a, b]) { let j = 0; while (deck[j] !== c) j++; deck[j] = deck[--n]; deck[n] = c; }
    }
    for (let i = nb; i < 5; i++) mine[2 + i] = theirs[2 + i] = draw();
    const me = score(mine, 7);
    let share = 1;
    for (let o = 0; o < hands.length; o += 2) {
      theirs[0] = hands[o]; theirs[1] = hands[o + 1];
      const s = score(theirs, 7);
      if (s > me) { share = 0; break; }
      if (s === me) share++;
    }
    if (share) won += 1 / share;
  }
  return won / iters;
}

const CAPS = [1, 0.5, 0.26, 0.1];
const oppsOf = (t, i) => t.seats.filter((s, j) => j !== i && !s.out && !s.folded).map((s) => ({ cap: CAPS[s.pf], ag: s.ag }));

// The player's own win chance, against hands the rivals would plausibly hold.
export const heroOdds = (t, i, iters, rng) => equity(t.seats[i].hole, t.board, oppsOf(t, i), iters, rng);

const round = (x, bb) => { const u = bb >= 1000 ? 100 : bb >= 100 ? 10 : bb >= 20 ? 5 : 1; return Math.round(x / u) * u; };

// who: personality from RIVALS. skill: 0 (weak) to 1 (strong). Returns { type, to, bluff }.
export function decide(t, who, skill, rng) {
  const i = t.toAct, s = t.seats[i], o = options(t, i), n = t.seats.length;
  const pot = o.pot, bb = t.bb, opps = oppsOf(t, i);
  const others = t.seats.filter((x, j) => j !== i && !x.out && !x.folded);
  const eff = Math.min(s.stack + s.bet, Math.max(...others.map((x) => x.stack + x.bet)));
  const odds = o.toCall / (pot + o.toCall || 1);
  // How many players act after us on later streets: 0 is the best seat.
  let after = 0;
  for (let k = 1; k < n; k++) { const j = (i + k) % n; if (i === t.button) break; const x = t.seats[j]; if (!x.out && !x.folded) after++; if (j === t.button) break; }
  const late = after === 0 ? 1 : after === 1 ? 0.6 : 0;
  const pass = () => ({ type: o.canCheck ? 'check' : 'fold' });
  const call = () => ({ type: o.canCheck ? 'check' : 'call' });
  const raise = (to, bluff = false) => {
    if (!o.canRaise) return call();
    to = Math.max(o.minTo, round(to, bb));
    // Leaving a crumb behind makes no sense, so go all in.
    if (to > o.maxTo * 0.7) to = o.maxTo;
    return { type: 'raise', to, bluff };
  };
  // Weaker players misjudge their chances.
  const blur = (x) => Math.max(0, Math.min(1, x + (rng() + rng() - 1) * 0.34 * (1 - skill)));
  const iters = 160 + Math.round(240 * skill);

  if (t.street === 0) {
    const rank = handRank(s.hole), depth = eff / bb;
    // Everyone recognises aces. It is the middling hands that weak players misjudge.
    const p = Math.max(0, rank + (blur(rank) - rank) * Math.min(1, rank * 2.5));
    const alive = t.seats.filter((x) => !x.out).length;
    const short = alive <= 2 ? 2.1 : alive === 3 ? 1.55 : alive === 4 ? 1.2 : 1;
    const seat = 1 + skill * (late * 0.55 - (after >= 3 ? 0.25 : 0));
    const range = Math.min(0.85, who.loose * short * seat);
    if (t.raises === 0) {
      if (depth <= 9 && skill > 0.2) {
        if (p < range * (depth < 5 ? 1.15 : 0.85)) return raise(o.maxTo);
        return o.canCheck ? pass() : p < range && depth > 6 && rng() < who.sticky * 0.4 ? call() : pass();
      }
      const limpers = t.seats.filter((x) => x.pf === 1).length;
      const open = (2.3 + rng() * 0.9 + limpers) * bb;
      if (p < range * (0.3 + who.aggr * 0.6 + skill * 0.15)) return raise(open);
      if (late && !limpers && rng() < who.bluff * 0.6 * (0.4 + skill)) return raise(open, p > 0.55);
      if (o.canCheck) return pass();
      if (p < range * (1.1 - skill * 0.15)) return call();
      // The small blind is already half in.
      return o.toCall < bb && p < 0.75 && rng() < 0.6 ? call() : pass();
    }
    // Facing a raise.
    const cost = o.toCall / (eff || 1);
    if (p < (0.03 + who.aggr * 0.035) / t.raises ** 1.3 || (p < 0.12 && depth < 14 && p < range * 0.5)) {
      if (t.raises >= 4 || depth < 18) return raise(o.maxTo);
      return rng() < 0.12 ? call() : raise(t.currentBet * (2.7 + rng() * 0.6));
    }
    if (cost > 0.22) {
      const eq = blur(equity(s.hole, t.board, opps, iters, rng));
      return eq > odds + 0.05 - who.sticky * 0.09 ? call() : pass();
    }
    if (t.raises === 1 && late && rng() < who.bluff * 0.22 * (0.3 + skill)) return raise(t.currentBet * 3, p > 0.4);
    const cheap = 1 + Math.max(0, 0.3 - odds) * 2 + (s.bet >= bb ? 0.35 : 0);
    const stand = range * (0.42 + who.sticky * 0.4) * cheap / (t.raises >= 2 ? 2.4 : 1);
    return p < stand ? call() : pass();
  }

  const real = equity(s.hole, t.board, opps, iters, rng);
  const eq = blur(real), k = Math.min(opps.length, 5) - 1;
  const good = [0.6, 0.48, 0.41, 0.36, 0.33][k];
  const led = s.pf >= 2 || s.ag > 0;
  const lie = who.bluff * (0.45 + skill * 0.6) * [1, 0.45, 0.15, 0.05, 0][k] * (1 + late * 0.35) * (led ? 1.6 : 0.8);
  const drawing = t.street < 3 && real > 0.26 && real < 0.48;
  const weak = real < good * 0.72;
  const size = () => pot * (0.38 + rng() * 0.4 + (eq > good + 0.2 ? 0.15 * who.aggr : 0));

  if (o.canCheck) {
    if (eq > good) {
      if (eq > 0.9 && t.street < 3 && rng() < 0.2) return pass();
      if (rng() < 0.45 + who.aggr * 0.5) return raise(size());
      return pass();
    }
    if (rng() < lie * (drawing ? 1.7 : 1) * (t.street === 3 && real > 0.35 ? 0.3 : 1)) return raise(size(), weak);
    return pass();
  }
  if (eq > good + 0.2 && rng() < 0.35 + who.aggr * 0.55) return raise(t.currentBet + (pot + o.toCall) * (0.6 + rng() * 0.4));
  if (eq > odds + 0.045 - who.sticky * 0.11 - (drawing && t.street < 3 ? 0.04 : 0)) return call();
  if (o.canRaise && t.raises < 2 && s.stack > pot && rng() < lie * 0.28) return raise(t.currentBet + (pot + o.toCall) * 0.8, true);
  return pass();
}
