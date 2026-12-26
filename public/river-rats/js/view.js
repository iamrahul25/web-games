// Draws the table and plays back what the rules engine reports.
// Everything that moves uses transform and opacity only, which the graphics chip handles without redrawing the page.
// Nothing runs between moves: there is no render loop, so a still table costs nothing.
import { RANKS, cardName } from './cards.js';
import { RIVALS, VENUES } from './data.js';
import { portrait } from './portraits.js';
import { low, watch } from './quality.js';
import { play as sound } from './audio.js';
import { save } from './save.js';

const $ = (id) => document.getElementById(id);
const st = $('st'), tbl = $('tbl'), msg = $('msg'), potEl = $('pot'), disc = $('disc'), fx = $('fx');
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const fmt = (n) => (n >= 1e9 ? +(n / 1e9).toFixed(2) + 'B' : n >= 1e6 ? +(n / 1e6).toFixed(2) + 'M' : Math.round(n).toLocaleString('en-US'));

// ---------- timing ----------
const SPEED = { relaxed: 1.4, normal: 1, fast: 0.6 };
export const pace = { skip: false, run: 0 };
const rate = () => (pace.skip ? 0.1 : SPEED[save.set.speed]);
export class Stopped extends Error {}
export const alive = (run) => { if (run !== pace.run) throw new Stopped(); };
const dlg = $('dlg');
// The table waits while a menu is open.
export async function wait(ms) {
  const run = pace.run;
  await new Promise((r) => setTimeout(r, ms * rate()));
  while (dlg.open && run === pace.run) await new Promise((r) => dlg.addEventListener('close', r, { once: true }));
  alive(run);
}

const css = (p) => `translate3d(${p.x}px,${p.y}px,0) rotate(${p.r || 0}deg) scale(${p.s ?? 1})`;
export function put(el, p) { el.getAnimations().forEach((a) => a.id === 'mv' && a.cancel()); el._p = p; el.style.transform = css(p); }
function mv(el, p, ms, o = {}) {
  const from = o.from || el._p || p;
  put(el, p);
  ms *= rate(); const delay = (o.delay || 0) * rate();
  if (ms < 12) return Promise.resolve();
  watch(ms + delay);
  const kf = o.arc && !low ? [{ transform: css(from) }, { transform: css({ x: (from.x + p.x) / 2, y: (from.y + p.y) / 2 - o.arc, r: ((from.r || 0) + (p.r || 0)) / 2, s: ((from.s ?? 1) + (p.s ?? 1)) / 2 * 1.06 }) }, { transform: css(p) }] : [{ transform: css(from) }, { transform: css(p) }];
  const a = el.animate(kf, { duration: ms, delay, easing: o.ease || 'cubic-bezier(.2,.75,.3,1)', fill: 'backwards' });
  a.id = 'mv';
  return new Promise((r) => setTimeout(r, ms + delay));
}
const fade = (el, a, b, ms, delay = 0) => { el.style.opacity = b; if (ms * rate() > 12) el.animate([{ opacity: a }, { opacity: b }], { duration: ms * rate(), delay: delay * rate(), fill: 'backwards' }); };

// ---------- cards ----------
const COURT = { 9: 'otter', 10: 'heron', 11: 'badger' };
function newCard(cls) {
  const el = document.createElement('div');
  el.className = 'card ' + cls;
  el.innerHTML = '<div class="in"><div class="bk"></div><div class="fc"></div></div>';
  el._c = -1; el.hidden = true;
  st.insertBefore(el, fx);
  return el;
}
export const faceHTML = (c) => {
  const r = c >> 2, s = c & 3, use = `<svg viewBox="0 0 32 32"><use href="#s${s}"/></svg>`;
  return `<b>${RANKS[r]}</b><i class="pip">${use}</i>${COURT[r] ? `<div class="court">${portrait(COURT[r])}</div>` : ''}<i class="big">${use}</i>`;
};
function face(el, c) {
  if (el._c === c) return;
  el._c = c;
  const f = el.querySelector('.fc');
  f.className = 'fc s' + (c < 0 ? 0 : c & 3) + (c >= 0 && COURT[c >> 2] ? ' ct' : '');
  f.innerHTML = c < 0 ? '' : faceHTML(c);
  if (c < 0) el.removeAttribute('aria-label'); else { el.setAttribute('role', 'img'); el.setAttribute('aria-label', cardName(c)); }
}
function flip(el, up, delay = 0) {
  const was = el.classList.contains('up');
  el.classList.toggle('up', up);
  if (was === up || pace.skip) return;
  const n = el.firstElementChild, d = delay * rate();
  if (low) { if (d) n.animate([{ transform: up ? 'rotateY(0deg)' : 'rotateY(180deg)' }, { transform: up ? 'rotateY(0deg)' : 'rotateY(180deg)' }], { duration: d }); return; }
  n.animate([{ transform: up ? 'rotateY(0deg)' : 'rotateY(180deg)' }, { transform: up ? 'rotateY(180deg)' : 'rotateY(0deg)' }], { duration: 340 * rate(), delay: d, fill: 'backwards', easing: 'ease-in-out' });
}

// ---------- chips ----------
const CHIP = [[100000, '#ff7a2f'], [25000, '#39a7d6'], [5000, '#ef7fa6'], [1000, '#f2b632'], [500, '#8a58cf'], [100, '#2b3244'], [25, '#2f9e5f'], [5, '#e0483e'], [1, '#f1ede4']];
function chipSVG(amt, most = 10, per = 5) {
  const list = [];
  for (const [v, c] of CHIP) while (amt >= v && list.length < most) { list.push(c); amt -= v; }
  const cols = Math.ceil(list.length / per), tall = Math.min(per, list.length);
  const h = 17 + tall * 5, w = cols * 27 + 2;
  let s = '';
  list.forEach((c, i) => {
    const x = 14.5 + (i / per | 0) * 27, y = h - 13 - (i % per) * 5;
    s += `<path d="M${x - 13} ${y}v5a13 7 0 0 0 26 0v-5Z" fill="${c}"/><path d="M${x - 13} ${y}v5a13 7 0 0 0 26 0v-5Z" fill="#000" opacity=".28"/><path d="M${x - 4} ${y + 6.6}v5M${x + 4} ${y + 6.6}v5" stroke="#fff" stroke-width="3" opacity=".75"/><ellipse cx="${x}" cy="${y}" rx="13" ry="7" fill="${c}"/><ellipse cx="${x}" cy="${y}" rx="11.3" ry="5.8" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="4.2 5" opacity=".85"/>`;
  });
  return `<svg viewBox="0 0 ${w} ${h}" style="width:${w / 16}em;height:${h / 16}em">${s}</svg>`;
}
function setChips(el, amt) {
  if (el._a === amt) return;
  el._a = amt;
  el.innerHTML = amt > 0 ? (el === potEl ? chipSVG(amt, 9, 3) : chipSVG(amt)) + `<b>${fmt(amt)}</b>` : '';
}

// ---------- pieces ----------
const seats = [], bets = [], held = [], board = [];
for (let i = 0; i < 6; i++) {
  if (i) {
    const el = document.createElement('div');
    el.className = 'seat'; el.hidden = true;
    el.innerHTML = '<div class="av"><div class="br"></div></div><div class="plate"><span class="nm"></span><span class="sk"></span></div>';
    st.insertBefore(el, fx);
    seats.push({ el, av: el.querySelector('.br'), nm: el.querySelector('.nm'), sk: el.querySelector('.sk'), who: '' });
  } else seats.push({ el: $('me'), nm: $('me').querySelector('.nm'), sk: $('me').querySelector('.sk'), who: 'you' });
  const b = document.createElement('div');
  b.className = 'bet' + (i > 3 ? ' rt' : ''); st.insertBefore(b, fx); bets.push(b);
}
for (let i = 0; i < 5; i++) board.push(newCard('bd-card'));
for (let i = 0; i < 6; i++) held.push([newCard(i ? 'rv' : 'mine'), newCard(i ? 'rv' : 'mine')]);

// What is on screen right now. It trails the engine while moves are being played back.
const V = { stack: [], bet: [], pot: 0, shown: [], button: 0, venue: null };
export const nameOf = (who) => (who === 'you' ? 'You' : RIVALS[who].name);
export const seatOf = (i) => seats[i];

// ---------- layout ----------
export const L = {};
export function layout() {
  const c = getComputedStyle($('probe'));
  const [t, r, b, l] = ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'].map((k) => parseFloat(c[k]) || 0);
  st.style.left = l + 'px'; st.style.top = t + 'px';
  const W = innerWidth - l - r, H = innerHeight - t - b;
  st.style.width = W + 'px'; st.style.height = H + 'px';
  const port = W / H < 0.9, short = !port && H < 560;
  let z = 1, u, av, hw, bc, sc, x0, x1, y0, y1, cx, hy, seat, bet, ctlW, ctlH, by, py;
  if (port) {
    u = clamp(Math.min(W / 390, H / 800), 0.74, 1.8);
    z = clamp(u * 0.87, 1, 1.5); ctlW = Math.min(W - 16, 600); ctlH = 152 * z;
    av = 70 * u; hw = 74 * u; bc = Math.min(58 * u, (W - 30) / 5.7); sc = 38 * u;
    hy = H - ctlH - 16 - hw * 0.7; cx = W / 2;
    x0 = W * 0.075; x1 = W - x0; y0 = 46 + av * 0.66; y1 = hy + hw * 0.1;
    const h = y1 - y0, e = av * 0.68 + 6, y = (f) => y0 + h * f, bx = Math.max(e + av * 0.68 + sc + 2, W * 0.3);
    seat = [0, [e, y(0.71)], [e, y(0.2)], [cx, y(0)], [W - e, y(0.2)], [W - e, y(0.71)]];
    bet = [[cx, hy - hw * 0.7 - 20 * u], [bx, y(0.76)], [bx, y(0.3)], [cx, y(0) + av * 0.76 + sc * 0.5], [W - bx, y(0.3)], [W - bx, y(0.76)]];
    by = y(0.46); py = by + bc * 0.7 + 26 * u;
  } else {
    if (short) { u = clamp(Math.min(H / 375, W / 640), 0.76, 1.45); ctlW = clamp(W * 0.44, 270, 380); ctlH = H < 350 ? 114 : 134; av = 54 * u; hw = 62 * u; bc = 45 * u; sc = 32 * u; } else { u = clamp(Math.min(W / 1240, H / 720), 0.68, 1.7); z = clamp(u * 0.87, 1, 1.5); ctlW = clamp(W * 0.34, 330, 480 * z); ctlH = 160 * z; av = 94 * u; hw = 94 * u; bc = 78 * u; sc = 48 * u; }
    cx = Math.min(W / 2, W - ctlW - 16 - hw * 1.08);
    hy = H - hw * 0.7 - 8;
    const half = Math.min(W * (short ? 0.42 : 0.41), 560 * u, H * 1.15);
    x0 = W / 2 - half; x1 = W / 2 + half; y0 = (short ? 30 : 50) + av * 0.6; y1 = H - (short ? 34 : 84) * u;
    const h = y1 - y0, w = x1 - x0, X = (f) => x0 + w * f, y = (f) => y0 + h * f;
    const side = short ? (H < 350 ? 0.36 : 0.42) : 0.54, in2 = short ? 0.2 : 0.255, y2 = short ? 0.03 + (av * 0.74 + 15 * u) / h : 0.29;
    seat = [0, [X(0.01), y(side)], [X(0.17), y(0.03)], [X(0.5), y(-0.03)], [X(0.83), y(0.03)], [X(0.99), y(side)]];
    // On a short screen the top corners are tight, so bets sit beside the name plate.
    const bx = short ? Math.max(X(in2), X(0.17) + av * 0.67 + 35 * u) : X(in2);
    bet = [[cx, hy - hw * 0.7 - 20 * u], [X(0.18), y(side + 0.1)], [bx, y(y2)], [X(0.5), y(-0.03) + av * 0.72 + sc * 0.72], [W - bx, y(y2)], [X(0.82), y(side + 0.1)]];
    by = y(short ? 0.46 : 0.45); py = by + bc * 0.7 + 22 * u;
  }
  Object.assign(L, { W, H, u, z, av, hw, bc, sc, cx, hy, seat, bet, by, py, px: port ? W / 2 : Math.min(W / 2, W - ctlW - 8 - Math.max(80, 74 * u)), port, short, top: y0 });
  const S = document.documentElement.style;
  S.setProperty('--av', av + 'px'); S.setProperty('--u', u);
  S.setProperty('--ctlw', ctlW / z + 'px'); S.setProperty('--ctlh', ctlH / z + 'px'); S.setProperty('--z', z);
  st.className = port ? 'port' : short ? 'short' : 'wide';
  Object.assign(tbl.style, { left: x0 + 'px', top: y0 + 'px', width: x1 - x0 + 'px', height: y1 - y0 + 'px' });
  $('felt').style.top = by - y0 + 'px';
  // Your name, chips and odds sit beside your cards.
  const me = $('me').style, help = $('help').style, gap = hw * 1.06 + 12;
  const px = (n) => n / z + 'px', w = Math.min(cx - gap - 8, (port ? 170 : 230) * z), x = cx - gap - w;
  if (port) {
    Object.assign(me, { left: px(x), width: px(w), top: px(hy - 22 * z), bottom: '' });
    Object.assign(help, { left: px(cx + gap), width: px(w), top: px(hy - 26 * z), bottom: '' });
  } else {
    Object.assign(me, { left: px(x), width: px(w), top: '', bottom: px(8) });
    Object.assign(help, { left: px(x), width: px(w), top: '', bottom: 8 / z + 46 + 'px' });
  }
  board.forEach((e) => { e.style.fontSize = bc + 'px'; });
  held.forEach((h, i) => h.forEach((e) => { e.style.fontSize = (i ? sc : hw) + 'px'; }));
  rest();
}

// Resting places.
const at = {
  board: (k) => ({ x: L.W / 2 + (k - 2) * L.bc * 1.1, y: L.by }),
  pot: () => ({ x: L.px, y: L.py }),
  say: () => ({ x: L.W / 2, y: L.py }),
  seat: (i) => (i ? { x: L.seat[i][0], y: L.seat[i][1] } : { x: L.cx, y: L.hy }),
  bet: (i) => ({ x: L.bet[i][0], y: L.bet[i][1] }),
  card: (i, k) => {
    if (!i) return { x: L.cx + (k ? 0.5 : -0.5) * L.hw * 1.02, y: L.hy, r: k ? 4 : -4 };
    if (V.shown[i]) return { x: L.bet[i][0] + (k ? 0.52 : -0.52) * L.sc, y: L.bet[i][1] };
    const d = L.seat[i][0] > L.W * 0.6 ? -1 : 1;
    return { x: L.seat[i][0] + d * L.av * 0.5 + (k ? 0.2 : -0.2) * L.sc, y: L.seat[i][1] - L.av * 0.03, r: d * 4 + (k ? 9 : -9), s: 0.68 };
  },
  disc: (i) => {
    if (!i) return L.port ? { x: L.cx - L.hw * 1.06 - 26 * L.u, y: L.hy - 22 * L.z - 14 * L.u } : { x: L.cx - L.hw * 1.06 - 16, y: L.H - 56 * L.z };
    const d = L.seat[i][0] > L.W * 0.6 ? 1 : -1;
    return { x: L.seat[i][0] + d * L.av * 0.6, y: L.seat[i][1] + L.av * 0.22 };
  },
};
function rest() {
  for (let i = 1; i < 6; i++) put(seats[i].el, at.seat(i));
  bets.forEach((b, i) => put(b, at.bet(i)));
  board.forEach((e, k) => put(e, at.board(k)));
  held.forEach((h, i) => h.forEach((e, k) => put(e, at.card(i, k))));
  put(potEl, at.pot()); put(msg, at.say()); put(disc, at.disc(V.button));
}

// ---------- small updates ----------
const setStack = (i) => { seats[i].sk.textContent = V.stack[i] > 0 ? fmt(V.stack[i]) : 'All in'; };
export function tag(i, text, cls = '') { const s = seats[i]; s.nm.textContent = text || nameOf(s.who); s.el.dataset.tag = text ? cls || 'act' : ''; }
function setPot() { const n = V.pot; setChips(potEl, n); potEl.classList.toggle('on', n > 0); }
export const mood = (i, m) => { if (i) seats[i].el.dataset.mood = m; };
export function turn(i) { seats.forEach((s, k) => s.el.classList.toggle('turn', k === i)); }
const dim = (i, on) => seats[i].el.classList.toggle('gone', on);

export function setVenue(id) {
  if (V.venue === id) return;
  V.venue = id;
  document.documentElement.dataset.venue = id;
  $('felt').textContent = VENUES.find((v) => v.id === id).name;
}

// Draws the whole table from the saved state, with no movement.
export function sync(t) {
  fx.replaceChildren(); msg.classList.remove('on'); clearBest();
  V.button = t.button; V.shown = [];
  V.pot = 0;
  t.seats.forEach((s, i) => {
    const q = seats[i];
    if (i && q.who !== s.who) { q.who = s.who; q.av.innerHTML = portrait(s.who); }
    q.el.hidden = i > 0 && s.out;
    V.stack[i] = s.stack; V.bet[i] = s.bet;
    V.pot += t.over ? 0 : s.total - s.bet;
    setChips(bets[i], s.bet);
    q.sk.textContent = s.stack > 0 ? fmt(s.stack) : t.over ? '0' : 'All in';
    tag(i, ''); mood(i, 0);
    const inHand = !t.over && !s.out && !s.folded;
    dim(i, !t.over && !s.out && s.folded);
    held[i].forEach((e, k) => { e.hidden = !(inHand || (i === 0 && !t.over && s.hole.length)); e.style.opacity = 1; e.classList.toggle('dead', i === 0 && s.folded); face(e, i ? -1 : s.hole[k] ?? -1); e.classList.toggle('up', i === 0); });
  });
  board.forEach((e, k) => { const c = t.over ? undefined : t.board[k]; e.hidden = c === undefined; if (c !== undefined) { face(e, c); e.classList.add('up'); } });
  disc.hidden = false;
  setPot(); rest(); turn(t.toAct);
}

const clearBest = () => st.querySelectorAll('.card.best,.card.not').forEach((e) => e.classList.remove('best', 'not'));

// ---------- playback ----------
const KIND = { fold: 'Fold', check: 'Check', call: 'Call', bet: 'Bet', raise: 'Raise' };
const PLAY = {
  async start(e, t) {
    clearBest(); msg.classList.remove('on'); V.shown = []; V.pot = 0; setPot();
    seats.forEach((s, i) => { tag(i, ''); mood(i, 0); dim(i, false); setChips(bets[i], 0); });
    const old = [...board, ...held.flat()].filter((x) => !x.hidden);
    if (old.length && !pace.skip) { old.forEach((x) => fade(x, 1, 0, 160)); await wait(170); }
    old.forEach((x) => { x.hidden = true; x.style.opacity = 1; });
    [...board, ...held.flat()].forEach((x) => x.classList.remove('up', 'dead'));
    V.button = e.button; disc.hidden = false;
    mv(disc, at.disc(e.button), 380);
    rest2();
    await wait(200);
  },
  async post(e) { sound('chips'); await bet(e.i, e.amt); tag(e.i, e.kind === 'sb' ? 'Small blind' : 'Big blind'); await wait(120); },
  async deal(e, t) {
    const from = { x: L.W / 2, y: L.by, r: -40, s: 0.7 };
    let n = 0;
    for (let k = 0; k < 2; k++) for (const i of e.order) {
      const c = held[i][k];
      c.hidden = false; face(c, i ? -1 : t.seats[0].hole[k]);
      mv(c, at.card(i, k), 300, { from: { ...from, s: i ? 0.5 : 0.4 }, delay: n * 62 });
      if (!pace.skip && n % 2 === 0) setTimeout(() => sound('card'), n * 62 * rate());
      n++;
    }
    await wait(n * 62 + 220);
    if (e.order.includes(0)) { sound('flip'); held[0].forEach((c, k) => flip(c, true, k * 70)); await wait(300); }
    for (const i of e.order) if (!V.bet[i]) tag(i, '');
  },
  async act(e) {
    const s = seats[e.i];
    if (e.kind === 'fold') {
      sound('fold'); tag(e.i, 'Fold', 'fold'); dim(e.i, true); mood(e.i, 2);
      if (e.i === 0) held[0].forEach((c) => c.classList.add('dead'));
      else held[e.i].forEach((c, k) => { mv(c, { x: L.W / 2 + k * 8, y: L.by, r: 60 + k * 30, s: 0.5 }, 260); fade(c, 1, 0, 260); setTimeout(() => { if (c.style.opacity === '0') { c.hidden = true; c.style.opacity = 1; } }, 270 * rate()); });
      return wait(280);
    }
    if (e.kind === 'check') { sound('check'); tag(e.i, 'Check', 'check'); return wait(320); }
    const to = V.bet[e.i] + e.amt;
    // Small screens have no room for the amount twice. It is already next to the chips.
    tag(e.i, e.allin ? 'All in' : L.av < 84 ? KIND[e.kind] : `${KIND[e.kind]} ${fmt(e.kind === 'call' ? e.amt : to)}`, e.allin ? 'hot' : e.kind === 'call' ? 'call' : 'up');
    sound(e.allin ? 'allin' : 'chips');
    if (e.allin && !low && !pace.skip) s.el.firstElementChild?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 380 });
    await bet(e.i, e.amt);
    await wait(e.allin ? 420 : 200);
  },
  async refund(e) {
    V.bet[e.i] -= e.amt; V.stack[e.i] += e.amt;
    setChips(bets[e.i], V.bet[e.i]); setStack(e.i);
    await flyChips(at.bet(e.i), at.seat(e.i), e.amt, 1);
  },
  async collect() {
    const on = bets.filter((b, i) => V.bet[i] > 0);
    seats.forEach((s, i) => { if (s.el.dataset.tag !== 'fold' && s.el.dataset.tag !== 'hot') tag(i, ''); });
    if (!on.length) return;
    sound('sweep');
    await Promise.all(on.map((b) => mv(b, { ...at.pot(), s: 0.8 }, 300, { ease: 'cubic-bezier(.5,0,.6,1)' })));
    V.pot += V.bet.reduce((a, b) => a + b, 0); V.bet.fill(0);
    bets.forEach((b, i) => { setChips(b, 0); put(b, at.bet(i)); });
    setPot();
    await wait(120);
  },
  async street(e, t) {
    const from = { x: L.W / 2, y: L.by - L.bc * 1.6, r: -20, s: 0.8 };
    const first = e.street === 1 ? 0 : e.street + 1;
    const all = seats.filter((s) => s.el.dataset.tag === 'hot').length > 0 && V.shown.some(Boolean);
    if (all) await wait(e.street === 3 ? 900 : 500);
    e.cards.forEach((c, k) => {
      const el = board[first + k];
      face(el, c); el.hidden = false; el.classList.remove('up');
      mv(el, at.board(first + k), 280, { from, delay: k * 90 });
      flip(el, true, k * 90 + 170);
    });
    sound('card'); setTimeout(() => sound('flip'), 200 * rate());
    await wait(560 + e.cards.length * 90);
  },
  async reveal(e, t) {
    for (const i of e.seats) {
      if (i) show(i, t.seats[i].hole);
      if (!e.early) await wait(i ? 380 : 0);
    }
    sound('flip');
    await wait(e.early ? 800 : 500);
  },
  async win(e) {
    // Pots with the same winners are told as one. Side pots are paid first, the main pot last.
    const groups = [];
    for (const p of e.pots) {
      const key = p.winners.map((w) => w.i).sort().join(), g = groups.find((x) => x.key === key);
      if (g) { g.amt += p.amt; p.winners.forEach((w) => { g.winners.find((x) => x.i === w.i).amt += w.amt; }); } else groups.push({ ...p, key, winners: p.winners.map((w) => ({ ...w })) });
    }
    for (let k = groups.length - 1; k >= 0; k--) {
      say(groups[k], k > 0 ? ' from the side pot' : '');
      mark(groups[k]);
      if (k === 0) V.pot = 0;
      await pay(groups[k], e.showdown);
      await wait(k ? 900 : e.showdown ? 1500 : 700);
    }
  },
};
function say(p, what) {
  const w = p.winners.map((x) => nameOf(seats[x.i].who)), you = p.winners.length === 1 && p.winners[0].i === 0;
  const line = p.winners.length > 1 ? `${w.slice(0, -1).join(', ')} and ${w.at(-1)} split ${fmt(p.amt)}` : `${w[0]} ${you ? 'win' : 'wins'} ${fmt(p.amt)}`;
  msg.innerHTML = '<div><b></b><span></span></div>';
  const box = msg.firstChild; box.firstChild.textContent = line + what; box.lastChild.textContent = p.name;
  msg.classList.toggle('you', p.winners.some((x) => x.i === 0));
  msg.classList.add('on'); potEl.classList.remove('on');
}
function mark(p) {
  clearBest();
  if (!p.five.length) return;
  const five = new Set(p.five), win = new Set(p.winners.map((w) => w.i));
  [...board.map((e) => [e, true]), ...held.flatMap((h, i) => h.map((e) => [e, win.has(i)]))].forEach(([e, may]) => {
    if (!e.hidden && !e.classList.contains('dead')) e.classList.add(may && five.has(e._c) ? 'best' : 'not');
  });
}
async function pay(p, showdown) {
  const you = p.winners.some((w) => w.i === 0);
  sound(you ? 'win' : 'sweep');
  seats.forEach((s, i) => { if (i && !p.winners.some((w) => w.i === i)) mood(i, 2); });
  await Promise.all(p.winners.map(async (w) => {
    mood(w.i, 1); seats[w.i].el.classList.add('won');
    await flyChips(at.pot(), at.seat(w.i), w.amt, showdown ? 6 : 4);
    V.stack[w.i] += w.amt; setStack(w.i);
  }));
  setTimeout(() => seats.forEach((s) => s.el.classList.remove('won')), 1200 * rate());
}
async function flyChips(a, b, amt, n) {
  if (pace.skip) return;
  const list = [];
  for (let k = 0; k < (low ? 1 : n); k++) {
    const c = document.createElement('div');
    c.className = 'bet'; c.innerHTML = chipSVG(amt, low || n === 1 ? 10 : 3); fx.append(c);
    const j = low ? 0 : 1;
    list.push(mv(c, { ...b, s: 0.7 }, 460, { from: { x: a.x + (Math.random() - 0.5) * 50 * j, y: a.y + (Math.random() - 0.5) * 16 * j }, delay: k * 45, arc: 40 * L.u, ease: 'cubic-bezier(.45,.05,.4,1)' }).then(() => c.remove()));
  }
  await Promise.all(list);
}
async function bet(i, amt) {
  const before = V.bet[i];
  V.bet[i] += amt; V.stack[i] -= amt;
  setStack(i); setChips(bets[i], V.bet[i]);
  await mv(bets[i], at.bet(i), 260, { from: before ? { ...at.bet(i), y: at.bet(i).y - 10 } : { ...at.seat(i), s: 0.6 } });
}
const rest2 = () => { bets.forEach((b, i) => put(b, at.bet(i))); held.forEach((h, i) => h.forEach((e, k) => put(e, at.card(i, k)))); board.forEach((e, k) => put(e, at.board(k))); };
export function show(i, hole) {
  V.shown[i] = true;
  held[i].forEach((e, k) => { e.hidden = false; e.style.opacity = 1; face(e, hole[k]); mv(e, at.card(i, k), 320); flip(e, true, k * 60); });
}
export async function playback(events, t) {
  const run = pace.run;
  for (const e of events) { await PLAY[e.t](e, t); alive(run); }
}

export async function tell(i, id) {
  const el = seats[i].av.firstElementChild;
  if (!el || pace.skip) return;
  el.classList.add('t-' + id);
  await wait(1150);
  el.classList.remove('t-' + id);
}
export function out(i) { const el = seats[i].el; fade(el, 1, 0, 420); setTimeout(() => { el.hidden = true; el.style.opacity = 1; }, 430 * rate()); }

export function confetti() {
  if (low) return;
  const cols = ['#ffc533', '#ff6f61', '#35b6a5', '#fff', '#7c6bff'];
  const box = document.createElement('div'); box.className = 'confetti'; document.body.append(box);
  for (let k = 0; k < 60; k++) {
    const c = document.createElement('i'); c.style.background = cols[k % 5]; c.style.left = Math.random() * 100 + '%'; box.append(c);
    c.animate([{ transform: `translate3d(0,-10vh,0) rotate(0deg)` }, { transform: `translate3d(${(Math.random() - 0.5) * 30}vw,110vh,0) rotate(${(Math.random() - 0.5) * 1400}deg)` }], { duration: 2200 + Math.random() * 2200, delay: Math.random() * 700, easing: 'cubic-bezier(.3,.1,.7,1)', fill: 'both' });
  }
  setTimeout(() => box.remove(), 5400);
}
