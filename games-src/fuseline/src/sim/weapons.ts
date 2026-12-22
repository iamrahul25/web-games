import { Rng } from './math';

export type Cls = 'pistol' | 'smg' | 'rifle' | 'shotgun' | 'sniper' | 'knife' | 'nade';
export interface Weapon {
  id: string; name: string; cls: Cls; price: number; level: number; kill: number;
  dmg: number; head: number; armor: number; falloff: number; pellets: number; pen: number;
  rpm: number; auto: boolean; mag: number; reserve: number; reload: number; draw: number;
  spread: number; move: number; kick: number; side: number; zoom: number; adsSpread: number; speed: number; loud: number; scope: boolean; blurb: string;
}
const base = { kill: 300, head: 4, falloff: 0.96, pellets: 1, pen: 0.6, auto: true, zoom: 1.25, adsSpread: 0.6, loud: 45, scope: false, draw: 0.6 };
const list: Weapon[] = [
  { ...base, id: 'wren', name: 'Wren 9', cls: 'pistol', price: 0, level: 1, dmg: 29, armor: 0.55, rpm: 380, auto: false, mag: 15, reserve: 60, reload: 1.7, spread: 0.007, move: 0.025, kick: 0.013, side: 0.003, speed: 1, falloff: 0.88, pen: 0.2, draw: 0.35, blurb: 'Dependable sidearm. Free every round.' },
  { ...base, id: 'kestrel', name: 'Kestrel .45', cls: 'pistol', price: 500, level: 2, dmg: 36, armor: 0.6, rpm: 330, auto: false, mag: 12, reserve: 48, reload: 1.8, spread: 0.006, move: 0.028, kick: 0.018, side: 0.004, speed: 0.99, falloff: 0.88, pen: 0.3, draw: 0.35, blurb: 'Heavier rounds, steady at mid range.' },
  { ...base, id: 'hammer', name: 'Hammer .50', cls: 'pistol', price: 700, level: 6, dmg: 58, armor: 0.88, rpm: 200, auto: false, mag: 7, reserve: 35, reload: 2.1, spread: 0.0055, move: 0.05, kick: 0.045, side: 0.01, speed: 0.96, falloff: 0.9, pen: 0.7, draw: 0.5, loud: 55, blurb: 'One clean headshot ends it.' },
  { ...base, id: 'swift', name: 'Swift-9', cls: 'smg', price: 1250, level: 1, kill: 600, dmg: 26, armor: 0.58, rpm: 850, mag: 30, reserve: 120, reload: 2, spread: 0.012, move: 0.016, kick: 0.0085, side: 0.004, speed: 0.98, falloff: 0.84, pen: 0.3, blurb: 'Fast, cheap, deadly up close.' },
  { ...base, id: 'hornet', name: 'Hornet PDW', cls: 'smg', price: 2300, level: 5, kill: 450, dmg: 25, armor: 0.7, rpm: 920, mag: 50, reserve: 100, reload: 2.7, spread: 0.0105, move: 0.018, kick: 0.0078, side: 0.0045, speed: 0.96, falloff: 0.87, pen: 0.4, blurb: 'Fifty rounds and no reason to stop.' },
  { ...base, id: 'vk7', name: 'VK-7', cls: 'rifle', price: 2700, level: 1, dmg: 36, armor: 0.78, rpm: 600, mag: 30, reserve: 90, reload: 2.4, spread: 0.0042, move: 0.06, kick: 0.0155, side: 0.0065, speed: 0.88, falloff: 0.98, pen: 1, blurb: 'Hard kick, one-tap headshots at any range.' },
  { ...base, id: 'aegis', name: 'Aegis M5', cls: 'rifle', price: 2900, level: 1, dmg: 32, armor: 0.72, rpm: 680, mag: 30, reserve: 90, reload: 2.6, spread: 0.0035, move: 0.055, kick: 0.012, side: 0.0045, speed: 0.9, falloff: 0.97, pen: 0.9, blurb: 'Precise and controllable.' },
  { ...base, id: 'lancer', name: 'Lancer AR', cls: 'rifle', price: 3300, level: 8, dmg: 31, armor: 0.86, rpm: 640, mag: 30, reserve: 90, reload: 3, spread: 0.0034, move: 0.058, kick: 0.0115, side: 0.004, speed: 0.88, zoom: 2.2, adsSpread: 0.35, falloff: 0.98, pen: 1, blurb: 'Built-in optic for holding long angles.' },
  { ...base, id: 'breaker', name: 'Breaker 12', cls: 'shotgun', price: 1700, level: 3, kill: 900, dmg: 19, head: 1.6, armor: 0.7, pellets: 8, rpm: 95, auto: false, mag: 7, reserve: 32, reload: 3, spread: 0.042, move: 0.01, kick: 0.05, side: 0.01, speed: 0.92, falloff: 0.62, pen: 0, adsSpread: 0.85, blurb: 'Owns every tight corner.' },
  { ...base, id: 'scout', name: 'Pathfinder', cls: 'sniper', price: 1700, level: 4, dmg: 82, armor: 0.85, rpm: 52, auto: false, mag: 10, reserve: 50, reload: 2.8, spread: 0.03, move: 0.02, kick: 0.04, side: 0.004, speed: 0.98, zoom: 4, adsSpread: 0.02, falloff: 0.99, pen: 1.2, scope: true, blurb: 'Light sniper that rewards headshots.' },
  { ...base, id: 'longbow', name: 'Longbow', cls: 'sniper', price: 4750, level: 7, kill: 100, dmg: 116, armor: 0.97, rpm: 41, auto: false, mag: 5, reserve: 25, reload: 3.5, spread: 0.06, move: 0.12, kick: 0.07, side: 0.006, speed: 0.8, zoom: 5, adsSpread: 0.008, falloff: 0.995, pen: 1.6, scope: true, draw: 1, loud: 60, blurb: 'One shot. One elimination.' },
  { ...base, id: 'talon', name: 'Talon', cls: 'knife', price: 0, level: 1, kill: 1500, dmg: 45, head: 1, armor: 0.85, rpm: 110, mag: 1, reserve: 0, reload: 0, spread: 0, move: 0, kick: 0, side: 0, speed: 1.06, pen: 0, loud: 6, zoom: 1, draw: 0.3, blurb: 'Quiet, fast, humiliating.' },
];
const nade = (id: string, name: string, price: number, blurb: string): Weapon => ({ ...base, id, name, cls: 'nade', price, level: 1, dmg: 0, armor: 0, rpm: 60, auto: false, mag: 1, reserve: 0, reload: 0, spread: 0, move: 0, kick: 0, side: 0, speed: 1, zoom: 1, loud: 10, draw: 0.35, blurb });
list.push(nade('frag', 'Frag', 300, 'Damages everyone near the blast.'), nade('flash', 'Flash', 200, 'Blinds anyone looking at it.'), nade('smoke', 'Smoke', 300, 'Blocks sight for 15 seconds.'), nade('fire', 'Incendiary', 500, 'Denies an area with flames.'), nade('decoy', 'Decoy', 50, 'Fakes gunfire to mislead bots.'));

export const WEAPONS: Record<string, Weapon> = Object.fromEntries(list.map((w) => [w.id, w]));
export const GUNS = list.filter((w) => w.cls !== 'nade' && w.cls !== 'knife');
export const NADES = list.filter((w) => w.cls === 'nade');
export const NADE_MAX: Record<string, number> = { frag: 1, flash: 2, smoke: 1, fire: 1, decoy: 1 };
export const GUN_ORDER = ['swift', 'hornet', 'vk7', 'aegis', 'lancer', 'breaker', 'scout', 'longbow', 'kestrel', 'hammer', 'wren', 'talon'];

export type Slot = 'sight' | 'muzzle' | 'grip' | 'mag';
export interface Attachment { id: string; slot: Slot; name: string; at: number; good: string; bad: string; fits: Cls[]; mod: (w: Weapon) => void }
const long: Cls[] = ['smg', 'rifle', 'shotgun', 'sniper'], most: Cls[] = ['pistol', ...long];
/** `at` is the weapon mastery level that unlocks the part. Every part costs something. */
export const ATTACHMENTS: Attachment[] = [
  { id: 'dot', slot: 'sight', name: 'Red Dot', at: 2, good: 'Clear sight picture', bad: 'Slower draw', fits: ['pistol', 'smg', 'rifle', 'shotgun'], mod: (w) => { w.adsSpread *= 0.85; w.zoom = Math.max(w.zoom, 1.35); w.draw *= 1.1; } },
  { id: 'holo', slot: 'sight', name: 'Holo Sight', at: 5, good: 'More zoom', bad: 'Slightly slower movement', fits: ['smg', 'rifle', 'shotgun'], mod: (w) => { w.adsSpread *= 0.8; w.zoom = Math.max(w.zoom, 1.6); w.speed -= 0.015; } },
  { id: 'x3', slot: 'sight', name: '3x Optic', at: 9, good: 'Long-range zoom', bad: 'Slower draw and movement', fits: ['rifle'], mod: (w) => { w.adsSpread *= 0.55; w.zoom = 3; w.draw *= 1.25; w.speed -= 0.03; } },
  { id: 'supp', slot: 'muzzle', name: 'Suppressor', at: 3, good: 'Much quieter, no flash', bad: 'Less range damage', fits: most, mod: (w) => { w.loud *= 0.4; w.falloff *= 0.95; } },
  { id: 'comp', slot: 'muzzle', name: 'Compensator', at: 6, good: 'Less vertical recoil', bad: 'Louder, more sideways kick', fits: most, mod: (w) => { w.kick *= 0.8; w.side *= 1.15; w.loud *= 1.2; } },
  { id: 'barrel', slot: 'muzzle', name: 'Long Barrel', at: 8, good: 'More range damage and penetration', bad: 'Slower movement', fits: long, mod: (w) => { w.falloff = 1 - (1 - w.falloff) * 0.55; w.pen *= 1.25; w.speed -= 0.025; } },
  { id: 'vert', slot: 'grip', name: 'Vertical Grip', at: 4, good: 'Less vertical recoil', bad: 'Slower draw', fits: ['smg', 'rifle', 'shotgun'], mod: (w) => { w.kick *= 0.87; w.draw *= 1.15; } },
  { id: 'angled', slot: 'grip', name: 'Angled Grip', at: 7, good: 'Less sideways recoil, faster draw', bad: 'More vertical recoil', fits: ['smg', 'rifle', 'shotgun'], mod: (w) => { w.side *= 0.7; w.draw *= 0.8; w.kick *= 1.06; } },
  { id: 'ext', slot: 'mag', name: 'Extended Mag', at: 5, good: '+33% magazine', bad: 'Slower reload', fits: most, mod: (w) => { w.mag = Math.round(w.mag * 1.34); w.reload *= 1.2; } },
  { id: 'quick', slot: 'mag', name: 'Quick Mag', at: 7, good: 'Faster reload', bad: 'Smaller magazine', fits: most, mod: (w) => { w.reload *= 0.72; w.mag = Math.max(2, Math.round(w.mag * 0.84)); } },
];
export type Parts = Partial<Record<Slot, string>>;
export function tuned(id: string, parts?: Parts): Weapon {
  const w = WEAPONS[id]; if (!parts) return w;
  const c = { ...w }; for (const p of Object.values(parts)) { const a = ATTACHMENTS.find((x) => x.id === p); if (a && a.fits.includes(w.cls)) a.mod(c); }
  return c;
}

/** Fixed, learnable spray pattern: cumulative [yaw, pitch] per shot, scaled by the weapon's kick. */
const patterns = new Map<string, [number, number][]>();
export function pattern(id: string): [number, number][] {
  let p = patterns.get(id); if (p) return p;
  let seed = 7; for (const c of id) seed = seed * 31 + c.charCodeAt(0);
  const r = new Rng(seed); p = [[0, 0]]; let y = 0, x = 0, dir = r.chance(0.5) ? 1 : -1, run = 6;
  for (let i = 0; i < 60; i++) {
    y += i < 9 ? 1 - i * 0.045 : 0.12 + r.range(-0.12, 0.12);
    if (i > 3) { x += dir * r.range(0.5, 1.1); if (--run <= 0) { dir = -dir; run = r.int(6, 9); } } else x += r.range(-0.2, 0.2);
    p.push([x, y]);
  }
  patterns.set(id, p); return p;
}
