/*
 * Corner Pocket: the rules of 8 Ball (two players, or two teams of two), 9 Ball (two to four players) and Cutthroat
 * (three players). No page here. A shot is judged from what physics.js wrote down about it: the ball hit first, the
 * balls that went in, and whether a cushion was touched afterwards.
 */
(function (root) {
  'use strict';
  const GAMES = {
    eight: { name: '8 Ball', players: [2, 4] },
    nine: { name: '9 Ball', players: [2, 3, 4] },
    cut: { name: 'Cutthroat', players: [3] },
  };
  const FOULS = {
    scratch: 'The cue ball went in',
    miss: 'No ball was hit',
    wrong: 'Wrong ball hit first',
    rail: 'No ball reached a cushion',
    weak: 'The break was too soft',
  };
  const group = (id) => (id === 8 || !id ? null : id < 8 ? 'solid' : 'stripe');
  const owner = (id) => Math.floor((id - 1) / 5); // Cutthroat: 1-5, 6-10 and 11-15

  /** hand: 'head' (cue ball behind the head string), 'any' (anywhere) or '' (where it lies). */
  function create(game, n, first = 0) {
    return { game, n, turn: first % n, hand: 'head', broken: false, groups: [null, null], out: new Array(n).fill(false), over: null, shots: 0 };
  }
  const copy = (s) => Object.assign({}, s, { groups: s.groups.slice(), out: s.out.slice() });
  /** In 8 Ball with four, the players opposite each other are one team. Everywhere else everybody plays alone. */
  const team = (s, seat = s.turn) => (s.game === 'eight' ? seat % 2 : seat);

  /** The balls that may be hit first. ids: the numbered balls on the table. */
  function legal(s, ids) {
    if (s.game === 'nine') return ids.length ? [Math.min(...ids)] : [];
    if (s.game === 'cut' || !s.broken) return ids;
    const g = s.groups[team(s)];
    if (!g) { const open = ids.filter((i) => i !== 8); return open.length ? open : ids; }
    const mine = ids.filter((i) => group(i) === g);
    return mine.length ? mine : ids.filter((i) => i === 8);
  }
  /** The balls this player wants to see go in. */
  function wanted(s, ids) {
    if (s.game === 'nine') return ids;
    if (s.game === 'cut') return ids.filter((i) => owner(i) !== s.turn);
    return legal(s, ids);
  }
  /** The balls a seat still has to pot (8 Ball), or still has on the table (Cutthroat). */
  function left(s, seat, ids) {
    if (s.game === 'cut') return ids.filter((i) => owner(i) === seat);
    if (s.game === 'nine') return ids;
    const g = s.groups[team(s, seat)];
    if (!g) return [];
    const mine = ids.filter((i) => group(i) === g);
    return mine.length ? mine : ids.filter((i) => i === 8);
  }

  /**
   * Judge a shot and move the game on (s changes). before: the numbered balls on the table before it.
   * Returns { foul, again, spot: [balls that come back], pots, got: balls that counted, assigned, knocked: [seats out] }.
   */
  function judge(s, log, before) {
    const me = s.turn, my = team(s), breaking = !s.broken;
    const pots = log.potted.filter((i) => i), scratch = log.potted.includes(0);
    const after = before.filter((i) => !pots.includes(i));
    const ok = legal(s, before);
    const r = { foul: '', again: false, spot: [], pots, got: [], assigned: null, knocked: [], breaking };
    if (scratch) r.foul = 'scratch';
    else if (log.first < 0) r.foul = 'miss';
    else if (!ok.includes(log.first)) r.foul = 'wrong';
    else if (breaking && !pots.length && log.railed.size < 4) r.foul = 'weak';
    else if (!breaking && !pots.length && !log.rails) r.foul = 'rail';
    s.broken = true;
    s.shots++;

    if (s.game === 'eight') {
      if (pots.includes(8)) {
        if (breaking) r.spot.push(8);
        else {
          const won = !r.foul && ok.length === 1 && ok[0] === 8;
          s.over = { team: won ? my : 1 - my, why: won ? 'eight' : r.foul === 'scratch' ? 'eight-scratch' : 'eight-early' };
          if (won) r.got = [8];
          return r;
        }
      }
      const real = pots.filter((i) => i !== 8);
      if (!r.foul && !breaking && !s.groups[my] && real.length) {
        s.groups[my] = group(real[0]);
        s.groups[1 - my] = s.groups[my] === 'solid' ? 'stripe' : 'solid';
        r.assigned = s.groups[my];
      }
      r.got = real.filter((i) => !s.groups[my] || group(i) === s.groups[my]);
      r.again = !r.foul && (breaking ? pots.length > 0 : r.got.length > 0);
    } else if (s.game === 'nine') {
      if (pots.includes(9)) {
        if (!r.foul) { s.over = { team: me, why: breaking ? 'nine-break' : 'nine' }; r.got = pots; return r; }
        r.spot.push(9);
      }
      r.got = r.foul ? [] : pots;
      r.again = !r.foul && pots.length > 0;
    } else {
      r.got = pots.filter((i) => owner(i) !== me);
      if (r.foul) {
        // a foul gives every other player who is still in one of their balls back
        for (let k = 0; k < s.n; k++) {
          if (k === me || s.out[k]) continue;
          const gone = [];
          for (let i = k * 5 + 1; i <= k * 5 + 5; i++) if (!after.includes(i)) gone.push(i);
          if (gone.length) r.spot.push(gone[0]);
        }
      }
      const now = after.concat(r.spot);
      for (let k = 0; k < s.n; k++) if (!s.out[k] && !now.some((i) => owner(i) === k)) { s.out[k] = true; r.knocked.push(k); }
      const alive = s.out.map((o, k) => (o ? -1 : k)).filter((k) => k >= 0);
      if (alive.length <= 1) { s.over = { team: alive.length ? alive[0] : me, why: 'cut' }; return r; }
      r.again = !r.foul && r.got.length > 0 && !s.out[me];
    }
    if (!r.again) { do { s.turn = (s.turn + 1) % s.n; } while (s.out[s.turn]); }
    s.hand = r.foul ? 'any' : '';
    return r;
  }

  const api = { GAMES, FOULS, group, owner, create, copy, team, legal, wanted, left, judge };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PoolRules = api;
})(typeof self !== 'undefined' ? self : this);
