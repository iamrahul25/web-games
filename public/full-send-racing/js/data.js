// All tunable content: cars, upgrades, styles, themes, tracks, bot names, missions.
import { hex } from './util.js';

// top m/s, acc m/s2, grip lateral m/s, nitro tank multiplier, sp = factory spoiler. Cheapest first.
// Perks: drift (boost charge), mass (weight in a shunt), pay (prize money)
export const CARS = [
  { id: 'comet', name: 'Comet', kind: 'Hot hatch', note: 'Light, honest, forgiving.', top: 63, acc: 19, grip: 17.2, nitro: 1, cost: 0, paint: '#ff4b1f', sp: 'none' },
  { id: 'ronin', name: 'Ronin', kind: 'Drift coupe', note: 'Lives sideways.', top: 66, acc: 20, grip: 19, nitro: 1.05, drift: 1.3, cost: 2500, paint: '#f3efe4', sp: 'lip' },
  { id: 'brawler', name: 'Brawler', kind: 'Muscle', note: 'Violent off the line.', top: 72, acc: 25, grip: 17.4, nitro: 1.1, mass: 1.5, cost: 7000, paint: '#ffc21a', sp: 'none' },
  { id: 'vento', name: 'Vento', kind: 'Grand tourer', note: 'Does everything well.', top: 75, acc: 23.5, grip: 20, nitro: 1.15, cost: 14000, paint: '#0e8f83', sp: 'lip' },
  { id: 'kestrel', name: 'Kestrel', kind: 'Supercar', note: 'Small, sharp, mid-engined.', top: 78, acc: 25, grip: 21.2, nitro: 1.15, pay: 1.08, cost: 20000, paint: '#6fbf3a', sp: 'none' },
  { id: 'falcon', name: 'Falcon', kind: 'Supercar', note: 'Glued to the road at any speed.', top: 80, acc: 26, grip: 21.8, nitro: 1.2, cost: 26000, paint: '#d8152f', sp: 'none' },
  { id: 'stiletto', name: 'Stiletto', kind: 'Supercar', note: 'A V12 wedge. The crowd pays to see it.', top: 83, acc: 27.5, grip: 22, nitro: 1.2, pay: 1.15, cost: 36000, paint: '#7a3df0', sp: 'lip' },
  { id: 'zenith', name: 'Zenith', kind: 'Hypercar', note: 'Aero first, everything else second.', top: 86, acc: 30, grip: 23.5, nitro: 1.35, cost: 48000, paint: '#20242c', sp: 'none' },
  { id: 'nightjar', name: 'Nightjar', kind: 'Track special', note: 'More grip than sense.', top: 86, acc: 30.5, grip: 25.6, nitro: 1.25, cost: 64000, paint: '#1c62e0', sp: 'gt' },
  { id: 'monsoon', name: 'Monsoon', kind: 'Electric hypercar', note: 'Four motors, and gone.', top: 87, acc: 35, grip: 23.8, nitro: 1.3, drift: 1.15, cost: 80000, paint: '#e8ecef', sp: 'none' },
  { id: 'sovereign', name: 'Sovereign', kind: 'Hypercar', note: 'Sixteen cylinders. Nothing pushes it around.', top: 92, acc: 31, grip: 23.2, nitro: 1.4, mass: 1.6, cost: 100000, paint: '#0a2a6b', sp: 'none' },
  { id: 'tachyon', name: 'Tachyon', kind: 'Prototype', note: 'The last car you will ever need.', top: 91, acc: 34, grip: 26, nitro: 1.55, drift: 1.2, pay: 1.1, cost: 140000, paint: '#ff4b1f', sp: 'gt' },
];
export const perks = (c) => [c.drift > 1 && `Drift boosts charge ${Math.round((c.drift - 1) * 100)}% faster`, c.mass > 1 && `Hits ${Math.round((c.mass - 1) * 100)}% harder in a shunt`, c.pay > 1 && `Earns ${Math.round((c.pay - 1) * 100)}% more prize money`].filter(Boolean);
export const carById = (id) => CARS.find((c) => c.id === id) || CARS[0];

export const UPGRADES = [
  { id: 'engine', name: 'Engine', stat: 'Top speed', per: 0.015 },
  { id: 'turbo', name: 'Turbo', stat: 'Acceleration', per: 0.045 },
  { id: 'tyres', name: 'Tires', stat: 'Grip', per: 0.027 },
  { id: 'nitro', name: 'Nitro', stat: 'Boost time', per: 0.08 },
];
export const MAX_UP = 6;
export const upCost = (car, lvl) => Math.round((220 + Math.min(car.cost, 48000) * 0.03 + Math.max(0, car.cost - 48000) * 0.008) * Math.pow(lvl + 1, 1.35) / 10) * 10;
export function carStats(car, up = {}) {
  return {
    top: car.top * (1 + 0.015 * (up.engine || 0)), acc: car.acc * (1 + 0.045 * (up.turbo || 0)),
    grip: car.grip * (1 + 0.027 * (up.tyres || 0)), nitro: car.nitro * (1 + 0.08 * (up.nitro || 0)),
    drift: car.drift || 1, mass: car.mass || 1,
  };
}
/** Seconds from a standstill to 100 km/h, from the same formula the physics uses. */
export const to100 = (s) => (s.top / s.acc) * Math.atanh(27.78 / s.top);
export const rating = (s) => Math.round((s.top - 50) * 11 + (s.acc - 14) * 9 + (s.grip - 14) * 14 + (s.nitro - 0.8) * 130);

export const classOf = (r) => (r < 320 ? 'D' : r < 420 ? 'C' : r < 520 ? 'B' : r < 640 ? 'A' : r < 780 ? 'S' : 'X');

export const PAINTS = ['#ff4b1f', '#d8152f', '#ffc21a', '#f3efe4', '#9aa3ad', '#20242c', '#0e8f83', '#1c62e0', '#0a2a6b', '#6fbf3a', '#7a3df0', '#e86aa0', '#7a4a2b'];
export const STRIPES = [
  { id: 'none', name: 'Clean' }, { id: 'centre', name: 'Center' }, { id: 'twin', name: 'Twin' }, { id: 'tone', name: 'Two-tone' }, { id: 'split', name: 'Split' },
];
export const SPOILERS = [{ id: 'none', name: 'None' }, { id: 'lip', name: 'Lip' }, { id: 'wing', name: 'Wing' }, { id: 'gt', name: 'GT' }];
export const RIMS = ['#d9dde2', '#2a2d33', '#ffc21a', '#ff4b1f', '#1c62e0', '#f3efe4'];
export const GLOWS = [{ id: '', name: 'Off' }, { id: '#ff4b1f', name: 'Ember' }, { id: '#ffc21a', name: 'Amber' }, { id: '#2fe08a', name: 'Mint' }, { id: '#2aa8ff', name: 'Blue' }, { id: '#ff4fa3', name: 'Pink' }];
export const FLAMES = ['#4aa8ff', '#ff7a1f', '#3fe89a', '#ff4fa3', '#ffe14a'];

const env = (o) => ({ top: hex(o.top), mid: hex(o.mid), hor: hex(o.hor), fog: hex(o.hor), sunCol: hex(o.sun), dir: o.dir, amb: hex(o.amb), key: hex(o.key), tint: o.tint ? hex(o.tint) : [1, 1, 1], night: o.night || 0, dens: o.dens || 0.0023 });
export const THEMES = {
  green: {
    env: env({ top: '#2f7fc4', mid: '#7dbbe0', hor: '#dcecd9', sun: '#fff3cf', dir: [0.45, 0.62, -0.5], amb: '#8fa7b8', key: '#fff0cf' }),
    ground: ['#5f9e3f', '#6fae45', '#4f8c3a', '#86b84a'], verge: '#77a848', road: '#4b4e55', line: '#f2eee0', kerb: ['#e0402a', '#f4efe2'],
    hill: 26, rise: 26, ridge: ['#6f9f8c', '#93b9ab'], props: 'green',
  },
  coast: {
    env: env({ top: '#27508f', mid: '#e08a5c', hor: '#ffd09a', sun: '#ffe9b0', dir: [0.75, 0.2, -0.45], amb: '#b8a0ae', key: '#ffc48a' }),
    ground: ['#d0b072', '#97ab54', '#86a04c', '#e2c688'], verge: '#c2a566', road: '#56525a', line: '#fff3da', kerb: ['#0e8f83', '#fff3da'],
    hill: 18, rise: 20, ridge: ['#9a6a78', '#c78d80'], props: 'coast', sea: '#2b7f96',
  },
  canyon: {
    env: env({ top: '#2f86b8', mid: '#9ccbd2', hor: '#f5d9ae', sun: '#fff0c8', dir: [-0.5, 0.55, -0.4], amb: '#a08a86', key: '#ffe6bd' }),
    ground: ['#c9693a', '#d67f48', '#b5572f', '#dd9358'], verge: '#cf7a46', road: '#5d5350', line: '#f7e7c8', kerb: ['#f4efe2', '#b5472a'],
    hill: 34, rise: 40, ridge: ['#c07a58', '#dba27c'], props: 'canyon', weather: 'dust',
  },
  alpine: {
    env: env({ top: '#3a6ea8', mid: '#a9cbe4', hor: '#eef4f8', sun: '#ffffff', dir: [0.35, 0.5, 0.55], amb: '#9fb4cc', key: '#fff6e6', dens: 0.0028 }),
    ground: ['#e9f0f5', '#dbe6ef', '#f5f9fb', '#c9d8e4'], verge: '#dfe9f0', road: '#4a4f59', line: '#ffd23a', kerb: ['#1c62e0', '#f4f8fb'],
    hill: 44, rise: 55, ridge: ['#a8c0d6', '#c9d9e6'], props: 'alpine', weather: 'snow',
  },
  city: {
    env: env({ top: '#070b1c', mid: '#1b2347', hor: '#4a3a5c', sun: '#ffd9c0', dir: [-0.3, 0.45, -0.6], amb: '#7e88b8', key: '#a3a9d2', night: 1, dens: 0.0025 }),
    ground: ['#23283a', '#282e42', '#1f2434', '#2d3348'], verge: '#30364a', road: '#2b2e3a', line: '#ffe9b8', kerb: ['#ffb01f', '#22252e'],
    hill: 2, rise: 3, ridge: null, props: 'city',
  },
  volcano: {
    env: env({ top: '#20121c', mid: '#6b2820', hor: '#cf5a28', sun: '#ff9a4a', dir: [0.35, 0.34, -0.9], amb: '#a78084', key: '#ffa870', night: 0.55, dens: 0.0027 }),
    ground: ['#4a393a', '#584242', '#392c2f', '#6a4a42'], verge: '#5a4441', road: '#46434b', line: '#ffcf8a', kerb: ['#ff5a1f', '#2a2326'],
    hill: 38, rise: 50, ridge: ['#43211f', '#6e2b20'], props: 'volcano', weather: 'embers', lava: '#ff6a14',
  },
  stadium: {
    env: env({ top: '#0a1030', mid: '#22336b', hor: '#6a5a86', sun: '#dfe6ff', dir: [0.35, 0.7, 0.4], amb: '#8b95c4', key: '#d6dcf6', night: 0.7, dens: 0.0021 }),
    ground: ['#2c6b45', '#337a4c', '#27603f', '#3b8753'], verge: '#3a8a55', road: '#3b3f4b', line: '#f6f3ea', kerb: ['#e0402a', '#f4efe2'],
    hill: 8, rise: 10, ridge: ['#232c56', '#3a3f6e'], props: 'stadium',
  },
  blossom: {
    env: env({ top: '#5a8fd0', mid: '#c6cfe8', hor: '#ffdfe2', sun: '#fff1e0', dir: [-0.5, 0.5, 0.45], amb: '#a89fb8', key: '#ffeedd' }),
    ground: ['#7fae5a', '#8dbb62', '#6d9c50', '#e9a9bd'], verge: '#9cc06c', road: '#50505c', line: '#fff6f0', kerb: ['#d23a3a', '#fff3ee'],
    hill: 24, rise: 34, ridge: ['#8a94bd', '#b7b4d2'], props: 'blossom', weather: 'petals',
  },
  dunes: {
    env: env({ top: '#2b6ea6', mid: '#a9cfd0', hor: '#fbe6b4', sun: '#fff4cc', dir: [0.6, 0.38, 0.35], amb: '#a3957f', key: '#ffe9b4', dens: 0.002 }),
    ground: ['#e2b765', '#ecc678', '#d6a653', '#f3d48c'], verge: '#e0b768', road: '#6a6058', line: '#fff3d6', kerb: ['#1c86a0', '#fff3d6'],
    hill: 30, rise: 34, ridge: ['#d2a35e', '#e8c78a'], props: 'dunes', weather: 'dust',
  },
  aurora: {
    env: env({ top: '#050d24', mid: '#0f3350', hor: '#2f7f86', sun: '#1c2c34', dir: [-0.4, 0.55, 0.3], amb: '#7f9cc8', key: '#a8d8e0', night: 0.9, dens: 0.0024 }),
    ground: ['#a9c6e0', '#b9d3e8', '#97b8d6', '#cfe4f2'], verge: '#a5c3de', road: '#343c4d', line: '#e9fbff', kerb: ['#19b3a4', '#e9fbff'],
    hill: 30, rise: 46, ridge: ['#2a4a6e', '#3d6f88'], props: 'aurora', weather: 'snow',
  },
};
// Extra lighting moods used by Traffic Rush as it rolls from day into night.
export const MOODS = [null, THEMES.coast.env, THEMES.city.env, THEMES.volcano.env];

/** A figure of eight: two round ends joined by straights that cross in the middle. */
const eight = (R, D) => {
  const ph = Math.asin(R / D), c = Math.cos(ph), s = Math.sin(ph), o = [];
  for (const d of [-110, -60, 0, 60, 110]) o.push([d * c, d * s, 0]);
  for (let i = 0; i <= 8; i++) { const a = Math.PI / 2 + ph - (i / 8) * (Math.PI + 2 * ph); o.push([D + R * Math.cos(a), R * Math.sin(a), 0]); }
  for (const d of [110, 60, 0, -60, -110]) o.push([d * c, -d * s, 0]);
  for (let i = 0; i <= 8; i++) { const a = Math.PI / 2 - ph + (i / 8) * (Math.PI + 2 * ph); o.push([-D + R * Math.cos(a), R * Math.sin(a), 0]); }
  return o;
};
/** A flower with n petals. It starts on the straight side of a petal. */
const petals = (n, R, a) => Array.from({ length: 40 }, (_, i) => { const t = (i / 40) * Math.PI * 2 + 0.3, m = R * (1 + a * Math.cos(n * t)); return [Math.sin(t) * m, -Math.cos(t) * m, 7 * Math.sin(2 * t) + 4 * Math.sin(n * t)]; });

// diff = 1 to 5 bars on the card, pay = prize money against a normal lap (longer laps pay more), cross = the road goes over itself
export const TRACKS = [
  { id: 'valley', name: 'Green Valley', theme: 'green', lvl: 1, diff: 1, tag: 'Fast and flowing', seed: 11, bumps: [[0.33, 2.4, 80]], pads: [0.2, 0.62], ramps: [0.8],
    pts: [[0, 0, 0], [0, -220, 0], [40, -420, 6], [200, -520, 14], [380, -460, 20], [430, -300, 14], [340, -170, 6], [400, -20, 0], [520, 120, -4], [440, 300, 0], [240, 330, 4], [90, 240, 2]] },
  { id: 'coast', name: 'Sunset Coast', theme: 'coast', lvl: 1, diff: 2, tag: 'Sweepers over the sea', seed: 23, bumps: [[0.52, 2.2, 78]], pads: [0.08, 0.7], ramps: [0.47], tunnel: [0.27, 0.34], sea: [1, 0, 34],
    pts: [[0, 0, 0], [-10, -260, 2], [-120, -440, 8], [-320, -500, 16], [-480, -400, 18], [-470, -220, 12], [-330, -140, 8], [-300, 0, 6], [-420, 120, 4], [-430, 300, 2], [-270, 400, 0], [-90, 330, 0], [-10, 180, 0]] },
  { id: 'eight', name: 'Thunder Eight', theme: 'stadium', lvl: 2, diff: 2, pay: 0.65, cross: true, tag: 'Short, with a bridge jump', seed: 71, bumps: [[0.576, 12, 340], [0.605, 3, 86]], pads: [0.3, 0.55], ramps: [],
    pts: eight(88, 186) },
  { id: 'canyon', name: 'Red Canyon', theme: 'canyon', lvl: 2, diff: 2, tag: 'Chicanes and big air', seed: 37, bumps: [[0.6, 2.8, 84]], pads: [0.3, 0.88], ramps: [0.05, 0.53],
    pts: [[0, 0, 0], [0, -200, 4], [80, -340, 12], [30, -500, 22], [140, -640, 26], [330, -620, 18], [400, -460, 8], [300, -330, 4], [390, -200, 10], [560, -180, 18], [640, -20, 12], [540, 130, 4], [330, 110, 0], [200, 220, -2], [60, 180, -2]] },
  { id: 'blossom', name: 'Blossom Ring', theme: 'blossom', lvl: 3, diff: 3, tag: 'Never stops weaving', seed: 83, bumps: [[0.52, 2.2, 78]], pads: [0.19, 0.59], ramps: [0.8],
    pts: petals(5, 285, 0.24) },
  { id: 'city', name: 'Night City', theme: 'city', lvl: 3, diff: 3, tag: 'Tight blocks, long lights', seed: 41, bumps: [[0.5, 2.2, 76]], pads: [0.1, 0.45, 0.93], ramps: [0.72], tunnel: [0.53, 0.6],
    pts: [[0, 0, 0], [0, -280, 0], [60, -380, 0], [240, -390, 4], [320, -470, 6], [330, -640, 4], [430, -720, 0], [600, -690, 0], [660, -560, 0], [640, -340, 6], [540, -240, 8], [530, -80, 2], [600, 60, 0], [540, 200, 0], [340, 220, 0], [100, 210, 0], [10, 120, 0]] },
  { id: 'dunes', name: 'Golden Dunes', theme: 'dunes', lvl: 4, diff: 3, pay: 2.1, tag: 'The longest lap, flat out', seed: 97, bumps: [[0.09, 2.8, 90], [0.34, 2.6, 84], [0.72, 2.6, 84]], pads: [0.05, 0.17, 0.41, 0.57, 0.78, 0.95], ramps: [0.12, 0.63],
    pts: [[0, 0, 0], [0, -227, 2], [8, -437, 10], [89, -599, 22], [267, -688, 30], [486, -697, 24], [688, -640, 14], [818, -494, 8], [842, -308, 14], [778, -130, 24], [624, -49, 28], [478, -89, 22], [413, -219, 14], [478, -348, 8], [599, -421, 8], [567, -526, 12], [421, -559, 18], [267, -518, 18], [178, -405, 12], [194, -259, 8], [267, -113, 4], [284, 32, 0], [421, 122, -2], [616, 130, 2], [729, 211, 6], [697, 340, 6], [551, 381, 2], [405, 324, -2], [267, 243, -4], [154, 275, -2], [49, 251, 0], [0, 138, 0]] },
  { id: 'alpine', name: 'Alpine Pass', theme: 'alpine', lvl: 5, diff: 4, tag: 'Steep climbs, blind crests', seed: 53, bumps: [[0.42, 2.6, 80], [0.75, 2.6, 80]], pads: [0.16, 0.66], ramps: [0.9], tunnel: [0.26, 0.31],
    pts: [[0, 0, 0], [-20, -220, 14], [110, -360, 30], [300, -340, 38], [380, -200, 30], [520, -160, 22], [640, -280, 30], [780, -200, 36], [760, -10, 24], [600, 60, 12], [480, 190, 8], [290, 170, 10], [160, 260, 6], [30, 180, 2]] },
  { id: 'aurora', name: 'Aurora Bends', theme: 'aurora', lvl: 6, diff: 5, pay: 1.15, tag: 'Hairpins at night', seed: 101, bumps: [[0.09, 2.4, 80]], pads: [0.06, 0.93], ramps: [0.13], tunnel: [0.17, 0.215],
    pts: [[0,0,0],[0,-200,2],[-10,-420,8],[60,-560,14],[200,-600,20],[420,-590,26],[520,-520,28],[430,-450,24],[250,-440,16],[160,-370,12],[250,-300,14],[450,-300,20],[545,-225,24],[450,-150,20],[250,-150,12],[160,-75,6],[250,0,6],[430,5,10],[520,80,10],[420,155,6],[200,165,2],[50,130,0]] },
  { id: 'volcano', name: 'Ember Ridge', theme: 'volcano', lvl: 7, diff: 5, tag: 'The hard one', seed: 67, bumps: [[0.35, 2.6, 78], [0.85, 2.4, 78]], pads: [0.22, 0.58], ramps: [0.06, 0.68], tunnel: [0.44, 0.5],
    pts: [[0, 0, 0], [30, -200, 8], [-80, -340, 18], [-60, -520, 30], [90, -620, 38], [240, -540, 32], [230, -380, 20], [340, -270, 14], [500, -330, 22], [620, -220, 26], [580, -60, 14], [430, -20, 6], [360, 110, 2], [200, 200, -4], [40, 150, -2]] },
];
export const dayKey = (d = new Date()) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
export function dailyTrack(key = dayKey()) {
  const names = Object.keys(THEMES), th = names[key % names.length];
  return { id: 'daily', name: 'Daily Circuit', theme: th, lvl: 1, diff: 3, tag: 'New layout every day', seed: key, len: 2700, pads: [0.12, 0.4, 0.75], ramps: [0.55], bumps: [[0.3, 2.4, 80]] };
}
export const trackById = (id) => (id === 'daily' ? dailyTrack() : TRACKS.find((t) => t.id === id) || TRACKS[0]);

export const LEVELS = [
  { id: 'easy', name: 'Easy', mult: 1, note: 'Bots brake early and make mistakes.' },
  { id: 'medium', name: 'Medium', mult: 1.35, note: 'Clean driving wins it.' },
  { id: 'hard', name: 'Hard', mult: 1.8, note: 'They drift, they boost, they defend.' },
  { id: 'elite', name: 'Elite', mult: 2.5, note: 'Near-perfect laps. Bring upgrades.' },
  { id: 'adaptive', name: 'Adaptive', mult: 1.5, note: 'Learns how you drive and matches it.' },
];
export const BOTS = [
  ['Kaya', '#1c62e0'], ['Diesel', '#6fbf3a'], ['Mako', '#0e8f83'], ['Rook', '#f3efe4'], ['Vex', '#ffc21a'], ['Juno', '#e86aa0'], ['Tank', '#20242c'],
  ['Asha', '#ff8a2a'], ['Bolt', '#d8152f'], ['Nico', '#9aa3ad'], ['Suki', '#8ad0e8'], ['Otto', '#7a4a2b'],
];
export const PRIZES = [420, 310, 230, 170, 130, 100, 80, 60];
export const xpFor = (lvl) => 220 + lvl * 130;

// Missions roll over forever. t = target by tier, k = stat counted.
export const MISSIONS = [
  { k: 'near', txt: 'Pull off {n} near misses', t: [8, 15, 30] },
  { k: 'drift', txt: 'Drift for {n} seconds', t: [20, 45, 90] },
  { k: 'takedown', txt: 'Land {n} takedowns', t: [3, 6, 12] },
  { k: 'coins', txt: 'Grab {n} coins on track', t: [60, 120, 220] },
  { k: 'podium', txt: 'Finish on the podium {n} times', t: [2, 3, 5] },
  { k: 'win', txt: 'Win {n} races', t: [1, 2, 4] },
  { k: 'air', txt: 'Get {n} big jumps', t: [4, 8, 15] },
  { k: 'overtake', txt: 'Overtake {n} cars', t: [10, 20, 40] },
  { k: 'rushKm', txt: 'Drive {n} km in Traffic Rush', t: [4, 8, 16] },
  { k: 'perfect', txt: 'Nail {n} perfect starts', t: [1, 3, 5] },
];
