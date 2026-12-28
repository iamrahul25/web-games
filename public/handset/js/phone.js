// The phone: asks for the sensors, joins the room, draws whichever controls the current game wants.
import { Tracker, clamp } from './motion.js';
import { play, wake } from './audio.js';
import * as art from './art.js';
import { Line, Direct, canDirect } from './wire.js';
const $ = s => document.querySelector(s), el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const code = (/\/([A-Za-z]{4})$/.exec(location.pathname)?.[1] || '').toUpperCase(), store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
const track = new Tracker(), now = () => performance.now();
let me = { id: 0, color: '#0d5257', on: '#fff1d6', name: '' }, pad = null, live = {}, joined = false, sensors = false, down = 0, seq = 0, sentAt = 0;
const raw = { e: null, a: null, g: null, r: null, c: null, p: [], ms: 0, asked: 'yes', at: 0 }; // everything as it arrives, for the phone test
track.gain = Number(store.get('handset.gain')) || 1;

// ---- connection: through the server, and directly to the big screen as soon as that works (wire.js) ----
const seat = () => { try { const s = JSON.parse(store.get('handset.seat') || '{}'); return s.code === code ? s : {}; } catch { return {}; } };
const net = {
  line: null, direct: null, tries: 0,
  start() {
    this.line = new Line({ enter: () => { const s = seat(); return ['phone', { code, key: s.key, id: s.id, name: me.name }]; }, came: r => { inRoom(r); if (canDirect && !this.direct?.ready) this.line.say('m', '{"k":"rtc","want":1}'); }, refused, lost: () => { joined = !!this.direct?.ready; if (!stopped && !joined) veil('Reconnecting to the big screen'); },
      on: { m: s => take(s), screen: on => { veil(on || this.direct?.ready ? '' : 'The big screen went away. Waiting for it to come back.'); if (on) upToDate(); }, closed: () => stop('That game has closed. Scan the code on the big screen to join again.'), moved: () => stop('This phone is playing in another tab.') } });
  },
  /** The screen offers a direct connection. A new offer always replaces the one before. */
  answer(d) { const old = this.direct, c = this.direct = new Direct({ signal: m => this.line.say('m', JSON.stringify(m)), text: take, sample() {}, change: open => { if (this.direct !== c) return; if (open) { joined = true; veil(''); } else { this.direct = null; if (!this.line.s.connected && !stopped) { joined = false; veil('Reconnecting to the big screen'); } } } }); old?.end(); c.answer(d.n, d.offer); },
  json(d) { const s = JSON.stringify(d); if (!this.direct?.say(s)) this.line?.say('m', s); },
  /** Where the phone points, up to ninety times a second. Through the server less often: that way is slow anyway. */
  floats(f) { if (this.direct?.point(new Float32Array(f))) return; const t = now(); if (t - (this.at || 0) < 24) return; this.at = t; this.line?.say('s', f); },
  end() { this.direct?.end(); this.line?.end(); },
};
const stop = text => { stopped = true; net.end(); veil(text); };
addEventListener('pagehide', () => net.end()); addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
let stopped = false, built = null, again = 0; // after a server restart the phone may be back before the screen: keep trying a little
async function upToDate() { // a page left open from before an update cannot understand new screens, so it reloads itself
  if (pad?.pad === 'play') return; try { const t = (await Promise.all(['js/phone.js', 'js/wire.js', 'js/motion.js', 'js/art.js', 'css/phone.css'].map(async u => { const r = await fetch(u, { cache: 'no-store' }); if (!r.ok) throw 0; return r.text(); }))).join(''); if (built === null) built = t; else if (t !== built && pad?.pad !== 'play') { try { sessionStorage.setItem('handset.updated', '1'); } catch { /* private mode */ } location.reload(); } } catch { /* offline: try again next time */ }
}
upToDate(); try { if (sessionStorage.getItem('handset.updated')) { sessionStorage.removeItem('handset.updated'); $('#note').textContent = 'This page just updated itself. Tap Connect to carry on.'; } } catch { /* private mode */ }
const send = d => net.json(d);
function inRoom(m) { me.id = m.id; store.set('handset.seat', JSON.stringify({ code, key: m.key, id: m.id })); joined = true; again = 0; $('#join').hidden = true; $('#pad').hidden = false; veil(m.on || net.direct?.ready ? '' : 'Waiting for the big screen'); play('ring'); if (built !== null) upToDate(); }
/** Why the server said no. Most of it passes, and the line tries again; false ends it. */
function refused(why) {
  if (why === 'old-page') { stop('There is a newer version of this page. Load it again.'); return false; } if (why === 'full') { stop('This room already has eight phones.'); return false; }
  if (why === 'gone' && !(me.id && again++ < 10)) { stop('That room has closed. Scan the code on the big screen again.'); return false; } veil(why === 'busy' || why === 'too-many' ? 'The server is busy. Trying again.' : 'Reconnecting to the big screen');
}
function take(s) { let d; try { d = JSON.parse(s); } catch { return; } if (!d || typeof d !== 'object') return; if (d.k !== 'rtc') got(d); else if (typeof d.offer === 'string' && canDirect) net.answer(d); }
let shownAt = 0;
function got(d) {
  if (d.k === 'pong') { const ms = raw.ms = Math.round(now() - d.t); $('#ping').textContent = ms < 60 ? `${ms} ms` : d.d ? `${ms} ms, slow Wi-Fi` : ms < 120 ? `${ms} ms` : `${ms} ms. Faster on the same Wi-Fi`; }
  else if (d.k === 'you') { Object.assign(me, d); document.body.style.setProperty('--c', d.color); document.body.style.setProperty('--on', d.on); document.body.style.setProperty('--tint', d.on === '#ffffff' ? '#23122b' : '#ffffff'); document.querySelector('meta[name=theme-color]').content = d.color; $('#who').textContent = d.name; }
  else if (d.k === 'pad') { if (d.z < shownAt) return; shownAt = d.z || 0; show(d); } else if (d.k === 'fx') { if (d.v) navigator.vibrate?.(d.v); if (d.s) play(d.s, d.p); react(d.s, d.p, d.c); } else if (d.k === 'car') live.car?.(d); else if (d.k === 'rod') live.rod?.(d); else if (d.k === 'say') say(d);
}
const veil = t => { $('#veil').hidden = !t; $('#veil p').textContent = t || ''; };

// ---- sensors ----
async function askSensors() {
  if (!window.isSecureContext) return false;
  try { const all = [window.DeviceMotionEvent, window.DeviceOrientationEvent].filter(E => E?.requestPermission).map(E => E.requestPermission()); if ((await Promise.all(all)).some(a => a !== 'granted')) { raw.asked = 'no'; return false; } } catch { raw.asked = 'no'; return false; }
  addEventListener('deviceorientation', e => { track.angle = screen.orientation?.angle ?? window.orientation ?? 0; track.orient(e.alpha, e.beta, e.gamma, now()); if (e.beta !== null) raw.e = [e.alpha || 0, e.beta, e.gamma || 0]; if (e.webkitCompassHeading != null) raw.c = e.webkitCompassHeading; stream(); report(); });
  addEventListener('deviceorientationabsolute', e => { if (e.alpha !== null) raw.c = (360 - e.alpha) % 360; });
  addEventListener('devicemotion', e => { track.motion(e.acceleration, e.accelerationIncludingGravity, e.rotationRate, now()); const s = track.sign < 0 ? -1 : 1, three = (v, k, m = 1) => v && v[k[0]] !== null ? k.map(n => (v[n] || 0) * m) : null; raw.a = three(e.acceleration, ['x', 'y', 'z'], s); raw.g = three(e.accelerationIncludingGravity, ['x', 'y', 'z'], s); raw.r = three(e.rotationRate, ['alpha', 'beta', 'gamma']); report(); }); // Chrome sends no rotation events while the phone lies still, but these keep coming
  await new Promise(ok => { const t0 = now(), look = () => track.seen > 1 ? ok() : now() - t0 > 1200 ? ok() : setTimeout(look, 60); look(); });
  return track.seen > 0;
}
function stream() { const t = now(); if (!joined || t - sentAt < 11) return; sentAt = t; const o = track.out; net.floats([seq = (seq + 1) % 60000, down, o.x, o.y, track.roll, track.energy].map(v => Math.round((v || 0) * 1e4) / 1e4)); live.dot?.style && (live.dot.style.transform = `translate(${o.x * live.w}px,${-o.y * live.h}px)`); live.turn?.(o.x, o.y); live.board?.style && (live.board.style.transform = `rotateX(${(o.y * 13).toFixed(1)}deg) rotateY(${(o.x * 13).toFixed(1)}deg)`); }
function report(force) { // phone test only: the untouched readings, thirty times a second or as fast as the phone gives them
  const t = now(); if (pad?.pad !== 'lab' || !joined || !force && t - raw.at < (net.direct?.ready ? 15 : 90)) return; raw.at = t; const r = v => v && v.map(n => Math.round(n * 1e4) / 1e4); send({ k: 'raw', q: raw.e ? r(track.q) : null, e: r(raw.e), a: r(raw.a), g: r(raw.g), r: r(raw.r), c: raw.c, p: raw.p, ms: raw.ms });
}
function caps() { if (pad?.pad !== 'lab' || !joined) return; const u = navigator.userAgent, os = /iPhone|iPad/.test(u) ? 'iPhone' : /Android/.test(u) ? 'Android' + (/Android (\d+)/.exec(u)?.[1] ? ' ' + /Android (\d+)/.exec(u)[1] : '') : 'Other device', br = /SamsungBrowser/.test(u) ? 'Samsung Internet' : /Firefox|FxiOS/.test(u) ? 'Firefox' : /EdgA|EdgiOS/.test(u) ? 'Edge' : /Chrome|CriOS/.test(u) ? 'Chrome' : 'Safari'; send({ k: 'caps', secure: !!window.isSecureContext, asked: raw.asked, touch: navigator.maxTouchPoints || 0, buzz: !!navigator.vibrate, flip: track.sign < -.5, os: `${os}, ${br}`, size: `${screen.width} by ${screen.height}` }); if (!raw.e) report(true); }
setInterval(caps, 1500); setInterval(() => { if (!raw.e || !raw.g && !raw.a) report(); }, 60);
setInterval(() => { if (track.style === 'thumb') stream(); }, 16);
setInterval(() => { if (joined && !document.hidden) send({ k: 'ping', t: now() }); }, 1500);
track.onSwing = s => { if (pad?.pad === 'play' && ['swing', 'rod', 'sword'].includes(pad.kind)) { if (pad.kind === 'sword' && s.lift > Math.abs(s.side)) return; // lifting the blade is getting ready, not a hit
  send({ k: 'swing', ...s }); play('swish', s.power); whip(s.power); } };

let lock; const stay = async () => { try { lock = await navigator.wakeLock?.request('screen'); } catch { /* the phone may dim */ } };
document.addEventListener('visibilitychange', () => { if (!document.hidden && joined) stay(); });
// A signed-in player's own name (written by src/lib/player/account.ts), unless they chose another one here while signed in.
const account = (() => { try { return String(JSON.parse(store.get('oolo.me.v1')).name || '').trim().split(/\s+/)[0].slice(0, 12); } catch { return ''; } })();
$('#name').value = account ? (store.get('handset.nameOf') === account && store.get('handset.name')) || account : store.get('handset.name') || '';
$('#name').addEventListener('keydown', e => { if (e.key === 'Enter') { e.target.blur(); $('#connect').click(); } });
$('#connect').onclick = async () => {
  const b = $('#connect'); if (b.disabled) return; b.disabled = true; wake(); me.name = $('#name').value.trim(); store.set('handset.name', me.name); store.set('handset.nameOf', account); $('#note').textContent = 'If your phone asks about motion, choose Allow.';
  const ask = askSensors(); document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('portrait')).catch(() => {}); stay();
  sensors = await ask; if (!sensors) track.style = 'thumb'; veil('Joining'); net.start();
};
if (!window.isSecureContext) $('#lead').textContent = 'This page is not secure, so the phone will not share its motion. You can still play with your thumb.';

// ---- controls ----
const draw = (cls, code, tag = 'div') => { const e = el(tag, cls); e.innerHTML = code; return e; }; // only ever drawings from art.js
const button = (cls, text, tap, sign) => { const b = el('button', cls, text); if (sign) b.insertAdjacentHTML('afterbegin', art.icon(sign)); b.onclick = () => { wake(); navigator.vibrate?.(12); play('tap'); tap(b); }; return b; };
// What the phone's picture does when something happens in the game.
const GOOD = new Set(['combo', 'prize', 'goal', 'cheer', 'cup', 'gold', 'smash', 'win', 'parry', 'crackbat', 'landed']), BAD = new Set(['boom', 'crack', 'thud', 'spin', 'aww', 'bad', 'fall', 'gutter', 'whack', 'stumps', 'snapline', 'splosh']);
function react(s, p = .5, c) {
  const a = live.art; if (!a || !s) return; if (GOOD.has(s)) art.burst(a, s === 'smash' ? 10 : 20); if (BAD.has(s)) art.move(a, [{ transform: 'none' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-5px)' }, { transform: 'none' }], 340);
  if (s === 'slice') { art.splat(a, c, 1 + p * .5); art.move(live.dot?.firstChild, [{ transform: 'rotate(0)' }, { transform: 'rotate(-28deg) scale(1.15)' }, { transform: 'rotate(0)' }], 180); } if (s === 'dice') art.splat(a, c, .45); if (s === 'boom') art.splat(a, '#2a1c33', 2.2);
  if (s === 'clack') art.move(live.dot?.firstChild, [{ transform: `scale(${1.15 + p * .35})` }, { transform: 'none' }]);
  if (s === 'paddle') art.move(a.querySelector('.ping'), [{ transform: 'scale(1)', opacity: 1 }, { transform: 'translateY(-130%) scale(.25)', opacity: 1 }], 420);
  if (s === 'tin') art.move(a.querySelector('.bob'), [{ transform: 'none' }, { transform: 'translateY(-16px)' }, { transform: 'none' }], 300);
  if (s === 'pin') { const all = [...a.querySelectorAll('.pin:not(.hit)')], one = all.at(-1); if (one) { one.classList.add('hit'); art.move(one, [{ transform: 'none', opacity: 1 }, { transform: `translate(${(all.length % 2 ? -1 : 1) * 26}px,-22px) rotate(${all.length % 2 ? -80 : 80}deg)`, opacity: 0 }], 380); } }
}
const whip = p => art.move(live.art?.querySelector('.kick'), [{ transform: 'none' }, { transform: `rotate(${-14 - p * 22}deg) scale(1.05)` }, { transform: `rotate(${8 + p * 10}deg)` }, { transform: 'none' }], 420);
function hold(node, press, lift) { let id = null; node.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; try { node.setPointerCapture(id); } catch { /* fine without */ } wake(); node.classList.add('down'); down = 1; press(e); }); const up = e => { if (e.pointerId !== id) return; id = null; node.classList.remove('down'); down = 0; lift?.(e); }; node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up); }
const NAMES = { sword: 'Swing', blade: 'Swing', wheel: 'Turn it', point: 'Point', tilt: 'Tilt', tray: 'Tilt', slide: 'Slide', thumb: 'Thumb' }, HOW = { sword: 'Hold it upright like a sword. Swing to hit. Hold it still across their swing to block.', blade: 'Point the top edge at the screen, then swipe it through the fruit like a knife.', wheel: 'Hold it sideways in both hands and turn it like a steering wheel.', point: 'Point the top edge at the screen, like a TV remote.', tilt: 'Hold it flat and tilt it like a tray.', tray: 'Hold it flat like a tray, screen up. The board copies every tilt.', slide: 'Lay it on a table, top edge towards the screen. Push it in short strokes.', thumb: 'Drag your thumb on the pad.' };
function centreButton(text = 'Center') { return button('chip', text, () => { track.centre(); navigator.vibrate?.(25); }, 'centre'); }
function styles(list) { const row = el('div', list.length > 2 ? 'row tall' : 'row'); for (const s of list) { const b = button('chip', NAMES[s], () => { setStyle(s); store.set('handset.style.' + pad.game, s); show(pad); }, s); b.setAttribute('aria-pressed', track.style === s); if (!sensors && s !== 'thumb') b.disabled = true; row.append(b); } return row; }
function setStyle(s) { track.style = sensors ? s : 'thumb'; track.centre(); }
const EDGE = 52; // half the dot plus the rail
function field(kind) {
  const f = el('div', `field ${kind} on-${pad.game}`), board = el('div', 'board'), dot = draw('dot', art.knob(pad.game)); if (pad.game === 'corks') board.innerHTML = art.stall(); if (kind === 'blade') board.innerHTML = art.board(); board.append(dot); f.append(board); live = { dot, art: f, board: kind === 'tray' ? board : null, w: 60, h: 60 }; requestAnimationFrame(() => { live.w = f.clientWidth / 2 - EDGE; live.h = f.clientHeight / 2 - EDGE; });
  const move = e => { if (track.style !== 'thumb') return; const r = f.getBoundingClientRect(); track.thumb = [clamp((e.clientX - r.left - r.width / 2) / (r.width / 2 - EDGE), -1, 1), clamp(-(e.clientY - r.top - r.height / 2) / (r.height / 2 - EDGE), -1, 1)]; track.aim(.016); };
  f.addEventListener('pointerdown', move); f.addEventListener('pointermove', move); if (kind === 'blade') { down = track.style === 'thumb' ? 0 : 1; if (track.style === 'thumb') { f.addEventListener('pointerdown', () => { down = 1; stream(); }); for (const k of ['pointerup', 'pointercancel']) f.addEventListener(k, () => { down = 0; stream(); }); } } if (kind === 'tray') f.addEventListener('pointerup', () => { if (track.style === 'thumb') { track.thumb = [0, 0]; track.aim(.016); } }); return f;
}
const demo = (kind, game) => { const s = draw('stage', art.scene(game)), d = el('div', 'demo demo-' + kind); d.append(draw('', art.handset(), 'i')); s.append(d); return s; };
const picture = code => draw('stage bare', code);
function say(d) { if (!live.say) return; live.say.querySelector('b').textContent = d.text || ''; live.say.querySelector('span').textContent = d.sub || ''; if (d.at !== undefined && live.meter) live.meter.style.left = clamp(50 + d.at * 50, 2, 98) + '%'; }
function sayBox(t, s) { const b = el('div', 'say'); b.append(el('b', '', t), el('span', '', s)); live.say = b; return b; }

// ---- the driving controls: always drawn for a phone held sideways, even when the browser keeps the page upright ----
function cockpit(d) {
  const box = el('div', 'cockpit'), thumb = track.style === 'thumb', part = (cls, ...kids) => { const e = el('div', cls); e.append(...kids); return e; }; b_flip = 0; box.classList.toggle('thumbs', thumb);
  const pedal = (cls, text, bit) => { const e = el('button', 'pedal ' + cls), ids = new Set(); e.append(el('b', '', text)); const set = () => { const on = ids.size > 0; e.classList.toggle('down', on); down = on ? down | bit : down & ~bit; stream(); }; e.addEventListener('pointerdown', q => { ids.add(q.pointerId); try { e.setPointerCapture(q.pointerId); } catch { /* fine without */ } wake(); navigator.vibrate?.(8); set(); }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(k, q => { ids.delete(q.pointerId); set(); }); return e; };
  const go = pedal('gas', d.auto ? 'Auto' : 'Go', 1), stop = pedal('stop', 'Brake', 2), boost = pedal('boost', 'Boost', 4), fill = el('i'); boost.prepend(fill); boost.insertAdjacentHTML('beforeend', art.icon('turbo'));
  const trick = el('button', 'trickkey'); trick.setAttribute('aria-label', 'Use trick'); trick.addEventListener('pointerdown', () => { if (trick.classList.contains('has')) { navigator.vibrate?.(20); send({ k: 'item' }); } }); const label = i => { trick.classList.toggle('has', !!i); trick.innerHTML = i ? art.icon(i) + `<b>${{ turbo: 'Turbo', marbles: 'Marbles', horn: 'Horn', bubble: 'Bubble' }[i] || ''}</b>` : '<span>Trick box</span>'; }; label(null); trick.hidden = !d.tricks;
  const wheel = draw('wheelbox', art.wheel()), rank = el('b', 'rank'), lap = el('span', 'laps', d.title), menu = button('chip', 'Menu', () => send({ k: 'menu' })); wheel.append(rank); const spin = wheel.querySelector('svg');
  if (thumb) { const s = part('slider', el('i')), knob = s.firstChild, at = e => { const r = s.getBoundingClientRect(), up = matchMedia('(orientation:portrait)').matches, f = up ? (e.clientY - r.top - r.height / 2) / (r.height / 2 - 34) * (box.classList.contains('flip') ? -1 : 1) : (e.clientX - r.left - r.width / 2) / (r.width / 2 - 34); track.thumb = [clamp(f, -1, 1), 0]; track.aim(.016); knob.style.left = 50 + track.thumb[0] * 38 + '%'; stream(); }; let id = null; s.addEventListener('pointerdown', e => { id = e.pointerId; try { s.setPointerCapture(id); } catch { /* fine without */ } wake(); at(e); }); s.addEventListener('pointermove', e => { if (e.pointerId === id) at(e); }); for (const k of ['pointerup', 'pointercancel']) s.addEventListener(k, () => { id = null; track.thumb = [0, 0]; track.aim(.016); knob.style.left = '50%'; stream(); }); box.append(part('left', trick, s), part('mid', part('top', lap, menu), wheel), part('right', boost, part('feet', stop, go))); }
  else box.append(part('left', trick, stop), part('mid', part('top', lap, menu), wheel), part('right', boost, go));
  live = { art: wheel, turn: v => { spin.style.transform = `rotate(${(v * 62).toFixed(1)}deg)`; if (track.flip !== b_flip) { b_flip = track.flip; box.classList.toggle('flip', b_flip < 0); } }, car: c => { rank.textContent = c.out ? 'Out' : c.n > 1 ? `${c.rank}` : ''; lap.textContent = c.lap; fill.style.width = c.tank * 100 + '%'; boost.classList.toggle('lit', c.lit); boost.classList.toggle('ready', c.tank > .15); label(c.item); } }; return box;
} let b_flip = 0;
function show(d) {
  if (!['menu', 'ready', 'play', 'lab', 'wait', 'pause', 'over'].includes(d.pad)) { try { sessionStorage.setItem('handset.updated', '1'); } catch { /* private mode */ } location.reload(); return; }
  const fresh = !pad || pad.pad !== d.pad || pad.game !== d.game; pad = d; live = {}; down = 0; const b = $('#body'); b.className = 'at-' + d.pad; b.replaceChildren(); $('#menu').hidden = d.pad === 'menu' || d.pad === 'pause' || d.pad === 'over';
  if (d.styles && (fresh || !d.styles.includes(track.style))) { const s = store.get('handset.style.' + d.game); setStyle(d.styles.includes(s) ? s : d.styles[0]); }
  if (d.pad === 'menu') { b.append(el('h2', '', 'Pick a game')); const l = el('div', 'list grow'); for (const g of d.games) { const x = button('', '', () => send({ k: 'pick', id: g.id })); if (g.id !== 'lab') { const p = el('img'); p.src = `img/${g.id}.jpg`; p.alt = ''; p.draggable = false; x.append(p); } else x.append(draw('probe', art.probe())); x.append(el('b', '', g.name), el('span', '', g.how)); l.append(x); } b.append(l); }
  else if (d.pad === 'ready') {
    const style = d.styles ? track.style : null; b.append(el('h2', '', d.title), el('p', '', style && d.styles.length > 1 ? HOW[style] : sensors ? d.hint : d.noSensor || HOW.thumb), demo(style === 'tilt' ? 'tray' : style === 'slide' ? 'tray' : d.demo, d.game));
    if (d.styles?.length > 1) b.append(styles(d.styles));
    const opts = el('div', (d.options || []).filter(o => !o.step).length > 4 ? 'optgrid dense' : 'optgrid'); for (const o of d.options || []) { if (o.step) { const r = el('div', 'opt stepper'), ask = (t, n, i) => { const x = button('', '', () => send({ k: 'opt', id: o.id, d: n }), i); x.setAttribute('aria-label', t); x.disabled = o.names.length < 2; return x; }; r.append(ask(`Previous ${o.label.toLowerCase()}`, -1, 'left'), el('b', '', o.names[o.at]), ask(`Next ${o.label.toLowerCase()}`, 1, 'right')); opts.append(r); continue; } const r = el('div', 'opt'), x = button('', o.names[o.at], () => send({ k: 'opt', id: o.id })); x.setAttribute('aria-label', `${o.label}: ${o.names[o.at]}`); r.append(el('span', '', o.label), x); opts.append(r); } if (opts.childElementCount) b.append(opts);
    const go = button('go' + (d.set ? ' set' : ''), d.set ? 'Waiting for the others' : 'I’m ready', () => { track.centre(); navigator.vibrate?.(40); send({ k: 'ready' }); }, d.set ? '' : 'ready'); b.append(go);
  } else if (d.pad === 'play' && d.kind === 'wheel') { b.append(cockpit(d)); stream(); }
  else if (d.pad === 'play') {
    b.append(sayBox(d.title, d.hint));
    if (d.kind === 'point' || d.kind === 'tray' || d.kind === 'blade') { b.append(field(d.kind)); const r = el('div', 'row'); r.append(centreButton(d.kind === 'tray' ? 'This is level' : 'Center here')); b.append(r); if (d.styles?.length > 1) b.append(styles(d.styles)); }
    else if (d.kind === 'fire') {
      if (track.style === 'thumb') { const f = field('point'); let at = 0; f.addEventListener('pointerdown', () => { at = now(); }); f.addEventListener('pointerup', () => { if (now() - at < 220) send({ k: 'fire', ...track.out }); }); b.append(f); }
      else { const x = draw('big fire', art.stall() + art.target('Fire'), 'button'); x.setAttribute('aria-label', 'Fire'); live.art = x; hold(x, () => { const a = track.steadyAim(); send({ k: 'fire', x: a.x, y: a.y }); navigator.vibrate?.(18); play('cork'); art.move(x.querySelector('.cork'), [{ transform: 'scale(1.6)', opacity: 1 }, { transform: 'translateY(-150%) scale(.4) rotate(200deg)', opacity: 1 }], 320); }); b.append(x); }
      const r = el('div', 'row'); r.append(centreButton('Center here')); b.append(r); b.append(styles(d.styles));
    } else if (d.kind === 'rod') { const x = el('div', 'big rodbox'); reel(x); b.append(x); const row = el('div', 'row'); row.append(sensors ? centreButton('Center here') : button('chip', 'Cast or hook', () => send({ k: 'swing', power: .55, lift: 0, side: 0, age: 0 }), 'ready')); b.append(row); }
    else if (d.kind === 'sword') { b.append(fencer(d)); const row = el('div', 'row'); if (track.style !== 'thumb') row.append(centreButton('Center here')); if (d.many) row.append(button('chip', 'Next rival', () => send({ k: 'next' }), 'next')); if (row.childElementCount) b.append(row); if (d.styles?.length > 1) b.append(styles(d.styles)); }
    else if (d.kind === 'swing') { const m = el('div', 'meter'), w = el('div', 'scale'); live.meter = el('i'); m.append(live.meter); for (const t of ['Early', 'Perfect', 'Late']) w.append(el('span', '', t)); const x = draw('big batbox' + (d.game === 'gully' ? ' willow' : ''), (d.game === 'gully' ? art.willow : art.bat)('Swing', sensors ? 'Grip the phone' : 'Swipe up here')); live.art = x; swipe(x, s => { send({ k: 'swing', ...s }); play('swish', s.power); whip(s.power); }); const g = el('div', 'timing'); g.append(m, w); b.append(x, g); }
    else if (d.kind === 'bowl') {
      const cricket = d.game === 'gully', x = draw('big alley', cricket ? art.wicket() : art.lane(), 'button'), roll = draw('roller', (cricket ? art.seamer : art.roller)(sensors ? 'Hold' : 'Swipe up', sensors ? 'Swing, then let go' : 'Fast swipe, fast ball')), word = roll.querySelector('.lbl'); x.append(roll); x.setAttribute('aria-label', sensors ? 'Hold, swing your arm, then let go' : 'Swipe up to bowl'); live.art = x; let at = 0;
      const thrown = () => { roll.classList.add('gone'); setTimeout(() => roll.classList.remove('gone'), 5000); }, step = d => { at = clamp(at + d, -4, 4); roll.style.setProperty('--at', at * 6 + '%'); send({ k: 'step', d }); };
      if (sensors) hold(x, () => { track.hold(now()); send({ k: 'hold', on: 1 }); navigator.vibrate?.(20); word.textContent = 'Swing!'; }, () => { word.textContent = 'Hold'; const s = track.letGo(); send({ k: 'hold', on: 0 }); if (!s) return; if (s.weak) say({ text: 'Too gentle', sub: 'Hold the ball, swing your arm forward, then let go.' }); else { send({ k: 'throw', ...s }); thrown(); navigator.vibrate?.(60); play('swish', s.power); } });
      else swipe(x, s => { send({ k: 'throw', power: s.power, aim: s.side, spin: 0 }); thrown(); });
      const r = el('div', 'row');
      if (cricket) { for (const [v, t] of [['short', 'Short'], ['good', 'Good'], ['full', 'Full']]) { const c = button('chip', t, () => { for (const o of r.children) o.setAttribute('aria-pressed', o === c); send({ k: 'len', v }); }); c.setAttribute('aria-pressed', v === 'good'); r.append(c); } } // only the bowler sees this choice
      else r.append(button('chip', 'Step left', () => step(-1), 'left'), button('chip', 'Step right', () => step(1), 'right')); b.append(r, x);
    }
  } else if (d.pad === 'lab') {
    const f = el('div', 'field'), pts = new Map(), put = e => { const r = f.getBoundingClientRect(); pts.set(e.pointerId, [clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1)]); raw.p = [...pts.values()].slice(0, 5); }, off = e => { pts.delete(e.pointerId); raw.p = [...pts.values()]; }; raw.p = []; f.append(draw('probe', art.probe()), el('p', 'hint', 'Touch here to test your fingers'));
    f.addEventListener('pointerdown', e => { try { f.setPointerCapture(e.pointerId); } catch { /* fine without */ } put(e); }); f.addEventListener('pointermove', e => { if (pts.has(e.pointerId)) put(e); }); f.addEventListener('pointerup', off); f.addEventListener('pointercancel', off);
    b.append(sayBox(sensors ? 'Move the phone about' : 'No motion from this phone', sensors ? 'The copy on the screen should match.' : 'Reload this page and allow motion.'), f, button('go', 'This is forward', () => { track.centre(); send({ k: 'forward' }); navigator.vibrate?.(40); })); caps();
  } else if (d.pad === 'wait') { const p = draw('stage', art.scene(d.game) + art.face('happy', 'sitter')); b.append(el('h2', '', d.title), el('p', '', d.hint), p); }
  else { b.append(el('h2', '', d.title)); if (d.hint) b.append(el('p', '', d.hint)); const p = picture(d.pad === 'pause' ? art.napping() : art.result(d.win)); live.art = p; if (d.stars) p.insertAdjacentHTML('beforeend', art.stars(d.stars)); const l = el('div', 'acts'); for (const [id, name] of d.acts) l.append(button('', name, () => send({ k: 'act', a: id }), id)); b.append(p, l); if (d.win) setTimeout(() => live.art === p && art.burst(p, 26), 150); }
}
// ---- the fishing reel: wind it round with a thumb while the phone itself is the rod ----
function reel(x) {
  const spool = draw('spool', art.reel()), crank = spool.querySelector('.crank'), bar = el('div', 'tight'), fill = el('i'), lean = el('b', 'lean'); bar.append(fill, el('span', '', 'Line')); x.append(draw('water', art.pond()), spool, lean, bar); let id = null, was = 0, turned = 0, owed = 0, tick = 0, sent = 0, on = false, y0 = 0, t0 = 0, moved = 0;
  const where = e => { const r = spool.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); }, flush = () => { if (owed > .02) { send({ k: 'reel', d: +owed.toFixed(3) }); owed = 0; sent = now(); } };
  x.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; try { x.setPointerCapture(id); } catch { /* fine without */ } wake(); was = where(e); y0 = e.clientY; t0 = now(); moved = 0; }); x.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const a = where(e); let d = a - was; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; was = a; if (Math.abs(d) > 1.6) return; turned += d; moved += Math.abs(d); owed += Math.abs(d); crank.style.transform = `rotate(${turned}rad)`; if (Math.abs(turned - tick) > .7) { tick = turned; navigator.vibrate?.(on ? 9 : 5); play('ratchet'); } if (now() - sent > 60) flush(); });
  const up = e => { if (e.pointerId !== id) return; id = null; flush(); if (!sensors && y0 - e.clientY > 60 && now() - t0 < 320 && moved < 2.4) send({ k: 'swing', power: clamp((y0 - e.clientY) / (now() - t0) / 2, .1, 1), lift: 0, side: 0, age: 0 }); }; x.addEventListener('pointerup', up); x.addEventListener('pointercancel', up);
  live = { art: x, say: live.say, rod: d => { on = d.s === 'fight'; x.classList.toggle('on', on); x.classList.toggle('bite', d.s === 'bite'); fill.style.width = clamp(d.t, 0, 1) * 100 + '%'; bar.classList.toggle('hot', d.t > .8); lean.innerHTML = on && d.run ? art.icon(d.run < 0 ? 'right' : 'left') + `Lean ${d.run < 0 ? 'right' : 'left'}` : ''; } };
}
// ---- the sword: the drawing turns exactly as the phone does ----
function fencer(d) {
  const x = el('div', 'big swordbox'), loaf = draw('loaf', art.baguette()), stale = el('b', 'stale', 'Tap: go stale'); x.append(draw('kitchen', art.soup()), loaf, stale); live = { art: x, say: live.say, turn: (a, b) => { const l = Math.hypot(a, b); loaf.style.transform = `rotate(${Math.atan2(a, b).toFixed(3)}rad) scaleY(${(.5 + .5 * Math.min(1, l)).toFixed(3)})`; }, car: c => { x.classList.toggle('lit', c.ready); x.classList.toggle('hard', c.stale); stale.textContent = c.stale ? 'Rock hard!' : 'Tap: go stale'; } };
  let s = null; const at = e => { const r = x.getBoundingClientRect(); return [clamp((e.clientX - r.left - r.width / 2) / (r.width * .38), -1, 1), clamp(-(e.clientY - r.top - r.height * .62) / (r.width * .38), -1, 1)]; }, set = e => { if (track.style !== 'thumb') return; track.thumb = at(e); track.aim(.016); stream(); };
  x.addEventListener('pointerdown', e => { wake(); s = { x: e.clientX, y: e.clientY, t: now() }; set(e); if (x.classList.contains('lit')) { send({ k: 'stale' }); navigator.vibrate?.(40); } }); x.addEventListener('pointermove', e => { if (s) set(e); });
  x.addEventListener('pointerup', e => { if (s && track.style === 'thumb') { const dx = e.clientX - s.x, dy = s.y - e.clientY, v = Math.hypot(dx, dy) / Math.max(20, now() - s.t); if (Math.hypot(dx, dy) > 45 && v > .45) { send({ k: 'swing', power: clamp((v - .3) / 2, 0, 1), side: clamp(dx / 160, -1, 1), lift: clamp(dy / 160, -1, 1), age: 0 }); play('swish', .6); } } s = null; }); if (track.style === 'thumb') { track.thumb = [0, 1]; track.aim(.016); } return x;
}
function swipe(node, done) { let s = null; node.addEventListener('pointerdown', e => { s = { x: e.clientX, y: e.clientY, t: now() }; }); node.addEventListener('pointerup', e => { if (!s) return; const dx = e.clientX - s.x, dy = s.y - e.clientY, v = Math.hypot(dx, dy) / Math.max(20, now() - s.t); if (Math.hypot(dx, dy) > 30) done({ power: clamp((v - .3) / 2.2, 0, 1), lift: clamp(dy / 260, -1, 1), side: clamp(dx / Math.max(60, dy) * .8, -1, 1), age: 0 }); s = null; }); }
$('#menu').onclick = () => { navigator.vibrate?.(12); send({ k: 'menu' }); };
$('#hello').innerHTML = art.welcome(); $('#sweep').innerHTML = art.sweep(); $('#me').innerHTML = art.face('happy'); $('#ringer').innerHTML = art.face('asleep');
addEventListener('contextmenu', e => e.preventDefault());
if (!code) { $('#connect').disabled = true; $('#note').textContent = 'Open Handset on a computer or TV, then scan the code there.'; }
if (/[#&]test/.test(location.hash)) window.handset = { track, net, get pad() { return pad; }, get me() { return me; } }; // for the tests
