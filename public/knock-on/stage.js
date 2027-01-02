// Draws the board and plays runs. Every pose is a function of the beat counter, so rewinding is just running it backwards.
import * as THREE from './three.min.js';
import { DIRS, compile, run } from './engine.js';
import { H, T, makeObject, makeDomino, makeFish, makeChunk, roundBox, paint, studio } from './pieces.js';
import { settle } from './contact.js';

const yawOf = d => Math.atan2(DIRS[d][0], DIRS[d][1]);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const FULL = Math.PI / 2;
const ANY = new Set(['m', 'r', 'D', 'k', 'b']); // fall whichever way they are hit
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function standYaw(k, r) {
  if (k === 'c') return r & 1 ? Math.PI / 4 : Math.PI * .75;
  if (k === 's') return r & 1 ? Math.PI * .75 : Math.PI / 4;
  if (k === 'y') return r & 1 ? FULL : 0;
  if (k === 'S' || k === 'W') return yawOf(r);
  return r & 1 ? 0 : FULL;
}
/** Turn `from` by whole half-turns until it is the closest match to `to`: the pieces look the same from both sides. */
const nearYaw = (from, to) => { while (from - to > FULL + .01) from -= Math.PI; while (to - from > FULL + .01) from += Math.PI; return from; };

const pill = (w, h) => { const s = new THREE.Shape(), r = h / 2, x = w / 2 - r; s.absarc(x, 0, r, -FULL, FULL); s.absarc(-x, 0, r, FULL, FULL * 3); return s; };
const light = (scene, renderer) => { scene.environment = studio(renderer); scene.environmentIntensity = .55; scene.add(new THREE.HemisphereLight(0xffffff, 0xd8c8e0, .75)); };

export class Stage {
  constructor(canvas) {
    this.canvas = canvas;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene();
    this.cam = new THREE.OrthographicCamera(-5, 5, 5, -5, .1, 100);
    light(this.scene, r);
    // Lit once into the graphics memory, so again when a phone took that back.
    canvas.addEventListener('webglcontextrestored', () => { this.scene.environment = studio(r); });
    const sun = this.sun = new THREE.DirectionalLight(0xfff4e6, 2.1);
    sun.position.set(-7, 13, 5.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 4; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
    this.scene.add(sun, sun.target);
    this.world = new THREE.Group(); this.fx = new THREE.Group(); this.marks = new THREE.Group();
    this.scene.add(this.world, this.fx, this.marks);
    this.objs = new Map(); this.bits = []; this.now = 0; this.mode = 'edit'; this.zoom = 1; this.pan = new THREE.Vector2(); this.pad = { top: 80, bottom: 150, left: 0, right: 0 };
    this.ray = new THREE.Raycaster(); this.clock = performance.now(); this.beat = .2; this.speed = 1; this.time = 0;
    this.sound = () => {};
    new ResizeObserver(() => this.fit()).observe(canvas);
    const loop = t => { this.frame(Math.min(.05, (t - this.clock) / 1000)); this.clock = t; requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  // ---------- board ----------
  load(level, theme) {
    this.level = level; this.theme = theme; this.C = compile(level);
    this.world.clear(); this.clearFx(); this.objs.clear(); this.mode = 'edit'; this.now = 0; this.string = null; this.ghostObj = null; this.cursorMesh = null;
    const { w, h, kind, rot } = this.C;
    this.cx = (w - 1) / 2; this.cz = (h - 1) / 2;
    const floor = (x, y) => x >= 0 && y >= 0 && x < w && y < h && kind[y * w + x] !== ' ';
    // separate rounded tiles, held together by a darker plate underneath
    const tile = this._tile ??= roundBox(.955, .955, .2, .13).clone().rotateX(-FULL), plate = new THREE.BoxGeometry(1, .1, 1), M = new THREE.Matrix4();
    const cells = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (floor(x, y)) cells.push([x, y]);
    const tiles = new THREE.InstancedMesh(tile, new THREE.MeshStandardMaterial({ roughness: .62 }), cells.length), under = new THREE.InstancedMesh(plate, paint(theme.side, .7), cells.length);
    const board = new THREE.Color(theme.board), alt = board.clone().offsetHSL(0, -.02, .085);
    cells.forEach(([x, y], i) => { const p = this.pos(x, y); tiles.setMatrixAt(i, M.makeTranslation(p.x, -.1, p.z)); tiles.setColorAt(i, (x + y) % 2 ? alt : board); under.setMatrixAt(i, M.makeTranslation(p.x, -.2, p.z)); });
    tiles.castShadow = tiles.receiveShadow = under.castShadow = true; this.world.add(under, tiles);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-FULL), new THREE.ShadowMaterial({ color: new THREE.Color(theme.side), opacity: .3, depthWrite: false }));
    ground.position.y = -.85; ground.receiveShadow = true; this.world.add(ground);
    const arrow = this.floorArrow([[-.2, 0], [.16, 0]], [[.16, 0, 0]], 0xffffff); const s = this.C.start, sp = this.pos(s.x, s.y);
    arrow.position.set(sp.x + DIRS[s.d][0] * .62, .012, sp.z + DIRS[s.d][1] * .62); arrow.rotation.y = -s.d * FULL; this.world.add(arrow);

    // Pieces that fall any way are drawn facing the way the answer hits them, like a tidy builder would set them.
    const face = {}; if (level.sol) for (const e of run(this.C, level.sol).log) if (e.d != null && !(e.y * w + e.x in face) && 'fall roll fuse doze locked early'.includes(e.e)) face[e.y * w + e.x] = e.d;
    for (let i = 0; i < kind.length; i++) if (!' ._'.includes(kind[i])) {
      const x = i % w, y = (i / w) | 0, any = ANY.has(kind[i]) || kind[i] === 'G';
      this.add(x, y, kind[i], rot[i], true, any ? yawOf(face[i] ?? 0) : null);
    }
    const reach = Math.hypot(w, h) / 2 + 2.6, sc = this.sun.shadow.camera;
    sc.left = sc.bottom = -reach; sc.right = sc.top = reach; sc.near = 1; sc.far = 40; sc.updateProjectionMatrix();
    this.zoom = 1; this.pan.set(0, 0); this.fit(); this.intro = 0;
  }
  pos(x, y) { return new THREE.Vector3(x - this.cx, 0, y - this.cz); }

  add(x, y, k, r, fixed, yaw = null) {
    const root = new THREE.Group(), tip = new THREE.Group(), model = makeObject(k, x * 5 + y * 3 + 1, r, this.theme), o = { x, y, k, r, fixed, root, tip, model, t: model.userData.t ?? 0, h: model.userData.h ?? .6 };
    o.yaw = yaw ?? ('oB#%'.includes(k) ? 0 : standYaw(k, r)); o.shownYaw = o.yaw; o.drop = fixed ? 0 : 1; o.pop = 0; o.phase = Math.random() * 9;
    tip.position.z = o.t / 2; model.position.z = -o.t / 2; tip.add(model); root.add(tip); root.position.copy(this.pos(x, y));
    if (fixed && !'oB#%'.includes(k)) this.studs(root, k === 'W' ? .47 : .41);
    this.world.add(root); this.objs.set(y * this.C.w + x, o);
    return o;
  }
  studs(root, s) { // a dark plate set into the tile: this piece cannot be moved
    const m = new THREE.Mesh(this[`_socket${s}`] ??= roundBox(s * 2, s * 2, .02, .1).clone().rotateX(-FULL), paint(this.theme.side, .8)); m.receiveShadow = true; m.position.y = -.004;
    root.userData.studs = m; root.add(m);
  }

  /** Make the movable pieces match `placed`. */
  setPlaced(placed) {
    const want = new Map(placed.map(p => [p[1] * this.C.w + p[0], p]));
    for (const [i, o] of [...this.objs]) if (!o.fixed) { const p = want.get(i); if (!p || p[2] !== o.k) { this.world.remove(o.root); this.objs.delete(i); } }
    for (const [i, p] of want) {
      const o = this.objs.get(i);
      if (!o) this.add(p[0], p[1], p[2], p[3], false);
      else if (o.r !== p[3]) { o.r = p[3]; o.yaw = standYaw(o.k, o.r); }
    }
    this.clearMarks(); this.tie();
  }
  tie() { // the string between two tin phones
    if (this.string) this.world.remove(this.string);
    this.string = null;
    const r = [...this.objs.values()].filter(o => o.k === 'r'); if (r.length < 2) return;
    const a = this.pos(r[0].x, r[0].y).setY(H + .1), b = this.pos(r[1].x, r[1].y).setY(H + .1), mid = a.clone().lerp(b, .5); mid.y -= .32;
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    this.string = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, .017, 6), paint(0xfff6e6, .6));
    this.string.userData.curve = curve; this.world.add(this.string);
  }

  floorArrow(pts, heads, color) { // a dotted trail that ends in an open chevron
    const g = new THREE.Group(), m = this[`_arrow${color}`] ??= new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }), dot = this._dot ??= new THREE.CircleGeometry(.038, 16).rotateX(-FULL), bar = this._bar ??= new THREE.ShapeGeometry(pill(.2, .065)).rotateX(-FULL);
    for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / .14)); for (let q = i > 1 ? 1 : 0; q < n; q++) { const d = new THREE.Mesh(dot, m); d.position.set(lerp(a[0], b[0], q / n), 0, lerp(a[1], b[1], q / n)); g.add(d); } }
    for (const [x, y, ang] of heads) { const t = new THREE.Group(); for (const s of [1, -1]) { const q = new THREE.Mesh(bar, m); q.rotation.y = s * .75; q.position.set(-.065, 0, s * .062); t.add(q); } t.position.set(x, 0, y); t.rotation.y = -ang; g.add(t); }
    return g;
  }
  /** Arrows on the floor that show what a piece does, in every direction it accepts. */
  hintArrows(k, r) {
    const P = Math.PI, h = FULL, c = 0xffffff, g = new THREE.Group(), A = (p, q) => g.add(this.floorArrow(p, q, c));
    const ax = r & 1 ? 1 : 0;
    if (k === 'c') { const q = r & 1 ? [[[-.7, 0], [0, 0], [0, -.7]], [[.7, 0], [0, 0], [0, .7]]] : [[[-.7, 0], [0, 0], [0, .7]], [[.7, 0], [0, 0], [0, -.7]]]; for (const p of q) A(p, [[...p[0], p[0][0] < 0 ? P : 0], [...p[2], p[2][1] < 0 ? -h : h]]); }
    else if (k === 's') { const s = r & 1 ? -1 : 1; A([[-.75, -.75 * s], [.75, .75 * s]], [[.75, .75 * s, Math.atan2(s, 1)], [-.75, -.75 * s, Math.atan2(-s, -1)]]); }
    else if (k === 'y') ax ? A([[-.75, 0], [.75, 0]], [[.75, 0, 0], [-.75, 0, P]]) : A([[0, -.75], [0, .75]], [[0, .75, h], [0, -.75, -h]]);
    else if ('dthzKp'.includes(k)) { const L = k === 't' ? 1.75 : .75; ax ? A([[0, -L], [0, L]], [[0, L, h], [0, -L, -h]]) : A([[-L, 0], [L, 0]], [[L, 0, 0], [-L, 0, P]]); }
    else if (k === 'b') { A([[-.7, 0], [.7, 0]], [[.7, 0, 0], [-.7, 0, P]]); A([[0, -.7], [0, .7]], [[0, .7, h], [0, -.7, -h]]); }
    return g;
  }

  // ---------- camera ----------
  fit() {
    const W = this.canvas.clientWidth, Hh = this.canvas.clientHeight; if (!W || !Hh) return;
    this.renderer.setSize(W, Hh, false);
    if (!this.C) return;
    const { w, h, kind } = this.C, pad = this.pad, fw = Math.max(80, W - pad.left - pad.right - 28), fh = Math.max(80, Hh - pad.top - pad.bottom);
    let best = null;
    for (const az of [-28, -62]) {
      const A = az * Math.PI / 180, E = 41 * Math.PI / 180, right = new THREE.Vector3(Math.cos(A), 0, -Math.sin(A)), dir = new THREE.Vector3(Math.sin(A) * Math.cos(E), Math.sin(E), Math.cos(A) * Math.cos(E)), up = new THREE.Vector3().crossVectors(dir, right);
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (kind[y * w + x] !== ' ') for (const [a, b, c] of [[-.55, -.55, -.35], [.55, -.55, -.35], [-.55, .55, -.35], [.55, .55, -.35], [0, 0, 1.15]]) { const p = this.pos(x + a, y + b).setY(c), px = p.dot(right), py = p.dot(up); x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
      const s = Math.min(fw / (x1 - x0), fh / (y1 - y0), 118);
      if (!best || s > best.s * 1.12) best = { s, right, up, dir, mx: (x0 + x1) / 2, my: (y0 + y1) / 2 };
    }
    this.view = best; this.W = W; this.Hh = Hh; this.applyCam();
  }
  applyCam() {
    const v = this.view; if (!v) return;
    const s = v.s * this.zoom, W = this.W, Hh = this.Hh, pad = this.pad;
    const cx = v.mx + this.pan.x, cy = v.my + this.pan.y, sx = (pad.left - pad.right) / 2, sy = (pad.bottom - pad.top) / 2; // px the free area sits off center
    const c = this.cam; c.left = -W / 2 / s; c.right = W / 2 / s; c.top = Hh / 2 / s; c.bottom = -Hh / 2 / s;
    c.position.copy(v.dir).multiplyScalar(40).addScaledVector(v.right, cx - sx / s).addScaledVector(v.up, cy - sy / s);
    c.up.set(0, 1, 0); c.lookAt(c.position.clone().sub(v.dir)); c.updateProjectionMatrix(); c.updateMatrixWorld();
  }
  screenOf(x, y, up = 0) { const p = this.pos(x, y).setY(up).project(this.cam), r = this.canvas.getBoundingClientRect(); return [r.left + (p.x + 1) / 2 * r.width, r.top + (1 - p.y) / 2 * r.height]; }
  aim(px, py) { const r = this.canvas.getBoundingClientRect(); this.ray.setFromCamera(new THREE.Vector2((px - r.left) / r.width * 2 - 1, 1 - (py - r.top) / r.height * 2), this.cam); }
  cellAt(px, py) {
    this.aim(px, py); const p = new THREE.Vector3(); if (!this.ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p)) return null;
    const x = Math.round(p.x + this.cx), y = Math.round(p.z + this.cz), { w, h, kind } = this.C;
    return x < 0 || y < 0 || x >= w || y >= h ? null : { x, y, k: kind[y * w + x] };
  }
  /** The piece under the pointer. Falls back to the square under it. */
  pick(px, py) {
    this.aim(px, py);
    let best = null;
    for (const o of this.objs.values()) { const hit = this.ray.intersectObject(o.model, true)[0]; if (hit && (!best || hit.distance < best.d)) best = { d: hit.distance, o }; }
    if (best) return best.o;
    const c = this.cellAt(px, py); return c && this.objs.get(c.y * this.C.w + c.x) || null;
  }

  // ---------- dragging ----------
  ghost(k, r, cell, ok, free, swap) {
    if (this.ghostObj && (!k || this.ghostObj.k !== k)) { this.world.remove(this.ghostObj.g); this.ghostObj = null; }
    if (!k) return;
    if (!this.ghostObj) {
      const g = new THREE.Group(), m = makeDomino(k, 3), tile = new THREE.Mesh(this._glow ??= roundBox(.9, .9, .012, .12).clone().rotateX(-FULL), new THREE.MeshBasicMaterial({ transparent: true, opacity: .5 }));
      tile.position.y = .008; g.add(m, tile); this.world.add(g); this.ghostObj = { k, g, m, tile, yaw: standYaw(k, r), r: null, y: .5 };
    }
    const G = this.ghostObj; G.ok = ok; G.to = cell ? this.pos(cell.x, cell.y) : free; if (!G.placed) { G.g.position.copy(G.to); G.placed = true; }
    G.tile.visible = !!cell; G.tile.material.color.set(!ok ? 0xff3b2f : swap ? 0xffcf3a : 0xffffff); G.tile.material.opacity = swap ? .9 : .5;
    if (G.r !== r) { G.r = r; if (G.arrows) G.g.remove(G.arrows); G.arrows = this.hintArrows(k, r); G.arrows.position.y = .014; G.g.add(G.arrows); G.want = standYaw(k, r); }
    G.arrows.visible = !!cell && ok;
  }
  worldAt(px, py) { this.aim(px, py); const p = new THREE.Vector3(); this.ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p); return p; }
  /** While a piece is held over another one, show where that one would go: to square `to`, or up and off to the tray. */
  makeWay(o, to) {
    if (this.moved && this.moved !== o) this.moved.shift = null;
    this.moved = o; if (o) o.shift = to ? { x: to[0] - o.x, y: to[1] - o.y, up: 0 } : { x: 0, y: 0, up: 1.05 };
  }
  /** The movable piece whose body is under the pointer, near enough to its foot to mean "this square". */
  bodyAt(px, py) {
    this.aim(px, py); const p = new THREE.Vector3(); if (!this.ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -.28), p)) return null;
    const x = Math.round(p.x + this.cx), y = Math.round(p.z + this.cz); return x < 0 || y < 0 || x >= this.C.w || y >= this.C.h ? null : { x, y, k: this.C.kind[y * this.C.w + x] };
  }
  hideDuringDrag(o, hide) { o.root.visible = !hide; if (this.string && o.k === 'r') this.string.visible = !hide; }
  select(o) { if (this.sel) { this.world.remove(this.sel); this.sel = null; } if (!o) return; const g = this.sel = this.hintArrows(o.k, o.r); g.position.copy(this.pos(o.x, o.y)).setY(.014); this.world.add(g); }
  cursor(c) {
    if (!this.cursorMesh) { const s = new THREE.Shape([[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]].map(p => new THREE.Vector2(...p))); s.holes.push(new THREE.Path([[-.4, -.4], [-.4, .4], [.4, .4], [.4, -.4]].map(p => new THREE.Vector2(...p)))); this.cursorMesh = new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(-FULL), new THREE.MeshBasicMaterial({ color: 0xffffff })); this.world.add(this.cursorMesh); }
    this.cursorMesh.visible = !!c; if (c) this.cursorMesh.position.copy(this.pos(c.x, c.y)).setY(.02);
  }

  // ---------- playing a run ----------
  play(result, done) {
    this.clearMarks(); this.clearFx(); this.select(null);
    const w = this.C.w, id = (x, y) => y * w + x, stop = {}, over = {};
    for (const o of this.objs.values()) { o.script = null; }
    for (const e of result.log) if (e.src) {
      const s = id(...e.src);
      if (e.e === 'over') over[s] = true;
      else stop[s] ??= []; if (e.e !== 'over') stop[s].push(e);
    }
    const isVoid = (x, y) => { const { h, kind } = this.C; return x < 0 || y < 0 || x >= w || y >= h || kind[id(x, y)] === ' '; };
    const S = o => o.script ??= { path: [] };
    for (const e of result.log) {
      const o = this.objs.get(id(e.x, e.y));
      if (e.e === 'copy' && o) { const s = S(o); s.copy = e.t; s.form = e.k; }
      if (e.e === 'doze' && o) S(o).doze = e.t;
      if (e.e === 'fuse' && o) { S(o).fuse = e.t; }
      if (e.e === 'boom' && o) S(o).boom = e.t;
      if (e.e === 'ring' && o) S(o).ring = e.t;
      if (e.e === 'break' && o) S(o).gone = e.t;
      if (e.e === 'smash' && o) S(o).gone = e.t;
      if ((e.e === 'locked' || e.e === 'early' || e.e === 'side' || e.e === 'shove') && o) (S(o).nudge ??= []).push([e.t, e.d]);
      if (e.e === 'roll' && o) { const s = S(o); s.roll = e.t; s.d = e.d; }
      if ('glide plunge park'.includes(e.e)) { const r = this.objs.get(id(e.ox, e.oy)); if (r) S(r).path.push([e.t, e.e, e.x, e.y]); }
      if (e.e === 'fall' && o) {
        const s = S(o); s.fall = e.t; s.d = e.d; s.kind = e.k;
        const v = e.slant ?? DIRS[e.out ?? e.d], k = e.k, hits = stop[id(e.x, e.y)] ?? [], first = hits[0], tall = k === 't';
        s.yawTo = Math.atan2(v[0], v[1]); s.limit = FULL;
        const near = first && first.x === e.x + v[0] && first.y === e.y + v[1], what = first && this.objs.get(id(first.x, first.y))?.k;
        if (k !== 'y' && first && first.e !== 'over') {
          if (first.e === 'block' || (first.e === 'shove' && !result.log.some(z => z.e === 'fall' && z.x === first.x && z.y === first.y && z.t === first.t))) s.limit = 1.25;
          if (first.e === 'locked' || first.e === 'early') s.limit = 1.25;
          if (first.e === 'side') s.limit = 1.25;
          if (first.e === 'ring') s.limit = 1.25;
          if (tall && first.e !== 'lost' && first.e !== 'miss') s.limit = 1.4;
          if (first.e === 'bridge') s.limit = FULL;
        }
        if (over[id(e.x, e.y)]) s.limit = Math.min(s.limit, 1.4);
        s.plunge = isVoid(e.x + v[0], e.y + v[1]) && !(k === 'p' && first?.e === 'bridge') && !(tall && !isVoid(e.x + v[0] * 2, e.y + v[1] * 2)) && k !== 'y';
        s.plungeY = k === 'y' ? [1, 3].map(q => { const [a, b] = DIRS[(e.d + q) & 3]; return isVoid(e.x + a, e.y + b); }) : null;
        s.what = what;
        const ways = k === 'y' ? [1, 3].map(q => DIRS[(e.d + q) & 3]) : [v]; // everything in its path that it can knock
        s.hits = new Set([...ways.flatMap(([a, b]) => tall ? [[a, b], [a * 2, b * 2]] : [[a, b]]).map(([a, b]) => this.C && e.x + a >= 0 && e.x + a < w ? this.objs.get(id(e.x + a, e.y + b)) : null), ...hits.map(q => this.objs.get(id(q.x, q.y)))].filter(Boolean));
      }
      if (e.e === 'unlock') for (const q of this.objs.values()) if (q.k === 'D') S(q).unlock = e.t;
    }
    this.result = result; this.mode = 'play'; this.now = -.35; this.fired = 0; this.speed = 1;
    this.end = result.ticks + (result.win ? 2.2 : 2.6); this.done = done;
    this.queue = result.log.slice().sort((a, b) => a.t - b.t);
  }
  rewind(done) { this.mode = 'rewind'; this.done = done; this.clearFx(); this.sound('rewind'); }

  pose(o, now, dt) {
    const s = o.script, base = o.root;
    if (o.k === 'o') { const f = o.model.userData.fish; if (f) { const a = this.time * 1.3 + o.phase; f.position.x = Math.cos(a) * .13; f.position.z = Math.sin(a) * .13; f.rotation.y = -a - FULL; } }
    let y = 0, phi = 0, yaw = o.shownYaw, scale = 1, px = 0, pz = 0, jx = 0, jz = 0;
    if (o.drop > 0) { o.drop = Math.max(0, o.drop - dt * 6); y = o.drop * o.drop * .8; if (o.drop === 0) o.pop = 1; }
    if (o.pop > 0) { o.pop = Math.max(0, o.pop - dt * 5); }
    if (Math.abs(o.shownYaw - o.yaw) > .001) { o.shownYaw = nearYaw(o.shownYaw, o.yaw); o.shownYaw = lerp(o.shownYaw, o.yaw, 1 - Math.exp(-dt * 18)); yaw = o.shownYaw; }
    let form = o.k; if (s?.copy != null && now >= s.copy && s.form !== 'd') form = s.form;
    this.setForm(o, form);
    const m = o.model.userData;
    if (m.lock) m.lock.visible = !(s?.unlock != null && now >= s.unlock);
    if (o.k === 'B') { const r = s?.ring != null ? now - s.ring : -1, a = r >= 0 ? Math.exp(-r * .55) : 0; m.dome.rotation.z = Math.sin(r * 14) * .1 * a; const press = r >= 0 ? .07 * Math.exp(-r * 2) : 0; m.knob.position.y = .54 - press; m.cap.position.y = .63 - press; }
    if (s && now >= 0) {
      if (s.nudge) for (const [t, d] of s.nudge) { const q = now - t; if (q > 0 && q < 3) { const a = Math.sin(q * 9) * Math.exp(-q * 2) * .05; jx += DIRS[d][0] * a; jz += DIRS[d][1] * a; } }
      if (s.gone != null && now >= s.gone) scale = 0;
      if (s.fuse != null && now >= s.fuse) { const q = now - s.fuse; if (q >= 1) scale = 0; else { scale = 1 + q * q * .3; jx += Math.sin(q * 60) * .015; } }
      if (s.doze != null && now >= s.doze && !(now >= s.fall)) { const q = now - s.doze; jx = 0; phi = Math.sin(q * 5) * .07; yaw = yawOf(s.d ?? 0); }
      if (s.roll != null && now >= s.roll) {
        const D = yawOf(s.d); yaw = lerp(nearYaw(o.yaw, D), D, clamp((now - s.roll) * 3));
        let at = [o.x, o.y], from = s.roll; phi = -.14 * clamp((now - s.roll) * 3);
        for (const [t, e, x, yy] of s.path) {
          const q = clamp(now - (t - 1)); if (now < t - 1) break;
          if (e === 'glide') { px = lerp(at[0], x, q) - o.x; pz = lerp(at[1], yy, q) - o.y; at = [x, yy]; }
          else if (e === 'park') { const f = .56 * (q < 1 ? q : 1); px = at[0] - o.x + DIRS[s.d][0] * f; pz = at[1] - o.y + DIRS[s.d][1] * f; if (now >= t) phi = .1 * Math.exp(-(now - t) * 2) * Math.cos((now - t) * 6); }
          else { px = lerp(at[0], x, q) - o.x; pz = lerp(at[1], yy, q) - o.y; if (now > t - .3) { const f = now - t + .3; phi = f * .9; y = -f * f * 1.6; scale = clamp(1.25 - f * .42); } }
        }
      }
      if (s.fall != null && now >= s.fall) {
        const q = now - s.fall, meet = o.k === 'W' ? .55 : s.kind === 't' ? .75 : .92, lim = s.limit ?? FULL;
        let a = q < 1 ? meet * Math.pow(q, 1.7) : meet + (FULL - meet) * Math.pow(clamp((q - 1) / .7), 1.3) + (s.kind === 't' ? 0 : 0);
        if (s.kind === 't') { a = q < 1 ? 1.18 * Math.pow(q, 1.6) : 1.18 + (FULL - 1.18) * clamp((q - 1) / .5); if (lim < .7) a = q * lim; }
        if (a >= lim) { const over = s.kind === 't' ? q - .9 : q - 1; a = lim - (lim < FULL ? Math.abs(Math.sin(over * 5)) * .07 * Math.exp(-Math.max(0, over) * 2.2) : Math.abs(Math.sin(Math.max(0, q - 1.7) * 6)) * .06 * Math.exp(-Math.max(0, q - 1.7) * 4)); }
        yaw = s.kind === 'y' ? yawOf((s.d + 1) & 3) : lerp(nearYaw(yaw, s.yawTo), s.yawTo, clamp(q * 1.4));
        if (s.plunge && q > 1.45) { const f = q - 1.45; a = FULL + f * .8; y = -f * f * 1.5; scale = clamp(1.3 - f * .4); px += Math.sin(yaw) * f * .25; pz += Math.cos(yaw) * f * .25; }
        phi = a;
        if (s.kind === 'y' && m.halves) {
          phi = 0;
o.lean2 = [Math.min(a, FULL), Math.min(a, FULL)];
        }
      }
    }
    if (m.halves && !(s?.fall != null && now >= s.fall)) o.lean2 = [0, 0];
    if (m.proud && phi > 0) y += m.proud * Math.sin(Math.min(phi, FULL)); // a hammer lies on its head, which sticks out
    const squash = o.pop > 0 ? Math.sin(o.pop * Math.PI) * .1 : 0;
    const g = o.shift, e = 1 - Math.exp(-dt * 18); o.sx = lerp(o.sx ?? 0, g?.x ?? 0, e); o.sy = lerp(o.sy ?? 0, g?.y ?? 0, e); o.up = lerp(o.up ?? 0, g?.up ?? 0, e);
    base.position.set(o.x - this.cx + px + jx + o.sx, y + o.up + ((o.x * 3 + o.y * 5) % 7) * .0012, o.y - this.cz + pz + jz + o.sy); if (o.up > .01) scale *= 1 - o.up * .45;
    base.rotation.y = yaw; o.tip.rotation.x = phi; o.lean = phi; if (phi < 0) o.tip.position.y = 0;
    o.tip.visible = scale > .02; o.tip.scale.set(scale * (1 + squash), scale * (1 - squash), scale * (1 + squash));
    if (base.userData.studs) base.userData.studs.rotation.y = -yaw;
  }
  /** Parts that depend on the settled angle: the two halves of a splitter, and a hammer lying on its head. */
  finish(o, now) {
    const m = o.model.userData, s = o.script;
    if (m.halves) m.halves.forEach((hf, i) => { const sg = i ? -1 : 1, t2 = T * .31, k = o.lean2[i], q = s?.fall != null ? now - s.fall : 0; hf.rotation.x = sg * k; hf.position.set(0, Math.sin(k) * t2, sg * (T * .36 + t2 * (1 - Math.cos(k)))); if (s?.plungeY?.[i] && q > 1.45) hf.position.y -= (q - 1.45) ** 2 * 1.5; });
  }
  setForm(o, form) { // a parrot turns into the piece it is copying
    if ((o.form ?? o.k) === form) return;
    o.forms ??= { [o.k]: o.model }; o.forms[form] ??= makeDomino(form, 1);
    const m = o.forms[form]; o.tip.remove(o.model); o.model = m; o.form = form; o.t = m.userData.t; o.tip.position.z = o.t / 2; m.position.z = -o.t / 2; o.tip.add(m);
  }

  // ---------- effects ----------
  clearFx() { this.fx.clear(); this.bits = []; }
  clearMarks() { this.marks.clear(); }
  bit(mesh, x, y, z, vx, vy, vz, life, opt = {}) { mesh.position.set(x, y, z); this.fx.add(mesh); this.bits.push({ mesh, v: [vx, vy, vz], life, age: 0, spin: (Math.random() - .5) * 14, ...opt }); }
  confetti(x, z, n = 60) {
    const cols = [0xffcf3a, 0xff4d3d, 0x2a86f0, 0x2fae55, 0xf0659a, 0xff7d2e, 0xa44be0], g = this._cg ??= new THREE.PlaneGeometry(.13, .09);
    for (let i = 0; i < (reduced.matches ? 14 : n); i++) { const a = Math.random() * 7, s = .6 + Math.random() * 2.4; this.bit(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: cols[i % 7], side: THREE.DoubleSide })), x, .8, z, Math.cos(a) * s, 3 + Math.random() * 3.6, Math.sin(a) * s, 1.8 + Math.random(), { drag: 1.2, flutter: true }); }
  }
  ring(x, z, color, size = 1.6, y = .03) { const m = new THREE.Mesh(this._rg ??= new THREE.RingGeometry(.86, 1, 48).rotateX(-FULL), new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide, depthWrite: false })); this.bit(m, x, y, z, 0, 0, 0, .7, { grow: size, still: true }); }
  chunks(x, z, d, color, n, up = 2.4) { for (let i = 0; i < n; i++) this.bit(makeChunk(color, [.12, .18, .24][i % 3]), x + (Math.random() - .5) * .6, .15 + Math.random() * .4, z + (Math.random() - .5) * .6, (d == null ? 0 : DIRS[d][0] * 2.2) + (Math.random() - .5) * 2.6, up + Math.random() * 1.6, (d == null ? 0 : DIRS[d][1] * 2.2) + (Math.random() - .5) * 2.6, 1.5, { floor: .08 }); }
  dust(x, z) { if (reduced.matches) return; for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(this._dg ??= new THREE.SphereGeometry(.06, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .6 })); this.bit(m, x + (Math.random() - .5) * .5, .06, z + (Math.random() - .5) * .5, (Math.random() - .5) * .8, .5, (Math.random() - .5) * .8, .4, { still: false, fade: true, g: 0 }); } }

  fire(e) {
    const p = this.pos(e.x, e.y), snd = (n, v) => this.sound(n, v);
    switch (e.e) {
      case 'fall': snd(e.k === 'W' ? 'thud' : e.k === 't' ? 'tall' : 'clack', e.t); this.dust(p.x, p.z); break;
      case 'copy': snd('parrot'); this.ring(p.x, p.z, 0x2fae55, 1); break;
      case 'doze': snd('doze'); for (let i = 0; i < 2; i++) { const s = this.label('z', '#4b53cc'); s.scale.multiplyScalar(.7); this.bit(s, p.x + i * .15, 1 + i * .25, p.z, .25, .7, 0, .8, { g: 0 }); } break;
      case 'fuse': snd('fuse'); break;
      case 'boom': snd('boom'); this.ring(p.x, p.z, 0xffc935, 2.2, .3); this.ring(p.x, p.z, 0xff5a3c, 1.6, .35); this.chunks(p.x, p.z, null, 0x3d384d, 9, 3); this.shake = .22; break;
      case 'roll': snd('roll'); break;
      case 'park': snd('clack', e.t); break;
      case 'call': { snd('phone'); if (this.string) { const c = this.string.userData.curve, s = new THREE.Mesh(this._pg ??= new THREE.SphereGeometry(.1, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffe14d })); const flip = c.getPoint(0).distanceTo(p) > c.getPoint(1).distanceTo(p); this.bit(s, 0, 0, 0, 0, 0, 0, .24, { along: c, flip, still: true }); } break; }
      case 'unlock': snd('unlock'); for (const o of this.objs.values()) if (o.k === 'D') { const q = this.pos(o.x, o.y); this.chunks(q.x, q.z, null, 0xffc935, 5, 3); this.ring(q.x, q.z, 0xffffff, 1.1); } break;
      case 'smash': snd('smash'); this.chunks(p.x, p.z, e.d, 0xe0a06e, 12); this.shake = .12; break;
      case 'bridge': snd('thud'); break;
      case 'ring': snd('bell'); this.ring(p.x, p.z, 0xffffff, 1.9); this.ring(p.x, p.z, 0xffc935, 1.3); this.confetti(p.x, p.z); break;
      case 'break': {
        snd('glass'); this.ring(p.x, p.z, 0x9fe4ff, 1.2);
        for (let i = 0; i < 14; i++) this.bit(new THREE.Mesh(this._sg ??= new THREE.TetrahedronGeometry(.08), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xd8f4ff : 0x58c4f5 })), p.x, .35, p.z, (Math.random() - .5) * 4, 2 + Math.random() * 2, (Math.random() - .5) * 4, 1.6, { floor: .04 });
        const f = makeFish(); this.bit(f, p.x, .4, p.z, .3, 3, .3, 9, { floor: .09, flop: true }); break;
      }
      case 'shove': case 'locked': case 'early': case 'side': case 'block': snd('dull'); break;
      case 'plunge': case 'lost': snd('whoosh'); break;
    }
  }
  label(text, color, bg = null) {
    const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
    if (bg) { g.shadowColor = 'rgb(45 36 64 / .35)'; g.shadowBlur = 8; g.shadowOffsetY = 3; g.fillStyle = bg; g.beginPath(); g.arc(48, 46, 37, 0, 7); g.fill(); g.shadowColor = 'transparent'; }
    g.font = `900 ${text.length > 1 ? 42 : 54}px Figtree, sans-serif`; g.fillStyle = color; g.fillText(text, 48, 49);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.setScalar(.5); s.renderOrder = 20; return s;
  }
  /** Warning badges where the chain died, plus beat numbers when timing matters. */
  mark(dead, beats) {
    this.clearMarks();
    if (beats) for (const e of beats) { const s = this.label(String(e.t), '#2d2440', '#ffffff'); s.scale.setScalar(.42); s.position.copy(this.pos(e.x, e.y)).setY((this.objs.get(e.y * this.C.w + e.x)?.h ?? .5) + .28); this.marks.add(s); }
    for (const e of dead) { const c = this.label('!', '#ffffff', '#ff4d3d'); c.scale.setScalar(.72); c.position.copy(this.pos(e.x, e.y)).setY(.35); this.marks.add(c); }
  }

  // ---------- each frame ----------
  frame(dt) {
    this.time += dt; if (!this.C) return;
    let focus = null;
    if (this.mode === 'play') {
      this.now += dt / this.beat * this.speed;
      while (this.queue.length && this.queue[0].t <= this.now) { const e = this.queue.shift(); this.fire(e); if (e.e !== 'unlock') this.focus = e; }
      focus = this.focus; this.onBeat?.(Math.max(0, Math.floor(this.now)));
      if (this.now >= this.end) { this.mode = 'hold'; const d = this.done; this.done = null; d?.(); }
    } else if (this.mode === 'hold') { this.now += dt / this.beat; focus = this.result?.win ? this.focus : null; }
    else if (this.mode === 'rewind') { this.now = Math.min(this.now, this.end); this.now -= dt * Math.max(18, this.end * 2.6); if (this.now <= 0) { this.now = 0; this.mode = 'edit'; this.focus = null; for (const o of this.objs.values()) o.script = null; const d = this.done; this.done = null; d?.(); } }
    const now = this.mode === 'edit' ? -1 : this.now;
    for (const o of this.objs.values()) this.pose(o, now, dt);
    if (now >= 0) settle(this.objs.values(), now, now - (this.was ?? now)); this.was = now;
    for (const o of this.objs.values()) this.finish(o, now);
    if (this.ghostObj?.to) { const G = this.ghostObj, k = 1 - Math.exp(-dt * 26); G.g.position.lerp(G.to, k); G.yaw = lerp(nearYaw(G.yaw, G.want), G.want, 1 - Math.exp(-dt * 20)); G.m.rotation.y = G.yaw; G.m.position.y = .22 + Math.sin(this.time * 5) * .03; }
    // camera leans in to follow the chain
    const z = focus && !reduced.matches ? 1.16 : 1, k = 1 - Math.exp(-dt * 3.2), v = this.view;
    if (v) {
      let tx = 0, ty = 0; if (focus && !reduced.matches) { const p = this.pos(focus.x, focus.y); tx = (p.dot(v.right) - v.mx) * .3; ty = (p.dot(v.up) - v.my) * .3; }
      const oz = this.zoom; this.zoom = lerp(this.zoom, z, k); this.pan.x = lerp(this.pan.x, tx, k); this.pan.y = lerp(this.pan.y, ty, k);
      if (this.shake > 0 && !reduced.matches) { this.shake -= dt; this.pan.x += Math.sin(this.time * 90) * this.shake * .12; }
      if (Math.abs(oz - this.zoom) > 1e-5 || this.pan.lengthSq() > 1e-7) this.applyCam();
    }
    for (let i = this.bits.length - 1; i >= 0; i--) {
      const b = this.bits[i], m = b.mesh; b.age += dt; const q = b.age / b.life;
      if (q >= 1) { this.fx.remove(m); this.bits.splice(i, 1); continue; }
      if (b.along) { m.position.copy(b.along.getPoint(b.flip ? 1 - q : q)); continue; }
      if (b.grow) { m.scale.setScalar(.2 + b.grow * (1 - (1 - q) ** 3)); m.material.opacity = 1 - q; continue; }
      if (!b.still) {
        b.v[1] -= (b.g ?? 11) * dt; if (b.drag) { const f = Math.exp(-b.drag * dt); b.v[0] *= f; b.v[2] *= f; if (b.v[1] < -1.6) b.v[1] = -1.6; }
        m.position.x += b.v[0] * dt; m.position.y += b.v[1] * dt; m.position.z += b.v[2] * dt;
        if (b.floor != null && m.position.y < b.floor) { m.position.y = b.floor; if (b.flop) { b.v = [(Math.random() - .5) * .5, 1.5 + Math.random(), (Math.random() - .5) * .5]; } else { b.v = [b.v[0] * .4, Math.abs(b.v[1]) * .3, b.v[2] * .4]; b.spin *= .3; } }
        m.rotation.x += b.spin * dt; m.rotation.z += b.spin * .7 * dt;
      }
      if (b.fade) m.material.opacity = .6 * (1 - q); else if (!b.flop && !m.isSprite && q > .75) m.scale.setScalar((1 - q) * 4);
    }
    for (const s of this.marks.children) s.position.y += Math.sin(this.time * 4) * .0006;
    this.renderer.render(this.scene, this.cam);
  }
}

/** Little pictures of each piece for the tray and the guide. */
export function renderIcons(kinds, px = 160) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(px, px); const out = {};
  const theme = { wall: '#a9b9c4' }; let env = null;
  for (const k of kinds) {
    const s = new THREE.Scene(); s.environment = env ??= studio(r); s.environmentIntensity = .55; s.add(new THREE.HemisphereLight(0xffffff, 0xd8c8e0, .9)); const l = new THREE.DirectionalLight(0xfff4e6, 2.1); l.position.set(-3, 9, 7); s.add(l);
    const m = makeObject(k, 4, k === 'G' ? 31 : 0, theme); s.add(m); m.rotation.y = '#%oB'.includes(k) ? .3 : k === 'W' ? .5 : -.42;
    if (k === 'k') m.rotation.y = -.5;
    const h = m.userData.h ?? .7, tall = k === 't' || k === 'p', size = tall ? h * .6 : .66, c = new THREE.OrthographicCamera(-size, size, size, -size, .1, 30);
    c.position.set(0, h / 2 + 3.4, 9); c.lookAt(0, h / 2 + (k === 'm' || k === 'r' || k === 'b' ? .08 : 0), 0); r.render(s, c); out[k] = r.domElement.toDataURL();
  }
  r.dispose(); r.forceContextLoss();
  return out;
}
