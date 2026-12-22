// The save, in this browser. Signed in on oolo.live, it follows the player through GS.sync (/shared/gshell.js), so playing on two
// devices adds up: coins, XP and the career numbers are counted per copy of the save, upgrades and records only go up, what was
// bought or won stays, and the newest choices win. Settings, ghosts, open missions and the adaptive bots stay on the device.
import { CARS, carById, LEVELS, MISSIONS, SPOILERS, STRIPES, TRACKS, trackById, dayKey, xpFor, UPGRADES, MAX_UP } from './data.js';
const KEY = 'full-send-racing-v1', START = 300, SYNC = globalThis.GS?.sync ? globalThis.GS.sync('full-send-racing') : null;
const defStyle = (id) => ({ paint: carById(id).paint, accent: '#f3efe4', stripe: id === 'comet' ? 'twin' : 'none', spoiler: carById(id).sp, rim: '#d9dde2', glow: '', flame: '#4aa8ff' });
const fresh = () => ({
  name: 'Driver', coins: START, xp: 0, level: 1, car: 'comet', cars: { comet: { up: {}, style: defStyle('comet') } },
  adapt: { skill: 0.28, races: 0 }, best: {}, wins: {}, rush: { best: 0, dist: 0 }, missions: [], tiers: {}, daily: 0, seen: {},
  next: { mode: 'race', track: 'valley', level: 'adaptive', laps: 3 },
  stats: { races: 0, wins: 0, podiums: 0, km: 0, near: 0, takedown: 0, drift: 0, air: 0, topV: 0, time: 0, earned: 0 },
  set: { steer: 'buttons', sens: 1, autoGas: true, swap: false, gfx: 'auto', sfx: 0.8, music: 0.5, vibrate: true, shake: true, units: 'km/h', cam: 0, fps: false, tier: null, scale: null },
  // for the site: stars for each track (1 is the first), how many are open, the last one raced, and the best Traffic Rush
  stars: {}, unlocked: 2, last: 1, endless: 0,
  // for the account: this copy of the save, every copy's counters, and when the choices were made
  me: '', copies: {}, chose: 0,
});
const stored = () => { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s && typeof s === 'object' && !Array.isArray(s) ? s : null; } catch { return null; } };
export const save = (() => {
  const d = fresh(), s = stored(); if (!s) return d;
  const m = { ...d, ...s }; for (const k of ['adapt', 'rush', 'next', 'stats', 'set', 'seen', 'best', 'wins', 'tiers', 'stars', 'copies']) m[k] = { ...d[k], ...(s[k] && typeof s[k] === 'object' ? s[k] : {}) };
  if (!Array.isArray(m.missions)) m.missions = []; m.cars = { ...d.cars, ...(m.cars && typeof m.cars === 'object' ? m.cars : {}) }; if (!m.cars[m.car]) m.car = 'comet';
  for (const k of Object.keys(m.best)) if (k.startsWith('daily') && k !== 'daily' + dayKey()) delete m.best[k]; // older daily circuits never come back
  return m;
})();

// ---------- the account ----------
const toLevel = (l) => { let n = 0; for (let i = 1; i < l; i++) n += xpFor(i); return n; }; // XP it took to reach a level
const st = save.stats, SUMS = [ // counter in the form (one that can also fall has two), what it is now, and how to set it
  [['e', 's'], () => save.coins, (n) => { save.coins = n; }], ['x', () => toLevel(save.level) + save.xp, (n) => { let l = 1; while (n >= xpFor(l)) { n -= xpFor(l); l++; } save.level = l; save.xp = n; }],
  ['k', () => st.km * 1000, (n) => { st.km = n / 1000; }], ...[['r', 'races'], ['w', 'wins'], ['p', 'podiums'], ['n', 'near'], ['t', 'takedown'], ['d', 'drift'], ['a', 'air'], ['o', 'earned']].map(([c, k]) => [c, () => st[k], (n) => { st[k] = n; }]),
];
const sum = (k) => Object.values(save.copies).reduce((n, c) => n + (c[k] || 0), 0), total = (k) => (typeof k === 'string' ? sum(k) : START + sum(k[0]) - sum(k[1]));
/** Puts what changed since the last save on this copy's counters. */
function book() {
  if (!save.me) save.me = (globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/[^A-Za-z0-9]/g, '').slice(0, 24);
  const mine = (save.copies[save.me] ||= {}), add = (k, n) => { mine[k] = (mine[k] || 0) + n; };
  for (const [k, get] of SUMS) { const by = Math.round(get()) - total(k); if (!by) continue; if (typeof k === 'string') { if (by > 0) add(k, by); } else if (by > 0) add(k[0], by); else add(k[1], -by); }
}
const LOOK = ['paint', 'accent', 'stripe', 'spoiler', 'rim', 'glow', 'flame'], pack = (s) => LOOK.map((k) => String(s[k] ?? '').replace('#', '')).join();
/** The player's choices as the account keeps them: a short text for each car that was restyled. */
export function choices() {
  const v = { car: save.car, name: save.name, track: save.next.track, bots: save.next.level, laps: save.next.laps };
  for (const [id, c] of Object.entries(save.cars)) { const t = pack({ ...defStyle(id), ...c.style }); if (t !== pack(defStyle(id))) v['look.' + id] = t; } return v;
}
function choose(v) {
  if (save.cars[v.car]) save.car = v.car; if (typeof v.name === 'string' && v.name.trim()) save.name = v.name.trim().slice(0, 14); if ([1, 2, 3, 5].includes(v.laps)) save.next.laps = v.laps;
  if (LEVELS.some((l) => l.id === v.bots)) save.next.level = v.bots; if (v.track === 'daily' || TRACKS.some((t) => t.id === v.track && t.lvl <= save.level)) save.next.track = v.track;
  for (const [id, c] of Object.entries(save.cars)) {
    const s = defStyle(id), t = v['look.' + id]; if (typeof t === 'string') t.split(',').forEach((x, i) => { const k = LOOK[i]; if (k === 'stripe' ? STRIPES.some((q) => q.id === x) : k === 'spoiler' ? SPOILERS.some((q) => q.id === x) : k && /^[0-9a-f]{6}$/i.test(x)) s[k] = k === 'stripe' || k === 'spoiler' ? x : '#' + x; else if (k === 'glow' && !x) s.glow = ''; });
    c.style = s;
  }
}
const SLOW = 600000; // a lap record goes down, but `max` only goes up: it holds how far under ten minutes the lap is, in ms
export function form() {
  const max = {}, put = (k, n) => { if (n > 0) max[k] = Math.round(n); };
  for (const [id, c] of Object.entries(save.cars)) for (const u of UPGRADES) put(`u.${id}.${u.id}`, c.up[u.id] || 0); for (const t of TRACKS) if (save.best[t.id]) put('lap.' + t.id, SLOW - save.best[t.id].lap * 1000); for (const m of MISSIONS) put('m.' + m.k, save.tiers[m.k] || 0);
  put('rush', save.rush.best); put('dist', save.rush.dist); put('daily', save.daily); put('top', st.topV * 100);
  const f = { max, has: [...Object.keys(save.cars).filter((id) => id !== 'comet').map((id) => 'car:' + id), ...Object.keys(save.wins).filter((k) => TRACKS.some((t) => t.id === k)).map((k) => 'won:' + k)], cnt: Object.fromEntries(Object.entries(save.copies).filter(([, c]) => Object.keys(c).length)) };
  if (save.chose) f.pick = { at: save.chose, v: choices() }; return f;
}
/** Takes in what the player's account knows. */
export function take(f) {
  if (!f) return; book(); const m = f.max || {};
  for (const [id, c] of Object.entries(f.cnt || {})) { const q = (save.copies[id] ||= {}); for (const [k, n] of Object.entries(c)) q[k] = Math.max(q[k] || 0, n); } for (const [k, , set] of SUMS) set(Math.max(0, total(k)));
  for (const h of f.has || []) { const [k, id] = h.split(':'); if (k === 'car' && CARS.some((c) => c.id === id)) save.cars[id] ||= { up: {}, style: defStyle(id) }; if (k === 'won') save.wins[id] = 1; }
  for (const [id, c] of Object.entries(save.cars)) for (const u of UPGRADES) { const n = Math.min(MAX_UP, m[`u.${id}.${u.id}`] || 0); if (n > (c.up[u.id] || 0)) c.up[u.id] = n; }
  for (const t of TRACKS) { const n = m['lap.' + t.id]; if (n) { const lap = (SLOW - n) / 1000, b = save.best[t.id]; if (!b || lap < b.lap - 0.0011) save.best[t.id] = { lap }; } } for (const q of MISSIONS) if ((m['m.' + q.k] || 0) > (save.tiers[q.k] || 0)) save.tiers[q.k] = m['m.' + q.k];
  save.rush.best = Math.max(save.rush.best, m.rush || 0); save.rush.dist = Math.max(save.rush.dist, m.dist || 0); save.daily = Math.max(save.daily, m.daily || 0); st.topV = Math.max(st.topV, (m.top || 0) / 100);
  if (f.pick && f.pick.at > save.chose) { save.chose = f.pick.at; choose(f.pick.v); } known = JSON.stringify(choices());
}
/** Number of a track for the site, from 1; 0 for the daily circuit and the modes without a finish. */
export const trackNo = (id) => TRACKS.findIndex((t) => t.id === id) + 1;
let known = ''; // the choices as last saved: when they differ, the player just made a new one
export function store() {
  book(); const now = JSON.stringify(choices()); if (now !== known) { known = now; save.chose = Date.now(); }
  save.unlocked = TRACKS.filter((t) => t.lvl <= save.level).length; save.last = trackNo(save.next.track) || save.last; save.endless = save.rush.best;
  for (const [k, n] of Object.entries(stored()?.stars || {})) save.stars[k] = Math.max(save.stars[k] || 0, +n || 0); // the site puts stars from the account in here too
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* storage blocked or full */ } SYNC?.put(form());
}
/** Calls back after the account's copy came in while the game is open. */
export const onAccount = (fn) => SYNC?.on((f) => { take(f); store(); fn(); });

export const styleOf = (id) => ({ ...defStyle(id), ...(save.cars[id] ? save.cars[id].style : null) });
export const upOf = (id) => (save.cars[id] ? save.cars[id].up : {});
export function buyCar(id) { const c = carById(id); if (save.cars[id] || save.coins < c.cost) return false; save.coins -= c.cost; save.cars[id] = { up: {}, style: defStyle(id) }; save.car = id; store(); return true; }

export const missionInfo = (m) => { const d = MISSIONS.find((x) => x.k === m.k), t = Math.min(m.tier, d.t.length - 1), extra = Math.max(0, m.tier - d.t.length + 1), n = d.t[t] * (1 + extra); return { n, text: d.txt.replace('{n}', n).replace(/\b1 (near misses|takedowns|big jumps|cars|times|races|perfect starts)/, (_, w) => ({ 'near misses': '1 near miss', times: 'once', takedowns: '1 takedown', 'big jumps': '1 big jump', cars: '1 car', races: '1 race', 'perfect starts': '1 perfect start' }[w])), coins: 200 + 150 * m.tier, xp: 60 + 30 * m.tier }; };
export function fillMissions() {
  while (save.missions.length < 3) { const free = MISSIONS.filter((d) => !save.missions.some((m) => m.k === d.k) && d.k !== save.lastMission), d = free[Math.floor(Math.random() * free.length)]; save.missions.push({ k: d.k, have: 0, tier: save.tiers[d.k] || 0 }); }
}
/** Adds counts to active missions; pays out and replaces the finished ones. */
export function progress(gains) {
  const done = [];
  for (const m of save.missions) { m.have += gains[m.k] || 0; const i = missionInfo(m); if (m.have >= i.n) { m.done = true; done.push(i); save.coins += i.coins; save.tiers[m.k] = m.tier + 1; save.lastMission = m.k; } }
  save.missions = save.missions.filter((m) => !m.done); fillMissions(); return done;
}
export function addXp(n) { const ups = []; save.xp += n; while (save.xp >= xpFor(save.level)) { save.xp -= xpFor(save.level); save.level++; const c = 150 + save.level * 50; save.coins += c; ups.push({ level: save.level, coins: c }); } return ups; }
known = JSON.stringify(choices()); take(SYNC?.get()); if (save.next.track !== 'daily' && trackById(save.next.track).lvl > save.level) save.next.track = 'valley'; fillMissions();
