// Copied by `npm run gen:games` from public/blind-salvo/js/boards.js: do not edit here.
// Everything that makes one board different from another: ships, weapons and house rules.
// Looks live in themes.js. This file never touches the page.

// Ship shapes. '#' is hull. Any quarter turn or mirror image is allowed.
export const SHAPES = {
  I2: ['##'], I3: ['###'], I4: ['####'], I5: ['#####'], I6: ['######'],
  V3: ['##', '#.'],
  L4: ['###', '#..'], S4: ['##.', '.##'], T4: ['###', '.#.'],
  P5: ['###', '##.'], T5: ['###', '.#.', '.#.'], U5: ['#.#', '###'], Z5: ['##.', '.#.', '.##'], X5: ['.#.', '###', '.#.'],
};

// kind: 'hit' damages, 'scan' only tells you things.
// area: which cells it touches around the aim point. 'line' weapons can be turned.
export const WEAPONS = {
  cannon: { name: 'Cannon', kind: 'hit', area: 'one', text: 'One shell, one square.' },
  cluster: { name: 'Cluster shell', kind: 'hit', area: 'plus', text: 'Hits five squares in a plus.' },
  barrage: { name: 'Artillery', kind: 'hit', area: 'five', random: 6, text: 'Six shells scattered over a 5 × 5 patch.' },
  depth: { name: 'Depth charge', kind: 'hit', area: 'three', text: 'Hits a full 3 × 3 block.' },
  torpedo: { name: 'Torpedo', kind: 'hit', area: 'line', stops: true, dirs: 4, text: 'Runs along a row or column until it hits something. Rocks stop it.' },
  broadside: { name: 'Broadside', kind: 'hit', area: 'line', dirs: 2, text: 'Hits every square in a row or column.' },
  seeker: { name: 'Seeker', kind: 'hit', area: 'five', seeks: true, text: 'Hits the nearest ship within a 5 × 5 patch, if there is one.' },
  sonar: { name: 'Sonar', kind: 'scan', area: 'three', count: true, text: 'Counts the ship squares in a 3 × 3 block. No damage.' },
  hydro: { name: 'Hydrophone', kind: 'scan', area: 'line', count: true, dirs: 2, text: 'Counts the ship squares in a row or column. No damage.' },
  flare: { name: 'Flare', kind: 'scan', area: 'plus', text: 'Shows what is in five squares. No damage.' },
};

const s = (shape, name, extra) => ({ shape, name, ...extra });

export const BOARDS = [
  {
    id: 'open', name: 'Open Water', w: 10, h: 10, twist: 'The original',
    text: 'Straight ships, clear sea, one shell a turn. The game as you know it.',
    fleet: [s('I5', 'Carrier'), s('I4', 'Battleship'), s('I3', 'Cruiser'), s('I3', 'Submarine'), s('I2', 'Destroyer')],
    arms: {},
  },
  {
    id: 'page', name: 'Back Page', w: 8, h: 8, twist: 'Hit and go again',
    text: 'A quick one, drawn in the back of a notebook. Every hit earns another shot.',
    fleet: [s('I4', 'Big one'), s('V3', 'Bent one'), s('I3', 'Long one'), s('I2', 'Little one')],
    arms: { cluster: { n: 1, name: 'Ink blot' }, torpedo: { n: 1, name: 'Paper plane' } },
    rules: { again: true },
  },
  {
    id: 'bath', name: 'Bath Time', w: 9, h: 9, twist: 'Rubber duck decoy',
    text: 'A round tub of toy boats. Each side hides a rubber duck that feels like a ship until it is sunk, and counts for nothing.',
    fleet: [s('I4', 'Ferry'), s('L4', 'Tugboat'), s('V3', 'Pedalo'), s('I3', 'Speedboat'), s('I2', 'Dinghy'), s('I2', 'Rubber duck', { decoy: true })],
    arms: { cluster: { n: 2, name: 'Big splash' }, sonar: { n: 1, name: 'Squeak test' } },
    corners: 2,
  },
  {
    id: 'keys', name: 'Coral Keys', w: 10, h: 10, twist: 'Islands block torpedoes',
    text: 'Sandy islands break up the water. Ships hide behind them and torpedoes run aground on them.',
    fleet: [s('I5', 'Schooner'), s('L4', 'Trawler'), s('I4', 'Clipper'), s('V3', 'Catamaran'), s('I2', 'Skiff')],
    arms: { torpedo: 2, sonar: 2, cluster: 1 },
    rocks: { blobs: 4, size: [2, 3] },
  },
  {
    id: 'ice', name: 'Pack Ice', w: 11, h: 11, twist: 'Ice takes the first shot',
    text: 'Floes cover part of the sea. Shells must crack the ice before they can hit what is under it. Torpedoes pass below.',
    fleet: [s('I5', 'Icebreaker'), s('T4', 'Supply ship'), s('I4', 'Whaler'), s('I3', 'Survey ship'), s('V3', 'Sealer'), s('I2', 'Launch')],
    arms: { torpedo: 3, barrage: 2, sonar: 1 },
    rocks: { blobs: 2, size: [1, 2] }, ice: 26,
  },
  {
    id: 'blackout', name: 'Blackout', w: 12, h: 12, twist: 'Hidden mines',
    text: 'A coast with the lights off. Six mines lie in each fleet’s water. Shoot one and you lose your next turn.',
    fleet: [s('I5', 'Carrier'), s('I4', 'Battleship'), s('S4', 'Minelayer'), s('I3', 'Destroyer'), s('V3', 'Corvette'), s('I2', 'Gunboat'), s('I2', 'Patrol boat')],
    arms: { flare: 3, hydro: 2, cluster: 1, depth: 1 },
    rocks: { blobs: 3, size: [1, 3] }, mines: 6,
  },
  {
    id: 'abyss', name: 'The Abyss', w: 11, h: 11, twist: 'Silent sinkings',
    text: 'Submarines in odd shapes, too deep to hear. Nobody tells you when one sinks.',
    fleet: [s('U5', 'Trident'), s('T5', 'Hammerhead'), s('L4', 'Eel'), s('S4', 'Ray'), s('I3', 'Barracuda'), s('I2', 'Minnow')],
    arms: { depth: 2, sonar: 3, torpedo: 2 },
    rocks: { blobs: 4, size: [1, 3] }, rules: { silent: true },
  },
  {
    id: 'cinder', name: 'Cinder Strait', w: 11, h: 11, twist: 'The volcano erupts',
    text: 'Every fourth round the volcano throws three rocks at each fleet. They land anywhere.',
    fleet: [s('I5', 'Ironclad'), s('P5', 'Fortress'), s('L4', 'Dredger'), s('I3', 'Monitor'), s('V3', 'Ram')],
    arms: { barrage: 2, hydro: 2, broadside: 1 },
    rocks: { crater: true, blobs: 2, size: [1, 2] }, rules: { erupt: 4 },
  },
  {
    id: 'orbit', name: 'Low Orbit', w: 12, h: 12, twist: 'Weapons recharge',
    text: 'Strange ships among asteroids. Special weapons never run out. They need a few turns to recharge.',
    fleet: [s('X5', 'Station'), s('U5', 'Dock'), s('Z5', 'Lancer'), s('T4', 'Tug'), s('I3', 'Shuttle'), s('V3', 'Probe')],
    arms: { broadside: { cd: 8, name: 'Laser' }, cluster: { cd: 5, name: 'Nova' }, sonar: { cd: 4, name: 'Scanner' } },
    rocks: { blobs: 7, size: [1, 2] },
  },
  {
    id: 'grand', name: 'Grand Fleet', w: 14, h: 14, twist: 'Up to five shots a turn',
    text: 'Nine ships a side and every weapon there is. You fire one shot for each ship you have afloat, five at most.',
    fleet: [s('I6', 'Flagship'), s('I5', 'Carrier'), s('T5', 'Seaplane tender'), s('L4', 'Repair ship'), s('I4', 'Battleship'), s('S4', 'Frigate'), s('I3', 'Cruiser'), s('V3', 'Corvette'), s('I2', 'Destroyer')],
    arms: { torpedo: 2, broadside: 1, barrage: 1, depth: 1, cluster: 1, seeker: 1, sonar: 2, hydro: 1, flare: 1 },
    rocks: { blobs: 4, size: [1, 3] }, rules: { salvo: 5 },
  },
];

for (const b of BOARDS) {
  b.rules ||= {};
  // Tidy the short forms: { sonar: 2 } means two uses.
  b.arms = Object.fromEntries([['cannon', {}], ...Object.entries(b.arms)].map(([k, v]) => [k, { ...WEAPONS[k], id: k, ...(typeof v === 'number' ? { n: v } : v) }]));
}
export const boardById = id => BOARDS.find(b => b.id === id) || BOARDS[0];

export const LEVELS = [
  { id: 'easy', name: 'Easy', text: 'Shoots almost anywhere and loses the trail.', skill: .08 },
  { id: 'medium', name: 'Medium', text: 'Follows up its hits, but hunts loosely.', skill: .3 },
  { id: 'hard', name: 'Hard', text: 'Works out where your ships could fit.', skill: .7 },
  { id: 'elite', name: 'Elite', text: 'Weighs every square and wastes nothing.', skill: 1 },
  { id: 'adaptive', name: 'Adaptive', text: 'Matches how you play, during a game and from one to the next.', skill: null },
];

// Every way to lay a shape down: up to eight turns and mirrors, without repeats.
const memo = new Map();
export function orient(shape, rot = 0, flip = false) {
  const key = shape + rot + flip;
  if (memo.has(key)) return memo.get(key);
  let pts = [];
  SHAPES[shape].forEach((row, y) => [...row].forEach((ch, x) => ch === '#' && pts.push([x, y])));
  if (flip) pts = pts.map(([x, y]) => [-x, y]);
  for (let i = 0; i < rot; i++) pts = pts.map(([x, y]) => [-y, x]);
  const mx = Math.min(...pts.map(p => p[0])), my = Math.min(...pts.map(p => p[1]));
  pts = pts.map(([x, y]) => [x - mx, y - my]);
  memo.set(key, pts);
  return pts;
}
const forms = new Map();
export function allForms(shape) {
  if (forms.has(shape)) return forms.get(shape);
  const seen = new Set(), out = [];
  for (const flip of [false, true]) for (let rot = 0; rot < 4; rot++) {
    const pts = orient(shape, rot, flip), key = pts.map(String).sort().join();
    if (!seen.has(key)) { seen.add(key); out.push({ rot, flip, pts }); }
  }
  forms.set(shape, out);
  return out;
}
