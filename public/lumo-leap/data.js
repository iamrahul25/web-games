// Everything tunable lives here: difficulty, worlds, catalogue, missions.
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const pick = (arr, r = Math.random()) => arr[Math.floor(r * arr.length) % arr.length];

export const DIFFS = {
  easy: { name: 'Easy', t: 0.06, mult: 1, blurb: 'Sleepy bugs and wide gaps', color: '#35b98a' },
  medium: { name: 'Medium', t: 0.32, mult: 1.5, blurb: 'A proper commute', color: '#2f9fe0' },
  hard: { name: 'Hard', t: 0.6, mult: 2, blurb: 'Fast lanes, short warnings', color: '#f08a24' },
  elite: { name: 'Elite', t: 0.9, mult: 3, blurb: 'The Gloom is right behind you', color: '#e8476a' },
  adaptive: { name: 'Adaptive', t: null, mult: 2, blurb: 'Reads your play and shifts with you', color: '#7b5cff' },
};
export const DIFF_IDS = Object.keys(DIFFS);
export const PACE_NAMES = [[0.2, 'Drifting'], [0.42, 'Steady'], [0.65, 'Swift'], [0.88, 'Fierce'], [9, 'Blazing']];
export const paceName = (t) => PACE_NAMES.find((p) => t < p[0])[1];

// One number (0 calm .. 1.2 brutal) drives every hazard, so all modes share one curve.
export function tune(t) {
  t = clamp(t, 0, 1.2);
  return {
    t,
    road: lerp(1.45, 4.7, t),
    gap: lerp(5.4, 3.1, t),
    river: lerp(0.65, 2.2, t),
    padGap: lerp(1.0, 2.2, t),
    railPeriod: lerp(8.5, 3.8, t),
    railWarn: lerp(1.8, 0.9, t),
    gloom: lerp(0.24, 1.05, t),
    restDouble: lerp(0.65, 0.2, t),
    roadRun: lerp(2, 5, t),
    riverRun: lerp(1.6, 3.6, t),
    railOdds: lerp(0.1, 0.22, t),
    chain: lerp(0.02, 0.4, t),
    clutter: lerp(0.16, 0.3, t),
  };
}

export const WORLDS = [
  {
    id: 'meadow', name: 'Meadowrise', chord: 0,
    sky: ['#4fb4e6', '#ffe6cc'], fog: '#ffe3cb', stars: 0,
    sun: ['#fff0d2', 2.5], hemi: ['#cfeaff', '#c98f86', 1.55], rim: ['#fff2d8', 0.25], bloom: 0.22, glow: 1.05,
    ground: ['#7fd6b2', '#71caa6'], tile: '#8fe0bf', soil: '#b7725f', edge: '#58b293',
    road: ['#e8a17c', '#df9672'], mark: '#ffd9b8', rail: '#9a78b8', vine: '#5b3f86',
    water: '#3fa9de', cloud: '#eef1fb', leaf: ['#ff9db8', '#ffb7c5', '#ff86a5'], trunk: '#8d5a5a', stone: '#c9bfd6', bloomDots: ['#fff6e0', '#ffcf5c', '#ff8fa8'],
  },
  {
    id: 'dusk', name: 'Lantern Dusk', chord: 1,
    sky: ['#3a2a78', '#ff9d74'], fog: '#e88a7e', stars: 0.35,
    sun: ['#ffd0a6', 2.7], hemi: ['#d6c6ff', '#a8607f', 1.7], rim: ['#ffb27a', 0.45], bloom: 0.5, glow: 1.6,
    ground: ['#b8709c', '#ab648f'], tile: '#c67fa9', soil: '#5d2f5c', edge: '#8d4d7c',
    road: ['#54397d', '#4c3373'], mark: '#a487d8', rail: '#7a3f63', vine: '#ffb04a',
    water: '#5b62d8', cloud: '#ffc4b0', leaf: ['#ffa64d', '#ff8652', '#ffc265'], trunk: '#4a2748', stone: '#8d77b8', bloomDots: ['#ffd36b', '#ff9a6b', '#ffe9b8'],
  },
  {
    id: 'frost', name: 'Frostglow', chord: 2,
    sky: ['#2a4c9c', '#a9efe4'], fog: '#b9ece9', stars: 0.25,
    sun: ['#eaf4ff', 2.0], hemi: ['#d5ecff', '#7f95cf', 1.5], rim: ['#b8fff0', 0.3], bloom: 0.25, glow: 1.15,
    ground: ['#dfeafc', '#d0def6'], tile: '#eef5ff', soil: '#7f97cf', edge: '#b3c8ec',
    road: ['#7f94cf', '#768bc7'], mark: '#c8d6f8', rail: '#a7badf', vine: '#4d63a8',
    water: '#2f97bd', cloud: '#f4fbff', leaf: ['#4fb5b0', '#6fcbc2', '#3fa39f'], trunk: '#6a5a86', stone: '#a9b9e6', bloomDots: ['#9fe9ff', '#ffffff', '#ffc4de'],
  },
  {
    id: 'midnight', name: 'Mushroom Midnight', chord: 3,
    sky: ['#0d0a30', '#5a3fae'], fog: '#46338f', stars: 1,
    sun: ['#ccd5ff', 2.0], hemi: ['#a9b2ff', '#3a6a78', 2.0], rim: ['#7ff0e0', 0.5], bloom: 0.6, glow: 1.7,
    ground: ['#2f6f78', '#2a656f'], tile: '#377f86', soil: '#231b4c', edge: '#235661',
    road: ['#2a2a5e', '#262656'], mark: '#5c60b8', rail: '#3a2c6e', vine: '#6ff0cf',
    water: '#1c9a9c', cloud: '#7a68d0', leaf: ['#ff6fae', '#7af0d0', '#b98bff'], trunk: '#d9cff5', stone: '#54559a', bloomDots: ['#7af0d0', '#ff8fc4', '#ffe98a'],
  },
];
export const JOURNEY_STEP = 60;

export const LUMOS = [
  { id: 'pip', name: 'Pip', cost: 0, main: '#5fd3a4', accent: '#ffcf4a', line: 'First sprout of spring' },
  { id: 'ember', name: 'Ember', cost: 60, main: '#ff7a5c', accent: '#ffd24a', line: 'Runs a little warm' },
  { id: 'drizzle', name: 'Drizzle', cost: 60, main: '#6cb6ff', accent: '#e8f6ff', line: 'Brings their own weather' },
  { id: 'spore', name: 'Spore', cost: 120, main: '#fff0dc', accent: '#ff5f86', line: 'Mostly hat' },
  { id: 'pudding', name: 'Pudding', cost: 120, main: '#ffe08f', accent: '#b5622a', line: 'Wobbles under pressure' },
  { id: 'prickle', name: 'Prickle', cost: 180, main: '#4fae6e', accent: '#ff7fb0', line: 'Friendly from a distance' },
  { id: 'cobble', name: 'Cobble', cost: 180, main: '#9a94b8', accent: '#7fd08a', line: 'A rock with ambitions' },
  { id: 'wick', name: 'Wick', cost: 260, main: '#ff9a3d', accent: '#fff0b0', line: 'Never needs a night light' },
  { id: 'floe', name: 'Floe', cost: 260, main: '#bdeeff', accent: '#6f8cff', line: 'Cool in a crisis' },
  { id: 'astra', name: 'Astra', cost: 400, main: '#4a3fa8', accent: '#ffe36b', line: 'Fell from quite high up' },
  { id: 'coral', name: 'Tidey', cost: 400, main: '#ff9fb5', accent: '#38c6c0', line: 'Far from the sea, not worried' },
  { id: 'aurora', name: 'Aurora', cost: 900, main: '#f4ecff', accent: '#7af0d0', line: 'The one the others whisper about' },
];

export const HATS = [
  { id: 'none', name: 'No hat', cost: 0 },
  { id: 'party', name: 'Party cone', cost: 40 },
  { id: 'beanie', name: 'Bobble hat', cost: 40 },
  { id: 'straw', name: 'Sun hat', cost: 80 },
  { id: 'petals', name: 'Flower ring', cost: 80 },
  { id: 'chef', name: 'Chef puff', cost: 120 },
  { id: 'phones', name: 'Headphones', cost: 150 },
  { id: 'top', name: 'Top hat', cost: 200 },
  { id: 'wizard', name: 'Star wizard', cost: 260 },
  { id: 'crown', name: 'Tiny crown', cost: 500 },
];

export const DYES = [
  { id: 'own', name: 'Natural', cost: 0, color: null },
  { id: 'mint', name: 'Mint', cost: 30, color: '#6fe0b6' },
  { id: 'coral', name: 'Coral', cost: 30, color: '#ff7d6e' },
  { id: 'sky', name: 'Sky', cost: 30, color: '#6db9ff' },
  { id: 'grape', name: 'Grape', cost: 30, color: '#8f6bff' },
  { id: 'butter', name: 'Butter', cost: 30, color: '#ffd95e' },
  { id: 'rose', name: 'Rose', cost: 30, color: '#ff8fbe' },
  { id: 'ink', name: 'Ink', cost: 60, color: '#3a3560' },
  { id: 'pearl', name: 'Pearl', cost: 60, color: '#fff4ea' },
];

export const TRAILS = [
  { id: 'none', name: 'Dust', cost: 0, colors: ['#ffffff'] },
  { id: 'petal', name: 'Petals', cost: 50, colors: ['#ff9db8', '#ffc4d2', '#ffe3ea'] },
  { id: 'spark', name: 'Sparks', cost: 80, colors: ['#ffd24a', '#ff9a3d', '#fff3b0'] },
  { id: 'bubble', name: 'Bubbles', cost: 80, colors: ['#8fe3ff', '#c8f4ff', '#6db9ff'] },
  { id: 'confetti', name: 'Confetti', cost: 150, colors: ['#ff6b6b', '#ffd24a', '#58d6a9', '#6db9ff', '#b98bff'] },
  { id: 'star', name: 'Stardust', cost: 240, colors: ['#b98bff', '#7af0d0', '#ffffff'] },
];

export const POWERS = {
  shield: { name: 'Bubble shield', color: '#6fd8ff', secs: 0 },
  magnet: { name: 'Spark magnet', color: '#ff6b8f', secs: 9 },
  slow: { name: 'Slow time', color: '#b98bff', secs: 6 },
};

export const CAUSES = {
  bug: ['Bonked!', 'That bug had right of way.'],
  water: ['Splash!', 'Lumos float. Just not for long.'],
  swept: ['Swept away!', 'The river had other plans.'],
  train: ['Express delivery!', 'When the bells glow, wait.'],
  gloom: ['Lights out!', 'The Gloom caught up. Keep moving.'],
};

export const MISSIONS = {
  run: { text: (n) => `Cross ${n} rows in one run`, goals: [20, 35, 50, 75, 100, 150], single: true },
  rows: { text: (n) => `Cross ${n} rows in total`, goals: [100, 200, 350, 500] },
  sparks: { text: (n) => `Collect ${n} sparks`, goals: [15, 30, 50, 80] },
  close: { text: (n) => `Get ${n} close calls`, goals: [3, 8, 15, 25] },
  water: { text: (n) => `Cross ${n} river lanes`, goals: [10, 25, 50, 80] },
  rail: { text: (n) => `Cross ${n} millipede tracks`, goals: [5, 12, 25, 40] },
  power: { text: (n) => `Pick up ${n} power-ups`, goals: [2, 5, 9, 14] },
};
export function newMission(level, exclude = []) {
  const type = pick(Object.keys(MISSIONS).filter((k) => !exclude.includes(k)));
  const goals = MISSIONS[type].goals;
  const i = clamp(Math.floor(level / 3 + Math.random() * 1.5), 0, goals.length - 1);
  return { type, goal: goals[i], prog: 0, reward: 25 + i * 20 };
}
