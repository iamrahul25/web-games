// Rival monsters. They get the same body and the same moves as you; only their judgement varies.
import { TAU, clamp, dist, wrap } from './util.js';
import { THINGS, WORLD, ringRadius } from './data.js';
import { nearest, blocked } from './world.js';

const power = m => Math.max(1, m.hp) * m.bite();

export function control(m, match, dt) {
  const ai = m.ai, b = m.brain;
  ai.thinkT -= dt; ai.steerT -= dt; ai.dodgeT -= dt; ai.detourT -= dt; ai.holdT -= dt;
  if (ai.thinkT <= 0) { think(m, match); ai.thinkT = b.think * match.rand.range(0.7, 1.3); }

  const inp = m.input; inp.bite = false;
  let dx = 0, dy = 0;
  const foe = ai.foe && ai.foe.alive ? ai.foe : null;

  if (ai.detourT > 0) { dx = Math.cos(ai.detour); dy = Math.sin(ai.detour); }
  else if (ai.mode === 'hunt' && foe) {
    const lead = 0.12 + 0.12 * b.skill, fx = foe.x + foe.vx * lead, fy = foe.y + foe.vy * lead;
    const d = Math.hypot(fx - m.x, fy - m.y), to = Math.atan2(fy - m.y, fx - m.x), range = m.lungeLength() + m.reach() + foe.r * 0.6;
    if (m.load < 0.7 && b.kite > ai.temper && d < range * 1.1) {
      // Jaws empty: circle out of reach until they are ready.
      const a = to + Math.PI * 0.62 * ai.side; dx = Math.cos(a); dy = Math.sin(a);
    } else {
      // Skilled hunters curl round towards the back.
      const curl = b.skill > 0.55 && d > foe.r * 3 ? Math.sin(wrap(to - foe.ang)) * 0.5 * b.skill : 0;
      dx = Math.cos(to + curl); dy = Math.sin(to + curl);
    }
    if (m.load >= 1 && d < range * (0.7 + 0.25 * b.skill) && ai.holdT <= 0 && !blocked(match.world, m.x, m.y, foe.x, foe.y)) {
      inp.aim = to + (match.rand() - 0.5) * 2 * b.aim; inp.bite = true;
      ai.holdT = b.think * match.rand.range(0.5, 2);
    }
  } else if (ai.mode === 'flee' && foe) {
    let a = Math.atan2(m.y - foe.y, m.x - foe.x);
    const c = match.ring; if (dist(m, c) > c.r * 0.75) a += clamp(wrap(Math.atan2(c.y - m.y, c.x - m.x) - a), -1, 1);
    dx = Math.cos(a); dy = Math.sin(a);
    if (m.load >= 1 && b.skill > 0.3 && dist(m, foe) < foe.lungeLength() * 1.2 && ai.holdT <= 0) { inp.aim = a; inp.bite = true; ai.holdT = 1; }
  } else if (ai.goal) {
    const g = ai.goal, z = g.zombie;
    if (z && !z.dead) { g.x = z.x; g.y = z.y; }
    const d = Math.hypot(g.x - m.x, g.y - m.y);
    if (z && z.kind === 'brute' && !z.dead && m.load >= 1 && d < m.lungeLength() * 0.8 + m.r + 20) { inp.aim = Math.atan2(g.y - m.y, g.x - m.x); inp.bite = true; }
    if (z ? z.dead : d < m.r + 14 && !g.thing) ai.goal = null;
    else { dx = (g.x - m.x) / (d || 1); dy = (g.y - m.y) / (d || 1); }
    if (g.thing) {
      if (g.thing.dead) ai.goal = null;
      else if (m.load >= 1 && nearest(g.thing, m.x, m.y).d < m.r + m.reach() * 0.8) { inp.aim = Math.atan2(g.y - m.y, g.x - m.x); inp.bite = true; }
    }
  }

  // Sidestep a loaded jaw pointed this way.
  if (ai.dodgeT <= 0) {
    ai.dodgeT = 0.3;
    for (const o of ai.near) if (o.alive && o.load > 0.95 && dist(m, o) < o.lungeLength() + o.reach() + m.r && Math.abs(wrap(Math.atan2(m.y - o.y, m.x - o.x) - o.ang)) < 0.5 && match.rand() < b.dodge * 0.5) {
      ai.detour = Math.atan2(m.y - o.y, m.x - o.x) + ai.side * 1.3; ai.detourT = 0.3; break;
    }
  }

  if (dx || dy) {
    if (ai.steerT <= 0) { ai.steerT = 0.07; ai.dir = steer(m, match, Math.atan2(dy, dx)); }
    const slow = ai.mode === 'eat' ? 0.92 : 1;
    inp.x = Math.cos(ai.dir) * slow; inp.y = Math.sin(ai.dir) * slow;
    if (!inp.bite) inp.aim = ai.dir;
    // Wedged? Bite what is in the way, then try another heading.
    ai.stuckT += dt;
    if (ai.stuckT > 0.7) {
      if (Math.hypot(m.x - ai.px, m.y - ai.py) < 26) {
        inp.aim = Math.atan2(dy, dx); if (m.load >= 1) inp.bite = true;
        ai.side *= -1; ai.detour = Math.atan2(dy, dx) + ai.side * match.rand.range(1.2, 2.6); ai.detourT = 0.55;
        if (ai.goal && ++ai.fails > 3) { ai.goal = null; ai.fails = 0; ai.mode = 'roam'; }
      }
      ai.stuckT = 0; ai.px = m.x; ai.py = m.y;
    }
  } else { inp.x = inp.y = 0; }
}

function think(m, match) {
  const ai = m.ai, b = m.brain, rand = match.rand, ring = match.ring;
  const last = match.alive <= 5 || ring.r < 450, sight = b.sight * (1 + 0.05 * m.size);
  if (rand() < 0.15) ai.temper = rand();
  if (rand() < 0.08) ai.side *= -1;
  ai.near.length = 0;

  // The ring comes first.
  const soon = ringRadius(match.time + 7), cx = ring.x, cy = ring.y, out = Math.hypot(m.x - cx, m.y - cy);
  if (out > soon - 90 && soon > 0) {
    if (ai.mode !== 'ring' || !ai.goal) { const a = rand() * TAU, r = soon * 0.55 * rand(); ai.goal = { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r }; }
    ai.mode = 'ring'; 
    if (out > ring.r) return;
  }

  let prey = null, best = 0, threat = null, fear = 0;
  const mine = power(m);
  for (const o of match.monsters) {
    if (o === m || !o.alive) continue;
    const d = dist(m, o); if (d > sight) continue;
    ai.near.push(o);
    const ratio = mine / power(o), close = 1 - d / sight;
    const wants = ratio * (o.isPlayer ? b.onYou : 1) * (m.lastBy === o && match.time - m.lastT < 4 ? 1.35 : 1);
    if (wants > (last ? 0.3 : b.nerve)) { const s = Math.min(wants, 4) * 0.4 + close * 1.4 + (1 - o.hp / o.maxHp); if (s > best) { best = s; prey = o; } }
    if (!last && ratio < 0.75 / b.nerve) { const s = (1 / ratio) * close * (o.ai && o.ai.foe === m ? 1.6 : 1); if (d < sight * 0.65 && s > fear) { fear = s; threat = o; } }
  }
  if (!last && m.hp < m.maxHp * (0.18 + 0.12 * b.skill) && ai.near.length && b.skill > 0.2) {
    const o = ai.near.reduce((a, c) => dist(m, c) < dist(m, a) ? c : a);
    if (power(o) > mine * 0.8) { threat = o; fear = 3; }
  }
  if (threat && fear > best * 0.8) { ai.mode = 'flee'; ai.foe = threat; return; }
  if (prey && (best > 1.15 || last)) { ai.mode = 'hunt'; ai.foe = prey; return; }
  if (ai.mode === 'ring' && ai.goal) return;

  // Otherwise: something to eat, something to pick up, something to break.
  let goal = null, score = 0;
  for (const p of match.pickups) {
    const d = dist(m, p); if (d > 460) continue;
    const v = p.kind === 'haunch' ? (1 - m.hp / m.maxHp) * 9 + 0.6 : p.kind === 'gene' || p.kind === 'bones' ? 0.6 : 2.6;
    const s = v / (d + 80); if (s > score) { score = s; goal = { x: p.x, y: p.y }; }
  }
  const R = 420;
  match.zgrid.each(m.x - R, m.y - R, m.x + R, m.y + R, z => {
    if (z.dead || z.by) return;
    const s = (z.kind === 'brute' ? (m.size > 2 ? 4 : 0) : z.meat) / (Math.hypot(z.x - m.x, z.y - m.y) + 70) * (z.inside && !z.seen ? 0.25 : 1);
    if (s > score) { score = s; goal = z; }
  });
  if (goal && goal.kind) {
    const wall = blocked(match.world, m.x, m.y, goal.x, goal.y);
    if (wall) { goal.seen = false; const t = wayIn(m, match, wall); goal = t ? { x: t.x, y: t.y, thing: t } : null; }
    else { goal.seen = true; goal = { x: goal.x, y: goal.y, zombie: goal }; }
  }
  if (goal) { ai.mode = 'eat'; ai.goal = goal; ai.fails = 0; return; }
  if (ai.mode === 'roam' && ai.goal) return;
  ai.mode = 'roam';
  const a = rand() * TAU, r = Math.sqrt(rand()) * Math.max(60, Math.min(ring.r, 2900) * 0.85);
  ai.goal = { x: clamp(cx + Math.cos(a) * r, 80, WORLD - 80), y: clamp(cy + Math.sin(a) * r, 80, WORLD - 80) };
}

// The nearest door or window this monster can break and fit through.
function wayIn(m, match, wall) {
  if (m.canBreak(wall) && THINGS[wall.kind].hp <= 80) return wall;
  let best = null, bd = 260;
  match.world.grid.each(m.x - 260, m.y - 260, m.x + 260, m.y + 260, t => {
    if (t.dead || (t.kind !== 'door' && t.kind !== 'glass') || m.r > 34) return;
    const d = Math.hypot(t.x - m.x, t.y - m.y);
    if (d < bd && !m.ai.shy.has(t.id)) { bd = d; best = t; }
  });
  if (best && match.rand() < 0.1) m.ai.shy.add(best.id);
  return best;
}

const FAN = [0, 0.4, 0.8, 1.25, 1.8];
function steer(m, match, want) {
  const ai = m.ai, w = match.world;
  for (const f of FAN) for (const s of f ? [ai.side, -ai.side] : [1]) {
    const a = want + f * s;
    if (clear(w, m, a, m.r + 26) && clear(w, m, a, m.r + 64)) { if (f > 0.5) ai.side = s; return a; }
  }
  return want;
}
function clear(w, m, a, len) {
  const x = m.x + Math.cos(a) * len, y = m.y + Math.sin(a) * len, r = m.r * 0.92;
  if (x < r || y < r || x > WORLD - r || y > WORLD - r) return false;
  return !w.grid.each(x - r, y - r, x + r, y + r, t => !t.dead && nearest(t, x, y).d < r);
}

export const newMind = rand => ({ mode: 'roam', goal: null, foe: null, near: [], thinkT: rand() * 0.6, steerT: 0, dodgeT: rand(), detourT: 0, detour: 0, holdT: 0, side: rand() < 0.5 ? 1 : -1, temper: rand(), dir: 0, stuckT: 0, px: 0, py: 0, fails: 0, shy: new Set() });
