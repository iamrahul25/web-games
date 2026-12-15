/* Fickle Floor: the simulation. No DOM here, so the level checker (scripts/check-fickle-floor.mjs) runs the very same
   rules in Node. Fixed 60 Hz steps, no randomness: the same inputs always give the same run. */
(function (root) {
  'use strict';
  const T = 40, COLS = 24, ROWS = 14, W = COLS * T, H = ROWS * T, DT = 1 / 60;
  const PH = {
    w: 24, h: 32, run: 250, accG: 3600, decG: 4200, accA: 2400, g: 2400, jumpV: 740, maxFall: 1000,
    coyote: 0.09, buffer: 0.12, cut: 0.45, spring: 1080,
  };
  // spike hit boxes inside their tile, by the way they point
  const SPIKE = { '^': [6, 18, 28, 22], v: [6, 0, 28, 22], '<': [18, 6, 22, 28], '>': [0, 6, 22, 28] };
  const DIRS = { up: '^', down: 'v', left: '<', right: '>', '^': '^', v: 'v', '<': '<', '>': '>' };
  const EASE = {
    lin: (u) => u,
    out: (u) => 1 - (1 - u) ** 3,
    in: (u) => u * u * u,
    io: (u) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2),
    back: (u) => { const c = 1.70158, c3 = c + 1; return 1 + c3 * (u - 1) ** 3 + c * (u - 1) ** 2; },
  };
  const ids = (v) => (Array.isArray(v) ? v : [v]);
  const hit = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;

  /* ---------- level compile ---------- */
  function compile(def) {
    const map = def.map;
    if (!map || map.length !== ROWS) throw new Error(`${def.name}: map needs ${ROWS} rows, has ${map && map.length}`);
    const solid = new Uint8Array(COLS * ROWS);
    const spikes = [], springs = [];
    const groups = {}, order = [];
    const gcfg = def.groups || {};
    let start = null;
    const add = (id, kind, cx, cy) => {
      let g = groups[id];
      if (!g) { g = groups[id] = { id, kind, tiles: [], cfg: gcfg[id] || {} }; order.push(id); }
      g.tiles.push([cx * T, cy * T]);
    };
    for (let cy = 0; cy < ROWS; cy++) {
      const row = map[cy];
      if (row.length !== COLS) throw new Error(`${def.name}: row ${cy} has ${row.length} columns, needs ${COLS}`);
      for (let cx = 0; cx < COLS; cx++) {
        const c = row[cx];
        if (c === '#') solid[cy * COLS + cx] = 1;
        else if (c === '^' || c === 'v' || c === '<' || c === '>') spikes.push({ x: cx * T, y: cy * T, d: c });
        else if (c === 'P') start = [cx, cy];
        else if (c === 'D') add('door', 'door', cx, cy);
        else if (c === 'K') add('key', 'key', cx, cy);
        else if (c === 'S') springs.push({ x: cx * T, y: cy * T });
        else if (c >= 'a' && c <= 'z') add(c, gcfg[c] && gcfg[c].look === 'door' ? 'fake' : 'solid', cx, cy);
        else if (c >= '1' && c <= '9') add(c, 'spike', cx, cy);
        else if (c !== ' ' && c !== '.') throw new Error(`${def.name}: unknown map character "${c}" at ${cx},${cy}`);
      }
    }
    if (!start) throw new Error(`${def.name}: no start (P)`);
    if (!groups.door) throw new Error(`${def.name}: no door (D)`);
    for (const o of def.objs || []) {
      if (o.saw) { groups[o.saw] = { id: o.saw, kind: 'saw', tiles: [], cfg: o }; order.push(o.saw); }
    }
    for (const id of order) {
      const g = groups[id];
      if (g.kind === 'saw') {
        const c = g.cfg, pts = (c.path || [c.at]).map(([x, y]) => [x * T, y * T]);
        if (c.loop && pts.length > 2) pts.push(pts[0]);
        let len = 0;
        const seg = [];
        for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); len += l; }
        g.pts = pts; g.seg = seg; g.len = len; g.r = (c.r || 0.7) * T;
        g.bb = [pts[0][0] - g.r, pts[0][1] - g.r, pts[0][0] + g.r, pts[0][1] + g.r];
        continue;
      }
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const [x, y] of g.tiles) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + T); y1 = Math.max(y1, y + T); }
      g.bb = [x0, y0, x1, y1];
      if (g.kind === 'spike') g.dir = DIRS[g.cfg.dir || 'up'];
    }
    for (const id in gcfg) if (!groups[id]) throw new Error(`${def.name}: group "${id}" has settings but is not on the map`);
    // a group that rides another moves after it
    order.sort((a, b) => (groups[a].cfg.ride ? 1 : 0) - (groups[b].cfg.ride ? 1 : 0));
    const traps = (def.traps || []).map((t, i) => {
      if (!t.on || !t.do) throw new Error(`${def.name}: trap ${i} needs on and do`);
      for (const a of t.do) for (const k of ['fall', 'drop', 'move', 'loop', 'hide', 'show', 'ghost', 'solid', 'go', 'chase', 'stop', 'blink', 'mirror'])
        if (a[k] !== undefined) for (const id of ids(a[k])) if (!groups[id]) throw new Error(`${def.name}: trap ${i} acts on missing "${id}"`);
      return t;
    });
    return { def, name: def.name, solid, spikes, springs, groups, order, start, traps, hasKey: !!groups.key };
  }

  /* ---------- state ---------- */
  function init(L) {
    const p = {
      x: L.start[0] * T + (T - PH.w) / 2, y: (L.start[1] + 1) * T - PH.h, vx: 0, vy: 0,
      ground: true, gid: null, coy: 0, buf: 0, held: false, cut: true, face: 1, jumps: 0,
    };
    const g = {};
    for (const id of L.order) {
      const G = L.groups[id], c = G.cfg;
      const hidden = G.kind === 'spike' ? c.hidden !== false : !!c.hidden;
      g[id] = { ox: 0, oy: 0, dx: 0, dy: 0, vy: 0, vis: !hidden, ghost: !!c.ghost || G.kind === 'fake', mode: null, m: null, bl: null, d: 0, run: G.kind === 'saw' ? c.run !== false && !hidden : false, born: 0 };
    }
    return { t: 0, p, g, fired: L.traps.map(() => false), q: [], flip: 1, rev: false, wind: 0, haste: 1, ice: false, got: false, locked: false, dark: false, dead: false, won: false, cause: '', ev: [] };
  }

  function clone(S) {
    const g = {};
    for (const id in S.g) { const o = S.g[id]; g[id] = Object.assign({}, o, { m: o.m && Object.assign({}, o.m), bl: o.bl && Object.assign({}, o.bl) }); }
    return Object.assign({}, S, { p: Object.assign({}, S.p), g, fired: S.fired.slice(), q: S.q.slice(), ev: [] });
  }

  /* ---------- geometry ---------- */
  function sawPos(G, g) {
    const c = G.cfg;
    let s = g.d;
    if (G.len > 0) {
      if (c.loop) s %= G.len;
      else if (c.ping) { s %= 2 * G.len; if (s > G.len) s = 2 * G.len - s; }
      else s = Math.min(s, G.len);
    }
    let i = 0;
    while (i < G.seg.length - 1 && s > G.seg[i]) { s -= G.seg[i]; i++; }
    const a = G.pts[i], b = G.pts[Math.min(i + 1, G.pts.length - 1)], l = G.seg[i] || 1;
    const u = Math.min(1, s / l);
    return [a[0] + (b[0] - a[0]) * u + g.ox, a[1] + (b[1] - a[1]) * u + g.oy];
  }
  // door hit box, inside its tile
  const DOOR = [9, 6, 22, 34];
  const KEY = [10, 10, 20, 20];

  function center(L, S, id) {
    const G = L.groups[id], g = S.g[id];
    if (G.kind === 'saw') { const [x, y] = sawPos(G, g); return [x / T, y / T]; }
    return [((G.bb[0] + G.bb[2]) / 2 + g.ox) / T, ((G.bb[1] + G.bb[3]) / 2 + g.oy) / T];
  }

  function touching(L, S, id) {
    const G = L.groups[id], g = S.g[id], p = S.p;
    if (!g.vis) return false;
    if (G.kind === 'saw') { const [x, y] = sawPos(G, g); return circleHit(x, y, G.r + 2, p.x, p.y, PH.w, PH.h); }
    const pad = G.kind === 'solid' ? 1 : 0;
    for (const [tx, ty] of G.tiles) {
      const bx = tx + g.ox, by = ty + g.oy;
      if (G.kind === 'door' || G.kind === 'fake') { if (hit(p.x, p.y, PH.w, PH.h, bx + DOOR[0], by + DOOR[1], DOOR[2], DOOR[3])) return true; }
      else if (hit(p.x - pad, p.y - pad, PH.w + 2 * pad, PH.h + 2 * pad, bx, by, T, T)) return true;
    }
    return false;
  }

  function circleHit(cx, cy, r, x, y, w, h) {
    const nx = Math.max(x, Math.min(cx, x + w)), ny = Math.max(y, Math.min(cy, y + h));
    return (cx - nx) ** 2 + (cy - ny) ** 2 < r * r;
  }

  // every solid rect overlapping (x, y, w, h): calls fn(rx, ry, rw, rh, groupId|null)
  function solids(L, S, x, y, w, h, fn) {
    const c0 = Math.max(0, Math.floor(x / T)), c1 = Math.min(COLS - 1, Math.floor((x + w - 1e-6) / T));
    const r0 = Math.max(0, Math.floor(y / T)), r1 = Math.min(ROWS - 1, Math.floor((y + h - 1e-6) / T));
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (L.solid[r * COLS + c]) fn(c * T, r * T, T, T, null);
    for (const id of L.order) {
      const G = L.groups[id];
      if (G.kind !== 'solid') continue;
      const g = S.g[id];
      if (!g.vis || g.ghost) continue;
      if (!hit(x, y, w, h, G.bb[0] + g.ox, G.bb[1] + g.oy, G.bb[2] - G.bb[0], G.bb[3] - G.bb[1])) continue;
      for (const [tx, ty] of G.tiles) { const bx = tx + g.ox, by = ty + g.oy; if (hit(x, y, w, h, bx, by, T, T)) fn(bx, by, T, T, id); }
    }
  }
  function blocked(L, S, x, y, w, h) {
    let any = false;
    solids(L, S, x, y, w, h, () => { any = true; });
    return any;
  }

  /* ---------- triggers and actions ---------- */
  function check(L, S, on) {
    const p = S.p, cx = (p.x + PH.w / 2) / T, cy = (p.y + PH.h / 2) / T;
    if (on.x && (cx < on.x[0] || cx > on.x[1])) return false;
    if (on.y && (cy < on.y[0] || cy > on.y[1])) return false;
    if (on.t !== undefined && S.t < on.t) return false;
    if (on.jump !== undefined && p.jumps < on.jump) return false;
    if (on.stand !== undefined && p.gid !== on.stand) return false;
    if (on.air && p.ground) return false;
    if (on.ground && !p.ground) return false;
    if (on.near) { const c = center(L, S, on.near); if (!S.g[on.near].vis || Math.hypot(cx - c[0], cy - c[1]) > (on.d || 2)) return false; }
    if (on.touch && !touching(L, S, on.touch)) return false;
    if (on.got && !S.got) return false;
    if (on.after !== undefined && !S.fired[on.after]) return false;
    if (on.flip !== undefined && S.flip !== on.flip) return false;
    return true;
  }

  function act(L, S, a) {
    const p = S.p;
    const each = (v, fn) => { if (v !== undefined) for (const id of ids(v)) fn(S.g[id], L.groups[id], id); };
    each(a.fall, (g) => { g.mode = 'fall'; g.vy = a.v || 0; g.m = { g: a.g || 2600 }; });
    each(a.drop, (g) => { g.mode = 'fall'; g.vy = a.v || 200; g.m = { g: a.g || 5200 }; });
    each(a.move, (g) => {
      // a move queued behind another aims from where that one ends, so chained moves land exactly
      const bx = g.mode === 'tw' ? g.m.tx : g.ox, by = g.mode === 'tw' ? g.m.ty : g.oy;
      const tx = a.to ? a.to[0] * T : bx + a.by[0] * T, ty = a.to ? a.to[1] * T : by + a.by[1] * T;
      g.mode = 'tw'; g.m = { fx: g.ox, fy: g.oy, tx, ty, t0: S.t, dur: a.t !== undefined ? a.t : 0.35, e: a.ease || 'out' };
    });
    each(a.loop, (g) => { g.mode = 'loop'; g.m = { bx: g.ox, by: g.oy, dx: a.by[0] * T, dy: a.by[1] * T, t0: S.t, per: (a.t || 1) * 2 }; });
    each(a.chase, (g) => { g.mode = 'chase'; g.m = { v: (a.v || 3) * T, axis: a.axis || 'x' }; });
    each(a.stop, (g) => { g.mode = null; g.run = false; g.bl = null; });
    each(a.blink, (g) => { g.bl = { on: a.on || 1, off: a.off || 1, t0: S.t }; });
    each(a.mirror, (g) => { g.mode = 'mirror'; g.m = {}; });
    each(a.hide, (g) => { g.vis = false; });
    each(a.ghost, (g) => { g.ghost = true; });
    each(a.solid, (g) => { g.ghost = false; });
    each(a.go, (g) => { g.run = true; g.vis = true; });
    each(a.show, (g, G, id) => {
      g.vis = true; g.born = S.t;
      if (G.kind === 'solid' && !g.ghost) {
        for (const [tx, ty] of G.tiles) if (hit(p.x + 2, p.y + 2, PH.w - 4, PH.h - 4, tx + g.ox, ty + g.oy, T, T)) { die(S, 'crush'); break; }
      }
      S.ev.push({ k: 'show', id });
    });
    if (a.flip) { S.flip = -S.flip; p.ground = false; p.gid = null; S.ev.push({ k: 'flip' }); }
    if (a.rev !== undefined) { S.rev = a.rev === 'toggle' ? !S.rev : !!a.rev; S.ev.push({ k: 'rev', on: S.rev }); }
    if (a.haste !== undefined) { S.haste = a.haste; S.ev.push({ k: 'haste' }); }
    if (a.ice !== undefined) { S.ice = !!a.ice; S.ev.push({ k: 'ice' }); }
    if (a.wind !== undefined) { S.wind = a.wind * T; S.ev.push({ k: 'wind', v: a.wind }); }
    if (a.dark !== undefined) S.dark = a.dark;
    if (a.lock !== undefined) S.locked = !!a.lock;
    if (a.say) S.ev.push({ k: 'say', text: a.say });
    if (a.shake) S.ev.push({ k: 'shake', n: a.shake });
    if (a.fall || a.drop) S.ev.push({ k: 'rumble' });
  }

  function die(S, cause) {
    if (S.dead || S.won) return;
    S.dead = true; S.cause = cause;
    S.ev.push({ k: 'die', cause });
  }

  /* ---------- moving groups ---------- */
  function moveGroups(L, S) {
    const p = S.p;
    for (const id of L.order) {
      const G = L.groups[id], g = S.g[id], m = g.m;
      const ox0 = g.ox, oy0 = g.oy;
      if (g.mode === 'fall') {
        g.vy = Math.min(g.vy + m.g * DT, 1400); g.oy += g.vy * DT;
        if (G.bb[1] + g.oy > H + 40) { g.vis = false; g.mode = null; }
      } else if (g.mode === 'tw') {
        const u = Math.min(1, (S.t - m.t0) / Math.max(1e-6, m.dur)), e = EASE[m.e] ? EASE[m.e](u) : u;
        g.ox = m.fx + (m.tx - m.fx) * e; g.oy = m.fy + (m.ty - m.fy) * e;
        if (u >= 1) g.mode = null;
      } else if (g.mode === 'loop') {
        const k = 0.5 - 0.5 * Math.cos((2 * Math.PI * (S.t - m.t0)) / m.per);
        g.ox = m.bx + m.dx * k; g.oy = m.by + m.dy * k;
      } else if (g.mode === 'mirror') {
        g.ox = W - (p.x + PH.w / 2) - (G.bb[0] + G.bb[2]) / 2;
      } else if (g.mode === 'chase') {
        const c = center(L, S, id);
        const want = m.axis === 'y' ? (p.y + PH.h / 2) / T - c[1] : (p.x + PH.w / 2) / T - c[0];
        const st = Math.sign(want) * Math.min(Math.abs(want) * T, m.v * DT);
        if (m.axis === 'y') g.oy += st; else g.ox += st;
      }
      if (g.bl) {
        const ph = (S.t - g.bl.t0) % (g.bl.on + g.bl.off), on = ph < g.bl.on;
        if (on && !g.vis) {
          // a solid never blinks in on top of the hero; it waits until the space is clear
          let clear = true;
          if (G.kind === 'solid') for (const [tx, ty] of G.tiles) if (hit(p.x, p.y, PH.w, PH.h, tx + g.ox, ty + g.oy, T, T)) clear = false;
          if (clear) { g.vis = true; g.born = S.t; }
        } else if (!on && g.vis) g.vis = false;
      }
      if (G.cfg.ride) { const pg = S.g[G.cfg.ride]; g.ox += pg.dx; g.oy += pg.dy; if (!pg.vis && pg.mode === null && G.bb[1] + g.oy > H) g.vis = false; }
      g.dx = g.ox - ox0; g.dy = g.oy - oy0;
      if (G.kind === 'saw' && g.run) g.d += (G.cfg.speed || 4) * T * DT;
      if (G.kind === 'solid' && g.vis && !g.ghost && (g.dx || g.dy)) carryPush(L, S, id, G, g);
      if (S.dead) return;
    }
  }

  function carryPush(L, S, id, G, g) {
    const p = S.p;
    if (p.gid === id) {
      p.x += g.dx;
      if (g.mode !== 'fall' || g.dy * S.flip < 0) p.y += g.dy;
    }
    for (let pass = 0; pass < 3; pass++) {
      let moved = false;
      for (const [tx, ty] of G.tiles) {
        const bx = tx + g.ox, by = ty + g.oy;
        if (!hit(p.x, p.y, PH.w, PH.h, bx, by, T, T)) continue;
        // Riding along leaves rounding errors. An edge that only just overlaps is a touch, not a hit: without this, a
        // sinking platform took its own rider for someone below it and threw them out underneath.
        const eps = 0.01;
        if (p.y + PH.h - by < eps) { p.y = by - PH.h; continue; }
        if (by + T - p.y < eps) { p.y = by + T; continue; }
        if (p.x + PH.w - bx < eps) { p.x = bx - PH.w; continue; }
        if (bx + T - p.x < eps) { p.x = bx + T; continue; }
        if (Math.abs(g.dy) >= Math.abs(g.dx)) {
          if (g.dy > 0) { p.y = by + T; if (p.vy < g.dy / DT) p.vy = Math.max(p.vy, 0); }
          else { p.y = by - PH.h; if (p.vy > 0) p.vy = 0; }
        } else {
          p.x = g.dx > 0 ? bx + T : bx - PH.w;
        }
        moved = true;
      }
      if (!moved) break;
    }
    if (p.x < -4 || p.x > W - PH.w + 4) { die(S, 'crush'); return; }
    if (blocked(L, S, p.x + 1, p.y + 1, PH.w - 2, PH.h - 2)) die(S, 'crush');
  }

  /* ---------- the step ---------- */
  function step(L, S, inp) {
    if (S.dead || S.won) return;
    S.t += DT;
    const p = S.p;
    for (let i = 0; i < L.traps.length; i++) {
      if (S.fired[i]) continue;
      const tr = L.traps[i];
      if (!check(L, S, tr.on)) continue;
      S.fired[i] = true;
      for (const a of tr.do) S.q.push({ at: S.t + (a.after || 0), a });
    }
    if (S.q.length) {
      for (let i = 0; i < S.q.length;) {
        if (S.q[i].at <= S.t + 1e-9) { const a = S.q[i].a; S.q.splice(i, 1); act(L, S, a); if (S.dead) return; }
        else i++;
      }
    }
    moveGroups(L, S);
    if (S.dead) return;

    // run
    let dir = (inp.r ? 1 : 0) - (inp.l ? 1 : 0);
    if (S.rev) dir = -dir;
    if (dir) p.face = dir;
    const target = dir * PH.run * S.haste;
    const acc = (dir ? (p.ground ? PH.accG : PH.accA) : (p.ground ? PH.decG : PH.accA * 0.7)) * S.haste * (S.ice && p.ground ? 0.18 : 1);
    p.vx = p.vx < target ? Math.min(target, p.vx + acc * DT) : Math.max(target, p.vx - acc * DT);
    // jump
    if (inp.j && !p.held) p.buf = PH.buffer; else p.buf = Math.max(0, p.buf - DT);
    p.held = !!inp.j;
    p.coy = p.ground ? PH.coyote : Math.max(0, p.coy - DT);
    if (p.buf > 0 && p.coy > 0) {
      p.vy = -PH.jumpV * S.flip; p.buf = 0; p.coy = 0; p.ground = false; p.gid = null; p.cut = false; p.jumps++;
      S.ev.push({ k: 'jump' });
    }
    if (!p.held && !p.cut && p.vy * S.flip < 0) { p.vy *= PH.cut; p.cut = true; }
    p.vy += PH.g * S.flip * DT;
    if (p.vy * S.flip > PH.maxFall) p.vy = PH.maxFall * S.flip;

    // move x
    p.x += (p.vx + S.wind) * DT;
    const mx = p.vx + S.wind;
    solids(L, S, p.x, p.y, PH.w, PH.h, (rx, ry, rw) => {
      if (!hit(p.x, p.y, PH.w, PH.h, rx, ry, rw, T)) return;
      if (mx > 0) p.x = rx - PH.w; else if (mx < 0) p.x = rx + rw;
      p.vx = 0;
    });
    if (p.x < 0) { p.x = 0; p.vx = 0; }
    if (p.x > W - PH.w) { p.x = W - PH.w; p.vx = 0; }
    // move y
    const was = p.ground;
    p.ground = false; p.gid = null;
    p.y += p.vy * DT;
    solids(L, S, p.x, p.y, PH.w, PH.h, (rx, ry, rw, rh, gid) => {
      if (!hit(p.x, p.y, PH.w, PH.h, rx, ry, rw, rh)) return;
      if (p.vy > 0) { p.y = ry - PH.h; if (S.flip > 0) { p.ground = true; p.gid = gid; } }
      else if (p.vy < 0) { p.y = ry + rh; if (S.flip < 0) { p.ground = true; p.gid = gid; } else S.ev.push({ k: 'bonk' }); }
      p.vy = 0;
    });
    if (p.ground && !was) S.ev.push({ k: 'land' });

    // springs
    for (const s of L.springs) {
      if (p.vy * S.flip >= 0 && hit(p.x, p.y, PH.w, PH.h, s.x + 4, s.y + T - 14, T - 8, 14)) {
        p.vy = -PH.spring * S.flip; p.ground = false; p.gid = null; p.cut = true; p.coy = 0;
        S.ev.push({ k: 'spring', x: s.x, y: s.y });
      }
    }

    // hazards
    const hx = p.x + 3, hy = p.y + 3, hw = PH.w - 6, hh = PH.h - 5;
    for (const s of L.spikes) { const b = SPIKE[s.d]; if (hit(hx, hy, hw, hh, s.x + b[0], s.y + b[1], b[2], b[3])) return die(S, 'spike'); }
    for (const id of L.order) {
      const G = L.groups[id], g = S.g[id];
      if (!g.vis) continue;
      if (G.kind === 'spike') {
        if (G.cfg.harmless) continue;
        const b = SPIKE[G.dir];
        for (const [tx, ty] of G.tiles) if (hit(hx, hy, hw, hh, tx + g.ox + b[0], ty + g.oy + b[1], b[2], b[3])) return die(S, 'spike');
      } else if (G.kind === 'saw') {
        const [x, y] = sawPos(G, g);
        if (circleHit(x, y, G.r * 0.86, hx, hy, hw, hh)) return die(S, 'saw');
      } else if (G.kind === 'key' && !S.got) {
        const [tx, ty] = G.tiles[0];
        if (hit(p.x, p.y, PH.w, PH.h, tx + g.ox + KEY[0], ty + g.oy + KEY[1], KEY[2], KEY[3])) { S.got = true; g.vis = false; S.ev.push({ k: 'key' }); }
      }
    }
    if (p.y > H + 30 || p.y < -PH.h - 30) return die(S, 'fall');
    const dg = S.g.door;
    if (dg.vis && !S.locked && !(L.hasKey && !S.got) && !L.groups.door.cfg.fake) {
      const [tx, ty] = L.groups.door.tiles[0];
      if (hit(p.x, p.y, PH.w, PH.h, tx + dg.ox + DOOR[0], ty + dg.oy + DOOR[1], DOOR[2], DOOR[3])) { S.won = true; S.ev.push({ k: 'win' }); }
    }
  }

  const api = { T, COLS, ROWS, W, H, DT, PH, SPIKE, DOOR, KEY, compile, init, clone, step, sawPos, center, blocked };
  root.FF = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
