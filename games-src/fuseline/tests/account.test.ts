// The save and how it follows the player's account, against the site's own merge rules.
import { describe, expect, it } from './kit';
// @ts-expect-error the backend is plain JavaScript
import { sanitizeSave as cleanSave } from '../../../backend/src/lib/game-save.js';
import { mergeSave } from '../../../src/lib/player/game-save';
import { award, contracts, defaults, gunSave, newTally, Profile, purchase, starsFor } from '../src/sim/progress';
import { COSMETICS } from '../src/sim/cosmetics';
import { ATTACHMENTS, GUNS } from '../src/sim/weapons';
const box = new Map<string, string>(); (globalThis as any).localStorage = { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => box.set(k, v) };
const { choices, form, load, save, take } = await import('../src/save');
const J = (x: any) => JSON.parse(JSON.stringify(x)), sent = (p: Profile) => { save(p); return J(form(p)); };
const play = (p: Profile, kills: number, won: boolean) => award(p, { ...newTally(), kills, deaths: 3, rounds: 4, guns: { vk7: { k: kills, h: 1 } } }, { level: 'medium', mode: 'defuse', won, finished: true, wave: 0, day: 'd' });
const fresh = () => { box.clear(); return load(); };
describe('account', () => {
  it('a new device sends nothing that could undo the account', () => { const f = sent(fresh()); expect(f.pick).toBe(undefined); expect(f.max).toEqual({}); expect(f.cnt).toEqual({}); const p = fresh(); for (const g of GUNS) gunSave(p, g.id); expect(sent(p).pick).toBe(undefined); });
  it('two devices add up, whatever the order', () => {
    const a = fresh(); play(a, 10, true); const A = sent(a), b = fresh(); play(b, 20, false); play(b, 5, true); const B = sent(b), m = mergeSave(A, B)!; expect(mergeSave(B, A)).toEqual(m);
    take(a, J(m)); take(b, J(m)); for (const p of [a, b]) { expect(p.stats.kills).toBe(35); expect(p.stats.matches).toBe(3); } expect(a.xp).toBe(b.xp); expect(a.credits).toBe(b.credits); expect(a.rp).toBe(b.rp); expect(gunSave(a, 'vk7').xp).toBe(gunSave(b, 'vk7').xp);
    const x = a.xp, c = a.credits; take(a, J(m)); take(a, sent(a)); expect(a.xp).toBe(x); expect(a.credits).toBe(c);
  });
  it('credits stay spent, and what was bought shows on the other device', () => {
    const a = fresh(); a.xp = 1e6; a.credits = 9000; save(a); const c = COSMETICS.find((q) => q.kind === 'suit' && q.cost > 0)!; expect(purchase(a, c)).toBe(true); a.equip.suit = c.id; const A = sent(a), b = fresh(); take(b, A);
    expect(b.credits).toBe(9000 - c.cost); expect(b.owned).toEqual(['suit:' + c.id]); expect(b.equip.suit).toBe(c.id); expect(purchase(b, c)).toBe(false);
  });
  it('a weapon put back to plain is plain on the other device', () => { const a = fresh(); gunSave(a, 'vk7').tally = false; const b = fresh(); take(b, sent(a)); expect(gunSave(b, 'vk7').tally).toBe(false); a.guns.vk7.tally = true; a.chose = 0; const A = sent(a); A.pick.at = b.chose + 1; take(b, A); expect(gunSave(b, 'vk7').tally).toBe(true); });
  it('the newest choices win, and nothing locked can be chosen', () => {
    const a = fresh(); a.choice.level = 'elite'; const A = sent(a); expect(A.pick.v.level).toBe('elite'); const b = fresh(); take(b, A); expect(b.choice.level).toBe('elite'); b.choice.level = 'easy'; const B = sent(b); expect(B.pick.at).toBeGreaterThanOrEqual(A.pick.at);
    const c = fresh(); take(c, { pick: { at: 5, v: { suit: 'sovereign', primary: 'longbow', secondary: 'vk7', level: 'nope', 'g.vk7': 'singularity,gem,x3,,,,0' } } }); expect(c.equip.suit).toBe('field'); expect(c.primary).toBe('vk7'); expect(c.secondary).toBe('wren'); expect(c.choice.level).toBe('medium'); expect(c.guns.vk7.finish).toBe('stock');
  });
  it('keeps the stars the site put in the save', () => { const a = fresh(); save(a); const s = JSON.parse(box.get('fuseline-v1')!); s.stars = { 1: 3, 2: 1 }; box.set('fuseline-v1', JSON.stringify(s)); a.stars[2] = 2; save(a); expect(JSON.parse(box.get('fuseline-v1')!).stars).toEqual({ 1: 3, 2: 2 }); expect(load().stars).toEqual({ 1: 3, 2: 2 }); });
  it('starts again from a broken save', () => { for (const bad of ['{', 'null', '7', '[]', '{"guns":null,"copies":null}']) { box.set('fuseline-v1', bad); const p = load(); play(p, 1, true); save(p); expect(load().xp).toBe(p.xp); } });
  it('fits the server\'s limits with everything unlocked and forty devices', () => {
    const p = fresh(); p.xp = 1e7; p.credits = 1e6; contracts(p, 'x'); for (const c of COSMETICS) if (c.cost) purchase(p, c); for (const g of GUNS) { const s = gunSave(p, g.id); s.xp = 1e6; s.kills = 9999; s.finish = 'singularity'; s.charm = 'round'; for (const a of ATTACHMENTS) if (a.fits.includes(g.cls)) s.parts[a.slot] = a.id; } play(p, 9, true); play(p, 9, false); p.stats.plants = p.stats.defuses = 9; p.stats.bestWave = 30; const f = sent(p); expect(Object.keys(Object.values(f.cnt)[0] as object).length).toBeLessThan(13);
    expect(cleanSave(f, Date.now())).toEqual({ ...f, has: [...f.has].sort() }); for (const v of Object.values(choices(p))) expect(v.length).toBeLessThan(49);
  });
});
describe('stars', () => { it('go up with a clearer win, and a loss has none', () => { const m = { won: true, us: 7, them: 0, wave: 0, kills: 10, deaths: 4 }; expect([6, 4, 2].map((them) => starsFor('defuse', { ...m, them }))).toEqual([1, 2, 3]); expect(starsFor('defuse', { ...m, won: false })).toBe(0); expect([4, 5, 10, 15].map((wave) => starsFor('survival', { ...m, won: false, wave }))).toEqual([0, 1, 2, 3]); expect([39, 33, 25].map((them) => starsFor('tdm', { ...m, us: 40, them }))).toEqual([1, 2, 3]); expect([20, 8, 3].map((deaths) => starsFor('gungame', { ...m, deaths, kills: 12 }))).toEqual([1, 2, 3]); }); });
