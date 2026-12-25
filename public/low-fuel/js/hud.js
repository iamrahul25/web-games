// In-match display: fuel dial, health, ammo, minimap, feed, toasts, hints, and markers drawn over the arena.
import { TAU, clamp, damp } from './util.js';
import { WEAPONS, NADES, POWERS, TEAM_COLORS } from './data.js';
import { drawGun, drawNade, drawFlag, INK } from './art.js';
import { FONT } from './fx.js';
import { touch, stickRadius } from './input.js';
import { table } from './ui.js';

const el = document.getElementById('hud'); let N = {}, last = {}, lag = 1, needle = 0, hitT = 0, hitHead = false, koT = 0, dirs = [], hintI = 0, hintT = 0, hintDone = null, mini = null;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const I = { melee: '<path d="M6 11V8a2 2 0 0 1 4 0V7a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v6a6 6 0 0 1-6 6h-1a5 5 0 0 1-5-5zM10 8v4M14 8v4"/>', swap: '<path d="M4 8h14l-4-4M20 16H6l4 4"/>', reload: '<path d="M19 12a7 7 0 1 1-2.200-5.100L19 9M19 4v5h-5"/>', zoom: '<circle cx="10.500" cy="10.500" r="6"/><path d="m15 15 5 5M8 10.500h5"/>', nadeNext: '<path d="M8 5l7 7-7 7"/>' };
const btn = (k, l) => `<button data-btn="${k}" aria-label="${l}"><svg viewBox="0 0 24 24">${I[k] || ''}</svg></button>`;

export function start(w) {
  const arc = 'M14 62a46 46 0 0 1 92 0';
  el.innerHTML = `<div class="tl"><svg class="dial" viewBox="0 0 120 74"><path d="${arc}" fill="rgba(12,24,32,.78)" stroke="rgba(12,24,32,.78)" stroke-width="20" stroke-linecap="round"/><path d="${arc}" fill="none" stroke="#f6ead0" stroke-width="7" stroke-linecap="round"/><path d="M14 62a46 46 0 0 1 9-27" fill="none" stroke="#ff5b4a" stroke-width="7" stroke-linecap="round"/><text x="25" y="67" font-size="15" font-weight="800" fill="#f6ead0">E</text><text x="86" y="67" font-size="15" font-weight="800" fill="#f6ead0">F</text><path class="hand" d="M60 62V25" stroke="#ffc53d" stroke-width="5" stroke-linecap="round"/><circle class="hub" cx="60" cy="62" r="6" fill="#ffc53d"/></svg>
  <div class="hp"><div class="n"><span id="h-hp"></span><small id="h-run"></small></div><div class="hbar" id="h-bar"><i class="lag"></i><i class="cur"></i><i class="sh"></i></div><div class="buffs" id="h-buff"></div></div></div>
  <div class="tc" id="h-top"></div><button class="menuBtn" id="h-menu" aria-label="Pause"><i></i></button>
  <div class="tr"><canvas id="h-map"></canvas><div class="feed" id="h-feed"></div></div>
  <div class="br"><div class="gname" id="h-gn"></div><div class="gun"><canvas id="h-gun" width="180" height="72"></canvas><div class="ammo" id="h-ammo"></div></div><div class="ncount"><canvas id="h-nade" width="48" height="48"></canvas><span id="h-nc"></span></div></div>
  <div class="toast" id="h-toast"></div><div class="hint" id="h-hint"></div><div class="dead" id="h-dead" hidden></div><div class="board" id="h-board" hidden></div>
  <div class="pad"><button data-btn="nade" aria-label="Grenade"><canvas id="h-nade2" width="72" height="72"></canvas><i id="h-nc2"></i></button>${btn('nadeNext', 'Next grenade')}${btn('melee', 'Punch')}${btn('swap', 'Switch weapon')}${btn('reload', 'Reload')}${btn('zoom', 'Zoom')}</div>`;
  N = {}; el.querySelectorAll('[id^=h-]').forEach((n) => (N[n.id.slice(2)] = n)); N.dial = el.querySelector('.dial'); N.hand = el.querySelector('.hand'); [N.lag, N.cur, N.sh] = N.bar.children; last = {}; lag = 1; dirs = []; hintI = 0; hintT = 0; hitT = koT = 0; hintDone = null; el.hidden = false;
  const t = w.terrain, k = Math.min(190 / t.W, 108 / t.H); mini = document.createElement('canvas'); mini.width = Math.round(t.W * k); mini.height = Math.round(t.H * k); mini.k = k; const c = mini.getContext('2d'), im = c.createImageData(mini.width, mini.height);
  for (let y = 0; y < mini.height; y++) for (let x = 0; x < mini.width; x++) { const q = (y * mini.width + x) * 4, wx = (x + 0.5) / k, wy = (y + 0.5) / k, d = t.dist(wx, wy), liq = d > 0 && w.liquidAt(wx, wy); const col = d < 0 ? [143, 166, 170, 255] : liq ? (liq.type === 'lava' ? [255, 122, 46, 210] : [70, 170, 200, 200]) : [0, 0, 0, 0]; im.data.set(col, q); }
  c.putImageData(im, 0, 0); N.map.width = mini.width * 2; N.map.height = mini.height * 2; const css = Math.min(1, innerHeight / 620); N.map.style.width = mini.width * css + 'px'; N.map.style.height = mini.height * css + 'px';
}
export const hide = () => { el.hidden = true; el.innerHTML = ''; };
const set = (k, v, fn) => { if (last[k] !== v) { last[k] = v; fn(v); } };

export function toast(html, cls = '', ms = 1500) { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; N.toast.append(d); while (N.toast.children.length > 4) N.toast.firstChild.remove(); setTimeout(() => d.classList.add('out'), ms); setTimeout(() => d.remove(), ms + 320); }
const HOW = { punch: 'punch', drum: 'fuel drum', fall: 'the drop', lava: 'lava', fire: 'fire', gas: 'Old Socks', pulse: 'Blackout' };
export const howName = (h) => HOW[h] || (WEAPONS[h] || NADES[h] || { name: h }).name;
export function feed(e, w) {
  const d = document.createElement('div'), nm = (f) => (w.teams ? `<span style="color:${TEAM_COLORS[f.team]}">${esc(f.name)}</span>` : esc(f.name)); if (e.e === w.me || e.by === w.me) d.className = 'me';
  d.innerHTML = e.by ? `${nm(e.by)}<em>${esc(howName(e.how))}</em>${nm(e.e)}` : `${nm(e.e)}<em>lost to</em>${esc(howName(e.how))}`; N.feed.append(d); while (N.feed.children.length > 4) N.feed.firstChild.remove(); setTimeout(() => d.remove(), 5000);
}
export function hitMark(head) { hitT = 0.16; hitHead = head; } export function koMark() { koT = 0.35; }
export function hurtFrom(me, from) { if (from) dirs.push({ a: Math.atan2(from.y - me.y, from.x - me.x), t: 1 }); if (dirs.length > 5) dirs.shift(); }

const HINTS = [
  [() => (touch.on ? 'Left thumb: slide to run' : 'Run with <kbd>A</kbd> <kbd>D</kbd>'), (w) => Math.abs(w.me.vx) > 120], [() => (touch.on ? 'Push the left thumb up to fly' : 'Hold <kbd>W</kbd> or <kbd>Space</kbd> to fly'), (w) => w.me.jetting && w.me.air > 0.5], [() => 'Let go to refill. Standing on the ground fills the tank fastest', (w) => w.me.onGround && w.me.fuel < 99],
  [() => (touch.on ? 'Right thumb: drag to aim and fire' : 'Aim with the mouse, <kbd>left button</kbd> fires'), (w) => w.me.shotsFired > 3], [() => (touch.on ? 'Hold the grenade button, drag, let go' : 'Hold the <kbd>right button</kbd> to aim a grenade, let go to throw'), (w) => w.me.throwT > 0], [() => 'Pick up the floating weapons. They hit harder than your own', (w) => !!w.me.slots[1]],
];
export function update(w, dt, showBoard, teach) {
  const f = w.me, slot = f.slots[f.cur], W = WEAPONS[slot.id], hp = Math.max(0, f.hp) / f.maxHp; needle = damp(needle, f.alive ? f.fuel / 100 : 0, 12, dt); lag = f.hp / f.maxHp < lag ? damp(lag, hp, 3, dt) : hp; hitT -= dt; koT -= dt; for (const d of dirs) d.t -= dt * 1.1; dirs = dirs.filter((d) => d.t > 0);
  N.hand.style.transform = `rotate(${-82 + needle * 164 + (f.jetting ? Math.sin(w.t * 60) * 1.4 : 0)}deg)`; set('low', f.alive && f.fuel < 22, (v) => N.dial.classList.toggle('low', v));
  set('hp', Math.ceil(Math.max(0, f.hp)), (v) => { N.hp.textContent = v; N.cur.style.transform = `scaleX(${hp})`; }); N.lag.style.transform = `scaleX(${lag})`; set('sh', Math.round(f.shield), (v) => (N.sh.style.transform = `scaleX(${v / 75})`)); set('hurt', hp < 0.35, (v) => N.bar.classList.toggle('hurt', v)); set('run', f.streak, (v) => (N.run.textContent = v > 1 ? `Run of ${v}` : ''));
  const b = []; if (f.powerT > 0) b.push(['power', f.powerT]); if (f.tankT > 0) b.push(['tank', f.tankT]); if (f.ghostT > 0) b.push(['ghost', f.ghostT]); if (f.shield > 0) b.push(['shield', f.shieldT]); set('buff', b.map(([k, t]) => k + Math.ceil(t)).join(), () => (N.buff.innerHTML = b.map(([k, t]) => `<span style="--c:${POWERS[k].color}">${POWERS[k].name} ${Math.ceil(t)}</span>`).join('') + (f.jam > 0 ? '<span style="--c:#b58cff">Jet jammed</span>' : ''))); 
  set('gun', slot.id + slot.dual, () => { const c = N.gun.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 180, 72); const s = Math.min(3, 150 / (W.len + 22)); c.setTransform(s, 0, 0, s, 90 - W.len * 0.36 * s, 36); if (slot.dual) { c.globalAlpha = 0.55; c.translate(5, -4); drawGun(c, slot.id, null); c.translate(-5, 4); c.globalAlpha = 1; } drawGun(c, slot.id, null); N.gn.textContent = W.name + (slot.dual ? ' ×2' : ''); });
  const am = f.reloadT > 0 ? '··' : slot.mag; set('ammo', am + '/' + (slot.own ? '∞' : slot.spare), () => { N.ammo.innerHTML = `${am}<small> / ${slot.own ? '∞' : slot.spare}</small>`; N.ammo.classList.toggle('low', f.reloadT <= 0 && slot.mag <= W.mag * 0.25); });
  set('nade', f.nade + f.nadeCount[f.nade], () => { for (const [cv, s] of [[N.nade, 2.1], [N.nade2, 3.2]]) { const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 99, 99); c.setTransform(s, 0, 0, s, cv.width / 2, cv.height / 2 + s); c.globalAlpha = f.nadeCount[f.nade] ? 1 : 0.35; drawNade(c, f.nade); } N.nc.textContent = `${NADES[f.nade].name} ${f.nadeCount[f.nade]}`; N.nc2.textContent = f.nadeCount[f.nade]; });
  const mm = `${Math.floor(w.clock / 60)}:${String(Math.floor(w.clock % 60)).padStart(2, '0')}`; let top;
  if (w.mode === 'waves') top = `<span>Wave ${Math.max(1, w.wave.n)}</span><small>${w.wave.phase === 'rest' ? `next in ${Math.ceil(Math.max(0, w.wave.timer))}` : w.wave.left + ' left'}</small><span style="color:var(--red)">${'♥'.repeat(Math.max(0, w.wave.lives))}</span>`;
  else if (w.mode === 'ffa') { const r = w.ranking(), lead = r[0] === f ? r[1] : r[0]; top = `<span>${f.kills}</span><small>you, #${r.indexOf(f) + 1}</small><span class="clock">${mm}</span><small>${esc(lead ? lead.name : '')}</small><span>${lead ? lead.kills : 0}</span>`; }
  else top = `<span class="a">${w.score[0]}</span><small>to ${w.target}</small><span class="clock">${mm}</span><small>to ${w.target}</small><span class="b">${w.score[1]}</span>`;
  set('top', top, () => (N.top.innerHTML = top)); set('hot', w.clock < 30 && w.mode !== 'waves', (v) => N.top.classList.toggle('hot', v));
  // hints and prompts
  let hint = ''; if (teach && hintI < HINTS.length) { hintT += dt; if (hintDone === null && HINTS[hintI][1](w) && hintT > 1) hintDone = 0.6; if (hintDone !== null && (hintDone -= dt) <= 0) { hintI++; hintT = 0; hintDone = null; } if (hintI < HINTS.length && !(hintI === 5 && hintT > 14)) hint = `<div>${HINTS[hintI][0]()}</div>`; }
  if (f.alive && f.near) hint += `<button class="swap" data-btn="grab">${touch.on ? 'Tap to take' : '<kbd>E</kbd> Take'} ${WEAPONS[f.near.item].name}, leave ${WEAPONS[f.slots[1].id].name}</button>`; set('hint', hint, () => (N.hint.innerHTML = hint));
  const out = !f.alive && !w.over && !(w.mode === 'waves' && w.wave.lives <= 0), wait = Math.ceil(2.6 - f.deadT), dead = out ? `<b>${f.killer ? `${esc(f.killer.name)} got you` : 'That was on you'}</b><p>${f.killer ? `${Math.ceil(Math.max(0, f.killer.hp))} health left. ` : ''}Back in ${Math.max(1, wait)}</p>` : ''; set('dead', dead, () => { N.dead.hidden = !dead; N.dead.innerHTML = dead; });
  set('board', showBoard ? table(w) : '', (v) => { N.board.hidden = !v; N.board.innerHTML = v; });
  radar(w); return hintI >= HINTS.length;
}
function radar(w) {
  const c = N.map.getContext('2d'), k = mini.k * 2, f = w.me; c.clearRect(0, 0, N.map.width, N.map.height); c.globalAlpha = 0.75; c.drawImage(mini, 0, 0, N.map.width, N.map.height); c.globalAlpha = 1; const dot = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x * k, y * k, r, 0, TAU); c.fill(); };
  for (const it of w.items) if (it.ready && it.kind === 'power') dot(it.x, it.y, 5, POWERS[it.item].color); else if (it.ready && it.kind === 'weapon' && f.suit === 'magpie') dot(it.x, it.y, 3, '#ffe9a8');
  for (const e of w.fighters) if (e.alive && e !== f) { const ally = !w.foes(f, e); if (ally) dot(e.x, e.y, 5, TEAM_COLORS[0]); else if (e.hidden < 0.5 && (e.boss || e.fireT > -0.8 || (Math.hypot(e.x - f.x, e.y - f.y) < 900 && w.terrain.clear(f.x, f.y, e.x, e.y)))) dot(e.x, e.y, e.boss ? 8 : 5, TEAM_COLORS[1]); }
  if (w.flags) for (const g of w.flags) { c.fillStyle = TEAM_COLORS[g.team]; c.fillRect(g.x * k - 1, g.y * k - 14, 11, 8); c.fillRect(g.x * k - 2, g.y * k - 14, 2, 15); }
  if (f.alive) { dot(f.x, f.y, 7, INK); dot(f.x, f.y, 5, '#fff'); }
}

// ---------- drawn in world space ----------
export function worldMarks(c, w, z, t) {
  const me = w.me, k = 1 / Math.min(1, z); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  if (w.flags) for (const g of w.flags) { const home = g.home; c.fillStyle = TEAM_COLORS[g.team] + '55'; c.beginPath(); c.ellipse(home.x, home.y + 1, 40, 8, 0, 0, TAU); c.fill(); drawFlag(c, g.x, g.carrier ? g.carrier.y : g.y, TEAM_COLORS[g.team], t, g.carrier ? g.carrier.face : 0); }
  for (const f of w.fighters) {
    if (!f.alive || f === me || f.hidden > 0.5) continue; const ally = me && !w.foes(me, f), y = f.y - 46 * f.scale; if (w.demo) continue;
    if (!ally && f.hurtT > 3 && !f.boss && f.hp >= f.maxHp) { if (w.teams) continue; }
    c.font = `700 ${11 * k}px ${FONT}`; c.lineWidth = 3 * k; c.strokeStyle = INK; c.lineJoin = 'round'; c.globalAlpha = 0.92; c.fillStyle = w.teams ? TEAM_COLORS[f.team] : '#f6ead0'; c.strokeText(f.name, f.x, y - 7 * k); c.fillText(f.name, f.x, y - 7 * k);
    if (f.hp < f.maxHp || f.boss) { const bw = (f.boss ? 74 : 34) * k, bh = 4 * k; c.fillStyle = INK; c.fillRect(f.x - bw / 2 - 1.5, y - 3 * k - 1.5, bw + 3, bh + 3); c.fillStyle = ally ? '#7fd672' : '#ff5b4a'; c.fillRect(f.x - bw / 2, y - 3 * k, bw * clamp(f.hp / f.maxHp, 0, 1), bh); } c.globalAlpha = 1;
  }
}
export function aimMarks(c, w, z, t) {
  const f = w.me; if (!f.alive) return; const W = w.weapon(f), s = w.shoulder(f);
  // Little fuel ring beside the pilot, only while the tank is not full.
  if (f.fuel < 98 && f.tankT <= 0) { const k = 1 / Math.min(1, z), x = f.x - f.face * 34, y = f.y - 6; c.lineWidth = 7 * k; c.strokeStyle = INK + 'cc'; c.lineCap = 'round'; c.beginPath(); c.arc(x + f.face * 34, y, 44, Math.PI / 2 + f.face * (Math.PI / 2 - 0.6), Math.PI / 2 + f.face * (Math.PI / 2 + 0.6), f.face < 0); c.stroke(); const a0 = Math.PI / 2 + f.face * (Math.PI / 2 - 0.6), a1 = a0 + f.face * 1.2 * (f.fuel / 100); c.lineWidth = 3.6 * k; c.strokeStyle = f.jetLock || f.fuel < 22 ? '#ff5b4a' : '#ffc53d'; c.beginPath(); c.arc(x + f.face * 34, y, 44, a0, a1, f.face < 0); c.stroke(); }
  if (f.nadeCharge > 0) {
    const n = NADES[f.nade], [vx0, vy0] = w.nadeVelocity(f, f.aim, f.nadeCharge); let x = s.x, y = s.y - 6, vx = vx0, vy = vy0, d = 0; c.fillStyle = n.color; const h = 1 / 60;
    for (let i = 0; i < 130; i++) { vy += w.g * h; const q = w.terrain.cast(x, y, vx * h, vy * h, 6); if (q <= 1) { x += vx * h * q; y += vy * h * q; if (f.nade !== 'frag' && f.nade !== 'gas' && f.nade !== 'pulse') break; const m = w.terrain.normal(x, y), vn = vx * m.x + vy * m.y; vx = (vx - vn * m.x) * 0.78 - vn * m.x * 0.46; vy = (vy - vn * m.y) * 0.78 - vn * m.y * 0.46; x += m.x; y += m.y; if (++d > 2) break; } else { x += vx * h; y += vy * h; } if (i % 4 === ((t * 14) | 0) % 4) { c.globalAlpha = 0.95 - i / 170; c.beginPath(); c.arc(x, y, 3.4, 0, TAU); c.fill(); } }
    c.globalAlpha = 0.7; c.strokeStyle = n.color; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 13, 0, TAU); c.stroke(); c.globalAlpha = 1; return;
  }
  if (W.laser || (touch.on && touch.aim)) { const m = w.muzzle(f, W.len), L = W.laser ? 2200 : Math.min(W.range[2], 520), dx = Math.cos(f.aim) * L, dy = Math.sin(f.aim) * L, q = Math.min(1, w.terrain.cast(m.x, m.y, dx, dy)); if (W.laser) { c.strokeStyle = '#ff5b4a'; c.globalAlpha = 0.5; c.lineWidth = 1.6; c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(m.x + dx * q, m.y + dy * q); c.stroke(); c.globalAlpha = 0.9; c.fillStyle = '#ff5b4a'; c.beginPath(); c.arc(m.x + dx * q, m.y + dy * q, 3.4, 0, TAU); c.fill(); } else { c.fillStyle = '#fff'; for (let i = 1; i <= 9; i++) { const u = i / 9; if (u > q) break; c.globalAlpha = 0.62 - u * 0.5; c.beginPath(); c.arc(m.x + dx * u, m.y + dy * u, 2.6, 0, TAU); c.fill(); } } c.globalAlpha = 1; }
}
// ---------- drawn in screen space ----------
export function screenMarks(c, w, vw, vh, cam, mouse, fx) {
  const f = w.me, cx = vw / 2, cy = vh / 2;
  for (const d of dirs) { const r = Math.min(vw, vh) * 0.3; c.globalAlpha = Math.min(1, d.t * 1.5) * 0.85; c.strokeStyle = '#ff5b4a'; c.lineWidth = 9 * d.t + 2; c.lineCap = 'round'; c.beginPath(); c.arc(cx, cy, r, d.a - 0.2, d.a + 0.2); c.stroke(); } c.globalAlpha = 1;
  if (fx.flash > 0 || (f.alive && f.hp < f.maxHp * 0.3)) { const a = Math.max(fx.flash * 0.6, f.alive && f.hp < f.maxHp * 0.3 ? 0.3 + Math.sin(w.t * 6) * 0.1 : 0), g = c.createRadialGradient(cx, cy, vh * 0.35, cx, cy, Math.hypot(cx, cy)); g.addColorStop(0, 'rgba(216,40,30,0)'); g.addColorStop(1, `rgba(216,40,30,${a})`); c.fillStyle = g; c.fillRect(0, 0, vw, vh); }
  // Arrows for flags, bosses and the last few enemies when they are off screen.
  const arrow = (x, y, col) => { const p = cam.toScreen(x, y), m = 34; if (p.x > m && p.x < vw - m && p.y > m && p.y < vh - m) return; const a = Math.atan2(p.y - cy, p.x - cx), k = Math.min((cx - m) / Math.abs(Math.cos(a) || 1e-6), (cy - m) / Math.abs(Math.sin(a) || 1e-6)); c.save(); c.translate(cx + Math.cos(a) * k, cy + Math.sin(a) * k); c.rotate(a); c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(12, 0); c.lineTo(-8, -9); c.lineTo(-3, 0); c.lineTo(-8, 9); c.closePath(); c.stroke(); c.fill(); c.restore(); };
  if (w.flags) for (const g of w.flags) if (g.carrier !== f) arrow(g.x, g.y - 20, TEAM_COLORS[g.team]); if (f.flagged) arrow(w.flags[0].home.x, w.flags[0].home.y, '#ffffff');
  if (w.mode === 'waves') { const l = w.fighters.filter((e) => e.alive && !e.human); if (l.length < 4 || l.some((e) => e.boss)) for (const e of l) if (l.length < 4 || e.boss) arrow(e.x, e.y, e.boss ? '#ffc53d' : '#ff5b4a'); }
  if (touch.on) { const r = stickRadius(); for (const k of ['move', 'aim']) { const s = touch[k], q = s || { ox: k === 'move' ? vw * 0.12 + 20 : vw - vh * 0.24, oy: vh - vh * 0.24, x: 0, y: 0 }; c.globalAlpha = s ? 0.6 : 0.3; c.lineWidth = 3; c.strokeStyle = k === 'aim' && touch.firing ? '#ff6b35' : '#f6ead0'; c.fillStyle = 'rgba(12,24,32,.38)'; c.beginPath(); c.arc(q.ox, q.oy, r, 0, TAU); c.fill(); c.stroke(); c.fillStyle = c.strokeStyle; c.beginPath(); c.arc(q.ox + q.x * r, q.oy + q.y * r, r * 0.42, 0, TAU); c.fill(); } c.globalAlpha = 1; }
  const p = touch.on ? null : mouse; if (p && f.alive) {
    const W = w.weapon(f), gap = 7 + ((W.spread + f.bloom) * 170) + f.recoil * 5, x = p.x, y = p.y; for (const [lw, col] of [[5, INK], [2.4, '#ffffff']]) { c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; c.moveTo(x + Math.cos(a) * gap, y + Math.sin(a) * gap); c.lineTo(x + Math.cos(a) * (gap + 8), y + Math.sin(a) * (gap + 8)); } c.stroke(); } c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 1.8, 0, TAU); c.fill();
    const ring = (k, col) => { c.strokeStyle = INK + '99'; c.lineWidth = 6; c.beginPath(); c.arc(x, y, 23, 0, TAU); c.stroke(); c.strokeStyle = col; c.lineWidth = 3.4; c.beginPath(); c.arc(x, y, 23, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke(); }; if (f.reloadT > 0) ring(1 - f.reloadT / f.reloadFull, '#ffc53d'); else if (f.chargeT > 0) ring(clamp(f.chargeT / 0.55, 0, 1), '#c77dff'); else if (f.spinT > 0 && f.spinT < 1) ring(f.spinT, '#ff6b35');
  }
  if (hitT > 0 || koT > 0) { const t = p && f.alive ? p : cam.toScreen(f.x + Math.cos(f.aim) * 200, f.y + Math.sin(f.aim) * 200), k = koT > 0 ? koT / 0.35 : hitT / 0.16, r = (koT > 0 ? 15 : 10) + (1 - k) * 5; c.globalAlpha = k; for (const [lw, col] of [[6, INK], [3, koT > 0 ? '#ff5b4a' : hitHead ? '#ffcf3f' : '#ffffff']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2; c.moveTo(t.x + Math.cos(a) * r, t.y + Math.sin(a) * r); c.lineTo(t.x + Math.cos(a) * (r + 9), t.y + Math.sin(a) * (r + 9)); } c.stroke(); } c.globalAlpha = 1; }
}
