import { Rng } from './math';
import { ATTACHMENTS, GUNS, Parts, WEAPONS } from './weapons';
import { Cosmetic, COSMETICS, Kind } from './cosmetics';
import type { Level } from './bot';

export interface GunSave { xp: number; kills: number; parts: Parts; finish: string; charm: string; tally: boolean }
export interface Contract { id: string; text: string; need: number; have: number; reward: number; claimed: boolean; key: string }
export interface Settings { quality: string; fps: 'off' | 'simple' | 'full'; cap: number; sens: number; adsSens: number; fov: number; vol: number; invert: boolean; gyro: boolean; gyroSens: number; autofire: boolean; assist: number; touchScale: number; touch: Record<string, [number, number]>; cross: { style: string; color: string; size: number; gap: number; dot: boolean }; touchSens: number; holdAds: boolean; shake: boolean; amb: number; blood: boolean; numbers: boolean }
export interface Profile { v: number; xp: number; credits: number; rp: number; owned: string[]; equip: Record<Exclude<Kind, 'finish' | 'charm'>, string>; guns: Record<string, GunSave>; primary: string; secondary: string; contracts: { day: string; list: Contract[] }; adapt: number; habits: { A: number; B: number }; stats: { matches: number; wins: number; kills: number; deaths: number; heads: number; plants: number; defuses: number; bestWave: number }; settings: Settings; choice: { mode: string; level: Level; side: string };
  /** For the site: stars per bot level (1 to 5), all levels open, and the level played last. */ stars: Record<string, number>; unlocked: number; last: number;
  /** For the account (../save.ts): this copy of the save, every copy's counters, and when the choices were made. */ me: string; copies: Record<string, Record<string, number>>; chose: number }

export const defaults = (): Profile => ({
  v: 1, xp: 0, credits: 300, rp: 0, owned: [], equip: { suit: 'field', gloves: 'black', bomb: 'mk1', beep: 'classic', blast: 'fire', banner: 'plain' }, guns: {}, primary: 'vk7', secondary: 'wren', contracts: { day: '', list: [] }, adapt: 0.3, habits: { A: 0, B: 0 },
  stats: { matches: 0, wins: 0, kills: 0, deaths: 0, heads: 0, plants: 0, defuses: 0, bestWave: 0 },
  settings: { quality: 'auto', fps: 'simple', cap: 0, sens: 1, adsSens: 0.8, fov: 75, vol: 0.8, invert: false, gyro: false, gyroSens: 1, autofire: false, assist: 0.6, touchScale: 1, touch: {}, cross: { style: 'cross', color: '#7dffb0', size: 6, gap: 4, dot: false }, touchSens: 1, holdAds: true, shake: true, amb: 0.6, blood: true, numbers: true },
  choice: { mode: 'defuse', level: 'medium', side: 'CT' }, stars: {}, unlocked: 5, last: 2, me: '', copies: {}, chose: 0,
});

/** Stars for a finished match, 0 when it was lost. `STAR_GOALS` says the same in words. */
export function starsFor(mode: string, m: { won: boolean; us: number; them: number; wave: number; kills: number; deaths: number }): number {
  if (mode === 'survival') return m.wave >= 15 ? 3 : m.wave >= 10 ? 2 : m.wave >= 5 ? 1 : 0; if (!m.won) return 0;
  if (mode === 'defuse') return m.them <= 2 ? 3 : m.them <= 4 ? 2 : 1; if (mode === 'tdm') return m.us - m.them >= 15 ? 3 : m.us - m.them >= 7 ? 2 : 1;
  const r = m.kills / Math.max(1, m.deaths); return r >= 2 ? 3 : r >= 1.2 ? 2 : 1;
}
export const STAR_GOALS: Record<string, string> = { defuse: 'Win for a star. Lose 4 rounds or fewer for two, 2 or fewer for three.', tdm: 'Win for a star. Win by 7 for two, by 15 for three.', gungame: 'Win for a star. Get 1.2 kills per death for two, 2 for three.', survival: 'Reach wave 5 for a star, wave 10 for two, wave 15 for three.' };

export const levelNeed = (l: number) => 700 + (l - 1) * 220;
export function levelOf(xp: number) { let l = 1; while (xp >= levelNeed(l) && l < 100) { xp -= levelNeed(l); l++; } return { level: l, into: xp, need: levelNeed(l) }; }
export const gunNeed = (l: number) => 250 + l * 70;
export function gunLevel(xp: number) { let l = 1; while (l < 20 && xp >= gunNeed(l)) { xp -= gunNeed(l); l++; } return { level: l, into: xp, need: gunNeed(l) }; }
export const gunSave = (p: Profile, id: string): GunSave => (p.guns[id] ??= { xp: 0, kills: 0, parts: {}, finish: 'stock', charm: 'none', tally: true });
export const RANKS = ['Recruit', 'Scout', 'Sentry', 'Raider', 'Specialist', 'Vanguard', 'Phantom', 'Apex'];
export function rankOf(rp: number) { const i = Math.min(RANKS.length - 1, Math.floor(rp / 300)); return { name: RANKS[i], tier: 3 - Math.min(2, Math.floor((rp % 300) / 100)), i, into: rp % 100, next: 100 }; }

export function canEquip(p: Profile, x: Cosmetic, gun?: string): { ok: boolean; why: string; buy: boolean } {
  if (x.mastery) { const l = gun ? gunLevel(gunSave(p, gun).xp).level : 0; return l >= x.mastery ? { ok: true, why: '', buy: false } : { ok: false, why: `Weapon level ${x.mastery}`, buy: false }; }
  if (x.cost === 0 || p.owned.includes(x.kind + ':' + x.id)) return { ok: true, why: '', buy: false };
  if (levelOf(p.xp).level < x.level) return { ok: false, why: `Player level ${x.level}`, buy: false };
  return { ok: false, why: `${x.cost} credits`, buy: p.credits >= x.cost };
}
export function purchase(p: Profile, x: Cosmetic): boolean { const s = canEquip(p, x); if (s.ok || !s.buy) return false; p.credits -= x.cost; p.owned.push(x.kind + ':' + x.id); return true; }
export const partOpen = (p: Profile, gun: string, id: string) => gunLevel(gunSave(p, gun).xp).level >= (ATTACHMENTS.find((a) => a.id === id)?.at ?? 1);
export const gunOpen = (p: Profile, id: string) => levelOf(p.xp).level >= WEAPONS[id].level;

export function contracts(p: Profile, day: string): Contract[] {
  if (p.contracts.day === day) return p.contracts.list; let s = 0; for (const ch of day) s = (s * 33 + ch.charCodeAt(0)) | 0; const r = new Rng(s), g1 = r.pick(GUNS.filter((g) => gunOpen(p, g.id)));
  const pool: Omit<Contract, 'have' | 'claimed'>[] = [
    { id: 'k', key: 'kills', text: 'Eliminate 25 enemies', need: 25, reward: 250 }, { id: 'h', key: 'heads', text: 'Land 10 headshot kills', need: 10, reward: 300 }, { id: 'w', key: 'wins', text: 'Win 2 matches', need: 2, reward: 350 }, { id: 'g', key: 'gun:' + g1.id, text: `Get 12 kills with the ${g1.name}`, need: 12, reward: 300 },
    { id: 'o', key: 'objective', text: 'Plant or defuse 3 bombs', need: 3, reward: 300 }, { id: 'n', key: 'nades', text: 'Get 3 grenade kills', need: 3, reward: 350 }, { id: 'r', key: 'rounds', text: 'Win 10 rounds', need: 10, reward: 250 }, { id: 'a', key: 'assists', text: 'Earn 6 assists', need: 6, reward: 200 }, { id: 'm', key: 'multi', text: 'Get a triple kill twice', need: 2, reward: 350 }];
  p.contracts = { day, list: r.shuffle(pool).slice(0, 3).map((x) => ({ ...x, have: 0, claimed: false })) }; return p.contracts.list;
}
export interface Tally { kills: number; heads: number; deaths: number; assists: number; objective: number; nades: number; rounds: number; multi: number; guns: Record<string, { k: number; h: number }>; plants: number; defuses: number }
export const newTally = (): Tally => ({ kills: 0, heads: 0, deaths: 0, assists: 0, objective: 0, nades: 0, rounds: 0, multi: 0, guns: {}, plants: 0, defuses: 0 });
export interface Reward { lines: { text: string; xp: number }[]; xp: number; credits: number; rp: number; before: number; after: number; unlocks: string[]; contracts: string[]; guns: { id: string; from: number; to: number }[] }
const DIFF: Record<Level, number> = { easy: 0.7, medium: 1, hard: 1.35, elite: 1.8, adaptive: 1.15 };
export function award(p: Profile, t: Tally, o: { level: Level; mode: string; won: boolean; finished: boolean; wave: number; day: string }): Reward {
  const m = DIFF[o.level], lines: Reward['lines'] = [], add = (text: string, xp: number) => { if (Math.round(xp)) lines.push({ text, xp: Math.round(xp) }); };
  add(`${t.kills} eliminations`, t.kills * 60); add(`${t.heads} headshots`, t.heads * 25); add(`${t.assists} assists`, t.assists * 30); add(`${t.objective} plants and defuses`, t.objective * 100); add(`${t.rounds} rounds won`, t.rounds * 50); if (o.mode === 'survival') add(`Reached wave ${o.wave}`, o.wave * 60);
  if (o.finished) add('Match finished', 200); if (o.won) add('Victory', 350); const base = lines.reduce((a, b) => a + b.xp, 0); if (m !== 1) add(`${o.level[0].toUpperCase() + o.level.slice(1)} difficulty`, base * (m - 1));
  const xp = lines.reduce((a, b) => a + b.xp, 0), b = levelOf(p.xp).level; p.xp += xp; const a = levelOf(p.xp).level; let credits = Math.round(xp * 0.16) + (a - b) * 200, rp = 0;
  if (o.mode === 'defuse' && o.finished) { rp = o.won ? Math.round(26 * m) : -Math.min(p.rp, Math.round(16 / m)); p.rp += rp; }
  const unlocks: string[] = []; for (const g of GUNS) if (g.level > b && g.level <= a) unlocks.push(`${g.name} is now in the buy menu`); for (const x of COSMETICS) if (!x.mastery && x.cost && x.level > b && x.level <= a) unlocks.push(`${x.name} (${x.kind}) is now in the locker`);
  const guns: Reward['guns'] = []; for (const [id, k] of Object.entries(t.guns)) { if (!WEAPONS[id] || WEAPONS[id].cls === 'nade') continue; const s = gunSave(p, id), from = gunLevel(s.xp).level; s.xp += k.k * 100 + k.h * 40; s.kills += k.k; const to = gunLevel(s.xp).level; guns.push({ id, from, to }); for (const q of ATTACHMENTS) if (q.at > from && q.at <= to && q.fits.includes(WEAPONS[id].cls)) unlocks.push(`${q.name} for ${WEAPONS[id].name}`); for (const x of COSMETICS) if (x.mastery && x.mastery > from && x.mastery <= to) unlocks.push(`${x.name} for ${WEAPONS[id].name}`); }
  const done: string[] = []; for (const q of contracts(p, o.day)) { if (q.claimed) continue; const v = q.key.startsWith('gun:') ? t.guns[q.key.slice(4)]?.k ?? 0 : q.key === 'wins' ? (o.won ? 1 : 0) : ((t as any)[q.key] ?? 0); q.have = Math.min(q.need, q.have + v); if (q.have >= q.need) { q.claimed = true; credits += q.reward; done.push(`${q.text} (+${q.reward} credits)`); } }
  p.credits += credits; const s = p.stats; if (o.finished) s.matches++; if (o.won) s.wins++; s.kills += t.kills; s.deaths += t.deaths; s.heads += t.heads; s.plants += t.plants; s.defuses += t.defuses; if (o.mode === 'survival') s.bestWave = Math.max(s.bestWave, o.wave);
  return { lines, xp, credits, rp, before: b, after: a, unlocks, contracts: done, guns };
}
