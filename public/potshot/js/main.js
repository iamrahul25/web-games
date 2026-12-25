// The match: whose turn it is, input, the CPU's turn, the title screen and the main loop.
import { Terrain, W, H } from './terrain.js';
import { Sim, Tank, STEP } from './sim.js';
import { ALL, WEAPON, stock } from './weapons.js';
import { LAND, LANDS, PAINT, RIVALS, LEVELS, WINDS } from './data.js';
import { plan, tryShot, run, aims } from './brain.js';
import { Scene } from './scene.js';
import { icon, logo, tankPic, sprite, SPR } from './art.js';
import { clamp, rng } from './util.js';
import { save, keep, box, catchUp, starsFor } from './save.js';
import * as ui from './ui.js';
import * as snd from './audio.js';

const GS = window.GS;

const $ = id => document.getElementById(id), scene = new Scene($('view')), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PRIZED = ['regret', 'badweather', 'skyfall', 'crumbs', 'anvil', 'dandelion', 'popcorn', 'rabbit', 'marbles', 'bees', 'needle', 'drain', 'corkscrew', 'fiver', 'trip', 'pinecone', 'bubbles', 'domino', 'fat', 'ripple', 'socket', 'bigsteps', 'balloon', 'porcupine', 'mystery'];
let M = null, demo = null, acc = 0, prev = 0, rnd = rng(Date.now()), sayT = 0, held = {}, holdT = 0, heldBtn = null;
for (const k in SPR) sprite(k);
Object.assign(snd.vol, { sfx: save.sfx, music: save.music });

// ---- page helpers ----
const screen = (html, cls = '') => { $('screen').className = cls; $('screen').innerHTML = html; $('screen').scrollTop = 0; };
const say = (t, s = 1.6) => { $('say').textContent = t; $('say').classList.add('on'); sayT = s; };
const human = () => M && M.phase === 'aim' && !M.paused, me = () => M.players[M.sim.cur], tank = () => M.sim.me;
const look = (paint, body) => ({ paint: PAINT[paint].c, body, id: paint });
function layout() { const con = M && !M.pick ? $('console').offsetHeight : 0; document.documentElement.style.setProperty('--con', con + 'px'); scene.shakeOn = save.shake && !calm; scene.fit(innerWidth, innerHeight, con, !M); }
addEventListener('resize', layout); new ResizeObserver(() => M && layout()).observe($('console'));

// ---- title screen: two tanks taking potshots at the name of the game ----
function showTitle() {
  M = null; $('hud').hidden = $('console').hidden = $('rack').hidden = true; const land = LANDS[0], t = new Terrain().generate(5, 'title', land); t.frozen = true; const a = new Tank(0, 150), b = new Tank(1, 1450); demo = { sim: new Sim({ terrain: t, tanks: [a, b], seed: Date.now() }), wait: 1.6, who: 0, loud: 0, t };
  stamp(); layout(); scene.use(demo.sim, land, [look(save.paint, save.body), look(save.p2paint === save.paint ? (save.paint === 'blue' ? 'red' : 'blue') : save.p2paint, save.p2body)]); screen(ui.title(), 'title');
}
function stamp() { const w = 1000, h = 226, x0 = 300, y0 = 214, d = new Uint32Array((demo.logo ||= logo(w, h)).data.buffer), t = demo.t; demo.count = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = d[y * w + x]; if (c >>> 24 > 120) { t.px[(y + y0) * W + x + x0] = (c | 0xff000000) >>> 0; demo.count++; if (y + y0 < t.top[x + x0]) t.top[x + x0] = y + y0; } } t.mark(x0, y0, x0 + w, y0 + h); }
function lobAt(x, y, i, loud) { const s = demo.sim; if (!s.quiet) return; s.cur = i; const t = s.me, list = ['plain', 'trip', 'fat', 'crumbs', 'pinball', 'bonfire', 'doll', 'popcorn', 'skyfall', 'thunder', 'pinecone', 'porcupine', 'stutter', 'pepper']; let best = null; for (const aim of rnd.shuffle([42, 50, 58, 66, 72])) for (let p = 26; p <= 100; p += 2) { const r = s.trace(t, null, aim, p), d = Math.hypot(r.x - x, r.y - y); if (!best || d < best.d) best = { aim, p, d }; } t.aim = best.aim; if (loud) demo.loud = 5; s.fire(rnd.pick(list), best.aim, best.p); s.limit = 6; }
function tickDemo(dt) {
  const s = demo.sim; demo.loud -= dt; if (s.quiet && (demo.wait -= dt) < 0) { demo.wait = calm ? 6 : 2.4 + rnd() * 1.6; let n = 0, all = 0; for (let y = 214; y < 440; y += 5) for (let x = 300; x < 1300; x += 5) { all++; if (demo.t.px[y * W + x]) n++; } demo.full ||= n; if (n < demo.full * 0.74) { for (let i = 0; i < 9; i++) scene.event({ t: 'poof', x: 350 + i * 112, y: 330 }); demo.t.generate(5, 'title', LANDS[0]); demo.t.frozen = true; stamp(); for (const t of s.tanks) s.drop(t); } else { lobAt(420 + rnd() * 760, 330 + rnd() * 70, demo.who); demo.who = 1 - demo.who; } }
}

// ---- starting a match ----
function newMatch(cfg) {
  const s = cfg.setup, seed = Math.random() * 1e9 | 0, r = rng(seed), land = LAND[s.land] || r.pick(LANDS), shape = s.shape === 'any' ? (s.land === 'any' ? r.pick(['hills', 'valley', 'peak', 'twin', 'steps', 'canyon', 'dunes', 'flat']) : r() < 0.5 ? land.shape : r.pick(['hills', 'valley', 'peak', 'twin', 'steps', 'canyon', 'dunes'])) : s.shape;
  const a = 170 + r() * 210 | 0, b = W - 170 - r() * 210 | 0, ter = new Terrain().generate(seed, shape, land, [a, b]), sim = new Sim({ terrain: ter, tanks: [new Tank(0, a), new Tank(1, b)], seed, edges: s.edges || 'open', grav: land.grav }); sim.soil = land.ground[1].match(/\w\w/g).map(v => parseInt(v, 16));
  const p1 = look(save.paint, save.body); let p2 = cfg.mode === 'tour' ? look(RIVALS[cfg.tour].paint, RIVALS[cfg.tour].body) : look(save.p2paint, save.p2body); if (p2.id === p1.id) p2 = { ...look(p1.id === 'blue' ? 'red' : 'blue', p2.body) };
  M = { cfg, mode: cfg.mode, tour: cfg.tour, sim, land, vols: s.vols, turn: 0, phase: 'draft', wind: WINDS[s.wind][1], rand: r, ghost: [[], []], players: [{ name: cfg.mode === 'two' ? save.name : 'You', look: p1, bag: [], log: [] }, { name: cfg.name, cpu: cfg.skill !== undefined && cfg.mode !== 'practice', skill: cfg.skill, look: p2, bag: [], log: [] }] };
  demo = null; scene.use(sim, land, M.players.map(p => p.look)); screen(''); $('rack').hidden = true;
  if (cfg.mode === 'practice') { M.vols = Infinity; M.players[0].bag = ALL.map(w => w.id); M.players[1].name = 'Target'; return begin(); }
  const st = stock(r, s.deal === 'same' ? s.vols : s.vols * 2);
  if (s.deal === 'same') { M.players[0].bag = st.slice(); M.players[1].bag = r.shuffle(st); return begin(); } if (s.deal === 'random') { M.players[0].bag = st.slice(0, s.vols); M.players[1].bag = st.slice(s.vols); return begin(); }
  Object.assign(M, { stock: st, picks: [], picker: 0, pick: true }); $('hud').hidden = $('console').hidden = true; layout(); screen(ui.draft(M));
}
function take(id) {
  if (!M?.pick || M.picks.some(p => p.id === id)) return; M.players[M.picker].bag.push(id); M.picks.push({ id, i: M.picker }); if (!M.dealing) snd.play('take'); const n = M.picks.length; M.picker = (n + 1 >> 1) % 2; // 1, 2, 2, 2 ... so going first is no gift
  if (n === M.stock.length) { M.pick = false; if (!M.dealing) setTimeout(() => M?.phase === 'draft' && begin(), 450); }
  if (M.dealing) return; const y = $('screen').scrollTop; screen(ui.draft(M)); $('screen').scrollTop = y; if (M.pick && M.players[M.picker].cpu) { const m = M; setTimeout(() => m === M && M.pick && !M.dealing && take(choice(M.players[M.picker].skill)), 420); }
}
function choice(skill = 0.4) { const left = M.stock.filter(id => !M.picks.some(p => p.id === id)); if (M.rand() < 0.25 + skill * 0.7) { const g = PRIZED.find(id => left.includes(id)); if (g) return g; } return M.rand.pick(left.filter(id => !WEAPON[id].use).length ? left.filter(id => !WEAPON[id].use) : left); }
function begin() {
  if (M.tour !== undefined) GS?.level(M.tour + 1); else GS?.level(0);
  screen(''); M.pick = false; M.phase = 'rest'; $('hud').hidden = $('console').hidden = false; M.players.forEach((p, i) => { p.sel = p.bag[0]; const e = $('p' + i); e.querySelector('img').src = tankPic(p.look.paint, p.look.body, i ? -1 : 1, 174); e.querySelector('b').textContent = p.name; }); layout(); newTurn();
  if (M.tour !== undefined) say(`${RIVALS[M.tour].name}: “${RIVALS[M.tour].line}”`, 3.2); else if (M.mode === 'practice') say('Tap the crate to choose any weapon', 2.6);
}

// ---- turns ----
function newTurn() {
  const s = M.sim; if (M.turn >= M.vols * 2) return finish(); s.cur = M.mode === 'practice' ? 0 : M.turn % 2; if (M.turn % 2 === 0 && M.mode !== 'practice') s.wind = M.wind ? Math.round((M.rand() * 2 - 1) * M.wind) : 0;
  const p = me(), t = tank(); for (const q of s.tanks) q.dir = Math.sign(s.tanks[1 - q.i].x - q.x) || 1; if (!p.bag.includes(p.sel)) p.sel = p.bag[0]; M.thinks = 0; M.shown = [...s.score]; scene.pops.length = 0;
  if (p.cpu) think(); else { M.phase = 'aim'; if (M.mode !== 'practice') snd.play('turn'); if (t.buried) say(t.moves ? 'Buried. Drive out, or dig out.' : 'Buried. Try a digging weapon.', 2.4); else if (M.mode === 'two') say(`${p.name}, your shot`); else if (M.turn < 2 && !save.seen) say('Drag on the field to aim, then press Fire', 4); }
  panel();
}
function think() { M.phase = 'think'; M.wait = 0.75; M.choice = null; M.gen = plan(M.sim, me().bag, me().skill, M.rand, M.turn >> 1); }
function shoot() {
  const s = M.sim, p = me(), t = tank(); if (M.phase !== 'aim' && M.phase !== 'think') return; $('rack').hidden = true; sayT = Math.min(sayT, 0.01); document.activeElement?.blur?.(); M.phase = 'fly'; M.calmT = 0; M.before = [...s.score]; M.w = p.sel; if (t.chalk > 0) t.chalk--; if (M.mode !== 'practice') p.bag.splice(p.bag.indexOf(p.sel), 1); if (!p.cpu) { M.ghost[s.cur] = []; if (!save.seen) { save.seen = true; keep(); } } s.fire(p.sel, t.aim, t.pow); M.lead = s.bodies[0]; M.n = 0; panel();
}
function endShot() {
  const s = M.sim, i = s.cur, gain = Math.round(s.score[i] - M.before[i]) - Math.round(s.score[1 - i] - M.before[1 - i]), p = M.players[i]; p.log.push({ w: M.w, n: gain }); if (!p.cpu && gain > save.topShot && M.mode !== 'practice') { save.topShot = gain; save.topWeapon = M.w; }
  if (M.mode === 'practice') { say(gain > 0 ? `${WEAPON[M.w].name}: ${gain} points` : gain < 0 ? 'That one hurt you' : 'Missed'); s.score = [0, 0]; for (const t of s.tanks) t.moves = 4; if (Math.abs(s.tanks[0].x - s.tanks[1].x) < 200) place(1, 1150 + M.rand() * 250); }
  else if (gain >= 60 && !p.cpu) say(M.rand.pick(['Cracking shot', 'That will need more than polish', 'Right on the lid']));
  M.turn++; M.phase = 'rest'; newTurn();
}
function finish() {
  const s = M.sim; M.final = s.score.map(Math.round); M.phase = 'over'; const won = M.final[0] > M.final[1], cpu = M.players[1].cpu; save.played++; if (won && cpu) save.wins++; save.best = Math.max(save.best, M.final[0]);
  if (M.tour !== undefined) { const n = starsFor(M.final[0] - M.final[1]); M.stars = n; if (n) { box.star(M.tour + 1, n); GS?.win(n); } else GS?.fail('lost'); }
  if (M.tour !== undefined && won && save.tour === M.tour) { save.tour++; M.prize = PAINT[RIVALS[M.tour].paint].name; } keep(); panel(); const win = won || !cpu; snd.play(win ? 'win' : 'lose'); if (win && M.final[0] !== M.final[1]) scene.confetti(s.tanks[won ? 0 : 1].x); const m = M; setTimeout(() => { if (m === M) { $('hud').hidden = $('console').hidden = true; screen(ui.result(M)); } }, 1500);
}
const place = (i, x) => { const t = M.sim.tanks[i]; t.x = clamp(x, 40, W - 40); M.sim.drop(t); scene.event({ t: 'poof', x: t.x, y: t.y }); };

// ---- controls panel ----
function panel() {
  if (!M || M.pick) return; const s = M.sim, p = me(), t = tank(), on = M.phase === 'aim'; $('console').classList.toggle('off', !on); $('fire').disabled = !on;
  $('mvN').textContent = t.moves; $('mvL').disabled = $('mvR').disabled = !on || t.moves < 1; const w = WEAPON[M.phase === 'fly' ? M.w : p.sel]; if (w && $('weapon').dataset.w !== w.id) { $('weapon').dataset.w = w.id; $('weapon').querySelector('i').innerHTML = icon(w.id); $('weapon').querySelector('b').textContent = w.name; $('weapon').querySelector('small').textContent = w.blurb; }
  dials(); M.players.forEach((q, i) => { $('p' + i).classList.toggle('on', s.cur === i && M.phase !== 'over'); }); $('volley').textContent = M.mode === 'practice' ? 'Practice' : `Volley ${Math.min(M.vols, (M.turn >> 1) + 1)} of ${M.vols}`;
  const v = Math.abs(s.wind); $('wind').innerHTML = !s.wind ? (M.wind || M.mode === 'practice' ? 'No wind' : '') : `<svg viewBox="0 0 ${14 + v / 4} 14" style="scale:${Math.sign(s.wind)} 1"><path d="M0 5H${6 + v / 4}V0L${14 + v / 4} 7L${6 + v / 4} 14V9H0Z"/></svg>Wind ${v}`; $('wind').hidden = !$('wind').innerHTML;
}
function dials() { const t = tank(), flip = t.dir < 0; $('angle').value = flip ? 180 - t.aim : t.aim; $('angle').style.direction = 'rtl'; $('angleOut').textContent = t.aim; $('power').value = t.pow; $('powerOut').textContent = t.pow; }
const setAim = (a, p) => { const t = tank(); a = clamp(Math.round(a), -20, 200); p = clamp(Math.round(p), 1, 100); if (a !== t.aim || p !== t.pow) { t.aim = a; t.pow = p; snd.play('nudge'); dials(); } };
function nudge(k, d) { if (!human()) return; const t = tank(); k === 'aim' ? setAim(t.aim + d, t.pow) : setAim(t.aim, t.pow + d); }
function drive(d) { if (!human()) return; if (M.sim.move(d)) { M.ghost[M.sim.cur] = []; M.phase = 'drive'; panel(); } else snd.play('no'); }
function rack(open = $('rack').hidden) { if (!human()) open = false; $('rack').hidden = !open; if (!open) document.activeElement?.blur?.(); if (open) { $('rack').innerHTML = ui.rack(me().bag, me().sel, M.mode === 'practice'); $('rack').scrollTop = 0; } }
function step(d) { if (!human()) return; const p = me(), i = p.bag.indexOf(p.sel); p.sel = p.bag[(i + d + p.bag.length) % p.bag.length]; snd.play('tap'); panel(); if (!$('rack').hidden) rack(true); }

// The angle slider runs left to right on screen like the barrel does, whichever way the tank faces.
$('angle').addEventListener('input', e => { if (human()) { const v = +e.target.value; setAim(tank().dir < 0 ? 180 - v : v, tank().pow); } }); $('power').addEventListener('input', e => human() && setAim(tank().aim, +e.target.value));
$('fire').onclick = () => human() && shoot(); $('mvL').onclick = () => drive(-1); $('mvR').onclick = () => drive(1); $('weapon').onclick = () => { snd.play('tap'); rack(); }; $('menuBtn').onclick = () => pause();
for (const b of document.querySelectorAll('.dial button')) { b.onpointerdown = e => { if (!human()) return; b.setPointerCapture(e.pointerId); heldBtn = { k: b.dataset.n, d: +b.dataset.d, t: 0 }; nudge(b.dataset.n, +b.dataset.d); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { heldBtn = null; }; b.onclick = e => { if (!e.detail) nudge(b.dataset.n, +b.dataset.d); }; }
function pause() { if (!M || M.phase === 'over') return; M.paused = true; $('rack').hidden = true; screen(ui.settings(true)); }

// Drag on the field to aim. On the title screen a tap fires at that spot.
let drag = null; const cv = $('view');
cv.onpointerdown = e => { snd.unlock(); if (demo) { const [x, y] = scene.toWorld(e.clientX, e.clientY); if (y < 470) lobAt(x, y, demo.who = 1 - demo.who, true); return; } if (!$('rack').hidden) { rack(false); return; } if (human()) { drag = { x: e.clientX, y: e.clientY, on: false }; cv.setPointerCapture(e.pointerId); } };
cv.onpointermove = e => { if (!drag || !human()) return; if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5) return; drag.on = true; const t = tank(), [x, y] = scene.toWorld(e.clientX, e.clientY), dx = (x - t.x) * t.dir, dy = t.y - 21 - y, d = Math.hypot(dx, dy); let a = Math.atan2(dy, dx) * 180 / Math.PI; if (a < -90) a += 360; setAim(a, d / 5.2); };
cv.onpointerup = cv.onpointercancel = () => { drag = null; };

addEventListener('pointerdown', () => snd.unlock(), true);
addEventListener('keydown', e => {
  snd.unlock(); if (e.target.matches('input[type=text]')) return; const k = e.key; if (k === 'Escape') { if (!$('rack').hidden) rack(false); else if (M?.paused) go('resume'); else if (M && !M.pick) pause(); return; } if (!human() || !$('screen').matches(':empty')) return;
  if (k.startsWith('Arrow')) { e.preventDefault(); if (!e.repeat) { held[k] = 1; holdT = 0; arrow(k, e.shiftKey ? 5 : 1); } held.shift = e.shiftKey; } else if (e.repeat) return; else if (k === ' ' || k === 'Enter') { if (k === 'Enter' && e.target.closest?.('#rack,#weapon,.moves')) return; e.preventDefault(); shoot(); } else if (k === 'a' || k === 'A') drive(-1); else if (k === 'd' || k === 'D') drive(1); else if (k === 'q' || k === 'Q') step(-1); else if (k === 'e' || k === 'E') step(1); else if (k === 'w' || k === 'W') rack();
});
const arrow = (k, n) => { const f = tank().dir; if (k === 'ArrowLeft') nudge('aim', f * n); if (k === 'ArrowRight') nudge('aim', -f * n); if (k === 'ArrowUp') nudge('pow', n); if (k === 'ArrowDown') nudge('pow', -n); };
addEventListener('keyup', e => { delete held[e.key]; }); addEventListener('blur', () => { held = {}; heldBtn = null; }); document.addEventListener('visibilitychange', () => snd.sleep(document.hidden));
function repeat(dt) { if (!human()) return; const ks = Object.keys(held).filter(k => k.startsWith('Arrow')); if (ks.length) { holdT += dt; if (holdT > 0.28 && (held.n = (held.n || 0) + dt * (holdT > 1.2 ? 60 : 26)) >= 1) { const n = held.n | 0; held.n -= n; for (const k of ks) arrow(k, n * (held.shift ? 3 : 1)); } } if (heldBtn) { heldBtn.t += dt; if (heldBtn.t > 0.3 && (heldBtn.n = (heldBtn.n || 0) + dt * (heldBtn.t > 1.2 ? 50 : 20)) >= 1) { const n = heldBtn.n | 0; heldBtn.n -= n; nudge(heldBtn.k, heldBtn.d * n); } } }

// ---- menu buttons ----
let two = false;
function go(a, d = {}) {
  switch (a) {
    case 'title': if (M || !demo) showTitle(); else screen(ui.title(), 'title'); break;
    case 'tour': screen(ui.tour()); break; case 'quick': two = false; screen(ui.setup(false)); break; case 'two': two = true; screen(ui.setup(true)); break; case 'help': screen(ui.help()); break; case 'settings': screen(ui.settings(false)); break; case 'garage': screen(ui.garage(+d.v || 0)); break;
    case 'set': { const y = $('screen').scrollTop; if (d.k === 'guide') { save.guide = d.v; } else if (d.k === 'shake') { save.shake = d.v === 'true'; scene.shakeOn = save.shake && !calm; } else save.setup[d.k] = d.k === 'vols' ? +d.v : d.v; names(); keep(); screen(d.k === 'guide' || d.k === 'shake' ? ui.settings(!!M) : ui.setup(two)); $('screen').scrollTop = y; break; }
    case 'wear': save[d.k] = d.v; keep(); if (demo) scene.looks[d.k.startsWith('p2') ? 1 : 0] = look(save[d.k.startsWith('p2') ? 'p2paint' : 'paint'], save[d.k.startsWith('p2') ? 'p2body' : 'body']); screen(ui.garage(d.k.startsWith('p2') ? 1 : 0)); break;
    case 'locked': $('note').textContent = `Beat ${+d.n <= save.tour + 1 ? RIVALS[d.n - 1].name : 'rival ' + d.n} on the tour to win this paint.`; break;
    case 'start-cpu': newMatch({ mode: 'cpu', name: LEVELS[save.setup.level].name + ' CPU', skill: LEVELS[save.setup.level].skill, setup: { ...save.setup } }); break; case 'start-two': names(); keep(); newMatch({ mode: 'two', name: save.p2name, setup: { ...save.setup } }); break;
    case 'rival': { const i = +d.v, r = RIVALS[i]; newMatch({ mode: 'tour', tour: i, name: r.name, skill: r.skill, setup: { land: r.land, shape: r.shape, vols: 10, wind: r.wind, edges: r.edges || 'open', deal: 'draft' } }); break; }
    case 'practice': newMatch({ mode: 'practice', name: 'Target', setup: { ...save.setup, wind: 'off', edges: 'open' } }); break; case 'again': newMatch(M.cfg); break;
    case 'deal-rest': M.dealing = true; while (M.pick) { const p = M.players[M.picker]; take(p.cpu ? choice(p.skill) : M.rand.pick(M.stock.filter(id => !M.picks.some(q => q.id === id)))); } M.dealing = false; begin(); break;
    case 'resume': M.paused = false; screen(''); break; case 'quit': showTitle(); break;
    case 'ground': newMatch(M.cfg); break; case 'target': rack(false); place(1, 500 + M.rand() * 1000); newTurn(); break; case 'gust': M.sim.wind = M.sim.wind ? 0 : Math.round((M.rand() < 0.5 ? -1 : 1) * (30 + M.rand() * 100)); panel(); break;
  }
}
const names = () => { if ($('n0')) { save.name = $('n0').value.trim() || 'Player one'; save.p2name = $('n1').value.trim() || 'Player two'; } };
document.addEventListener('click', e => { const b = e.target.closest('[data-go],[data-pick],[data-w]'); if (!b || b.id === 'weapon') return; if (b.dataset.pick) { if (!M.players[M.picker].cpu) take(b.dataset.pick); return; } if (b.dataset.w) { if (human()) { me().sel = b.dataset.w; snd.play('take'); rack(false); panel(); } return; } snd.play('tap'); go(b.dataset.go, b.dataset); });
document.addEventListener('input', e => { if (e.target.id === 'vsfx') save.sfx = snd.vol.sfx = e.target.value / 100; else if (e.target.id === 'vmus') save.music = snd.vol.music = e.target.value / 100; else return; snd.levels(); keep(); });

// ---- loop ----
function drain(s, quiet) { for (const e of s.events) { scene.event(e); if (!quiet) snd.event(e); if (e.t === 'reveal' && M) say(`It is a ${WEAPON[e.w].name}`); } s.events.length = 0; }
function tick(dt) {
  if (demo) { tickDemo(dt); demo.sim.step(dt); drain(demo.sim, demo.loud <= 0); return; } if (!M || M.paused || M.pick) return; const s = M.sim; s.step(dt); drain(s);
  if (M.phase === 'fly') { const p = M.lead; if (p && !p.dead && !me().cpu && ++M.n % 3 === 0 && M.ghost[s.cur].length < 240) M.ghost[s.cur].push([p.x, p.y]); if (s.quiet) { if ((M.calmT += dt) > 0.75) endShot(); } else M.calmT = 0; }
  else if (M.phase === 'drive') { if (s.quiet) { M.phase = me().cpu ? 'think' : 'aim'; if (me().cpu) think(); else { for (const q of s.tanks) q.dir = Math.sign(s.tanks[1 - q.i].x - q.x) || 1; } panel(); } }
  else if (M.phase === 'think') {
    M.wait -= dt; const t = tank(); if (!M.choice) { const t0 = performance.now(); let r; do { r = M.gen.next(); } while (!r.done && performance.now() - t0 < 6); if (r.done) { M.choice = r.value; M.from = [t.aim, t.pow]; M.wait = Math.max(M.wait, 0); M.swing = 0; if (M.choice.move) { if (M.thinks++ > 2 || !s.move(M.choice.move)) { M.gen = plan(s, me().bag, me().skill, M.rand, M.turn >> 1, true); M.choice = null; } else { M.phase = 'drive'; panel(); return; } } else { me().sel = M.choice.id; panel(); } } }
    else if (M.wait <= 0) { M.swing += dt / 0.7; const k = clamp(M.swing, 0, 1), q = k * k * (3 - 2 * k); t.aim = Math.round(M.from[0] + (M.choice.aim - M.from[0]) * q); t.pow = Math.round(M.from[1] + (M.choice.pow - M.from[1]) * q); dials(); if (M.swing > 1.25) shoot(); }
  }
}
function guide() { if (!human() || save.guide === 'off' && !tank().chalk) return null; const t = tank(), w = WEAPON[me().sel], long = save.guide === 'full' || t.chalk > 0; if (w.tr?.ray) { const a = t.world() * Math.PI / 180, [x, y] = t.muzzle(); return { pts: Array.from({ length: long ? 40 : 12 }, (_, i) => [x + Math.cos(a) * i * 22, y - Math.sin(a) * i * 22]), long }; } const out = []; M.sim.trace(t, w.tr, t.aim, t.pow, { out }); return { pts: long ? out : out.slice(1, 10), long }; }
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(0.1, (now - prev) / 1000 || 0); prev = now; repeat(dt); acc += dt; let n = 0; while (acc >= STEP && n++ < 5) { tick(STEP); acc -= STEP; } if (acc > STEP) acc = 0;
  if (sayT > 0 && (sayT -= dt) <= 0) $('say').classList.remove('on'); const s = demo?.sim || M?.sim; if (!s) return; if (!M?.paused) scene.update(dt); const g = guide(); scene.draw({ alpha: M?.paused ? 1 : acc / STEP, guide: g?.pts, long: g?.long, ghost: M && M.phase === 'aim' ? M.ghost[s.cur] : null, turn: M && (M.phase === 'aim' || M.phase === 'think') && !M.pick ? s.cur : undefined });
  if (M && M.shown && !M.pick) for (const i of [0, 1]) { const v = s.score[i]; M.shown[i] += (v - M.shown[i]) * Math.min(1, dt * 9); if (Math.abs(v - M.shown[i]) < 0.6) M.shown[i] = v; const e = $('p' + i).querySelector('span'), x = String(Math.round(M.shown[i])); if (e.textContent !== x) e.textContent = x; }
}
showTitle(); box.onAccount(() => { catchUp(); if (demo && $('screen').className === 'title') go('title'); }); document.fonts?.load('38px "Saira Stencil One"').catch(() => {}); requestAnimationFrame(frame);
if (location.hash === '#dev') window.potshot = { get M() { return M; }, get demo() { return demo; }, scene, save, go, shoot, say, panel, newMatch, tryShot, run, plan, aims, ALL, WEAPON, STEP, tick };
