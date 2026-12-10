/* Loot Lasso engine: world constants, level parsing, geometry helpers and the route estimator.
   Runs in the browser (window.LassoEngine) and in node (module.exports) for the level checker. */
(function (root) {
  const W = 400, H = 740, SURF = 150;
  const ROPE_R = 5;          // how close the rope's centre line may come to an item's edge
  const SEG = 5;             // spacing of drawn rope points
  const PX_PER_M = 100;      // rope length shown in metres

  const RAD = { blue: 17, green: 17, red: 17, white: 17, purple: 18, yellow: 17, gold: 17, coin: 15, rock: 19, boot: 19, bone: 18, can: 17, bomb: 18, bunny: 22 };
  const GEMS = ['blue', 'green', 'red', 'white', 'purple', 'yellow', 'gold', 'coin'];
  const JUNK = ['rock', 'boot', 'bone', 'can', 'bomb'];
  const CH = { b: 'blue', g: 'green', r: 'red', w: 'white', p: 'purple', y: 'yellow', o: 'gold', c: 'coin', R: 'rock', B: 'boot', X: 'bone', C: 'can', K: 'bomb', F: 'bunny' };
  const NAMES = { blue: 'Sapphire', green: 'Emerald', red: 'Ruby', white: 'Diamond', purple: 'Amethyst', yellow: 'Topaz', gold: 'Gold nugget', coin: 'Gold coin', rock: 'Rock', boot: 'Old boot', bone: 'Bone', can: 'Tin can', bomb: 'Bomb', bunny: 'Pip the bunny' };

  // deterministic hash noise for jitter
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  /** Turn a level definition into world objects. */
  function parse(def, index) {
    const rows = def.map;
    const cols = rows[0].length;
    const x0 = def.x0 != null ? def.x0 : 40, x1 = def.x1 != null ? def.x1 : 360;
    const dx = cols > 1 ? (x1 - x0) / (cols - 1) : 0;
    const dy = def.dy || 62;
    const y0 = def.y0 || 215;
    const stag = !!def.stagger;
    const gx = (c, r) => x0 + c * dx + (stag && (Math.floor(r) % 2) ? dx / 2 : 0);
    const gp = (c, r) => ({ x: x0 + c * dx, y: y0 + r * dy });
    const items = [], walls = [], thorns = [], lavas = [];
    const jit = def.jitter != null ? def.jitter : 5;
    rows.forEach((row, r) => {
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        const x = gx(c, r), y = y0 + r * dy;
        if (CH[ch]) {
          const t = CH[ch];
          items.push({ id: items.length, type: t, r: RAD[t], x: x + (hash(c + index * 7, r) - 0.5) * 2 * jit, y: y + (hash(r + index * 3, c + 11) - 0.5) * 2 * jit });
        } else if (ch === 'T') thorns.push({ x, y, r: 17 });
      }
      // horizontal runs of '#' and 'L'
      for (const [sym, out, hh] of [['#', walls, 26], ['L', lavas, 38]]) {
        let c = 0;
        while (c < row.length) {
          if (row[c] !== sym) { c++; continue; }
          let e = c;
          while (e + 1 < row.length && row[e + 1] === sym) e++;
          const xa = gx(c, r) - Math.min(30, dx * 0.42), xb = gx(e, r) + Math.min(30, dx * 0.42);
          out.push({ x: xa, y: y0 + r * dy - hh / 2, w: xb - xa, h: hh });
          c = e + 1;
        }
      }
    });
    // vertical runs of '|'
    for (let c = 0; c < cols; c++) {
      let r = 0;
      while (r < rows.length) {
        if (rows[r][c] !== '|') { r++; continue; }
        let e = r;
        while (e + 1 < rows.length && rows[e + 1][c] === '|') e++;
        const x = gx(c, r);
        walls.push({ x: x - 13, y: y0 + r * dy - dy * 0.42, w: 26, h: (e - r) * dy + dy * 0.84 });
        r = e + 1;
      }
    }
    const saws = (def.saws || []).map((s) => {
      if (s.c) { const p = gp(s.c[0], s.c[1]); return { kind: 'orbit', cx: p.x, cy: p.y, R: s.R, r: s.r || 20, p: s.p || 4, ph: s.ph || 0 }; }
      const a = gp(s.a[0], s.a[1]), b = gp(s.b[0], s.b[1]);
      return { kind: 'line', ax: a.x, ay: a.y, bx: b.x, by: b.y, r: s.r || 20, p: s.p || 4, ph: s.ph || 0 };
    });
    const flames = (def.flames || []).map((f) => {
      const y = y0 + f.row * dy;
      const left = f.side === 'L';
      return { side: f.side, x: left ? 0 : W, y, len: f.len || 150, on: f.on || 1.4, off: f.off || 1.8, ph: f.ph || 0, dir: left ? 1 : -1 };
    });
    const need = def.need.map((k) => CH[k]);
    if (items.some((i) => i.type === 'bunny') && !need.includes('bunny')) need.push('bunny');
    const anchor = { x: def.ax || 200, y: SURF - 2 };
    return { index, name: def.name, need, items, walls, thorns, lavas, saws, flames, anchor, tight: def.tight || 1, intro: def.intro || null, theme: Math.min(2, Math.floor(index / 10)) };
  }

  // ---------- geometry ----------
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  function pointInPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i].x, yi = pts[i].y, xj = pts[j].x, yj = pts[j].y;
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi || 1e-9) + xi) inside = !inside;
    }
    return inside;
  }
  /** Distance from point to segment, and the parameter t of the closest point. */
  function segDist(px, py, ax, ay, bx, by) {
    const vx = bx - ax, vy = by - ay;
    const l2 = vx * vx + vy * vy || 1e-9;
    let t = ((px - ax) * vx + (py - ay) * vy) / l2;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const cx = ax + vx * t, cy = ay + vy * t;
    return { d: Math.hypot(px - cx, py - cy), t, cx, cy };
  }
  /** Push point out of a rounded rect expanded by m. Returns null when outside. */
  function rectPush(x, y, R, m) {
    const rx = R.x - m, ry = R.y - m, rw = R.w + 2 * m, rh = R.h + 2 * m;
    if (x <= rx || x >= rx + rw || y <= ry || y >= ry + rh) return null;
    const dl = x - rx, dr = rx + rw - x, dt = y - ry, db = ry + rh - y;
    const mn = Math.min(dl, dr, dt, db);
    if (mn === dl) return { x: rx - 0.01, y };
    if (mn === dr) return { x: rx + rw + 0.01, y };
    if (mn === dt) return { x, y: ry - 0.01 };
    return { x, y: ry + rh + 0.01 };
  }
  const inRect = (x, y, R, m) => x > R.x - m && x < R.x + R.w + m && y > R.y - m && y < R.y + R.h + m;
  function sawPos(s, t) {
    const ph = ((t / s.p + s.ph) % 1 + 1) % 1;
    if (s.kind === 'orbit') { const a = ph * Math.PI * 2; return { x: s.cx + Math.cos(a) * s.R, y: s.cy + Math.sin(a) * s.R }; }
    const k = 0.5 - 0.5 * Math.cos(ph * Math.PI * 2);
    return { x: s.ax + (s.bx - s.ax) * k, y: s.ay + (s.by - s.ay) * k };
  }
  /** Flame state at time t: 0 off, (0..1) warming up, 1 burning. Returns {heat, reach}. */
  function flameState(f, t) {
    const cyc = f.on + f.off;
    const u = ((t + f.ph * cyc) % cyc + cyc) % cyc;
    if (u < f.off - 0.5) return { heat: 0, warn: 0 };
    if (u < f.off) return { heat: 0, warn: (u - (f.off - 0.5)) / 0.5 };
    const k = u - f.off;
    const grow = Math.min(1, k / 0.15), fade = Math.min(1, (f.on - k) / 0.15);
    return { heat: Math.min(grow, fade), warn: 0 };
  }
  function flameRect(f, heat) {
    const len = f.len * heat;
    return { x: f.dir > 0 ? f.x : f.x - len, y: f.y - 10, w: len, h: 20 };
  }

  // ---------- route estimator ----------
  /** Grid shortest paths between the anchor and every needed item, avoiding everything else.
      Returns { ok, est, tree: [[{x,y}...]...], unreachable: [ids] }. */
  function estimate(L) {
    // first try to keep clear of saw tracks too; a level may need the rope to cross one, so fall back without them
    const r = estimateWith(L, true);
    return r.ok ? r : estimateWith(L, false);
  }
  function estimateWith(L, avoidSaws) {
    const C = 4, gw = Math.ceil(W / C), gh = Math.ceil((H - SURF) / C);
    const blocked = new Uint8Array(gw * gh);
    const needSet = new Set(L.need);
    const cx = (i) => (i % gw) * C + C / 2, cy = (i) => SURF + Math.floor(i / gw) * C + C / 2;
    for (let i = 0; i < gw * gh; i++) {
      const x = cx(i), y = cy(i);
      let b = x < 8 || x > W - 8 || y > H - 8 || y < SURF + 7;
      if (!b) for (const it of L.items) {
        if (needSet.has(it.type)) continue;
        if (dist(x, y, it.x, it.y) < it.r + ROPE_R + 1) { b = true; break; }
      }
      if (!b) for (const w of L.walls) if (inRect(x, y, w, ROPE_R + 1)) { b = true; break; }
      if (!b) for (const w of L.lavas) if (inRect(x, y, w, ROPE_R + 8)) { b = true; break; }
      if (!b) for (const t of L.thorns) if (dist(x, y, t.x, t.y) < t.r + ROPE_R + 8) { b = true; break; }
      if (!b) for (const f of L.flames) if (inRect(x, y, flameRect(f, 1), ROPE_R + 10)) { b = true; break; }
      if (!b && avoidSaws) for (const s of L.saws) {
        const m = s.r + ROPE_R + 10;
        if (s.kind === 'line' ? segDist(x, y, s.ax, s.ay, s.bx, s.by).d < m : Math.abs(dist(x, y, s.cx, s.cy) - s.R) < m) { b = true; break; }
      }
      blocked[i] = b ? 1 : 0;
    }
    const cellOf = (x, y) => Math.max(0, Math.min(gh - 1, Math.floor((y - SURF) / C))) * gw + Math.max(0, Math.min(gw - 1, Math.floor(x / C)));
    const targets = [{ x: L.anchor.x, y: SURF + 9, id: -1 }].concat(L.items.filter((i) => needSet.has(i.type)).map((i) => ({ x: i.x, y: i.y, id: i.id })));
    // unblock the target cells themselves
    targets.forEach((t) => { blocked[cellOf(t.x, t.y)] = 0; });
    const N = gw * gh;
    function dijkstra(src) {
      const d = new Float64Array(N).fill(Infinity), prev = new Int32Array(N).fill(-1);
      d[src] = 0;
      // binary heap
      const hk = [], hv = [];
      const push = (k, v) => { hk.push(k); hv.push(v); let i = hk.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (hk[p] <= hk[i]) break; [hk[p], hk[i]] = [hk[i], hk[p]]; [hv[p], hv[i]] = [hv[i], hv[p]]; i = p; } };
      const pop = () => { const v = hv[0], k = hk[0]; const lk = hk.pop(), lv = hv.pop(); if (hk.length) { hk[0] = lk; hv[0] = lv; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < hk.length && hk[l] < hk[m]) m = l; if (r < hk.length && hk[r] < hk[m]) m = r; if (m === i) break; [hk[m], hk[i]] = [hk[i], hk[m]]; [hv[m], hv[i]] = [hv[i], hv[m]]; i = m; } } return [k, v]; };
      push(0, src);
      const D = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.4142], [1, -1, 1.4142], [-1, 1, 1.4142], [-1, -1, 1.4142]];
      while (hk.length) {
        const [k, v] = pop();
        if (k > d[v]) continue;
        const x = v % gw, y = (v / gw) | 0;
        for (const [ox, oy, w] of D) {
          const nx = x + ox, ny = y + oy;
          if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue;
          const n = ny * gw + nx;
          if (blocked[n]) continue;
          if (ox && oy && (blocked[y * gw + nx] || blocked[ny * gw + x])) continue;
          const nd = k + w * C;
          if (nd < d[n]) { d[n] = nd; prev[n] = v; push(nd, n); }
        }
      }
      return { d, prev };
    }
    const runs = targets.map((t) => dijkstra(cellOf(t.x, t.y)));
    const n = targets.length;
    const unreachable = [];
    for (let j = 1; j < n; j++) if (!isFinite(runs[0].d[cellOf(targets[j].x, targets[j].y)])) unreachable.push(targets[j].id);
    if (unreachable.length) return { ok: false, est: 0, tree: [], unreachable };
    // Prim's MST over targets
    const inT = [true].concat(Array(n - 1).fill(false));
    const tree = [];
    let total = 0;
    for (let k = 1; k < n; k++) {
      let best = Infinity, bi = -1, bj = -1;
      for (let i = 0; i < n; i++) if (inT[i]) for (let j = 0; j < n; j++) if (!inT[j]) {
        const dd = runs[i].d[cellOf(targets[j].x, targets[j].y)];
        if (dd < best) { best = dd; bi = i; bj = j; }
      }
      inT[bj] = true;
      total += best;
      const path = [];
      let c = cellOf(targets[bj].x, targets[bj].y);
      const prev = runs[bi].prev;
      let guard = 0;
      while (c >= 0 && guard++ < N) { path.push({ x: cx(c), y: cy(c) }); c = prev[c]; }
      tree.push(path.reverse());
    }
    let wrap = 0;
    for (let j = 1; j < n; j++) { const it = L.items[targets[j].id]; wrap += 1.25 * (it.r + ROPE_R); }
    return { ok: true, est: 2 * total + wrap + 30, tree, unreachable, grid: { gw, gh, C, blocked, cellOf, cx, cy } };
  }

  /** Build an actual rope loop: thicken the route tree into a region, keep every unwanted item outside it
      (filling empty pockets, cutting channels to pockets that hold junk), then trace the region's outline.
      Returns { path: [{x,y}...] starting and ending at the anchor, len } or null. */
  function solve(L) {
    const r = estimate(L);
    if (!r.ok) return null;
    const { gw, gh, C, blocked, cellOf } = r.grid;
    const N = gw * gh;
    const R = new Uint8Array(N);
    const needSet = new Set(L.need);
    const ccx = (i) => (i % gw) * C + C / 2, ccy = (i) => SURF + Math.floor(i / gw) * C + C / 2;
    const stamp = (x, y, rad, force) => {
      const c0 = Math.floor(x / C), r0 = Math.floor((y - SURF) / C), k = Math.ceil(rad / C) + 1;
      for (let dy = -k; dy <= k; dy++) for (let dx = -k; dx <= k; dx++) {
        const c = c0 + dx, rr = r0 + dy;
        if (c < 1 || rr < 1 || c >= gw - 1 || rr >= gh - 1) continue;
        const i = rr * gw + c;
        if ((force || !blocked[i]) && Math.hypot(ccx(i) - x, ccy(i) - y) <= rad) R[i] = 1;
      }
    };
    for (const path of r.tree) for (const p of path) stamp(p.x, p.y, 9);
    const needed = L.items.filter((it) => needSet.has(it.type));
    for (const it of needed) stamp(it.x, it.y, it.r + ROPE_R + 4, true);
    stamp(L.anchor.x, SURF + 9, 9);
    // cells that must never be cut away: the pocket around each needed item
    const keep = new Uint8Array(N);
    for (const it of needed) {
      const c0 = Math.floor(it.x / C), r0 = Math.floor((it.y - SURF) / C), k = Math.ceil((it.r + ROPE_R + 4) / C) + 1;
      for (let dy = -k; dy <= k; dy++) for (let dx = -k; dx <= k; dx++) { const i = (r0 + dy) * gw + c0 + dx; if (i >= 0 && i < N && Math.hypot(ccx(i) - it.x, ccy(i) - it.y) <= it.r + ROPE_R + 3) keep[i] = 1; }
    }
    const unwanted = L.items.filter((it) => !needSet.has(it.type)).map((it) => cellOf(it.x, it.y));
    const lab = new Int32Array(N);
    for (let round = 0; round < 40; round++) {
      // label the gaps (cells outside R); those that touch the border are the outside
      lab.fill(0);
      const comps = [];
      for (let s = 0; s < N; s++) {
        if (R[s] || lab[s]) continue;
        const id = comps.length + 1, cells = [s];
        lab[s] = id;
        let border = false;
        for (let q = 0; q < cells.length; q++) {
          const i = cells[q], x = i % gw, y = (i / gw) | 0;
          if (x === 0 || y === 0 || x === gw - 1 || y === gh - 1) border = true;
          for (const j of [x > 0 ? i - 1 : -1, x < gw - 1 ? i + 1 : -1, y > 0 ? i - gw : -1, y < gh - 1 ? i + gw : -1]) if (j >= 0 && !R[j] && !lab[j]) { lab[j] = id; cells.push(j); }
        }
        comps.push({ id, cells, border });
      }
      let changed = false;
      for (const h of comps) {
        if (h.border) continue;
        const has = unwanted.some((u) => lab[u] === h.id);
        if (!has) { for (const i of h.cells) R[i] = 1; changed = true; continue; }
        // cut a channel from this pocket to the outside through R, never through a needed item's pocket
        const prev = new Int32Array(N).fill(-1), seen = new Uint8Array(N), q = [];
        for (const i of h.cells) { seen[i] = 1; q.push(i); }
        let hit = -1;
        for (let qi = 0; qi < q.length && hit < 0; qi++) {
          const i = q[qi], x = i % gw, y = (i / gw) | 0;
          for (const j of [x > 0 ? i - 1 : -1, x < gw - 1 ? i + 1 : -1, y > 0 ? i - gw : -1, y < gh - 1 ? i + gw : -1]) {
            if (j < 0 || seen[j]) continue;
            seen[j] = 1;
            if (!R[j]) { if (comps[lab[j] - 1] && comps[lab[j] - 1].border) { prev[j] = i; hit = j; break; } continue; }
            if (keep[j]) continue;
            prev[j] = i; q.push(j);
          }
        }
        if (hit < 0) return null;
        for (let c = prev[hit]; c >= 0 && R[c]; c = prev[c]) {
          const x = c % gw, y = (c / gw) | 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const j = (y + dy) * gw + x + dx; if (j >= 0 && j < N && !keep[j]) R[j] = 0; }
        }
        changed = true;
        break;
      }
      if (!changed) break;
    }
    // drop specks of R not joined to the anchor's piece
    const startCell = (() => { let best = -1, bd = Infinity; for (let i = 0; i < N; i++) if (R[i]) { const d = Math.hypot(ccx(i) - L.anchor.x, ccy(i) - SURF) * 1 + (ccy(i) - SURF) * 0.5; if (d < bd) { bd = d; best = i; } } return best; })();
    if (startCell < 0) return null;
    {
      const seen = new Uint8Array(N), q = [startCell]; seen[startCell] = 1;
      for (let qi = 0; qi < q.length; qi++) { const i = q[qi], x = i % gw; for (const j of [x > 0 ? i - 1 : -1, x < gw - 1 ? i + 1 : -1, i - gw, i + gw]) if (j >= 0 && j < N && R[j] && !seen[j]) { seen[j] = 1; q.push(j); } }
      for (let i = 0; i < N; i++) if (R[i] && !seen[i]) R[i] = 0;
      for (const it of needed) if (!seen[cellOf(it.x, it.y)]) return null;
    }
    // Moore-neighbour trace of the outline, through the centres of the edge cells
    const inR = (x, y) => x >= 0 && y >= 0 && x < gw && y < gh && R[y * gw + x] === 1;
    const DIRS = [[-1, 0], [-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1]];
    let sx = startCell % gw, sy = (startCell / gw) | 0;
    // walk up to the top edge of the region above the start
    while (inR(sx, sy - 1)) sy--;
    const outline = [[sx, sy]];
    let bx = sx, by = sy - 1, cxp = sx, cyp = sy;
    for (let guard = 0; guard < 40000; guard++) {
      let d = DIRS.findIndex(([dx, dy]) => cxp + dx === bx && cyp + dy === by);
      let found = false;
      for (let k = 1; k <= 8; k++) {
        const nd = (d + k) % 8, nx = cxp + DIRS[nd][0], ny = cyp + DIRS[nd][1];
        if (inR(nx, ny)) {
          const pd = (nd + 7) % 8;
          bx = cxp + DIRS[pd][0]; by = cyp + DIRS[pd][1];
          cxp = nx; cyp = ny; found = true; break;
        }
      }
      if (!found) break;
      if (cxp === sx && cyp === sy) break;
      outline.push([cxp, cyp]);
    }
    let pts = outline.map(([x, y]) => ({ x: x * C + C / 2, y: SURF + y * C + C / 2 }));
    // smooth (Chaikin, closed) and resample
    for (let it = 0; it < 2; it++) {
      const o = [];
      for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; o.push({ x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25 }, { x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75 }); }
      pts = o;
    }
    // start the loop at the outline point nearest Rocco
    let si = 0, sd = Infinity;
    pts.forEach((p, i) => { const d = Math.hypot(p.x - L.anchor.x, p.y - L.anchor.y); if (d < sd) { sd = d; si = i; } });
    pts = pts.slice(si).concat(pts.slice(0, si));
    const A = { x: L.anchor.x, y: L.anchor.y };
    const path = [A].concat(pts, [pts[0], A]);
    let len = 0;
    for (let i = 1; i < path.length; i++) len += dist(path[i - 1].x, path[i - 1].y, path[i].x, path[i].y);
    // check: the loop must hold every needed item and nothing else
    const okLoop = L.items.every((it) => pointInPoly(it.x, it.y, path) === needSet.has(it.type));
    return { path, len, ok: okLoop };
  }

  /** Rope budget and star thresholds from the length of a known good loop. */
  function budget(L, len) {
    const k = L.index / 29;               // 0..1 through the game
    const slack = (1.7 - 0.45 * k) * L.tight;
    const total = Math.round((len * slack + 80 - 40 * k) / 10) * 10;
    const s3 = Math.min(total, Math.round(len * 1.12 + 30));
    const s2 = Math.min(total, Math.round(len * 1.35 + 50));
    return { total, s3, s2 };
  }

  const api = { W, H, SURF, ROPE_R, SEG, PX_PER_M, RAD, GEMS, JUNK, CH, NAMES, parse, dist, pointInPoly, segDist, rectPush, inRect, sawPos, flameState, flameRect, estimate, solve, budget, hash };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LassoEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
