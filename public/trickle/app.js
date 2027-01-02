import { Sim, W, H, SAND_H, DT, GW, GH, CELL, SOFT, PEARL, COAL } from './engine.js';
import { THEMES, MARBLES, MARBLE_NAMES, hexOf, rgbOf } from './themes.js';
import { Renderer } from './render.js';
import { Props, backdrop } from './props.js';
import { Grains } from './grains.js';
import { Sound } from './audio.js';
import { LEVELS } from './levels.js';
import { Pacer } from './pacer.js';
import { box, idOf, PER, starsOf as stars, isOpen as open } from './save.js';

const $ = id => document.getElementById(id), site = window.GS, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const STAR = 'M24 3.500l6.200 13 14.300 1.900-10.500 9.900 2.600 14.200L24 35.600 11.400 42.500 14 28.300 3.500 18.400l14.300-1.900z';
document.querySelectorAll('#stars path').forEach(p => p.setAttribute('d', STAR));

const save = box.save, store = box.store;
const starsOf = (t, n) => stars(save, t, n), isOpen = (t, n) => open(save, t, n), doneIn = t => { let c = 0; for (let n = 1; n <= PER; n++) if (starsOf(t, n)) c++; return c; };
const levelOf = (t, n) => LEVELS[t * PER + n - 1];

let gfx; try { gfx = new Renderer($('sand')); } catch (e) { console.error(e); $('nogl').hidden = false; throw e; }
$('sand').addEventListener('webglcontextrestored', () => { G.redraw = true; }); // a box at rest is not drawn again by itself
// Graphics settings. Low is the start for everyone; the physics is the same on all three.
// dpr: sharpness, taps: shadow detail, grains: loose sand on screen, tools: how often a second the tools are redrawn (0: every frame).
const QUALITY = {
  low: { name: 'Low', dpr: 1.25, taps: 3, glint: false, grains: 420, rate: .3, tools: 30, idle: 15, sky: .5 },
  medium: { name: 'Medium', dpr: 1.75, taps: 5, glint: false, grains: 1300, rate: .6, tools: 0, idle: 30, sky: .75 },
  high: { name: 'High', dpr: 2.5, taps: 7, glint: true, grains: 3200, rate: 1, tools: 0, idle: 0, sky: 1 },
};
const props = new Props($('props')), grains = new Grains(), snd = new Sound();
const G = { screen: 'home', t: 0, n: 0, sim: null, theme: THEMES[0], undo: [], floats: [], marks: [], shake: 0, fine: 1, q: QUALITY[save.set.gfx] || QUALITY.low, hint: null, hintAt: 0, over: false, tab: 0, pointer: null, amount: 0, time: 0 };
const buzz = p => { if (save.set.buzz && navigator.vibrate && navigator.userActivation?.hasBeenActive !== false) try { navigator.vibrate(p); } catch { /* not allowed here */ } };

// ---------- looks ----------
function theme(i) {
  const th = THEMES[i], r = document.documentElement.style; G.theme = th; gfx.setTheme(th);
  for (const k of ['ink', 'accent', 'paper', 'wood']) r.setProperty('--' + k, th[k]); th.bands.forEach((b, k) => r.setProperty('--b' + k, b));
  r.setProperty('--sky-ink', th.dark ? '#fff' : th.ink); r.setProperty('--lvink', th.id === 'ember' ? '#fbeee3' : th.ink); r.setProperty('--pip', { shore: '#b3410f', dune: '#8f1236', canyon: '#ffe08a', moon: '#fff', ember: '#ffb03a' }[th.id]);
  if (th.id === 'canyon') r.setProperty('--lvink', '#fff'); document.querySelector('meta[name=theme-color]').content = th.sky[0]; backdrop($('sky'), th, G.q.sky);
}
function quality(k) {
  const q = QUALITY[k] || QUALITY.low, sky = q.sky !== G.q.sky; G.q = q; G.fine = 1; G.tried = 0; pace.n = pace.sum = 0; grains.max = q.grains; grains.rate = q.rate; if (grains.n > q.grains) grains.clear(); gfx.setQuality(q); snd.lite = k === 'low';
  document.body.dataset.gfx = k; if (sky) backdrop($('sky'), G.theme, q.sky); layout();
}
function layout() {
  const w = innerWidth, h = innerHeight, wide = w >= 600 && w >= h, play = G.screen === 'play', css = getComputedStyle($('stage')), safe = Math.max(0, parseFloat(css.paddingTop) - 8 || 0) + Math.max(0, parseFloat(css.paddingBottom) - 8 || 0);
  const bar = play && !wide ? 48 + 54 + 24 + ($('digs').hidden ? 0 : 38) : 0, ah = h - 34 - bar - safe, aw = wide && play ? w - 2 * (w < 1000 ? 150 : 210) - (w < 1000 ? 80 : 130) : w - 28, bw = Math.floor(Math.max(180, Math.min(aw, ah * W / H, 760))), bh = Math.round(bw * H / W), r = document.documentElement.style;
  r.setProperty('--bw', bw + 'px'); r.setProperty('--bh', bh + 'px'); const dpr = Math.min(G.q.dpr, devicePixelRatio || 1) * G.fine; gfx.resize(bw, bh, dpr); props.resize(bw, bh, dpr); G.scale = bw / W; G.redraw = true;
}
let rz; addEventListener('resize', () => { layout(); clearTimeout(rz); rz = setTimeout(() => backdrop($('sky'), G.theme, G.q.sky), 180); });

function screen(s) { G.screen = s; document.body.dataset.screen = s; layout(); }
const cards = ['result', 'meet', 'settings']; let backTo = null;
function card(id) { backTo ||= document.activeElement; for (const c of cards) $(c).hidden = c !== id; $('veil').hidden = !id; if (id) $(id).querySelector('.big').focus({ preventScroll: true, focusVisible: false }); else { backTo?.focus?.({ preventScroll: true }); backTo = null; } }
let tt; function toast(s, ms = 3200) { const e = $('toast'); e.textContent = s; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), ms); }

const playText = () => Object.keys(save.stars).length ? `Play ${THEMES[save.at[0]].name.toLowerCase()} ${save.at[1]}` : 'Play';
// ---------- home: the name is carved in the sand and full of marbles ----------
function home() {
  theme(save.at[0]); card(null);
  const L = { home: true, jars: [0, 3, 1, 2].map(c => ({ c, need: 999 })), pockets: [], props: [], rocks: [] };
  const sim = new Sim(L, { settle: false }); sim.judge = () => {};
  const c = document.createElement('canvas'); c.width = GW; c.height = GH; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.textAlign = 'center'; let fs = 62; do { g.font = `400 ${--fs}px Caprasimo, Georgia, serif`; } while (g.measureText('Trickle').width > GW * .9); g.fillText('Trickle', GW / 2, 88);
  // Turn the letters into true distances from their edge, as in dug sand. A steeper edge would keep the marbles trembling.
  const a = g.getImageData(0, 0, GW, GH).data, N = GW * GH, D = new Float32Array(N); for (let k = 0; k < N; k++) { const v = a[k * 4 + 3] / 255; D[k] = v < .02 ? SOFT : v > .98 ? -SOFT : (.5 - v) * CELL; }
  const near = (k, q, w) => { if (D[k] > 1) D[k] = Math.min(D[k], Math.max(D[q], 0) + w); else if (D[k] < -1) D[k] = Math.max(D[k], Math.min(D[q], 0) - w); }, X = CELL * 1.414;
  for (let j = 1; j < GH - 1; j++) for (let i = 1; i < GW - 1; i++) { const k = j * GW + i; near(k, k - 1, CELL); near(k, k - GW, CELL); near(k, k - GW - 1, X); near(k, k - GW + 1, X); }
  for (let j = GH - 2; j > 0; j--) for (let i = GW - 2; i > 0; i--) { const k = j * GW + i; near(k, k + 1, CELL); near(k, k + GW, CELL); near(k, k + GW + 1, X); near(k, k + GW - 1, X); }
  for (let k = 0; k < N; k++) if (D[k] < SOFT) { sim.sand[k] = Math.min(sim.sand[k], D[k]); sim.solid[k] = sim.sand[k]; }
  const cols = [0, 3, 1, 2]; for (let y = 96, i = 0; y < 182; y += 6.7) for (let x = 20; x < 382; x += 3) { let ok = true; for (let q = 0; q < 8 && ok; q++) ok = sim.at(x + Math.cos(q * .785) * 6.6, y + Math.sin(q * .785) * 6.6) <= 0; if (ok && !sim.balls.some(b => Math.hypot(b.x - x, b.y - y) < 13.2)) sim.add(x, y, cols[(i++ * 3 + (i >> 2)) % 4]); }
  start(sim); G.homeBy = G.time + 4; $('play').textContent = playText(); screen('home');
}

// ---------- levels ----------
function start(sim) { G.sim = sim; G.undo = []; G.floats = []; G.marks = []; G.redraw = true; G.hint = null; G.hintAt = 0; G.over = false; G.pointer = null; G.held = 0; grains.clear(); G.acc = 0; }
function play(t, n) {
  const L = levelOf(t, n); if (!L) return; if (G.theme !== THEMES[t]) theme(t);
  G.t = t; G.n = n; save.at = [t, n]; store(); site?.level(idOf(t, n)); G.since = Date.now(); G.digs = 0; start(new Sim(L)); card(null); $('toast').classList.remove('on');
  $('setName').textContent = THEMES[t].name; $('levelName').textContent = n; $('digs').hidden = !L.limit;
  screen('play'); hud(); if (t === 0 && n === 1 && !starsOf(0, 1)) G.hint = { moves: L.moves.slice(0, 1), until: Infinity, sim: G.sim }; else meet(L);
}
function hud() {
  const s = G.sim, L = s.level; if (L.home) return; const st = s.stars();
  $('fill').style.width = s.home / s.total * 100 + '%'; $('count').textContent = `${s.home}/${s.total}`; $('count').title = `${s.home} of ${s.total} marbles home`; document.querySelectorAll('.mark').forEach((m, i) => m.classList.toggle('on', st > i));
  if (L.limit) { const d = Math.max(0, 1 - s.dug / L.limit); $('digFill').style.width = d * 100 + '%'; $('digs').classList.toggle('low', d < .2); }
  $('rewind').disabled = !G.undo.length;
}

// Things to meet, each explained once, the first time it turns up.
const MEET = {
  rule: ['Every marble counts', 'Bring all of them home. One marble in the wrong jar ends the level, and tidy digging earns more stars.'],
  rock: ['Stone', 'You can’t dig through stone. Go around it.'], plank: ['Plank', 'Wood stays put. Marbles roll along it, so a tilted one makes a good slide.'],
  pearl: ['Pearls', 'Pearls have no jar. Let one touch a colored marble and it takes that color.'], pin: ['Latch', 'Tap the red ring to pull the latch. Dig the way out first.'],
  gate: ['Key and gate', 'Roll a marble over the key to open the golden gate.'], bumper: ['Bouncer', 'It flings marbles away. Dig wide of it, or use the bounce.'],
  urchin: ['Sea urchin', 'It pops any marble that touches it, and that ends the level. Keep your tunnel clear.'], dye: ['Dye ring', 'Marbles come out in the ring’s color. Check which jars you have.'],
  portal: ['Portal', 'What rolls into IN drops out of OUT. Dig below OUT first.'], twin: ['Twin ring', 'Every marble that passes through becomes two. All of that pocket has to go through.'],
  fan: ['Fan', 'It pushes marbles along, but sand blocks the wind. Keep the path open.'], belt: ['Belt', 'It carries marbles one way. Watch the arrows.'],
  tnt: ['Dynamite', 'One marble sets it off. It blows open sand and cracked stone, and marbles survive.'], spin: ['Paddle wheel', 'It throws marbles about as it turns. Feed it from above.'],
  boulder: ['Boulder', 'Dig out the sand below and it drops. It flattens sea urchins.'], coal: ['Coal', 'One lump of coal in a jar spoils it. Leave coal buried, or dye it.'],
  slider: ['Sliding door', 'It opens and shuts by itself. Marbles wait their turn on top.'], limit: ['Limited digging', 'This box lets you dig only so much. Plan short tunnels, and share them.'],
};
const partsOf = L => { const s = new Set(['rule', ...(L.props || []).map(p => p.t === 'key' ? 'gate' : p.t)]); if (L.rocks?.length) s.add('rock'); for (const p of L.pockets) for (const c of [].concat(p.c)) { if (c === PEARL) s.add('pearl'); if (c === COAL) s.add('coal'); } if (L.limit) s.add('limit'); return Object.keys(MEET).filter(k => s.has(k)); };
let queue = [];
function meet(L) { queue = partsOf(L).filter(k => !save.seen[k]).slice(0, 3); meetNext(); }
function meetNext() {
  const k = queue.shift(); if (!k) return card(null); save.seen[k] = 1; store(); const [h, p] = MEET[k]; $('meetTitle').textContent = h; $('meetText').textContent = p; G.meetKey = k; picture(k, 0); card('meet');
}
const small = new Props($('meetPic')); small.k = 4;
function picture(k, t) {
  const cv = $('meetPic'), g = cv.getContext('2d'), th = G.theme, P = {
    plank: [{ t: 'plank', x1: -28, y1: -8, x2: 28, y2: 9 }], pin: [{ t: 'pin', on: true, open: 0, x1: -30, y1: 0, x2: 12, y2: 0 }], gate: [{ t: 'gate', on: true, open: 0, x1: -28, y1: 14, x2: 28, y2: 14 }, { t: 'key', on: true, x: 0, y: -12 }], bumper: [{ t: 'bumper', x: 0, y: 0, r: 15, hit: Math.max(0, Math.sin(t * 3)) * .15 }],
    urchin: [{ t: 'urchin', on: true, x: 0, y: 0, r: 16, hit: 0 }], dye: [{ t: 'dye', x: 0, y: 0, c: 1, hit: 0 }], portal: [{ t: 'portal', x: -21, y: 5, x2: 21, y2: 5, hit: 0 }], twin: [{ t: 'twin', x: 0, y: 0, hit: 0 }], fan: [{ t: 'fan', x: -32, y: 0, a: 0, w: 32, len: 66 }], belt: [{ t: 'belt', x1: -28, y1: 4, x2: 28, y2: 4, v: 60 }],
    tnt: [{ t: 'tnt', on: true, x: 0, y: 2, fuse: 0 }], spin: [{ t: 'spin', x: 0, y: 0, len: 22, arms: 3, a: t * 2 }], slider: [{ t: 'slider', x1: -28, y1: 0, x2: 28, y2: 0, open: Math.max(0, Math.sin(t * 2)) }] }[k] || [];
  small.draw({ props: P, jars: [], level: {}, at: () => -4 }, t, { shake: [45, 32.5] });
  g.setTransform(4, 0, 0, 4, 180, 130); const ball = (x, y, r, c) => { const m = g.createRadialGradient(x - r * .35, y - r * .4, r * .05, x, y, r); m.addColorStop(0, '#fff'); m.addColorStop(.28, c); m.addColorStop(1, '#0008'); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = m; g.fill(); };
  if (k === 'pearl') { ball(-15, 2, 10, '#e9e2f2'); ball(15, 2, 10, MARBLES[0]); } if (k === 'coal') { ball(-9, 4, 11, '#3b3539'); ball(11, 5, 9, '#2a2528'); } if (k === 'boulder') ball(0, 0, 18, '#8d9a9b');
  if (k === 'rule') { g.strokeStyle = '#fffc'; g.lineWidth = 2.4; for (const x of [-20, 20]) { g.beginPath(); g.moveTo(x - 14, -10); g.lineTo(x - 11, 24); g.lineTo(x + 11, 24); g.lineTo(x + 14, -10); g.stroke(); g.fillStyle = x < 0 ? MARBLES[1] : MARBLES[0]; g.beginPath(); g.roundRect(x - 17, -14, 34, 6, 3); g.fill(); } ball(-25, 17, 5.5, MARBLES[1]); ball(-14, 17, 5.5, MARBLES[1]); ball(-20, 8, 5.5, MARBLES[1]); ball(15, 17, 5.5, MARBLES[0]); ball(25, 17, 5.5, MARBLES[1]); g.strokeStyle = '#d6202a'; g.lineCap = 'round'; g.lineWidth = 6; g.beginPath(); g.moveTo(10, -6); g.lineTo(30, 12); g.moveTo(30, -6); g.lineTo(10, 12); g.stroke(); }
  if (k === 'rock') { g.fillStyle = '#8d9a9b'; g.beginPath(); g.ellipse(-4, 4, 24, 14, .1, 0, 7); g.fill(); g.fillStyle = '#b5c0c0'; g.beginPath(); g.ellipse(-8, -1, 16, 7, -.1, 0, 7); g.fill(); }
  if (k === 'limit') { g.fillStyle = th.bands[3]; g.beginPath(); g.roundRect(-30, -6, 60, 12, 6); g.fill(); g.fillStyle = '#d6342c'; g.beginPath(); g.roundRect(-30, -6, 20 + 12 * Math.sin(t * 2), 12, 6); g.fill(); }
  g.globalCompositeOperation = 'destination-over'; const m = g.createRadialGradient(0, 0, 5, 0, 0, 55); m.addColorStop(0, th.deep[0] ? `rgb(${th.gl.deep[0].map(v => v * 255 | 0)})` : '#235'); m.addColorStop(1, `rgb(${th.gl.deep[1].map(v => v * 255 | 0)})`); g.fillStyle = m; g.fillRect(-45, -33, 90, 66); g.globalCompositeOperation = 'source-over';
}

// ---------- ending ----------
function finish(won) {
  if (G.over) return; G.over = true; G.pointer = null; G.hint = null; $('toast').classList.remove('on'); const s = G.sim, st = won ? s.stars() : 0, id = idOf(G.t, G.n);
  if (won) { box.star(id, st); store(); site?.win(st, { ms: Date.now() - G.since, moves: G.digs }); } else site?.fail();
  setTimeout(() => {
    if (G.sim !== s || G.screen !== 'play') return; const last = G.n === PER, next = last ? null : [G.t, G.n + 1];
    document.querySelectorAll('#stars svg').forEach((e, i) => { e.classList.toggle('on', st > i); e.style.animationDelay = .25 + i * .22 + 's'; }); $('stars').hidden = !won;
    if (won) {
      $('resTitle').textContent = ['', 'Level done', 'Lovely digging', 'Every star'][st]; $('resText').textContent = `All ${s.home} marbles home.` + (st === 3 ? '' : ' Dig away less sand for more stars.');
      $('resMain').textContent = next ? 'Next level' : G.t < 4 ? `On to ${THEMES[G.t + 1].name.toLowerCase()}` : 'All levels'; G.main = () => next ? play(...next) : G.t < 4 ? play(G.t + 1, 1) : levels(G.t); $('resA').textContent = 'Play again'; G.alt = () => play(G.t, G.n);
      snd.win(); for (let i = 0; i < st; i++) setTimeout(() => { snd.star(i); buzz(18); }, 330 + i * 220);
    } else {
      const [h, p] = { wrong: ['Wrong jar', 'That marble belongs in another jar. Undo the dig and send it a different way.'], coal: ['Coal in the jar', 'One lump spoils the lot. Keep the coal buried, or dye it first.'], digs: ['No digging left', 'The marbles have stopped and the digging is used up. Look for a shorter way.'], urchin: ['Popped', 'A marble touched the sea urchin. Every marble has to make it home.'], twin: ['Not all doubled', 'Some marbles missed the twin ring, so the jars can’t be filled.'] }[s.reason] || ['Marble lost', 'Every marble has to make it home.']; $('resTitle').textContent = h; $('resText').textContent = p;
      const can = G.undo.length; $('resMain').textContent = can ? 'Undo last dig' : 'Try again'; G.main = can ? rewind : () => play(G.t, G.n); $('resA').textContent = can ? 'Restart' : 'Hint'; G.alt = can ? () => play(G.t, G.n) : () => { play(G.t, G.n); hint(); }; snd.fail();
    }
    card('result');
  }, won ? 900 : 1500);
}
function rewind() { const s = G.undo.pop(); if (!s) return; G.sim.restore(s); G.over = false; G.marks = []; G.redraw = true; G.hint = null; G.held = 0; card(null); hud(); }
// Shows the next step of a way that is known to work.
function hint() {
  if (G.over || G.screen !== 'play') return; const m = G.sim.level.moves; if (G.hintAt >= m.length) G.hintAt = 0;
  const first = G.hintAt === 0; let i = G.hintAt, show = []; while (i < m.length && !m[i].wait) show.push(m[i++]); while (i < m.length && m[i].wait) i++; G.hintAt = i; if (!show.length) return; site?.hint();
  G.hint = { moves: show, until: G.time + 7, sim: G.sim }; toast(i >= m.length ? 'Last step. Dig along the dots.' : first ? 'Dig along the dots, then let the marbles settle.' : 'Next step.');
}

// ---------- level list ----------
function levels(t = G.t) {
  G.tab = t; theme(t); card(null); screen('levels');
  $('tabs').innerHTML = THEMES.map((h, i) => `<button class="tab" role="tab" aria-selected="${i === t}" data-t="${i}" style="background:linear-gradient(172deg,${h.bands[2]} 0 18%,${h.bands[0]} 19% 40%,${h.bands[1]} 41% 66%,${h.bands[3]} 67%);color:${['shore', 'dune', 'moon'].includes(h.id) ? h.ink : '#fff'};${h.id === 'canyon' || h.id === 'ember' ? 'text-shadow:0 1px 3px #0009' : ''}"><span>${h.name}</span><small>${doneIn(i)}/${PER}</small></button>`).join('');
  let sum = 0, now = 0, h = ''; for (let n = 1; n <= PER; n++) sum += starsOf(t, n); for (let n = 1; n <= PER && !now; n++) if (isOpen(t, n) && !starsOf(t, n)) now = n;
  $('setTitle').textContent = `${THEMES[t].set}`; $('setNote').textContent = ['Learn to dig, one trick at a time.', 'Paths cross. Mind the order.', 'Dynamite, boulders and less digging.', 'Coal, sliding doors and tall silos.', 'Everything at once.'][t]; $('setStars').textContent = `${sum}/${PER * 3}`;
  for (let n = 1; n <= PER; n++) { const o = isOpen(t, n) && levelOf(t, n), s = starsOf(t, n); h += `<button class="lv${o ? '' : ' shut'}${n === now ? ' now' : ''}" data-n="${n}" ${o ? '' : 'disabled'} aria-label="Level ${n}${o ? s ? `, ${s} stars` : '' : ', locked'}">${n}${s ? `<span class="pips">${[0, 1, 2].map(i => `<i${s > i ? ' class="on"' : ''}></i>`).join('')}</span>` : ''}</button>`; }
  $('grid').innerHTML = h;
}

// ---------- digging ----------
const pt = e => { const r = $('props').getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
$('props').addEventListener('pointerdown', e => {
  snd.start(); if (G.over || e.button > 0 || G.pointer) return; e.preventDefault(); const [x, y] = pt(e), s = G.sim;
  try { $('props').setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
  if (s.props.some(p => p.t === 'pin' && p.on)) { const snap = s.snapshot(); if (s.tap(x, y)) { keep(snap); G.hint = null; hud(); return; } }
  if (s.dugOut) { toast('No digging left. Undo a dig or restart.'); return; }
  G.pointer = { id: e.pointerId, x, y, tx: x, ty: y, snap: s.snapshot(), n: 0, down: true }; G.brush = [x, y];
});
$('props').addEventListener('pointermove', e => { const [x, y] = pt(e); G.brush = [x, y]; G.mouse = e.pointerType === 'mouse'; if (G.pointer?.id === e.pointerId) { G.pointer.tx = x; G.pointer.ty = y; } });
const lift = e => { const p = G.pointer; if (e && p?.id !== e.pointerId) return; if (p) { scoop(p); if (p.n) { const out = []; G.sim.crumble(out); if (out.length) grains.spill(out, G.theme.gl.bands, 0, 0, .8); keep(p.snap); } } G.pointer = null; if (!G.mouse) G.brush = null; if (G.screen === 'home') G.homeBy = G.time + 4; hud(); };
$('props').addEventListener('pointerup', lift); $('props').addEventListener('pointercancel', lift); $('props').addEventListener('pointerleave', () => { if (!G.pointer) G.brush = null; });
const keep = s => { if (G.sim.level.home) return; G.digs++; G.undo.push(s); if (G.undo.length > 25) G.undo.shift(); };
function scoop(p) {
  const s = G.sim, out = [], dx = p.tx - p.x, dy = p.ty - p.y; if (p.ty > SAND_H + 14 && p.y > SAND_H + 14) { p.x = p.tx; p.y = p.ty; return; } if (!p.down && !dx && !dy) return; p.down = false;
  const n = s.dig(p.x, p.y, p.tx, p.ty, out); p.x = p.tx; p.y = p.ty; if (!n) return; p.n += n; if (G.hint) { if (G.hint.until === Infinity) G.hint = null; else G.hint.until = Math.min(G.hint.until, G.time + 4); }
  G.amount = Math.min(1, G.amount + n / 150); G.held += n; if (G.held > 260) { G.held = 0; buzz(5); }
  grains.spill(out, G.theme.gl.bands, dx * 26, dy * 26, .62); if (Math.random() < .3) grains.puff(p.x, p.y + 8, G.theme.gl.bands[2], 1, 24, 11); if (s.level.limit) hud(); if (s.dugOut) { toast('That was the last of the digging.'); lift({ pointerId: p.id }); }
}

function react(e) {
  const b = G.theme.gl.bands, s = G.sim;
  switch (e.t) {
    case 'click': snd.click(e.v); break;
    case 'knock': snd.thud(e.v, e.big); if (e.big && e.v > 160) { G.shake = Math.min(7, e.v / 70); buzz(25); grains.puff(e.x, e.y + 14, b[1], 5, 60, 14); } else if (e.sand && e.v > 230 && e.y < SAND_H) grains.burst(e.x, e.y + 5, b[0], 2, 50, 20); break;
    case 'home': { const j = s.jars[e.j]; snd.home(j.got); buzz(8); grains.burst(e.x, e.y - 4, rgbOf(MARBLES[e.c]), 5, 85, 80); hud(); if (!s.level.home && j.got >= s.wants(j) && s.status !== 'lost') { snd.full(); grains.burst(j.x, e.y, rgbOf(MARBLES[j.c]), 26, 210, 170); G.floats.push({ text: 'Filled', x: j.x, y: 540, life: 1.3, c: '#fff', s: 17 }); buzz([12, 40, 18]); }
      break; }
    case 'wrong': if (s.level.home) break; { const j = s.jars[e.j]; if (!G.marks.length) { snd.wrong(); buzz([60, 40, 60]); G.shake = 6; G.floats.push({ text: e.why === 'coal' ? 'Coal!' : 'Wrong jar', x: Math.max(50, Math.min(350, j.x)), y: 540, life: 1.6, c: '#ffd9d2', s: 19 }); } if (!G.marks.some(m => m.j === e.j)) G.marks.push({ x: j.x, y: 592, r: 21, t: G.time, j: e.j }); break; }
    case 'lost': if (s.level.home) break; snd.lost(); grains.burst(e.x, e.y, rgbOf(hexOf(e.c)), 10, 130, 60); grains.puff(e.x, e.y, [.9, .9, .95], 3, 40, 10); if (e.c !== COAL && G.marks.length < 3) G.marks.push({ x: e.x, y: Math.min(e.y, 615), r: 14, t: G.time }); break;
    case 'dye': snd.dye(); grains.burst(e.x, e.y, rgbOf(hexOf(e.c)), 5, 70, 10); break;
    case 'twin': snd.twin(); grains.burst(e.x, e.y, [.5, 1, .8], 6, 90, 10); break;
    case 'warp': snd.warp(); grains.burst(e.x, e.y, [.9, .6, 1], 5, 80, 0); grains.burst(e.x2, e.y2, [.5, .95, 1], 6, 90, 0); break;
    case 'key': snd.key(); buzz(20); grains.burst(e.x, e.y, [1, .85, .3], 22, 170, 60); break;
    case 'pin': snd.pin(); buzz(14); break; case 'boing': snd.boing(); break; case 'fuse': snd.fuse(); break;
    case 'boom': snd.boom(); buzz([40, 30, 60]); G.shake = 12; for (let i = 0; i < 260; i++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * e.R, v = 90 + Math.random() * 260, c = b[i % 4]; grains.add(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r, Math.cos(a) * v, Math.sin(a) * v - 70, 1 + Math.random() * 1.6, 1.300 + Math.random() * 2, 0, c); } grains.puff(e.x, e.y, [1, .8, .45], 12, 130, 34); grains.puff(e.x, e.y, [.35, .3, .3], 14, 90, 30); break;
    case 'shatter': for (let i = 0; i < e.bits.length; i += 2) { const k = .7 + Math.random() * .4; grains.add(e.bits[i], e.bits[i + 1], (Math.random() - .5) * 260, -Math.random() * 200, 1.500 + Math.random(), 2 + Math.random() * 4, 0, G.theme.gl.rock.map(v => v * k)); } break;
    case 'squash': snd.thud(300, true); grains.burst(e.x, e.y, [.62, .35, .8], 26, 200, 80); buzz(25); break;
    case 'rubble': snd.thud(300, true); G.shake = 5; for (let i = 0; i < 46; i++) { const k = .7 + Math.random() * .4; grains.add(e.x, e.y, (Math.random() - .5) * 260, -Math.random() * 240, 1.4, 2 + Math.random() * 3.500, 0, G.theme.gl.rock.map(v => v * k)); } break;
    case 'won': finish(true); break; case 'fail': finish(false); break;
  }
}

// ---------- the clock ----------
const LIVELY = ['spin', 'slider', 'belt', 'fan'], CALM = ['dye', 'twin', 'portal', 'key', 'urchin', 'bumper'];
const pacer = new Pacer(); let prev = 0, toolsAt = 0, wasBusy = true;
function frame(now) {
  requestAnimationFrame(frame); if (!pacer.due(now, save.set.cap)) return; const raw = Math.min(.1, (now - prev) / 1000 || 0); prev = now; const dt = Math.min(raw, .05), s = G.sim; if (!s) return; G.time += dt;
  if (G.screen === 'levels') { snd.scoop(0); pace.n = pace.sum = 0; return; }
  const t0 = performance.now(), covered = !$('veil').hidden, paused = covered && $('result').hidden; G.amount *= Math.exp(-dt * 9);
  if (!paused) {
    if (G.pointer) scoop(G.pointer);
    G.acc = (G.acc || 0) + dt; let k = 0; while (G.acc >= DT && k < 13) { s.step(); G.acc -= DT; k++; } if (k === 13) G.acc = 0;
    if (G.screen === 'home' && G.time > G.homeBy && !G.pointer) { G.homeBy = Infinity; for (const b of s.balls) if (!b.sleep) { b.sleep = true; b.vx = b.vy = b.w = 0; } } // one may be wedged in a tight corner of a letter
    if (s.events.length) for (const e of s.events.splice(0)) react(e); if (grains.n) grains.step(dt, s);
  }
  let pour = 0; for (let i = 0; i < grains.n; i += 9) if (grains.d[i * 10 + 6] === 0 && Math.abs(grains.d[i * 10 + 3]) > 60) pour++; snd.scoop(G.amount, Math.min(1, pour / 60 / G.q.rate));
  G.shake *= Math.exp(-dt * 7); const sh = calm || G.shake < .1 ? [0, 0] : [Math.sin(G.time * 71) * G.shake, Math.cos(G.time * 83) * G.shake];
  for (const f of G.floats) { f.life -= dt; f.y -= dt * 22; } if (G.floats.length) G.floats = G.floats.filter(f => f.life > 0); if (G.hint && G.hint.until < G.time) G.hint = null;
  // Draw only what can have changed. A box at rest is left alone.
  const busy = G.redraw || G.pointer || grains.n > 0 || G.shake >= .1 || !!s.dirty || s.rockDirty || s.balls.some(b => !b.sleep && b.state !== 'gone');
  if (busy || wasBusy || G.q.glint && !covered) { gfx.draw(s, grains, { seed: G.screen === 'home' ? .37 : ((G.t * PER + G.n) * .618) % 1, t: G.time, shake: sh, symbols: save.set.symbols }); G.drawn = (G.drawn || 0) + 1; }
  let lively = G.hint || G.floats.length || G.marks.some(m => G.time - m.t < .6) || s.jars.some(j => j.pulse > 0), mild = false;
  if (!paused) for (const p of s.props) { if (LIVELY.includes(p.t) || (p.t === 'gate' || p.t === 'pin') && !p.on && p.open < .99 || p.fuse > 0 || p.hit > 0) lively = true; else if (CALM.includes(p.t) || p.t === 'pin') mild = true; }
  const every = G.redraw || G.shake >= .1 || G.wobble ? 0 : lively ? (G.q.tools ? 1 / G.q.tools : 0) : mild && !covered ? (G.q.idle ? 1 / G.q.idle : 0) : G.toolsWere ? 0 : Infinity;
  if (G.time - toolsAt >= every - .004) { toolsAt = G.time; props.draw(s, G.time, { symbols: save.set.symbols, shake: sh, hint: G.hint, floats: G.floats, marks: G.marks, lite: G.q === QUALITY.low }); G.wobble = G.shake >= .1; G.toolsWere = !!lively; G.redraw = false; }
  wasBusy = !!busy; brush();
  if (!$('meet').hidden) picture(G.meetKey, G.time);
  watch(raw, performance.now() - t0, covered);
}
// The ring under the mouse or finger is its own small element, so moving it redraws nothing.
const ring = $('brush'); let ringOn = null;
function brush() {
  const b = G.brush, on = !!b && !G.over && (G.mouse || G.pointer) && b[1] < SAND_H + 10; if (on !== ringOn) { ringOn = on; ring.style.opacity = on ? 1 : 0; }
  if (on) ring.style.transform = `translate(${(b[0] * G.scale).toFixed(1)}px,${(b[1] * G.scale).toFixed(1)}px) scale(${(G.scale * 34 / 60).toFixed(3)})`;
}
// Frame rate. If the device struggles, step down one setting; on Low, draw fewer pixels.
const pace = { n: 0, sum: 0, work: 0, bad: 0, was: 0, shown: 0, frames: 0 };
function watch(raw, work, covered) {
  pace.frames++; pace.work = Math.max(pace.work, work); const now = performance.now();
  if (now - pace.shown > 1500) { pace.shown = now; pace.frames = pace.work = 0; }
  if (save.set.fps && now - pace.shown > 500) { $('fps').textContent = `${Math.round(pace.frames * 1000 / (now - pace.shown))} fps · ${pace.work.toFixed(1)} ms`; pace.shown = now; pace.frames = 0; pace.work = 0; }
  if (document.hidden || covered || raw >= .1) { pace.n = pace.sum = 0; return; }
  pace.sum += raw; if (++pace.n < 75) return; const avg = pace.sum / pace.n; pace.n = pace.sum = 0;
  if (pace.was) { if (avg > pace.was * .92) { G.fine = 1; G.tried = 9; layout(); } pace.was = 0; return; } // fewer pixels did not help: a 30 Hz screen, or something else is busy
  if (avg < Math.max(.0225, save.set.cap ? 1.2 / save.set.cap : 0)) { pace.bad = 0; return; } if (++pace.bad < 2) return; pace.bad = 0;
  if (G.q !== QUALITY.low) { const k = G.q === QUALITY.high ? 'medium' : 'low'; save.set.gfx = k; store(); quality(k); toast(`Running slowly, so graphics are now ${QUALITY[k].name}.`); }
  else if ((G.tried || 0) < 2) { G.tried = (G.tried || 0) + 1; pace.was = avg; G.fine *= .78; layout(); }
}

// ---------- buttons ----------
const on = (id, f) => $(id).addEventListener('click', () => { snd.start(); snd.tap(); f(); });
on('play', () => { const [t, n] = save.at; play(t, n); }); on('toLevels', () => levels(save.at[0])); on('openSet', settings); on('levelsSet', settings); on('back', () => levels(G.t)); on('levelsBack', home);
on('rewind', rewind); on('restart', () => play(G.t, G.n)); on('hint', hint); on('mute', () => { save.set.sound = !save.set.sound; apply(); });
on('resMain', () => G.main()); on('resA', () => G.alt()); on('resB', () => levels(G.t)); on('meetOk', meetNext); on('setDone', () => { card(null); if (G.screen === 'levels') levels(G.tab); });
$('tabs').addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) { snd.start(); snd.tap(); levels(+b.dataset.t); } }); $('grid').addEventListener('click', e => { const b = e.target.closest('.lv'); if (b && !b.disabled) { snd.start(); snd.tap(); play(G.tab, +b.dataset.n); } });
function settings() { document.querySelectorAll('[data-s]').forEach(i => { i.checked = save.set[i.dataset.s]; }); document.querySelectorAll('[name=gfx]').forEach(i => { i.checked = i.value === save.set.gfx; }); document.querySelectorAll('[name=cap]').forEach(i => { i.checked = +i.value === save.set.cap; }); card('settings'); }
document.querySelectorAll('[data-s]').forEach(i => i.addEventListener('change', () => { save.set[i.dataset.s] = i.checked; apply(); snd.start(); snd.tap(); }));
document.querySelectorAll('[name=gfx]').forEach(i => i.addEventListener('change', () => { save.set.gfx = i.value; store(); quality(i.value); snd.start(); snd.tap(); }));
document.querySelectorAll('[name=cap]').forEach(i => i.addEventListener('change', () => { save.set.cap = +i.value; store(); pace.n = pace.sum = pace.bad = pace.was = 0; snd.start(); snd.tap(); }));
function apply() { snd.on = save.set.sound; snd.amb = save.set.ambience; document.body.classList.toggle('muted', !save.set.sound); $('fps').hidden = !save.set.fps; G.redraw = true; store(); }
addEventListener('keydown', e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase();
  if (k === 'escape') { if (!$('settings').hidden) $('setDone').click(); else if (!$('meet').hidden) meetNext(); else if (G.screen === 'play') levels(G.t); else if (G.screen === 'levels') home(); return; }
  if (G.screen !== 'play') return; if (k === 'm') $('mute').click(); if (!$('veil').hidden) return; if (k === 'z') $('rewind').click(); if (k === 'r') $('restart').click(); if (k === 'h') $('hint').click();
});
document.addEventListener('visibilitychange', () => { if (snd.ctx) document.hidden ? snd.ctx.suspend() : snd.ctx.resume(); }); document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('gesturestart', e => e.preventDefault());

box.onAccount(() => { if (G.screen === 'levels') levels(G.tab); else if (G.screen === 'home') $('play').textContent = playText(); });
if (location.hash === '#dev') window.trickle = { quality, QUALITY, gfx, G, play, levels, home, hint, finish, save, grains, snd, LEVELS }; // for tests and tinkering
apply(); quality(save.set.gfx); await Promise.race([Promise.all([document.fonts.load('400 40px Caprasimo'), document.fonts.load('700 14px Figtree')]), new Promise(r => setTimeout(r, 1500))]); home(); requestAnimationFrame(frame);
