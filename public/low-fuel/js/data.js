// Everything you would tune for balance lives here.

// ---------- weapons ----------
// dmg per hit, rate = seconds between shots, spread in radians, kick = push on the shooter,
// push = push on the target, view = how far you can zoom out, range = [closest, best, farthest] for bots.
export const WEAPONS = {
  pip:      { name: 'Pip', info: 'Quick, tidy pistol', kind: 'bullet', dmg: 17, rate: 0.15, mag: 14, spare: 70, reload: 1.0, speed: 1750, spread: 0.018, bloom: 0.03, kick: 8, push: 40, dual: true, semi: true, view: 1.15, range: [60, 300, 750], len: 24, shake: 1.2, own: true, cost: 0 },
  rattler:  { name: 'Rattler', info: 'Fast SMG, wild when held down', kind: 'bullet', dmg: 9, rate: 0.066, mag: 34, spare: 136, reload: 1.35, speed: 1650, spread: 0.035, bloom: 0.016, kick: 7, push: 26, dual: true, view: 1.15, range: [40, 230, 560], len: 28, shake: 1, own: true, cost: 0 },
  brisk:    { name: 'Brisk', info: 'Steady all-round rifle', kind: 'bullet', dmg: 13, rate: 0.105, mag: 30, spare: 120, reload: 1.5, speed: 2000, spread: 0.014, bloom: 0.012, kick: 9, push: 38, view: 1.35, range: [80, 420, 950], len: 38, shake: 1.4, own: true, cost: 400 },
  doorbell: { name: 'Doorbell', info: 'Shotgun. Ring it up close', kind: 'bullet', dmg: 10, pellets: 9, rate: 0.72, mag: 6, spare: 24, reload: 1.7, speed: 1500, spread: 0.13, bloom: 0, kick: 170, push: 85, life: 0.3, view: 1.1, range: [20, 130, 300], len: 36, shake: 5, own: true, semi: true, cost: 600 },
  tacker:   { name: 'Tacker', info: 'Three nails per pull', kind: 'nail', dmg: 15, burst: 3, burstGap: 0.055, rate: 0.42, mag: 27, spare: 108, reload: 1.5, speed: 1500, spread: 0.012, bloom: 0.01, kick: 14, push: 60, view: 1.4, range: [90, 450, 1000], len: 36, shake: 1.6, own: true, cost: 800 },
  judge:    { name: 'Judge', info: 'Heavy revolver, two or three hits', kind: 'bullet', dmg: 42, rate: 0.4, mag: 6, spare: 30, reload: 1.6, speed: 2100, spread: 0.008, bloom: 0.09, kick: 60, push: 190, dual: true, semi: true, head: 1.8, view: 1.3, range: [80, 380, 900], len: 28, shake: 3.4, own: true, cost: 1200 },
  longshot: { name: 'Longshot', info: 'Sniper with the longest view', kind: 'bullet', dmg: 78, rate: 1.15, mag: 5, spare: 15, reload: 2.2, speed: 3600, spread: 0.002, bloom: 0.05, kick: 150, push: 260, head: 2, view: 2, laser: true, semi: true, range: [260, 800, 1700], len: 54, shake: 5, tier: 2 },
  kettle:   { name: 'Kettle', info: 'Minigun. Boils, then pours', kind: 'bullet', dmg: 10, rate: 0.045, mag: 140, spare: 140, reload: 2.8, speed: 1800, spread: 0.055, bloom: 0, kick: 17, push: 30, spin: 0.55, slow: 0.72, view: 1.25, range: [60, 330, 750], len: 44, shake: 1.7, tier: 3 },
  postman:  { name: 'Postman', info: 'Rockets, delivered', kind: 'rocket', dmg: 25, boom: 95, radius: 145, rate: 0.95, mag: 4, spare: 8, reload: 2.2, speed: 820, accel: 900, spread: 0.01, bloom: 0, kick: 230, push: 520, semi: true, view: 1.4, range: [190, 460, 1100], len: 46, shake: 5, tier: 3 },
  skipper:  { name: 'Skipper', info: 'Lobs grenades that skip off walls', kind: 'lob', dmg: 20, boom: 72, radius: 120, rate: 0.5, mag: 6, spare: 18, reload: 2.0, speed: 900, grav: 1, bounce: 0.6, life: 1.5, spread: 0.02, bloom: 0, kick: 80, push: 380, semi: true, view: 1.3, range: [150, 340, 700], len: 36, shake: 3, tier: 2 },
  toaster:  { name: 'Toaster', info: 'Flamethrower. Fire crawls along walls', kind: 'flame', dmg: 5.2, rate: 0.04, mag: 110, spare: 110, reload: 2.0, speed: 720, spread: 0.1, bloom: 0, kick: 9, push: 10, life: 0.62, view: 1.1, range: [20, 170, 330], len: 38, shake: 0.6, tier: 2 },
  ripsaw:   { name: 'Ripsaw', info: 'Blades that bounce around corners', kind: 'saw', dmg: 36, rate: 0.34, mag: 8, spare: 24, reload: 1.7, speed: 1050, bounces: 4, life: 2.2, spread: 0.006, bloom: 0, kick: 50, push: 160, view: 1.3, range: [60, 330, 800], len: 38, shake: 2.4, tier: 2 },
  static:   { name: 'Static', info: 'Lightning that jumps between targets', kind: 'arc', dmg: 6.2, rate: 0.06, mag: 60, spare: 120, reload: 1.9, reach: 330, spread: 0, bloom: 0, kick: 0, push: 12, view: 1.1, range: [20, 210, 320], len: 36, shake: 0.7, tier: 2 },
  needle:   { name: 'Needle', info: 'Hold to charge, pierces everyone in line', kind: 'beam', dmg: 74, rate: 0.55, charge: 0.55, mag: 4, spare: 12, reload: 2.0, spread: 0, bloom: 0, kick: 190, push: 300, head: 1.5, view: 1.7, range: [150, 650, 1500], len: 50, shake: 5, tier: 3 },
  lullaby:  { name: 'Lullaby', info: 'Slow orbs that drift after people', kind: 'orb', dmg: 27, boom: 16, radius: 60, rate: 0.27, mag: 14, spare: 42, reload: 1.9, speed: 560, homing: 2.6, life: 2.4, spread: 0.05, bloom: 0, kick: 26, push: 120, view: 1.25, range: [90, 340, 800], len: 38, shake: 1.8, tier: 2 },
};
for (const id in WEAPONS) WEAPONS[id].id = id;
export const OWN_WEAPONS = Object.keys(WEAPONS).filter((k) => WEAPONS[k].own);
// How often each weapon turns up on the map.
export const DROPS = { brisk: 9, rattler: 8, doorbell: 8, tacker: 6, judge: 6, longshot: 5, skipper: 6, toaster: 6, ripsaw: 6, static: 5, lullaby: 5, postman: 4, kettle: 4, needle: 4 };

// ---------- grenades ----------
export const NADES = {
  frag:  { name: 'Popper', info: 'Classic bang after two seconds', color: '#8fbf5a', fuse: 1.9, dmg: 98, radius: 170, start: 2, max: 4 },
  stick: { name: 'Clinger', info: 'Sticks to walls and to people', color: '#5ad1ff', fuse: 1.35, dmg: 92, radius: 135, start: 1, max: 3 },
  fire:  { name: 'Campfire', info: 'Bursts on impact and leaves flames', color: '#ff8a3c', fuse: 4, dmg: 26, radius: 90, start: 1, max: 3 },
  gas:   { name: 'Old Socks', info: 'A cloud nobody wants to stand in', color: '#b7d94c', fuse: 1.1, dmg: 0, radius: 130, start: 1, max: 3 },
  mine:  { name: 'Doormat', info: 'Waits for someone to step close', color: '#ff5a5a', fuse: 40, dmg: 95, radius: 135, start: 1, max: 3 },
  pulse: { name: 'Blackout', info: 'Empties every jetpack nearby', color: '#b58cff', fuse: 1.0, dmg: 22, radius: 220, start: 1, max: 3 },
};
export const NADE_IDS = Object.keys(NADES);

// ---------- suits ----------
export const SUITS = {
  courier:  { name: 'Courier', info: 'Balanced. No surprises.', hp: 100, speed: 1, fuel: 1, refill: 1, stats: [3, 3, 3], cost: 0 },
  skylark:  { name: 'Skylark', info: 'Bigger tank, quicker refill, thinner plating.', hp: 84, speed: 1.06, fuel: 1.4, refill: 1.35, stats: [2, 4, 5], cost: 350 },
  bulwark:  { name: 'Bulwark', info: 'Heavy plating. Slower, drinks fuel.', hp: 145, speed: 0.88, fuel: 0.85, refill: 0.95, stats: [5, 2, 2], cost: 350 },
  mender:   { name: 'Mender', info: 'Starts repairing itself almost at once.', hp: 100, speed: 1, fuel: 1, refill: 1, regen: 2.1, stats: [3, 3, 3], cost: 600 },
  magpie:   { name: 'Magpie', info: 'Half as much ammo again, grabs from farther away.', hp: 95, speed: 1.08, fuel: 1, refill: 1, ammo: 1.5, reach: 1.9, stats: [3, 4, 3], cost: 600 },
  blastcoat:{ name: 'Blastcoat', info: 'Shrugs off half of every explosion. Extra grenades.', hp: 105, speed: 0.96, fuel: 1, refill: 1, blast: 0.5, extraNades: 1, stats: [4, 3, 3], cost: 900 },
  haze:     { name: 'Haze', info: 'Fades from sight when you hold still.', hp: 90, speed: 1.03, fuel: 1, refill: 1, cloak: true, stats: [2, 3, 3], cost: 1200 },
};

// ---------- looks ----------
export const PAINTS = {
  signal:  { name: 'Signal', a: '#ff6b35', b: '#ffd166', cost: 0 },
  lagoon:  { name: 'Lagoon', a: '#1fb5a8', b: '#d8fff0', cost: 0 },
  plum:    { name: 'Plum', a: '#8d5bd1', b: '#ffc2e2', cost: 0 },
  leaf:    { name: 'Leaf', a: '#6fb243', b: '#f4f1bb', cost: 0 },
  cobalt:  { name: 'Cobalt', a: '#3b7dd8', b: '#cfe8ff', cost: 120 },
  cherry:  { name: 'Cherry', a: '#d8344f', b: '#ffe3d8', cost: 120 },
  mustard: { name: 'Mustard', a: '#d9a420', b: '#3c3a32', cost: 160 },
  chalk:   { name: 'Chalk', a: '#ece6d8', b: '#ff6b35', cost: 160 },
  soot:    { name: 'Soot', a: '#4a5160', b: '#ff4d6d', cost: 220 },
  bubble:  { name: 'Bubblegum', a: '#ff8fb8', b: '#7ef0e0', cost: 220 },
  mint:    { name: 'Mint', a: '#9be8c4', b: '#2f6f63', cost: 300 },
  gold:    { name: 'Gold', a: '#ffcf3f', b: '#fff6c9', cost: 1500 },
};
export const HELMETS = {
  dome:    { name: 'Dome', cost: 0 },
  bucket:  { name: 'Bucket', cost: 0 },
  diver:   { name: 'Diver', cost: 180 },
  prop:    { name: 'Propeller', cost: 220 },
  mohawk:  { name: 'Mohawk', cost: 260 },
  horns:   { name: 'Horns', cost: 320 },
  cone:    { name: 'Road Cone', cost: 380 },
  tv:      { name: 'TV Set', cost: 500 },
  pumpkin: { name: 'Pumpkin', cost: 500 },
  bowl:    { name: 'Goldfish', cost: 800 },
  crown:   { name: 'Crown', cost: 2000 },
};
export const TRAILS = {
  burner:  { name: 'Burner', cols: ['#fff3c4', '#ffb52e', '#ff5a1f'], cost: 0 },
  gas:     { name: 'Blue Gas', cols: ['#eaffff', '#5ad1ff', '#2a6bff'], cost: 150 },
  goo:     { name: 'Goo', cols: ['#f4ffd0', '#a8f04a', '#2fae4a'], cost: 200 },
  berry:   { name: 'Berry', cols: ['#ffe6ff', '#ff6fd8', '#8a3cff'], cost: 250 },
  bubbles: { name: 'Bubbles', cols: ['#ffffff', '#b8f3ff', '#7ad7ff'], style: 'bubble', cost: 400 },
  stars:   { name: 'Stardust', cols: ['#ffffff', '#ffe97a', '#ffd23f'], style: 'star', cost: 600 },
  petals:  { name: 'Petals', cols: ['#ffd9e6', '#ff9fc0', '#ff7aa8'], style: 'petal', cost: 600 },
  rainbow: { name: 'Rainbow', cols: ['#ffffff', '#ff5a5a', '#5a8bff'], style: 'rainbow', cost: 1000 },
};

// ---------- power-ups ----------
export const POWERS = {
  shield: { name: 'Shell', info: 'Soaks up 75 damage', color: '#5ad1ff', time: 25 },
  power:  { name: 'Hot Rounds', info: 'Hits far harder', color: '#ff5a4d', time: 13 },
  tank:   { name: 'Endless Tank', info: 'Fuel never drops', color: '#ffc53d', time: 15 },
  ghost:  { name: 'Smoke Glass', info: 'Nearly invisible', color: '#c7b6ff', time: 13 },
};

// ---------- modes and difficulty ----------
export const MODES = {
  ffa:   { name: 'Free for all', info: 'Everyone for themselves. First to the kill target wins.', targets: [10, 20, 30], word: 'kills', bots: [1, 11, 5] },
  team:  { name: 'Team fight', info: 'Two sides, shared score. Bots fill both teams.', targets: [20, 35, 50], word: 'kills', bots: [1, 11, 7], teams: true },
  flag:  { name: 'Flag run', info: 'Steal their flag, bring it home while yours is safe.', targets: [1, 3, 5], word: 'flags', bots: [1, 11, 7], teams: true },
  waves: { name: 'Last tank', info: 'You alone against growing waves. Three lives, a boss every fifth wave.', targets: [], word: 'waves', teams: true },
};
export const DIFFS = {
  easy:     { name: 'Easy', info: 'Bots miss a lot, react late and hit softly.', skill: 0.12, dmg: 0.55 },
  medium:   { name: 'Medium', info: 'A fair fight. They use cover and grenades.', skill: 0.42, dmg: 0.78 },
  hard:     { name: 'Hard', info: 'They lead shots, dodge, and punish mistakes.', skill: 0.8, dmg: 0.82 },
  adaptive: { name: 'Adaptive', info: 'Watches how you play and keeps matches close.', skill: null, dmg: null },
};
export const BOT_NAMES = ['Biscuit', 'Tumbler', 'Gasket', 'Wobble', 'Sprocket', 'Dynamo', 'Pickle', 'Rivet', 'Nibs', 'Clank', 'Mosquito', 'Turnip', 'Zippo', 'Bolts', 'Crumpet', 'Fizz', 'Grommet', 'Hiccup', 'Jinx', 'Kipper', 'Lugnut', 'Marbles', 'Noodle', 'Otter'];
export const TEAM_COLORS = ['#38b6ff', '#ff5b4a'];

// ---------- medals: shown during play, each pays scrap ----------
export const MEDALS = {
  first:   ['First spark', 15], head: ['Clean lid', 5], double: ['Two up', 10], triple: ['Three up', 20], quad: ['Whole crew', 35],
  streak5: ['On fire', 25], streak10: ['Unstoppable', 60], revenge: ['Payback', 10], fumes: ['Running on fumes', 15],
  far: ['Long distance', 12], punch: ['Knuckle sandwich', 12], air: ['Air mail', 12], boom: ['Two for one', 20], bounce: ['Trick shot', 15], drum: ['Barrel of laughs', 15], save: ['Flag saved', 15], capture: ['Flag home', 40],
};

// ---------- contracts: small goals that carry over between matches ----------
export const CONTRACTS = [
  { id: 'kills', text: 'Knock out {n} bots', n: [12, 20, 30], pay: 90 },
  { id: 'head', text: 'Land {n} clean lids (headshot knockouts)', n: [4, 6, 9], pay: 110 },
  { id: 'punch', text: 'Knock out {n} bots with a punch', n: [2, 3, 5], pay: 110 },
  { id: 'nade', text: 'Knock out {n} bots with grenades', n: [3, 5, 8], pay: 110 },
  { id: 'air', text: 'Knock out {n} bots while flying', n: [6, 10, 15], pay: 100 },
  { id: 'win', text: 'Win {n} matches', n: [1, 2, 3], pay: 140 },
  { id: 'fire', text: 'Knock out {n} bots with fire', n: [2, 4, 6], pay: 110 },
  { id: 'found', text: 'Knock out {n} bots with weapons you found', n: [6, 10, 14], pay: 100 },
  { id: 'power', text: 'Pick up {n} power-ups', n: [3, 5, 7], pay: 80 },
  { id: 'streak', text: 'Reach a streak of {n}', n: [3, 5, 6], pay: 130 },
];
