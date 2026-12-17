// Guesswork's rules, with no DOM. Works in Node (module.exports) and in the browser (self.GW).
(function (root) {
  'use strict';
  const LEN = 5, TRIES = 6;

  /** Marks each letter of guess against ans: 'c' right spot, 'p' elsewhere in the word, 'a' not in it (or used up). */
  function mark(guess, ans) {
    const out = Array(LEN).fill('a'), left = {};
    for (let i = 0; i < LEN; i++) { if (guess[i] === ans[i]) out[i] = 'c'; else left[ans[i]] = (left[ans[i]] || 0) + 1; }
    for (let i = 0; i < LEN; i++) if (out[i] !== 'c' && left[guess[i]] > 0) { out[i] = 'p'; left[guess[i]]--; }
    return out;
  }

  const ORD = ['1st', '2nd', '3rd', '4th', '5th'];
  /**
   * Hard mode: every hint already found must be used. A green letter stays where it is, and each letter that was
   * green or gold appears at least as many times as one earlier guess showed it. Returns what is missing, or ''.
   */
  function hardProblem(guess, rows, ans) {
    for (const row of rows) {
      const m = mark(row, ans), need = {};
      for (let i = 0; i < LEN; i++) if (m[i] === 'c' && guess[i] !== row[i]) return `${ORD[i]} letter must be ${row[i]}`;
      for (let i = 0; i < LEN; i++) if (m[i] !== 'a') need[row[i]] = (need[row[i]] || 0) + 1;
      for (const L in need) {
        let have = 0; for (const ch of guess) if (ch === L) have++;
        if (have < need[L]) return need[L] > 1 ? `Guess must use ${L} twice` : `Guess must contain ${L}`;
      }
    }
    return '';
  }

  /**
   * The answers in the fixed shuffled order the daily words follow: every player gets the same word on the same day,
   * and no word comes back until the whole list has been used.
   */
  function dailyOrder(count) {
    let a = 0x9e3779b9;
    const r = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const o = Array.from({ length: count }, (_, i) => i);
    for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
    return o;
  }
  /** Index into the answers of the word for a day (day 1 is 1 January 2026). */
  const dailyIndex = (order, day) => order[((day - 1) % order.length + order.length) % order.length];

  /** Day number of a date in its own time zone, counting 1 January 2026 as day 1. */
  function dayOf(d) { return Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(2026, 0, 1)) / 864e5) + 1; }

  /** Stars for a win: 3 for up to three guesses, 2 for four or five, 1 for six. */
  const starsFor = n => (n <= 3 ? 3 : n <= 5 ? 2 : 1);

  const GW = { LEN, TRIES, mark, hardProblem, dailyOrder, dailyIndex, dayOf, starsFor };
  if (typeof module !== 'undefined' && module.exports) module.exports = GW; else root.GW = GW;
})(typeof self !== 'undefined' ? self : this);
