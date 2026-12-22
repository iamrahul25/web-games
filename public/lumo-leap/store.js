// The save, in this browser. Signed in on oolo.live, it follows the player through GS.sync (/shared/gshell.js): bests only go up,
// what was bought or reached stays, sparks are earned and spent per copy of the save, and the newest choices win. Missions,
// settings and statistics stay on the device.
import { DIFF_IDS, newMission } from './data.js';

const KEY = 'lumo-leap-v1', START = 50, KINDS = ['lumo', 'hat', 'dye', 'trail'];
const SYNC = globalThis.GS?.sync ? globalThis.GS.sync('lumo-leap') : null;
const newCopy = () => ({ me: (globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/[^A-Za-z0-9]/g, '').slice(0, 24), l: {} });
const dayNo = (s) => { const [y, m, d] = String(s || '').split('-').map(Number); return y * 1e4 + m * 100 + d || 0; };
const fresh = () => ({
  diff: 'easy', world: 'journey', worlds: ['meadow'],
  own: { lumo: ['pip'], hat: ['none'], dye: ['own'], trail: ['none'] },
  wear: { lumo: 'pip', hat: 'none', dye: 'own', trail: 'none' },
  best: Object.fromEntries(DIFF_IDS.map((d) => [d, 0])),
  runs: Object.fromEntries(DIFF_IDS.map((d) => [d, []])),
  chose: 0, purse: null, skill: 0.18, missions: [], missionLevel: 0,
  gift: { day: '', streak: 0 },
  stats: { runs: 0, rows: 0, sparks: 0, close: 0 },
  set: { music: 60, sfx: 80, buzz: true, gfx: 'auto', pad: false, zoom: 1, calm: false },
  seenHelp: false,
});

export class Store {
  constructor() {
    this.d = fresh();
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (raw) {
        const base = this.d;
        this.d = { ...base, ...raw };
        for (const k of ['own', 'wear', 'best', 'runs', 'gift', 'stats', 'set']) this.d[k] = { ...base[k], ...raw[k] };
      }
    } catch { /* private mode or corrupt save: play with defaults */ }
    this.open();
    this.take(SYNC?.get());
    SYNC?.on((f) => { this.take(f); this.keep(); this.onSync?.(); });
    this.fillMissions();
  }
  /** d.sparks reads the balance over every copy of the save; setting it books the difference on this copy. */
  open() {
    const d = this.d; if (!d.purse?.me || !d.purse.l) d.purse = newCopy();
    const mine = (d.purse.l[d.purse.me] ||= { e: 0, s: 0 });
    Object.defineProperty(d, 'sparks', {
      enumerable: true, configurable: true,
      get: () => Math.max(0, Object.values(d.purse.l).reduce((n, c) => n + (c.e || 0) - (c.s || 0), START)),
      set: (v) => { const by = v - d.sparks; if (by > 0) mine.e += by; else mine.s -= by; },
    });
  }
  /** Takes in what the player's account knows. */
  take(f) {
    if (!f) return; const d = this.d, m = f.max || {};
    for (const k of DIFF_IDS) d.best[k] = Math.max(d.best[k] || 0, m['best.' + k] || 0);
    const n = Math.floor((m.gift || 0) / 1000); if (n > dayNo(d.gift.day)) d.gift = { day: `${Math.floor(n / 1e4)}-${Math.floor(n / 100) % 100}-${n % 100}`, streak: m.gift % 1000 };
    for (const id of f.has || []) { const [k, v] = id.split(':'), list = k === 'world' ? d.worlds : KINDS.includes(k) ? d.own[k] : null; if (list && !list.includes(v)) list.push(v); }
    for (const [id, c] of Object.entries(f.cnt || {})) { const q = (d.purse.l[id] ||= { e: 0, s: 0 }); q.e = Math.max(q.e, c.e || 0); q.s = Math.max(q.s, c.s || 0); }
    const p = f.pick; if (p && p.at > d.chose) {
      d.chose = p.at; for (const k of KINDS) if (d.own[k].includes(p.v[k])) d.wear[k] = p.v[k];
      if (DIFF_IDS.includes(p.v.diff)) d.diff = p.v.diff; if (p.v.world === 'journey' || d.worlds.includes(p.v.world)) d.world = p.v.world;
    }
  }
  fillMissions() {
    while (this.d.missions.length < 3) this.d.missions.push(newMission(this.d.missionLevel, this.d.missions.map((m) => m.type)));
    this.save();
  }
  keep() { try { localStorage.setItem(KEY, JSON.stringify(this.d)); } catch { /* storage unavailable */ } }
  /** chose: the player just picked something, so this device's choices are the newest. */
  save(chose) {
    const d = this.d; if (chose) d.chose = Date.now(); this.keep(); if (!SYNC) return;
    const max = Object.fromEntries(DIFF_IDS.filter((k) => d.best[k]).map((k) => ['best.' + k, d.best[k]])), g = dayNo(d.gift.day); if (g) max.gift = g * 1000 + Math.min(999, d.gift.streak); // the day, then the streak
    const has = [...KINDS.flatMap((k) => d.own[k].map((v) => k + ':' + v)), ...d.worlds.map((v) => 'world:' + v)];
    SYNC.put({ max, has, cnt: structuredClone(d.purse.l), pick: d.chose ? { at: d.chose, v: { ...d.wear, diff: d.diff, world: d.world } } : undefined });
  }

  track(type, n) {
    for (const m of this.d.missions) {
      if (m.type !== type) continue;
      m.prog = Math.min(m.goal, type === 'run' ? Math.max(m.prog, n) : m.prog + n);
    }
  }
  claim(i) {
    const m = this.d.missions[i];
    if (!m || m.prog < m.goal) return 0;
    this.d.sparks += m.reward;
    this.d.missionLevel++;
    this.d.missions[i] = newMission(this.d.missionLevel, this.d.missions.map((x) => x.type));
    this.save();
    return m.reward;
  }
  static day(off = 0) { const d = new Date(Date.now() + off * 864e5); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
  giftReady() { return this.d.gift.day !== Store.day(); }
  giftValue() { const s = this.d.gift.day === Store.day(-1) ? this.d.gift.streak : 0; return 20 + Math.min(s, 6) * 10; }
  takeGift() {
    if (!this.giftReady()) return 0;
    const v = this.giftValue();
    this.d.gift = { day: Store.day(), streak: this.d.gift.day === Store.day(-1) ? this.d.gift.streak + 1 : 1 };
    this.d.sparks += v; this.save();
    return v;
  }
  buy(kind, item) {
    if (this.d.own[kind].includes(item.id)) return true;
    if (this.d.sparks < item.cost) return false;
    this.d.sparks -= item.cost; this.d.own[kind].push(item.id); this.save();
    return true;
  }
  record(diff, score, lumo) {
    const prev = this.d.best[diff];
    const list = this.d.runs[diff];
    if (score > 0) {
      list.push({ s: score, l: lumo, t: Date.now() });
      list.sort((a, b) => b.s - a.s); list.length = Math.min(list.length, 10);
    }
    this.d.best[diff] = Math.max(prev, score);
    this.save();
    return score > prev;
  }
}
