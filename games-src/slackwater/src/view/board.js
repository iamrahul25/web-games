// One board on the stage: builds everything on it and plays turns back.
// The rules say what happened (a list of events); this file only shows it.
import * as THREE from 'three';
import { WORLDS, C, MACHINE, mul, mix } from './palette.js';
import { Geo, STONE, GLOW, facet, veil } from './facet.js';
import { buildStone, place, H, BOTTOM } from './stone.js';
import { dress } from './scenery.js';
import { Hero } from './hero.js';
import { OUTFITS } from '../ui/outfits.js';
import { KINDS, Shards } from './creatures.js';
import * as M from './machines.js';
import { Leviathan } from './leviathan.js';
import { waterMaterial, RIGHT, UP } from './stage.js';
import { hideBottle } from './finds.js';
import { topo, step, initial, waterLevel, groupState, surgeFront, exitOpen, jetLine, FLOOR, DX, DY, facingTo } from '../core/rules.js';

const YAW = [Math.PI, Math.PI / 2, 0, -Math.PI / 2];
const ease = (t) => t * t * (3 - 2 * t);
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

export class Board {
  constructor(stage, L, world, seed, { outfit = OUTFITS[0], sound = () => {}, find = false } = {}) {
    this.stage = stage; this.L = L; this.W = WORLDS[world]; this.world = world; this.sound = sound; this.speed = 1;
    this.group = new THREE.Group(); stage.scene.add(this.group);
    this.jobs = []; this.fx = []; this.t = 0; this.busy = 0;
    stage.setWorld(world);
    const s = initial(L);
    this.stone = buildStone(L, this.W, seed); this.group.add(this.stone.group);
    const B = this.bounds();
    this.scene = dress(L, this.stone, this.W, world, seed, B); this.group.add(this.scene.group);
    stage.frameBoard(B.pts);
    this.addWater(B);
    this.addThings();
    this.hero = new Hero(outfit); this.group.add(...this.hero.objects);
    if (L.echo) { this.echo = new Hero(outfit, { echo: true }); this.group.add(...this.echo.objects); }
    if (world === 'chain') this.hero.mat.uniforms.uGlow.value = 0.42; // a blue coat in blue light
    this.actors = L.actors.map((a) => { const c = new KINDS[a.type](this.W); this.group.add(c.group); return c; });
    if (L.lev) { this.lev = new Leviathan(); this.lev.group.visible = true; this.group.add(this.lev.group); }
    this.lane = new THREE.Group(); this.group.add(this.lane);
    this.arrows = []; this.sync(s, true);
    if (find) { this.find = hideBottle(this, seed, Array.isArray(find) ? find : null); // find: true, or a place worked out before
      if (this.find) this.group.add(this.find.root); }
  }

  // every place anything can be, in all platform and water settings
  bounds() {
    const L = this.L, s = initial(L), pts = [], nodes = [], busy = new Set(), seen = new Set();
    const go = (g) => {
      if (g < L.groups.length) { for (let k = 0; k < L.groups[g].n; k++) { s[L.O.G + g] = k; go(g + 1); } return; }
      for (const w of L.water ? [0, 1] : [0]) {
        s[L.O.WATER] = w;
        const T = topo(L, s);
        for (const n of L.nodes) {
          if (T.dead[n.id] || n.pilTop) continue;
          const k = `${T.X[n.id]},${T.Y[n.id]},${T.Z[n.id]},${n.surf}`;
          if (seen.has(k)) continue; seen.add(k);
          const p = place(L, T, n.id);
          if (n.surf === FLOOR) { busy.add(T.X[n.id] + ',' + T.Y[n.id]); nodes.push([T.X[n.id], T.Y[n.id], T.Z[n.id]]); pts.push(p.clone().add(v3(0, 1.05, 0)), p.clone().add(v3(0.5, 0, 0.5)), p.clone().add(v3(-0.5, 0, 0.5)), p.clone().add(v3(0.5, 0, -0.5)), p.clone().add(v3(-0.5, 0, -0.5))); }
          else nodes.push([T.X[n.id] + (n.surf === 1 ? 0.6 : 0), T.Y[n.id] + (n.surf === 2 ? 0.6 : 0), T.Z[n.id]]);
        }
      }
    };
    go(0);
    for (const j of L.jets) { busy.add(j.x + ',' + j.y); pts.push(v3(j.x, j.z * H, j.y)); }
    const xs = nodes.map((n) => n[0]), ys = nodes.map((n) => n[1]);
    const b = { pts, nodes, busy, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
    b.size = Math.max(b.x1 - b.x0, b.y1 - b.y0, 4) * 0.8;
    return (this.B = b);
  }

  addWater(B) {
    const L = this.L;
    this.waterY = (w) => (L.water ? (w ? L.water.hi : L.water.lo) * H - 0.27 : { cisterns: -1.7, brineworks: -3.4, chain: -4.2 }[this.world] ?? null);
    if (this.waterY(0) === null) return;
    const g = new THREE.PlaneGeometry(90, 90); g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, waterMaterial(this.W)); m.renderOrder = 2;
    m.position.set((B.x0 + B.x1) / 2, this.waterY(L.water ? L.water.start : 0), (B.y0 + B.y1) / 2);
    m.material.uniforms.uMid.value.set(m.position.x, m.position.z);
    this.water = m; this.group.add(m);
  }

  addThings() {
    const L = this.L, W = this.W, T = topo(L, initial(L));
    this.host = L.groups.map((_, i) => this.stone.parts.groups[i]);
    // hang a thing on its node so that it rides its platform
    this.hang = (obj, n) => {
      const m = L.nodes[n];
      if (m.g >= 0) { const h = this.host[m.g]; obj.position.set(m.x - h.anchor.x, m.z * H, m.y - h.anchor.z); h.root.add(obj); } else if (m.raft) { const r = this.stone.parts.rafts.find((q) => q.node === m); obj.position.set(0, 0, 0); r.root.add(obj); } else { obj.position.copy(place(L, T, n)); this.group.add(obj); }
    };
    this.exit = M.wayOut(W); this.hang(this.exit.root, L.exit);
    this.levers = []; this.valves = []; this.bells = []; this.plates = [];
    for (const n of L.nodes) if (n.act) {
      if (n.act.type === 'lever') { const o = M.lever(n.act.g, W); o.g = n.act.g; this.levers.push(o); this.hang(o.root, n.id); }
      if (n.act.type === 'valve') { const o = M.valve(W); this.valves.push(o); this.hang(o.root, n.id); }
      if (n.act.type === 'bell') { const o = M.bell(W); o.node = n.id; this.bells.push(o); this.hang(o.root, n.id); }
    }
    for (const p of L.plates) { const o = M.plate(p.g, W); o.p = p; this.plates.push(o); this.hang(o.root, p.node); }
    this.keys = L.keys.map((n) => { const o = M.tideStone(); this.hang(o.root, n); return o; });
    this.harps = L.harpoons.map((n) => { const o = M.harpoon(W); this.hang(o.root, n); return o; });
    this.pillars = L.pillars.map(() => { const o = M.pillar(W); this.group.add(o); return o; });
    this.chains = L.chains.map((n) => { const o = M.chainPost(W); this.hang(o.root, n); return o; });
    this.jets = L.jets.map((j) => { const o = M.jet(j, W); o.root.position.set(j.x, j.z * H, j.y); o.root.rotation.y = YAW[j.dir]; this.group.add(o.root); return o; });
    if (L.surge) {
      const g = new Geo(), d = L.surge.dir, vert = d === 0 || d === 2, sgn = d === 1 || d === 2 ? 1 : -1;
      for (let i = -14; i < 26; i++) for (let k = 0; k < 3; k++) {
        const h = [3.2, 2.2, 1.1][k] + Math.sin(i * 1.7 + k) * 0.5, o = [-1.6, -0.7, 0][k] * 1 , w = 1.02, c = mix(W.water, C.white, [0, 0.18, 0.55][k]);
        const a0 = i * 1 - 0.5, a1 = a0 + w, b0 = (o - 1.4) * sgn, b1 = (o + 0.05 + (i % 2) * 0.1) * sgn;
        const [bl, bh] = [Math.min(b0, b1), Math.max(b0, b1)];
        if (vert) g.box(a0, -9, bl, a1, h, bh, c); else g.box(bl, -9, a0, bh, h, a1, c);
      }
      this.surge = g.mesh(facet({ glow: 0.35, side: THREE.DoubleSide }), false, false); this.surge.visible = false; this.group.add(this.surge);
    }
  }

  // --- put everything where the state says, at once ---------------------------
  sync(s, first = false) {
    const L = this.L, O = L.O, T = topo(L, s), parts = this.stone.parts;
    this.s = s; this.jobs = []; this.busy = 0;
    L.groups.forEach((G, g) => this.setGroup(g, groupState(L, s, g)));
    for (const r of parts.rafts) r.root.position.y = T.Z[r.node.id] * H;
    parts.cracks.forEach((c, i) => { const st = s[O.CR + i]; c.root.visible = st < 2; c.less.visible = st < 1; c.more.visible = st === 1; c.root.rotation.set(0, 0, st ? 0.02 : 0); c.root.position.y = c.node.z * H - (st ? 0.045 : 0); });
    L.pillars.forEach((_, i) => { const n = s[O.P + i], o = this.pillars[i]; if (n >= 0) { o.visible = true; o.position.copy(place(L, T, n)); } else { const h = o.userData.hole; if (h === undefined || !(s[O.HOLES] & (1 << h))) o.visible = false; else o.visible = true; } });
    L.keys.forEach((_, i) => { this.keys[i].root.visible = !(s[O.KEYS] & (1 << i)); });
    L.harpoons.forEach((_, i) => { this.harps[i].root.visible = !(s[O.HARP] & (1 << i)); });
    L.chains.forEach((_, i) => { if (s[O.CHAINS] & (1 << i)) this.chains[i].snap(true); else this.chains[i].mend(); });
    this.exit.open(exitOpen(L, s), first);
    if (this.water && L.water) this.water.position.y = this.waterY(s[O.WATER]);
    this.actors.forEach((c, i) => {
      const n = s[O.A + i * 3];
      c.group.visible = n >= 0; c.mat.uniforms.uFade.value = 1;
      if (n >= 0) { this.stand(c.group, n, s[O.A + i * 3 + 1], T); c.awake = s[O.A + i * 3 + 2] > 0; }
    });
    this.seat(this.hero, s[O.HERO], T, first);
    this.hero.mat.uniforms.uFade.value = 1; this.hero.carry(!!s[O.ITEM]);
    if (this.echo) { this.seat(this.echo, s[O.ECHO], T, first); this.echo.mat.uniforms.uFade.value = 1; }
    this.showJets(s); this.showSurge(s, true); this.showMark(s, true);
  }
  setGroup(g, st) {
    const h = this.host[g];
    if (h.G.rot) h.root.rotation.y = -st * Math.PI / 2; else h.root.position.set(st * h.G.move[0], st * (h.G.move[2] || 0) * H, st * h.G.move[1]);
  }
  basis(n, d) {
    const m = this.L.nodes[n], up = m.surf === FLOOR ? v3(0, 1, 0) : m.surf === 1 ? v3(1, 0, 0) : v3(0, 0, 1);
    let f = v3(DX[d], 0, DY[d]);
    if (m.surf === 1 && (d === 3 || d === 1)) f = v3(0, d === 3 ? 1 : -1, 0);
    if (m.surf === 2 && (d === 0 || d === 2)) f = v3(0, d === 0 ? 1 : -1, 0);
    const x = new THREE.Vector3().crossVectors(up, f);
    return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, up, f));
  }
  stand(obj, n, d, T) { obj.position.copy(place(this.L, T, n)); obj.quaternion.copy(this.basis(n, d)); }
  // where a person's feet are on a node
  feet(n, T) {
    const p = place(this.L, T, n), m = this.L.nodes[n];
    if (m.surf === 1) { p.x += 0.13; p.y -= 0.52; } else if (m.surf === 2) { p.z += 0.13; p.y -= 0.52; }
    return p;
  }
  seat(h, n, T, first) {
    if (n < 0) return;
    const m = this.L.nodes[n];
    h.group.position.copy(this.feet(n, T)); h.floor = h.group.position.y;
    h.clip = null; h.rest(m.surf === FLOOR ? 'idle' : 'cling');
    if (m.surf !== FLOOR) h.face(YAW[m.surf === 1 ? 3 : 0], true); else if (first) h.face(YAW[1], true);
    h.scarf.fresh = true;
  }

  // --- jobs: small timed animations -----------------------------------------
  job(at, dur, fn, end) { this.jobs.push({ at: this.t + at / this.speed, dur: dur / this.speed, fn, end }); this.busy = Math.max(this.busy, this.t + (at + dur) / this.speed); }
  call(at, fn) { this.job(at, 0, null, fn); }

  // Play the events of one turn. Returns nothing; `idle` tells when it is over.
  play(ev, before, after) {
    const L = this.L, O = L.O;
    this.sNext = after;
    let t = 0, T = topo(L, before), cur = before.slice(), tail = 0; // cur follows the platforms as they change
    const longest = (d) => { tail = Math.max(tail, d); };
    const flush = () => { t += tail; tail = 0; };
    for (const e of ev) {
      switch (e.t) {
        case 'phase': flush(); break;
        case 'move': this.walk(e, t, T, longest); break;
        case 'bump': this.call(t, () => this.echo.play('look', 0.3)); break;
        case 'fall': { const h = e.who === 'hero' ? this.hero : this.echo; const a = this.feet(e.from, T), b = e.to >= 0 ? this.feet(e.to, T) : a.clone().setY(BOTTOM); this.call(t + 0.2, () => { h.play('fall', 0.5, e.to >= 0 ? 'idle' : 'falling'); this.sound('fall'); }); this.job(t + 0.22, e.to >= 0 ? 0.32 : 0.7, (k) => { h.group.position.lerpVectors(a, b, k * k); }, () => { if (e.to >= 0) { h.floor = b.y; h.play('jump', 0.25); this.sound('land'); } }); longest(e.to >= 0 ? 0.62 : 0.9); break; }
        case 'crack': this.crack(e, t + (e.who === 'hero' || e.who === 'echo' ? 0.2 : 0.18)); break;
        case 'push': { const o = this.pillars[e.pillar], a = place(L, T, e.from), b = place(L, T, e.to), mid = v3(b.x, a.y, b.z); this.call(t + 0.05, () => this.sound('push')); this.job(t + 0.04, 0.24, (k) => o.position.lerpVectors(a, mid, ease(k))); if (e.fall) { this.job(t + 0.28, 0.22, (k) => o.position.lerpVectors(mid, b, k * k), () => { this.sound('thud'); this.stage.shake = 0.5; this.puff(b, 8); }); longest(0.5); } break; }
        case 'fill': { const o = this.pillars[e.pillar], p = place(L, T, e.node); o.userData.hole = e.hole; this.job(t + 0.28, 0.2, (k) => o.position.set(p.x, p.y - k * k * H, p.z), () => { this.sound('thud'); this.stage.shake = 0.5; this.puff(p, 8); }); longest(0.5); break; }
        case 'sink': { const o = this.pillars[e.pillar], y = o.position.y; this.job(t + 0.35, 0.5, (k) => { o.position.y -= k * 0.35; }, () => { o.visible = false; }); longest(0.5); break; }
        case 'lever': this.call(t, () => { const n = L.nodes[e.node]; this.hero.face(YAW[3], false); this.hero.play('lever', 0.42); }); this.call(t + 0.2, () => this.sound('lever')); t += 0.22; longest(0.12); break;
        case 'valve': this.call(t, () => { this.hero.face(YAW[3], false); this.hero.play('lever', 0.5); this.sound('valve'); }); t += 0.2; break;
        case 'bell': this.call(t, () => { this.hero.face(YAW[3], false); this.hero.play('ring', 0.5); }); this.call(t + 0.28, () => { this.sound('bell'); this.bells.find((b) => b.node === e.node)?.ring(); this.ripple(place(L, topo(L, cur), e.node)); }); t += 0.34; longest(0.25); break;
        case 'throw': { const a = place(L, T, before[O.HERO]).add(v3(0, 0.72, 0)), b = place(L, T, e.node).add(v3(0, 0.5, 0)), d = M.dart(), fly = Math.min(0.34, 0.08 + a.distanceTo(b) * 0.045); this.call(t, () => { this.hero.face(YAW[e.dir]); this.hero.play('throw', 0.5); }); this.call(t + 0.27, () => { this.hero.carry(false); this.sound('throw'); this.group.add(d); d.position.copy(a); d.rotation.y = YAW[e.dir]; }); this.job(t + 0.27, fly, (k) => d.position.lerpVectors(a, b, k), () => { this.group.remove(d); }); t += 0.27 + fly; longest(0.2); break; }
        case 'group': { const g = e.g, h = this.host[g], from = e.from, to = e.to; const dur = 0.36; if (h.G.rot) { let d = to - from; if (d > 2) d -= h.G.n; if (d < -2) d += h.G.n; const a0 = -from * Math.PI / 2; this.job(t, dur, (k) => { h.root.rotation.y = a0 - d * (Math.PI / 2) * ease(k); }); } else { const m = h.G.move; this.job(t, dur, (k) => { const q = from + (to - from) * ease(k); h.root.position.set(q * m[0], q * (m[2] || 0) * H, q * m[1]); }); } this.call(t, () => this.sound('stone')); const s2 = cur.slice(); s2[O.G + g] = to; s2[O.GP + g] = 0; const T2 = topo(L, s2); this.ride(cur, T, T2, g, t, dur, before, after); cur = s2; T = T2; longest(dur + 0.02); break; }
        case 'plate': this.call(t, () => this.sound(e.on ? 'plateDown' : 'plateUp')); break;
        case 'water': { const y0 = this.waterY(1 - e.to), y1 = this.waterY(e.to); this.call(t, () => this.sound('water')); if (this.water) this.job(t, 0.5, (k) => { this.water.position.y = y0 + (y1 - y0) * ease(k); }); const s2 = cur.slice(); s2[O.WATER] = e.to; const T2 = topo(L, s2); for (const r of this.stone.parts.rafts) { const a = T.Z[r.node.id] * H, b = T2.Z[r.node.id] * H; if (a !== b) this.job(t, 0.5, (k) => { r.root.position.y = a + (b - a) * ease(k); }); } this.ride(cur, T, T2, -2, t, 0.5, before, after); cur = s2; T = T2; longest(0.52); break; }
        case 'turn': { const c = this.actors[e.actor], n = cur[O.A + e.actor * 3], at = t + (e.end ? 0.2 : 0); const q1 = this.basis(n >= 0 ? this.where(ev, e, n) : L.actors[e.actor].node, e.dir); let q0; this.job(at, 0.18, (k) => { if (!q0) q0 = c.group.quaternion.clone(); c.group.quaternion.slerpQuaternions(q0, q1, ease(k)); }); longest(e.end ? 0.38 : 0.18); break; }
        case 'step': { const c = this.actors[e.actor], a = place(L, T, e.from), b = place(L, T, e.to), q1 = this.basis(e.to, e.dir); const type = L.actors[e.actor].type; let q0; const wall = L.nodes[e.from].surf !== L.nodes[e.to].surf; this.call(t, () => { c.step(0.24); this.sound(type === 'M' ? 'roll' : type === 'C' ? 'skitter' : 'pad'); }); this.job(t, 0.24, (k) => { if (!q0) q0 = c.group.quaternion.clone(); c.group.position.lerpVectors(a, b, wall ? k : ease(k)); c.group.quaternion.slerpQuaternions(q0, q1, Math.min(1, k * 1.6)); }); cur[O.A + e.actor * 3] = e.to; longest(0.25); break; }
        case 'attack': { const c = this.actors[e.actor]; this.call(t + 0.02, () => { c.attack(); this.sound(L.actors[e.actor].type === 'M' ? 'crush' : 'strike'); }); t += 0.14; longest(0.3); break; }
        case 'wake': { const c = this.actors[e.actor]; this.call(t, () => { c.awake = true; this.sound('wake'); this.mark(c.group.position, C.red); }); longest(0.16); break; }
        case 'lose': { const c = this.actors[e.actor]; this.call(t, () => { c.awake = false; this.sound('lose'); }); break; }
        case 'kill': { const c = this.actors[e.actor], at = t + ({ hero: 0.16, echo: 0.16, pillar: 0.2, stone: 0.16, fall: 0.28, water: 0.35, jet: 0.12, lev: 0.12 }[e.by] || 0.02); this.call(at, () => { c.group.visible = false; this.fx.push(this.burst(c.group.position.clone(), [C.red, C.redDark, C.redLight, C.cream], e.by === 'fall' || e.by === 'water' ? 8 : 15)); this.sound(e.by === 'water' ? 'splash' : 'kill'); if (e.by !== 'fall' && e.by !== 'water') this.stage.shake = Math.max(this.stage.shake, 0.35); }); longest(0.3); break; }
        case 'key': this.call(t + 0.2, () => { const p = new THREE.Vector3(); this.keys[e.i].root.getWorldPosition(p); this.keys[e.i].root.visible = false; this.fx.push(this.burst(p, [C.stone, C.white], 10, 0.6)); this.sound(e.open ? 'open' : 'key'); this.exit.open(e.open); this.onKey?.(); }); break;
        case 'harpoon': this.call(t + 0.2, () => { this.harps[e.i].root.visible = false; this.hero.carry(true); this.hero.play('pick', 0.3); this.sound('pick'); }); longest(0.42); break;
        case 'jet': this.fireJet(e, t); longest(0.34); break;
        case 'surge': this.call(t, () => this.sound('surge')); this.job(t, 0.3, (k) => this.moveSurge(e.front, k)); longest(0.2); this.stage.shake = Math.max(this.stage.shake, 0.3); break;
        case 'mark': case 'rear': this.call(t, () => { this.showMark(after); this.sound(e.t === 'mark' ? 'mark' : 'rear'); }); longest(0.1); break;
        case 'strike': this.strike(e.lane, t); t += 0.22; longest(0.45); break;
        case 'chain': this.call(t + 0.05, () => { this.chains[e.i].snap(); this.sound('chain'); const p = new THREE.Vector3(); this.chains[e.i].root.getWorldPosition(p); this.fx.push(this.burst(p.add(v3(0, 0.4, 0)), [C.orange, C.iron, C.cream], 18, 1.4)); this.exit.open(e.open); }); break;
        case 'die': this.dieAnim(e, t + (e.by >= 0 ? 0.03 : 0.05)); longest(0.75); break;
        case 'win': longest(0.34); break;
      }
    }
    flush();
    this.call(t, () => { this.s = after; this.showJets(after); this.showSurge(after); if (!after[O.DEAD]) this.settleAll(after); });
  }
  // the node an actor stands on when this event happens (it may have stepped just before)
  where(ev, e, n) { for (let i = ev.indexOf(e) - 1; i >= 0; i--) if (ev[i].t === 'step' && ev[i].actor === e.actor) return ev[i].to; return n; }
  settleAll(s) {
    const L = this.L, O = L.O, T = topo(L, s);
    this.actors.forEach((c, i) => { if (s[O.A + i * 3] >= 0) { this.stand(c.group, s[O.A + i * 3], s[O.A + i * 3 + 1], T); c.awake = s[O.A + i * 3 + 2] > 0; } });
    for (const [h, n] of [[this.hero, s[O.HERO]], [this.echo, s[O.ECHO]]]) if (h && n >= 0) { h.group.position.copy(this.feet(n, T)); h.floor = h.group.position.y; }
    this.showMark(s);
  }
  // whatever stands on something that moves goes along with it
  ride(s, T, T2, g, at, dur, before, after) {
    const L = this.L, O = L.O;
    const go = (n, set) => { if (n < 0) return; if (T.X[n] === T2.X[n] && T.Y[n] === T2.Y[n] && T.Z[n] === T2.Z[n]) return; set(n); };
    const path = (a, b) => { const G = g >= 0 ? L.groups[g] : null; if (!G || !G.rot) return (k) => a.clone().lerp(b, ease(k)); const c = v3(G.rot[0], a.y, G.rot[1]), r = a.clone().sub(c), t0 = Math.atan2(r.z, r.x), q = b.clone().sub(c); let d = Math.atan2(q.z, q.x) - t0; d = Math.atan2(Math.sin(d), Math.cos(d)); const l = Math.hypot(r.x, r.z); return (k) => v3(c.x + Math.cos(t0 + d * ease(k)) * l, a.y, c.z + Math.sin(t0 + d * ease(k)) * l); };
    const heroN = after[O.HERO], echoN = after[O.ECHO] >= 0 ? after[O.ECHO] : s[O.ECHO]; // people have already moved when the city does
    for (const [h, n] of [[this.hero, heroN], [this.echo, echoN]]) if (h) go(n, () => { const f = path(this.feet(n, T), this.feet(n, T2)); this.job(at, dur, (k) => { h.group.position.copy(f(k)); h.floor = h.group.position.y; }); });
    this.actors.forEach((c, i) => go(s[O.A + i * 3], (n) => { const f = path(place(L, T, n), place(L, T2, n)); this.job(at, dur, (k) => c.group.position.copy(f(k))); }));
    this.pillars.forEach((o, i) => go(s[O.P + i], (n) => { const f = path(place(L, T, n), place(L, T2, n)); this.job(at, dur, (k) => o.position.copy(f(k))); }));
  }

  walk(e, t, T, longest) {
    const L = this.L, h = e.who === 'hero' ? this.hero : this.echo, a = this.feet(e.from, T), b = this.feet(e.to, T);
    const sa = L.nodes[e.from].surf, sb = L.nodes[e.to].surf, fight = e.foe >= 0;
    let clip = 'walk', dur = 0.3, lift = 0, rest = 'idle', yaw = YAW[e.dir];
    if (!sa && sb) { clip = b.y < a.y ? 'overEdge' : 'toWall'; rest = 'cling'; yaw = YAW[sb === 1 ? 3 : 0]; dur = 0.34; } else if (sa && sb) { clip = 'climb'; rest = 'cling'; yaw = YAW[sb === 1 ? 3 : 0]; dur = 0.34; } else if (sa && !sb) { clip = b.y > a.y ? 'mantle' : 'offWall'; dur = 0.36; if (b.y > a.y) yaw = YAW[sa === 1 ? 3 : 0]; } else if (e.drop) { clip = 'jump'; dur = 0.38; lift = 0.3; } else if (e.push) { clip = 'push'; dur = 0.32; }
    if (fight) { clip = 'kick'; dur = 0.36; }
    this.call(t, () => { h.face(yaw); h.play(clip, dur, rest); if (e.who === 'hero') this.sound(clip === 'climb' || clip === 'toWall' || clip === 'mantle' ? 'climb' : fight ? 'whoosh' : 'step'); });
    this.job(t, dur * (fight ? 0.8 : 0.92), (k) => {
      let p = ease(k), q = p;
      if (clip === 'mantle') { q = Math.min(1, k * 1.7); q = ease(q); p = ease(Math.max(0, (k - 0.3) / 0.7)); } // up first, then in
      if (clip === 'offWall' || clip === 'overEdge') { p = ease(Math.min(1, k * 1.6)); q = k * k; }
      if (clip === 'jump') q = k * k;
      h.group.position.set(a.x + (b.x - a.x) * p, a.y + (b.y - a.y) * q + Math.sin(k * Math.PI) * lift, a.z + (b.z - a.z) * p);
      h.floor = Math.min(a.y, b.y);
    }, () => { h.floor = b.y; if (e.drop && e.who === 'hero') this.sound('land'); });
    longest(dur * 0.94);
  }
  crack(e, at) {
    const c = this.stone.parts.cracks[this.L.nodes[e.node].crack];
    if (e.state === 1) this.call(at, () => { c.less.visible = false; c.more.visible = true; c.root.position.y = c.node.z * H - 0.045; c.root.rotation.z = 0.02; this.sound('crack'); this.puff(c.root.position, 5); });
    else this.call(at + 0.05, () => { c.root.visible = false; this.sound('collapse'); this.fx.push(this.burst(c.root.position.clone(), [c.col, this.W.stone2, this.W.stone], 18, 0.8, 0.3)); });
  }
  burst(p, cols, n, power = 1, up = 1) { const s = new Shards(p, cols, n, power, up); this.group.add(s.group); return s; }
  puff(p, n) { this.fx.push(this.burst(p.clone(), [this.W.stone, this.W.stone2], n, 0.5, 0.5)); }
  flat(geo, col, op, y) { const m = new THREE.Mesh(geo, veil(col, op, { add: true })); m.renderOrder = 6; if (y !== undefined) m.position.y = y; return m; }
  ripple(p) { const b = this.busy; for (let i = 0; i < 3; i++) { const m = this.flat(new THREE.RingGeometry(0.93, 1, 24), C.gold, 0.7); m.rotation.x = -Math.PI / 2; m.position.copy(p); m.position.y += 0.06; m.scale.setScalar(0.01); this.group.add(m); this.job(i * 0.12, 0.9, (k) => { m.scale.setScalar(0.2 + k * 7); m.material.opacity = 0.7 * (1 - k); }, () => { this.group.remove(m); m.geometry.dispose(); }); } this.busy = b; }
  // a small diamond that pops up over a head
  mark(p, col) { const m = this.flat(new THREE.CircleGeometry(0.13, 4), col, 1); m.material.blending = THREE.NormalBlending; m.material.depthTest = false; m.renderOrder = 20; m.position.copy(p).add(v3(0, 1.0, 0)); m.quaternion.copy(this.stage.cam.quaternion); this.group.add(m); const y = m.position.y, b = this.busy; this.job(0, 0.7, (k) => { m.position.y = y + Math.sin(Math.min(1, k * 3) * Math.PI / 2) * 0.2; m.material.opacity = k < 0.6 ? 1 : (1 - k) / 0.4; }, () => { this.group.remove(m); m.geometry.dispose(); }); this.busy = b; }
  fireJet(e, t) {
    const L = this.L, j = L.jets[e.i], T = topo(L, this.sNext), k = [DX[j.dir], DY[j.dir]];
    let len = 0.7;
    for (const n of e.line) len = Math.max(len, Math.abs(T.X[n] - j.x) + Math.abs(T.Y[n] - j.y) + 0.45);
    this.call(t, () => {
      this.sound('jet');
      const g = new THREE.Group(); g.position.set(j.x, j.z * H + 0.24, j.y); g.rotation.y = YAW[j.dir]; this.group.add(g);
      const bits = [];
      for (let i = 0; i < len * 4; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.14 + Math.random() * 0.13, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, depthWrite: false })); m.renderOrder = 7; m.position.set((Math.random() - 0.5) * 0.16, (Math.random() - 0.5) * 0.12, 0.2); m.userData = { z: 0.25 + (i / (len * 4)) * (len - 0.2), up: 0.3 + Math.random() * 0.9, r: Math.random() * 5 }; g.add(m); bits.push(m); }
      const b = this.busy;
      this.job(0, 0.8, (q) => { for (const m of bits) { const u = m.userData, p = Math.min(1, q * 4.5); m.position.z = 0.2 + (u.z - 0.2) * p; m.position.y += q > 0.2 ? 0.01 * u.up : 0; m.rotation.x = u.r + q * 3; m.scale.setScalar(0.6 + q * 1.1); m.material.opacity = 0.8 * (1 - q) ** 1.3; } }, () => { this.group.remove(g); for (const m of bits) { m.geometry.dispose(); m.material.dispose(); } });
      this.busy = b;
    });
  }
  showJets(s) { this.L.jets.forEach((j, i) => { const c = s[this.L.O.CLOCK] % j.period; let left = (j.phase % j.period) - c; if (left <= 0) left += j.period; this.jets[i].pip(left - 1); }); }
  moveSurge(front, k) { const d = this.L.surge.dir, vert = d === 0 || d === 2, sgn = d === 1 || d === 2 ? 1 : -1, p = front + 0.45 * sgn - (1 - ease(k)) * sgn; this.surge.visible = true; if (vert) this.surge.position.z = p; else this.surge.position.x = p; }
  showSurge(s, now) { if (!this.L.surge) return; const f = surgeFront(this.L, s); if (f === null) { this.surge.visible = true; const sg = this.L.surge; this.moveSurge(sg.dir === 1 || sg.dir === 2 ? -3 - (sg.delay - s[this.L.O.SURGE]) : sg.from + 3 + (sg.delay - s[this.L.O.SURGE]), 1); } else this.moveSurge(f, 1); }

  // --- the Leviathan ----------------------------------------------------------
  showMark(s, now) {
    const L = this.L; if (!L.lev) return;
    const m = s[L.O.MARK], B = this.B, X = L.lev.lane === 'x';
    for (const c of [...this.lane.children]) { this.lane.remove(c); c.geometry.dispose(); c.material.dispose(); }
    const zs = topo(L, s);
    if (m >= 0) {
      const hot = s[L.O.LEVT] >= L.lev.period - 1;
      for (const n of L.nodes) { if (zs.dead[n.id] || n.pilTop || n.under || (X ? zs.X : zs.Y)[n.id] !== m) continue; const p = place(L, zs, n.id); const g = new THREE.PlaneGeometry(0.92, 0.92); if (n.surf === FLOOR) { g.rotateX(-Math.PI / 2); p.y += 0.03; } else if (n.surf === 1) { g.rotateY(Math.PI / 2); p.x += 0.06; } else p.z += 0.06; const q = new THREE.Mesh(g, veil(hot ? C.red : C.orange, hot ? 0.62 : 0.42)); q.position.copy(p); q.renderOrder = 5; this.lane.add(q); }
    }
    const v = this.lev, far = X ? [m >= 0 ? m : (B.x0 + B.x1) / 2, B.y0 - 2.6] : [B.x0 - 2.6, m >= 0 ? m : (B.y0 + B.y1) / 2];
    const [x, z] = far, k = X ? [0, 1] : [1, 0], top = Math.max(...B.nodes.map((n) => n[2])) * H;
    const low = m < 0;
    v.look.set(k[0], -0.35, k[1]).normalize(); v.openTo = m >= 0 ? (s[L.O.LEVT] >= L.lev.period - 1 ? 0.75 : 0.35) : 0.08;
    v.aim([x - k[0] * 3.4 + (X ? 1.4 : 0), -7, z - k[1] * 3.4 + (X ? 0 : 1.4)], [x - k[0] * 2.6, -1, z - k[1] * 2.6], [x - k[0] * 1.9, top + (low ? 1.6 : 2.9), z - k[1] * 1.9], [x, top + (low ? 0.9 : 1.75), z], now ? 99 : 4.2);
  }
  strike(lane, t) {
    const v = this.lev, B = this.B, X = this.L.lev.lane === 'x', top = Math.max(...B.nodes.map((n) => n[2])) * H;
    const P = (a, y) => (X ? [lane, y, a] : [a, y, lane]), a0 = X ? B.y0 : B.x0, a1 = X ? B.y1 : B.x1;
    const f = B.nodes.filter((n) => (X ? n[0] : n[1]) === lane), low = f.length ? Math.min(...f.map((n) => n[2])) * H : 0;
    this.call(t, () => { v.openTo = 1.0; v.aim(P(a0 - 5, -5), P(a0 - 3, top + 2.4), P(a0 - 0.5, top + 1.9), P(a1 - 0.3, low + 0.55), 15); v.look.set(X ? 0 : 1, -0.3, X ? 1 : 0).normalize(); this.sound('roar'); });
    this.call(t + 0.2, () => { v.openTo = 0.05; this.stage.shake = 1; this.sound('slam'); for (let i = 0; i < f.length; i += 1) this.puff(v3(f[i][0], f[i][2] * H, f[i][1]), 5); });
    this.call(t + 0.62, () => this.showMark(this.s));
  }

  dieAnim(e, at) {
    const h = e.who === 'echo' ? this.echo : this.hero, o = e.who === 'echo' ? this.hero : null;
    this.call(at, () => {
      this.sound('die');
      if (e.cause === 'fall' || (e.cause === 'echo' && e.by < 0 && h.loop === 'falling')) return;
      if (e.cause === 'water') { h.play('fall', 0.6, 'falling'); const y = h.group.position.y; this.job(0, 0.7, (k) => { h.group.position.y = y - k * k * 1.6; }); this.fx.push(this.burst(h.group.position.clone(), [this.W.water, C.white], 14, 0.8)); return; }
      h.play('hurt', 0.55, 'down'); this.stage.shake = Math.max(this.stage.shake, 0.5);
      if (e.cause === 'surge') { this.fx.push(this.burst(h.group.position.clone(), [this.W.water, C.white], 22, 1.4)); }
    });
    if (o) this.call(at + 0.25, () => o.play('hurt', 0.55, 'down'));
    this.job(at + 0.5, 0.35, (k) => { h.mat.uniforms.uFade.value = 1 - k; h.scarf.mesh.visible = k < 0.7; if (o) o.mat.uniforms.uFade.value = 1 - k; }, () => { h.mat.uniforms.uFade.value = 0; });
  }
  revive() { for (const h of [this.hero, this.echo]) if (h) { h.mat.uniforms.uFade.value = 1; h.scarf.mesh.visible = true; h.scarf.fresh = true; } }

  // --- small helps for the player ---------------------------------------------
  // dots on the nodes she could go to, arrows for a bell, lines for a throw
  showHelp(moves, s) {
    this.hideHelp();
    const T = topo(this.L, s);
    for (const m of moves) {
      if (m.a < 4) continue;
      if (m.a === 4) { const p = this.hero.group.position; const r = this.flat(new THREE.RingGeometry(0.5, 0.57, 4, 1, Math.PI / 4), C.orange, 0.95); r.material.blending = THREE.NormalBlending; r.rotation.x = -Math.PI / 2; r.position.set(p.x, p.y + 0.03, p.z); this.group.add(r); this.arrows.push(r); }
      else { const i = m.hit, p = place(this.L, T, s[this.L.O.A + i * 3]); const r = this.flat(new THREE.RingGeometry(0.5, 0.6, 4, 1, Math.PI / 4), C.white, 1); r.rotation.x = -Math.PI / 2; r.position.copy(p); r.position.y += 0.05; this.group.add(r); this.arrows.push(r); }
    }
    if (this.L.nodes[s[this.L.O.HERO]].act?.type === 'bell') this.L.actors.forEach((a, i) => { const n = s[this.L.O.A + i * 3]; if (n < 0 || a.type === 'M') return; const d = facingTo(T, n, s[this.L.O.HERO], s[this.L.O.A + i * 3 + 1]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.09, 0.04, 0.44, 0.09, 0.04, 0.44, 0, 0.04, 0.6], 3)); const m = new THREE.Mesh(g, veil(C.gold, 1)); m.renderOrder = 6; m.position.copy(place(this.L, T, n)); m.quaternion.copy(this.basis(n, d)); this.group.add(m); this.arrows.push(m); });
  }
  hideHelp() { for (const m of this.arrows) { this.group.remove(m); m.geometry.dispose(); m.material.dispose(); } this.arrows = []; }
  hint(a, s) { // one glowing step
    const T = topo(this.L, s), n = s[this.L.O.HERO], t = a < 4 ? T.link[n * 4 + a] : n, p = place(this.L, T, t), m = this.L.nodes[t];
    const g = new THREE.CircleGeometry(0.4, 4, Math.PI / 4), q = this.flat(g, C.exit, 1); q.material.blending = THREE.NormalBlending; q.renderOrder = 9;
    if (m.surf === FLOOR) q.rotation.x = -Math.PI / 2; else if (m.surf === 1) q.rotation.y = Math.PI / 2;
    q.position.copy(p).add(m.surf === FLOOR ? v3(0, 0.05, 0) : m.surf === 1 ? v3(0.07, 0, 0) : v3(0, 0, 0.07)); this.group.add(q);
    const b = this.busy; this.job(0, 1.5, (k) => { q.scale.setScalar(0.7 + 0.35 * Math.abs(Math.sin(k * Math.PI * 3))); q.material.opacity = 0.9 * (1 - k * k); }, () => { this.group.remove(q); g.dispose(); }); this.busy = b;
  }

  get idle() { return this.t >= this.busy && !this.jobs.some((j) => j.at + j.dur <= this.busy + 1e-6); }
  update(dt) {
    this.t += dt;
    const list = this.jobs; let more = true;
    while (more) { // jobs may add jobs; run in order of their start
      more = false;
      for (const j of [...this.jobs].sort((a, b) => a.at - b.at)) {
        if (this.t < j.at || !this.jobs.includes(j)) continue;
        const k = j.dur ? Math.min(1, (this.t - j.at) / j.dur) : 1;
        if (j.fn) j.fn(k);
        if (k >= 1) { this.jobs.splice(this.jobs.indexOf(j), 1); j.end?.(); }
      }
    }
    this.hero.update(dt); this.echo?.update(dt);
    for (const c of this.actors) if (c.group.visible) c.update(dt);
    const e = 1 - Math.exp(-dt * 12), s = this.s, O = this.L.O;
    for (const l of this.levers) l.set((this.sNext || s)[O.G + l.g], e);
    for (const v of this.valves) v.set((this.sNext || s)[O.WATER], e * 0.6);
    for (const p of this.plates) p.set(s[O.GP + p.p.g], e);
    for (const b of this.bells) b.update(dt);
    for (const k of this.keys) k.update(dt);
    for (const c of this.chains) c.update(dt);
    this.exit.update(dt); this.lev?.update(dt); this.find?.update(dt);
    for (const r of this.stone.parts.rafts) r.root.rotation.z = Math.sin(this.t * 1.3 + r.node.x) * 0.012;
    for (const a of this.arrows) a.scale.setScalar(1 + Math.sin(this.t * 5) * 0.05);
    this.fx = this.fx.filter((f) => { const on = f.update(dt); if (!on) { this.group.remove(f.group); f.dispose(); } return on; });
  }
  dispose() {
    this.stage.scene.remove(this.group);
    this.group.traverse((m) => { if (m.geometry) m.geometry.dispose(); });
    this.hero.dispose(); this.echo?.dispose(); this.actors.forEach((c) => c.dispose()); this.lev?.dispose(); this.fx.forEach((f) => f.dispose());
  }
}
