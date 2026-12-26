// What carries over between shows: orders, stamps, ranks, unlocks, the album and the daily show. Pure functions on the save.
import { ORDERS, RANKS, KITS, VENUES, BALLS, REQUESTS } from './data.js';
import { TYPE } from './shells.js';
import { rng } from './physics.js';

export const blank = () => ({ v: 1, stamps: 0, shows: 0, best: 0, done: [], open: ORDERS.slice(0, 3).map((o) => o.id), prog: {}, album: {}, photos: [], venue: 'harbour', ball: 'steel', bests: {}, daily: { day: '', best: 0, streak: 0, last: '' }, seen: 1, opts: { sfx: 0.8, music: 0.6, mute: false, gfx: 'auto', motion: true, fps: false } });

const num = (v, lo, hi, d) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
// Takes whatever was in storage and returns a save that cannot break the game.
export function clean(raw) {
  const s = blank(), r = raw && typeof raw === 'object' ? raw : {}, ids = new Set(ORDERS.map((o) => o.id));
  s.shows = Math.floor(num(r.shows, 0, 1e9, 0)); s.best = num(r.best, 0, 1e15, 0); s.seen = Math.floor(num(r.seen, 1, RANKS.length, 1));
  s.done = Array.isArray(r.done) ? [...new Set(r.done.filter((x) => ids.has(x)))] : []; s.stamps = stampsOf(s);
  s.open = (Array.isArray(r.open) ? r.open.filter((x) => ids.has(x) && !s.done.includes(x)) : []).slice(0, 3); refill(s);
  for (const id of s.open) s.prog[id] = num(r.prog?.[id], 0, 1e15, 0);
  for (const [k, v] of Object.entries(r.album || {})) if (TYPE[k]) s.album[k] = { n: Math.floor(num(v?.n, 1, 1e9, 1)), cal: num(v?.cal, 3, 12, 3), best: num(v?.best, 0, 1e15, 0) };
  s.photos = Array.isArray(r.photos) ? r.photos.filter((p) => p && typeof p.img === 'string' && p.img.startsWith('data:image/')).slice(0, 12).map((p) => ({ img: p.img, score: num(p.score, 0, 1e15, 0), venue: VENUES.some((v) => v.id === p.venue) ? p.venue : 'harbour', day: String(p.day || '').slice(0, 10), code: String(p.code || '').slice(0, 2000), n: Math.floor(num(p.n, 0, 999, 0)) })) : [];
  const rk = rank(s); s.venue = VENUES.find((v) => v.id === r.venue && v.rank <= rk.n)?.id || 'harbour'; s.ball = BALLS.find((b) => b.id === r.ball && b.rank <= rk.n)?.id || 'steel';
  for (const v of VENUES) if (r.bests?.[v.id]) s.bests[v.id] = num(r.bests[v.id], 0, 1e15, 0);
  if (r.daily && typeof r.daily === 'object') s.daily = { day: String(r.daily.day || '').slice(0, 10), best: num(r.daily.best, 0, 1e15, 0), streak: Math.floor(num(r.daily.streak, 0, 1e5, 0)), last: String(r.daily.last || '').slice(0, 10) };
  const o = r.opts || {}; s.opts = { sfx: num(o.sfx, 0, 1, 0.8), music: num(o.music, 0, 1, 0.6), mute: !!o.mute, gfx: ['auto', 'low', 'medium', 'high'].includes(o.gfx) ? o.gfx : 'auto', motion: o.motion !== false, fps: !!o.fps };
  return s;
}
// every order pays its stamps once, so they follow from the orders
const stampsOf = (s) => ORDERS.reduce((n, o) => n + (s.done.includes(o.id) ? o.pay : 0), 0);
function refill(s) { for (const o of ORDERS) { if (s.open.length >= 3) break; if (!s.done.includes(o.id) && !s.open.includes(o.id)) s.open.push(o.id); } }

export const rank = (s) => [...RANKS].reverse().find((r) => s.stamps >= r.need);
export const nextRank = (s) => RANKS.find((r) => r.need > s.stamps) || null;
export const kitsFor = (s) => KITS.filter((k) => k.rank <= rank(s).n).map((k) => k.id);
export const unlocksAt = (n) => [...KITS.filter((k) => k.rank === n).map((k) => ({ kind: 'Kit', name: k.name, text: k.text })), ...VENUES.filter((v) => v.rank === n).map((v) => ({ kind: 'Venue', name: v.name, text: v.rule })), ...BALLS.filter((b) => b.rank === n).map((b) => ({ kind: 'Ball', name: b.name, text: '' }))].filter((u) => n > 1 && u);

const order = (id) => ORDERS.find((o) => o.id === id);
// How far along an order is, counting the show being played.
export function orderNow(s, id, stats) { const o = order(id), had = s.prog[id] || 0, now = stats?.[o.stat] || 0; const v = o.all ? had + now : Math.max(o.stat === 'score' || o.stat === 'best' ? 0 : had, now); return { ...o, at: Math.min(o.n, v), done: v >= o.n }; }
export const orders = (s, stats) => s.open.map((id) => orderNow(s, id, stats));

// Bank a finished (or abandoned) show. Returns what changed, for the results screen.
export function finish(s, show, { venue, daily, day } = {}) {
  const before = rank(s), out = { orders: [], stamps: 0, ranks: [], fresh: [], best: false, score: show.score };
  s.shows++; if (show.score > s.best) { out.best = s.best > 0; s.best = show.score; }
  if (venue) s.bests[venue] = Math.max(s.bests[venue] || 0, show.score);
  for (const id of [...s.open]) { const o = orderNow(s, id, show.stats); out.orders.push(o); if (o.done) { s.stamps += o.pay; out.stamps += o.pay; s.done.push(id); s.open.splice(s.open.indexOf(id), 1); delete s.prog[id]; } else s.prog[id] = o.at; }
  refill(s);
  for (const q of show.shells) { if (q.salvo || q.twin) continue; const a = s.album[q.type]; if (!a) out.fresh.push(q.type); s.album[q.type] = { n: (a?.n || 0) + 1, cal: Math.max(a?.cal || 3, q.cal), best: Math.max(a?.best || 0, q.value) }; }
  for (let n = before.n + 1; n <= rank(s).n; n++) out.ranks.push({ ...RANKS[n - 1], unlocks: unlocksAt(n) });
  if (daily && day) { const d = s.daily; if (d.day !== day) { d.streak = d.last && gap(d.last, day) === 1 ? d.streak + 1 : 1; d.day = d.last = day; d.best = 0; } out.dailyBest = show.score > d.best && d.best > 0; d.best = Math.max(d.best, show.score); out.streak = d.streak; }
  return out;
}
const gap = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const streak = (s, day) => (s.daily.last && gap(s.daily.last, day) <= 1 ? s.daily.streak : 0);

// Same venue, request, kits and seed for everyone on the same date.
export function dailyShow(day) {
  let h = 2166136261; for (const c of day) h = Math.imul(h ^ c.charCodeAt(0), 16777619); const seed = h >>> 0, r = rng(seed);
  const venue = VENUES[Math.floor(r() * VENUES.length)], req = REQUESTS[Math.floor(r() * REQUESTS.length)], pool = KITS.map((k) => k.id).filter(() => r() < 0.6);
  return { seed, venue: venue.id, text: req.text, mods: req.mods, kits: pool.length >= 9 ? pool : KITS.map((k) => k.id) };
}
