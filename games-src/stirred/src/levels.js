import { SLOTS, slotOf } from './pigments.js';

export const volumes = (o = {}) => { const a = new Array(SLOTS).fill(0); for (const k in o) a[slotOf[k]] = o[k]; return a; };

// n: name, r: recipe in ml that produces the target exactly, p: tubes on the rack.
// Twists: base = paint already in the tin, memory = seconds the target stays visible,
// pours = how many pours you get, cap = tin fills at this many ml.
const CHAPTERS = [
  { name: 'First coats', note: 'Two tubes at a time', p: 'RYBW', levels: [
    { n: 'Bubblegum',      r: { R: 3, W: 21 },            p: 'RW' },
    { n: 'Clear sky',      r: { B: 3, W: 21 },            p: 'BW' },
    { n: 'Tangerine',      r: { Y: 20, R: 3 },            p: 'RY' },
    { n: 'Lemon icing',    r: { Y: 3, W: 21 },            p: 'YW' },
    { n: 'Garden hose',    r: { Y: 18, B: 5 },            p: 'YB' },
    { n: 'Coral reef',     r: { R: 9, W: 16 } },
    { n: 'Ripe papaya',    r: { Y: 15, R: 8 } },
    { n: 'Swimming lane',  r: { B: 10, W: 15 } },
    { n: 'Mulberry',       r: { R: 18, B: 5 } },
    { n: 'Pine shade',     r: { Y: 14, B: 11 } },
  ] },
  { name: 'Soft light', note: 'White changes everything', p: 'RYBWK', levels: [
    { n: 'Peach skin',     r: { W: 22, R: 1.5, Y: 4 } },
    { n: 'Pistachio',      r: { W: 18, Y: 8, B: 1.2 } },
    { n: 'Pigeon',         r: { W: 22, K: 4 } },
    { n: 'Lavender soap',  r: { W: 24, B: 1.6, R: 1.8 } },
    { n: 'Seafoam',        r: { W: 22, B: 2.4, Y: 3 } },
    { n: 'Butterscotch',   r: { Y: 14, W: 10, R: 1.2, K: .5 } },
    { n: 'Dusty rose',     r: { W: 18, R: 5, K: 1 } },
    { n: 'Faded denim',    r: { W: 18, B: 4, K: 3.5 } },
    { n: 'Salmon run',     r: { W: 15, R: 5, Y: 6 } },
    { n: 'Morning fog',    r: { W: 28, B: .6, K: 1 },     twist: { memory: 6 } },
  ] },
  { name: 'Earth and stone', note: 'A little black goes a long way', p: 'RYBWK', levels: [
    { n: 'Terracotta',     r: { R: 10, Y: 9, W: 5, K: 2 } },
    { n: 'Olive jar',      r: { Y: 20, K: 5, W: 2 } },
    { n: 'Wet slate',      r: { K: 12, B: 4, W: 9 } },
    { n: 'Milk chocolate', r: { R: 8, Y: 8, K: 7, W: 4 } },
    { n: 'Wet sand',       r: { W: 18, Y: 6, R: 1.2, K: 2.2 } },
    { n: 'Brick lane',     r: { R: 16, Y: 3, K: 4, W: 2 }, twist: { pours: 6 } },
    { n: 'Moss wall',      r: { Y: 16, B: 3, K: 3, W: 5 } },
    { n: 'Storm front',    r: { W: 15, K: 8, B: 5 } },
    { n: 'Mustard tin',    r: { Y: 20, R: 1.8, K: 2 } },
    { n: 'Eggplant',      r: { R: 9, B: 7, K: 3, W: 2 }, twist: { memory: 6 } },
  ] },
  { name: 'New tubes', note: 'Magenta and green join the rack', p: 'RYBWMG', levels: [
    { n: 'Orchid',         r: { M: 5, W: 20 } },
    { n: 'Mint leaf',      r: { G: 4, W: 20, Y: 2 } },
    { n: 'Grape soda',     r: { M: 14, B: 9, W: 5 } },
    { n: 'Parrot',         r: { Y: 20, G: 4 } },
    { n: 'Lagoon',         r: { G: 9, B: 6, W: 13 } },
    { n: 'Hibiscus',       r: { M: 14, R: 6, W: 6 } },
    { n: 'Rescue: lilac',  r: { M: 5, B: 3, W: 24 },      twist: { base: { B: 3, W: 4 } } },
    { n: 'Kingfisher',     r: { B: 12, G: 7, W: 10 },     twist: { pours: 5 } },
    { n: 'Watermelon',     r: { R: 9, M: 5, W: 11, Y: 2 } },
    { n: 'Rescue: apricot', r: { Y: 11, W: 18, M: 2.5, R: 1 }, twist: { base: { Y: 9 } } },
  ] },
  { name: 'Master mixer', note: 'Every tube, fewer favors', p: 'RYBWKMG', levels: [
    { n: 'Antique teal',   r: { G: 9, B: 5, W: 9, K: 4 } },
    { n: 'Heather hill',   r: { W: 18, M: 5, B: 1.6, K: 2.4 } },
    { n: 'Copper pan',     r: { Y: 16, R: 5.5, K: 2.5, W: 2 }, twist: { cap: 40 } },
    { n: 'Sage smoke',     r: { W: 20, G: 2.5, Y: 5, K: 2.5, R: 1 } },
    { n: 'Midnight ink',   r: { B: 14, K: 6, M: 3, W: 1 }, twist: { memory: 5 } },
    { n: 'Rescue: clay',   r: { G: 4, W: 14, R: 9, Y: 9 }, twist: { base: { G: 4, W: 4 } } },
    { n: 'Mauve velvet',   r: { M: 8, W: 13, Y: 3, K: 3.5, B: 1.5 }, twist: { pours: 7 } },
    { n: 'Oyster shell',   r: { W: 32, Y: 1.6, K: 1.4, M: .5 }, twist: { cap: 50 } },
    { n: 'Forest floor',   r: { Y: 13, G: 5, R: 6, K: 4 }, twist: { memory: 5 } },
    { n: 'The last tin',   r: { W: 14, M: 5, Y: 7, B: 3, K: 1.5, R: 2 }, twist: { base: { B: 3, Y: 2 }, pours: 8 } },
  ] },
];

export const chapters = CHAPTERS.map((c, i) => ({ name: c.name, note: c.note, first: i * 10 }));
export const levels = CHAPTERS.flatMap((c, ci) => c.levels.map((l, i) => {
  const t = l.twist || {};
  return {
    index: ci * 10 + i, chapter: ci, name: l.n,
    target: volumes(l.r), tubes: [...(l.p || c.p)].map((k) => slotOf[k]),
    base: volumes(t.base), hasBase: !!t.base,
    memory: t.memory || 0, pours: t.pours || 0, cap: t.cap || 100,
  };
}));
