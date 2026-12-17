/* =====================================================================
   The game: two pictures, tap what differs
   ===================================================================== */
const $ = (id) => document.getElementById(id), NS = 'http://www.w3.org/2000/svg';
const ORDER = ['park', 'kitchen', 'candy', 'beach', 'space', 'farm', 'picnic', 'sea', 'bedroom', 'street', 'desk', 'station', 'toyshop', 'market'].filter((id) => SCENES[id]);
const pics = [$('A'), $('B')].map((box) => ({ box, art: box.querySelector('.art'), marks: box.querySelector('.marks'), twin: box.querySelector('.twin') }));
let sc = null, diffs = [], found = 0, misses = 0, hints = 3, used = 0, t0 = 0, done = false, round = 0;

// every change, with the zone build.mjs measured for it
const changesOf = (s) => s.changes.map(([id, set]) => { const [x, y, rx, ry] = ZONES[s.id][id]; return { id, set, x, y, rx, ry }; });
function pick() {
  const all = changesOf(sc);
  if (round === 1) return sc.first.map((id) => all.find((c) => c.id === id));
  const out = [], last = diffs.map((d) => d.id);
  for (let guard = 0; out.length < sc.count && guard < 2000; guard++) {
    const c = all[Math.floor(Math.random() * all.length)];
    if (out.some((d) => d.id === c.id || (Math.abs(d.x - c.x) < d.rx + c.rx && Math.abs(d.y - c.y) < d.ry + c.ry))) continue;
    if (guard < 400 && last.includes(c.id)) continue;
    out.push(c);
  }
  return out;
}
function open(id) {
  sc = SCENES[id] || SCENES[ORDER[0]]; round = 0; diffs = [];
  const [a, b, c, d] = sc.page, root = document.documentElement.style;
  root.setProperty('--p1', a); root.setProperty('--p2', b); root.setProperty('--night', c); root.setProperty('--deep', d);
  $('title').textContent = sc.title; $('level').textContent = sc.level; $('level').className = 'level ' + sc.level.toLowerCase();
  $('sub').innerHTML = `Tap the ${sc.count} differences<span class="long"> on either picture</span>`; $('pics').setAttribute('aria-label', `Two pictures: ${sc.title}`);
  document.title = `Double Take: ${sc.title} (preview)`;
  if (location.hash.slice(1) !== sc.id) history.replaceState(null, '', '#' + sc.id);
  start();
}
function start() {
  round++; diffs = pick().map((d) => ({ ...d, found: false }));
  found = misses = used = 0; hints = 3; done = false; t0 = performance.now();
  // each change lands on a random picture, so neither one is "the original"
  const sides = [{}, {}];
  diffs.forEach((d) => Object.assign(sides[round > 1 && Math.random() < 0.5 ? 0 : 1], d.set));
  pics.forEach((p, i) => { p.art.innerHTML = paint(sc, sides[i]); p.marks.innerHTML = ''; });
  $('end').hidden = true; $('stamps').innerHTML = '<i></i>'.repeat(diffs.length); $('stamps').style.setProperty('--n', diffs.length); hud(); tick();
}
const STAR = 'M12 2.2 14.9 8.3 21.6 9.2 16.7 13.8 18 20.5 12 17.2 6 20.5 7.3 13.8 2.4 9.2 9.1 8.3Z';
function hud() {
  $('count').textContent = `${found} of ${diffs.length} found`;
  $('nHint').textContent = hints; $('bHint').disabled = !hints || done; $('bHint').setAttribute('aria-label', `Hint, ${hints} left`);
}
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const tick = () => { if (!done) $('time').textContent = clock(Math.floor((performance.now() - t0) / 1000)); };
setInterval(tick, 250);

const mark = (p, html) => { const t = document.createElementNS(NS, 'g'); t.innerHTML = html; p.marks.appendChild(t); return t; };
// a slightly wobbly loop, as if drawn with a marker
function loop(d) { let s = ''; for (let i = 0; i <= 40; i++) { const t = i / 40, a = -2 + t * 6.75, r = 1.02 + Math.sin(a * 2 + d.x) * 0.035 + t * 0.05; s += (i ? 'L' : 'M') + n(d.x + Math.cos(a) * r * d.rx) + ' ' + n(d.y + Math.sin(a) * r * d.ry); } return s; }
const onScreen = (p, x, y) => { const b = p.art.getBoundingClientRect(); return [b.left + x * b.width / 800, b.top + y * b.height / 600, b.width / 800]; };

function tap(p, e) {
  wake(); if (done) return;
  const b = p.art.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 800, y = (e.clientY - b.top) / b.height * 600;
  if (x < 0 || y < 0 || x > 800 || y > 600) return;
  const slack = Math.max(6, 14 * 800 / b.width * 0.6), hit = (d) => Math.hypot((d.x - x) / (d.rx + slack), (d.y - y) / (d.ry + slack)) <= 1;
  const d = diffs.filter((q) => !q.found && hit(q)).sort((q, w) => Math.hypot(q.x - x, q.y - y) - Math.hypot(w.x - x, w.y - y))[0];
  if (d) return hitDiff(d);
  if (diffs.some((q) => q.found && hit(q))) return;
  misses++; sound.miss();
  const c = `M${n(x - 14)} ${n(y - 14)}l28 28m0-28l-28 28`, m = mark(p, `<g class="miss"><path d="${c}" stroke="#fff" stroke-width="13"/><path d="${c}" stroke="#39465c" stroke-width="7"/></g>`);
  setTimeout(() => m.remove(), 900);
  p.box.classList.remove('shake'); void p.box.offsetWidth; p.box.classList.add('shake');
}
function hitDiff(d) {
  d.found = true;
  $('stamps').children[found].innerHTML = `<svg viewBox="0 0 24 24" style="rotate:${[-9, 7, -4, 11, -7][found % 5]}deg"><path d="${STAR}" fill="#f2b544" stroke="#c9812a" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
  found++; sound.found(found); if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate(15);
  for (const p of pics) { mark(p, `<path class="ring" pathLength="100" d="${loop(d)}"/><path class="ring top" pathLength="100" d="${loop(d)}"/>`); burst(...onScreen(p, d.x, d.y), d.rx, d.ry); }
  if (found === diffs.length) win(); hud();
}
$('bHint').onclick = () => {
  wake(); const d = diffs.find((q) => !q.found); if (done || !hints || !d) return;
  hints--; used++; sound.hint(); hud();
  const r = d.rx + 30, v = d.ry + 30, a = `M0 0H800V600H0ZM${d.x - r} ${d.y}a${r} ${v} 0 1 0 ${2 * r} 0a${r} ${v} 0 1 0 ${-2 * r} 0Z`;
  for (const p of pics) { const m = mark(p, `<g class="spot"><path d="${a}" fill="#0a1a2a" fill-opacity=".66" fill-rule="evenodd"/><ellipse cx="${d.x}" cy="${d.y}" rx="${r}" ry="${v}" fill="none" stroke="#ffe6a0" stroke-width="5"/></g>`); setTimeout(() => m.remove(), 2800); }
};
function win() {
  tick(); done = true; const secs = Math.floor((performance.now() - t0) / 1000), stars = !used && misses <= 2 ? 3 : used <= 1 && misses <= 5 ? 2 : 1, my = round, at = sc;
  setTimeout(() => { if (my !== round || at !== sc) return; sound.win(); confetti(); }, 500);
  setTimeout(() => {
    if (my !== round || at !== sc) return;
    $('stars').innerHTML = [0, 1, 2].map((i) => `<svg viewBox="0 0 24 24"><path d="${STAR}" fill="${i < stars ? '#f2b544' : '#eadcbc'}" stroke="${i < stars ? '#c9812a' : '#d2c19b'}" stroke-width="1" stroke-linejoin="round"/></svg>`).join('');
    $('endT').textContent = sc.win;
    $('endP').textContent = `You found all ${diffs.length} in ${clock(secs)}` + (misses ? ` with ${misses} ${misses === 1 ? 'miss' : 'misses'}.` : ' without a single miss.');
    const next = SCENES[ORDER[(ORDER.indexOf(sc.id) + 1) % ORDER.length]]; $('bGo').textContent = `Next: ${next.title}`;
    $('end').hidden = false; $('bGo').focus({ preventScroll: true });
  }, 1500);
}
pics.forEach((p, i) => {
  const other = pics[1 - i];
  p.box.addEventListener('pointerdown', (e) => tap(p, e));
  p.box.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const b = p.art.getBoundingClientRect(); other.twin.style.transform = `translate(${e.clientX - b.left}px, ${e.clientY - b.top}px)`; other.twin.classList.add('on'); });
  p.box.addEventListener('pointerleave', () => other.twin.classList.remove('on'));
});
$('bNew').onclick = $('bAgain').onclick = () => { wake(); sound.tap(); start(); };
$('bGo').onclick = () => { wake(); sound.tap(); open(ORDER[(ORDER.indexOf(sc.id) + 1) % ORDER.length]); };

/* ---------- the scene picker ---------- */
let thumbs = false;
function picker(show) {
  $('picker').hidden = !show;
  if (!show) return;
  if (!thumbs) {
    thumbs = true;
    $('grid').innerHTML = ORDER.map((id) => { const s = SCENES[id]; return `<button class="scene" data-id="${id}"><img alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">${paint(s, {})}</svg>`)}"><span>${s.title}</span><b class="level ${s.level.toLowerCase()}">${s.level}</b></button>`; }).join('');
    $('grid').querySelectorAll('.scene').forEach((b) => { b.onclick = () => { sound.tap(); picker(false); open(b.dataset.id); }; });
  }
  $('grid').querySelectorAll('.scene').forEach((b) => b.classList.toggle('on', b.dataset.id === sc.id));
  $('bClose').focus({ preventScroll: true });
}
$('bScenes').onclick = () => { wake(); sound.tap(); picker(true); };
$('bClose').onclick = () => picker(false);
$('picker').onclick = (e) => { if (e.target === $('picker')) picker(false); };
addEventListener('keydown', (e) => { if (e.key === 'Escape') picker(false); });
addEventListener('hashchange', () => { const id = location.hash.slice(1); if (SCENES[id] && id !== sc.id) open(id); });

/* ---------- soft marimba sounds ---------- */
let ac = null, loud = true;
function wake() { if (!loud) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {} }
function note(f, wait = 0, v = 0.09, len = 0.8) {
  if (!ac || !loud) return; const t = ac.currentTime + wait;
  for (const [m, k] of [[1, 1], [2, 0.22], [4, 0.1]]) { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = f * m; a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(v * k, t + 0.008); a.gain.exponentialRampToValueAtTime(0.0001, t + len / (m > 1 ? 3 : 1)); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + len + 0.05); }
}
// a rising scale, long enough for ten finds; past its top it holds the last note
const SC = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1318.5, 1567.98, 1760, 2093, 2349.32, 2637.02], noteAt = (k) => SC[Math.min(k, SC.length - 1)];
const sound = { found: (i) => { note(noteAt(i - 1)); note(noteAt(i + 1), 0.08, 0.06); }, miss: () => { note(196, 0, 0.08, 0.25); note(174.6, 0.07, 0.06, 0.3); }, hint: () => [783.99, 1046.5, 1318.5].forEach((f, i) => note(f, i * 0.09, 0.05)), tap: () => note(659.25, 0, 0.05, 0.25), win: () => [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => note(f, i * 0.12, 0.08, 1.1)) };
const speaker = () => { $('bSound').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="${loud ? 'M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11' : 'M16 9.5l5 5m0-5l-5 5'}"/></svg>`; $('bSound').setAttribute('aria-pressed', loud); };
$('bSound').onclick = () => { loud = !loud; speaker(); wake(); sound.tap(); };

/* ---------- sparkles and confetti ---------- */
const fx = $('fx'), c2 = fx.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)'), HUES = ['#f2b544', '#ee5d5a', '#3fa69b', '#fff3d6', '#5b8fd6'];
let bits = [], last = 0;
const size = () => { const d = Math.min(2, devicePixelRatio || 1); fx.width = innerWidth * d; fx.height = innerHeight * d; c2.setTransform(d, 0, 0, d, 0, 0); };
addEventListener('resize', size); size();
const go = () => { if (!last) { last = performance.now(); requestAnimationFrame(step); } };
function burst(x, y, k, rx, ry) { if (calm.matches) return; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, v = 70 + Math.random() * 90; bits.push({ x: x + Math.cos(a) * rx * k, y: y + Math.sin(a) * ry * k, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 0.7, s: 3 + Math.random() * 4, c: HUES[i % 4], star: 1 }); } go(); }
function confetti() { if (calm.matches) return; for (let i = 0; i < 140; i++) bits.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * 260, vx: Math.random() * 60 - 30, vy: 130 + Math.random() * 150, t: 0, life: 4, s: 7 + Math.random() * 6, c: HUES[i % 5], a: Math.random() * 6 }); go(); }
function step(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; c2.clearRect(0, 0, innerWidth, innerHeight);
  bits = bits.filter((b) => (b.t += dt) < b.life && b.y < innerHeight + 30);
  for (const b of bits) {
    c2.save(); c2.globalAlpha = Math.min(1, (1 - b.t / b.life) * 2); c2.fillStyle = b.c;
    if (b.star) { b.vx *= 0.92; b.vy *= 0.92; } b.x += (b.vx + (b.star ? 0 : Math.sin(b.t * 3 + b.a) * 45)) * dt; b.y += b.vy * dt; c2.translate(b.x, b.y);
    if (b.star) { c2.rotate(b.t * 4); c2.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? b.s * 0.4 : b.s, a = i * 0.785; c2.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c2.fill(); } else { c2.rotate(b.a + b.t * 3); c2.scale(1, Math.cos(b.t * 6 + b.a)); c2.fillRect(-b.s / 2, -b.s / 3, b.s, b.s / 1.5); }
    c2.restore();
  }
  if (bits.length) requestAnimationFrame(step); else { last = 0; c2.clearRect(0, 0, innerWidth, innerHeight); }
}
speaker(); open(location.hash.slice(1));
