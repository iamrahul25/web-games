/*
 * Crowd Surge levels and looks.
 * Distances (z) are in track units from the start line; the crowd runs at about 8.5 units a second.
 * The track is 9.2 units wide, x runs from -4.6 (left) to 4.6 (right).
 *
 *   gate     { z, opts: [[op, v], ...] }           2 or 3 panels across the track; op is '+', '-', 'x' or '/'
 *   slide    { z, op: [op, v], w, sp }             one narrow panel sliding side to side; miss it and nothing happens
 *   enemy    { z, x, n }                           a rival crowd; the bigger crowd wins, both lose the same number
 *   recruit  { z, x, n }                           idle runners who join you when you touch them
 *   spin     { z, x, len, w }                      a spinning bar on a post (w: radians a second, minus turns the other way)
 *   saw      { z, x0, x1, r, sp, ph }              an upright saw sliding between x0 and x1
 *   spikes   { z, x0, x1, depth, period, ph }      a plate whose spikes pop up for half of every period
 *   hammer   { z, x, amp, w, ph }                  a giant mallet swinging across the track
 *   block    { z, x, w, depth }                    a wall the crowd has to flow around
 *
 * Every level ends with a boss crowd in front of a fort, then ten multiplier steps: each step keeps `K` runners.
 */

export const THEMES = {
  lagoon: {
    name: 'Lagoon',
    sky: ['#3fb6ff', '#bfeeff'], sun: '#fffbe8', fog: '#c6efff',
    water: ['#0f7fd1', '#39c6ff', '#e9fbff'],
    track: ['#f5f2ff', '#e4defd', '#9d8ff0'], curb: '#ffffff', accent: '#7b6cff', lamp: '#8ff0ff',
    hemi: ['#d6f2ff', '#7a8fb8', 1.25], sunI: 2.4, props: 'palm', sand: '#ffe2a6', leaf: '#3ccf7a',
  },
  coral: {
    name: 'Coral Coast',
    sky: ['#ff7f6e', '#ffd9a8'], sun: '#fff1d8', fog: '#ffd2b0',
    water: ['#5a3fb8', '#ff8f87', '#fff0e2'],
    track: ['#fff5ec', '#ffe0cc', '#f08a6e'], curb: '#fffaf5', accent: '#ff7a59', lamp: '#ffe08a',
    hemi: ['#ffe1cf', '#7a5a9a', 1.2], sunI: 2.3, props: 'coral', sand: '#ffd29a', leaf: '#ff6f91',
  },
  candy: {
    name: 'Candy Cove',
    sky: ['#ff8fd0', '#ffe8f6'], sun: '#ffffff', fog: '#ffe0f2',
    water: ['#13b99a', '#6ff2d2', '#ffffff'],
    track: ['#fff7fc', '#ffd9ee', '#ff7ab8'], curb: '#ffffff', accent: '#ff5fa8', lamp: '#fff59a',
    hemi: ['#fff0fa', '#8a6aa8', 1.3], sunI: 2.2, props: 'candy', sand: '#ffd1e8', leaf: '#7be0c0',
  },
  frost: {
    name: 'Frost Bay',
    sky: ['#5b97ff', '#e6f2ff'], sun: '#ffffff', fog: '#dcebff',
    water: ['#1c56b8', '#62b8ff', '#ffffff'],
    track: ['#f6faff', '#dbe8fb', '#7fa7e0'], curb: '#ffffff', accent: '#4f8dff', lamp: '#bff1ff',
    hemi: ['#eef6ff', '#6f86b0', 1.3], sunI: 2.1, props: 'ice', sand: '#ffffff', leaf: '#bfe6ff',
  },
  ember: {
    name: 'Ember Isle',
    sky: ['#24123d', '#ff7b47'], sun: '#ffd0a0', fog: '#a8475a',
    water: ['#8a1206', '#ff6a12', '#ffd166'],
    track: ['#3a3150', '#4b4068', '#1f1a2e'], curb: '#ffcf6b', accent: '#ff8a3d', lamp: '#ffb347',
    hemi: ['#ffc6a0', '#3a2240', 1.0], sunI: 2.0, props: 'rock', sand: '#2c2438', leaf: '#ff5a1f', dark: true,
  },
};

export const SKINS = [
  { id: 'mint', name: 'Mint', color: '#2fe08b', price: 0 },
  { id: 'sky', name: 'Sky', color: '#3aa8ff', price: 150 },
  { id: 'grape', name: 'Grape', color: '#9a6bff', price: 300 },
  { id: 'sunny', name: 'Sunny', color: '#ffc531', price: 450 },
  { id: 'lime', name: 'Lime', color: '#a6e22e', price: 650 },
  { id: 'snow', name: 'Snow', color: '#f4f7ff', price: 850 },
  { id: 'night', name: 'Midnight', color: '#4a5578', price: 1100 },
  { id: 'rainbow', name: 'Rainbow', color: 'rainbow', price: 1600 },
];

export const LEVELS = [
  {
    name: 'Lagoon Run', theme: 'lagoon', start: 1, boss: 30, K: 4, stars: [4, 7], reward: 20,
    tip: 'Drag left and right to steer through the best gate.',
    items: [
      { t: 'gate', z: 16, opts: [['+', 9], ['+', 4]] },
      { t: 'recruit', z: 30, x: -2.4, n: 6 },
      { t: 'gate', z: 44, opts: [['x', 2], ['+', 5]] },
      { t: 'spin', z: 60, x: -1.9, len: 3.6, w: 1.5 },
      { t: 'enemy', z: 78, x: 1.2, n: 8 },
      { t: 'gate', z: 94, opts: [['-', 5], ['x', 3]] },
      { t: 'gate', z: 112, opts: [['+', 20], ['/', 2]] },
      { t: 'recruit', z: 126, x: 2.6, n: 10 },
      { t: 'spin', z: 140, x: -2.3, len: 4.2, w: -1.8 },
      { t: 'enemy', z: 156, x: 0, n: 15 },
      { t: 'gate', z: 172, opts: [['x', 2], ['+', 15]] },
    ],
  },
  {
    name: 'Coral Coast', theme: 'coral', start: 1, boss: 70, K: 6, stars: [4, 8], reward: 30,
    tip: 'Saws slide across the track. Slip past while they are on the far side.',
    items: [
      { t: 'gate', z: 16, opts: [['+', 15], ['x', 2]] },
      { t: 'recruit', z: 30, x: -3, n: 8 },
      { t: 'gate', z: 44, opts: [['x', 3], ['+', 10]] },
      { t: 'saw', z: 58, x0: -3.6, x1: 3.6, r: 0.8, sp: 1.3, ph: 0 },
      { t: 'enemy', z: 72, x: 2, n: 18 },
      { t: 'gate', z: 88, opts: [['x', 2], ['-', 10]] },
      { t: 'spin', z: 104, x: -2.3, len: 4.2, w: 2 },
      { t: 'spin', z: 104, x: 2.3, len: 4.2, w: -2 },
      { t: 'gate', z: 120, opts: [['/', 3], ['+', 30]] },
      { t: 'enemy', z: 136, x: -1, n: 32 },
      { t: 'saw', z: 152, x0: -3.6, x1: 0, r: 0.75, sp: 1.8, ph: 0 },
      { t: 'saw', z: 152, x0: 0, x1: 3.6, r: 0.75, sp: 1.8, ph: 3.14 },
      { t: 'gate', z: 168, opts: [['x', 3], ['+', 25]] },
      { t: 'slide', z: 186, op: ['x', 2], w: 2.8, sp: 1.2 },
      { t: 'gate', z: 202, opts: [['-', 20], ['-', 40]] },
      { t: 'enemy', z: 218, x: 0, n: 40 },
      { t: 'gate', z: 236, opts: [['+', 40], ['x', 2]] },
    ],
  },
  {
    name: 'Candy Cove', theme: 'candy', start: 3, boss: 50, K: 5, stars: [4, 8], reward: 40,
    tip: 'Spike pads pop up in a rhythm. Watch them and time your run.',
    items: [
      { t: 'gate', z: 16, opts: [['x', 4], ['+', 6]] },
      { t: 'recruit', z: 30, x: 3, n: 12 },
      { t: 'gate', z: 44, opts: [['+', 20], ['x', 2]] },
      { t: 'spikes', z: 58, x0: -4.6, x1: 4.6, depth: 2.6, period: 1.8, ph: 0 },
      { t: 'gate', z: 72, opts: [['x', 3], ['+', 30]] },
      { t: 'hammer', z: 88, x: 0, amp: 1.05, w: 1.7, ph: 0 },
      { t: 'enemy', z: 104, x: -1, n: 40 },
      { t: 'spikes', z: 120, x0: -4.6, x1: 0, depth: 3, period: 1.6, ph: 0.5 },
      { t: 'gate', z: 136, opts: [['x', 3], ['+', 15]] },
      { t: 'slide', z: 152, op: ['x', 3], w: 2.8, sp: 1.4 },
      { t: 'hammer', z: 168, x: 0, amp: 1.1, w: 2, ph: 0 },
      { t: 'hammer', z: 176, x: 0, amp: 1.1, w: 2, ph: 1.6 },
      { t: 'gate', z: 192, opts: [['+', 40], ['x', 3]] },
      { t: 'enemy', z: 208, x: 0, n: 50 },
      { t: 'saw', z: 224, x0: -3.6, x1: 3.6, r: 0.85, sp: 1.6, ph: 1 },
      { t: 'gate', z: 240, opts: [['x', 2], ['-', 30]] },
      { t: 'recruit', z: 254, x: -2.5, n: 16 },
      { t: 'gate', z: 268, opts: [['/', 2], ['-', 15]] },
    ],
  },
  {
    name: 'Frost Bay', theme: 'frost', start: 5, boss: 100, K: 10, stars: [4, 8], reward: 55,
    tip: 'Ice walls split the crowd. Some gates come in threes.',
    items: [
      { t: 'gate', z: 16, opts: [['+', 10], ['x', 4], ['+', 5]] },
      { t: 'block', z: 30, x: 0, w: 2.4, depth: 1.4 },
      { t: 'saw', z: 40, x0: -3.6, x1: 3.6, r: 0.8, sp: 1.7, ph: 0 },
      { t: 'gate', z: 54, opts: [['x', 3], ['+', 30]] },
      { t: 'enemy', z: 70, x: 2, n: 20 },
      { t: 'gate', z: 86, opts: [['-', 10], ['x', 4], ['/', 2]] },
      { t: 'block', z: 100, x: -2.6, w: 2.2, depth: 1.4 },
      { t: 'block', z: 100, x: 2.6, w: 2.2, depth: 1.4 },
      { t: 'hammer', z: 114, x: 0, amp: 1.1, w: 1.9, ph: 0 },
      { t: 'recruit', z: 128, x: 0, n: 20 },
      { t: 'gate', z: 142, opts: [['+', 50], ['x', 2]] },
      { t: 'enemy', z: 158, x: -1.5, n: 90 },
      { t: 'spikes', z: 174, x0: -4.6, x1: 4.6, depth: 2.8, period: 1.5, ph: 0 },
      { t: 'slide', z: 190, op: ['x', 3], w: 2.6, sp: 1.6 },
      { t: 'gate', z: 206, opts: [['x', 2], ['-', 40]] },
      { t: 'spin', z: 222, x: -2.3, len: 4.4, w: 2.3 },
      { t: 'spin', z: 222, x: 2.3, len: 4.4, w: 2.3 },
      { t: 'enemy', z: 240, x: 0, n: 90 },
      { t: 'gate', z: 258, opts: [['x', 3], ['+', 80], ['-', 50]] },
      { t: 'saw', z: 274, x0: -3.6, x1: 0, r: 0.8, sp: 2, ph: 0 },
      { t: 'saw', z: 274, x0: 0, x1: 3.6, r: 0.8, sp: 2, ph: 3.14 },
    ],
  },
  {
    name: 'Ember Isle', theme: 'ember', start: 6, boss: 150, K: 20, stars: [4, 8], reward: 75,
    tip: 'The last isle has every trap. Keep the crowd big for the fort.',
    items: [
      { t: 'gate', z: 16, opts: [['x', 3], ['+', 12]] },
      { t: 'hammer', z: 30, x: 0, amp: 1.1, w: 2, ph: 0 },
      { t: 'gate', z: 44, opts: [['+', 25], ['x', 3], ['-', 5]] },
      { t: 'spikes', z: 58, x0: -4.6, x1: 4.6, depth: 2.6, period: 1.4, ph: 0.3 },
      { t: 'enemy', z: 72, x: -2, n: 10 },
      { t: 'gate', z: 88, opts: [['x', 4], ['+', 40]] },
      { t: 'saw', z: 102, x0: -3.6, x1: 3.6, r: 0.9, sp: 2.1, ph: 0 },
      { t: 'block', z: 112, x: 0, w: 2.8, depth: 1.4 },
      { t: 'recruit', z: 124, x: 3, n: 20 },
      { t: 'gate', z: 138, opts: [['x', 2], ['-', 30]] },
      { t: 'enemy', z: 154, x: 1, n: 45 },
      { t: 'spin', z: 170, x: -2.3, len: 4.4, w: 2.5 },
      { t: 'spin', z: 170, x: 2.3, len: 4.4, w: -2.5 },
      { t: 'gate', z: 186, opts: [['x', 3], ['+', 60], ['x', 2]] },
      { t: 'hammer', z: 202, x: 0, amp: 1.15, w: 2.2, ph: 0 },
      { t: 'hammer', z: 210, x: 0, amp: 1.15, w: 2.2, ph: 1.6 },
      { t: 'slide', z: 226, op: ['x', 2], w: 2.6, sp: 1.8 },
      { t: 'enemy', z: 242, x: 0, n: 70 },
      { t: 'spikes', z: 258, x0: -4.6, x1: 0, depth: 3, period: 1.3, ph: 0 },
      { t: 'saw', z: 259.5, x0: 0.6, x1: 3.8, r: 0.8, sp: 2.2, ph: 0 },
      { t: 'gate', z: 274, opts: [['+', 100], ['x', 3]] },
      { t: 'recruit', z: 288, x: -2.4, n: 24 },
      { t: 'gate', z: 302, opts: [['-', 60], ['/', 2]] },
    ],
  },
];
