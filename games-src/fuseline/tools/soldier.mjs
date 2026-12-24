/**
 * Makes Fuseline's soldier: public/fuseline/assets/soldier.glb and soldier_low.glb.
 *
 * The body, its joints' weights and the movements are by Quaternius, both CC0 (free for any use):
 *   "Universal Base Characters", Superhero_Male_FullBody.gltf   https://quaternius.com/packs/universalbasecharacters.html
 *   "Universal Animation Library", UAL1_Standard.glb            https://quaternius.com/packs/universalanimationlibrary.html
 * The suit, the helmet, the boots, the belt and all colours are made here.
 *
 *   npm i --no-save @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp three
 *   node games-src/fuseline/tools/soldier.mjs <Superhero_Male_FullBody.gltf> <UAL1_Standard.glb> [output folder]
 *
 * Space: centimetres, x to the soldier's right, y forwards, z up, arms straight out (as in render/gear.ts).
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Document, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTTextureWebP } from '@gltf-transform/extensions';
import { prune, quantize, resample } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import * as THREE from 'three';

const [bodyFile, animFile, out = 'public/fuseline/assets'] = process.argv.slice(2), io = new NodeIO().registerExtensions(ALL_EXTENSIONS), TEX = 1024;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const bump = (v, a, b, e) => smooth(a - e, a + e, v) * (1 - smooth(b - e, b + e, v)); // 1 between a and b, soft edges
const path = (l) => (v) => { for (let i = 1; i < l.length; i++) if (v <= l[i][0] || i === l.length - 1) return mix(l[i - 1][1], l[i][1], (v - l[i - 1][0]) / (l[i][0] - l[i - 1][0])); };
const h3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = (t) => t * t * (3 - 2 * t), a = f(x - X), b = f(y - Y), c = f(z - Z), l = (i, j, k) => h3(X + i, Y + j, Z + k); return mix(mix(mix(l(0, 0, 0), l(1, 0, 0), a), mix(l(0, 1, 0), l(1, 1, 0), a), b), mix(mix(l(0, 0, 1), l(1, 0, 1), a), mix(l(0, 1, 1), l(1, 1, 1), a), b), c); };

// ---- The joints --------------------------------------------------------------------------------------------------
const SIDE = { clavicle: 'Shoulder', upperarm: 'Arm', lowerarm: 'ForeArm', hand: 'Hand', thumb_01: 'HandThumb1', thumb_02: 'HandThumb2', thumb_03: 'HandThumb3', index_01: 'HandIndex1', index_02: 'HandIndex2', index_03: 'HandIndex3', middle_01: 'HandMiddle1', middle_02: 'HandMiddle2', middle_03: 'HandMiddle3', ring_01: 'HandRing1', ring_02: 'HandRing2', pinky_01: 'HandPinky1', pinky_02: 'HandPinky2', thigh: 'UpLeg', calf: 'Leg', foot: 'Foot', ball: 'ToeBase' };
const NAME = { pelvis: 'Hips', spine_01: 'Spine', spine_02: 'Spine1', spine_03: 'Spine2', neck_01: 'Neck', Head: 'Head' };
for (const [s, L] of [['l', 'Left'], ['r', 'Right']]) for (const k in SIDE) NAME[`${k}_${s}`] = L + SIDE[k];
/** Small stretches so elbows, wrists, knees and hips sit where the game's armour and weapon grips expect them. */
const wx = path([[0, 0], [21.2, 21], [46.3, 44], [70.6, 68.2], [100, 97.6]]), wz = path([[0, 0], [8.6, 9.2], [54.2, 57.5], [97.1, 100.5], [145.5, 148.1], [200, 202.6]]);
const place = ([X, Y, Z]) => { const x = -X * 100, z = Y * 100, a = Math.abs(x), arm = z > 120; return [Math.sign(x) * (arm ? wx(a) : a - 0.8 * smooth(98, 84, z) * smooth(2, 7, a)), Z * 100, wz(z)]; };

const src = await io.read(bodyFile), skin = src.getRoot().listSkins()[0], from = skin.listJoints(), joints = [], at = new Map(); // name -> index
for (const n of from) if (NAME[n.getName()]) { at.set(NAME[n.getName()], joints.length); let p = n.getParentNode(); joints.push({ name: NAME[n.getName()], src: n.getName(), parent: NAME[p?.getName()] ?? null, p: place(n.getWorldTranslation()) }); }
joints[at.get('Head')].p = [0, -4.6, 159.4];
const to = from.map((n) => { for (let q = n; q; q = q.getParentNode()) if (q.getName && NAME[q.getName()]) return at.get(NAME[q.getName()]); return 0; });

// ---- Meshes: positions, corners in the picture, weights and what each part is --------------------------------------
class Part { constructor() { this.p = []; this.uv = []; this.w = []; this.ix = []; this.tag = []; }
  add(p, uv, w, tag) { this.p.push(p); this.uv.push(uv); this.w.push(w); this.tag.push(tag); return this.p.length - 1; }
  join(o) { const n = this.p.length; this.p.push(...o.p); this.uv.push(...o.uv); this.w.push(...o.w); this.tag.push(...o.tag); for (const i of o.ix) this.ix.push(i + n); return this; } }
const weld = (P) => { const m = new Map(), id = P.map((p) => { const k = p.map((v) => Math.round(v * 200)).join(); if (!m.has(k)) m.set(k, m.size); return m.get(k); }); return { id, n: m.size }; };
/** Normals shared across the picture's seams. */
const normals = (p, ix) => { const { id, n } = weld(p), N = Array.from({ length: n }, () => [0, 0, 0]); for (let i = 0; i < ix.length; i += 3) { const [a, b, c] = [p[ix[i]], p[ix[i + 1]], p[ix[i + 2]]], u = b.map((v, k) => v - a[k]), v = c.map((q, k) => q - a[k]), f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) N[id[ix[i + k]]][j] += f[j]; } for (const q of N) { const l = Math.hypot(...q) || 1; for (let j = 0; j < 3; j++) q[j] /= l; } return id.map((i) => N[i]); };

const body = new Part();
{
  const prim = src.getRoot().listNodes().find((n) => n.getName() === 'SuperHero_Male').getMesh().listPrimitives()[0], P = prim.getAttribute('POSITION'), U = prim.getAttribute('TEXCOORD_0'), J = prim.getAttribute('JOINTS_0'), W = prim.getAttribute('WEIGHTS_0'), I = prim.getIndices().getArray(), all = [];
  for (let i = 0; i < P.getCount(); i++) { const j = J.getElement(i, []), w = W.getElement(i, []), m = {}; j.forEach((q, k) => { if (w[k] > 0) m[to[q]] = (m[to[q]] ?? 0) + w[k]; }); all.push({ p: place(P.getElement(i, [])), uv: U.getElement(i, []), w: m }); }
  // The head and the bare feet go: a helmet and boots take their place
  const gone = ({ p }) => (p[2] > 163.5 && Math.abs(p[0]) < 14) || p[2] < 21, map = new Map(), get = (i) => { if (!map.has(i)) map.set(i, body.add(all[i].p, all[i].uv, all[i].w, 'body')); return map.get(i); };
  for (let i = 0; i < I.length; i += 3) { const t = [I[i], I[i + 1], I[i + 2]]; if (!t.every((k) => gone(all[k]))) body.ix.push(...t.map(get)); }
  // Soften the muscles, then put cloth over them
  const { id, n } = weld(body.p), near = Array.from({ length: n }, () => new Set()), edge = new Map(), pos = Array(n); id.forEach((g, i) => (pos[g] = [...body.p[i]]));
  for (let i = 0; i < body.ix.length; i += 3) for (let k = 0; k < 3; k++) { const a = id[body.ix[i + k]], b = id[body.ix[i + ((k + 1) % 3)]]; near[a].add(b); near[b].add(a); const e = a < b ? `${a},${b}` : `${b},${a}`; edge.set(e, (edge.get(e) ?? 0) + 1); }
  const rim = new Set(); for (const [e, c] of edge) if (c === 1) for (const q of e.split(',')) rim.add(+q);
  for (let r = 0; r < 14; r++) { const next = pos.map((p, i) => { if (rim.has(i)) return p; const x = Math.abs(p[0]), k = 0.5 * (p[2] > 125 ? 1 - smooth(60, 66, x) : 1), m = [0, 0, 0]; for (const q of near[i]) for (let j = 0; j < 3; j++) m[j] += pos[q][j] / near[i].size; return p.map((v, j) => mix(v, m[j], k)); }); next.forEach((p, i) => (pos[i] = p)); }
  body.p = id.map((g) => [...pos[g]]); const N = normals(body.p, body.ix);
  body.p = body.p.map((p, i) => { const q = N[i], d = cloth(p, q); return p.map((v, j) => v + q[j] * d); });
}
/** How far the suit stands off the body, with folds where joints bend. */
function cloth([x, y, z], n) {
  const a = Math.abs(x), arm = z > 128 ? smooth(19, 24, a) : 0, fold = (v, at, w, f, k) => Math.exp(-(((v - at) / w) ** 2)) * k * Math.sin(v * f + 5 * noise(x * 0.12, y * 0.12, z * 0.12));
  const sleeve = 2.3 - 1.5 * smooth(58, 65, a) + 0.5 * bump(a, 57, 63, 2) - 0.35 * bump(a, 66, 200, 2) + fold(a, 45, 8, 1.25, 0.5) + fold(a, 30, 6, 1.1, 0.25);
  const front = Math.abs(n[1]), vest = bump(z, 115, 149, 1.2) * bump(a, -1, 16.5, 1.5) * smooth(0.25, 0.6, front);
  const torso = 1.8 + vest * 2.7 + (1.6 * bump(z, 118, 138, 3) + 2.6 * bump(z, 104, 122, 6)) * (1 - front) + (z > 152 ? -0.5 : 0) + fold(z, 109, 6, 1.1, 0.45);
  const legs = 2.2 + 0.7 * bump(z, 60, 92, 8) + 1.3 * bump(z, 29, 36, 3) - 1.6 * smooth(29, 25, z) + fold(z, 57, 9, 1.15, 0.5) + fold(z, 36, 6, 1.2, 0.45) + fold(z, 90, 6, 0.9, 0.35);
  return mix(z < 103 ? legs : torso, sleeve, arm);
}

/** A closed shape from flat outlines stacked upwards. `f(t)` gives a point of the outline, t from 0 to 1 starting at the back. */
function stack(rings, seg, [u0, v0, u1, v1], weight, tag, cap = [true, true]) {
  const P = new Part(), L = rings.length, id = rings.map((f, r) => Array.from({ length: seg + 1 }, (_, s) => { const p = f(s / seg); return P.add(p, [mix(u0, u1, s / seg), mix(v1, v0, r / (L - 1))], weight(p), tag); }));
  for (let r = 1; r < L; r++) for (let s = 0; s < seg; s++) { const [a, b, c, d] = [id[r - 1][s], id[r - 1][s + 1], id[r][s + 1], id[r][s]]; P.ix.push(a, b, c, a, c, d); }
  for (const [k, on] of cap.entries()) if (on) { const ring = id[k ? L - 1 : 0], m = [0, 1, 2].map((j) => ring.slice(0, seg).reduce((q, i) => q + P.p[i][j], 0) / seg), c = P.add(m, [(u0 + u1) / 2, k ? v0 : v1], weight(m), tag); for (let s = 0; s < seg; s++) P.ix.push(...(k ? [ring[s], ring[s + 1], c] : [ring[s + 1], ring[s], c])); }
  return P;
}
/** Outline: half width w, from yb behind to yf in front, sq 1 is an ellipse and smaller is boxier. */
const oval = (cx, w, yb, yf, z, sq = 0.86, cy = (yb + yf) / 2) => (t) => { const a = t * Math.PI * 2, s = Math.sin(a), c = -Math.cos(a), e = (v) => Math.sign(v) * Math.abs(v) ** sq; return [cx - w * e(s), cy + (c > 0 ? yf - cy : cy - yb) * e(c), z]; };
const only = (name) => () => ({ [at.get(name)]: 1 });

// ---- Helmet, visor ---------------------------------------------------------------------------------------------
const HEL = [ // height, half width, back, front
  [157.2, 6.4, -11.6, 2.6], [157.9, 7.5, -12.8, 6.2], [160.6, 8.2, -13.9, 8.2], [163.4, 9.1, -14.6, 8.9], [164.3, 9.6, -14.8, 7.9], [167, 10, -15.1, 7.9], [170, 10.3, -15.3, 7.9], [173.3, 10.4, -15.2, 7.7], [174.4, 10.7, -15.1, 9.5], [176.2, 10.4, -14.7, 9.2], [178.5, 9.5, -13.4, 7.4], [180.7, 7.8, -11.2, 4.6], [182.4, 5.4, -8.6, 1.4], [183.3, 2.6, -6, -1.4]];
const UVH = [0.01, 0.01, 0.36, 0.34], helmet = stack(HEL.map(([z, w, b, f]) => oval(0, w, b, f, z, 0.84, -4)), 30, UVH, only('Head'), 'helmet');
const visor = (() => { const P = new Part(), rows = [[163.9, -0.2], [164.7, 0.75], [169, 0.95], [173.2, 0.75], [174, -0.2]], n = 14, id = rows.map(([z, o]) => Array.from({ length: n + 1 }, (_, i) => { const t = 0.5 + (i / n - 0.5) * 0.4, e = Math.abs(i / n - 0.5) > 0.49 ? -0.6 : 0, w = path(HEL.map((h) => [h[0], h[1]]))(z), p = oval(0, w + o + e, -15, 7.9 + o + e, z, 0.84, -4)(t); return P.add(p, [0.5, 0.5], { [at.get('Head')]: 1 }, 'visor'); })); for (let r = 1; r < rows.length; r++) for (let i = 0; i < n; i++) { const [a, b, c, d] = [id[r - 1][i], id[r - 1][i + 1], id[r][i + 1], id[r][i]]; P.ix.push(a, b, c, a, c, d); } return P; })();

// ---- Boots, belt, pouches --------------------------------------------------------------------------------------
const FOOT = [ // height, half width, heel, toe, squareness
  [0, 4.7, -14.6, 14.2, 0.8], [0.3, 5.1, -15.1, 14.9, 0.8], [2.3, 5.1, -15.1, 14.9, 0.8], [2.5, 4.7, -14.7, 14.4, 0.8], [4.6, 4.6, -14.6, 13.6, 0.82], [6.6, 4.4, -14.5, 10.2, 0.85], [8.6, 4.3, -14.4, 5, 0.88], [11, 4.4, -14.3, 0.4, 0.92], [14, 5.2, -14.8, -1, 1], [19, 5.9, -15.6, -1.1, 1], [24, 6.6, -16.4, -1, 1], [27.4, 6.9, -16.8, -1, 1], [27.8, 6.1, -16, -1.8, 1]];
const boot = (s) => { const S = s > 0 ? 'Right' : 'Left', leg = at.get(S + 'Leg'), foot = at.get(S + 'Foot'), toe = at.get(S + 'ToeBase'), cx = 11.2;
  const w = ([, y, z]) => { const up = smooth(7.5, 14, z), t = (1 - up) * smooth(1.5, 7.5, y); return Object.fromEntries([[leg, up], [foot, (1 - up) * (1 - t) + 0], [toe, t]].filter(([, k]) => k > 0.01)); };
  const g = stack(FOOT.map(([z, W, b, f, q]) => { const o = oval(0, W, b, f, z, q, -6); return (t) => { const p = o(t), a = smooth(-2, 12, p[1]) * (z < 9 ? 1 : 0); return [s * (cx + p[0] * (1 - 0.12 * a) + a * 0.9), p[1], z]; }; }), 16, s > 0 ? [0.235, 0.29, 0.355, 0.51] : [0.365, 0.29, 0.485, 0.45], w, 'boot'); if (s < 0) for (let i = 0; i < g.ix.length; i += 3) [g.ix[i], g.ix[i + 1]] = [g.ix[i + 1], g.ix[i]]; return g; };
const UVB = [0.235, 0.52, 0.29, 0.75], belt = stack([[98.2, 0], [98.6, 0.7], [102.8, 0.7], [103.2, 0]].map(([z, o]) => oval(0, 18 + o, -15.6 - o, 11.6 + o, z, 0.86, -2)), 24, [0.24, 0.635, 0.29, 0.66], only('Hips'), 'belt', [false, false]);
/** A pouch: a box with cut corners, standing on the belt at angle `deg` (0 is in front, 90 to the right). */
const pouch = (deg, z0, z1, w, d, uv) => { const a = (deg * Math.PI) / 180, t = 0.5 - deg / 360, p = oval(0, 18, -15.6, 11.6, 0, 0.86, -2)(t), q = [Math.sin(a), Math.cos(a)], r = [q[1], -q[0]]; const ring = (z, i, dd) => (s) => { const k = Math.round(s * 8) % 8, W = w - i, D = dd, c = 0.8, [u, v] = [[-W, -1], [-W, D - c], [-W + c, D], [W - c, D], [W, D - c], [W, -1], [W * 0.5, -1.2], [-W * 0.5, -1.2]][k]; return [p[0] + r[0] * u + q[0] * v, p[1] + r[1] * u + q[1] * v, z]; };
  const g = stack([ring(z0, 0.7, d - 0.7), ring(z0 + 0.8, 0, d), ring(z1 - 2.8, 0, d), ring(z1 - 2.7, -0.25, d + 0.35), ring(z1 - 0.6, -0.25, d + 0.35), ring(z1, 0.6, d - 0.5)], 8, uv, only('Hips'), 'pouch'); return fix(g); };
/** Turns a closed shape's faces outwards. */
const fix = (g) => { let v = 0; for (let i = 0; i < g.ix.length; i += 3) { const [a, b, c] = [g.p[g.ix[i]], g.p[g.ix[i + 1]], g.p[g.ix[i + 2]]]; v += a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]); } if (v < 0) for (let i = 0; i < g.ix.length; i += 3) [g.ix[i], g.ix[i + 1]] = [g.ix[i + 1], g.ix[i]]; return g; };
const kit = new Part(); { let i = 0; for (const [d, a, b, w, t] of [[24, 93, 104.6, 3.4, 4], [-24, 93, 104.6, 3.4, 4], [52, 92, 104, 3.8, 3.6], [-52, 92, 104, 3.8, 3.6], [128, 91, 104.4, 4.6, 4.4], [-128, 91, 104.4, 4.6, 4.4], [180, 92.6, 104, 6.4, 3.8]]) { const u = 0.243 + (i % 4) * 0.0118, v = 0.67 + Math.floor(i / 4) * 0.0; i++; kit.join(pouch(d, a, b, w, t, [u, v, u + 0.0105, v + 0.03])); } }
fix(helmet); const bl = fix(boot(-1)), br = fix(boot(1)); { const n = normals(visor.p, visor.ix); if (n.reduce((q, v) => q + v[1], 0) < 0) for (let i = 0; i < visor.ix.length; i += 3) [visor.ix[i], visor.ix[i + 1]] = [visor.ix[i + 1], visor.ix[i]]; const m = normals(belt.p, belt.ix); if (m.reduce((q, v, i) => q + v[0] * belt.p[i][0], 0) < 0) for (let i = 0; i < belt.ix.length; i += 3) [belt.ix[i], belt.ix[i + 1]] = [belt.ix[i + 1], belt.ix[i]]; }
const extras = new Part().join(helmet).join(br).join(bl).join(belt).join(kit), full = new Part().join(body).join(extras);

// ---- Shade in the corners: how much of the sky each point sees within 16 cm --------------------------------------
function shade(P) {
  const C = 4, grid = new Map(), key = (a, b, c) => a * 1e6 + b * 1e3 + c, T = P.ix.length / 3, N = normals(P.p, P.ix), cell = (v) => Math.floor(v / C) + 200; for (let t = 0; t < T; t++) { const q = [0, 1, 2].map((k) => P.p[P.ix[t * 3 + k]]), lo = [0, 1, 2].map((j) => cell(Math.min(q[0][j], q[1][j], q[2][j]))), hi = [0, 1, 2].map((j) => cell(Math.max(q[0][j], q[1][j], q[2][j]))); for (let a = lo[0]; a <= hi[0]; a++) for (let b = lo[1]; b <= hi[1]; b++) for (let c = lo[2]; c <= hi[2]; c++) { const k = key(a, b, c); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(t); } }
  const hit = (o, d, t) => { const [a, b, c] = [0, 1, 2].map((k) => P.p[P.ix[t * 3 + k]]), e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], p = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]], det = e1[0] * p[0] + e1[1] * p[1] + e1[2] * p[2]; if (Math.abs(det) < 1e-9) return 99; const s = [o[0] - a[0], o[1] - a[1], o[2] - a[2]], u = (s[0] * p[0] + s[1] * p[1] + s[2] * p[2]) / det; if (u < 0 || u > 1) return 99; const q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]], v = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / det; if (v < 0 || u + v > 1) return 99; const r = (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) / det; return r > 0.05 ? r : 99; };
  const memo = new Map(), R = 40; return P.p.map((p, i) => { const k = p.map((v) => Math.round(v * 50)).join(); if (memo.has(k)) return memo.get(k); const n = N[i], o = p.map((v, j) => v + n[j] * 0.25); let open = 0; for (let r = 0; r < R; r++) { const u = (r + 0.5) / R, f = r * 2.39996, s = Math.sqrt(1 - u * u), d = [s * Math.cos(f) + n[0] * 0.8, s * Math.sin(f) + n[1] * 0.8, (r & 1 ? u : -u) + n[2] * 0.8]; const l = Math.hypot(...d); for (let j = 0; j < 3; j++) d[j] /= l; const c = d[0] * n[0] + d[1] * n[1] + d[2] * n[2]; if (c < 0.05) { open += 1; continue; } let near = 99; for (let s2 = 0; s2 < 16 && near === 99; s2 += 2) { const g = grid.get(key(...o.map((v, j) => cell(v + d[j] * s2)))); if (g) for (const t of g) near = Math.min(near, hit(o, d, t)); } open += near < 16 ? near / 16 : 1; } const v = open / R; memo.set(k, v); return v; });
}

// ---- The picture: colours chosen from where a point is on the body ----------------------------------------------
const LIGHT = 0.27, DARK = 0.017, MID = 0.045; // below about 0.05 a suit's own colour does not show (render/soldier.ts)
const line = (v, at, w) => 1 - smooth(w * 0.5, w, Math.abs(v - at));
function paint([x, y, z], n, tag) {
  const a = Math.abs(x), g = noise(x * 1.7, y * 1.7, z * 1.7) * 0.6 + noise(x * 5, y * 5, z * 5) * 0.4, big = noise(x * 0.16 + 9, y * 0.16, z * 0.16); let c = LIGHT, cut = 0; const dark = (k) => (c = mix(c, DARK, clamp(k))), seam = (k) => (cut = Math.max(cut, clamp(k)));
  if (tag === 'helmet') {
    dark(bump(z, 163.9, 174, 0.15) * smooth(1.6, 2, y)); dark(smooth(160.4, 160.1, z) * smooth(1, 1.4, y)); dark(smooth(158.6, 158.3, z)); if (y > 4 && z < 163.4) for (const h of [161, 162]) seam(line(z, h, 0.35) * smooth(5, 4.6, a));
    dark(bump(a, -1, 1.3, 0.12) * smooth(175.2, 175.5, z)); seam(line(a, 1.75, 0.22) * smooth(174.5, 175, z)); seam(line(z, 175, 0.25)); seam(line(y, -8.6 + (z - 170) * 0.25, 0.24) * smooth(159, 160, z)); dark(bump(z, 160, 166, 0.3) * smooth(-9.4, -9.8, y) * smooth(7.4, 7, a)); seam(line(z, 167.2, 0.22) * smooth(-9, -9.4, y));
  } else if (tag === 'boot') { c = MID; dark(smooth(2.6, 2.3, z)); if (y > 8 && z > 2.6) c = 0.12; seam(line(y, 7.8, 0.3) * smooth(2.4, 2.7, z)); if (n[1] > 0.2 && z > 6) { const k = (z % 2.6) / 2.6; dark(bump(a, 9.6, 12.8, 0.2)); if (Math.abs(k - 0.5) < 0.16 && a > 9.2 && a < 13.2) c = 0.1; } if (z > 24.4) c = 0.085; seam(line(z, 24.4, 0.3)); if (z < 2.4) seam(Math.abs(((y + 40) % 2.4) - 1.2) < 0.25 && z > 0.3 && z < 1.7 ? 0.8 : 0); }
  else if (tag === 'belt') { c = DARK; if (y > 9 && a < 3.4) c = 0.09; seam(line(a, 3.6, 0.3) * smooth(8, 9, y)); }
  else if (tag === 'pouch') { c = 0.028; if (z > 101.4) c = 0.04; seam(line(z, 101.4, 0.35)); if (z < 100.6 && z > 98.6) c = 0.05; }
  else if (z > 128 && a > 19 + smooth(150, 135, z) * 2) { // sleeves and gloves
    if (a > 67.6) { c = 0.3; const palm = smooth(-0.5, -0.8, n[2]) * smooth(91, 89, a); dark(palm * 0.85); if (a > 79.5) { const k = (a - 79.5) % 3.4; seam(line(k, 0.2, 0.35)); dark(bump(a, 90.6, 200, 0.3) * 0.8); } else if (n[2] > 0.2) { seam(line(a, 77.6, 0.25)); seam(line(a, 70.6, 0.25)); seam(line(y, -5.7, 0.2) * bump(a, 70.6, 77.6, 0.2)); } }
    else { dark(bump(a, 63.6, 67.6, 0.15)); seam(line(a, 65.6, 0.3)); const back = -y - 7; dark(bump(a, 38.5, 49.5, 0.4) * smooth(0.5, 1.4, back + 1.5 * Math.cos((a - 44) * 0.3))); dark(smooth(-0.55, -0.7, n[2]) * bump(a, 24, 62, 0.5)); seam(line(a, 52, 0.22)); seam(line(a, 35.6, 0.22)); dark(bump(a, 30.4, 32.2, 0.1)); }
  } else if (z > 103) { // chest and back
    const front = Math.abs(n[1]), edge = 15.8 - 3.2 * smooth(134, 147, z), plate = z > 116 && z < 148 && a < edge && front > 0.3; if (z > 151.5 || (a < 9 && z > 148.5)) { c = 0.03; seam(0.7 * line((z * 0.9 + Math.sin(x * 0.4) * 0.6) % 2.2, 1.1, 0.35)); } else if (!plate) { // the sides: a dark shirt under two straps of the vest
      if (z < 139 && (a > 11 || front < 0.4)) { c = 0.03; for (const [lo, hi] of [[117.5, 123], [125.5, 131]]) { const k = bump(z, lo, hi, 0.15); c = mix(c, 0.15, k); seam(k * Math.max(line(z, lo + 1.8, 0.2), line(z, hi - 1.8, 0.2))); } seam(0.5 * line((z + Math.sin(y * 0.5)) % 3.1, 1.5, 0.3) * (z > 131.4 || z < 117 ? 1 : 0)); } }
    if (plate) { seam(line(a, edge - 0.7, 0.35)); if (z < 131) { const r = (z - 116.6) % 3.6; if (r > 0.6 && r < 2.6) { c = 0.13; seam(Math.abs(((a + 1.6) % 3.2) - 1.6) > 1.42 ? 0.45 : 0); } } seam(line(z, 131.4, 0.3)); if (y < 0) dark(bump(a, 8.6, 11.6, 0.15) * smooth(131, 132, z)); if (y > 0) dark(bump(a, 9.2, 11.8, 0.15) * smooth(140, 141, z)); }
    dark(line(z, 115.3, 0.7) * 0.9); dark(bump(z, 105.5, 107, 0.1) * 0.8);
  } else { // trousers
    const leg = y + 6, inner = -n[0] * Math.sign(x); if (inner > 0.72 && z < 90 && z > 66) { c = 0.032; } seam(line(inner, 0.72, 0.04) * bump(z, 66, 90, 0.3)); dark(bump(z, 50, 67, 1) * smooth(0.25, 0.5, n[1]) * smooth(6.6, 5.8, Math.abs(a - 10.8))); dark(bump(z, 48, 64, 1.5) * smooth(-0.35, -0.6, n[1])); if (n[1] < 0) dark(bump(z, 88, 98, 1) * 0.9);
    const out = n[0] * Math.sign(x) > 0.55; if (out && z > 70 && z < 87) { seam(Math.max(line(z, 71, 0.3), line(z, 86, 0.3), line(z, 82.4, 0.3), line(leg, -7, 0.3), line(leg, 6, 0.3))); } seam(line(n[1], 0.05, 0.035) * (n[0] * Math.sign(x) > 0 ? 0.8 : 0)); dark(bump(z, 42, 44, 0.15)); dark(bump(z, 77.5, 79.5, 0.15) * (out ? 0 : 1)); seam(line(z, 67.6, 0.25)); seam(line(z, 49.4, 0.25));
  }
  c *= 0.86 + 0.28 * g; c *= 0.86 + 0.26 * big; const wear = smooth(0.73, 0.78, noise(x * 0.55 + 3, y * 0.55, z * 0.55) * 0.75 + g * 0.25); if (c > 0.06) c *= 1 - 0.55 * wear; return c * (1 - 0.82 * cut);
}
async function picture(P, size) {
  const N = normals(P.p, P.ix), ao = shade(P), px = new Float32Array(size * size).fill(-1);
  for (let i = 0; i < P.ix.length; i += 3) {
    const t = [P.ix[i], P.ix[i + 1], P.ix[i + 2]], u = t.map((k) => [P.uv[k][0] * size - 0.5, P.uv[k][1] * size - 0.5]), D = (u[1][1] - u[2][1]) * (u[0][0] - u[2][0]) + (u[2][0] - u[1][0]) * (u[0][1] - u[2][1]); if (Math.abs(D) < 1e-9) continue;
    for (let Y = Math.max(0, Math.floor(Math.min(u[0][1], u[1][1], u[2][1]))); Y <= Math.min(size - 1, Math.ceil(Math.max(u[0][1], u[1][1], u[2][1]))); Y++) for (let X = Math.max(0, Math.floor(Math.min(u[0][0], u[1][0], u[2][0]))); X <= Math.min(size - 1, Math.ceil(Math.max(u[0][0], u[1][0], u[2][0]))); X++) {
      const a = ((u[1][1] - u[2][1]) * (X - u[2][0]) + (u[2][0] - u[1][0]) * (Y - u[2][1])) / D, b = ((u[2][1] - u[0][1]) * (X - u[2][0]) + (u[0][0] - u[2][0]) * (Y - u[2][1])) / D, w = [a, b, 1 - a - b]; if (Math.min(...w) < -0.02) continue;
      const at3 = (l) => [0, 1, 2].map((j) => w[0] * l[t[0]][j] + w[1] * l[t[1]][j] + w[2] * l[t[2]][j]), s = w[0] * ao[t[0]] + w[1] * ao[t[1]] + w[2] * ao[t[2]]; px[Y * size + X] = paint(at3(P.p), at3(N), P.tag[t[0]]) * mix(Math.abs(at3(P.p)[0]) > 67 ? 0.72 : 0.42, 1.06, clamp((s - 0.25) / 0.7));
    }
  }
  for (let r = 0; r < 8; r++) { const old = px.slice(); for (let Y = 0; Y < size; Y++) for (let X = 0; X < size; X++) if (old[Y * size + X] < 0) { let s = 0, n = 0; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = old[clamp(Y + j, 0, size - 1) * size + clamp(X + i, 0, size - 1)]; if (q >= 0) { s += q; n++; } } if (n) px[Y * size + X] = s / n; } }
  const rgb = Buffer.alloc(size * size * 3), enc = (v) => clamp(v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055) * 255; for (let i = 0; i < px.length; i++) { const v = Math.max(0, px[i]), warm = smooth(0.05, 0.12, v); rgb[i * 3] = enc(v * mix(0.94, 1.02, warm)); rgb[i * 3 + 1] = enc(v); rgb[i * 3 + 2] = enc(v * mix(1.12, 0.96, warm)); }
  return sharp(rgb, { raw: { width: size, height: size, channels: 3 } }).webp({ quality: 84 }).toBuffer();
}

// ---- Fewer triangles ----------------------------------------------------------------------------------------------
await MeshoptSimplifier.ready;
function fewer(P, target, error, keep = () => false) {
  const flat = new Float32Array(P.p.flat()), N = normals(P.p, P.ix), at2 = new Float32Array(P.p.flatMap((_, i) => [...N[i], ...P.uv[i]])), hold = [], rest = []; for (let i = 0; i < P.ix.length; i += 3) (keep(P.p[P.ix[i]]) ? hold : rest).push(P.ix[i], P.ix[i + 1], P.ix[i + 2]);
  const run = (ix, n) => [...MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(ix), flat, 3, at2, 5, [0.6, 0.6, 0.6, 0.3, 0.3], null, Math.max(3, Math.floor(n) * 3), error, hold.length ? ['LockBorder'] : [])[0]], ix = hold.length ? [...run(hold, hold.length / 3 / 1.5), ...run(rest, target - hold.length / 4.5)] : run(rest, target);
  const o = new Part(), map = new Map(); for (const i of ix) { if (!map.has(i)) map.set(i, o.add(P.p[i], P.uv[i], P.w[i], P.tag[i])); o.ix.push(map.get(i)); } return o;
}
const high = fewer(body, 4600, 0.02, (p) => Math.abs(p[0]) > 67 && p[2] > 130).join(extras), low = fewer(high, 2300, 0.08);
console.log('triangles: body', body.ix.length / 3, 'extras', extras.ix.length / 3, '| near', high.ix.length / 3, 'far', low.ix.length / 3);

// ---- Movements: each joint's turn away from standing straight, given to the same joint here -----------------------
const CLIPS = { Idle: 'Idle_Loop', Walk: 'Walk_Loop', Run: 'Jog_Fwd_Loop' }, moves = await io.read(animFile), clips = {};
{
  const nodes = moves.getRoot().listNodes(), O = new Map(nodes.map((n) => { const o = new THREE.Object3D(); o.position.fromArray(n.getTranslation()); o.quaternion.fromArray(n.getRotation()); o.scale.fromArray(n.getScale()); return [n, o]; })); for (const n of nodes) for (const c of n.listChildren()) O.get(n).add(O.get(c)); const top = [...O.values()].filter((o) => !o.parent), bone = new Map(nodes.map((n) => [n.getName(), O.get(n)]));
  const sk = moves.getRoot().listSkins()[0], ibm = sk.getInverseBindMatrices(), rest = new Map(sk.listJoints().map((n, i) => { const m = new THREE.Matrix4().fromArray(ibm.getElement(i, [])).invert(), q = new THREE.Quaternion(), p = new THREE.Vector3(); m.decompose(p, q, new THREE.Vector3()); return [n.getName(), { q, p }]; }));
  const turn = (q) => new THREE.Quaternion(-q.x, q.z, q.y, q.w), body = joints.filter((j) => !/Hand./.test(j.name)), e0 = [], e1 = [], hip = joints[at.get('Hips')].p;
  for (const [name, from] of Object.entries(CLIPS)) {
    const a = moves.getRoot().listAnimations().find((x) => x.getName() === from), tr = a.listChannels().map((c) => ({ o: O.get(c.getTargetNode()), p: c.getTargetPath(), t: c.getSampler().getInput().getArray(), v: c.getSampler().getOutput() })), T = Math.max(...tr.map((c) => c.t.at(-1))), F = Math.round(T * 30), res = { t: [], q: Object.fromEntries(body.map((j) => [j.name, []])), hips: [] };
    for (let k = 0; k <= F; k++) {
      const t = (T * k) / F; for (const c of tr) { let i = 0; while (i < c.t.length - 2 && c.t[i + 1] <= t) i++; const j = Math.min(i + 1, c.t.length - 1), f = j === i ? 0 : clamp((t - c.t[i]) / (c.t[j] - c.t[i])); c.v.getElement(i, e0); c.v.getElement(j, e1); if (c.p === 'rotation') c.o.quaternion.fromArray(e0).slerp(new THREE.Quaternion().fromArray(e1), f); else if (c.p === 'translation') c.o.position.fromArray(e0).lerp(new THREE.Vector3().fromArray(e1), f); } for (const o of top) o.updateMatrixWorld(true);
      const w = {}; for (const j of body) { const q = bone.get(j.src).getWorldQuaternion(new THREE.Quaternion()); w[j.name] = turn(q.multiply(rest.get(j.src).q.clone().invert())); } for (const j of body) { const q = (j.parent ? w[j.parent].clone().invert() : new THREE.Quaternion()).multiply(w[j.name]).normalize(), l = res.q[j.name], n = l.length; if (n && l[n - 4] * q.x + l[n - 3] * q.y + l[n - 2] * q.z + l[n - 1] * q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w); l.push(q.x, q.y, q.z, q.w); }
      const d = bone.get('pelvis').getWorldPosition(new THREE.Vector3()).sub(rest.get('pelvis').p).multiplyScalar(100 * ((joints[at.get('LeftUpLeg')].p[2] - 9.2) / 82.8)); res.t.push(t); res.hips.push(hip[0] - d.x, hip[1] + d.z, hip[2] + d.y);
    } clips[name] = res;
  }
}

// ---- Files --------------------------------------------------------------------------------------------------------
async function write(file, parts, map) {
  const d = new Document(), buf = d.createBuffer(), acc = (t, arr) => d.createAccessor().setType(t).setArray(arr).setBuffer(buf), scene = d.createScene(), root = d.createNode('Character').setRotation([-Math.SQRT1_2, 0, 0, Math.SQRT1_2]).setScale([0.01, 0.01, 0.01]); scene.addChild(root); d.createExtension(EXTTextureWebP).setRequired(true);
  const nodes = joints.map((j) => { const p = j.parent ? joints[at.get(j.parent)].p : [0, 0, 0]; return d.createNode(j.name).setTranslation(j.p.map((v, k) => v - p[k])); }); joints.forEach((j, i) => (j.parent ? nodes[at.get(j.parent)] : root).addChild(nodes[i]));
  const sk = d.createSkin().setInverseBindMatrices(acc('MAT4', new Float32Array(joints.flatMap(({ p }) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -p[0], -p[1], -p[2], 1])))); for (const n of nodes) sk.addJoint(n); sk.setSkeleton(nodes[0]);
  const mat = d.createMaterial('suit').setMetallicFactor(0).setRoughnessFactor(0.8); if (map) mat.setBaseColorTexture(d.createTexture('suit').setImage(map).setMimeType('image/webp'));
  for (const [name, P] of Object.entries(parts)) {
    const n = P.p.length, J = new Uint8Array(n * 4), W = new Float32Array(n * 4); P.w.forEach((w, i) => { const l = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4), s = l.reduce((q, [, v]) => q + v, 0); l.forEach(([j, v], k) => { J[i * 4 + k] = +j; W[i * 4 + k] = v / s; }); });
    const pr = d.createPrimitive().setMaterial(mat).setIndices(acc('SCALAR', new Uint16Array(P.ix))).setAttribute('POSITION', acc('VEC3', new Float32Array(P.p.flat()))).setAttribute('NORMAL', acc('VEC3', new Float32Array(normals(P.p, P.ix).flat()))).setAttribute('TEXCOORD_0', acc('VEC2', new Float32Array(P.uv.flat()))).setAttribute('JOINTS_0', acc('VEC4', J)).setAttribute('WEIGHTS_0', acc('VEC4', W)); root.addChild(d.createNode(name).setMesh(d.createMesh(name).addPrimitive(pr)).setSkin(sk));
  }
  if (map) for (const [name, c] of Object.entries(clips)) { const a = d.createAnimation(name), t = acc('SCALAR', new Float32Array(c.t)), put = (n, p, type, v) => { const s = d.createAnimationSampler().setInput(t).setOutput(acc(type, new Float32Array(v))).setInterpolation('LINEAR'); a.addSampler(s).addChannel(d.createAnimationChannel().setTargetNode(n).setTargetPath(p).setSampler(s)); }; for (const [n, v] of Object.entries(c.q)) put(nodes[at.get(n)], 'rotation', 'VEC4', v); put(nodes[at.get('Hips')], 'translation', 'VEC3', c.hips); }
  await d.transform(resample(), quantize({ pattern: /^(NORMAL|TEXCOORD|WEIGHTS|JOINTS)/ }), prune({ keepAttributes: true, keepLeaves: true })); const bin = await io.writeBinary(d); writeFileSync(join(out, file), bin); console.log(file, Math.round(bin.length / 1024), 'KB');
}
await write('soldier.glb', { body: high, visor }, await picture(full, TEX)); await write('soldier_low.glb', { body: low }, null);
