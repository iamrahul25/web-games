// Builds every model in the game: dominoes, the bell, fishbowls, pillars and pots. All shapes are made in code.
import * as THREE from './three.min.js';

export const INK = 0x2d2440;
const INK_CSS = '#2d2440';
export const H = 0.92, W = 0.7, T = 0.22, TALL = 2; // domino height, width, thickness; tall domino height

export const INFO = {
  d: { name: 'Domino', color: '#fff6e6', text: 'Falls the way it is pushed and knocks the next square.' },
  c: { name: 'Corner', color: '#2a86f0', text: 'Turns the chain a quarter turn. Rotate it to choose left or right.' },
  t: { name: 'Tall domino', color: '#ff7d2e', text: 'Lands two squares away. Clears gaps and fishbowls, but knocks anything standing in between.' },
  s: { name: 'Slant', color: '#a44be0', text: 'Falls diagonally, then the chain carries on in the same direction, one lane over.' },
  y: { name: 'Splitter', color: '#93c936', text: 'Splits in two and sends the chain left and right at once.' },
  k: { name: 'Roller', color: '#ffcf3a', text: 'Rolls until it bumps into something, then knocks it. Falls off if the floor runs out.' },
  h: { name: 'Hammer', color: '#76839f', text: 'Smashes a cracked pot. The rubble knocks whatever is behind it.' },
  b: { name: 'Bomb', color: '#3d384d', text: 'Knocks all four sides at once and blows up cracked pots. Breaks fishbowls too.' },
  K: { name: 'Key', color: '#f3b02a', text: 'Opens every padlock on the board the moment it falls.' },
  r: { name: 'Tin phone', color: '#22bfae', text: 'Two of them share a string. When one falls, the other falls the same way.' },
  z: { name: 'Sleeper', color: '#4b53cc', text: 'Dozes for two beats, then falls.' },
  m: { name: 'Parrot', color: '#2fae55', text: 'Copies whatever piece hits it.' },
  p: { name: 'Plank', color: '#c98d52', text: 'Falls across a one-square gap and stays there as a bridge.' },
  D: { name: 'Padlocked domino', color: '#f3b02a', text: 'Will not fall until a key has fallen. After that it is an ordinary domino.' },
  G: { name: 'Ticker', color: '#f0659a', text: 'Only falls if it is hit on a lit beat. The beat counter shows during a push.' },
  W: { name: 'Crate', color: '#b47a48', text: 'Too heavy for one hit. It needs two on the same beat, then tips the way its arrow points.' },
  B: { name: 'Bell', color: '#ffc935', text: 'Ring every bell to finish.' },
  o: { name: 'Fishbowl', color: '#7fd4ff', text: 'Do not touch. Break one and the push fails.' },
  '%': { name: 'Cracked pot', color: '#e0a06e', text: 'Blocks the chain until a hammer or bomb breaks it.' },
  '#': { name: 'Stone pillar', color: '#6d6790', text: 'Nothing gets through.' },
  S: { name: 'Starter', color: '#ff4d3d', text: 'Tap it to push. The chain starts here.' },
};

const cache = new Map();
const once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };

/** Blend normals across gentle bends so rounded edges shade smoothly, and keep the real corners crisp. */
function soften(g) {
  const p = g.attributes.position, n = g.attributes.normal, at = new Map(), key = i => `${Math.round(p.getX(i) * 4e3)},${Math.round(p.getY(i) * 4e3)},${Math.round(p.getZ(i) * 4e3)}`, out = new Float32Array(n.count * 3);
  for (let i = 0; i < n.count; i++) { const k = key(i); at.has(k) ? at.get(k).push(i) : at.set(k, [i]); }
  for (const list of at.values()) for (const i of list) {
    const a = [n.getX(i), n.getY(i), n.getZ(i)], v = [0, 0, 0];
    for (const j of list) { const b = [n.getX(j), n.getY(j), n.getZ(j)]; if (a[0] * b[0] + a[1] * b[1] + a[2] * b[2] > .7) for (let q = 0; q < 3; q++) v[q] += b[q]; }
    const l = Math.hypot(...v) || 1; for (let q = 0; q < 3; q++) out[i * 3 + q] = v[q] / l;
  }
  g.setAttribute('normal', new THREE.BufferAttribute(out, 3)); return g;
}
/** A block with soft edges. `tl` and `tr` round the two top corners on their own, which gives each piece its outline shape. */
export function roundBox(w, h, d, r = 0.06, tr = r, tl = tr) {
  return once(`rb${w},${h},${d},${r},${tr},${tl}`, () => {
    const b = Math.min(.045, r * .7, d * .3), W2 = w / 2 - b, H2 = h / 2 - b, s = new THREE.Shape(), c = q => Math.min(q, W2 - .001);
    const [br, R, L] = [c(r), c(tr), c(tl)];
    s.absarc(W2 - R, H2 - R, R, 0, Math.PI / 2); s.absarc(-W2 + L, H2 - L, L, Math.PI / 2, Math.PI);
    s.absarc(-W2 + br, -H2 + br, br, Math.PI, Math.PI * 1.5); s.absarc(W2 - br, -H2 + br, br, Math.PI * 1.5, Math.PI * 2);
    const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 8 });
    g.translate(0, 0, -(d - 2 * b) / 2);
    return soften(g);
  });
}

/** Painted toy finish. */
export const paint = (c, rough = .42, metal = 0) => once(`m${c},${rough},${metal}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal }));
function solid(geo, mat) { const g = new THREE.Group(), m = new THREE.Mesh(geo, typeof mat === 'object' ? mat : paint(mat)); m.castShadow = m.receiveShadow = true; g.add(m); return g; }
function box(w, h, d, color, r, tr, tl) { return solid(roundBox(w, h, d, r, tr, tl), color); }
function ball(r, color, sy = 1) { const g = solid(once('s' + r, () => new THREE.SphereGeometry(r, 28, 18)), color); g.scale.y = sy; return g; }
function can(r1, r2, h, color, seg = 32) { return solid(once(`c${r1},${r2},${h}`, () => new THREE.CylinderGeometry(r1, r2, h, seg)), color); }

/** Soft studio light for reflections, made in code. */
export function studio(renderer) {
  const s = new THREE.Scene(), add = (c, i, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new THREE.Color(0xb9b4c4);
  add(0xffffff, 5, 8, 5, -4, 7, 3); add(0xfff1dd, 2.4, 5, 7, 8, 3, 2); add(0xdfe8ff, 1.6, 9, 4, 0, 3, -9); add(0x8a8298, 1, 20, 20, 0, -6, 0);
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, .05).texture; g.dispose(); return t;
}

// ---------- faces ----------
const PIPS = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, 1], [-1, 1], [1, -1]], [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]]];

function face(key, tall, draw) {
  return once('f' + key, () => {
    const c = document.createElement('canvas'); c.width = 210; c.height = tall === true ? 576 : tall || 276;
    const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round';
    draw(g, 210, c.height);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .22, roughness: .5, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  });
}
const line = (g, w, col, ...pts) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); };
const dot = (g, x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const head = (g, x, y, a, s, col) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 8; g.beginPath(); g.moveTo(s, 0); g.lineTo(-s * .5, -s * .8); g.lineTo(-s * .5, s * .8); g.closePath(); g.fill(); g.stroke(); g.restore(); };

const LIGHT = '#fffaf0';
const arc = (g, w, col, ...a) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(...a); g.stroke(); };
const DRAW = {
  S(g, w, h) { dot(g, w / 2, h / 2, 74, 'rgb(120 10 20 / .28)'); dot(g, w / 2, h / 2, 62, LIGHT); },
  c(g, w, h) { arc(g, 26, LIGHT, 150, 206, 92, Math.PI, Math.PI * 1.5); head(g, 160, 114, 0, 36, LIGHT); dot(g, 58, 226, 19, LIGHT); },
  t(g, w, h) { arc(g, 24, LIGHT, w / 2, 236, 62, Math.PI, 0); head(g, w / 2 + 62, 246, Math.PI / 2, 32, LIGHT); dot(g, w / 2, 262, 20, 'rgb(90 30 0 / .45)'); line(g, 18, LIGHT, [46, 330], [w - 46, 330]); },
  s(g, w, h) { g.strokeStyle = LIGHT; g.lineWidth = 24; g.beginPath(); g.moveTo(62, h - 46); g.bezierCurveTo(62, h - 130, w - 62, h - 120, w - 62, 92); g.stroke(); head(g, w - 62, 80, -Math.PI / 2, 34, LIGHT); for (const y of [70, 110]) dot(g, 62, y, 9, LIGHT); for (const y of [h - 50, h - 90]) dot(g, w - 62, y, 9, LIGHT); },
  y(g, w, h) { line(g, 24, INK_CSS, [w / 2, h - 50], [w / 2, h / 2 + 14]); line(g, 24, INK_CSS, [58, 92], [w / 2, h / 2 + 14], [w - 58, 92]); dot(g, 58, 88, 25, INK_CSS); dot(g, w - 58, 88, 25, INK_CSS); },
  k(g, w, h) { arc(g, 20, INK_CSS, w / 2, h / 2 - 10, 54, 0, 7); dot(g, w / 2, h / 2 - 10, 17, INK_CSS); for (let i = 0; i < 3; i++) { const a = i * 2.094 - .5; line(g, 14, INK_CSS, [w / 2, h / 2 - 10], [w / 2 + Math.cos(a) * 50, h / 2 - 10 + Math.sin(a) * 50]); } },
  h(g, w, h) { g.fillStyle = LIGHT; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 30 : 64; g.lineTo(w / 2 + Math.cos(a) * r, h / 2 + 40 + Math.sin(a) * r); } g.closePath(); g.fill(); },
  b(g, w, h) { g.fillStyle = '#ff7d2e'; g.beginPath(); g.moveTo(w / 2, 72); g.bezierCurveTo(w / 2 + 14, 122, w - 44, 138, w - 48, 194); g.bezierCurveTo(w - 52, 250, 52, 250, 48, 194); g.bezierCurveTo(46, 164, 76, 150, 74, 122); g.bezierCurveTo(96, 128, w / 2, 110, w / 2, 72); g.fill(); g.fillStyle = '#ffd24a'; g.beginPath(); g.ellipse(w / 2, 204, 28, 34, 0, 0, 7); g.fill(); },
  K(g, w, h) { g.strokeStyle = LIGHT; g.lineWidth = 22; g.beginPath(); g.arc(w / 2, 92, 34, 0, 7); g.stroke(); line(g, 22, LIGHT, [w / 2, 126], [w / 2, h - 52]); line(g, 20, LIGHT, [w / 2, h - 62], [w / 2 + 38, h - 62]); line(g, 20, LIGHT, [w / 2, h - 104], [w / 2 + 30, h - 104]); },
  D(g, w, h) { g.strokeStyle = LIGHT; g.lineWidth = 20; g.beginPath(); g.arc(w / 2, 112, 36, Math.PI, 0); g.stroke(); g.fillStyle = LIGHT; g.beginPath(); g.roundRect(42, 112, w - 84, 100, 18); g.fill(); dot(g, w / 2, 150, 15, INK_CSS); line(g, 14, INK_CSS, [w / 2, 154], [w / 2, 184]); },
  r(g, w, h) { for (let i = 0; i < 3; i++) { g.strokeStyle = LIGHT; g.lineWidth = 18; g.beginPath(); g.arc(w / 2, h - 76, 26 + i * 36, -2.3, -.84); g.stroke(); } dot(g, w / 2, h - 76, 13, LIGHT); },
  z(g, w, h) { g.fillStyle = '#ffe48a'; g.beginPath(); g.arc(w / 2 - 6, h / 2 + 8, 62, .5, 5.2); g.quadraticCurveTo(w / 2 - 34, h / 2 + 20, w / 2 - 6 + 62 * Math.cos(.5), h / 2 + 8 + 62 * Math.sin(.5)); g.fill(); dot(g, w - 58, 84, 10, LIGHT); dot(g, w - 40, 142, 7, LIGHT); dot(g, 48, 58, 7, LIGHT); },
  m(g, w, h) { for (const x of [66, w - 66]) { dot(g, x, 96, 27, LIGHT); dot(g, x, 98, 13, INK_CSS); } g.fillStyle = '#ffcf3a'; g.beginPath(); g.moveTo(w / 2 - 34, 128); g.quadraticCurveTo(w / 2, 104, w / 2 + 34, 128); g.quadraticCurveTo(w / 2 + 24, 190, w / 2, 204); g.quadraticCurveTo(w / 2 - 24, 190, w / 2 - 34, 128); g.closePath(); g.fill(); },
  p(g, w, h) { for (const x of [54, 105, 156]) line(g, 9, '#7d4b22', [x, 34], [x + (x === 105 ? 8 : -4), h / 2], [x, h - 34]); for (const [x, y] of [[36, 34], [w - 36, 34], [36, h - 34], [w - 36, h - 34]]) dot(g, x, y, 8, '#7d4b22'); },
};
const PIP_CSS = ['', '#2a86f0', '#2fae55', '#ff4d3d', '#7d5bc6', '#e08a1e', INK_CSS]; // every number has its own color
function pipFace(a, b) {
  return face(`pip${a}${b}`, false, (g, w, h) => {
    line(g, 5, '#d9c7a8', [30, h / 2], [w - 30, h / 2]); dot(g, w / 2, h / 2, 9, '#e0a93a');
    for (const [n, cy] of [[a, h * .26], [b, h * .74]]) for (const [x, y] of PIPS[n]) dot(g, w / 2 + x * 46, cy + y * 35, 16, PIP_CSS[n]);
  });
}

function addFaces(group, mat, h, thick = T, w = W) {
  const geo = once(`pl${w},${h}`, () => new THREE.PlaneGeometry(w * .94, h * .94));
  for (const s of [1, -1]) { const p = new THREE.Mesh(geo, mat); p.position.set(0, h / 2, s * (thick / 2 + .004)); if (s < 0) p.rotation.y = Math.PI; p.renderOrder = 1; group.add(p); }
}

/** Corner radii of each piece: bottom, top right, top left. */
const SHAPE = { S: [.07, .34], c: [.07, .4, .07], t: [.07, .2], s: [.07, .07, .4], z: [.07, .34], b: [.12, .34], m: [.1, .34], G: [.1, .34], K: [.07, .18], D: [.07, .18], r: [.07, .14], h: [.07, .07], p: [.03, .03] };

/** A standing domino. Its broad faces look along +z and -z, its foot sits at y = 0. */
export function makeDomino(kind, seed = 0, rot = 0) {
  const g = new THREE.Group(), tall = kind === 't' || kind === 'p', h = kind === 't' ? TALL : kind === 'p' ? 1.5 : kind === 's' ? 1.25 : H, color = new THREE.Color(INFO[kind].color).getHex();
  const thick = kind === 'p' ? .13 : T; g.userData.h = h; g.userData.t = thick;
  // every slab is a sandwich: a band of a lighter (or, on ivory, coral) color runs round its edge
  const [r, tr, tl] = SHAPE[kind] ?? [.07, .07, .07], band = kind === 'd' ? 0xf08a6c : new THREE.Color(color).lerp(new THREE.Color(kind === 'p' ? 0x7d4b22 : 0xffffff), .5).getHex();
  const slab = (hh = h, tt = thick) => { const b = box(W, hh, tt, color, r, tr, tl), m = box(W + .012, hh + .006, tt * .3, band, r, tr, tl); b.add(m); b.position.y = hh / 2; return b; };
  if (kind === 'y') {
    const halves = [1, -1].map(s => { const half = new THREE.Group(); half.add(slab(h, T * .62)); addFaces(half, face('y', false, DRAW.y), h, T * .62); half.position.z = s * T * .36; g.add(half); return half; });
    g.userData.halves = halves; g.userData.t = T * 1.35;
    return g;
  }
  if (kind === 'W') {
    const c = box(.8, .78, .8, color, .05); c.position.y = .4; g.add(c);
    for (const y of [.12, .68]) { const b = box(.86, .13, .86, 0x8a5830, .04); b.position.y = y; g.add(b); }
    const f = face('W', false, (q, w, hh) => { dot(q, w * .27, hh * .5, 30, LIGHT); dot(q, w * .73, hh * .5, 30, LIGHT); });
    for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(once('wf', () => new THREE.PlaneGeometry(.6, .78)), f); p.position.set(Math.sin(i * Math.PI / 2) * .405, .4, Math.cos(i * Math.PI / 2) * .405); p.rotation.y = i * Math.PI / 2; g.add(p); }
    const top = new THREE.Mesh(once('wt', () => new THREE.PlaneGeometry(.6, .6)), face('Wtop', false, (q, w, hh) => { line(q, 30, LIGHT, [w / 2, hh - 60], [w / 2, 110]); head(q, w / 2, 90, -Math.PI / 2, 54, LIGHT); }));
    top.rotation.set(-Math.PI / 2, 0, Math.PI); top.position.y = .8; g.add(top);
    g.userData.h = .8; g.userData.t = .82;
    return g;
  }
  if (kind === 'k') { // a little cart
    const b = slab(h - .16); b.position.y = h / 2 + .08; g.add(b);
    const deck = box(W * .92, .09, .62, 0xe39a1c, .04); deck.position.y = .16; g.add(deck);
    for (const x of [-.27, .27]) for (const z of [-.19, .19]) { const w = can(.1, .1, .08, INK, 20); w.rotation.z = Math.PI / 2; w.position.set(x, .1, z); g.add(w); const hub = can(.045, .045, .09, 0xfff6e6, 14); hub.rotation.z = Math.PI / 2; hub.position.copy(w.position); g.add(hub); }
    const f = new THREE.Group(); f.position.y = .12; addFaces(f, face('k', false, DRAW.k), h - .1); g.add(f);
    return g;
  }
  g.add(slab());
  if (kind === 'd') { const a = 1 + seed % 6, b = 1 + (seed * 7 + 3) % 6; addFaces(g, pipFace(a, b), h); }
  else if (kind === 'G') addFaces(g, tickerFace(rot), h);
  else if (DRAW[kind]) addFaces(g, face(kind, kind === 's' ? 374 : tall, DRAW[kind]), h, thick);
  if (kind === 'S') { const b = can(.2, .22, .05, 0xfffaf0, 36); b.rotation.x = -Math.PI / 2; b.position.set(0, h / 2, -T / 2 - .02); g.add(b); }
  if (kind === 'r') { const c = can(.13, .13, .2, paint(0xe6e9f0, .3, .5), 24); c.position.y = h + .1; g.add(c); const l = can(.135, .135, .05, 0xff7d2e, 18); l.position.y = h + .1; g.add(l); }
  if (kind === 'b') { const f = can(.03, .03, .18, 0xe8b06a, 8); f.position.set(0, h + .07, 0); g.add(f); const s = ball(.05, 0xffc935); s.position.y = h + .19; g.add(s); g.userData.spark = s; }
  if (kind === 'm') { for (const [x, a, c] of [[-.12, .35, 0xff4d3d], [0, 0, 0xffcf3a], [.12, -.35, 0x2a86f0]]) { const f = box(.09, .24, .07, c, .035); f.position.set(x, h + .08, 0); f.rotation.z = a; g.add(f); } }
  if (kind === 'h') { const m = box(W + .1, .28, T + .16, paint(0xcfd6e4, .28, .55), .08); m.position.y = h - .12; g.add(m); g.userData.proud = .08; }
  if (kind === 'D') { const lock = new THREE.Group(), band = box(W + .08, .1, T + .08, paint(0xb9c2d3, .28, .6), .03); band.position.y = .16; const band2 = band.clone(); band2.position.y = .7; lock.add(band, band2); g.add(lock); g.userData.lock = lock; }
  return g;
}

export function tickerFace(rot) {
  const per = Math.floor(rot / 10), beat = rot % 10;
  return face('G' + rot, false, (g, w, h) => {
    dot(g, w / 2, 104, 66, LIGHT);
    line(g, 12, INK_CSS, [w / 2, 104], [w / 2, 64]); line(g, 12, INK_CSS, [w / 2, 104], [w / 2 + 26, 118]);
    // one lamp per beat of the cycle; the lit one is when it can fall
    for (let i = 1; i <= per; i++) { const x = w / 2 + (i - (per + 1) / 2) * 50, on = i % per === beat; dot(g, x, h - 58, 20, on ? LIGHT : 'rgb(90 10 50 / .38)'); if (on) dot(g, x, h - 58, 12, '#ff4d3d'); }
  });
}

export function makeBell() {
  const g = new THREE.Group(), gold = paint(0xffbe2e, .24, .35);
  const base = can(.37, .4, .1, 0x7c4636, 40); base.position.y = .05;
  const lip = can(.35, .36, .05, gold, 40); lip.position.y = .135;
  const dome = new THREE.Group(); dome.add(solid(once('dome', () => new THREE.SphereGeometry(.33, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2)), gold)); dome.position.y = .15; dome.scale.y = 1.05;
  const knob = can(.05, .05, .14, 0x7c4636, 16); knob.position.y = .54;
  const cap = ball(.085, 0xfff6e6); cap.position.y = .63;
  g.add(base, lip, dome, knob, cap); g.userData = { h: .7, knob, cap, dome };
  return g;
}

export function makeBowl() { // squat, so a tall domino really does pass over it
  const g = new THREE.Group(), bowl = new THREE.Group(); bowl.scale.y = .58; bowl.position.y = .195; g.add(bowl);
  const glass = new THREE.Mesh(once('gl', () => new THREE.SphereGeometry(.33, 36, 20, 0, 7, .66, 2.1)), once('glM', () => new THREE.MeshStandardMaterial({ color: 0xe8f8ff, transparent: true, opacity: .34, roughness: .08, side: THREE.DoubleSide, depthWrite: false })));
  glass.castShadow = true; glass.renderOrder = 3;
  const water = new THREE.Mesh(once('wa', () => new THREE.SphereGeometry(.31, 36, 16, 0, 7, 1.25, 1.6)), paint(0x45b9ee, .3));
  const top = new THREE.Mesh(once('wt2', () => new THREE.CircleGeometry(.294, 36)), paint(0xa8e6ff, .2)); top.rotation.x = -Math.PI / 2; top.position.y = .098;
  bowl.add(water, top, glass);
  const rim = new THREE.Mesh(once('rim', () => new THREE.TorusGeometry(.205, .024, 12, 36)), paint(0xffffff, .2)); rim.rotation.x = Math.PI / 2; rim.position.y = .345;
  const fish = makeFish(); fish.position.y = .285; fish.scale.setScalar(.85);
  g.add(rim, fish); g.userData = { h: .4, fish };
  return g;
}
export function makeFish() {
  const f = new THREE.Group(), b = ball(.085, 0xff7a1f, .8); b.scale.x = 1.35;
  const tail = solid(once('tail', () => new THREE.ConeGeometry(.08, .13, 12)), 0xffa21f); tail.scale.z = .45; tail.rotation.z = -Math.PI / 2; tail.position.x = -.15;
  const eye = new THREE.Mesh(once('eye', () => new THREE.SphereGeometry(.018, 8, 6)), paint(INK)); eye.position.set(.06, .035, .06);
  const eye2 = eye.clone(); eye2.position.z = -.06;
  f.add(b, tail, eye, eye2);
  return f;
}

const lathe = (key, pts) => once('la' + key, () => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))).getPoints(40), 40));
/** Round, so slants have room to swing past: a stack of stones, or a cracked clay pot. */
export function makeWall(cracked, color) {
  const g = new THREE.Group(); g.userData = { h: .62 };
  if (!cracked) {
    const c = new THREE.Color(color), stone = (r, h) => once(`st${r},${h}`, () => { const b = .045, p = [[0, 0], [r - b, 0]]; for (let i = 1; i <= 5; i++) { const a = -Math.PI / 2 + i * Math.PI / 10; p.push([r - b + Math.cos(a) * b, b + Math.sin(a) * b]); } for (let i = 0; i <= 5; i++) { const a = i * Math.PI / 10; p.push([r - b + Math.cos(a) * b, h - b + Math.sin(a) * b]); } p.push([0, h]); return new THREE.LatheGeometry(p.map(q => new THREE.Vector2(Math.max(0, q[0]), q[1])), 36); });
    for (const [r, h, y, k] of [[.35, .22, 0, .84], [.31, .19, .22, 1.05], [.35, .21, .41, .93]]) { const m = solid(stone(r, h), paint(c.clone().multiplyScalar(k).getHex(), .75)); m.position.y = y; g.add(m); }
    return g;
  }
  const skin = once('potM', () => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const q = c.getContext('2d'); q.lineCap = q.lineJoin = 'round'; q.fillStyle = '#e0a06e'; q.fillRect(0, 0, 1024, 256); q.fillStyle = '#fff0dc'; q.fillRect(0, 88, 1024, 20); q.fillRect(0, 150, 1024, 8);
    for (let i = 0; i < 4; i++) { const x = i * 256; line(q, 9, '#7a4526', [x + 40, 20], [x + 78, 74], [x + 60, 122], [x + 104, 166], [x + 90, 236]); line(q, 6, '#7a4526', [x + 78, 74], [x + 130, 58], [x + 168, 88]); line(q, 6, '#7a4526', [x + 104, 166], [x + 164, 150], [x + 200, 178]); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: t, roughness: .7, side: THREE.DoubleSide });
  });
  g.add(solid(lathe('pot', [[.2, 0], [.29, .1], [.35, .28], [.31, .46], [.23, .54], [.26, .62]]), skin));
  const dark = new THREE.Mesh(once('potIn', () => new THREE.CircleGeometry(.23, 30)), paint(0x6b3c22, .9)); dark.rotation.x = -Math.PI / 2; dark.position.y = .56; g.add(dark);
  return g;
}

export function makeChunk(color, s) { return box(s, s * .8, s * .9, color, s * .2); }

export function makeObject(kind, seed, rot, theme) {
  if (kind === 'B') return makeBell();
  if (kind === 'o') return makeBowl();
  if (kind === '#' || kind === '%') return makeWall(kind === '%', theme.wall);
  return makeDomino(kind, seed, rot);
}
