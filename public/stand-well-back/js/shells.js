// What a packed shell is called and what it is worth. A shell holds up to five stars, read like a poker hand.

export const STARS = {
  red: { name: 'Red', chem: 'Strontium', hex: '#ff4a3d', from: 'left targets' },
  gold: { name: 'Gold', chem: 'Iron', hex: '#ffb52e', from: 'the wheel, up the left side' },
  green: { name: 'Green', chem: 'Barium', hex: '#3fdc7c', from: 'up the right side' },
  blue: { name: 'Blue', chem: 'Copper', hex: '#4b9dff', from: 'right targets' },
  white: { name: 'White', chem: 'Magnesium', hex: '#fff4dc', from: 'top lanes' },
};
export const COLOURS = Object.keys(STARS);
export const SLOTS = 5;

// `hand` is the count of each colour, biggest first. Five of one colour makes a set piece, one per colour.
export const TYPES = [
  { id: 'maroon', name: 'Maroon', how: 'An empty shell. Just a bang', hand: '', pay: 1 },
  { id: 'squib', name: 'Squib', how: 'One star', hand: '1', pay: 2 },
  { id: 'posy', name: 'Posy', how: 'Two different colors', hand: '11', pay: 4 },
  { id: 'comet', name: 'Twin Comet', how: 'Two of one color', hand: '2', pay: 5 },
  { id: 'bouquet', name: 'Bouquet', how: 'Three different colors', hand: '111', pay: 7 },
  { id: 'peony', name: 'Peony', how: 'A pair and one other', hand: '21', pay: 9 },
  { id: 'chrys', name: 'Chrysanthemum', how: 'Three of one color', hand: '3', pay: 14 },
  { id: 'jewel', name: 'Jewel Box', how: 'Four different colors', hand: '1111', pay: 14 },
  { id: 'dahlia', name: 'Dahlia', how: 'A pair and two others', hand: '211', pay: 15 },
  { id: 'twin', name: 'Double Peony', how: 'Two pairs', hand: '22', pay: 18 },
  { id: 'anemone', name: 'Anemone', how: 'Three of a color and one other', hand: '31', pay: 20 },
  { id: 'carnival', name: 'Carnival', how: 'Five stars with one pair', hand: '2111', pay: 24 },
  { id: 'harlequin', name: 'Harlequin', how: 'Two pairs and one other', hand: '221', pay: 28 },
  { id: 'palm', name: 'Palm Tree', how: 'Four of one color', hand: '4', pay: 32 },
  { id: 'sunflower', name: 'Sunflower', how: 'Three of a color and two others', hand: '311', pay: 32 },
  { id: 'royal', name: 'Royal Peony', how: 'Three of one color, two of another', hand: '32', pay: 42 },
  { id: 'tiger', name: 'Tiger Eye', how: 'Four of a color and one other', hand: '41', pay: 52 },
  { id: 'rainbow', name: 'Rainbow', how: 'All five colors', hand: '11111', pay: 60 },
  { id: 'heart', name: 'Sweetheart', how: 'Five red', hand: '5', colour: 'red', pay: 100 },
  { id: 'crown', name: 'Brocade Crown', how: 'Five gold', hand: '5', colour: 'gold', pay: 100 },
  { id: 'clover', name: 'Lucky Clover', how: 'Five green', hand: '5', colour: 'green', pay: 100 },
  { id: 'moon', name: 'Blue Moon', how: 'Five blue', hand: '5', colour: 'blue', pay: 100 },
  { id: 'snow', name: 'Snowflake', how: 'Five white', hand: '5', colour: 'white', pay: 100 },
  { id: 'works', name: 'The Works', how: 'Five stars and all four effects', hand: '*', pay: 120 },
];
export const TYPE = Object.fromEntries(TYPES.map((t) => [t.id, t]));

export const EFFECTS = {
  willow: { name: 'Weeping', noun: 'Willow tails', how: 'Left ramp', mult: 1.5 },
  ring: { name: 'Ringed', noun: 'Ring', how: 'Right ramp', mult: 1.5 },
  crackle: { name: 'Crackling', noun: 'Crackle', how: 'Skill shot, or all three top lanes', mult: 1.5 },
  split: { name: 'Splitting', noun: 'Split stars', how: 'Both ramps in a row', mult: 2 },
};
export const FX = Object.keys(EFFECTS);

export const calibre = (powder) => Math.min(12, 3 + Math.max(0, powder) / 6);

export function tally(stars) {
  const n = {};
  for (const s of stars) n[s] = (n[s] || 0) + 1;
  return Object.entries(n).sort((a, b) => b[1] - a[1] || COLOURS.indexOf(a[0]) - COLOURS.indexOf(b[0]));
}

export function classify(stars, fx = []) {
  if (stars.length >= SLOTS && FX.every((f) => fx.includes(f))) return TYPE.works;
  const t = tally(stars), hand = t.map((x) => x[1]).join('');
  return TYPES.find((x) => x.hand === hand && (!x.colour || x.colour === t[0][0]));
}

export function fullName(type, fx) {
  const w = type.id === 'maroon' || type.id === 'works' ? [] : FX.filter((f) => fx.includes(f)).map((f) => EFFECTS[f].name);
  return [...w, type.name].join(' ');
}

// crowd is the crowd multiplier, fresh means nobody in tonight's crowd has seen this one, mods come from kits.
export function worth({ stars, fx, powder }, { crowd = 1, fresh = false, mods = {} } = {}) {
  const type = classify(stars, fx);
  let v = 1000 * type.pay * (calibre(powder) / 3) * crowd;
  if (type.id !== 'maroon') for (const f of fx) v *= EFFECTS[f].mult;
  if (fresh) v *= 2;
  if (mods.purist && stars.length > 1 && tally(stars).length === 1) v *= 3;
  if (mods.colour) v *= 1 + 0.5 * stars.filter((s) => s === mods.colour).length;
  if (mods.pay) v *= mods.pay;
  return Math.round(v / 10) * 10;
}

// Finished shows travel as short strings: one shell is <stars><effects><calibre>, for example "rrgbw.wk.7".
const L = { red: 'r', gold: 'y', green: 'g', blue: 'b', white: 'w' }, UL = Object.fromEntries(Object.entries(L).map(([k, v]) => [v, k]));
const F = { willow: 'w', ring: 'o', crackle: 'k', split: 'x' }, UF = Object.fromEntries(Object.entries(F).map(([k, v]) => [v, k]));
export const encode = (shells) => shells.map((s) => `${s.stars.map((x) => L[x]).join('')}.${s.fx.map((x) => F[x]).join('')}.${Math.round(s.cal)}`).join('-');
export const decode = (text) => String(text || '').split('-').slice(0, 80).map((p) => {
  const [a = '', b = '', c] = p.split('.');
  return { stars: [...a].map((x) => UL[x]).filter(Boolean).slice(0, SLOTS), fx: [...new Set([...b].map((x) => UF[x]).filter(Boolean))], cal: Math.max(3, Math.min(12, Number(c) || 3)) };
}).filter((s) => s.stars.length);
