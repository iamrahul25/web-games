// The save, in this browser. Signed in on oolo.live, it follows the player through GS.sync (/shared/gshell.js), so playing on two
// devices adds up: coins, XP and the career numbers are counted per copy of the save, the ladder and records only go up, what was
// bought or won stays, and the newest choices win. Settings, homework, the running streak and the adaptive bot stay on the device.
import { MISSIONS, PENS, PATTERNS, TRAILS, DESKS, CAPS, xpFor, TITLES } from './data.js';

const KEY = 'pen-fight-v1', START = 60, SYNC = globalThis.GS?.sync ? globalThis.GS.sync('pen-fight') : null;
/** Rungs the site knows as levels. The ladder itself never ends. */
export const RUNGS = 50;
const fresh = () => ({
  name: 'You', coins: START, xp: 0, level: 1, rung: 1, bestSurvival: 0, streak: 0, bestStreak: 0,
  pens: ['nila'], pen: 'nila', looks: {}, patterns: ['plain', 'name'], trails: ['none', 'blue'], trail: 'blue', desks: ['bench'], desk: 'bench',
  adaptive: { skill: 0.3, rounds: 0, run: 0 }, missions: [], bestOf: 3, seenHelp: false,
  set: { sound: true, vibrate: true, gfx: 'auto', guide: true },
  stats: { matches: 0, wins: 0, kos: 0, flicks: 0 },
  // for the site: stars for each rung, how many are open, the last one played, and the best Survival run
  stars: {}, unlocked: 1, last: 1, endless: 0,
  // for the account: this copy of the save, every copy's counters, and when the choices were made
  me: '', copies: {}, chose: 0,
});
const stored = () => { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s && typeof s === 'object' && !Array.isArray(s) ? s : null; } catch { return null; } };

export const save = (() => {
  const d = fresh(), s = stored(); if (!s) return d;
  const m = { ...d, ...s };
  for (const k of ['set', 'stats', 'adaptive', 'looks', 'stars', 'copies']) m[k] = { ...d[k], ...(s[k] && typeof s[k] === 'object' ? s[k] : {}) };
  for (const k of ['pens', 'patterns', 'trails', 'desks']) m[k] = [...new Set([...d[k], ...(Array.isArray(s[k]) ? s[k] : [])])];
  if (!Array.isArray(m.missions)) m.missions = [];
  if (!m.pens.includes(m.pen)) m.pen = 'nila';
  return m;
})();

// ---------- the account ----------
const toLevel = (l) => { let n = 0; for (let i = 1; i < l; i++) n += xpFor(i); return n; }; // XP it took to reach a level
const SUMS = [ // counter in the form (coins can fall, so they have two), what it is now, and how to set it
  [['e', 's'], () => save.coins, (n) => { save.coins = n; }],
  ['x', () => toLevel(save.level) + save.xp, (n) => { let l = 1; while (n >= xpFor(l)) { n -= xpFor(l); l++; } save.level = l; save.xp = n; }],
  ...[['m', 'matches'], ['w', 'wins'], ['k', 'kos'], ['f', 'flicks']].map(([c, k]) => [c, () => save.stats[k], (n) => { save.stats[k] = n; }]),
];
const sum = (k) => Object.values(save.copies).reduce((n, c) => n + (c[k] || 0), 0);
const total = (k) => (typeof k === 'string' ? sum(k) : START + sum(k[0]) - sum(k[1]));
/** Puts what changed since the last save on this copy's counters. */
function book() {
  if (!save.me) save.me = (globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/[^A-Za-z0-9]/g, '').slice(0, 24);
  const mine = (save.copies[save.me] ||= {});
  for (const [k, get] of SUMS) {
    const by = Math.round(get()) - total(k), key = typeof k === 'string' ? k : by > 0 ? k[0] : k[1];
    if (by > 0 || (by && typeof k !== 'string')) mine[key] = (mine[key] || 0) + Math.abs(by);
  }
}
const hex = (c) => String(c || '').replace('#', '');
/** The player's choices as the account keeps them: a short text for each pen that was restyled. */
export function choices() {
  const v = { pen: save.pen, name: save.name, trail: save.trail, desk: save.desk, bestOf: save.bestOf };
  for (const [id, l] of Object.entries(save.looks)) v['look.' + id] = [l.capPos || 'tail', l.pattern || 'plain', hex(l.body), hex(l.cap)].join();
  return v;
}
function choose(v) {
  if (save.pens.includes(v.pen)) save.pen = v.pen;
  if (typeof v.name === 'string' && v.name.trim()) save.name = v.name.trim().slice(0, 10);
  if (save.trails.includes(v.trail)) save.trail = v.trail;
  if (save.desks.includes(v.desk)) save.desk = v.desk;
  if ([1, 3, 5].includes(v.bestOf)) save.bestOf = v.bestOf;
  save.looks = {};
  for (const p of PENS) {
    const t = v['look.' + p.id]; if (typeof t !== 'string') continue;
    const [capPos, pattern, body, cap] = t.split(','), l = {}, colour = (c) => /^[0-9a-f]{6}$/i.test(c || '');
    if (CAPS.some((c) => c.id === capPos)) l.capPos = capPos;
    if (save.patterns.includes(pattern)) l.pattern = pattern;
    if (colour(body)) l.body = '#' + body; if (colour(cap)) l.cap = '#' + cap;
    save.looks[p.id] = l;
  }
}
const SHELVES = [['pen', 'pens', PENS], ['pattern', 'patterns', PATTERNS], ['trail', 'trails', TRAILS], ['desk', 'desks', DESKS]];
const FREE = fresh();
export function form() {
  const max = {}, put = (k, n) => { if (n > 0) max[k] = Math.round(n); };
  put('rung', save.rung - 1); put('survival', save.bestSurvival); put('streak', save.bestStreak);
  const f = {
    max, has: SHELVES.flatMap(([k, shelf]) => save[shelf].filter((id) => !FREE[shelf].includes(id)).map((id) => `${k}:${id}`)),
    cnt: Object.fromEntries(Object.entries(save.copies).filter(([, c]) => Object.keys(c).length)),
  };
  if (save.chose) f.pick = { at: save.chose, v: choices() };
  return f;
}
/** Takes in what the player's account knows. */
export function absorb(f) {
  if (!f) return;
  book();
  for (const [id, c] of Object.entries(f.cnt || {})) { const q = (save.copies[id] ||= {}); for (const [k, n] of Object.entries(c)) q[k] = Math.max(q[k] || 0, n); }
  for (const [k, , set] of SUMS) set(Math.max(0, total(k)));
  for (const h of f.has || []) for (const [k, shelf, list] of SHELVES) { const id = h.slice(k.length + 1); if (h.startsWith(k + ':') && list.some((x) => x.id === id) && !save[shelf].includes(id)) save[shelf].push(id); }
  const m = f.max || {};
  save.rung = Math.max(save.rung, (m.rung || 0) + 1); save.bestSurvival = Math.max(save.bestSurvival, m.survival || 0); save.bestStreak = Math.max(save.bestStreak, m.streak || 0);
  if (f.pick && f.pick.at > save.chose) { save.chose = f.pick.at; choose(f.pick.v); }
  known = JSON.stringify(choices());
}
let known = ''; // the choices as last saved: when they differ, the player just made a new one
export function store() {
  book();
  const now = JSON.stringify(choices()); if (now !== known) { known = now; save.chose = Date.now(); }
  save.unlocked = Math.min(RUNGS, save.rung); save.endless = save.bestSurvival;
  for (const [k, n] of Object.entries(stored()?.stars || {})) save.stars[k] = Math.max(save.stars[k] || 0, +n || 0); // the site puts stars from the account in here too
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* storage blocked or full */ }
  SYNC?.put(form());
}
/** Calls back after the account's copy came in while the game is open. */
export const onAccount = (fn) => SYNC?.on((f) => { absorb(f); store(); fn(); });

/** Most flicks in a won ladder match that still earn the third star. */
export const PAR = 7;
/** One star for the win, one for losing no round, one for few flicks. */
export const starsFor = (lost, flicks) => 1 + (lost === 0) + (flicks <= PAR);

export const lookOf = (id = save.pen) => ({ capPos: 'tail', pattern: 'plain', tag: save.name, ...save.looks[id] });
export const title = (level = save.level) => TITLES[Math.min(TITLES.length - 1, Math.floor((level - 1) / 2))];

export function fillMissions() {
  while (save.missions.length < 3) {
    const used = new Set(save.missions.map((m) => m.t));
    const free = MISSIONS.filter((m) => !used.has(m.t) && m.t !== save.lastMission);
    const m = free[Math.floor(Math.random() * free.length)];
    const n = m.n[Math.floor(Math.random() * m.n.length)];
    save.missions.push({ t: m.t, n, have: 0, pay: m.pay * n, text: m.text.replace('{n}', n).replace(/1 (matches|rounds|pens|times)/, (_, w) => `1 ${{ matches: 'match', rounds: 'round', pens: 'pen', times: 'time' }[w]}`) });
  }
}

/** Count progress; returns missions finished by it. Finished ones are replaced straight away. */
export function progress(counts) {
  const done = [];
  for (const m of save.missions) if (counts[m.t]) { m.have = Math.min(m.n, m.have + counts[m.t]); if (m.have >= m.n) done.push(m); }
  for (const m of done) { save.coins += m.pay; save.lastMission = m.t; save.missions.splice(save.missions.indexOf(m), 1); }
  fillMissions();
  return done;
}
/** Add XP; returns coins earned from level-ups (0 if none). */
export function addXp(n) {
  save.xp += n; let bonus = 0;
  while (save.xp >= xpFor(save.level)) { save.xp -= xpFor(save.level); save.level++; bonus += 40 + save.level * 5; }
  save.coins += bonus;
  return bonus;
}
export const nextPen = () => PENS.find((p) => p.cost && !save.pens.includes(p.id));
known = JSON.stringify(choices()); absorb(SYNC?.get()); fillMissions();
