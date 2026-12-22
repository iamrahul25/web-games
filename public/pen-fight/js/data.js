// Pens, desks, opponents and other content. Tweak numbers here; tests/sim.mjs checks the balance.
import { makeBody } from './physics.js';

// L length, r thickness, m weight, grip desk friction, bounce, pw flick speed.
export const PENS = [
  { id: 'nila', name: 'Nila 045', note: 'White barrel, blue cap. Every pencil box had one.', L: 168, r: 9.5, m: 1, grip: 1, bounce: 0.5, pw: 1, style: 'ball', body: '#f4f1e6', cap: '#1f4fd1', cost: 0 },
  { id: 'butter', name: 'Butter Glide', note: 'See-through and light. Quick, but easy to push around.', L: 164, r: 9, m: 0.93, grip: 0.98, bounce: 0.55, pw: 1.04, style: 'clear', body: '#bfe3ee', cap: '#0f8f8a', cost: 120 },
  { id: 'pencil', name: 'Pencil 2B', note: 'Technically not a pen. Nobody checked.', L: 178, r: 8.5, m: 0.93, grip: 1.08, bounce: 0.58, pw: 1.03, style: 'pencil', body: '#c22b2b', cap: '#1d1b1a', cost: 200 },
  { id: 'gripper', name: 'Rubber Gripper', note: 'Rubber sleeve holds the desk. Hard to shove off.', L: 164, r: 10.5, m: 1.0, grip: 1.1, bounce: 0.42, pw: 1.05, style: 'grip', body: '#e9e4d4', cap: '#2c2c34', cost: 320 },
  { id: 'jumbo', name: 'Four-Color Jumbo', note: 'Red, blue, green, black. And very heavy.', L: 152, r: 13.5, m: 1.14, grip: 1.02, bounce: 0.46, pw: 1.0, style: 'jumbo', body: '#f3efe2', cap: '#2f9e57', cost: 500 },
  { id: 'gel', name: 'Glitter Gel', note: 'Borrowed from a cousin. Bounces off everything.', L: 162, r: 10, m: 0.99, grip: 0.95, bounce: 0.74, pw: 1.02, style: 'clear', body: '#f0a3cf', cap: '#8c3bd1', cost: 650 },
  { id: 'click', name: 'Tik-Tik Click', note: 'Tik. Tik. Tik. Long reach, sweeping spins.', L: 186, r: 9.5, m: 1.04, grip: 0.98, bounce: 0.5, pw: 1.01, style: 'click', body: '#26324a', cap: '#e2b33c', cost: 800 },
  { id: 'neon', name: 'Raat Raani', note: 'Glows under the blanket. Fast on any desk.', L: 160, r: 9.5, m: 0.98, grip: 0.92, bounce: 0.6, pw: 1.03, style: 'grip', body: '#c8f04a', cap: '#15392f', cost: 1100 },
  { id: 'marker', name: 'Mota Marker', note: 'Won from Backbencher Bablu.', L: 158, r: 14.5, m: 1.14, grip: 1.02, bounce: 0.44, pw: 0.99, style: 'marker', body: '#f2f0ea', cap: '#cf2e2e', rung: 5 },
  { id: 'steel', name: 'Steel Ustad', note: 'Won from Monitor Kavya. Cold, dense, serious.', L: 166, r: 9.5, m: 1.15, grip: 0.98, bounce: 0.6, pw: 1.01, style: 'metal', body: '#aeb7bf', cap: '#7c8790', rung: 10 },
  { id: 'kalam', name: 'Kalam', note: 'Won from Captain Vikram. A long reed pen, cut by hand.', L: 194, r: 9.5, m: 1.0, grip: 1.08, bounce: 0.56, pw: 1.06, style: 'reed', body: '#b9853f', cap: '#5a3513', rung: 15 },
  { id: 'nawab', name: 'Ink Nawab', note: 'Won from Topper Tanya. Fountain pen with a gold nib.', L: 170, r: 11.5, m: 1.12, grip: 1.02, bounce: 0.52, pw: 1.01, style: 'fountain', body: '#1c1a22', cap: '#c9992f', rung: 20 },
  { id: 'principal', name: "Principal's Red", note: 'Won from Principal Sharma. Signs every report card.', L: 174, r: 11.5, m: 1.12, grip: 1.02, bounce: 0.58, pw: 1.02, style: 'fountain', body: '#8d1220', cap: '#e6d9b8', rung: 25 },
];
export const penById = (id) => PENS.find((p) => p.id === id) || PENS[0];

const HAS_CAP = new Set(['ball', 'clear', 'grip', 'marker', 'fountain', 'metal']);
export const hasCap = (pen) => HAS_CAP.has(pen.style);

export const CAPS = [
  { id: 'tail', name: 'On the tail', note: 'Weight at the back. The tip whips round.' },
  { id: 'tip', name: 'On the tip', note: 'Weight at the front. Hits straight and hard.' },
  { id: 'off', name: 'Cap lost', note: 'Lighter and shorter. Fast, but fragile.' },
];

/** Physical body for a pen with a given cap position. */
export function penBody(pen, look, o) {
  let { L, m } = pen, bal = 0;
  if (hasCap(pen)) {
    if (look.capPos === 'off') { L *= 0.95; m *= 0.9; }
    else bal = look.capPos === 'tip' ? 0.06 : -0.06;
  }
  return makeBody({ ...o, L, r: pen.r, m, bal, grip: pen.grip, bounce: pen.bounce, pw: pen.pw });
}

export const COLOURS = ['#f4f1e6', '#1f4fd1', '#cf2e2e', '#18181c', '#2f9e57', '#f2b705', '#ff7a1a', '#8c3bd1', '#e85aa0', '#0f8f8a', '#7a4a24', '#aeb7bf'];
export const PATTERNS = [
  { id: 'plain', name: 'Plain', cost: 0 },
  { id: 'name', name: 'Name slip', cost: 0 },
  { id: 'stripes', name: 'Stripes', cost: 60 },
  { id: 'spiral', name: 'Barber twist', cost: 90 },
  { id: 'dots', name: 'Polka', cost: 90 },
  { id: 'check', name: 'Chess', cost: 140 },
  { id: 'tiranga', name: 'Tiranga', cost: 200 },
  { id: 'bolt', name: 'Bijli', cost: 260 },
];
export const TRAILS = [
  { id: 'none', name: 'No trail', cost: 0 },
  { id: 'blue', name: 'Blue ink', colour: '#2a5be0', cost: 0 },
  { id: 'red', name: 'Red ink', colour: '#d8343a', cost: 80 },
  { id: 'chalk', name: 'Chalk', colour: '#ffffff', cost: 120 },
  { id: 'haldi', name: 'Haldi', colour: '#ffc21a', cost: 180 },
  { id: 'holi', name: 'Holi', colour: 'multi', cost: 400 },
];

export const DESKS = [
  { id: 'bench', name: 'Old bench', note: 'Normal slide', mu: 1, cost: 0 },
  { id: 'baize', name: "Teacher's table", note: 'Cloth top, slow', mu: 1.22, cost: 150 },
  { id: 'sunmica', name: 'Lab sunmica', note: 'Smooth, fast', mu: 0.86, cost: 250 },
  { id: 'steel', name: 'Canteen steel', note: 'Very slippery', mu: 0.74, cost: 450 },
];
export const deskById = (id) => DESKS.find((d) => d.id === id) || DESKS[0];

export const PROPS = {
  eraser: { L: 56, r: 17, m: 0.5, grip: 1.5, bounce: 0.6 },
  sharpener: { L: 38, r: 15, m: 0.35, grip: 1.1, bounce: 0.5 },
  box: { L: 190, r: 30, m: 5, grip: 1.8, bounce: 0.35 },
};
export const propBody = (type, id, x, y, a) => makeBody({ ...PROPS[type], id, kind: type, x, y, a });

const face = (skin, hair, cut) => ({ skin, hair, cut });
export const LEVELS = [
  { id: 'easy', name: 'Easy', bot: 'Chintu', blurb: 'Flicks first, thinks later', face: face('#d99a6c', '#1c1512', 'bowl'), pen: 'butter', coins: 10 },
  { id: 'medium', name: 'Medium', bot: 'Meenu', blurb: 'Aims properly, slips sometimes', face: face('#c68453', '#231712', 'plaits'), pen: 'nila', coins: 20 },
  { id: 'hard', name: 'Hard', bot: 'Raju', blurb: 'Rarely misses, plays the edges', face: face('#a9683c', '#120d0b', 'spike'), pen: 'gripper', coins: 35 },
  { id: 'elite', name: 'Elite', bot: 'Ustad Bhai', blurb: 'Reads your next move', face: face('#b87544', '#0e0b0a', 'side'), pen: 'steel', coins: 60 },
  { id: 'adaptive', name: 'Adaptive', bot: 'Copycat Kittu', blurb: 'Gets better when you do', face: face('#d08f5e', '#3a2115', 'bun'), pen: 'gel', coins: 30 },
];

const NAMES = ['Golu', 'Pinky', 'Bunty', 'Sonu', 'Babli', 'Tinku', 'Guddu', 'Dolly', 'Rinku', 'Happy', 'Monty', 'Anu', 'Lucky', 'Chhotu', 'Munni', 'Pappu', 'Shalu', 'Vicky'];
const SKINS = ['#d99a6c', '#c68453', '#a9683c', '#8e5530', '#e0ab7e'];
const CUTS = ['bowl', 'plaits', 'spike', 'side', 'bun'];
const BOSSES = [
  { bot: 'Backbencher Bablu', pen: 'marker', face: face('#a9683c', '#120d0b', 'spike') },
  { bot: 'Monitor Kavya', pen: 'steel', face: face('#c68453', '#231712', 'plaits') },
  { bot: 'Captain Vikram', pen: 'kalam', face: face('#8e5530', '#0e0b0a', 'side') },
  { bot: 'Topper Tanya', pen: 'nawab', face: face('#d99a6c', '#2a1710', 'bun') },
  { bot: 'Principal Sharma', pen: 'principal', face: face('#c68453', '#8d8d8d', 'side') },
];

/** Deterministic pseudo-random from an integer, so rung N always looks the same. */
export function hash(n, salt = 0) {
  let x = Math.imul(n * 374761393 + salt * 668265263, 1274126177);
  x ^= x >>> 13; x = Math.imul(x, 1103515245); x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}
const pickBy = (arr, n, salt) => arr[Math.floor(hash(n, salt) * arr.length)];

/** Opponent for step `n` (1-based) of an endless climb. Used by the ladder and by survival. */
export function opponentAt(n, survival = false) {
  const boss = !survival && n % 5 === 0;
  const skill = Math.min(1, 0.04 + 0.96 * (1 - Math.exp(-n / (survival ? 9 : 15))) + (boss ? 0.06 : 0));
  const salt = survival ? 50 : 0;
  const base = boss
    ? BOSSES[(n / 5 - 1) % BOSSES.length]
    : {
      bot: pickBy(NAMES, n, 1 + salt),
      pen: pickBy(PENS.slice(0, n < 6 ? 4 : n < 15 ? 8 : 11), n, 2 + salt).id,
      face: face(pickBy(SKINS, n, 3 + salt), '#1a120e', pickBy(CUTS, n, 4 + salt)),
    };
  // New ideas arrive one at a time, then mix.
  const props = [];
  if (n >= 3 && hash(n, 5 + salt) < 0.6) props.push('eraser');
  if (n >= 6 && hash(n, 6 + salt) < 0.45) props.push('sharpener');
  if (n >= 9 && hash(n, 7 + salt) < 0.35) props.push('box');
  const desk = n < 4 ? 'bench' : pickBy(DESKS, n, 8 + salt).id;
  const look = { body: n % 2 ? null : pickBy(COLOURS, n, 9 + salt), cap: pickBy(COLOURS, n, 10 + salt) };
  return { ...base, skill, boss, props, desk, look: boss ? {} : look, coins: Math.round(10 + skill * 45 + (boss ? 40 : 0)) };
}

export const TALK = {
  start: ['Aaja maidan mein!', 'Ready? Pen pakad.', 'Mera pen, mera desk.', 'Sir ke aane se pehle!', 'Aaj toh haarega.'],
  botWin: ['Ha! Gir gaya!', 'Pen utha neeche se.', 'Aur practice kar.', 'Ek aur?', 'Itna easy?'],
  botLose: ['Arre yaar!', 'Cheating hai!', 'Haath slip ho gaya…', 'Phir se!', 'Desk hil gayi thi!'],
};
export const CHEERS = ['Kya shot hai!', 'Gaya kaam se!', 'Ek number!', 'Dhishoom!', 'Zabardast!', 'Uda diya!'];

export const TITLES = ['New Admission', 'Back Bencher', 'Pen Borrower', 'Desk Regular', 'Class Monitor', 'House Captain', 'Bench Boss', 'School Champion', 'Pen Ustad', 'Legend of 10-B'];
export const xpFor = (level) => 60 + level * 40;

export const MISSIONS = [
  { t: 'ko', text: 'Knock {n} pens off the desk', n: [3, 5, 8], pay: 12 },
  { t: 'win', text: 'Win {n} matches', n: [2, 3, 4], pay: 25 },
  { t: 'spin', text: 'Win {n} rounds with a spin flick (hit near an end)', n: [1, 2, 3], pay: 25 },
  { t: 'one', text: 'Win {n} rounds with your first flick', n: [1, 2], pay: 45 },
  { t: 'clutch', text: 'Win {n} rounds with your pen at the edge', n: [1, 2], pay: 40 },
  { t: 'clean', text: 'Win {n} matches without losing a round', n: [1, 2], pay: 45 },
  { t: 'rung', text: 'Climb {n} ladder rungs', n: [2, 3], pay: 35 },
  { t: 'tough', text: 'Beat a Hard, Elite or Adaptive bot {n} times', n: [1, 2], pay: 45 },
  { t: 'loot', text: 'Win {n} pens in Survival', n: [3, 5], pay: 14 },
];
