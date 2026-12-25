// Every number that shapes the game lives here.
import { clamp, lerp } from './util.js';

export const WORLD = 6000;
export const PLAYERS = 50;
export const MAX_SIZE = 12;

// Meat needed to reach each size (index = size).
export const SIZE_AT = [0, 0, 9, 22, 40, 64, 95, 132, 178, 232, 300, 385, 490];
export const sizeFor = mass => { let s = 1; while (s < MAX_SIZE && mass >= SIZE_AT[s + 1]) s++; return s; };
export const radiusFor = size => 21 * (1 + 0.158 * (size - 1));

/* ---------- Permanent upgrades, paid in bones ---------- */
export const UPGRADES = [
  { id: 'strength', name: 'Strength', icon: 'fist', what: 'Bite damage', per: 0.07, show: v => `+${Math.round(v * 100)}%` },
  { id: 'teeth', name: 'Teeth', icon: 'tooth', what: 'Bite reach, and damage to walls and cars', per: 0.05, show: v => `+${Math.round(v * 100)}%` },
  { id: 'hide', name: 'Hide', icon: 'heart', what: 'Health', per: 0.09, show: v => `+${Math.round(v * 100)}%` },
  { id: 'legs', name: 'Legs', icon: 'speed', what: 'Move speed', per: 0.022, show: v => `+${Math.round(v * 100)}%` },
  { id: 'lunge', name: 'Lunge', icon: 'lunge', what: 'Lunge distance and jaw recharge', per: 0.035, show: v => `+${Math.round(v * 100)}%` },
  { id: 'gut', name: 'Appetite', icon: 'meat', what: 'Growth from every meal', per: 0.05, show: v => `+${Math.round(v * 100)}%` },
  { id: 'heal', name: 'Healing', icon: 'heal', what: 'Health regained each second', per: 0.0022, show: v => `${(v * 100).toFixed(1)}%` },
  { id: 'nose', name: 'Scavenging', icon: 'bone', what: 'Bones found', per: 0.08, show: v => `+${Math.round(v * 100)}%` },
];
export const MAX_LEVEL = 10;
export const upgradeCost = level => Math.round(50 * 1.55 ** level / 10) * 10;
export const noUpgrades = () => Object.fromEntries(UPGRADES.map(u => [u.id, 0]));

/* ---------- Monsters, paid in genes ---------- */
export const MONSTERS = [
  { id: 'gnaw', name: 'Gnaw', price: 0, hp: 200, dmg: 38, speed: 100, trait: 'All-rounder', text: 'No weak spots. A good first monster.' },
  { id: 'skitter', name: 'Skitter', price: 10, hp: 150, dmg: 34, speed: 118, trait: 'Quick jaws', text: 'Jaws recharge 20% faster.', cool: 0.8 },
  { id: 'brick', name: 'Brickback', price: 16, hp: 290, dmg: 36, speed: 90, trait: 'Shell', text: 'Bites from behind do no extra damage.', shell: true },
  { id: 'slurp', name: 'Slurp', price: 22, hp: 190, dmg: 36, speed: 102, trait: 'Long tongues', text: 'Reels in food from much further away.', tongue: 1.8 },
  { id: 'mawler', name: 'Mawler', price: 30, hp: 185, dmg: 52, speed: 98, trait: 'Big mouth', text: 'The hardest bite in the city.' },
  { id: 'dozer', name: 'Dozer', price: 38, hp: 255, dmg: 40, speed: 94, trait: 'Wrecker', text: 'Breaks things two sizes early.', wreck: 2 },
  { id: 'thornet', name: 'Thornet', price: 48, hp: 215, dmg: 38, speed: 101, trait: 'Spines', text: 'Biters take 30% of their own damage.', thorns: 0.3 },
  { id: 'vesper', name: 'Vesper', price: 60, hp: 180, dmg: 42, speed: 112, trait: 'Ghost lunge', text: 'Cannot be hurt while lunging.', ghost: true },
  { id: 'glutton', name: 'Glutton', price: 75, hp: 240, dmg: 40, speed: 96, trait: 'Bottomless', text: 'Grows 25% faster from every meal.', gut: 1.25 },
  { id: 'sovereign', name: 'Sovereign', price: 110, hp: 260, dmg: 48, speed: 106, trait: 'Apex', text: 'Strong everywhere. The one to beat.' },
];
export const monsterById = id => MONSTERS.find(m => m.id === id) || MONSTERS[0];

/* ---------- Teeth, paid in genes ---------- */
export const JAWS = [
  { id: 'nippers', name: 'Nippers', price: 0, text: 'The teeth you were born with.' },
  { id: 'saw', name: 'Sawteeth', price: 12, text: 'Bites bleed for another 40% over 3 seconds.', bleed: 0.4 },
  { id: 'crusher', name: 'Crushers', price: 18, text: 'Double damage to walls and cars, and break them a size early.', struct: 2, wreck: 1 },
  { id: 'hook', name: 'Hooks', price: 26, text: 'Bite from 35% further away.', reach: 1.35 },
  { id: 'venom', name: 'Venom fangs', price: 34, text: 'Bites slow your target by 35% for 2 seconds.', slow: 0.35 },
  { id: 'leech', name: 'Leech fangs', price: 45, text: 'Heal for 25% of the damage you bite.', leech: 0.25 },
  { id: 'king', name: 'Kingmakers', price: 70, text: 'Bites from behind do double damage, not half as much again.', back: 2 },
];
export const jawsById = id => JAWS.find(j => j.id === id) || JAWS[0];

/* ---------- Mutations: picked mid-match as you grow ---------- */
export const MUTATIONS = [
  { id: 'jaw', name: 'Bone breaker', icon: 'fist', text: '+20% bite damage', max: 3, apply: m => { m.k.dmg *= 1.2; } },
  { id: 'hide', name: 'Thick hide', icon: 'heart', text: '+22% health', max: 3, apply: m => { m.k.hp *= 1.22; } },
  { id: 'legs', name: 'Extra sinew', icon: 'speed', text: '+9% speed', max: 3, apply: m => { m.k.speed *= 1.09; } },
  { id: 'snap', name: 'Quick snap', icon: 'timer', text: 'Jaws recharge 18% faster', max: 3, apply: m => { m.k.cool *= 0.82; } },
  { id: 'spring', name: 'Spring legs', icon: 'lunge', text: '+25% lunge distance', max: 2, apply: m => { m.k.lunge *= 1.25; } },
  { id: 'regen', name: 'Regrowth', icon: 'heal', text: 'Heal 1.5% a second', max: 2, apply: m => { m.k.regen += 0.015; } },
  { id: 'blood', name: 'Bloodthirst', icon: 'drop', text: 'Heal for 18% of bite damage', max: 2, apply: m => { m.k.leech += 0.18; } },
  { id: 'spines', name: 'Spines', icon: 'spike', text: 'Biters take 25% back', max: 2, apply: m => { m.k.thorns += 0.25; } },
  { id: 'tongue', name: 'Sticky tongues', icon: 'tongue', text: '+50% tongue reach', max: 2, apply: m => { m.k.tongue *= 1.5; } },
  { id: 'wreck', name: 'Wrecking jaw', icon: 'wall', text: 'Break things 2 sizes early, twice as fast', max: 1, apply: m => { m.k.wreck += 2; m.k.struct *= 2; } },
  { id: 'gut', name: 'Second stomach', icon: 'meat', text: '+25% growth', max: 2, apply: m => { m.k.gut *= 1.25; } },
];
export const MUTATE_AT = [2, 4, 6, 8, 10];   // sizes that offer a pick

/* ---------- Things lying about ---------- */
export const PICKUPS = {
  haunch: { name: 'Meat', time: 0 },
  rage: { name: 'Rage', time: 8, text: 'Bites hit 50% harder' },
  rush: { name: 'Rush', time: 8, text: '30% faster' },
  shell: { name: 'Iron hide', time: 10, text: 'Take half damage' },
  bones: { name: 'Bones', time: 0 },
  gene: { name: 'Gene', time: 0 },
};
export const ZOMBIES = {
  shambler: { hp: 1, r: 11, speed: 34, meat: 1, bones: 1 },
  runner: { hp: 1, r: 10, speed: 92, meat: 2, bones: 2 },
  brute: { hp: 60, r: 20, speed: 42, meat: 7, bones: 9 },
  glower: { hp: 1, r: 11, speed: 70, meat: 3, bones: 3, gene: 1 },
};
// size: how big a monster must be to break it.
export const THINGS = {
  door: { hp: 26, size: 1, meat: 0, bones: 0 },
  glass: { hp: 14, size: 1, meat: 0, bones: 0 },
  desk: { hp: 34, size: 2, meat: 0.5, bones: 1 },
  crate: { hp: 34, size: 1, meat: 0.5, bones: 2, drop: 0.75 },
  fridge: { hp: 60, size: 3, meat: 1, bones: 4, gene: 1 },
  safe: { hp: 80, size: 3, meat: 0, bones: 25 },
  tree: { hp: 60, size: 4, meat: 1, bones: 1 },
  car: { hp: 110, size: 4, meat: 5, bones: 10, drop: 0.35 },
  wall: { hp: 80, size: 5, meat: 0.8, bones: 1 },
  container: { hp: 240, size: 7, meat: 4, bones: 14, drop: 1 },
};

/* ---------- Arenas ---------- */
export const ARENAS = [
  { id: 'maple', name: 'Maple Street', crowns: 0, gear: 0, pay: 1, text: 'Quiet suburb. Mild neighbors.', house: 1, tree: 1, car: 0.8, container: 0, runner: 0.08, brute: 0.02 },
  { id: 'dock', name: 'Dockside', crowns: 1, gear: 2, pay: 1.35, text: 'Warehouses, crates and tight gaps.', house: 0.8, tree: 0.15, car: 0.8, container: 1, runner: 0.12, brute: 0.05 },
  { id: 'frost', name: 'Frostburg', crowns: 3, gear: 4, pay: 1.8, text: 'Snowed in. Brutes roam the drifts.', house: 1, tree: 1.2, car: 0.6, container: 0.15, runner: 0.08, brute: 0.11 },
  { id: 'night', name: 'Night Market', crowns: 6, gear: 6, pay: 2.4, text: 'Lights out. The worst of the worst.', house: 1.3, tree: 0.4, car: 1.2, container: 0.3, runner: 0.22, brute: 0.08 },
];

/* ---------- Difficulty ---------- */
// skill runs 0 (easy) to 1 (elite). Adaptive slides along the same line.
export const DIFFICULTIES = [
  { id: 'easy', name: 'Easy', skill: 0.05, pay: 0.8, text: 'Slow, clumsy rivals that mostly leave you be.' },
  { id: 'medium', name: 'Medium', skill: 0.35, pay: 1, text: 'Rivals fight back and run when they are losing.' },
  { id: 'hard', name: 'Hard', skill: 0.68, pay: 1.4, text: 'Rivals dodge, go for your back and pick fights.' },
  { id: 'elite', name: 'Elite', skill: 1, pay: 2, text: 'Fast, geared up and hunting you.' },
  { id: 'adaptive', name: 'Adaptive', skill: null, pay: null, text: 'Follows your form, match by match and minute by minute.' },
];
export const skillPay = s => s < 0.35 ? lerp(0.75, 1, s / 0.35) : s < 0.68 ? lerp(1, 1.4, (s - 0.35) / 0.33) : lerp(1.4, 2, (s - 0.68) / 0.32);

export const brainFor = s => ({
  skill: s,
  think: lerp(0.5, 0.12, s),             // seconds between decisions
  aim: lerp(0.55, 0.05, s),              // radians of lunge error
  dodge: clamp((s - 0.25) * 1.1, 0, 0.8), // chance to sidestep a loaded jaw
  kite: clamp((s - 0.2) * 1.3, 0, 1),    // backs off while the jaws recharge
  nerve: lerp(1.5, 0.98, s),             // how much stronger it must feel before attacking
  sight: lerp(340, 620, s),
  dmg: lerp(0.62, 1.04, s),
  hp: lerp(0.78, 1.04, s),
  speed: lerp(0.88, 1.0, s),
  eat: lerp(0.7, 1.05, s),               // growth
  onYou: lerp(0.35, 1.05, s),            // how tempting the player looks
});

// Closing ring: [time it is reached, radius].
export const RING = [[0, 4300], [14, 4300], [50, 2900], [85, 2000], [118, 1300], [148, 800], [176, 430], [204, 170], [232, 0]];
export const ringRadius = t => {
  for (let i = 1; i < RING.length; i++) if (t < RING[i][0]) return lerp(RING[i - 1][1], RING[i][1], (t - RING[i - 1][0]) / (RING[i][0] - RING[i - 1][0]));
  return 0;
};
export const ringHurt = t => lerp(0.03, 0.14, clamp(t / 220, 0, 1));  // share of health lost per second outside

export const COLORS = ['#1fa2f0', '#f0483e', '#35b257', '#f5b21a', '#9a5cf0', '#ff7a2f', '#17b8a6', '#ee4f9b', '#8c9bab', '#a8c81e', '#7a4a2c', '#f2efe6'];
export const NAMES = ['Chompsky', 'Munchkin', 'BiteSize', 'Nomad', 'Gristle', 'Tibia', 'LunchLady', 'Fang Shui', 'Gobbles', 'Toothache', 'Ribcage', 'SnackTime', 'Molar Bear', 'Crumbs', 'Marrow', 'Big Dave', 'Grubz', 'Nibbler', 'Clawdia', 'Gulpzilla', 'Chewie Lewis', 'Maude', 'Fidget', 'Sir Loin', 'Offal Nice', 'Kneecaps', 'Drool', 'Beryl', 'Scabs', 'Hungry Ian', 'Plaque', 'Bitey', 'Jawdan', 'Mandy Bull', 'Spleen', 'Gutsy', 'Tartar', 'Pancreas', 'Moist', 'Overbite', 'Kevin', 'Mortimer', 'Slobber', 'Incisor Al', 'Bonejour', 'Swallow', 'Dentata', 'Peckish', 'Feral Beryl', 'Yum Yum', 'Stubs', 'Gravy', 'Rusk', 'Brisket', 'Lil Wound', 'Dribbles', 'Tina', 'Gnasher', 'Hangry', 'Leftovers'];
