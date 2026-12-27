// Computer players: who they are, which side they join, and how they aim, bowl and tilt. No drawing in here.
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, NAMES = ['Dial bot', 'Bell bot', 'Buzz bot', 'Coil bot', 'Plug bot', 'Tone bot', 'Cord bot'], LOOKS = [3, 1, 2, 4, 5, 0, 7, 6];
export const LEVEL = { id: 'bot', label: 'Bot level', values: ['easy', 'medium', 'hard'], names: ['Easy', 'Medium', 'Hard'], at: 0 };
const COUNT = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'];

/** How many bots n people may add. Games with sides need at least one opponent. info.field: seats in all, when bots may take more than people can. */
export function range(info, n) { const lo = info.versus && n < 2 ? 1 : 0, hi = Math.max(lo, (info.field || info.max) - n); return Array.from({ length: hi - lo + 1 }, (_, i) => lo + i); }
/** What to use before anyone has chosen: enough to even up the sides, or nobody. */
export const usual = (info, n) => info.crowd ? Math.max(0, info.crowd - n) : info.versus && n < info.max ? n % 2 : 0;
export const choice = (info, n) => { const values = range(info, n); return { id: 'bots', label: 'Bots', values, names: values.map(v => v && values.length > 5 ? String(v) : COUNT[v]) }; };
export function makeBots(n, level, people, seated) { const used = new Set(seated.map(p => p.look)), looks = LOOKS.filter(l => !used.has(l)); return Array.from({ length: n }, (_, i) => ({ id: 'bot' + (i + 1), kind: 'bot', bot: level, name: NAMES[i], look: looks[i], ...people[looks[i]], on: true, set: true, raw: { x: 0, y: 0 }, input: { x: 0, y: 0, roll: 0, energy: 0, btn: 0 }, pad: null })); }
/** Two sides: people take turns, then each bot joins the shorter side (the far one when level). */
export function teams(people, bots) { const t = [[], []]; people.forEach((p, i) => t[i % 2].push(p)); for (const b of bots) t[t[0].length < t[1].length ? 0 : 1].push(b); return t; }

// ---- cork shot: pick something, bring the sight to it, fire, sometimes off the mark ----
export const SHOT = { easy: { speed: 1.1, rest: 1.05, sure: .62 }, medium: { speed: 1.8, rest: .7, sure: .76 }, hard: { speed: 3, rest: .42, sure: .88 } };
/** things: [{o, x, y, r, pts}] in sight coordinates (-1..1). Moves p.input and returns true to fire. */
export function hunt(m, p, things, dt, rand = Math.random) {
  const L = SHOT[p.bot], i = p.input; m.rest = (m.rest ?? L.rest * (1 + rand())) - dt; let t = things.find(q => q.o === m.o);
  if (!t) { m.o = null; const good = things.filter(q => q.pts > 0 && Math.abs(q.x) < .97 && Math.abs(q.y) < .95); if (!good.length) return false; t = good.map(q => ({ q, s: q.pts * (.5 + rand()) / (.5 + Math.hypot(q.x - i.x, q.y - i.y)) })).sort((a, b) => b.s - a.s)[0].q; m.o = t.o; m.last = [t.x, t.y]; const off = rand() < L.sure ? .35 * t.r : t.r * (1.9 + rand()), a = rand() * 6.28; m.off = [Math.cos(a) * off, Math.sin(a) * off]; }
  const gx = t.x + (t.x - m.last[0]) * 2 + m.off[0], gy = t.y + (t.y - m.last[1]) * 2 + m.off[1], dx = gx - i.x, dy = gy - i.y, d = Math.hypot(dx, dy) || 1e-6, go = Math.min(d, L.speed * dt); m.last = [t.x, t.y]; i.x = clamp(i.x + dx / d * go, -1, 1); i.y = clamp(i.y + dy / d * go, -1, 1);
  if (m.rest > 0 || d - go > .012) return false; m.rest = L.rest * (.7 + rand() * .6); m.o = null; return true;
}

// ---- bowling: line up on what is still standing, with a wobble ----
export const BOWL = { easy: .5, medium: .25, hard: .1 };
export function bowl(level, pins, rand = Math.random) {
  const up = pins.filter(p => !p.down && !p.gone).sort((a, b) => a.y - b.y), near = up[0], full = up.length === 10, x = !near ? 0 : full ? .06 : near.x, stand = clamp(Math.round(x / .4 / .25) * .25, -1, 1);
  return { stand, power: .45 + rand() * .25, aim: clamp((x - stand * .4) / .65 + (rand() + rand() - 1) * BOWL[level] * 1.5, -1, 1), spin: 0 };
}

// ---- tilt maze: follow the safe route from square to square ----
export const TILT = { easy: .55, medium: .85, hard: 1.3 };
export function tilt(m, ball, maze, level) {
  if (m.maze !== maze || ball.into) { m.maze = maze; m.k = 0; } const at = i => ({ x: maze.path[i] % maze.w + .5, y: Math.floor(maze.path[i] / maze.w) + .5 }); let g = at(m.k); while (m.k < maze.path.length - 1 && Math.hypot(g.x - ball.x, g.y - ball.y) < .2) g = at(++m.k);
  const k = TILT[level], d = .5 * Math.max(1, .8 / k); return { x: clamp((g.x - ball.x) * k - ball.vx * d, -1, 1), y: clamp((g.y - ball.y) * k - ball.vy * d, -1, 1) };
}
