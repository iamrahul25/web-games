/**
 * A game's save, for games written as modules: in this browser under <slug>-v1, and in the player's account through GS.sync
 * (gshell.js). What the parts of the account's form mean: docs/adding-a-game.md. Tested by scripts/save-check.mjs.
 *
 *   const box = openSave({ slug: 'my-game', fresh: () => ({ coins: 0, own: ['red'], paint: 'red', best: 0 }),
 *     purses: { c: 'coins' }, tops: { best: 'best' }, lists: { paint: { at: 'own', ids: ['red', 'blue'] } },
 *     picks: { get: (d) => ({ paint: d.paint }), set: (d, v) => { if (d.own.includes(v.paint)) d.paint = v.paint; } } });
 *   box.save.coins += 5; box.store();
 *
 * fresh    the save of a new player. Stored values of another kind than here are dropped
 * clean    (d) => {}: repairs a loaded save further
 * levels   how many levels the site counts. The save then has `stars` and `unlocked`; box.star(level, n) gives stars
 * purses   balances, which go up and down: a short key and where they are, "coins" or "stats.coins"
 * adds     totals that only grow by adding up, such as games played or all XP ever earned
 * tops     records: the higher one counts. A record where lower is better doesn't fit here as it is
 * lists    what was bought or won: { at: a list of ids, or an object with a truthy value for each, ids: every id there is }
 * picks    choices, the newest wins: get(d) gives { key: text or number }, set(d, v) takes them in and checks them
 * Instead of a place, purses, adds and tops also take { get: (d) => n, set: (d, n) => {} }.
 */
const plain = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const kind = (v) => (Array.isArray(v) ? 'list' : v === null ? 'null' : typeof v);
const count = (n) => (Number.isFinite(n) && n > 0 ? Math.round(n) : 0);

/** The stored save on top of a fresh one, two levels deep: a value of the wrong kind stays as it is in the fresh one. */
function over(fresh, stored, deep = 1) {
  const out = { ...fresh };
  for (const [k, v] of Object.entries(stored)) {
    if (k === '__proto__') continue;
    if (!(k in fresh)) out[k] = v;
    else if (plain(fresh[k]) && plain(v)) out[k] = deep ? over(fresh[k], v, deep - 1) : v;
    else if (kind(fresh[k]) === kind(v) || fresh[k] === null) out[k] = kind(v) === 'number' && !Number.isFinite(v) ? fresh[k] : v;
  }
  return out;
}
function place(p) {
  if (typeof p !== 'string') return p;
  const path = p.split('.'), last = path.pop(), at = (d) => path.reduce((o, k) => (o[k] ||= {}), d);
  return { get: (d) => at(d)[last] || 0, set: (d, n) => { at(d)[last] = n; } };
}
const places = (o) => Object.entries(o).map(([k, p]) => [k, place(p)]);

export function openSave({ slug, fresh, clean, levels = 0, purses = {}, adds = {}, tops = {}, lists = {}, picks }) {
  const KEY = `${slug}-v1`, SYNC = globalThis.GS?.sync ? globalThis.GS.sync(slug) : null;
  const blank = () => ({ ...fresh(), ...(levels && { stars: {}, unlocked: 1 }), me: '', copies: {}, chose: 0 });
  const stored = () => { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); return plain(s) ? s : null; } catch { return null; } };
  const first = blank(), save = over(blank(), stored() || {});
  for (const id of Object.keys(save.copies)) if (!plain(save.copies[id])) delete save.copies[id];
  clean?.(save);

  // ---------- counters: what every copy of the save ever earned and spent ----------
  const P = places(purses), A = places(adds), T = places(tops), L = Object.entries(lists);
  const sum = (k) => Object.values(save.copies).reduce((n, c) => n + (Number(c[k]) || 0), 0);
  const purse = (k, p) => (p.get(first) || 0) + sum(`${k}.e`) - sum(`${k}.s`), added = (k, p) => (p.get(first) || 0) + sum(k);
  /** Puts what changed since the last save on this copy's counters. */
  function book() {
    if (!save.me) save.me = (globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/[^A-Za-z0-9]/g, '').slice(0, 24);
    const mine = (save.copies[save.me] ||= {}), more = (k, n) => { if (n > 0) mine[k] = (mine[k] || 0) + n; };
    for (const [k, p] of P) { const by = Math.round(p.get(save)) - purse(k, p); more(by > 0 ? `${k}.e` : `${k}.s`, Math.abs(by)); }
    for (const [k, p] of A) more(k, Math.round(p.get(save)) - added(k, p));
  }

  // ---------- lists ----------
  const has = (d, l) => { const v = l.at.split('.').reduce((o, k) => o?.[k], d); return Array.isArray(v) ? v : Object.keys(v || {}).filter((id) => v[id]); };
  function give(l, id) {
    const path = l.at.split('.'), last = path.pop(), o = path.reduce((q, k) => (q[k] ||= {}), save);
    if (Array.isArray(o[last])) o[last].push(id); else (o[last] ||= {})[id] = l.as ? l.as(id) : 1;
  }

  /** What the account keeps of this save. */
  function form() {
    const f = { max: {}, has: [], cnt: {} };
    for (const [k, p] of T) if (count(p.get(save)) > (p.get(first) || 0)) f.max[k] = count(p.get(save));
    for (const [k, l] of L) for (const id of has(save, l)) if (l.ids.includes(id) && !has(first, l).includes(id)) f.has.push(`${k}:${id}`);
    for (const [id, c] of Object.entries(save.copies)) if (Object.keys(c).length) f.cnt[id] = { ...c };
    if (picks && save.chose) f.pick = { at: save.chose, v: picks.get(save) };
    return f;
  }
  /** Takes in what the account knows. */
  function absorb(f) {
    if (!f) return;
    book();
    for (const [id, c] of Object.entries(f.cnt || {})) { const mine = (save.copies[id] ||= {}); for (const [k, n] of Object.entries(c)) mine[k] = Math.max(mine[k] || 0, n); }
    for (const [k, p] of P) p.set(save, Math.max(0, purse(k, p)));
    for (const [k, p] of A) p.set(save, added(k, p));
    for (const [k, p] of T) if ((f.max?.[k] || 0) > (p.get(save) || 0)) p.set(save, f.max[k]);
    for (const h of f.has || []) for (const [k, l] of L) { const id = h.slice(k.length + 1); if (h.startsWith(`${k}:`) && l.ids.includes(id) && !has(save, l).includes(id)) give(l, id); }
    if (picks && f.pick && f.pick.at > save.chose) { save.chose = f.pick.at; picks.set(save, f.pick.v || {}); }
    known = chosen();
  }
  const chosen = () => (picks ? JSON.stringify(picks.get(save)) : '');
  let known = chosen(); // the choices as last saved: when they differ, the player has just made a new one

  // The site puts stars from the account straight into the stored save.
  function starsIn() {
    if (!levels) return;
    for (const [k, n] of Object.entries(stored()?.stars || {})) if (Number(n) > (save.stars[k] || 0)) save.stars[k] = Math.min(3, Number(n));
    for (const k of Object.keys(save.stars)) if (save.stars[k] > 0 && +k >= save.unlocked) save.unlocked = Math.min(levels, +k + 1);
  }
  function store() {
    book();
    const now = chosen(); if (now !== known) { known = now; save.chose = Date.now(); }
    starsIn();
    try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* storage blocked or full: play on without saving */ }
    SYNC?.put(form());
  }
  starsIn(); absorb(SYNC?.get());
  return {
    save, store, form, absorb,
    /** Stars for a level from 1. Fewer than it had change nothing. */
    star(level, n) { if (n > (save.stars[level] || 0)) save.stars[level] = Math.min(3, n); starsIn(); },
    /** Calls back after the account's copy came in while the game is open. */
    onAccount(fn) { SYNC?.on((f) => { absorb(f); store(); fn?.(); }); },
  };
}
