// Coins, unlocks, missions, trophies: pure functions over a plain save object. Kept in this browser and in the player's account.
import { openSave } from '../../../public/shared/account.js';
import { ITEMS, DEFAULTS, CATEGORIES, item, partsOf, SET_DISCOUNT, TOTAL_ITEMS } from './catalog.js';
import { LEVELS } from './content.js';
import { starsFor } from './game.js';

export const PACES = { chill: 0.6, normal: 1, fast: 1.5 };

export const fresh = () => ({
  coins: 0, xp: 0,
  stats: { words: 0, hits: 0, misses: 0, clean: 0, golden: 0, runs: 0, time: 0, bestWpm: 0, bestCombo: 0, earned: 0, spent: 0, drills: 0, bosses: 0 },
  keys: {}, stars: {}, levels: {}, best: { rush: 0, crush: 0, daily: 0 },
  owned: Object.fromEntries(CATEGORIES.map(c => [c.id, [DEFAULTS[c.id]]])),
  equip: { ...DEFAULTS }, missions: [], trophies: {}, daily: { last: '', streak: 0 },
  settings: { sfx: 0.8, music: 0.45, hints: true, calm: false, pace: 'normal' }, seen: false,
});
const num = (v, d = 0) => (typeof v === 'number' && isFinite(v) && v >= 0 ? v : d);
export function sanitize(raw) {
  const s = fresh();
  if (!raw || typeof raw !== 'object') return s;
  s.coins = Math.floor(num(raw.coins)); s.xp = num(raw.xp); s.seen = !!raw.seen;
  for (const k in s.stats) s.stats[k] = num(raw.stats?.[k]);
  for (const k in s.best) s.best[k] = num(raw.best?.[k]);
  for (const [k, v] of Object.entries(raw.keys || {})) if (/^[A-Z]$/.test(k) && Array.isArray(v)) s.keys[k] = [num(v[0]), num(v[1])];
  for (const l of LEVELS) { const v = raw.levels?.[l.id]; if (v) s.levels[l.id] = { score: num(v.score), wpm: num(v.wpm) }; const n = Math.min(3, Math.floor(num(raw.stars?.[l.id]))); if (n) s.stars[l.id] = n; }
  for (const c of CATEGORIES) {
    const own = Array.isArray(raw.owned?.[c.id]) ? raw.owned[c.id].filter(id => item(c.id, id)) : [];
    s.owned[c.id] = [...new Set([DEFAULTS[c.id], ...own])];
    if (s.owned[c.id].includes(raw.equip?.[c.id])) s.equip[c.id] = raw.equip[c.id];
  }
  if (Array.isArray(raw.missions)) s.missions = raw.missions.filter(m => MISSIONS[m?.kind] && num(m.goal) > 0).slice(0, 3).map(m => ({ kind: m.kind, goal: m.goal, have: num(m.have), reward: num(m.reward) }));
  for (const t of TROPHIES) if (raw.trophies?.[t.id]) s.trophies[t.id] = 1;
  if (raw.daily) s.daily = { last: /^\d{4}-\d\d-\d\d$/.test(raw.daily.last) ? raw.daily.last : '', streak: Math.floor(num(raw.daily.streak)) };
  const g = raw.settings || {};
  s.settings.sfx = Math.min(1, num(g.sfx, s.settings.sfx)); s.settings.music = Math.min(1, num(g.music, s.settings.music));
  s.settings.hints = g.hints !== false; s.settings.calm = !!g.calm; if (PACES[g.pace]) s.settings.pace = g.pace;
  if (MISSIONS[raw.lastMission]) s.lastMission = raw.lastMission;
  return s;
}

export const RANKS = ['Two-Finger Tapper', 'Hunt and Pecker', 'Desk Drummer', 'Key Rattler', 'Loud Neighbor', 'Letter Bruiser', 'Word Wrecker', 'Clack Captain',
  'Home Row Hero', 'Keyboard Menace', 'Glyph Breaker', 'Sentence Slayer', 'Noise Complaint', 'Alphabet Hazard', 'Living Earthquake', 'The Clackdown'];
const rankXp = (r) => Math.round(2500 * Math.pow(r, 1.6));
export function rankOf(xp) {
  let r = 0; while (xp >= rankXp(r + 1)) r++;
  return { n: r + 1, name: RANKS[Math.min(r, RANKS.length - 1)], from: rankXp(r), to: rankXp(r + 1), part: (xp - rankXp(r)) / (rankXp(r + 1) - rankXp(r)) };
}

// add: how much one run contributes. max: the mission wants a single best run instead of a total.
export const MISSIONS = {
  words: { text: n => `Smash ${n} words`, goals: [40, 70, 110], rewards: [50, 80, 120], add: s => s.words },
  clean: { text: n => `Smash ${n} words without a slip`, goals: [25, 45, 80], rewards: [60, 90, 140], add: s => s.clean },
  combo: { text: n => `Reach a x${n} combo`, goals: [30, 60, 120], rewards: [50, 90, 160], add: s => s.combo, max: true },
  golden: { text: n => `Break ${n} golden words`, goals: [3, 6, 10], rewards: [50, 80, 130], add: s => s.golden },
  rush: { text: n => `Smash ${n} words in one Rush`, goals: [14, 20, 28], rewards: [60, 100, 150], add: (s, c) => (c.mode === 'rush' ? s.words : 0), max: true },
  crush: { text: n => `Last ${n} words in Crush`, goals: [15, 25, 40], rewards: [60, 100, 150], add: (s, c) => (c.mode === 'crush' ? s.words : 0), max: true },
  sharp: { text: n => `Finish ${n} runs at 95% accuracy or better`, goals: [2, 4, 6], rewards: [50, 90, 130], add: s => (s.acc >= 0.95 && s.words >= 8 ? 1 : 0) },
  runs: { text: n => `Finish ${n} runs`, goals: [3, 5, 8], rewards: [40, 70, 110], add: s => (s.words >= 5 ? 1 : 0) },
};
export function fillMissions(save, rng = Math.random) {
  while (save.missions.length < 3) {
    const kinds = Object.keys(MISSIONS).filter(k => !save.missions.some(m => m.kind === k) && k !== save.lastMission);
    const kind = kinds[Math.floor(rng() * kinds.length)];
    const tier = Math.min(2, Math.floor(rng() * (1 + rankOf(save.xp).n / 3)));
    save.missions.push({ kind, goal: MISSIONS[kind].goals[tier], reward: MISSIONS[kind].rewards[tier], have: 0 });
  }
}

const cleared = s => Object.values(s.stars).filter(n => n > 0).length;
export const totalStars = s => Object.values(s.stars).reduce((a, n) => a + n, 0);
export const ownedCount = s => Object.values(s.owned).reduce((a, l) => a + l.length, 0);
export const TROPHIES = [
  { id: 'first', name: 'Structural Damage', text: 'Finish your first run', coins: 30, test: s => s.stats.runs >= 1 },
  { id: 'w100', name: 'Demolition Permit', text: 'Smash 100 words', coins: 50, test: s => s.stats.words >= 100 },
  { id: 'w1000', name: 'Rubble Merchant', text: 'Smash 1,000 words', coins: 250, test: s => s.stats.words >= 1000 },
  { id: 'w5000', name: 'Out of Dictionary', text: 'Smash 5,000 words', coins: 1000, test: s => s.stats.words >= 5000 },
  { id: 'c25', name: 'Warm Fingers', text: 'Reach a x25 combo', coins: 40, test: s => s.stats.bestCombo >= 25 },
  { id: 'c100', name: 'Smoke Alarm', text: 'Reach a x100 combo', coins: 150, test: s => s.stats.bestCombo >= 100 },
  { id: 'c300', name: 'Core Meltdown', text: 'Reach a x300 combo', coins: 600, test: s => s.stats.bestCombo >= 300 },
  { id: 's40', name: 'Brisk', text: 'Finish a run at 40 WPM', coins: 60, test: s => s.stats.bestWpm >= 40 },
  { id: 's70', name: 'Blurry Hands', text: 'Finish a run at 70 WPM', coins: 200, test: s => s.stats.bestWpm >= 70 },
  { id: 's100', name: 'Not Human', text: 'Finish a run at 100 WPM', coins: 700, test: s => s.stats.bestWpm >= 100 },
  { id: 'perfect', name: 'Not a Scratch', text: 'Finish a run with no slips', coins: 80, test: (s, r) => !!r && r.misses === 0 && r.words >= 10 },
  { id: 'gold25', name: 'Gold Digger', text: 'Break 25 golden words', coins: 120, test: s => s.stats.golden >= 25 },
  { id: 'boss1', name: 'Pressed for Time', text: 'Break your first press', coins: 80, test: s => s.stats.bosses >= 1 },
  { id: 'l15', name: 'Halfway Rude', text: 'Clear 15 levels', coins: 200, test: s => cleared(s) >= 15 },
  { id: 'l30', name: 'Last Word', text: 'Clear every level', coins: 800, test: s => cleared(s) >= LEVELS.length },
  { id: 'st45', name: 'Constellation', text: 'Collect 45 stars', coins: 400, test: s => totalStars(s) >= 45 },
  { id: 'rush25', name: 'Rush Hour', text: 'Smash 25 words in one Rush', coins: 150, test: s => s.best.rush >= 25 },
  { id: 'crush40', name: 'Load Bearing', text: 'Last 40 words in Crush', coins: 200, test: s => s.best.crush >= 40 },
  { id: 'daily3', name: 'Regular', text: 'Play the Daily three days running', coins: 120, test: s => s.daily.streak >= 3 },
  { id: 'daily7', name: 'Part of the Furniture', text: 'Play the Daily seven days running', coins: 350, test: s => s.daily.streak >= 7 },
  { id: 'shop10', name: 'Collector', text: 'Own 15 items', coins: 150, test: s => ownedCount(s) >= 15 },
  { id: 'shopAll', name: 'Bought the Shop', text: 'Own everything', coins: 2000, test: s => ownedCount(s) >= TOTAL_ITEMS },
];

export const unlockedLevel = (save, id) => id === 1 || save.stars[id - 1] > 0;
export const nextLevel = (save) => LEVELS.find(l => !(save.stars[l.id] > 0))?.id || LEVELS.length;

// These work for single items and, with cat 'set', for whole looks.
const entries = (cat, id) => Object.entries(partsOf(cat, id) || {});
export const missing = (save, cat, id) => entries(cat, id).filter(([c, i]) => !save.owned[c].includes(i));
export const isOwned = (save, cat, id) => !!partsOf(cat, id) && !missing(save, cat, id).length;
export const isOn = (save, cat, id) => !!partsOf(cat, id) && entries(cat, id).every(([c, i]) => save.equip[c] === i);
export function priceOf(save, cat, id) { // what it costs this player: a set only charges for the pieces still missing
  const sum = missing(save, cat, id).reduce((a, [c, i]) => a + item(c, i).price, 0); return cat === 'set' ? Math.round(sum * (1 - SET_DISCOUNT) / 10) * 10 : sum;
}
export function buy(save, cat, id) {
  if (!partsOf(cat, id) || isOwned(save, cat, id)) return false;
  const price = priceOf(save, cat, id); if (!canAfford(save, price)) return false;
  save.coins -= price; save.stats.spent += price;
  for (const [c, i] of missing(save, cat, id)) save.owned[c].push(i);
  return equip(save, cat, id);
}
export const canAfford = (save, price) => save.coins >= price;
export function equip(save, cat, id) { if (!isOwned(save, cat, id)) return false; Object.assign(save.equip, partsOf(cat, id)); return true; }

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const yesterday = (d = new Date()) => { const y = new Date(d); y.setDate(y.getDate() - 1); return dayKey(y); };
export const liveStreak = (save, d = new Date()) => ([dayKey(d), yesterday(d)].includes(save.daily.last) ? save.daily.streak : 0);

export function weakKeys(save, n = 3) {
  return Object.entries(save.keys).map(([k, [h, m]]) => ({ k, seen: h + m, rate: m / (h + m || 1) }))
    .filter(x => x.seen >= 5 && x.rate > 0.02).sort((a, b) => b.rate - a.rate).slice(0, n).map(x => x.k);
}

// Bank a finished run. Returns everything the results screen wants to show.
export function applyRun(save, s, ctx, now = new Date(), rng = Math.random) {
  const lines = [], out = { lines, stars: 0, newBest: false, missions: [], trophies: [], rankUp: null };
  const add = (label, coins) => { if (coins > 0) { lines.push({ label, coins }); save.coins += coins; save.stats.earned += coins; } };
  const before = rankOf(save.xp);
  const st = save.stats;
  if (ctx.mode !== 'zen') {
    st.words += s.words; st.clean += s.clean; st.golden += s.golden; st.runs++; st.time += s.time;
    st.bestCombo = Math.max(st.bestCombo, s.combo);
    if (s.words >= 8) st.bestWpm = Math.max(st.bestWpm, s.wpm);
    add('Words', s.coins);
  } else { st.words += s.words; add('Calm', Math.min(60, Math.floor(s.words / 2))); }
  st.hits += s.hits; st.misses += s.misses; save.xp += s.score;
  for (const [k, [h, m]] of Object.entries(s.keys)) { const v = (save.keys[k] ||= [0, 0]); v[0] += h; v[1] += m; if (v[0] + v[1] > 200) { v[0] /= 2; v[1] /= 2; } }

  if (ctx.mode === 'level') {
    const stars = (out.stars = starsFor(ctx.level, s, PACES[save.settings.pace]));
    if (stars) {
      const id = ctx.level.id, old = { score: 0, wpm: 0, ...save.levels[id], stars: save.stars[id] || 0 };
      add('Cleared', 15);
      add(stars - old.stars > 1 ? `${stars - old.stars} new stars` : 'New star', Math.max(0, stars - old.stars) * 30);
      if (ctx.level.boss && !old.stars) add('Press broken', 100);
      if (ctx.level.boss) st.bosses++;
      out.newBest = old.score > 0 && s.score > old.score;
      save.stars[id] = Math.max(old.stars, stars); save.levels[id] = { score: Math.max(old.score, s.score), wpm: Math.max(old.wpm, s.wpm) };
    }
  } else if (ctx.mode === 'rush' || ctx.mode === 'crush') {
    add('Finish bonus', Math.min(40, s.words));
    out.newBest = s.words > save.best[ctx.mode] && save.best[ctx.mode] > 0;
    if (out.newBest) add('New best', 40);
    save.best[ctx.mode] = Math.max(save.best[ctx.mode], s.words);
  } else if (ctx.mode === 'daily') {
    const today = dayKey(now);
    if (save.daily.last !== today) {
      save.daily.streak = save.daily.last === yesterday(now) ? save.daily.streak + 1 : 1;
      save.daily.last = today; save.best.daily = 0;
      add(`Daily, day ${save.daily.streak}`, Math.min(250, 75 + save.daily.streak * 25));
    }
    out.newBest = save.best.daily > 0 && s.score > save.best.daily;
    save.best.daily = Math.max(save.best.daily, s.score);
  } else if (ctx.mode === 'drill') { st.drills++; add('Practice', 15); }

  if (ctx.mode !== 'zen') for (const m of [...save.missions]) {
    const def = MISSIONS[m.kind], v = def.add(s, ctx);
    m.have = def.max ? Math.max(m.have, v) : m.have + v;
    if (m.have >= m.goal) {
      add(def.text(m.goal), m.reward); out.missions.push(def.text(m.goal));
      save.missions.splice(save.missions.indexOf(m), 1); save.lastMission = m.kind;
    }
  }
  fillMissions(save, rng);
  const after = rankOf(save.xp);
  if (after.n > before.n) { out.rankUp = after; add(`Rank ${after.n}`, 50 + after.n * 10); }
  out.trophies = checkTrophies(save, ctx.mode === 'zen' ? null : s, add);
  return out;
}
export function checkTrophies(save, run = null, add = (l, c) => { save.coins += c; save.stats.earned += c; }) {
  const won = [];
  for (const t of TROPHIES) if (!save.trophies[t.id] && t.test(save, run)) { save.trophies[t.id] = 1; add(t.name, t.coins); won.push(t); }
  return won;
}

const day = (d) => Number(d.daily.last.replaceAll('-', '')) || 0;
export const box = openSave({
  slug: 'clackdown', levels: LEVELS.length, fresh,
  clean(d) { Object.assign(d, sanitize(d)); d.unlocked = Math.min(LEVELS.length, Math.max(1, Math.floor(num(d.unlocked)))); },
  purses: { coins: 'coins' },
  adds: { xp: 'xp', ...Object.fromEntries(['words', 'hits', 'misses', 'clean', 'golden', 'runs', 'bosses'].map(k => [k, `stats.${k}`])) },
  tops: {
    rush: 'best.rush', crush: 'best.crush', wpm: 'stats.bestWpm', combo: 'stats.bestCombo',
    // the last day played with its streak, in one number: a later day is always the higher one
    daily: { get: (d) => day(d) && day(d) * 1000 + Math.min(999, d.daily.streak), set: (d, n) => { const s = String(Math.floor(n / 1000)), last = `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6)}`; if (last !== d.daily.last) d.best.daily = 0; d.daily = { last, streak: n % 1000 }; } },
    ...Object.fromEntries(LEVELS.map(l => [`score.${l.id}`, { get: (d) => d.levels[l.id]?.score || 0, set: (d, n) => { (d.levels[l.id] ||= { score: 0, wpm: 0 }).score = n; } }])),
  },
  lists: { trophies: { at: 'trophies', ids: TROPHIES.map(t => t.id) }, ...Object.fromEntries(CATEGORIES.map(c => [c.id, { at: `owned.${c.id}`, ids: ITEMS[c.id].map(i => i.id) }])) },
  picks: { get: (d) => ({ ...d.equip }), set: (d, v) => { for (const c of CATEGORIES) if (d.owned[c.id].includes(v[c.id])) d.equip[c.id] = v[c.id]; } },
});
export const save = box.save;
fillMissions(save);
