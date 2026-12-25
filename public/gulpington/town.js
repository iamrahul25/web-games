/* Gulpington: lays out a village on the tabletop. Seven by seven blocks, roads between them, a railway round the edge. */
import { PI, sin, cos, hypot, floor, TAU, lerp, rng, TOWNS, KIND } from './models.js';

// SIDE blocks each way, so SIDE + 1 roads each way: the outer ones run EDGE from the middle, the railway lies outside them
const PITCH = 40, HALF = 15, INNER = 12.5, SIDE = 7, EDGE = SIDE * PITCH / 2, BOARD = EDGE + 18, RAIL = EDGE + 11, LINE = (i) => -EDGE + PITCH * i, MID = (i) => (i - (SIDE - 1) / 2) * PITCH;
const inBlock = (v) => { const m = ((v + EDGE) % PITCH + PITCH) % PITCH; return v > -EDGE && v < EDGE && m > 5 && m < 35; };
const groundY = (x, z) => inBlock(x) && inBlock(z) ? .13 : .02;

function layTown(world, seed) {
  const R = rng(seed), rnd = (a, b) => a + R() * (b - a), pick = (a) => a[floor(R() * a.length)], objs = [], blocks = [], little = world.little, chew = world === TOWNS.chew;
  let cur = null;
  const put = (id, x, z, ry = 0, o = {}) => { const T = KIND[id], e = { T, x, z, ry, y: o.y ?? groundY(x, z), c: T.tints ? o.c ?? floor(R() * T.tints.length) : -1, ...o.x }; objs.push(e); if (cur) cur.in.push(e); return e; };
  // block-local placing, turned with the block
  const L = (x, z) => [cur.x + x * cur.c - z * cur.s, cur.z + x * cur.s + z * cur.c];
  const at = (id, x, z, ry = 0, o) => { const [X, Z] = L(x, z); return put(id, X, Z, ry - cur.q * PI / 2, o); };
  const free = (x, z, f) => cur.in.every((e) => hypot(e.x - x, e.z - z) > (e.T.f + f) * .92);
  const strew = (id, n, o = {}) => { for (let i = 0; i < n; i++) for (let k = 0; k < 24; k++) { const a = o.a ?? INNER - .8, x = rnd(-a, a), z = o.z ? rnd(o.z[0], o.z[1]) : rnd(-a, a), [X, Z] = L(x, z); if (free(X, Z, KIND[id].f)) { at(id, x, z, o.ry ?? rnd(0, TAU)); break; } } };
  const fence = (id, x0, z0, x1, z1, n, ry = 0) => { for (let i = 0; i < n; i++) at(id, lerp(x0, x1, n > 1 ? i / (n - 1) : .5), lerp(z0, z1, n > 1 ? i / (n - 1) : .5), ry); };

  const RECIPE = {
    homes() { for (const x of [-1, 1]) { at('cottage', x * 7, -7.6, PI); at('cottage', x * 7, 7.6, 0); at(little, x * 2.4, 11, 0); at(little, x * 11.6, 2.2, 0); at('pot', x * 4.2, 11.6); at('pot', x * 9.8, 11.6); at('pot', x * 4.2, -11.6); at('pot', x * 9.8, -11.6); at('bush', x * 11.4, -2.2); at('bin', x * 1.2, -11.4); } at('shed', 0, 0, PI / 2); at('car', -6.4, 0, PI / 2); at('tree', 7, 0); at(little, 3.4, 1.8); at(little, 3.4, -1.6); strew('bush', 2); strew(little, 3); strew('pot', 5); },
    terrace() { for (const x of [-1, 1]) { at('house', x * 7.2, -7.4, PI); at('house', x * 7.2, 7.4, 0); at('postbox', x * 2, 11.4); at('bin', x * 2.3, -11.4); at('pot', x * 5.4, 11.9); at('pot', x * 9, 11.9); at('pot', x * 5.4, -11.9); at('pot', x * 9, -11.9); } at('car', -7, 0, PI / 2); at('taxi', 6.8, 0, -PI / 2); at('sapling', 0, 0); strew(little, 4); strew('pot', 4); strew('crate', 1); },
    shops() { at('shop', -7.4, -8, PI); at('shop', 7, -8, PI); at('shop', -7.4, 5.4, 0, { c: 1 }); at('cafe', 3, 5.6); at('cafe', 7.4, 8.6); at('cafe', 8.6, 3.6); at('phone', 2.6, 11); at('lorry', 7, -1, PI / 2); at('crate', -1, -2); at('crate', -3.4, -1.6); at('pot', 1.4, 2.4); at('pot', 11.4, 11.6); strew('pigeon', 8); strew('pot', 5); strew('bin', 2); },
    market() { for (const x of [-9, -3, 3, 9]) for (const z of [-8, -1.6]) at('stall', x, z, z < -5 ? PI : 0); at('ice', -7, 6.4, PI / 2); at('van', 5.6, 7.4, -PI / 2); at('cafe', 0, 5.2); at('cafe', 0, 9.6); at('picnic', 10, 3.4); strew('crate', 5); strew('pigeon', 9); strew('peg', 6); strew('pot', 3); },
    park() { at('bandstand', 0, 0); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; at('oak', cos(a) * 13.6, sin(a) * 13.6); at('bench', cos(i * PI / 2) * 6, sin(i * PI / 2) * 6, -i * PI / 2 - PI / 2 + PI); } at('picnic', -10, 1); at('picnic', 10, -1); at('tree', 0, -10.4); at('sapling', 0, 10.4); strew('bush', 5); strew('pigeon', 8); strew('pot', 7); strew('peg', 3); },
    flats() { at('flats', -6, -5.8, PI); at('flats', 6.2, 6, 0); at('car', 4, -10, PI / 2); at('car', 9.4, -10, PI / 2); at('van', 9, -5.6, PI / 2); at('tree', -9, 8); at('sapling', -4, 4.4); at('bench', -8.6, 4, 0); for (let i = 0; i < 3; i++) at('bin', 1.4 + i * 1.2, -2.4); strew('bush', 4); strew(little, 2); strew('pot', 5); strew('pigeon', 4); },
    office() { at('office', -3, -3, 0); at('sapling', 8, -9); at('sapling', 8, -2); at('sapling', 8, 5); at('sapling', -9, 8.4); at('sapling', -2, 8.4); at('taxi', 2.6, 11, PI / 2); at('bench', 11, -5.6, -PI / 2); at('bench', 11, 1.6, -PI / 2); at('phone', 5.6, 9); at('cafe', 10.4, 9.6); strew('pot', 8); strew('pigeon', 6); strew('peg', 4); strew('bin', 2); },
    works() { at('cranes', -5, -5, .4); at('digger', 6.4, -7, .6); at('digger', -7, 8, 2.4); at('lorry', 7.4, 4, 0); at('shed', 1.4, 9.6, 0); fence('barrier', -11, -12, 11, -12, 7); fence('barrier', -12, -8.6, -12, 11, 5, PI / 2); fence('cone', 12, -11, 12, 12, 11); strew('crate', 7); strew('cone', 12); strew('peg', 4); },
    cars() { for (const z of [-8, 0, 8]) for (let i = 0; i < 6; i++) if (R() < .86) { const id = pick(['car', 'car', 'car', 'taxi', 'van']); at(id, -10 + i * 4, z, R() < .5 ? 0 : PI); } for (const x of [-12, 12]) for (const z of [-11.6, -4, 4, 11.6]) at('lamp', x, z); fence('cone', -10, 3.9, 10, 3.9, 9); fence('cone', -10, -4, 10, -4, 9); at('phone', 11.8, 0); strew('bin', 2); },
    church() { at('church', -4, -1.4, 0); for (const z of [-10, -4, 2, 8]) at('sapling', 9.6, z); at('oak', -10.2, 8.4); at('bench', 3.6, 9.6, PI); at('bench', 4.8, -1, -PI / 2); strew('bush', 4); strew('pot', 10); strew('sheep', 4); strew('peg', 4); },
    farm() { at('barn', -6.4, -6, 0); at('tractor', 4, -8, .7); at('shed', 9.6, -9.4, 0); at('tree', -9.6, 8.4); for (let i = 0; i < 4; i++) at('crate', 1.4 + i * 2.2, -2); strew('sheep', 9, { z: [1, 11.6] }); strew(chew ? 'bale' : 'bush', chew ? 8 : 4); if (chew) strew('pumpkin', 14); else strew('pot', 8); },
    green() { for (let i = 0; i < 7; i++) strew('tree', 1); strew('oak', 2); strew('sapling', 3); at('picnic', 0, 0, .3); at('picnic', 5.4, 2, -.5); at('ice', -7, 5, .5); strew('bench', 3); strew('bush', 6); strew('sheep', 3); strew('pigeon', 6); strew(little, 5); strew('pot', 6); },
    cinema() { at('cinema', -4.6, -5.4, 0); at('bus', 4, 8.6, PI / 2); at('taxi', -8.6, 8.4, PI / 2); at('cafe', 5.6, -9.4); at('cafe', 9.8, -6); at('phone', 4.6, -4.6); at('sapling', 10.6, 0); strew('peg', 8); strew('pot', 8); strew('bin', 2); strew('pigeon', 6); strew('crate', 2); },
    square() { at(world.mark, 0, -1.6, 0); for (const x of [-1, 1]) { at('sapling', x * 11.4, 9); at('lamp', x * 11.6, 4.6); at('lamp', x * 11.6, -5); at('bench', x * 6, 10.8, PI); at('pot', x * 2, 10); at('pot', x * 3.4, 10); at('phone', x * 11.4, -11); } strew('pigeon', 9); strew('peg', 8); strew('pot', 7); },
  };
  const half = ['homes', 'homes', 'homes', 'homes', 'homes', 'terrace', 'terrace', 'terrace', 'shops', 'shops', 'shops', 'market', 'market', 'park', 'park', 'flats', 'flats', 'office', 'office', 'works', 'cars', 'church', 'farm', 'farm', 'green', 'cinema'], deck = [...half, ...half].sort(() => R() - .5).slice(0, SIDE * SIDE);
  if (!deck.includes('cinema')) deck[0] = 'cinema';
  let di = 0;
  for (let i = 0; i < SIDE; i++) for (let j = 0; j < SIDE; j++) {
    const kind = MID(i) === 0 && MID(j) === 0 ? 'square' : deck[di++], q = kind === 'square' ? 0 : floor(R() * 4);
    cur = { kind, q, x: MID(i), z: MID(j), c: [1, 0, -1, 0][q], s: [0, 1, 0, -1][q], in: [] }; blocks.push(cur); RECIPE[kind]();
    // street furniture along the kerb
    for (let side = 0; side < 4; side++) for (let k = 0; k < 6; k++) {
      const u = -11.4 + k * 4.56 + rnd(-.5, .5), v = 13.35, [x, z] = side === 0 ? [u, v] : side === 1 ? [v, u] : side === 2 ? [u, -v] : [-v, u], face = side === 0 ? 0 : side === 1 ? PI / 2 : side === 2 ? PI : -PI / 2;
      const id = k === 1 || k === 4 ? 'lamp' : pick(['hydrant', 'bin', 'pot', 'pot', 'postbox', 'bench', 'sign', 'cone', 'pigeon', 'hydrant', 'bin', 'sapling', 'bush', little]);
      put(id, cur.x + x, cur.z + z, id === 'sign' ? 0 : face); if (id === 'pigeon' || id === 'cone') put(id, cur.x + x + (side % 2 ? 0 : 1), cur.z + z + (side % 2 ? 1 : 0), rnd(0, TAU));
    }
  }
  cur = null;

  // the strip between the last road and the railway
  for (let s = 0; s < 4; s++) for (let u0 = -EDGE - 4; u0 < EDGE + 4; u0 += 9) { const u = u0 + rnd(-2, 2), v = EDGE + 7.2, [x, z] = [[u, v], [v, u], [u, -v], [-v, u]][s]; put(pick(['sapling', 'bush', 'pot', 'sheep', 'bush', 'tree', chew ? 'bale' : 'pot', little]), x, z, rnd(0, TAU)); }

  // roadworks close a few roads to traffic: nodes are crossings, 0 to SIDE each way
  const closed = new Set(), key = (a, b, c, d) => a < c || b < d ? `${a},${b},${c},${d}` : `${c},${d},${a},${b}`, works = [];
  for (const [a, b, dx, dz] of [[3, 3, 1, 0], [2, 2, 1, 0], [4, 2, 0, 1], [2, 4, 0, 1], [4, 5, 1, 0], [1, 1, 1, 0], [5, 3, 0, 1], [3, 5, 0, 1], [3, 1, 0, 1], [0, 3, 1, 0], [6, 1, 0, 1], [1, 5, 1, 0], [5, 6, 1, 0], [6, 4, 1, 0], [1, 6, 0, 1], [4, 0, 1, 0], [0, 5, 0, 1]]) {
    closed.add(key(a, b, a + dx, b + dz)); const X = LINE(a), Z = LINE(b), P = (u, v) => [X + dx * u + dz * v, Z + dz * u + dx * v], ry = dx ? 0 : PI / 2; works.push({ x: X + dx * 20, z: Z + dz * 20, dx, dz });
    for (const u of [6.4, 33.6]) for (const v of [-3.2, -.9, 1.4, 3.6]) put('barrier', ...P(u, v - .2), dx ? PI / 2 : 0);
    for (let i = 0; i < 12; i++) for (const v of [-4, 4]) put('cone', ...P(8.6 + i * 2.1, v), 0);
    for (let i = 0; i < 5; i++) put('cone', ...P(12 + i * 1.4, (i % 2) - .5), 0);
    put(R() < .5 ? 'digger' : 'lorry', ...P(26, 0), ry + PI / 2); put('crate', ...P(20, 1.6), .4); put('crate', ...P(20.4, -1.6), 1.1); for (let i = 0; i < 3; i++) put('peg', ...P(15 + i * 3.2, rnd(-2, 2)), rnd(0, TAU)); put('sign', ...P(10, 0), 0);
  }

  // traffic, one lane each way, on the left
  const open = []; for (let i = 0; i <= SIDE; i++) for (let j = 0; j <= SIDE; j++) { if (i < SIDE && !closed.has(key(i, j, i + 1, j))) open.push([i, j, 1, 0]); if (j < SIDE && !closed.has(key(i, j, i, j + 1))) open.push([i, j, 0, 1]); }
  const lanes = open.flatMap(([i, j, dx, dz]) => [[i, j, dx, dz], [i + dx, j + dz, -dx, -dz]]).sort(() => R() - .5);
  const FLEET = ['bus', 'car', 'car', 'taxi', 'van', 'car', 'lorry', 'ice', 'car', 'taxi', 'bus', 'van', 'car'];
  lanes.slice(0, 88).forEach((l, n) => { const e = put(FLEET[n % FLEET.length], 0, 0, 0); e.y = .02; e.go = { kind: 'drive', i: l[0], j: l[1], dx: l[2], dz: l[3], s: rnd(0, 24), turn: 0, v: 0, top: rnd(4.6, 7) }; });

  // people out for a walk round their block
  for (const b of blocks) for (let k = 0; k < 3; k++) { const e = put('peg', b.x, b.z, 0); e.go = { kind: 'walk', bx: b.x, bz: b.z, s: rnd(0, 115), d: R() < .5 ? 1 : -1, v: rnd(1, 1.7), flee: 0, ph: rnd(0, 6) }; e.y = .13; }
  // the train
  const train = []; for (let k = 0; k < 8; k++) { const e = put(k ? 'wagon' : 'loco', 0, 0, 0, { c: k ? k % 4 : undefined }); e.y = .2; e.go = { kind: 'rail', s: 120 - (k ? 6.1 + (k - 1) * 5.6 : 0), n: k }; train.push(e); }
  return { objs, blocks, closed, works, train, key };
}
/** Where the railway is after s metres: a square with round corners. */
const RC = 16, RS = (RAIL - RC) * 2, RA = RC * PI / 2, RAILWAY = 4 * (RS + RA);
function railAt(s) { s = ((s % RAILWAY) + RAILWAY) % RAILWAY; const side = floor(s / (RS + RA)), u = s - side * (RS + RA); let x, z, a; if (u < RS) { x = -RS / 2 + u; z = RAIL; a = PI / 2; } else { const t = (u - RS) / RC; x = RS / 2 + sin(t) * RC; z = RS / 2 + cos(t) * RC; a = PI / 2 + t; } const c = [1, 0, -1, 0][side], d = [0, -1, 0, 1][side]; return [x * c - z * d, x * d + z * c, a + side * PI / 2]; }

export { HALF, INNER, SIDE, EDGE, BOARD, LINE, groundY, layTown, RAILWAY, railAt };
