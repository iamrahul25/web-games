import { describe, expect, it } from './kit';
import { ATTACHMENTS, GUNS, pattern, tuned, WEAPONS } from '../src/sim/weapons';
import { COSMETICS } from '../src/sim/cosmetics';
import { award, canEquip, contracts, defaults, gunOpen, gunSave, levelOf, newTally, partOpen, purchase, rankOf } from '../src/sim/progress';
describe('attachments', () => {
  it('each change something, and never touch the base weapon', () => { for (const g of GUNS) { const before = JSON.stringify(WEAPONS[g.id]); for (const a of ATTACHMENTS.filter((x) => x.fits.includes(g.cls))) expect(JSON.stringify(tuned(g.id, { [a.slot]: a.id })), `${a.id} on ${g.id}`).not.toBe(before); expect(JSON.stringify(WEAPONS[g.id])).toBe(before); } });
  it('all state an upside and a downside', () => { for (const a of ATTACHMENTS) { expect(a.good.length).toBeGreaterThan(3); expect(a.bad.length).toBeGreaterThan(3); } });
});
describe('recoil', () => { it('is the same every time so it can be learned, and climbs', () => { for (const id of ['vk7', 'aegis', 'swift']) { expect(pattern(id)).toEqual(pattern(id)); expect(pattern(id).length).toBeGreaterThanOrEqual(WEAPONS[id].mag); } }); });
const win = { level: 'medium' as const, mode: 'defuse', won: true, finished: true, wave: 0, day: '2026-1-1' };
describe('progression', () => {
  it('starts with a usable loadout', () => { const p = defaults(); for (const g of [p.primary, p.secondary, 'swift', 'aegis']) expect(gunOpen(p, g)).toBe(true); for (const [k, v] of Object.entries(p.equip)) expect(canEquip(p, COSMETICS.find((c) => c.kind === k && c.id === v)!).ok, k).toBe(true); });
  it('rewards a match, more on harder bots', () => { const t = { ...newTally(), kills: 14, heads: 5, deaths: 9, rounds: 7, guns: { vk7: { k: 14, h: 5 } } }, a = defaults(), b = defaults(); const r = award(a, t, win), e = award(b, t, { ...win, level: 'elite' }); expect(r.xp).toBeGreaterThan(700); expect(r.after).toBeGreaterThan(1); expect(e.xp).toBeGreaterThan(r.xp * 1.6); expect(gunSave(a, 'vk7').kills).toBe(14); expect(partOpen(a, 'vk7', 'dot')).toBe(true); expect(a.rp).toBeGreaterThan(0); expect(r.lines.reduce((x, l) => x + l.xp, 0)).toBe(r.xp); });
  it('never takes rank below zero', () => { const p = defaults(); award(p, newTally(), { ...win, won: false }); expect(p.rp).toBe(0); expect(rankOf(0).name).toBe('Recruit'); });
  it('sells cosmetics once, at the listed price', () => { const p = defaults(); p.xp = 1e6; p.credits = 5000; const c = COSMETICS.find((x) => x.cost > 0 && !x.mastery)!; expect(purchase(p, c)).toBe(true); expect(p.credits).toBe(5000 - c.cost); expect(purchase(p, c)).toBe(false); expect(canEquip(p, c).ok).toBe(true); });
  it('gives three contracts a day and pays each once', () => { const p = defaults(), l = contracts(p, 'x'); expect(l.length).toBe(3); expect(contracts(p, 'x')).toBe(l); const t = { ...newTally(), kills: 99, heads: 99, objective: 9, nades: 9, rounds: 20, assists: 20, multi: 5, guns: Object.fromEntries(GUNS.map((g) => [g.id, { k: 20, h: 0 }])) }; const r = award(p, t, { ...win, day: 'x' }); award(p, t, { ...win, day: 'x' }); expect(p.contracts.list.every((c) => c.claimed)).toBe(true); expect(r.contracts.length).toBeGreaterThanOrEqual(2); expect(award(p, t, { ...win, day: 'x' }).contracts).toEqual([]); });
  it('takes weeks, not hours, to reach the last unlock', () => { const top = Math.max(...COSMETICS.map((c) => c.level)); let xp = 0; while (levelOf(xp).level < top) xp += 500; expect(xp / 1800).toBeGreaterThan(25); });
});
