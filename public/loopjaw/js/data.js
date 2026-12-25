// Boards, snakes, themes and missions. Pure data: no drawing, no DOM.
export const W = 13, H = 20;

const rect = (x, y, w, h) => {
  const out = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) out.push([x + i, y + j]);
  return out;
};

// All boards are open from the start. `speed` is cells per second at level 1,
// `pay` multiplies the coins a run earns.
export const BOARDS = [
  { id: 'meadow', name: 'Open Field', tag: 'WRAP', diff: 1, label: 'Easy', speed: 5, pay: 1, foods: 2, wrap: true,
    rule: 'No walls. Leave one side, come back on the other.', start: [6, 14] },
  { id: 'bricks', name: 'Brickfall', tag: 'BRICKS', diff: 2, label: 'Normal', speed: 5.4, pay: 1.2, foods: 3,
    rule: 'Every bite drops another brick on the board.', start: [6, 14], brickfall: true,
    walls: [[12, 1], [0, 5], [4, 8]],
    drops: [[7, 3], [11, 4], [2, 5], [11, 8], [9, 10], [1, 12], [3, 12], [9, 12], [2, 13], [8, 15], [9, 15], [8, 16], [9, 16], [1, 19], [3, 19], [7, 19], [9, 19], [9, 18], [10, 18]] },
  { id: 'rooms', name: 'Four Rooms', tag: 'ROOMS', diff: 2, label: 'Normal', speed: 5.6, pay: 1.3, foods: 3,
    rule: 'Four rooms, four doorways. Plan your way out.', start: [3, 17],
    walls: [...rect(6, 0, 1, 20).filter(([, y]) => ![4, 5, 14, 15].includes(y)), ...rect(0, 10, 13, 1).filter(([x]) => ![2, 3, 6, 9, 10].includes(x))] },
  { id: 'portals', name: 'Wormholes', tag: 'PORTALS', diff: 3, label: 'Tricky', speed: 5.6, pay: 1.4, foods: 4,
    rule: 'A wall splits the board. Portals are the only way across.', start: [6, 18],
    walls: rect(0, 10, 13, 1), portals: [[[3, 4], [9, 16]], [[9, 4], [3, 16]]] },
  { id: 'ice', name: 'Black Ice', tag: 'ICE', diff: 3, label: 'Tricky', speed: 6, pay: 1.5, foods: 3,
    rule: 'You cannot steer while your head is on ice.', start: [6, 17],
    ice: [...rect(2, 3, 3, 3), ...rect(8, 3, 3, 3), ...rect(5, 8, 3, 4), ...rect(2, 14, 3, 3), ...rect(8, 14, 3, 3)] },
  { id: 'gates', name: 'Laser Gates', tag: 'GATES', diff: 3, label: 'Tricky', speed: 6, pay: 1.6, foods: 3,
    rule: 'Beams switch on and off. Cross while they are dark.', start: [6, 19],
    walls: [[3, 5], [9, 5], [3, 10], [9, 10], [3, 15], [9, 15]],
    gates: [5, 10, 15].flatMap((y, i) => [
      { g: i % 2, y, x0: 0, x1: 2 }, { g: 1 - i % 2, y, x0: 4, x1: 8 }, { g: i % 2, y, x0: 10, x1: 12 }]) },
  { id: 'saws', name: 'Sawmill', tag: 'SAWS', diff: 4, label: 'Hard', speed: 6.2, pay: 1.8, foods: 3,
    rule: 'Saws kill your head and slice off your tail.', start: [6, 19],
    saws: [{ y: 4, x0: 0, x1: 12, v: 3 }, { y: 10, x0: 0, x1: 12, v: -3.6 }, { y: 15, x0: 0, x1: 12, v: 3 }] },
  { id: 'squeeze', name: 'The Squeeze', tag: 'SQUEEZE', diff: 4, label: 'Hard', speed: 6.2, pay: 1.9, foods: 3,
    rule: 'The walls close in. Level up to push them back.', start: [6, 14], squeeze: true },
  { id: 'dark', name: 'Lights Out', tag: 'DARK', diff: 5, label: 'Expert', speed: 6.2, pay: 2.1, foods: 3, dark: true,
    rule: 'You only see what is near your head. Food glows.', start: [6, 18],
    walls: [[3, 4], [3, 5], [4, 4], [9, 4], [9, 5], [8, 4], [3, 15], [3, 14], [4, 15], [9, 15], [9, 14], [8, 15], [6, 9], [6, 10], [0, 9], [12, 10]] },
  { id: 'rival', name: 'Rival', tag: 'RIVAL', diff: 6, label: 'Insane', speed: 6.6, pay: 2.4, foods: 3, rival: true,
    rule: 'Another snake wants your food. Make it crash into you.', start: [6, 16],
    walls: [[3, 9], [3, 10], [9, 9], [9, 10]] },
];

// Locked items open for `coins`, or for free once lifetime points reach `pts`.
// stripes: line along the body {c color, o offset toward bottom-right, w half width}
export const SNAKES = [
  { id: 'candy', name: 'Axolotl', coins: 0, base: '#f7a3ba', shade: '#d4708f', stripes: [{ c: '#ffe0e6', o: 5, w: 3 }], dots: { every: 24, r: 2, o: -4, c: ['#d4567d'] }, eye: 'dark', acc: 'gills' },
  { id: 'garland', name: 'Sprout', coins: 0, base: '#b4d84a', shade: '#7ea22a', dots: { every: 30, r: 3, o: 0, c: ['#4d7a1c'], shape: 'leaf' }, acc: 'sprout' },
  { id: 'rudy', name: 'Foxy', coins: 80, pts: 2500, base: '#ee7d2e', shade: '#b8511a', stripes: [{ c: '#fff1dc', o: 6, w: 3 }], bands: { every: 60, len: 6, c: ['#c65c1c'] }, tip: '#fff1dc', eye: 'dark', acc: 'ears', nose: '#2a1a20' },
  { id: 'penguin', name: 'Ninja', coins: 120, pts: 4000, base: '#3b4256', shade: '#262b3a', bands: { every: 13, len: 3, c: ['#566079'] }, acc: 'headband' },
  { id: 'frost', name: 'Wizard', coins: 180, pts: 6000, base: '#3f56c4', shade: '#2a3a8e', dots: { every: 28, r: 3, o: 0, c: ['#ffd84a', '#ffffff'], shape: 'star' }, acc: 'wizard' },
  { id: 'bumble', name: 'Bumble', coins: 240, pts: 8000, base: '#f7c02d', shade: '#c98d12', bands: { every: 26, len: 12, c: ['#2a1d22'] }, acc: 'antennae' },
  { id: 'coral', name: 'Coral Snake', coins: 300, pts: 11000, base: '#e2392f', shade: '#a81f22', bands: { every: 20, len: 9, c: ['#1c161c', '#f9e6a8'] }, eye: 'cream', acc: null },
  { id: 'melon', name: 'Melon', coins: 380, pts: 15000, base: '#ef4f64', shade: '#2f8f49', stripes: [{ c: '#ff8a93', o: -4, w: 3 }], rim: '#57b55c', dots: { every: 20, r: 2, o: 1, c: ['#2a1520'] }, acc: 'leaf' },
  { id: 'bones', name: 'Bonesy', coins: 480, pts: 20000, base: '#2b2438', shade: '#1c1728', stripes: [{ c: '#efe9d8', o: 0, w: 2 }], bands: { every: 14, len: 4, c: ['#efe9d8'], w: 8 }, headc: '#efe9d8', heads: '#c3bba6', eye: 'hollow', acc: null },
  { id: 'dragon', name: 'Dragon', coins: 650, pts: 28000, base: '#7a2fa8', shade: '#501b78', stripes: [{ c: '#f0a53c', o: 5, w: 3 }, { c: '#b56be0', o: -5, w: 2 }], dots: { every: 17, r: 3, o: -1, c: ['#ffd15c'], shape: 'spike' }, acc: 'horns' },
  { id: 'robo', name: 'Robosnake', coins: 850, pts: 38000, base: '#8d99ab', shade: '#5a6578', stripes: [{ c: '#d3dbe6', o: -5, w: 2 }], bands: { every: 17, len: 2, c: ['#434c5e'] }, dots: { every: 34, r: 2, o: 2, c: ['#4ff0d2'] }, eye: 'led', acc: 'aerial' },
  { id: 'rainbow', name: 'Prism', coins: 1100, pts: 50000, base: '#ffffff', shade: '#8a7f98', bands: { every: 16, len: 16, c: ['#ef4b4b', '#f78f32', '#f8d13a', '#58c05a', '#4aa3ee', '#9a62e0'] }, stripes: [{ c: '#ffffff', o: -6, w: 1 }], acc: 'horn' },
  { id: 'midas', name: 'Midas', coins: 1500, pts: 75000, base: '#f0b32c', shade: '#a86a12', stripes: [{ c: '#fff0ad', o: -4, w: 3 }], dots: { every: 34, r: 3, o: 3, c: ['#e53d56', '#3fb7e8', '#54c46a'] }, acc: 'crown' },
];

export const THEMES = [
  { id: 'eve', name: 'Lantern Night', coins: 0, a: '#33285c', b: '#2c2252', part: 'firefly', food: 'dango', light: false, wall: ['stone', '#6b6aa0', '#8c8bc4', '#4c4a78'] },
  { id: 'hearth', name: 'Wood Cabin', coins: 0, a: '#b98149', b: '#ab743f', part: 'dust', food: 'cheese', light: true, wall: ['crate', '#35727c', '#6db0b4', '#1f4a54'] },
  { id: 'snow', name: 'Sketchbook', coins: 100, pts: 3000, a: '#fbf5e4', b: '#fbf5e4', part: 'none', food: 'cookie', light: true, wall: ['scribble', '#4a5fae', '#7d90d6', '#2f3f80'] },
  { id: 'rink', name: 'Candy Shop', coins: 150, pts: 5000, a: '#ffd9e4', b: '#fff0ea', part: 'petal', food: 'donut', light: true, wall: ['choc', '#7b4a35', '#a2684c', '#553022'] },
  { id: 'freeze', name: 'Circuit', coins: 220, pts: 7500, a: '#0f4a3a', b: '#0d4334', part: 'pixel', food: 'battery', light: false, wall: ['plate', '#3b4652', '#66788a', '#242c36'] },
  { id: 'garden', name: 'Garden', coins: 300, pts: 11000, a: '#8fc850', b: '#82bb45', part: 'petal', food: 'apple', light: true, wall: ['stone', '#8d8f86', '#b3b5aa', '#666860'] },
  { id: 'dunes', name: 'Dunes', coins: 400, pts: 16000, a: '#ecc77c', b: '#e2b968', part: 'dust', food: 'cactus', light: true, wall: ['stone', '#b5824a', '#d8a869', '#855a2e'] },
  { id: 'reef', name: 'Reef', coins: 550, pts: 24000, a: '#127f8f', b: '#0f7384', part: 'bubble', food: 'shell', light: false, wall: ['stone', '#d96f86', '#f4a3b0', '#a84a64'] },
  { id: 'magma', name: 'Magma', coins: 750, pts: 35000, a: '#33212a', b: '#2a1a23', part: 'ember', food: 'chili', light: false, wall: ['plate', '#54363c', '#7d5158', '#35212a'] },
  { id: 'arcade', name: 'Arcade', coins: 1000, pts: 48000, a: '#160f30', b: '#1b1339', part: 'pixel', food: 'cherry', light: false, wall: ['plate', '#5a2bb0', '#ff4fa3', '#35186e'] },
];

export const POWERS = {
  magnet: { name: 'Magnet', secs: 8, text: 'Pulls food to you' },
  slow: { name: 'Slow', secs: 7, text: 'Slows everything down' },
  double: { name: 'Double', secs: 10, text: 'Twice the points' },
  shield: { name: 'Shield', secs: 0, text: 'Survive one crash' },
  scissors: { name: 'Trim', secs: 0, text: 'Cuts a third off your tail' },
};

// how: 'sum' adds up over runs, 'max' needs it in a single run.
export const MISSIONS = [
  { k: 'food', how: 'sum', n: 20, r: 40, t: 'Eat {n} food' },
  { k: 'level', how: 'max', n: 4, r: 50, t: 'Reach level {n} in one run' },
  { k: 'coin', how: 'sum', n: 5, r: 40, t: 'Pick up {n} board coins' },
  { k: 'score', how: 'max', n: 600, r: 60, t: 'Score {n} in one run' },
  { k: 'power', how: 'sum', n: 4, r: 50, t: 'Grab {n} power-ups' },
  { k: 'combo', how: 'max', n: 4, r: 60, t: 'Reach a x{n} combo' },
  { k: 'boards', how: 'sum', n: 3, r: 60, t: 'Finish {n} runs' },
  { k: 'gold', how: 'sum', n: 3, r: 70, t: 'Eat {n} golden treats' },
  { k: 'length', how: 'max', n: 30, r: 70, t: 'Grow {n} long in one run' },
  { k: 'hard', how: 'max', n: 300, r: 90, t: 'Score {n} on a hard board' },
];
export const REVIVE_COST = 30;
