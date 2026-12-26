// The table in 3D. Built from the same shapes the physics uses, then moved to match it every frame.
import * as T from './table.js';
import { PATHS } from './physics.js';
import { STARS } from './shells.js';
import { playfield, plates, tubeLabel, capLabel, targetLabel, wheelFace, LAMPS, arrowPoints } from './art.js';
import { THREE, v3, merge, stadium, batShape, polyShape, slab, wire, tex } from './kit3d.js';

const DEG = Math.PI / 180, Y = (y) => -y, WALL = 0.95;
const col = (c) => new THREE.Color(c), hexOf = (c) => STARS[c]?.hex || c;

export class TableView {
  constructor(P, { ppi = 72, glowTex, shadows = false } = {}) {
    this.P = P;
    this.group = new THREE.Group(); this.group.position.set(-10.8, 0, 20);
    this.toWorld = (x, y, h = 0) => new THREE.Vector3(x - 10.8, h, 20 - y);
    this.junk = [];
    const keep = (x) => { this.junk.push(x); return x; };
    const std = (o) => keep(new THREE.MeshStandardMaterial(o));
    const M = this.mat = {
      field: std({ map: keep(tex(playfield(P, ppi))), roughness: 0.42, envMapIntensity: 0.35 }),
      plate: std({ map: keep(tex(plates(P, ppi))), roughness: 0.3, envMapIntensity: 0.5 }),
      paint: std({ vertexColors: true, roughness: 0.38, envMapIntensity: 0.5 }),
      wood: std({ color: P.wood, roughness: 0.32, envMapIntensity: 0.6 }),
      trim: std({ color: P.ray, roughness: 0.3, metalness: 0.75 }),
      rubber: std({ color: P.body, roughness: 0.75 }),
      steel: std({ color: '#d9dfea', metalness: 1, roughness: 0.2 }),
      cream: std({ color: P.paper, roughness: 0.4 }),
      ink: std({ color: P.ink, roughness: 0.6 }),
    };
    const add = (geo, mat, cast = true) => { keep(geo); const m = new THREE.Mesh(geo, mat); m.castShadow = shadows && cast; m.receiveShadow = shadows; this.group.add(m); return m; };
    this.add = add;

    // Playfield
    const f = new THREE.PlaneGeometry(22.4, 41.6).rotateX(-Math.PI / 2).translate(10.8, 0, -19.8); add(f, M.field, false);

    // Guides and walls
    const walls = [], rods = [], rubber = [];
    for (const s of T.segments) {
      if (s.hidden || s.n || s.edge) continue;
      const g = (h0, h1, o) => slab(stadium(s.ax, s.ay, s.bx, s.by, s.r), h0, h1, o);
      if (s.kind === 'wood') walls.push(g(0, s.mortar ? 1.15 : WALL, { bevel: 0.04, top: s.mortar ? P.body : P.paper, side: P.body }));
      else if (s.kind === 'wire') rods.push(g(0.2, 0.62, {}));
      else rubber.push(g(0.25, 0.6, {}));
    }
    const ring = (a, r0, r1, a0, a1) => { const s = new THREE.Shape(); s.absarc(a.x, a.y, r1, a0 * DEG, a1 * DEG, false); s.absarc(a.x, a.y, r0, a1 * DEG, a0 * DEG, true); return s; };
    for (const a of T.arcs) if (!a.inside) walls.push(slab(ring(a, a.r - a.w, a.r + a.w, a.a0, a.a1), 0, a.mortar ? 1.15 : WALL, { bevel: 0.04, top: a.mortar ? P.body : P.paper, side: P.body, curve: 40 }));
    for (const s of T.slings) rubber.push(slab(stadium(s.ax, s.ay, s.bx, s.by, 0.2), 0.25, 0.6));
    add(merge(walls), M.paint); add(merge(rods), M.steel); add(merge(rubber), M.rubber);
    const pegs = [], bands = [];
    for (const p of T.posts) { pegs.push(new THREE.CylinderGeometry(p.r * 0.72, p.r * 0.8, 1.25, 14).translate(p.x, 0.62, Y(p.y)), new THREE.SphereGeometry(p.r * 0.8, 12, 8).translate(p.x, 1.25, Y(p.y))); bands.push(new THREE.CylinderGeometry(p.r + 0.02, p.r + 0.02, 0.42, 16).translate(p.x, 0.5, Y(p.y))); }
    add(merge(pegs), M.trim); add(merge(bands), M.rubber);
    this.post = new THREE.Group(); this.post.add(new THREE.Mesh(keep(new THREE.CylinderGeometry(0.3, 0.3, 0.7, 16)), M.rubber), new THREE.Mesh(keep(new THREE.CylinderGeometry(0.18, 0.2, 1.1, 14)), M.trim)); this.post.position.set(T.centrePost.x, 0.4, Y(T.centrePost.y)); this.post.visible = false; this.group.add(this.post);

    // Raised, printed plates
    const top = [], P2 = polyShape, mx = (p) => p.map(([x, y]) => [20 - x, y]).reverse();
    const cut = new THREE.Shape(); cut.moveTo(-0.3, 41.2); cut.lineTo(21.9, 41.2); cut.lineTo(21.9, 29.2); cut.lineTo(21.62, 29.2); cut.absarc(T.ARCH.x, T.ARCH.y, T.ARCH.r + 0.02, 0, Math.PI, false); cut.lineTo(-0.3, 29.2); cut.closePath();
    top.push(slab(cut, 0, 1.2, { bevel: 0.05, print: true, curve: 48 }));
    const block = [[2.24, 23.5], [5.16, 24.75], [5.16, 26.75], [2.24, 28.4]], sling = [[3.38, 13.1], [3.38, 10.2], [5.95, 8.72]];
    for (const s of [block, sling]) for (const q of [s, mx(s)]) top.push(slab(P2(q), 0.72, 0.98, { bevel: 0.05, print: true }));
    top.push(slab(P2([[0, -0.95], [20, -0.95], [20, 3.3], [15.2, 2.2], [4.8, 2.2], [0, 3.3]]), 0.95, 1.25, { bevel: 0.06, print: true }));
    this.platesMesh = add(merge(top), M.plate);
    // Skirts under the plates so they do not float
    add(merge([block, mx(block)].map((q) => slab(P2(q), 0, 0.72))), M.ink, false);
    add(slab(P2([[0, -0.95], [20, -0.95], [20, 1.9], [0, 1.9]]), 0, 0.95), M.ink, false);

    // Cabinet
    const box = (x0, x1, y0, y1, h0, h1) => new THREE.BoxGeometry(x1 - x0, h1 - h0, y1 - y0).translate((x0 + x1) / 2, (h0 + h1) / 2, Y((y0 + y1) / 2));
    add(merge([box(-1.7, -0.3, -2.4, 42.4, -3, 1.55), box(21.9, 23.3, -2.4, 42.4, -3, 1.55), box(-0.3, 21.9, 41, 42.4, -3, 1.55), box(-0.3, 21.9, -2.4, -1, -3, 1.55)]), M.wood);
const edge = (x0, x1, y0, y1) => box(x0, x1, y0, y1, 1.5, 1.66);
    add(merge([edge(-1.76, -1.58, -2.46, 42.46), edge(23.18, 23.36, -2.46, 42.46), edge(-1.58, 23.18, 42.28, 42.46), edge(-1.58, 23.18, -2.46, -2.28), edge(-0.44, -0.26, -1.1, 41.1), edge(21.86, 22.04, -1.1, 41.1), edge(-0.26, 21.86, 40.96, 41.12), edge(-0.26, 21.86, -1.12, -0.96)]), M.trim);

    this.#bulbs(glowTex, keep); this.#bumpers(keep); this.#targets(keep); this.#mortar(keep); this.#rails(keep); this.#lamps(glowTex, keep); this.#plunger(keep);

    // Catherine wheel over the left lane
    this.wheel = new THREE.Mesh(keep(new THREE.CircleGeometry(1.05, 32)), keep(new THREE.MeshStandardMaterial({ map: keep(tex(wheelFace(P))), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.5, emissive: '#ffb050', emissiveIntensity: 0 })));
    this.wheel.position.set(1.1, 2, Y(25.2)); this.wheel.rotation.x = -0.55; this.wheel.rotation.order = 'XYZ'; this.group.add(this.wheel);
    add(merge([new THREE.CylinderGeometry(0.07, 0.07, 2.3, 8).translate(0, 1.1, Y(25.35)), new THREE.CylinderGeometry(0.07, 0.07, 2.3, 8).translate(2.2, 1.1, Y(25.35)), new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8).rotateZ(Math.PI / 2).translate(1.1, 2, Y(25.35))]), M.steel);

    // Gates
    this.gates = {};
    for (const s of T.segments.filter((q) => q.n)) { const L = Math.hypot(s.bx - s.ax, s.by - s.ay), g = new THREE.Group(), m = new THREE.Mesh(keep(new THREE.BoxGeometry(L - 0.2, 0.75, 0.05).translate(0, -0.38, 0)), M.steel); g.position.set((s.ax + s.bx) / 2, 1.05, Y((s.ay + s.by) / 2)); g.rotation.y = Math.atan2(s.by - s.ay, s.bx - s.ax); g.add(m, new THREE.Mesh(keep(new THREE.CylinderGeometry(0.05, 0.05, L, 6).rotateZ(Math.PI / 2)), M.trim)); this.group.add(g); this.gates[s.id] = { m, a: 0, v: 0 }; }

    // Flippers
    this.bats = T.flippers.map((d) => {
      const g = new THREE.Group(), fl = this.#bat(d.len, d.r0, d.r1, keep); g.add(...fl); g.position.set(d.x, 0, Y(d.y)); g.visible = !d.extra; this.group.add(g);
      return { g, d, len: d.len };
    });
    this.group.traverse((o) => { if (o.isMesh && shadows && !o.material.transparent) { o.castShadow = o !== undefined && o.material !== M.field; o.receiveShadow = true; } });
  }

  #bat(len, r0, r1, keep) {
    const M = this.mat, body = slab(batShape(len, r0 - 0.07, r1 - 0.06), 0.2, 1.12, { bevel: 0.1 }), band = slab(batShape(len, r0, r1), 0.32, 0.82, { bevel: 0.06 });
    const badge = new THREE.CylinderGeometry(0.2, 0.2, 0.1, 20).translate(0, 1.15, 0);
    return [new THREE.Mesh(keep(body), M.cream), new THREE.Mesh(keep(band), M.rubber), new THREE.Mesh(keep(badge), M.trim)];
  }

  // Fairground bulbs all round the cabinet
  #bulbs(glowTex, keep) {
    const pts = [];
    for (let y = 0.2; y < 41; y += 1.62) { pts.push([-1, y, 0]); }
    for (let x = -1; x < 23; x += 1.7) pts.push([x + 0.2, 41.7, 1]);
    for (let y = 41 - (41 % 1.62); y > 0; y -= 1.62) pts.push([22.6, y, 2]);
    this.bulbPts = pts; const n = pts.length;
    this.bulbs = new THREE.InstancedMesh(keep(new THREE.SphereGeometry(0.24, 12, 8)), keep(new THREE.MeshBasicMaterial({ toneMapped: false })), n); this.bulbs.frustumCulled = false;
    const m = new THREE.Matrix4(), pos = new Float32Array(n * 3);
    pts.forEach(([x, y], i) => { m.makeTranslation(x, 1.85, Y(y)); this.bulbs.setMatrixAt(i, m); this.bulbs.setColorAt(i, col('#ffd28a')); pos.set([x, 1.95, Y(y)], i * 3); });
    this.group.add(this.bulbs);
    const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    this.bulbGlow = new THREE.Points(g, keep(new THREE.PointsMaterial({ map: glowTex, size: 3.8, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))); this.bulbGlow.frustumCulled = false; this.group.add(this.bulbGlow);
    this.bulbShow = { mode: 'idle', color: col(this.P.window), wave: 9, waveCol: col('#fff') };
  }

  #bumpers(keep) {
    const P = this.P, names = ['BANG', 'CRACK', 'POP'], cols = [P.body, P.accent, P.ray];
    this.bumpers = T.bumpers.map((b, i) => {
      const g = new THREE.Group(), M = this.mat; g.position.set(b.x, 0, Y(b.y));
      const cap = keep(new THREE.MeshStandardMaterial({ map: keep(tex(capLabel(P, names[i], cols[i]))), roughness: 0.35, emissive: '#ffffff', emissiveIntensity: 0.12 })); cap.emissiveMap = cap.map;
      const side = keep(new THREE.MeshStandardMaterial({ map: keep(tex(tubeLabel(P, '', cols[i], P.paper))), roughness: 0.5 }));
      const lid = new THREE.Mesh(keep(new THREE.CylinderGeometry(1.28, 1.36, 0.34, 36)), [M.cream, cap, M.cream]); lid.position.y = 1.62;
      const ringM = new THREE.Mesh(keep(new THREE.TorusGeometry(1.14, 0.09, 8, 36).rotateX(Math.PI / 2)), M.steel); ringM.position.y = 1.2;
      g.add(new THREE.Mesh(keep(new THREE.CylinderGeometry(1.28, 1.34, 0.22, 30).translate(0, 0.11, 0)), M.rubber), new THREE.Mesh(keep(new THREE.CylinderGeometry(0.92, 0.92, 1.3, 26).translate(0, 0.8, 0)), side), lid, ringM);
      lid.rotation.y = Math.PI / 2; this.group.add(g);
      return { g, lid, ring: ringM, cap, hit: 0 };
    });
  }

  #targets(keep) {
    const P = this.P, mats = { red: targetLabel(P, 'Sr', STARS.red.hex), blue: targetLabel(P, 'Cu', STARS.blue.hex) };
    for (const k in mats) mats[k] = keep(new THREE.MeshStandardMaterial({ map: keep(tex(mats[k])), roughness: 0.45, emissive: STARS[k].hex, emissiveIntensity: 0.15 }));
    this.targets = T.targets.map((t) => {
      const L = Math.hypot(t.bx - t.ax, t.by - t.ay) + t.r * 1.6, plain = keep(new THREE.MeshStandardMaterial({ color: STARS[t.star].hex, roughness: 0.5, emissive: STARS[t.star].hex, emissiveIntensity: 0.15 })), g = new THREE.Mesh(keep(new THREE.BoxGeometry(L, 1.25, 0.3)), [plain, plain, plain, plain, mats[t.star], mats[t.star]]);
      g.position.set((t.ax + t.bx) / 2, 0.64, Y((t.ay + t.by) / 2)); g.rotation.y = Math.atan2(t.by - t.ay, t.bx - t.ax); this.group.add(g);
      return { g, plain, hit: 0, down: 0 };
    });
  }

  #mortar(keep) {
    const P = this.P, M = this.mat, g = this.mortar = new THREE.Group(); g.position.set(10, 1.05, Y(24.05)); g.rotation.x = -0.2;
    const label = keep(tex(tubeLabel(P, 'SHELL', P.body, P.ray)));
    const tube = new THREE.Mesh(keep(new THREE.CylinderGeometry(1.02, 1.1, 2.5, 36, 1, true).rotateY(Math.PI).translate(0, 1.25, 0)), keep(new THREE.MeshStandardMaterial({ map: label, roughness: 0.55, side: THREE.FrontSide })));
    const inside = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.92, 0.98, 2.5, 28, 1, true).translate(0, 1.25, 0)), keep(new THREE.MeshBasicMaterial({ color: '#0a0710', side: THREE.BackSide })));
    this.throat = new THREE.Mesh(keep(new THREE.CircleGeometry(0.95, 28).rotateX(-Math.PI / 2).translate(0, 1.7, 0)), keep(new THREE.MeshBasicMaterial({ color: '#140a12', toneMapped: false })));
    const rim = new THREE.Mesh(keep(new THREE.TorusGeometry(0.98, 0.1, 8, 36).rotateX(Math.PI / 2).translate(0, 2.5, 0)), keep(new THREE.MeshStandardMaterial({ color: '#3f86ff', roughness: 0.7 })));
    g.add(tube, inside, this.throat, rim); this.group.add(g); this.kick = 0; void M;
  }

  #rails(keep) {
    const M = this.mat, wires = [], chute = [], hoops = [];
    for (const p of PATHS) {
      const pts = p.pts.map((q) => v3(q[0], q[1], q[2])), n = pts.length - 1;
      const sideAt = (i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], d = new THREE.Vector3(b.x - a.x, 0, b.z - a.z).normalize(); return new THREE.Vector3(-d.z, 0, d.x); };
      const from = Math.round(n * 0.2);
      for (const [off, up, r] of [[0.4, 0.1, 0.07], [-0.4, 0.1, 0.07], [0.68, 0.72, 0.06], [-0.68, 0.72, 0.06]]) { const line = []; for (let i = from; i <= n; i += 4) line.push(pts[i].clone().addScaledVector(sideAt(i), off).add(new THREE.Vector3(0, up, 0))); wires.push(wire(line, r, 90, 6)); }
      for (let i = from; i <= n; i += 13) { const s = sideAt(i), c = pts[i]; hoops.push(wire([[0.68, 0.72], [0.62, 0.28], [0.4, 0.06], [0, -0.04], [-0.4, 0.06], [-0.62, 0.28], [-0.68, 0.72]].map(([o, u]) => c.clone().addScaledVector(s, o).add(new THREE.Vector3(0, u, 0))), 0.055, 14, 5)); }
      // The ramp itself: a painted trough from the table up to the wires
      const posA = [], idx = [], rows = from + 3, prof = [[-0.98, 0.95], [-0.93, 0.02], [0.93, 0.02], [0.98, 0.95]], c = [], cA = col(this.P.accent), cB = col(this.P.paper);
      for (let i = 0; i <= rows; i++) { const s = sideAt(i), q = pts[i]; prof.forEach(([o, u], k) => { posA.push(q.x + s.x * o, q.y + u + 0.03, q.z + s.z * o); (k === 0 || k === 3 ? cB : i % 6 < 3 ? cA : cA.clone().multiplyScalar(0.8)).toArray(c, c.length); }); }
      for (let i = 0; i < rows; i++) for (let k = 0; k < 3; k++) { const a = i * 4 + k; idx.push(a, a + 1, a + 4, a + 1, a + 5, a + 4); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(posA, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(idx); const h = g.toNonIndexed(); h.computeVertexNormals(); chute.push(h);
    }
    this.add(merge(wires), M.trim); this.add(merge(hoops), M.trim);
    this.add(merge(chute), keep(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.35 })));
  }

  #lamps(glowTex, keep) {
    const mat = () => keep(new THREE.MeshBasicMaterial({ toneMapped: false }));
    const round = LAMPS.filter((l) => !l.arrow), arr = LAMPS.filter((l) => l.arrow), m = new THREE.Matrix4();
    const R = new THREE.InstancedMesh(keep(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2)), mat(), round.length), A = new THREE.InstancedMesh(keep(new THREE.ShapeGeometry(polyShape(arrowPoints(1))).rotateX(-Math.PI / 2)), mat(), arr.length);
    this.lamps = {};
    round.forEach((l, i) => { m.makeScale(l.r, 1, l.r).setPosition(l.x, 0.025, Y(l.y)); R.setMatrixAt(i, m); this.lamps[l.id] = { l, mesh: R, i, v: 0, want: 0, c: col(hexOf(l.c)) }; });
    arr.forEach((l, i) => { m.makeRotationY(l.a).scale(new THREE.Vector3(l.r, 1, l.r)).setPosition(l.x, 0.025, Y(l.y)); A.setMatrixAt(i, m); this.lamps[l.id] = { l, mesh: A, i, v: 0, want: 0, c: col(hexOf(l.c)) }; });
    this.lampList = Object.values(this.lamps); this.lampMeshes = [R, A]; const c = col('#222');
    for (const q of this.lampList) q.mesh.setColorAt(q.i, c);
    this.group.add(R, A);
    const n = this.lampList.length, g = keep(new THREE.BufferGeometry()), pos = new Float32Array(n * 3); this.lampList.forEach((q, i) => pos.set([q.l.x, 0.3, Y(q.l.y)], i * 3));
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    this.lampGlow = new THREE.Points(g, keep(new THREE.PointsMaterial({ map: glowTex, size: 4.6, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))); this.lampGlow.frustumCulled = false; this.group.add(this.lampGlow);
  }
  lamp(id, v, c) { const q = this.lamps[id]; q.want = v; if (c) q.c.set(hexOf(c)); }

  #plunger(keep) {
    const M = this.mat; this.rod = new THREE.Group(); this.rod.add(new THREE.Mesh(keep(new THREE.CylinderGeometry(0.42, 0.42, 0.45, 20).rotateX(Math.PI / 2)), M.rubber), new THREE.Mesh(keep(new THREE.CylinderGeometry(0.17, 0.17, 5, 12).rotateX(Math.PI / 2).translate(0, 0, 2.6)), M.steel), new THREE.Mesh(keep(new THREE.SphereGeometry(0.62, 18, 12).translate(0, 0, 5.3)), M.trim)); this.rod.position.set(T.LANE_X, 0.55, Y(2.15)); this.group.add(this.rod);
    // Pull gauge up the lane: three bands, one for each top lane
    this.gaugeN = 30; this.gauge = new THREE.InstancedMesh(keep(new THREE.PlaneGeometry(0.95, 0.5).rotateX(-Math.PI / 2)), keep(new THREE.MeshBasicMaterial({ toneMapped: false })), this.gaugeN);
    const m = new THREE.Matrix4(); for (let i = 0; i < this.gaugeN; i++) { m.makeTranslation(T.LANE_X, 0.03, Y(5 + i * 0.72 + Math.floor(i / 10) * 0.5)); this.gauge.setMatrixAt(i, m); this.gauge.setColorAt(i, col('#223')); } this.group.add(this.gauge);
  }

  // ---- per frame -----------------------------------------------------------------------------
  sync(show, dt, time, pull) {
    const w = show.world, c = this._c || (this._c = new THREE.Color()), k = (r) => 1 - Math.exp(-dt * r);
    this.bats.forEach((b, i) => { const f = w.flippers[i]; b.g.visible = f.live; b.g.rotation.y = f.dir > 0 ? f.a : Math.PI - f.a; if (f.len !== b.len) { b.len = f.len; b.g.scale.x = f.len / b.d.len; } });
    this.post.visible = !w.post.off;
    for (const b of this.bumpers) { b.hit = Math.max(0, b.hit - dt * 5); b.ring.position.y = 1.2 - Math.sin(Math.min(1, b.hit) * Math.PI) * 0.75; const s = 1 + b.hit * 0.09; b.lid.scale.set(s, 1, s); b.cap.emissiveIntensity = 0.12 + b.hit * 1.5; }
    this.targets.forEach((t, i) => { const r = w.targets[i]; t.hit = Math.max(0, t.hit - dt * 4); t.down += ((r.up ? 0 : 1) - t.down) * k(r.up ? 12 : 30); t.g.position.y = 0.64 - t.down * 1.32; t.plain.emissiveIntensity = 0.15 + t.hit * 1.4; const wob = Math.sin(t.hit * 18) * t.hit * 0.12; t.g.rotation.x = wob; });
    this.wheel.rotation.z = w.spin.a; this.wheel.material.emissiveIntensity = Math.min(0.9, Math.abs(w.spin.w) / 40);
    for (const g of Object.values(this.gates)) { g.v += (-g.a * 260 - g.v * 9) * dt; g.a += g.v * dt; g.m.rotation.x = g.a; }
    this.kick = Math.max(0, this.kick - dt * 3.4); this.mortar.scale.set(1 + this.kick * 0.1, 1 - this.kick * 0.22, 1 + this.kick * 0.1); this.throat.material.color.setRGB(0.08 + this.kick * 1.6, 0.04 + this.kick * 0.8, 0.07 + this.kick * 0.25);
    this.rod.position.z = Y(2.15 - (pull || 0) * 1.7);
    for (let i = 0; i < this.gaugeN; i++) { const band = Math.floor(i / 10), on = pull != null && i / this.gaugeN < pull, aim = show.phase === 'aim' && band === show.skill; if (on) c.set(band === show.skill ? '#ffe08a' : '#ff6b4a'); else if (aim) c.set('#ffd98a').multiplyScalar(0.28 + 0.22 * Math.sin(time * 6 - i * 0.6)); else c.setRGB(0.06, 0.08, 0.17); this.gauge.setColorAt(i, c); } this.gauge.instanceColor.needsUpdate = true;
    // Lamps
    const gc = this.lampGlow.geometry.attributes.color;
    this.lampList.forEach((q, i) => { q.v += (q.want - q.v) * k(q.want > q.v ? 26 : 9); const v = q.v; c.copy(q.c).multiplyScalar(0.13 + v * 1.05); if (v > 0.6) c.lerp(this._w || (this._w = col('#fff')), (v - 0.6) * 0.5); q.mesh.setColorAt(q.i, c); gc.setXYZ(i, q.c.r * v * 0.55, q.c.g * v * 0.55, q.c.b * v * 0.55); });
    gc.needsUpdate = true; for (const m of this.lampMeshes) m.instanceColor.needsUpdate = true;
    this.#runBulbs(dt, time, c);
  }
  wave(color) { this.bulbShow.wave = 0; this.bulbShow.waveCol.set(color); }
  #runBulbs(dt, time, c) {
    const s = this.bulbShow, n = this.bulbPts.length, gc = this.bulbGlow.geometry.attributes.color; s.wave += dt * 1.5;
    for (let i = 0; i < n; i++) {
      const u = i / n; let v = 0.62;
      if (s.mode === 'idle') v = 0.5 + 0.3 * Math.sin(time * 2 + i * 1.3) * Math.sin(time * 0.7 + i * 0.4);
      else if (s.mode === 'chase') v = (i + Math.floor(time * 14)) % 3 === 0 ? 1.25 : 0.12;
      else if (s.mode === 'launch') v = 0.08 + 1.1 * Math.max(0, 1 - Math.abs(((time * 1.6) % 1) - Math.min(u, 1 - u) * 2) * 6);
      else if (s.mode === 'dark') v = 0.1;
      c.copy(s.color).multiplyScalar(v);
      const d = Math.abs(Math.min(u, 1 - u) * 2 - s.wave); if (d < 0.16 && s.wave < 1.2) c.lerp(s.waveCol, 1 - d / 0.16);
      this.bulbs.setColorAt(i, c); gc.setXYZ(i, c.r * 0.95, c.g * 0.72, c.b * 0.5);
    }
    this.bulbs.instanceColor.needsUpdate = true; gc.needsUpdate = true;
  }
  dispose() { this.group.removeFromParent(); for (const j of this.junk) j.dispose(); this.bulbs.dispose(); this.gauge.dispose(); for (const m of this.lampMeshes) m.dispose(); }
}
