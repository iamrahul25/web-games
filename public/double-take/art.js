/* Double Take scenes. Built by design/double-take/build.mjs from kit.js and scenes/*.js: edit those, not this file. */
(() => {
'use strict';
/* Double Take drawing kit: colours, gradients, plants, shared props and the two regulars, the cat and the dog. */
const n = (v) => +v.toFixed(1);
const pts = (a) => 'M' + a.map((p) => n(p[0]) + ' ' + n(p[1])).join('L') + 'Z';
const rng = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, k) => { const p = hx(a), q = hx(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const li = (c, k = 0.3) => mix(c, '#fff2d0', k), dk = (c, k = 0.3) => mix(c, '#2a1840', k);

let defs, uid = 0;   // gradients used by the picture being drawn
function grad(stops, x2 = 0, y2 = 1, radial) {
  const key = JSON.stringify([stops, x2, y2, radial]);
  if (!defs.has(key)) {
    const id = `d${uid}_${defs.size}`, s = stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('');
    defs.set(key, [id, radial ? `<radialGradient id="${id}"${radial === true ? '' : ' ' + radial}>${s}</radialGradient>` : `<linearGradient id="${id}" x2="${x2}" y2="${y2}">${s}</linearGradient>`]);
  }
  return `url(#${defs.get(key)[0]})`;
}
const vol = (c, k = 0.25) => grad([[0, li(c, k)], [0.45, c], [1, dk(c, k)]], 0.5, 1);       // light from above left
const glow = (c, a = 1) => grad([[0, c, a], [0.35, c, a * 0.45], [1, c, 0]], 0, 0, true);
const el = (x, y, rx, ry, f, e = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${f}" ${e}/>`;
const ci = (x, y, r, f, e) => el(x, y, r, r, f, e);
const pa = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const ln = (d, c, w, e = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const re = (x, y, w, h, r, f, e = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${f}" ${e}/>`;
const tx = (x, y, s, f, t, e = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-weight="600" ${e}>${t}</text>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
let SHADE = '#4a2b55';   // the colour of shadows, set by each scene
const ground = (rx, ry, a = 0.42, dx = 8) => el(dx, 1, rx, ry, grad([[0, SHADE, a], [0.55, SHADE, a * 0.6], [1, SHADE, 0]], 0, 0, true));

const leaf = (x, y, r, a, c) => `<path transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})" d="M0 0C${n(r * 0.5)} ${n(-r * 0.55)} ${n(r * 1.3)} ${n(-r * 0.45)} ${n(r * 1.7)} 0C${n(r * 1.3)} ${n(r * 0.45)} ${n(r * 0.5)} ${n(r * 0.55)} 0 0Z" fill="${c}"/>`;
function foliage(seed, cnt, cx, cy, rx, ry, size, tones) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < cnt; i++) {
    const t = i / cnt, a = r() * 6.283, d = Math.sqrt(r()), x = cx + Math.cos(a) * d * rx, y = cy + Math.sin(a) * d * ry - t * ry * 0.18;
    s += leaf(x, y, size * (0.75 + r() * 0.5), a * 57.3 + (r() - 0.5) * 70, tones[Math.min(tones.length - 1, Math.floor(t * tones.length))]);
  }
  return s;
}
function bloom(x, y, r, c) {
  let s = '';
  for (let i = 0; i < 5; i++) { const a = i * 1.2566 + x; s += ci(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.56, i < 2 ? li(c, 0.28) : c); }
  return s + ci(x, y, r * 0.36, '#ffe08a');
}
function blooms(seed, cnt, cx, cy, rx, ry, size, c) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < cnt; i++) { const a = (i + r() * 0.6) / cnt * 6.283, d = 0.35 + 0.6 * (i % 2 ? 1 : 0.45); s += bloom(cx + Math.cos(a) * d * rx, cy + Math.sin(a) * d * ry, size * (0.85 + r() * 0.35), c); }
  return s;
}
const GREEN = ['#23594b', '#2f7355', '#4a9160', '#7db566', '#b4d273'];

/* ---------- small helpers shared by the scenes ---------- */
const soft = (x, y, rx, ry, a = 0.45) => el(x, y, rx, ry, grad([[0, SHADE, a], [0.55, SHADE, a * 0.6], [1, SHADE, 0]], 0, 0, true));
const shine = (d, w = 3, a = 0.55) => ln(d, '#fff', w, `opacity="${a}"`);
const many = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join('');
const clip = (d, s) => { const id = `d${uid}_${defs.size}`; defs.set(id, [id, `<clipPath id="${id}"><path d="${d}"/></clipPath>`]); return `<g clip-path="url(#${id})">${s}</g>`; };
const starPath = (R, r = R * 0.46, k = 5) => { let d = ''; for (let i = 0; i < k * 2; i++) { const a = i * Math.PI / k - 1.571, q = i % 2 ? r : R; d += (i ? 'L' : 'M') + n(Math.cos(a) * q) + ' ' + n(Math.sin(a) * q); } return d + 'Z'; };
const star = (x, y, R, c) => g(`translate(${n(x)} ${n(y)})`, pa(starPath(R), c, `stroke="${c}" stroke-width="${n(R * 0.25)}" stroke-linejoin="round"`));
const heart = (x, y, k, c) => g(`translate(${n(x)} ${n(y)}) scale(${k})`, pa('M0 9C-12 1-11-9-5-9-2-9 0-7 0-5 0-7 2-9 5-9 11-9 12 1 0 9Z', c));
function cloud(x, y, k, seed, base = ['#ffffff', '#f6fdff', '#c6e6f4'], under = '#b9dff0') {
  const r = rng(seed), b = []; for (let i = 0; i < 9; i++) { const t = (i / 8) * 2 - 1; b.push([t * 62, -14 * (1 - t * t) - r() * 14, 13 + (1 - t * t) * 15 + r() * 5]); }
  const f = grad([[0, base[0]], [0.6, base[1]], [1, base[2]]]);
  return g(`translate(${x} ${y}) scale(${k})`, b.map((c) => ci(...c, under)).join('') + re(-72, -13, 144, 20, 10, under) + b.map((c) => ci(c[0] - 2, c[1] - 4, c[2] * 0.9, f)).join(''));
}
// a round leafy crown: dark puffs behind, light ones on top
function crown(seed, cx, cy, rx, ry, size, tones, cnt = 46) {
  const r = rng(seed); let s = el(cx, cy, rx * 0.86, ry * 0.86, tones[0]);
  for (let i = 0; i < cnt; i++) { const t = i / cnt, a = r() * 6.283, d = Math.sqrt(r()) * (1 - t * 0.28); s += ci(cx + Math.cos(a) * d * rx - t * rx * 0.16, cy + Math.sin(a) * d * ry - t * ry * 0.22, size * (0.75 + r() * 0.5) * (1 - t * 0.35), tones[Math.min(tones.length - 1, Math.floor(t * tones.length))]); }
  return s + foliage(seed + 1, Math.round(cnt * 0.8), cx - rx * 0.1, cy - ry * 0.12, rx * 0.85, ry * 0.8, size * 0.28, tones.slice(1));
}
const tulip = (x, y, h, c) => ln(`M${x} ${y}Q${x + 3} ${y - h / 2} ${x} ${y - h}`, '#3c8a55', 3.4) + leaf(x, y, h * 0.36, -66, '#4a9a5c') + leaf(x, y, h * 0.32, -118, '#3c8a55') + g(`translate(${n(x)} ${n(y - h)}) scale(${n(h / 42 * 10) / 10})`, pa('M-9-14C-12 0-7 5 0 5S12 0 9-14L4-7 0-16-4-7Z', vol(c, 0.25)));
const daisy = (x, y, r, c = '#ffffff', m = '#ffc440') => many(8, (i) => `<ellipse transform="translate(${n(x)} ${n(y)}) rotate(${i * 45})" cx="${n(r * 0.66)}" cy="0" rx="${n(r * 0.4)}" ry="${n(r * 0.2)}" fill="${c}"/>`) + ci(x, y, r * 0.32, m);
const butterfly = (c) => pa('M-1 0C-8-20-30-22-28-8-27 2-12 4-1 2-12 4-20 12-14 18-7 22-1 10 0 4 1 10 7 22 14 18 20 12 12 4 1 2 12 4 27 2 28-8 30-22 8-20 1 0Z', vol(c, 0.3)) + ci(-19, -9, 4, '#fff', 'opacity=".75"') + ci(19, -9, 4, '#fff', 'opacity=".75"') + ln('M0-5V12', '#3a2c45', 3.6) + ln('M0-6Q-3-15-8-17M0-6Q3-15 8-17', '#3a2c45', 1.4);
const bee = () => el(-3, -11, 8, 10, '#fff', 'opacity=".75" transform="rotate(-20 -3 -11)"') + el(8, -11, 7, 9, '#fff', 'opacity=".75" transform="rotate(20 8 -11)"') + el(0, 0, 15, 10.5, vol('#ffc83d', 0.25)) + ln('M-5-9V9M3-9.500V9.500', '#3a2c45', 4) + ci(11, -2, 2, '#3a2c45') + ln('M13-8q4-6 8-5', '#3a2c45', 1.4);
// spine-out books in a row: [width, height, colour] each
function books(x, y, list) { let s = ''; for (const [w, h, c] of list) { s += re(x, y - h, w, h, 2, grad([[0, li(c, 0.25)], [0.3, c], [1, dk(c, 0.28)]], 1, 0)) + re(x, y - h * 0.86, w, 3, 0, '#ffe9b8', 'opacity=".75"') + re(x, y - h * 0.2, w, 3, 0, '#ffe9b8', 'opacity=".75"'); x += w + 1.5; } return s; }
function clockFace(R, rim, [h, m], face = '#fffdf4') {
  return ci(2, 4, R + 1, SHADE, 'opacity=".25"') + ci(0, 0, R, vol(rim, 0.3)) + ci(0, 0, R * 0.82, dk(rim, 0.35)) + ci(0, 0, R * 0.79, grad([[0, '#ffffff'], [1, face]])) + many(12, (i) => `<path transform="rotate(${i * 30})" d="M0 ${n(-R * 0.7)}v${n(R * (i % 3 ? 0.08 : 0.16))}" stroke="#2b3440" stroke-width="${n(R * (i % 3 ? 0.05 : 0.085))}" stroke-linecap="round"/>`)
    + `<path transform="rotate(${(h + m / 60) * 30})" d="M0 0V${n(-R * 0.38)}" stroke="#2b3440" stroke-width="${n(R * 0.11)}" stroke-linecap="round"/><path transform="rotate(${m * 6})" d="M0 0V${n(-R * 0.56)}" stroke="#2b3440" stroke-width="${n(R * 0.08)}" stroke-linecap="round"/>` + ci(0, 0, R * 0.09, '#d33f3f');
}
const mug = (c, mark = '') => soft(6, 1, 34, 5) + ln('M22-36C42-38 42-10 20-12', dk(c, 0.15), 7) + pa('M-24-46H24L21-4Q20 0 15 0H-15Q-20 0-21-4Z', vol(c, 0.24)) + el(0, -46, 24, 5.5, li(c, 0.4)) + el(0, -46, 20.5, 4, '#6b3f2e') + shine('M-16-36V-12', 4, 0.4) + mark;
const steam = (x, y, k = 1) => g(`translate(${x} ${y}) scale(${k})`, ln('M-8 0C-18-12 2-20-8-34M8-4C-2-16 18-24 8-40', '#ffffff', 5, 'opacity=".5"'));
const pot = (w, h, c) => soft(5, 1, w * 0.72, w * 0.12) + pa(`M${-w * 0.44} ${-h * 0.78}H${w * 0.44}L${n(w * 0.33)} -3Q${n(w * 0.32)} 0 ${n(w * 0.26)} 0H${n(-w * 0.26)}Q${n(-w * 0.32)} 0 ${n(-w * 0.33)} -3Z`, vol(c, 0.25)) + re(-w / 2, -h, w, h * 0.26, 3, vol(c, 0.2)) + re(-w * 0.43, -h * 0.74, w * 0.86, 3, 0, dk(c, 0.4), 'opacity=".4"');
// last pass over a finished picture: a tint from the light and a soft dark edge
const finish = (edge = '#14406b', a = 0.2, warm = '#fff1c0', b = 0.14, at = 'cx=".2" cy=".12" r=".9"') => `<g pointer-events="none">${re(0, 0, 800, 600, 0, grad([[0, warm, b], [1, warm, 0]], 0, 0, at))}${re(0, 0, 800, 600, 0, grad([[0.62, edge, 0], [1, edge, a]], 0, 0, 'cx=".5" cy=".46" r=".8"'))}</g>`;

/* ---------- the cat and the dog (sitting, feet at 0,0, about 90 tall) ---------- */
const INK = '#2b2438';
const EYES = { open: (x, y, r) => ci(-x, y, r, INK) + ci(x, y, r, INK) + ci(-x + r * 0.3, y - r * 0.36, r * 0.37, '#fff') + ci(x + r * 0.3, y - r * 0.36, r * 0.37, '#fff'), shut: (x, y, r) => ln(`M${-x - r} ${y}Q${-x} ${y + r} ${-x + r} ${y}M${x - r} ${y}Q${x} ${y + r} ${x + r} ${y}`, INK, 2) };
// heads are drawn round 0,0
function catHead({ c = '#f09a45', shades, sleep, hat = '' } = {}) {
  const d = dk(c, 0.32), w = '#fff5e2';
  return g('translate(0 62)', pa('M-21-62-19-86-5-76ZM21-62 19-86 5-76Z', c, `stroke="${c}" stroke-width="3" stroke-linejoin="round"`) + pa('M-17-70-16-80-9-75ZM17-70 16-80 9-75Z', '#f7a597')
    + pa('M0-80C15-80 23-71 23-61S13-44 0-44-23-51-23-61-15-80 0-80Z', vol(c, 0.25)) + pa('M0-62C-7-62-13-57-13-51S-6-44 0-44 13-45 13-51 7-62 0-62Z', w) + ln('M0-79v7M-6-78l1 5M6-78l-1 5', d, 2.6)
    + EYES[sleep ? 'shut' : 'open'](9.5, -62, 4.4) + pa('M-2.8-56.5H2.8L0-53.5Z', '#e8776f') + ln('M0-53.5C0-50-5-50-5-52M0-53.5C0-50 5-50 5-52', '#8a4a3c', 1.5) + ln('M-15-54l-13-2M-15-51l-12 2M15-54l13-2M15-51l12 2', '#fff', 1, 'opacity=".9"')
    + (shades ? ln('M-23-66H23', INK, 3) + pa('M-20-68H-2Q-1-55-11-55T-20-68ZM20-68H2Q1-55 11-55T20-68Z', grad([[0, INK], [1, '#5a4f8a']]), `stroke="${INK}" stroke-width="2" stroke-linejoin="round"`) + ln('M-16-65l5 6M6-65l5 6', '#fff', 2, 'opacity=".7"') : '')) + hat;
}
const bowTie = (y, c) => pa(`M-14 ${y - 6}Q0 ${y + 1} 14 ${y - 6}L13 ${y - 1}Q0 ${y + 6}-13 ${y - 1}Z`, c) + pa(`M0 ${y}-13 ${y - 6}V${y + 8}ZM0 ${y} 13 ${y - 6}V${y + 8}Z`, vol(c, 0.3), `stroke="${c}" stroke-width="2" stroke-linejoin="round"`) + ci(0, y + 0.5, 3.6, dk(c, 0.2));
function cat(o = {}) {
  const c = o.c || '#f09a45', d = dk(c, 0.32), w = '#fff5e2';
  return ground(30, 5, 0.45, 5) + `<g class="tail">${ln('M14-6C36-2 46-16 38-30', d, 9)}${ln('M14-7C35-3 44-16 38-28', c, 6.5)}${ln('M40-24C41-27 40-29 38-31', w, 7)}</g>`
    + pa('M-19 0C-28-26-15-50 0-50S28-26 19 0Z', vol(c, 0.25)) + pa('M-17-20q6 2 8 7M17-20q-6 2-8 7M-19-11q5 1 7 5M19-11q-5 1-7 5', 'none', `stroke="${d}" stroke-width="2.6" stroke-linecap="round"`) + pa('M0-46C-11-44-10-20-6-10H6C10-20 11-44 0-46Z', w) + (o.body || '')
    + re(-10, -20, 9, 20, 4.5, li(c, 0.12)) + re(1, -20, 9, 20, 4.5, li(c, 0.12)) + el(-6, -2.5, 6.5, 3.6, w) + el(6, -2.5, 6.5, 3.6, w) + g('translate(0 -62)', catHead(o)) + (o.bow ? bowTie(-37, o.bow) : '');
}
// curled up asleep, about 110 wide
function napCat(c = '#f09a45') {
  const d = dk(c, 0.32), w = '#fff5e2';
  return soft(6, 0, 66, 8) + pa('M-52-4C-64-40-20-58 14-50 50-44 62-18 50-4 44 2-46 3-52-4Z', vol(c, 0.25)) + ln('M4-47q6 8 4 16M18-45q7 8 5 17M32-39q7 8 4 16', d, 4) + ln('M48-8C58 4 10 4-6-4', d, 14) + ln('M48-9C56 1 10 2-6-5', c, 11) + ln('M4-2Q-2-2-6-5', w, 11) + g('translate(-30 -22) rotate(-8) scale(1.05)', catHead({ c, sleep: 1 }));
}
function dogHead({ hat = '', sleep } = {}) {
  const c = '#c98a55', d = '#7d4a36', w = '#fff3df';
  return g('translate(0 68)', pa('M0-90C16-90 22-78 22-66S14-46 0-46-22-54-22-66-16-90 0-90Z', vol(c, 0.25)) + pa('M0-90C-4-80-5-72-11-62-15-52-6-46 0-46S15-52 11-62C5-72 4-80 0-90Z', w) + ci(10.5, -70, 8, d, 'opacity=".75"')
    + pa('M-17-84C-30-88-36-70-31-54-29-49-22-52-20-60-18-70-12-78-17-84ZM17-84C30-88 36-70 31-54 29-49 22-52 20-60 18-70 12-78 17-84Z', vol(d, 0.2)) + EYES[sleep ? 'shut' : 'open'](9.8, -70, 3.9)
    + el(0, -61, 5, 3.8, INK) + el(-1.2, -62.3, 1.6, 0.9, '#fff', 'opacity=".7"') + pa('M-5-54Q0-51 5-54C5-46 3-43 0-43S-5-46-5-54Z', '#ef7d7d') + ln('M0-57v3M-8-56C-6-52-2-52 0-54 2-52 6-52 8-56', '#4f2f2f', 1.8)) + hat;
}
function dog(o = {}) {
  const c = '#c98a55', d = '#7d4a36', w = '#fff3df', k = o.collar || '#d8433f';
  return ground(38, 6, 0.5, 8) + ln('M22-8C40-10 46-24 42-36', d, 8) + ln('M22-9C39-11 45-24 42-35', c, 5.5) + pa('M-20 0C-28-30-16-54 0-54S30-30 24 0Z', vol(c, 0.25)) + pa('M10-48C24-44 28-22 24-8 14-14 6-32 10-48Z', d, 'opacity=".75"') + pa('M0-50C-12-48-11-20-7-8H7C11-20 12-48 0-50Z', w) + (o.body || '')
    + re(-13, -24, 11, 24, 5, li(c, 0.15)) + re(2, -24, 11, 24, 5, li(c, 0.15)) + el(-8, -3, 8, 4, w) + el(8, -3, 8, 4, w) + g('translate(0 -68)', dogHead(o)) + (o.body ? '' : pa('M-17-47Q0-36 17-47L17-41Q0-30-17-41Z', k) + ci(0, -33.5, 5, vol('#f2b544', 0.4)));
}
// asleep on the floor, about 120 wide
function napDog() {
  const c = '#c98a55', d = '#7d4a36';
  return soft(6, 0, 72, 8) + ln('M52-12C70-14 70-30 60-34', c, 7) + pa('M-40-2C-44-36 0-44 26-40 56-36 64-12 54-2Z', vol(c, 0.25)) + pa('M8-41C30-44 44-30 40-16 22-14 6-26 8-41Z', d, 'opacity=".75"') + re(24, -10, 30, 10, 5, '#fff3df') + re(-48, -9, 34, 9, 4.5, '#fff3df') + g('translate(-38 -24) rotate(-10) scale(1.02)', dogHead({ sleep: 1 }));
}
const hats = {
  chef: g('translate(0 -17)', pa('M-15 2V-12C-28-14-26-32-13-30-10-42 10-42 13-30 26-32 28-14 15-12V2Z', '#ffffff') + pa('M4-38C14-38 13-30 13-30 26-32 28-14 15-12V2H6C10-10 12-26 4-38Z', '#cfdcE8'.toLowerCase(), 'opacity=".6"') + re(-16, -5, 32, 8, 2, '#eef4f8')),
  party: (c) => g('translate(0 -16)', pa('M-12 2 1-30 13 2Q0 6-12 2Z', c) + ln('M-8-7Q1-3 9-8M-4-17Q1-14 5-18', '#fff', 3) + ci(1, -31, 5, '#fff3b0')),
  straw: (band) => g('translate(0 -15)', el(0, 0, 30, 6.5, '#b98a4f') + el(0, -2, 30, 6, '#f3d08a') + pa('M-15-2C-16-19-9-22 0-21S16-19 15-2Q0 3-15-2Z', '#eec77c') + pa('M-15.500-8Q0-3 15.500-8V-2Q0 3-15.500-2Z', band)),
  cap: (c) => g('translate(0 -15)', pa('M-18 3C-20-14-10-19 0-19S20-14 18 3Q0-2-18 3Z', c) + pa('M-20 4Q0-6 24 4 12 8-2 5-14 4-20 4Z', dk(c, 0.3)) + ci(0, -19, 2.6, li(c, 0.3))),
};
// clear round helmet for the space scene
const helmet = (c) => ci(0, 0, 36, '#bfeaff', 'opacity=".26"') + ci(0, 0, 36, 'none', `stroke="#eaf8ff" stroke-width="3.500" opacity=".9"`) + shine('M-25-14C-20-25-10-30-2-31', 5, 0.85) + pa('M-25 25Q0 40 25 25L23 34Q0 46-23 34Z', vol(c, 0.25));

/* ---------- the scene list ---------- */
const SCENES = {}, ZONES = {};
const scene = (id, def) => { SCENES[id] = { id, first: [], ...def }; };
function paint(sc, o) {
  uid++; defs = new Map(); SHADE = sc.shade;
  const s = sc.draw({ ...sc.defaults, ...o });
  return `<defs>${[...defs.values()].map((d) => d[1]).join('')}</defs>${s}`;
}

/* Spring Park: a swing under the big tree, a duck pond and an ice-cream cart */
(() => {
const sky = (o) => re(0, 0, 800, 330, 0, grad([[0, '#58b7ec'], [0.6, '#a9e0f5'], [1, '#effbe6']])) + ci(700, 40, 230, glow('#fff6c2', 0.8)) + (o.cloud ? cloud(540, 86, 1, 8) : '') + cloud(720, 130, 0.6, 23) + cloud(340, 172, 0.42, 5);

function land(o) {
  let s = pa('M250 262C340 206 430 214 520 236S700 200 800 214V420H250Z', grad([[0, '#a6dcae'], [1, '#7fc98c']]));
  const r = rng(4); for (let i = 0; i < 30; i++) { const x = 262 + i * 19, y = 246 - 14 * Math.sin(i / 4) + r() * 8, z = 12 + r() * 12; s += ci(x, y, z, '#62b083') + ci(x - 3, y - 4, z * 0.8, ['#7cc48a', '#93cf86', '#6fbb88'][i % 3]); }
  // gazebo
  s += g('translate(706 254)', soft(6, 2, 70, 7, 0.3) + re(-50, -8, 100, 10, 2, '#f4ead8') + [-42, -15, 12, 37].map((x) => re(x, -62, 6, 56, 1, grad([[0, '#fff'], [1, '#d5d9e2']], 1, 0))).join('') + re(-44, -26, 88, 4, 1, '#fff') + many(11, (i) => re(-42 + i * 8.2, -24, 2.6, 18, 1, '#fff'))
    + pa('M-60-60Q-30-70 0-112 30-70 60-60Z', vol(o.gazebo, 0.25)) + pa('M-20-63Q-8-84 0-112 8-84 20-63Z', li(o.gazebo, 0.3), 'opacity=".6"') + re(-61, -62, 122, 6, 3, '#fff') + ci(0, -115, 5, '#ffc440'));
  // lawn and path
  s += pa('M0 330C130 280 260 300 400 286S660 262 800 276V600H0Z', grad([[0, '#a8dd79'], [0.45, '#86cb68'], [1, '#58a957']]));
  s += pa('M690 272C660 290 600 290 606 304 620 336 560 400 470 440 380 480 330 540 330 600H560C560 530 640 470 670 410 690 360 660 318 700 296 730 284 716 276 712 272Z', grad([[0, '#fbeac0'], [1, '#eccf97']])) + ln('M606 304C620 336 560 400 470 440 380 480 330 540 330 600', '#cdb277', 4, 'opacity=".6"');
  for (let i = 0; i < 44; i++) { const y = 450 + r() * 145; s += el(345 + r() * 190, y, 2 + r() * 3, 1.5, '#d8b77c', 'opacity=".7"'); }
  for (let i = 0; i < 90; i++) { const x = r() * 800, y = 330 + r() * 265; if (x > 320 && x < 680) continue; s += ln(`M${n(x)} ${n(y)}q-2-8-5-10M${n(x)} ${n(y)}q1-9 1-13M${n(x)} ${n(y)}q3-7 6-9`, i % 2 ? '#4c9c50' : '#b6e484', 2, 'opacity=".7"'); }
  for (let i = 0; i < 18; i++) s += daisy(700 + r() * 95, 330 + r() * 60, 7);
  return s;
}

function pond(o) {
  let s = pa('M300 344C290 312 380 296 480 298S668 306 664 340 590 396 480 396 312 384 300 344Z', '#5d9c55') + pa('M306 346C300 318 384 304 480 306S656 314 654 342 586 390 480 390 314 380 306 346Z', grad([[0, '#8adcee'], [0.6, '#4fb9dd'], [1, '#2f95c4']]));
  for (const [x, y, w] of [[350, 340, 40], [410, 376, 50], [520, 336, 36], [560, 368, 46], [450, 320, 30], [610, 350, 26]]) s += ln(`M${x} ${y}q${w / 4}-4 ${w / 2} 0t${w / 2} 0`, '#fff', 2.4, 'opacity=".6"');
  for (const [x, y, k] of [[340, 362, 1], [372, 376, 0.8], [596, 372, 0.9]]) s += g(`translate(${x} ${y}) scale(${k})`, pa('M0 0 20-5A22 9 0 1 1 19 5Z', vol('#57ab5a', 0.2)));
  if (o.lily) s += g('translate(338 358) scale(1.2)', [-60, -30, 0, 30, 60].map((a) => `<path transform="rotate(${a})" d="M0 0C-8-10-5-20 0-24 5-20 8-10 0 0Z" fill="${vol('#ff9ac0', 0.25)}"/>`).join('') + ci(0, -5, 4, '#ffd84f'));
  // bridge
  const c = o.bridge;
  s += pa('M500 330Q598 262 700 326L700 342Q598 284 500 346Z', dk(c, 0.35)) + pa('M500 326Q598 258 700 322L700 332Q598 270 500 336Z', vol(c, 0.2));
  for (let i = 0; i <= 8; i++) { const t = i / 8, x = 506 + t * 188, y = 326 - Math.sin(t * Math.PI) * 33; s += re(x - 3, y - 34, 6, 36, 2, vol(c, 0.25)); }
  s += ln('M500 296Q598 226 700 292', dk(c, 0.2), 7) + ln('M500 294Q598 224 700 290', li(c, 0.12), 4.5) + ln('M500 312Q598 243 700 308', c, 3);
  const duck = (x, y, k, body) => g(`translate(${x} ${y}) scale(${k})`, el(0, 4, 34, 5, '#2478a5', 'opacity=".4"') + pa('M-34-16C-28-12-20-18-6-18 8-18 8-26 8-32 8-46 32-46 32-30 32-22 26-18 26-12 24 4 12 5-6 5-24 5-34-4-34-16Z', vol(body, 0.2)) + pa('M-22-10C-12-18 2-14 10-10 4 0-14 2-22-10Z', dk(body, 0.13)) + pa('M30-32 44-29Q44-24 30-25Z', '#ff9f3c') + ci(23, -33, 2.8, INK) + ci(24, -34, 1, '#fff'));
  s += duck(466, 350, 1.15, '#ffffff');
  if (o.ducklings) s += duck(416, 356, 0.6, '#ffd84f') + duck(384, 350, 0.55, '#ffd84f');
  return s;
}

function tree(o) {
  let s = soft(150, 440, 170, 22, 0.4) + pa('M82 440C100 420 100 340 92 250L70 170H96L116 226 150 160H172L146 250C142 330 150 420 176 440 150 446 110 446 82 440Z', grad([[0, '#b87f55'], [0.5, '#94603f'], [1, '#5f3a38']], 1, 0)) + pa('M140 250C180 224 240 214 306 208V218C250 226 190 240 146 276Z', grad([[0, '#a87250'], [1, '#6f4539']]));
  s += ln('M108 420C114 360 112 310 108 270M128 424C130 370 130 330 130 290', '#5f3a38', 3, 'opacity=".5"');
  s += crown(21, 140, 106, 178, 104, 34, ['#2f8757', '#3f9c5b', '#5bb261', '#83cb68', '#aee07c'], 70);
  if (o.apples) for (const [x, y] of [[60, 120], [118, 62], [190, 96], [236, 138], [150, 158], [84, 180]]) s += ci(x + 2, y + 3, 13, '#2f8757', 'opacity=".5"') + ci(x, y, 13, vol('#ef4b4b', 0.32)) + ci(x - 4, y - 4, 3, '#fff', 'opacity=".7"') + ln(`M${x} ${y - 10}q1-6 4-8`, '#6b4330', 2.4);
  // birdhouse and bird
  s += g('translate(116 330)', re(-22, -30, 44, 48, 4, vol(o.house, 0.22)) + pa('M-30-28 0-56 30-28Z', vol('#7a5640', 0.25)) + ci(0, -12, 8.5, '#4b2f36') + ln('M0 4V10', '#7a5640', 4) + re(-22, 14, 44, 5, 2, '#7a5640'));
  if (o.bird) s += g('translate(196 224) scale(1.1)', pa('M-30 2C-20-2-18-16-4-18 8-20 18-12 18-4 18 4 8 8-4 8-14 8-20 4-30 2Z', vol('#4d9be0', 0.25)) + pa('M-4-2C4-4 14 0 12 5 4 8-6 8-10 4Z', '#ffd9a8') + pa('M-18 2C-12-8-2-8 4-4-2 4-12 6-18 2Z', '#2f74b8') + pa('M17-7 27-4 17-1Z', '#ffab3d') + ci(10, -8, 2.4, INK) + ln('M-2 8v6M4 8v6', '#c9812a', 2));
  // the swing
  return s + ln('M240 216V392M290 212V392', '#c99d63', 3.6) + soft(268, 438, 46, 7, 0.4) + re(228, 390, 74, 9, 3, vol('#b5713f', 0.25)) + g('translate(264 392) scale(1.22)', cat({ c: o.cat, bow: '#3d7fc4' }));
}

const kite = (o) => g('translate(400 96)', ln('M4 44C20 80-30 100-10 140S-60 190-36 232', '#fff', 2, 'opacity=".9"') + g('rotate(14)', pa('M0-52 36-8 0 50-36-8Z', vol(o.kite, 0.2)) + pa('M0-52 36-8H0ZM-36-8H0V50Z', '#fff', 'opacity=".32"') + ln('M0-52V50M-36-8H36', '#7a4b36', 2)) + [[14, 72, 20], [-10, 100, -20], [-16, 134, 30]].map(([x, y, a], i) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0-11-6V6ZM0 0 11-6V6Z" fill="${['#ffc440', '#58b7ec', '#ff8fb0'][i]}"/>`).join(''));

function cart(o) {
  const c = o.cart;
  let s = soft(10, 0, 118, 13, 0.45) + re(-4, -196, 7, 110, 2, grad([[0, '#fff'], [1, '#b9b6c6']], 1, 0));
  for (let i = 0; i < 6; i++) { const a = -96 + i * 32; s += pa(`M${a * 0.5}-222L${(a + 32) * 0.5}-222 ${a + 32}-176Q${a + 32}-162 ${a + 16}-162T${a}-176Z`, vol(i % 2 ? '#fff8ea' : o.awning, 0.16)); }
  s += re(-50, -227, 100, 8, 4, vol(o.awning, 0.3));
  for (const [x, f] of [[-64, '#ff9ac0'], [-30, '#fff3c9'], [40, '#9ce0c4'], [72, '#b78ae0']]) s += ci(x, -116, 13, vol(f, 0.2)) + pa(`M${x - 15}-116H${x + 15}L${x + 11}-98H${x - 11}Z`, vol('#dfe8f2', 0.2));
  s += re(-86, -92, 172, 72, 10, vol(c, 0.2)) + re(-92, -100, 184, 14, 6, vol('#fff8ea', 0.15)) + re(-74, -78, 148, 3, 1, '#fff', 'opacity=".5"') + shine('M-76-70V-34', 5, 0.35);
  if (o.cone) s += g('translate(0 -32)', pa('M-13-20H13L0 12Z', vol('#e8a95c', 0.2)) + ln('M-8-20 5 0M8-20-5 0', '#b9763a', 1.6) + ci(0, -24, 14, vol('#fff3c9', 0.2)) + ci(-4, -29, 4, '#fff', 'opacity=".8"'));
  for (const x of [-48, 50]) s += ci(x, -22, 25, '#5b4a66') + ci(x, -22, 20, '#fff8ea') + many(8, (i) => ln(`M${x}-22l${n(Math.cos(i * 0.785) * 20)} ${n(Math.sin(i * 0.785) * 20)}`, '#c9a15c', 2.6)) + ci(x, -22, 5, '#ffc440');
  return s;
}

const squirrel = () => soft(0, 0, 28, 4) + pa('M12-4C44-8 48-60 22-62 8-62 8-48 18-44 26-38 20-22 8-16Z', vol('#c9703c', 0.28)) + pa('M-14 0C-18-20-8-34 4-32S18-12 14 0Z', vol('#d98248', 0.2)) + el(-4, -11, 7, 10, '#ffe9cf') + ci(-6, -38, 13, vol('#d98248', 0.22)) + pa('M-12-48-12-60-4-50ZM0-49 4-60 6-46Z', '#b9602f') + ci(-11, -39, 2.6, INK) + ci(-17, -35, 2, INK) + el(-15, -18, 6, 7, vol('#8a5a3c', 0.3)) + pa('M-22-22Q-15-29-8-22Z', '#5f3a38');
const toadstool = (c) => soft(4, 0, 26, 4) + pa('M-9 0C-7-12-8-20-7-26H7C8-20 7-12 9 0Z', vol('#fff3df', 0.2)) + pa('M-28-22C-28-48 28-48 28-22 14-16-14-16-28-22Z', vol(c, 0.3)) + ci(-11, -32, 4.5, '#fff') + ci(6, -37, 4, '#fff') + ci(16, -27, 3.4, '#fff');

function draw(o) {
  let s = sky(o) + (o.kiteUp ? kite(o) : '') + land(o) + pond(o) + tree(o);
  s += g('translate(682 566) scale(.98)', cart(o)) + (o.butterfly ? g('translate(536 428) rotate(-14) scale(1.05)', butterfly(o.wings)) : '') + (o.squirrel ? g('translate(54 480) scale(1.15)', squirrel()) : '');
  s += g('translate(420 552) scale(1.5)', dog({ collar: '#3d7fc4' })) + g('translate(330 556)', soft(6, 20, 30, 6) + ci(0, 0, 25, vol(o.ball, 0.32)) + pa('M-24-6Q0-16 24-6L25 2Q0-8-25 2Z', '#fff', 'opacity=".9"') + ci(-8, -12, 5, '#fff', 'opacity=".7"'));
  if (o.shroom) s += g('translate(528 586) scale(1.1)', toadstool('#ef4b4b'));
  // flower bed
  s += foliage(31, 120, 130, 596, 150, 26, 14, ['#2f8757', '#3f9c5b', '#5bb261', '#83cb68']);
  for (const [x, y, h, i] of [[22, 590, 54, 0], [58, 598, 62, 1], [92, 588, 56, 2], [128, 600, 66, 0], [164, 590, 56, 1], [200, 598, 60, 2], [236, 592, 50, 0]]) s += tulip(x, y, h, [o.tulip, '#ffd04f', '#ff8fb0'][i]);
  return s + finish('#1c5a3c', 0.22, '#fff6c8', 0.24, 'cx=".88" cy=".05" r=".9"');
}

scene('park', {
  title: 'Spring Park', level: 'Easy', count: 3, win: 'Sharp eyes!', shade: '#2d4a4a', page: ['#5bb58c', '#338a72', '#1e6459', '#164c47'],
  defaults: { cloud: true, kiteUp: true, kite: '#ef5d5a', gazebo: '#5b8fd6', bridge: '#e2504a', lily: true, ducklings: true, apples: true, house: '#ffc440', bird: true, cat: '#f09a45', cart: '#ff8fb0', awning: '#e2504a', cone: true, squirrel: true, butterfly: true, wings: '#8a63c9', ball: '#e2504a', shroom: true, tulip: '#e2504a' },
  draw,
  first: ['kite', 'cat', 'awning'],
  changes: [['cloud', { cloud: false }], ['no kite', { kiteUp: false }], ['kite', { kite: '#4fae62' }], ['gazebo', { gazebo: '#e8628a' }], ['bridge', { bridge: '#3d7fc4' }], ['lily', { lily: false }], ['ducklings', { ducklings: false }], ['apples', { apples: false }], ['birdhouse', { house: '#4a9fe0' }], ['bird', { bird: false }], ['cat', { cat: '#8e93a8' }], ['cart', { cart: '#5cc4b0' }], ['awning', { awning: '#3d7fc4' }], ['cone', { cone: false }], ['squirrel', { squirrel: false }], ['no butterfly', { butterfly: false }], ['butterfly', { wings: '#ffb02e' }], ['ball', { ball: '#3d7fc4' }], ['toadstool', { shroom: false }], ['tulips', { tulip: '#8a63c9' }]],
});
})();

/* Cosy Kitchen: the cat is cooking and the dog is hoping */
(() => {
const WOOD = '#c98a55';
function room() {
  let s = re(0, 0, 800, 600, 0, grad([[0, '#ffe9c2'], [1, '#ffd9a0']]));
  for (let x = 0; x < 800; x += 40) s += re(x, 0, 20, 260, 0, '#ffffff', 'opacity=".22"');
  // tiled splashback
  s += re(0, 248, 800, 130, 0, '#bfe3dc'); const r = rng(6);
  for (let y = 0; y < 4; y++) for (let x = -1; x < 21; x++) { const c = ['#f4fffb', '#e3f6f1', '#d3efe8', '#fbfffd'][Math.floor(r() * 4)]; s += re(x * 40 + (y % 2) * 20 + 1.5, 250 + y * 32, 37, 29, 4, c); }
  // chequered floor
  s += re(0, 530, 800, 70, 0, '#f7e6cf');
  const k = (y) => 60 + (y - 530) * 0.62;
  for (let j = 0; j < 3; j++) for (let i = -9; i < 10; i++) { const y0 = [530, 546, 568][j], y1 = [546, 568, 600][j]; if ((i + j) % 2) s += pa(`M${n(400 + i * k(y0))} ${y0}H${n(400 + (i + 1) * k(y0))}L${n(400 + (i + 1) * k(y1))} ${y1}H${n(400 + i * k(y1))}Z`, '#e08a6c', 'opacity=".8"'); }
  return s;
}
function windowView(o) {
  let s = re(272, 36, 246, 206, 8, '#a8693f') + re(268, 32, 246, 206, 8, vol('#fffaf0', 0.1)) + re(282, 46, 218, 178, 3, grad([[0, '#6cc3ee'], [1, '#dff6ea']]));
  s += clip('M282 46H500V224H282Z', ci(456, 78, 90, glow('#fff3b0', 0.9)) + ci(456, 78, 18, '#fff3b0') + (o.cloud ? cloud(350, 100, 0.52, 8) : '') + pa('M282 186C330 150 380 170 420 178S480 160 500 166V224H282Z', '#8fd08a') + pa('M282 206C340 186 420 200 500 190V224H282Z', '#5fb36a') + ci(330, 176, 17, '#4a9a5c') + ci(344, 182, 13, '#62b46a') + ci(318, 184, 12, '#62b46a'));
  s += re(387, 46, 8, 178, 0, '#fffaf0') + re(282, 134, 218, 7, 0, '#fffaf0') + re(254, 228, 274, 14, 4, vol('#fffaf0', 0.14));
  for (const m of [0, 1]) s += g(m ? 'translate(786 0) scale(-1 1)' : '', pa('M262 34H350C346 80 322 120 286 150 288 180 292 210 290 232H262Z', vol(o.curtain, 0.2)) + ln('M282 40C282 90 276 120 272 146M306 40C302 80 292 110 282 132M328 40C322 70 308 96 294 116', dk(o.curtain, 0.3), 2.4, 'opacity=".5"') + re(262, 146, 30, 8, 4, '#ffc440'));
  return s + ln('M246 32H536', '#8a5a3c', 7) + ci(246, 32, 7, '#ffc440') + ci(536, 32, 7, '#ffc440');
}
function shelves(o) {
  const plank = (y) => re(26, y + 6, 208, 7, 2, SHADE, 'opacity=".18"') + re(22, y, 212, 11, 3, vol(WOOD, 0.22)) + pa(`M44 ${y + 11}h10l-10 16zM202 ${y + 11}h10v16z`, dk(WOOD, 0.25));
  const jar = (x, y, w, h, c) => re(x, y - h, w, h, 6, '#eafaff', 'opacity=".75"') + re(x + 2.5, y - h * 0.72, w - 5, h * 0.72 - 2, 4, vol(c, 0.2)) + re(x + 1, y - h - 7, w - 2, 10, 3, vol(WOOD, 0.25)) + shine(`M${x + 6} ${y - h + 8}V${y - 10}`, 3, 0.8);
  let s = plank(104) + plank(190) + jar(34, 104, 34, 46, '#e8b04a') + jar(74, 104, 32, 42, o.jar) + jar(112, 104, 34, 50, '#8a5a3c');
  if (o.teapot) s += g('translate(192 104)', ln('M24-30C44-36 44-8 22-10', dk(o.pot, 0.15), 6) + pa('M-24-26C-36-28-40-38-46-40L-40-44C-34-42-28-36-20-34Z', o.pot) + pa('M-26-22C-26-44 26-44 26-22 26-6 16 0 0 0S-26-6-26-22Z', vol(o.pot, 0.28)) + pa('M-12-38Q0-46 12-38Z', li(o.pot, 0.2)) + ci(0, -45, 4.5, '#ffc440') + daisy(0, -19, 10) + shine('M-18-26C-17-31-13-34-9-35', 3.4));
  for (const [x, c] of [[46, '#fffaf0'], [80, o.plate], [114, '#fffaf0']]) s += ci(x + 2, 170, 20, SHADE, 'opacity=".18"') + ci(x, 168, 21, vol(c, 0.16)) + ci(x, 168, 13, 'none', 'stroke="#fff" stroke-width="2.5" opacity=".8"');
  s += g('translate(160 190) scale(.72)', mug('#ffc440')) + g('translate(204 190) scale(.72)', mug('#5cc4b0'));
  // hanging tools
  s += ln('M28 236H228', '#7b6a78', 5) + ci(28, 236, 5, '#5b4a5e') + ci(228, 236, 5, '#5b4a5e') + ln('M52 236V290', '#8a5a3c', 5) + ci(52, 300, 13, vol('#b9c3d3', 0.3)) + el(50, 297, 8, 6, '#8d97aa');
  if (o.whisk) s += ln('M92 236V272', '#e2504a', 8) + many(4, (i) => el(92, 294, 4 + i * 4.4, 23, 'none', 'stroke="#76829a" stroke-width="2.6"'));
  return s + ln('M230 236V270', '#4b4260', 7) + ci(230, 290, 23, vol('#4b4260', 0.3)) + ci(230, 290, 17, '#39304c');
}
function fridge(o) {
  const c = o.fridge; let s = soft(712, 540, 110, 12, 0.5) + re(632, 528, 18, 12, 2, '#4b4260') + re(766, 528, 18, 12, 2, '#4b4260') + re(620, 92, 180, 440, 22, vol(c, 0.16)) + re(620, 246, 180, 5, 0, dk(c, 0.35)) + re(626, 98, 168, 8, 4, '#fff', 'opacity=".45"') + shine('M636 124V180M636 350V500', 7, 0.28);
  s += re(636, 182, 10, 50, 5, vol('#f2f5fa', 0.3)) + re(636, 266, 10, 70, 5, vol('#f2f5fa', 0.3));
  if (o.drawing) s += g('translate(720 174) rotate(4)', re(-36, -42, 76, 84, 2, SHADE, 'opacity=".2"') + re(-38, -44, 76, 84, 2, '#fffdf4') + ci(18, -24, 9, '#ffc440') + pa('M-30 34C-10 18 10 30 32 22V34Z', '#7cc48a') + re(-20, 2, 24, 24, 1, '#ef7d6a') + pa('M-25 3-8-14 9 3Z', '#8a5a3c') + ln('M22 26V10', '#4a9a5c', 3) + ci(22, 6, 6, '#ff8fb0') + ci(0, -43, 6, vol('#e2504a', 0.3)));
  s += star(684, 296, 10, '#ffc440') + heart(766, 300, 1.3, '#e8628a') + re(690, 330, 60, 50, 2, '#fff3a6') + ln('M700 344h40M700 356h40M700 368h24', '#b9a45c', 3) + ci(720, 331, 5, vol('#3d8fd6', 0.3));
  if (o.basket) s += g('translate(690 92)', foliage(3, 30, 0, -34, 34, 14, 12, GREEN) + [[-18, -34, '#ef4b4b'], [2, -38, '#ffb02e'], [22, -33, '#ef4b4b']].map(([x, y, f]) => ci(x, y, 13, vol(f, 0.3))).join('') + pa('M-42-30H42L34 0H-34Z', vol('#d9a05c', 0.22)) + ln('M-39-20H39M-37-10H37', '#a8693f', 2.4));
  return s + (o.cereal ? re(744, 24, 44, 68, 3, vol('#5b8fd6', 0.22)) + ci(766, 56, 14, '#fffaf0') + star(766, 56, 7, '#ffc440') : '');
}
function counter(o) {
  let s = re(0, 386, 620, 146, 0, vol('#5aa9a0', 0.1)) + re(0, 520, 620, 14, 0, '#2c5b62') + re(0, 384, 620, 12, 0, SHADE, 'opacity=".25"');
  for (const [x, w] of [[10, 116], [134, 100], [416, 94], [518, 94]]) s += re(x, 398, w, 30, 5, vol('#7cc4b8', 0.16)) + re(x, 434, w, 82, 5, vol('#7cc4b8', 0.16)) + re(x + 10, 444, w - 20, 62, 4, 'none', 'stroke="#4d9c94" stroke-width="2.5"') + ci(x + w / 2, 413, 5, vol('#ffc440', 0.3)) + ci(x + w - 14, 474, 5, vol('#ffc440', 0.3));
  // oven
  s += re(244, 386, 164, 146, 6, vol('#eef1f6', 0.18)) + re(258, 434, 136, 80, 10, '#39304c') + re(264, 440, 124, 68, 8, o.ovenOn ? grad([[0, '#ff9a3c'], [1, '#ffd36a']]) : '#5a5270');
  s += clip('M264 440H388V508H264Z', ln('M264 490H388', '#39304c', 3) + g('translate(326 488)', pa('M-34 0C-40-22-24-34 0-34S40-22 34 0Z', vol(o.ovenOn ? '#d9853f' : '#7d6a70', 0.3)) + ln('M-16-28l6 10M0-31l4 11M16-28l3 10', '#8a4a2c', 3))) + shine('M274 498 300 446M288 500 310 448', 5, 0.25) + re(262, 424, 128, 7, 3.5, vol('#b9c3d3', 0.3));
  for (let i = 0; i < 4; i++) s += ci(270 + i * 24, 406, 7.5, vol(i === 1 ? '#e2504a' : '#4b4260', 0.3)) + ln(`M${270 + i * 24} 406v-5`, '#fff', 2);
  s += re(362, 398, 34, 15, 3, '#2b3a44') + tx(379, 410, 11, '#8ff0c0', '12:30');
  return s + re(0, 368, 622, 18, 3, vol('#e0a468', 0.22)) + re(0, 369, 620, 4, 2, '#ffe0ae', 'opacity=".8"');
}
function onTop(o) {
  let s = re(254, 362, 144, 8, 3, '#39304c');
  s += steam(318, 278, 1) + steam(344, 284, 0.8) + g('translate(326 362)', soft(6, 1, 60, 5) + re(-66, -42, 132, 9, 4.5, dk(o.pan, 0.35)) + re(-48, -56, 96, 56, 9, vol(o.pan, 0.26)) + re(-52, -62, 104, 11, 5, vol(li(o.pan, 0.12), 0.2)) + re(-9, -73, 18, 9, 4, '#39304c') + shine('M-36-42V-14', 6, 0.4));
  s += g('translate(78 368)', soft(6, 1, 62, 6) + (o.banana ? pa('M-34-44C-20-78 18-90 44-70 22-66-4-52-18-36Z', vol('#ffd84f', 0.25)) + ci(44, -70, 3.5, '#6b4330') : '') + ci(-28, -40, 17, vol('#ef4b4b', 0.3)) + ci(4, -44, 17, vol('#ff9a3c', 0.3)) + ci(32, -39, 16, vol('#7cc44f', 0.3)) + ci(-33, -46, 4, '#fff', 'opacity=".7"') + ci(27, -45, 4, '#fff', 'opacity=".6"') + pa('M-56-36H56C54-10 36 0 0 0S-54-10-56-36Z', vol(o.bowlC, 0.25)) + re(-58, -39, 116, 7, 3.5, li(o.bowlC, 0.3)) + ln('M-40-20q10 8 20 0t20 0 20 0 20 0', '#fff', 3, 'opacity=".7"'));
  // cake
  s += g('translate(540 368)', soft(6, 1, 56, 6) + re(-7, -24, 14, 22, 2, '#d5e4ea') + el(0, -2, 30, 5, vol('#eaf5f8', 0.2)) + el(0, -26, 62, 8, vol('#eaf5f8', 0.2)) + re(-46, -78, 92, 50, 8, vol('#f6d3a0', 0.2)) + re(-46, -56, 92, 7, 0, '#fffaf0') + pa('M-48-72C-48-92 48-92 48-72V-62C44-50 36-54 34-64 30-46 20-46 16-62 12-52 2-52-2-64-8-46-20-48-22-64-28-52-44-50-48-62Z', vol(o.icing, 0.22)) + (o.cherry ? ci(0, -96, 13, vol('#e2304a', 0.35)) + ci(-4, -101, 3.5, '#fff', 'opacity=".8"') + ln('M1-108Q4-120 12-122', '#4a9a5c', 3) : '') + [-30, 28].map((x) => ci(x, -86, 6, '#fffaf0')).join(''));
  return s + g('translate(440 368) scale(1.02)', mug('#e8628a', heart(0, -24, 1, '#fff'))) + steam(440, 316, 0.7);
}
function draw(o) {
  let s = room() + windowView(o) + shelves(o) + g('translate(576 166)', clockFace(36, o.clock, o.time));
  if (o.herb) s += g('translate(344 229)', pot(40, 28, '#e08a5c') + foliage(41, 34, 0, -44, 24, 20, 13, GREEN));
  s += g('translate(436 229)', pot(34, 26, '#5b8fd6') + tulip(-7, -24, 34, '#ff8fb0') + tulip(8, -24, 28, '#ffd04f'));
  // the cook stands behind the worktop
  s += g('translate(186 402) scale(1.42)', cat({ c: o.cat, hat: o.hat ? hats.chef : '', body: pa('M-13-44H13L20 0H-20Z', vol('#ffffff', 0.12)) + heart(0, -27, 0.9, '#e2504a') }));
  s += fridge(o) + counter(o) + onTop(o);
  // the dog on the mat
  s += el(470, 572, 120, 22, dk(o.mat, 0.25)) + el(470, 569, 120, 21, vol(o.mat, 0.15)) + el(470, 569, 100, 15.5, 'none', 'stroke="#fff" stroke-width="3" stroke-dasharray="10 7" opacity=".8"');
  s += g('translate(462 580) scale(1.5)', dog({ collar: '#3d7fc4' }));
  if (o.bowl) s += g('translate(640 590)', soft(4, 1, 44, 5) + el(0, -22, 30, 8, '#8a5a3c') + [[-10, -25, 6], [4, -27, 6], [14, -23, 5]].map((b) => ci(...b, '#a8693f')).join('') + pa('M-32-22C-20-14 20-14 32-22L40 0H-40Z', vol('#ffc440', 0.25)) + g('translate(0 -8) rotate(-8)', re(-9, -2.5, 18, 5, 2, '#fff') + [-9, 9].map((x) => ci(x, -3, 3.6, '#fff') + ci(x, 3, 3.6, '#fff')).join('')));
  return s + pa('M282 46H500L330 600H20Z', grad([[0, '#fff6c8', 0.2], [1, '#fff6c8', 0]]), 'pointer-events="none"') + finish('#6b3048', 0.2, '#fff1c0', 0.22, 'cx=".48" cy=".2" r=".8"');
}
scene('kitchen', {
  title: 'Cosy Kitchen', level: 'Easy', count: 3, win: 'Sharp eyes!', shade: '#5a3348', page: ['#e0946a', '#b9604f', '#85404a', '#632f3f'],
  defaults: { cloud: true, curtain: '#ef6a5b', jar: '#e2504a', teapot: true, pot: '#5b8fd6', plate: '#ffb0a0', whisk: true, fridge: '#8fd0c4', drawing: true, basket: true, cereal: true, ovenOn: true, pan: '#e2504a', banana: true, bowlC: '#5b8fd6', icing: '#ff9ac0', cherry: true, clock: '#ffb02e', time: [10, 9], herb: true, hat: true, cat: '#f09a45', mat: '#5b8fd6', bowl: true },
  draw,
  first: ['curtains', 'chef hat', 'icing'],
  changes: [['curtains', { curtain: '#5b8fd6' }], ['cloud', { cloud: false }], ['jar', { jar: '#7cc44f' }], ['no teapot', { teapot: false }], ['teapot', { pot: '#e8628a' }], ['plate', { plate: '#7fa8e6' }], ['whisk', { whisk: false }], ['fridge', { fridge: '#ffd07a' }], ['drawing', { drawing: false }], ['fruit basket', { basket: false }], ['cereal', { cereal: false }], ['oven', { ovenOn: false }], ['pan', { pan: '#3d8fd6' }], ['bananas', { banana: false }], ['fruit bowl', { bowlC: '#e8628a' }], ['icing', { icing: '#8a5a3c' }], ['cherry', { cherry: false }], ['clock', { clock: '#e2504a' }], ['clock time', { time: [4, 40] }], ['herbs', { herb: false }], ['chef hat', { hat: false }], ['cat', { cat: '#8e93a8' }], ['mat', { mat: '#e2504a' }], ['dog bowl', { bowl: false }]],
});
})();

/* Candy Land: a chocolate river, a gingerbread house and a wafer boat */
(() => {
const CREAM = '#fff6e6', CHOC = '#7a4534', BISC = '#d9954f';
const swirl = (R, c) => ci(0, 0, R, CREAM) + many(6, (i) => `<path transform="rotate(${i * 60})" d="M0 0C${n(R * 0.5)} ${n(-R * 0.1)} ${n(R * 0.75)} ${n(R * 0.3)} ${n(R * 0.5)} ${n(R * 0.866)}A${R} ${R} 0 0 0 ${R} 0C${n(R * 0.7)} ${n(-R * 0.35)} ${n(R * 0.35)} ${n(-R * 0.3)} 0 0Z" fill="${c}"/>`) + ci(0, 0, R, grad([[0, '#ffffff', 0.5], [0.4, '#ffffff', 0.05], [1, '#5a1f52', 0.3]], 0, 0, 'cx=".34" cy=".3" r=".75"')) + shine(`M${n(-R * 0.66)} ${n(-R * 0.36)}C${n(-R * 0.54)} ${n(-R * 0.6)} ${n(-R * 0.34)} ${n(-R * 0.72)} ${n(-R * 0.16)} ${n(-R * 0.76)}`, R * 0.12, 0.85);
const pop = (x, y, h, R, c, bow) => g(`translate(${x} ${y})`, soft(6, 2, R * 0.8, 6) + re(-4, -h, 8, h, 4, grad([[0, '#fff'], [1, '#d9cfe0']], 1, 0)) + g(`translate(0 ${-h})`, swirl(R, c)) + (bow ? g(`translate(0 ${-h + R + 8}) scale(1.2)`, bowTie(0, bow)) : ''));
function cane(x, y, h, k, c) {
  const d = `M0 0V${-h + 26}C0 ${-h - 6} 44 ${-h - 6} 44 ${-h + 26}V${-h + 36}`;
  return g(`translate(${x} ${y}) scale(${k} 1)`, soft(8, 1, 26, 5) + ln(d, '#c9a5b8', 19) + ln(d, CREAM, 16) + `<path d="${d}" fill="none" stroke="${c}" stroke-width="16" stroke-dasharray="13 15"/>` + shine(`M-4 -4V${-h + 28}`, 3.5, 0.6));
}
const gumdrop = (x, y, k, c) => g(`translate(${x} ${y}) scale(${k})`, soft(4, 0, 34, 5) + pa('M-28 0C-28-34-14-48 0-48S28-34 28 0Q0 6-28 0Z', vol(c, 0.3)) + many(12, (i) => ci(-18 + (i * 17) % 38, -6 - (i * 11) % 34, 1.5, '#fff', 'opacity=".8"')) + shine('M-16-20C-14-32-8-38-2-40', 4.5, 0.6));

function back(o) {
  let s = re(0, 0, 800, 400, 0, grad([[0, '#8fd0f5'], [0.45, '#ffd3ea'], [0.9, '#fff0d8']]));
  ['#ff7d9c', '#ffb46a', '#ffe27a', '#9ce6b4', '#8fc8f7', '#c8a5f0'].forEach((c, i) => { s += `<circle cx="330" cy="330" r="${252 - i * 15}" fill="none" stroke="${c}" stroke-width="15.5" opacity=".85"/>`; });
  const pink = ['#ffffff', '#ffe3f1', '#f7a8cf'];
  s += cloud(112, 92, 1, 8, pink, '#f29cc6') + (o.cloud ? cloud(540, 78, 0.95, 11, ['#ffffff', '#e6f6ff', '#a9d8f5'], '#97cbed') : '') + cloud(734, 60, 0.6, 23, pink, '#f29cc6');
  // ice-cream mountains
  const peak = (x, y, w, h, c, sauce, cherry) => { const q = (a, b) => `${n(x + w * a)} ${n(y - h * b)}`; return pa(`M${q(-1, 0)}C${q(-0.7, 0.5)} ${q(-0.4, 1)} ${q(0, 1)}S${q(0.7, 0.5)} ${q(1, 0)}Z`, vol(c, 0.16)) + pa(`M${q(-0.47, 0.72)}C${q(-0.3, 0.96)} ${q(-0.16, 1.02)} ${q(0, 1.02)}S${q(0.32, 0.96)} ${q(0.5, 0.7)}C${q(0.46, 0.5)} ${q(0.34, 0.52)} ${q(0.3, 0.68)} ${q(0.22, 0.36)} ${q(0.06, 0.38)} ${q(0.04, 0.64)} ${q(-0.06, 0.46)} ${q(-0.22, 0.5)} ${q(-0.24, 0.7)} ${q(-0.34, 0.54)} ${q(-0.5, 0.6)} ${q(-0.47, 0.72)}Z`, vol(sauce, 0.28)) + (cherry ? ci(x, y - h - 13, 14, vol('#e2304a', 0.35)) + ci(x - 4, y - h - 18, 3.5, '#fff', 'opacity=".8"') + ln(`M${x + 2} ${y - h - 24}q3-14 12-16`, '#4a9a5c', 3) : ''); };
  return s + peak(300, 334, 130, 150, '#fff3d6', o.sauce, o.topCherry) + peak(166, 336, 110, 96, '#ffd0e4', '#ff7da8') + peak(440, 334, 110, 100, '#cdf3e4', CHOC);
}
function land() {
  let s = pa('M0 330C120 296 260 318 400 312S680 296 800 318V600H0Z', grad([[0, '#c9f5df'], [0.4, '#a6ecd2'], [1, '#7fd6bd']]));
  const r = rng(15), C = ['#ff7da8', '#ffd04f', '#8fc8f7', '#ffffff', '#c8a5f0'];
  for (let i = 0; i < 120; i++) { const x = r() * 800, y = 345 + r() * 250; s += `<rect transform="translate(${n(x)} ${n(y)}) rotate(${n(r() * 180)})" x="-4.5" y="-1.5" width="9" height="3" rx="1.5" fill="${C[i % 5]}"/>`; }
  // chocolate river
  s += pa('M250 318C330 352 110 372 120 420S420 470 400 520 250 580 230 606H520C540 560 590 530 560 490S300 420 320 396 420 350 330 316Z', '#f9e3c6') + pa('M262 318C340 354 126 376 136 418S434 468 414 518 270 578 252 606H502C524 560 574 528 546 492S284 424 306 394 404 350 320 316Z', grad([[0, '#a9694a'], [0.5, '#8a5240'], [1, '#6a3b32']]));
  return s + ln('M180 416C240 452 400 452 470 510M300 590C330 560 440 556 480 520M200 392C230 372 300 372 316 350', '#c98d68', 5, 'opacity=".75"') + ln('M230 410C290 440 380 440 440 474M360 590C380 572 440 566 470 548', '#fff', 3, 'opacity=".35"');
}
function house(o) {
  let s = soft(16, 4, 168, 18, 0.45) + pa('M-118 0V-128L0-232 118-128V0Z', vol(BISC, 0.2)) + pa('M60 0V-180L118-128V0Z', SHADE, 'opacity=".12"');
  if (o.chimney) s += re(52, -250, 36, 76, 3, vol('#c9803f', 0.2)) + many(4, (i) => re(52 + (i % 2) * 18, -232 + i * 14, 18, 7, 0, '#ff7da8')) + pa('M46-252C46-266 94-266 94-252 94-238 84-240 82-248 78-234 68-234 66-246 60-236 46-238 46-252Z', CREAM);
  s += pa('M0-262-152-124-132-104 0-222 132-104 152-124Z', vol('#ff8fb5', 0.2));
  s += pa('M-154-126C-162-112-146-100-136-108-130-92-114-96-114-112-104-100-88-106-92-128-78-118-64-128-68-146-54-138-42-148-46-166-30-158-20-170-22-186-10-178 10-178 22-186 20-170 30-158 46-166 42-148 54-138 68-146 64-128 78-118 92-128 88-106 104-100 114-112 114-96 130-92 136-108 146-100 162-112 154-126L0-266Z', vol(CREAM, 0.12));
  [['#e2504a', -104, -146], ['#ffc440', -70, -178], ['#4fae62', -36, -210], ['#8a63c9', 36, -210], ['#3d8fd6', 70, -178], ['#ff7da8', 104, -146]].forEach(([c, x, y]) => { s += ci(x, y, 12, vol(c, 0.32)) + ci(x - 3, y - 4, 3, '#fff', 'opacity=".7"'); });
  if (o.heart) s += heart(0, -134, 2.6, '#e2504a') + heart(-3, -138, 0.9, '#ff9aa6');
  s += pa('M-34 0V-62C-34-92 34-92 34-62V0Z', CREAM) + pa('M-27 0V-60C-27-82 27-82 27-60V0Z', vol(o.door, 0.2)) + ln('M-9 0V-74M9 0V-74', dk(o.door, 0.3), 2.5) + ci(17, -34, 4.5, '#ffc440');
  // round windows, the cat in one
  for (const x of [-76, 76]) s += ci(x, -66, 31, CREAM) + ci(x, -66, 25, grad([[0, '#fff2b8'], [1, '#ffc964']])) + (x < 0 && o.catIn ? clip('M-101-66A25 25 0 0 0-51-66V-112H-101Z', g('translate(-76 -63) scale(.98)', catHead({ c: o.cat }))) : ln(`M${x - 25}-66h50M${x}-91v50`, CREAM, 4));
  s += many(6, (i) => ci(-102 + i * 12, -14, 4.5, ['#ff7da8', '#8fc8f7'][i % 2])) + many(6, (i) => ci(42 + i * 12, -14, 4.5, ['#8fc8f7', '#ff7da8'][i % 2]));
  return s + pa('M-122-2C-122-14-104-14-100-4-92-14-76-12-74-2-66-12-46-12-40 0H-34L-122 6ZM122-2C122-14 104-14 100-4 92-14 76-12 74-2 66-12 46-12 40 0H34L122 6Z', CREAM);
}
function bear(x, y, k, c) {
  const f = grad([[0, li(c, 0.5)], [0.5, c], [1, dk(c, 0.22)]], 0.5, 1);
  return g(`translate(${x} ${y}) scale(${k})`, soft(8, 0, 40, 6) + ci(-16, -82, 10, f) + ci(16, -82, 10, f) + el(-16, -7, 13, 9, f) + el(16, -7, 13, 9, f) + el(0, -30, 26, 28, f) + el(-26, -38, 8, 14, f, 'transform="rotate(28 -26 -38)"') + el(26, -38, 8, 14, f, 'transform="rotate(-28 26 -38)"') + ci(0, -68, 22, f) + el(0, -28, 15, 17, li(c, 0.55), 'opacity=".55"') + ci(-8, -70, 2.8, INK) + ci(8, -70, 2.8, INK) + el(0, -62, 9, 6.5, li(c, 0.6)) + el(0, -64, 3.4, 2.4, INK) + ln('M-4-60Q0-56 4-60', INK, 1.8) + shine('M-13-80C-8-87 0-88 6-87M-17-44C-15-50-11-54-8-55', 4, 0.7));
}
const cupcake = (x, y, k, c) => g(`translate(${x} ${y}) scale(${k})`, soft(6, 0, 44, 6) + pa('M-36-44H36L26 0H-26Z', vol('#8fc8f7', 0.2)) + ln('M-24-42-18-2M-8-42-6-2M8-42 6-2M24-42 18-2', '#5f9fd6', 3) + pa('M-42-42C-50-58-34-68-28-66-30-82-12-88-8-86-6-102 14-106 14-92 12-88 30-84 26-68 40-70 50-54 42-42 20-34-20-34-42-42Z', vol(c, 0.22)) + ln('M-28-64C-8-56 16-58 26-68M-8-84C2-80 10-84 14-92', dk(c, 0.22), 3, 'opacity=".6"') + many(9, (i) => `<rect transform="translate(${-30 + (i * 23) % 62} ${-48 - (i * 13) % 34}) rotate(${i * 47})" x="-4" y="-1.5" width="8" height="3" rx="1.5" fill="${['#e2504a', '#ffc440', '#4fae62', '#3d8fd6'][i % 4]}"/>`) + ci(4, -104, 9, vol('#e2304a', 0.35)));
const donut = (x, y, k, c) => g(`translate(${x} ${y}) scale(${k})`, soft(8, 38, 48, 7) + pa('M-46 0A46 42 0 1 0 46 0 46 42 0 1 0-46 0ZM-15 0A15 13 0 1 1 15 0 15 13 0 1 1-15 0Z', vol(BISC, 0.28), 'fill-rule="evenodd"') + pa('M-41-2C-42-28-22-38 0-38S42-28 41-2C42 10 34 14 30 22 22 18 20 30 8 28-2 24-8 34-18 26-26 16-34 20-38 10-40 6-41 2-41-2ZM-16 0A16 13.5 0 1 1 16 0 16 13.5 0 1 1-16 0Z', vol(c, 0.22), 'fill-rule="evenodd"')
  + many(14, (i) => { const a = i * 0.449 + 0.2, R = 22 + (i % 3) * 5; return `<rect transform="translate(${n(Math.cos(a) * R * 1.1)} ${n(Math.sin(a) * R * 0.9 - 3)}) rotate(${i * 53})" x="-4.5" y="-1.6" width="9" height="3.2" rx="1.6" fill="${['#ffffff', '#ffc440', '#8fc8f7', '#a6ecd2'][i % 4]}"/>`; }) + shine('M-31-12C-27-24-16-30-6-32', 4, 0.6));
const sweet = (x, y, a, c) => g(`translate(${x} ${y}) rotate(${a})`, el(4, 16, 34, 6, SHADE, 'opacity=".22"') + pa('M-16 0-42-15-37 0-42 15ZM16 0 42-15 37 0 42 15Z', vol(li(c, 0.2), 0.2)) + ci(0, 0, 19, vol(c, 0.3)) + ln('M-11-13Q-2 0-11 13M3-18Q12 0 3 18', '#fff', 4.5, 'opacity=".85"') + shine('M-12-7C-9-12-5-14-2-15', 3, 0.8));
// a wafer boat with the dog on board
const boat = (o) => g('translate(262 430) scale(1.06)', el(4, 8, 66, 8, '#4f2a28', 'opacity=".45"') + ln('M30-22V-118', CREAM, 6) + pa('M34-116C62-104 72-70 70-42L34-36Z', vol(o.sail, 0.2)) + star(50, -70, 9, '#fff') + g('translate(-10 4)', dog({ collar: '#3d7fc4' })) + pa('M-62-24H66C62 0 50 10 34 10H-32C-48 10-58 0-62-24Z', vol(BISC, 0.22)) + ln('M-56-10H62M-40-22-30 8M-14-22-10 10M12-22V10M38-22 34 10', '#a8662f', 2.4, 'opacity=".7"') + re(-66, -29, 136, 8, 4, vol('#efb878', 0.2)) + ln('M-74 12q12-6 24 0t24 0M20 14q12-6 24 0t24 0', '#e0b090', 3, 'opacity=".8"'));
const bean = (x, y, a, c) => g(`translate(${x} ${y}) rotate(${a})`, el(3, 9, 15, 4, SHADE, 'opacity=".22"') + pa('M-15 0C-15-12 0-9 6-9S17-5 15 4 4 10 0 6-15 10-15 0Z', vol(c, 0.32)) + shine('M-9-3Q-6-6-1-5', 2.6, 0.8));

function draw(o) {
  let s = back(o) + land();
  s += pop(62, 402, 150, 46, o.popA, '#3d8fd6') + pop(500, 372, 96, 30, '#4fb9a0') + gumdrop(148, 366, 0.8, '#c8a5f0') + gumdrop(452, 366, 0.72, '#ffc440');
  s += g('translate(650 476) scale(.98)', house(o)) + boat(o) + (o.caneUp ? cane(512, 480, 112, -1, o.cane) : '');
  s += gumdrop(32, 468, 1.05, o.gum) + (o.bearA ? bear(124, 540, 1.12, o.bear) : '') + bear(206, 566, 0.82, '#ffb02e') + (o.cake ? cupcake(50, 590, 0.98, '#ff9ac0') : '');
  s += donut(612, 542, 1.04, o.donut) + (o.sweet ? sweet(352, 560, -16, '#8a63c9') : '') + cane(784, 586, 130, -1, '#4fae62') + (o.beans ? bean(694, 554, 20, '#e2504a') + bean(724, 566, -30, '#3d8fd6') + bean(704, 584, 8, '#ffc440') : '');
  if (o.butter) s += g('translate(626 168) rotate(12) scale(.95)', butterfly('#8a63c9'));
  return s + finish('#8a2f6b', 0.2, '#fffbe0', 0.2);
}
scene('candy', {
  title: 'Candy Land', level: 'Easy', count: 3, win: 'Sweet success!', shade: '#6b2f5c', page: ['#f58fb8', '#d15f9c', '#96407f', '#6f2f68'],
  defaults: { cloud: true, sauce: '#7a4534', topCherry: true, chimney: true, heart: true, door: '#7a4534', catIn: true, cat: '#f09a45', sail: '#e2504a', popA: '#ff5f8f', cane: '#e2504a', caneUp: true, gum: '#4fb9a0', bearA: true, bear: '#e2404a', cake: true, donut: '#ff8fb5', sweet: true, beans: true, butter: true },
  draw,
  first: ['sail', 'gummy bear', 'lollipop'],
  changes: [['cloud', { cloud: false }], ['sauce', { sauce: '#e2504a' }], ['cherry', { topCherry: false }], ['chimney', { chimney: false }], ['roof heart', { heart: false }], ['door', { door: '#3d8fd6' }], ['cat in the window', { catIn: false }], ['cat', { cat: '#8e93a8' }], ['sail', { sail: '#3d8fd6' }], ['lollipop', { popA: '#3d8fd6' }], ['cane', { cane: '#3d8fd6' }], ['no cane', { caneUp: false }], ['gumdrop', { gum: '#ff7da8' }], ['no gummy bear', { bearA: false }], ['gummy bear', { bear: '#4fae62' }], ['cupcake', { cake: false }], ['doughnut', { donut: '#7a4534' }], ['sweet', { sweet: false }], ['jelly beans', { beans: false }], ['butterfly', { butter: false }]],
});
})();

/* Sunny Beach */
(() => {
const DEFAULTS = {
  cloud: true, gull: true, sail: '#f2644f', tower: '#e2504a', coconuts: true, dog: true, ring: '#ff8fb0',
  parasol: '#f2644f', cat: '#f09a45', shades: true, towel: '#3fa9c4', board: '#ffc440', boardUp: true,
  flag: '#e2504a', turret: true, ball: '#e2504a', ballUp: true, crab: true, bucket: '#3d8fd6', spade: true, star: '#ff9a52', shell: true,
};

const shoreY = (x) => 415 - 0.16 * x + 14 * Math.sin(x / 70);
function shore(off, amp, wave, phase, fill, e) {
  let d = `M-5 605V${n(shoreY(0) + off)}`;
  for (let x = 0; x <= 805; x += 5) d += `L${x} ${n(shoreY(x) + off - amp * Math.abs(Math.sin(x / wave + phase)))}`;
  return pa(d + 'V605Z', fill, e);
}

function skyAndSea(o) {
  let s = re(0, 0, 800, 222, 0, grad([[0, '#37a5e0'], [0.55, '#86d3ef'], [1, '#dcf6ee']]));
  s += ci(112, 84, 210, glow('#fff6c2', 0.95)) + ci(112, 84, 41, '#fffbe0') + ci(112, 84, 34, grad([[0, '#fff3a6'], [1, '#ffd651']], 0.4, 1));
  const cloud = (x, y, k, seed) => {
    const r = rng(seed), b = []; for (let i = 0; i < 9; i++) { const t = (i / 8) * 2 - 1; b.push([t * 62, -14 * (1 - t * t) - r() * 14, 13 + (1 - t * t) * 15 + r() * 5]); }
    const base = grad([[0, '#ffffff'], [0.6, '#f6fdff'], [1, '#c6e6f4']]);
    return g(`translate(${x} ${y}) scale(${k})`, b.map((c) => ci(...c, '#b9dff0')).join('') + re(-72, -13, 144, 20, 10, '#b9dff0') + b.map((c) => ci(c[0] - 2, c[1] - 4, c[2] * 0.9, base)).join(''));
  };
  if (o.cloud) s += cloud(330, 84, 1.06, 8);
  s += cloud(548, 152, 0.5, 23) + cloud(24, 176, 0.5, 5);
  // sea: deep at the horizon, clear near the sand
  s += re(0, 210, 800, 395, 0, grad([[0, '#1c86bd'], [0.1, '#2aa3cb'], [0.28, '#46c4d2'], [0.5, '#93e7d7']]));
  const r = rng(17);
  for (let i = 0; i < 9; i++) {
    const y = 222 + i * i * 2.1, a = 1.2 + i * 0.55; let d = `M0 ${n(y)}`;
    for (let x = 0; x <= 800; x += 20) d += `L${x} ${n(y + Math.sin(x / (34 + i * 7) + i * 2) * a)}`;
    s += pa(d + `V${n(y + 8 + i * 2)}H0Z`, i % 2 ? '#ffffff' : '#0f78ad', 'opacity=".1"');
  }
  for (let i = 0; i < 74; i++) { const t = r(), y = 219 + t * t * 130, x = i < 30 ? 112 + (r() - 0.5) * (60 + t * 150) : r() * 800, w = 5 + t * 18; s += ln(`M${n(x)} ${n(y)}q${n(w / 2)} ${n(-1.5 - t * 2)} ${n(w)} 0`, i < 30 ? '#fff9d2' : '#ffffff', 1.3 + t * 1.6, `opacity="${n((0.35 + r() * 0.45) * 10) / 10}"`); }
  return s;
}

function lighthouse(o) {
  const c = o.tower, w = '#fff8ea';
  let s = el(470, 219, 96, 6, '#0f6f9f', 'opacity=".35"');
  s += pa('M380 218C392 200 406 204 420 194S452 182 474 184 512 192 526 202 552 204 562 218Z', grad([[0, '#8fc26a'], [0.4, '#6a9f6a'], [1, '#5c6f78']])) + pa('M380 218C390 206 404 210 414 206S438 214 452 208 480 214 496 207 524 213 536 209 556 212 562 218Z', grad([[0, '#a98f86'], [1, '#6d6272']]));
  s += re(500, 178, 34, 22, 1, vol('#fff1d6', 0.2)) + pa('M495 180 517 164 539 180Z', vol('#d9674f', 0.2)) + re(512, 184, 9, 9, 1, '#4f8aa3');
  const at = (y) => 12 + (y - 92) * 0.1, band = (y0, y1, f) => pa(`M${n(470 - at(y0))} ${y0}H${n(470 + at(y0))}L${n(470 + at(y1))} ${y1}H${n(470 - at(y1))}Z`, f);
  for (let i = 0; i < 5; i++) s += band(92 + i * 20, 112 + i * 20, i % 2 ? w : c);
  s += pa(`M${470 - at(92)} 92H${470 + at(92)}L${470 + at(192)} 192H${470 - at(192)}Z`, grad([[0, '#fff', 0.32], [0.4, '#fff', 0], [1, '#2a1840', 0.32]], 1, 0));
  s += re(464, 174, 12, 18, 6, '#4b5a70') + re(466, 136, 8, 10, 4, '#4b5a70') + re(454, 87, 32, 6, 2, '#4b5a70') + re(460, 70, 20, 18, 2, '#fff3b0') + ln('M466 70V87M474 70V87', '#4b5a70', 1.6) + pa('M456 71C458 60 464 55 470 55S482 60 484 71Z', vol(c, 0.25)) + ln('M470 55V48', '#4b5a70', 2) + ci(470, 78, 26, glow('#fff6b8', 0.7));
  return s;
}

function boat(o) {
  return g('translate(172 246) scale(1.12)', el(0, 12, 58, 6, '#0f6f9f', 'opacity=".35"')
    + ln('M2-4V-100', '#8a5a3c', 3.6) + pa('M7-97C34-74 46-42 48-16H7Z', vol(o.sail, 0.22)) + pa('M7-62C22-60 34-58 40-54L46-34C34-39 20-41 7-41Z', '#fff8ea', 'opacity=".92"') + pa('M-3-90C-18-64-34-38-42-16H-3Z', vol('#fff8ea', 0.14)) + pa('M2-100 18-94 2-88Z', '#ffc440')
    + pa('M-52-10H56C52 4 42 14 32 14H-32C-42 14-50 4-52-10Z', vol('#fffaf0', 0.2)) + pa('M-51-6H55L53 0H-49Z', vol(o.sail, 0.2)) + ln('M-30 17q8-4 16 0t16 0 16 0 16 0', '#fff', 2.4, 'opacity=".85"'));
}

function gull() {
  return g('translate(296 170) scale(1.15)', pa('M-2 4C-14-14-34-22-56-14-40-13-24-2-12 10Z', vol('#ffffff', 0.14)) + pa('M-56-14C-50-17-44-18-38-17L-30-8C-38-12-46-14-56-14Z', '#4b5a70') + pa('M4 4C12-16 32-28 54-22 38-18 26-6 14 10Z', vol('#eef4f8', 0.14)) + pa('M54-22C48-24 42-25 36-23L30-13C38-18 46-21 54-22Z', '#4b5a70')
    + pa('M-18 10C-10 0 6-2 20 2 28 2 30 8 24 12 12 20-6 18-30 20Z', vol('#ffffff', 0.12)) + pa('M27 5 37 9 26 11Z', '#ffab3d') + ci(22, 6, 1.6, '#2b2438'));
}

/* ---------- the swimming dog, the same one that waits at the station ---------- */
function swimmer(o) {
  const c = '#c98a55', w = '#fff3df';
  const back = pa('M-58 0C-58-30 58-30 58 0L34-2C34-14-34-14-34-2Z', vol(dk(o.ring, 0.12), 0.2));
  const front = 'M-58 0C-60 34 60 34 58 0 56-8 40-8 35-3 26 10-26 10-35-3-40-8-56-8-58 0Z';
  return g('translate(262 312) scale(1.05)', el(0, 17, 84, 15, '#1f9fb8', 'opacity=".3"') + el(0, 18, 76, 11, 'none', 'stroke="#fff" stroke-width="3" opacity=".8"') + back + pa('M-28 4C-30-26-18-40 0-40S30-26 28 4Z', vol(c, 0.25)) + pa('M0-38C-12-34-13-10-10 4H10C13-10 12-34 0-38Z', w)
    + g('translate(0 -34)', dogHead())
    + pa(front, vol(o.ring, 0.28)) + [[-47, 3, -26], [-17, 15.5, -8], [17, 15.5, 8], [47, 3, 26]].map(([x, y, a]) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M-7-9Q0-6 7-9L6 10Q0 12-6 10Z" fill="#fff8ea" opacity=".95"/>`).join('') + ln('M-50-1C-40 12-18 15-4 15', '#fff', 3, 'opacity=".55"')
    + [-21, 21].map((x) => el(x, 3, 8.5, 6.5, vol(w, 0.1)) + ln(`M${x - 2.5} 5v3M${x + 2.5} 5v3`, '#caa27c', 1.4)).join('') + ln('M-74 22q10-6 20 0M54 24q10-6 20 0M-20 31q10-5 20 0t20 0', '#fff', 2.6, 'opacity=".9"'));
}

function beach() {
  let s = shore(-44, 5, 60, 0.4, '#c9f5e2', 'opacity=".45"') + shore(-22, 7, 44, 1.6, '#e6fbef', 'opacity=".6"') + shore(-3, 7, 30, 0.2, '#ffffff') + shore(6, 5, 34, 2.2, '#c8935e', 'opacity=".9"') + shore(8, 5, 34, 2.2, grad([[0, '#d9aa72'], [1, '#e9c188']])) + shore(36, 0, 40, 0, '#f0cd92', 'opacity=".8"') + shore(50, 0, 40, 0, grad([[0, '#fbe2ab'], [0.45, '#f9d795'], [1, '#eebd78']]));
  const r = rng(29);
  for (const [x, y, rx, ry] of [[120, 560, 190, 22], [470, 500, 160, 14], [700, 470, 190, 18], [380, 590, 220, 16]]) s += el(x, y, rx, ry, grad([[0, '#fff3cc', 0.75], [1, '#fff3cc', 0]], 0, 0, true)) + el(x + 30, y + ry * 1.2, rx, ry * 0.7, grad([[0, '#c98a58', 0.28], [1, '#c98a58', 0]], 0, 0, true));
  for (let i = 0; i < 150; i++) { const x = r() * 800, y = shoreY(x) + 58 + r() * 250; if (y < 598) s += el(x, y, 1 + r() * 1.4, 0.8 + r() * 0.7, i % 3 ? '#c9925c' : '#fff6da', 'opacity=".7"'); }
  // paw prints from the water to the towel
  for (let i = 0; i < 8; i++) { const x = 352 + i * 20, y = 408 + i * 5 + (i % 2) * 9; s += `<g transform="translate(${x} ${y}) rotate(70)" fill="#c48e5c" opacity=".6">${el(0, 0, 3.4, 2.8, '#c48e5c')}${ci(-3.6, -4, 1.4, '#c48e5c')}${ci(0, -5.4, 1.4, '#c48e5c')}${ci(3.6, -4, 1.4, '#c48e5c')}</g>`; }
  return s;
}

function palm(o) {
  const B = [772, 436], K = [784, 270], T = [706, 128], at = (t) => [0, 1].map((i) => (1 - t) ** 2 * B[i] + 2 * t * (1 - t) * K[i] + t * t * T[i]);
  let s = el(800, 440, 78, 11, grad([[0, SHADE, 0.45], [1, SHADE, 0]], 0, 0, true));
  for (let i = 0; i < 22; i++) { const a = at(i / 22), b = at((i + 1.25) / 22), wa = 15 - i * 0.28, ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 57.3 + 90; s += `<path transform="translate(${n(a[0])} ${n(a[1])}) rotate(${n(ang)})" d="M${n(-wa * 0.88)} 2Q0 7 ${n(wa * 0.88)} 2L${n(wa)}-16Q0-11 ${n(-wa)}-16Z" fill="${grad([[0, '#d9a56c'], [0.45, '#b57c4c'], [1, '#7a4c3c']], 1, 0)}"/>`; }
  const blade = (x, y, l, a, c) => `<path transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})" d="M0-3.200Q${n(l * 0.5)}-6 ${n(l)} 0 ${n(l * 0.5)} 5 0 3.200Z" fill="${c}"/>`;
  const frond = (a, len, drop, tones) => {
    const dx = Math.cos(a / 57.3), dy = Math.sin(a / 57.3), p = (t) => [T[0] + dx * len * t, T[1] + dy * len * t + drop * t * t]; let f = '', up = '';
    for (let i = 2; i <= 22; i++) { const t = i / 22, q = p(t), h = p(t - 0.03), ang = Math.atan2(q[1] - h[1], q[0] - h[0]) * 57.3, l = len * 0.5 * Math.sin(Math.PI * (0.2 + 0.68 * t)); f += blade(q[0], q[1], l, ang + 68 - t * 46, tones[0]); up += blade(q[0], q[1], l * 0.94, ang - 68 + t * 46, tones[1]); }
    return f + up + ln('M' + [0, 0.25, 0.5, 0.75, 1].map((t) => p(t).map(n).join(' ')).join('L'), tones[2], 3);
  };
  s += frond(-150, 112, 66, ['#1f7a5c', '#2d8c5f', '#57a866']) + frond(-30, 120, 80, ['#1f7a5c', '#2d8c5f', '#57a866']) + frond(-88, 92, 14, ['#2d8c5f', '#3c9a60', '#7fc068']) + frond(12, 118, 96, ['#1f7a5c', '#2d8c5f', '#57a866']);
  s += frond(170, 128, 96, ['#2d8f5d', '#48ab62', '#a5d870']) + frond(-122, 118, 40, ['#3c9c5e', '#5cb964', '#b8e27a']) + frond(-58, 118, 46, ['#3c9c5e', '#5cb964', '#b8e27a']) + frond(140, 96, 92, ['#3c9c5e', '#62bd66', '#b8e27a']) + frond(44, 92, 92, ['#3c9c5e', '#62bd66', '#b8e27a']);
  if (o.coconuts) for (const [x, y] of [[694, 146], [718, 148], [706, 158]]) s += ci(x, y, 14, vol('#a0673f', 0.35)) + ci(x - 4, y - 5, 3, '#fff', 'opacity=".35"') + ci(x + 3, y + 4, 1.5, '#4d2c24') + ci(x - 2, y + 6, 1.5, '#4d2c24');
  return s + foliage(91, 46, 776, 438, 34, 13, 9, ['#2d8c5f', '#48ab62', '#8fd06c']);
}

function surfboard(o) {
  return el(766, 450, 40, 7, grad([[0, SHADE, 0.45], [1, SHADE, 0]], 0, 0, true)) + g('translate(742 450) rotate(7)', pa('M-25-8C-32-70-26-150 0-186 26-150 32-70 25-8Z', dk(o.board, 0.35), 'transform="translate(4 0)"') + pa('M-25-8C-32-70-26-150 0-186 26-150 32-70 25-8Z', vol(o.board, 0.28))
    + pa('M-28-92Q0-110 28.500-92L28-70Q0-88-28.500-70Z', '#fff8ea') + pa('M-28.500-62Q0-80 28-62L27.500-50Q0-68-28-50Z', '#ef6a52') + ln('M0-180V-10', '#fff8ea', 2.6, 'opacity=".75"') + ln('M-18-100C-18-130-10-152-3-164', '#fff', 4, 'opacity=".6"') + g('translate(0 -126)', bloom(0, 0, 11, '#ffffff')) + el(0, -5, 31, 8, '#f3cf90') + el(-3, -7, 25, 5, '#fde8b8'));
}

function shadeSpot(o) {
  const c = o.parasol, w = '#fff8ea', X = [-128, -84, -30, 30, 84, 128], y = (x) => 20 * Math.sqrt(Math.max(0, 1 - (x / 128) ** 2));
  // towel, then parasol
  let s = el(590, 448, 150, 25, grad([[0, SHADE, 0.42], [0.7, SHADE, 0.28], [1, SHADE, 0]], 0, 0, true));
  s += pa('M508 427H668L700 467H480Z', dk(o.towel, 0.4), 'transform="translate(0 4)" opacity=".5"') + pa('M508 427H668L700 467H480Z', vol(o.towel, 0.2));
  for (const t of [0.12, 0.2, 0.8, 0.88]) s += pa(`M${n(508 + 160 * t)} 427H${n(508 + 160 * (t + 0.045))}L${n(480 + 220 * (t + 0.045))} 467H${n(480 + 220 * t)}Z`, '#fff8ea');
  for (let i = 0; i < 23; i++) s += ln(`M${n(481.5 + i * 9.85)} 467v7`, '#fff8ea', 2.2);
  let p = re(-4, -4, 8, 172, 3, grad([[0, '#ffffff'], [0.4, '#f1e6d8'], [1, '#a89a9c']], 1, 0)) + pa('M-126 2C-110-16 110-16 126 2 110 26-110 26-126 2Z', dk(c, 0.42)) + ln('M0-14-84 14M0-14 84 14M0-14-30 20M0-14 30 20', dk(c, 0.62), 2);
  for (let i = 0; i < 5; i++) p += pa(`M0-92Q${n(X[i] * 1.02)}-80 ${X[i]} ${n(y(X[i]))}Q${(X[i] + X[i + 1]) / 2} ${n((y(X[i]) + y(X[i + 1])) / 2 - 9)} ${X[i + 1]} ${n(y(X[i + 1]))}Q${n(X[i + 1] * 1.02)}-80 0-92Z`, vol(i % 2 ? w : c, 0.16));
  p += pa('M0-92Q130-82 128 0 100 8 84 14 60-60 0-92Z', SHADE, 'opacity=".16"') + pa('M-12-88C-70-78-104-46-112-12-94-50-60-74-12-88Z', '#fff', 'opacity=".4"') + ci(0, -95, 6.5, vol('#ffc440', 0.4));
  s += g('translate(528 308) rotate(-8)', p) + el(551, 474, 21, 7, '#eec78a') + el(549, 472, 16, 4.5, '#fde8b8');
  return s;
}

function castle(o) {
  const c = '#e2a65f', f = vol(c, 0.24), d = '#a8693f', teeth = (x, y, w, k) => { let t = ''; for (let i = 0; i < k; i++) t += re(x + i * (w / (k - 0.42)), y - 9, w / (k - 0.42) * 0.58, 12, 1.5, f); return t; };
  const tower = (x, w, h) => teeth(x - 3, -h, w + 6, 4) + pa(`M${x} ${-h + 10}H${x + w}L${x + w + 4} 0H${x - 4}Z`, f) + re(x - 3, -h, w + 6, 11, 2, f) + ln(`M${x - 1} ${-h + 12}H${x + w + 1}`, d, 2.4, 'opacity=".55"');
  const slit = (x, y) => re(x - 5, y, 10, 17, 5, '#8a5238');
  let s = el(22, 2, 138, 19, grad([[0, SHADE, 0.5], [0.6, SHADE, 0.28], [1, SHADE, 0]], 0, 0, true)) + el(0, 0, 112, 15, '#e9bb76') + el(-4, -3, 100, 10, '#f7d698');
  if (o.turret) s += tower(-25, 50, 112) + slit(0, -92) + ln('M0-118V-158', '#8a5a3c', 3.4) + pa('M1-158C12-164 20-150 36-156L32-144 36-133C22-128 12-141 1-135Z', vol(o.flag, 0.25));
  s += teeth(-62, -54, 124, 8) + re(-64, -54, 128, 54, 2, f) + ln('M-60-42H60', d, 2, 'opacity=".4"');
  s += tower(-92, 42, 80) + tower(50, 42, 80) + slit(-71, -56) + slit(71, -56);
  s += pa('M-16 0V-22C-16-34-9-40 0-40S16-34 16-22V0Z', '#8a5238') + pa('M-11 0V-21C-11-30-6-35 0-35S11-30 11-21V0Z', '#5f3630') + ci(-36, -22, 6, '#fff3df') + ci(36, -22, 6, '#fff3df') + ln('M-36-28v12M-40-27l3 11M-32-27l-3 11M36-28v12M32-27l3 11M40-27l-3 11', '#e79a8a', 1.3);
  const r = rng(8); for (let i = 0; i < 60; i++) s += ci((r() - 0.5) * 180, -r() * 68, 0.9 + r() * 0.7, i % 2 ? d : '#fff0c8', 'opacity=".6"');
  return s;
}

function ball(o) {
  const R = 58, hue = [o.ball, '#fff8ea', '#ffc440', '#fff8ea', '#3d8fd6', '#fff8ea'], px = -10, py = -20;
  let s = el(26, R - 3, 66, 11, grad([[0, SHADE, 0.55], [0.6, SHADE, 0.28], [1, SHADE, 0]], 0, 0, true));
  const e = (i) => { const a = i * 1.0472 + 0.35; return [Math.cos(a) * R, Math.sin(a) * R]; }, k = (i) => { const a = i * 1.0472 + 0.05, q = e(i); return [(px + q[0]) / 2 + Math.cos(a) * 14, (py + q[1]) / 2 + Math.sin(a) * 14]; };
  for (let i = 0; i < 6; i++) { const a = e(i), b = e(i + 1), p = k(i), q = k(i + 1); s += pa(`M${px} ${py}Q${p.map(n)} ${a.map(n)}A${R} ${R} 0 0 1 ${b.map(n)}Q${q.map(n)} ${px} ${py}Z`, hue[i]); }
  return s + ci(px, py, 8, '#fff8ea') + ci(0, 0, R, grad([[0, '#ffffff', 0.5], [0.35, '#ffffff', 0.06], [0.7, '#3a1f52', 0.08], [1, '#3a1f52', 0.42]], 0, 0, 'cx=".34" cy=".3" r=".75"')) + `<path d="M-40-22C-36-36-26-43-14-46" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".75"/>`;
}

function crab() {
  const c = '#f0573f', f = vol(c, 0.28), d = dk(c, 0.3);
  let s = el(6, 1, 54, 7, grad([[0, SHADE, 0.5], [1, SHADE, 0]], 0, 0, true));
  for (const k of [-1, 1]) s += g(`scale(${k} 1)`, ln('M26-16C40-20 46-12 50-1M24-11C34-12 38-6 40 1M20-8C27-7 29-3 30 2', d, 5) + ln('M28-26C42-28 48-38 46-48', c, 7) + pa('M46-44C34-52 34-70 48-76 46-66 50-62 54-60 56-66 62-70 66-70 70-56 60-42 46-44Z', f) + ln('M10-38V-52', c, 4.5) + ci(10, -55, 8, '#fff') + ci(9, -55, 4.2, '#2b2438') + ci(10.5, -57, 1.6, '#fff'));
  return s + pa('M0-42C24-42 38-30 38-18S22 0 0 0-38-6-38-18-24-42 0-42Z', f) + pa('M-26-30C-18-37-8-39 2-39', 'none', 'stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"') + ln('M-10-17Q0-7 10-17', '#7d2030', 3) + ci(-21, -17, 5, '#ff9d86') + ci(21, -17, 5, '#ff9d86');
}

function bucket(o) {
  const c = o.bucket;
  let s = el(16, 1, 62, 9, grad([[0, SHADE, 0.5], [1, SHADE, 0]], 0, 0, true));
  if (o.spade) s += g('translate(50 2) rotate(16)', ln('M0-14V-78', '#ffc440', 7) + ln('M-1.500-16V-76', '#ffe596', 2) + ln('M-11-82H11', '#ffc440', 9) + pa('M-15-26H15V-4Q0 8-15-4Z', vol('#ef5d4c', 0.25)) + el(0, 0, 22, 7, '#f1cb8c'));
  return s + pa('M-40-62H40L30 0Q0 7-30 0Z', vol(c, 0.28)) + pa('M-34-58H-22L-17 2-26 1Z', '#fff', 'opacity=".3"') + el(0, -62, 41, 10, li(c, 0.25)) + el(0, -62, 35, 7, '#d59a5c') + pa('M-35-62C-26-80 24-82 35-62 22-55-22-55-35-62Z', vol('#f6d08e', 0.2))
    + g('translate(1 -28) scale(1.15)', pa('M0-14 4-4.800 14-4 6.400 2.400 9 12 0 6.800-9 12-6.400 2.400-14-4-4-4.800Z', '#fff8ea', 'stroke="#fff8ea" stroke-width="3" stroke-linejoin="round"')) + ln('M-40-60C-46-20 40-14 40-60', '#fff8ea', 4.5);
}
function starfish(c) {
  let d = ''; for (let i = 0; i < 10; i++) { const a = i * 0.6283 - 1.45, r = i % 2 ? 12 : 30; d += (i ? 'L' : 'M') + n(Math.cos(a) * r) + ' ' + n(Math.sin(a) * r); }
  let s = pa(d + 'Z', SHADE, `stroke="${SHADE}" stroke-width="13" stroke-linejoin="round" opacity=".28" transform="translate(5 6)"`) + pa(d + 'Z', c, `stroke="${c}" stroke-width="13" stroke-linejoin="round"`) + pa(d + 'Z', li(c, 0.22), `stroke="${li(c, 0.22)}" stroke-width="5" stroke-linejoin="round"`);
  for (let i = 0; i < 5; i++) for (const r of [17, 26]) { const a = i * 1.2566 - 1.45; s += ci(Math.cos(a) * r, Math.sin(a) * r, 2.2, '#fff6da'); }
  return s + ci(-5.5, -2, 2.6, '#2b2438') + ci(5.5, -2, 2.6, '#2b2438') + ln('M-4 4Q0 8 4 4', '#8a3f30', 2);
}
function shell() {
  let s = el(4, 16, 26, 5, SHADE, 'opacity=".3"') + pa('M0 18C-12 18-16 14-14 9-30 4-34-12-26-20-22-30-10-34 0-34S22-30 26-20C34-12 30 4 14 9 16 14 12 18 0 18Z', vol('#ffb3b0', 0.22));
  for (const x of [-21, -11, 0, 11, 21]) s += ln(`M${x * 0.2} 12Q${x * 0.8}-8 ${x} ${n(-30 + Math.abs(x) * 0.42)}`, '#e27f86', 2.6);
  return s + ln('M-20-18C-16-26-8-29-1-29', '#fff', 3, 'opacity=".7"');
}

function draw(o) {
  let s = skyAndSea(o) + lighthouse(o) + boat(o) + (o.gull ? gull() : '') + beach() + (o.dog ? swimmer(o) : '');
  s += palm(o) + (o.boardUp ? surfboard(o) : '') + shadeSpot(o) + g('translate(602 456) scale(1.32)', cat({ c: o.cat, shades: o.shades }));
  s += g('translate(206 452) rotate(-12)', starfish(o.star)) + (o.shell ? g('translate(368 472) rotate(8)', shell()) : '');
  s += g('translate(688 580)', castle(o)) + g('translate(468 574)', bucket(o)) + (o.ballUp ? g('translate(104 520) rotate(-8)', ball(o)) : '') + (o.crab ? g('translate(296 572) scale(1.12)', crab()) : '');
  // clear morning light from the sun, top left
  s += `<g pointer-events="none">${pa('M112 84 150 600H330ZM112 84 420 600H640ZM112 84 800 430V560Z', grad([[0, '#fffbe0', 0.13], [0.8, '#fffbe0', 0.02], [1, '#fffbe0', 0]]))}${re(0, 0, 800, 600, 0, grad([[0.66, '#14406b', 0], [1, '#14406b', 0.2]], 0, 0, 'cx=".45" cy=".45" r=".8"'))}</g>`;
  return s;
}

scene('beach', {
  title: 'Sunny Beach', level: 'Easy', count: 3, win: 'Sharp eyes!', shade: '#6b3f58', page: ['#2f9cb8', '#1a7699', '#0f5377', '#0b3f5e'],
  defaults: DEFAULTS, draw,
  first: ['parasol', 'crab', 'sail'],
  changes: [
  ['cloud', { cloud: false }], ['seagull', { gull: false }], ['sail', { sail: '#8a63c9' }], ['lighthouse', { tower: '#2f74b8' }], ['coconuts', { coconuts: false }],
  ['dog', { dog: false }], ['swim ring', { ring: '#ffc440' }], ['parasol', { parasol: '#3f78c9' }], ['cat', { cat: '#8e93a8' }], ['sunglasses', { shades: false }], ['towel', { towel: '#e8628a' }],
  ['surfboard colour', { board: '#3fb8a4' }], ['surfboard', { boardUp: false }], ['castle flag', { flag: '#2f74b8' }], ['castle turret', { turret: false }],
  ['ball colour', { ball: '#8a63c9' }, [104, 520, 70, 70]], ['ball', { ballUp: false }], ['crab', { crab: false }], ['bucket', { bucket: '#4cae62' }], ['spade', { spade: false }], ['starfish', { star: '#a678dc' }], ['shell', { shell: false }],
],
});
})();

/* Moon Base: the cat plants a flag, the dog drives the buggy */
(() => {
const ball = (x, y, R, c, marks = '') => { const id = `M${x - R} ${y}A${R} ${R} 0 1 1 ${x + R} ${y}A${R} ${R} 0 1 1 ${x - R} ${y}Z`; return ci(x, y, R, c) + clip(id, marks) + ci(x, y, R, grad([[0, '#ffffff', 0.4], [0.4, '#ffffff', 0], [0.7, '#0d0a3a', 0.2], [1, '#0d0a3a', 0.65]], 0, 0, 'cx=".32" cy=".28" r=".8"')); };
function skyAll(o) {
  let s = re(0, 0, 800, 600, 0, grad([[0, '#171244'], [0.4, '#33217a'], [0.72, '#7a3f9e'], [1, '#c763a0']]));
  s += el(230, 250, 330, 130, glow('#4f7bff', 0.4), 'transform="rotate(-18 230 250)"') + el(600, 230, 330, 130, glow('#ff6fb5', 0.42), 'transform="rotate(-14 600 230)"');
  const r = rng(2); for (let i = 0; i < 170; i++) { const x = r() * 800, y = r() * 430, z = 0.7 + r() * r() * 2.4; s += ci(x, y, z, ['#ffffff', '#ffe9b8', '#bfe0ff'][i % 3], `opacity="${n((0.5 + r() * 0.5) * 10) / 10}"`); }
  for (const [x, y, k] of [[300, 40, 1], [470, 190, 0.8], [752, 250, 0.9], [40, 240, 0.8]]) s += pa(`M${x} ${y - 12 * k}Q${x} ${y} ${x + 12 * k} ${y} ${x} ${y} ${x} ${y + 12 * k} ${x} ${y} ${x - 12 * k} ${y} ${x} ${y} ${x} ${y - 12 * k}Z`, '#fff8d8');
  // ringed planet
  const p = o.planet;
  s += g('translate(664 118) rotate(-16)', pa('M-108 0A108 27 0 0 1 108 0L84 0A84 17 0 0 0-84 0Z', vol(o.ring, 0.2)) + ball(0, 0, 60, p, re(-70, -34, 140, 13, 6, li(p, 0.25)) + re(-70, -8, 140, 9, 4, dk(p, 0.14)) + re(-70, 14, 140, 15, 7, li(p, 0.2))) + pa('M-108 0A108 27 0 0 0 108 0L84 0A84 17 0 0 1-84 0Z', vol(o.ring, 0.2)) + ln('M-96 2A96 22 0 0 0 96 2', '#fff', 2, 'opacity=".5"'));
  // earth
  if (o.earth) s += ci(112, 100, 92, glow('#7fd0ff', 0.6)) + ball(112, 100, 50, '#3f9fe0', pa('M70 70C84 56 106 60 112 74 106 88 92 86 90 100 80 104 66 88 70 70ZM116 96C134 88 152 100 150 116 142 132 130 140 122 132 124 118 110 110 116 96ZM122 56C134 54 146 64 144 72 134 74 122 68 122 56Z', '#62c274') + ln('M66 122Q88 112 108 122M100 66q16-6 30 2', '#fff', 6, 'opacity=".7"'));
  if (o.red) s += ball(388, 78, 27, '#ff7d4f', ci(378, 70, 6, '#d9573a') + ci(398, 86, 8, '#d9573a') + ci(396, 64, 4, '#d9573a'));
  if (o.comet) s += g('translate(500 60) rotate(-24)', pa('M0-12C60-16 120-8 170 0 120 6 60 16 0 12Z', grad([[0, '#fff3b0', 0.95], [1, '#ff9ad0', 0]], 1, 0)) + star(0, 0, 14, '#ffe27a'));
  return s;
}
function ufo(o) {
  const c = o.ufo;
  return g('translate(262 196) rotate(-8)', pa('M-34 18H34L84 168H-84Z', grad([[0, '#d8ffb0', 0.55], [1, '#d8ffb0', 0]])) + pa('M-38-4C-38-54 38-54 38-4Z', '#bff3ff', 'opacity=".45"') + (o.pilot ? pa('M-18 0C-20-18-16-34 0-34S20-18 18 0Z', vol('#8fe06a', 0.25)) + ln('M-8-32-13-43M8-32 13-43', '#6bbf4a', 3) + ci(-13, -44, 4, '#ffe27a') + ci(13, -44, 4, '#ffe27a') + el(-7, -18, 5, 7, INK) + el(7, -18, 5, 7, INK) + ci(-5.5, -20, 1.8, '#fff') + ci(8.5, -20, 1.8, '#fff') + ln('M-5-7Q0-3 5-7', INK, 2) : '') + shine('M-30-14C-28-30-18-38-8-41', 4, 0.8)
    + pa('M-82 4C-60-14 60-14 82 4 60 26-60 26-82 4Z', vol(c, 0.3)) + el(0, -5, 42, 7, li(c, 0.35)) + [-56, -29, 0, 29, 56].map((x, i) => ci(x, 8 + (i % 4 ? 3 : 0), 5.5, ['#ffe27a', '#8ff0ff'][i % 2])).join(''));
}
function moon(o) {
  let s = pa('M0 408C80 374 170 392 260 404S420 372 520 384 700 420 800 378V600H0Z', grad([[0, '#8f7fc4'], [1, '#6f60a8']]));
  for (const [x, y, w, h] of [[60, 400, 40, 38], [330, 402, 52, 30], [470, 388, 38, 26], [770, 396, 50, 46]]) s += pa(`M${x - w} ${y + 8}L${x - w * 0.4} ${y - h * 0.7} ${x - w * 0.1} ${y - h * 0.5} ${x + w * 0.2} ${y - h} ${x + w} ${y + 8}Z`, '#7d6cb5') + pa(`M${x + w * 0.2} ${y - h}L${x + w} ${y + 8}H${x + w * 0.3}Z`, '#5f5096');
  s += pa('M0 452C120 420 260 444 400 436S660 420 800 446V600H0Z', grad([[0, '#d6cdf2'], [0.5, '#b7abe0'], [1, '#8f82c4']]));
  const crater = (x, y, w) => el(x, y, w, w * 0.3, '#8a7cc0') + el(x, y + w * 0.06, w * 0.86, w * 0.21, '#7264ab') + ln(`M${x - w * 0.9} ${n(y + w * 0.12)}A${w * 0.95} ${w * 0.29} 0 0 0 ${x + w * 0.9} ${n(y + w * 0.12)}`, '#ece6ff', 3.5, 'opacity=".8"');
  for (const [x, y, w] of [[330, 470, 38], [60, 480, 34], [470, 588, 56], [640, 478, 30], [28, 580, 46], [290, 590, 30]]) s += crater(x, y, w);
  const r = rng(13); for (let i = 0; i < 60; i++) { const x = r() * 800, y = 470 + r() * 125; s += el(x, y, 1.5 + r() * 3.5, 1 + r() * 1.6, i % 2 ? '#8476bd' : '#efe9ff'); }
  return s;
}
function rocket(o) {
  const c = o.fins, W = '#f6f3ff';
  return g('translate(560 474) scale(1.02)', soft(12, 2, 96, 13, 0.5) + ln('M-40-34-64 0M40-34 64 0M0-30V0', '#4b4272', 8) + el(-65, 0, 13, 4, '#4b4272') + el(65, 0, 13, 4, '#4b4272') + pa('M-40-92C-74-74-82-44-78-18L-38-40ZM40-92C74-74 82-44 78-18L38-40Z', vol(c, 0.28))
    + pa('M-24-30H24L32-12H-32Z', vol('#5b5288', 0.3)) + pa('M0-286C44-236 58-160 42-34H-42C-58-160-44-236 0-286Z', grad([[0, '#ffffff'], [0.45, W], [1, '#a79bd0']], 1, 0)) + pa('M0-286C20-264 33-238 41-210Q0-196-41-210C-33-238-20-264 0-286Z', vol(o.nose, 0.28)) + pa('M-49-84Q0-72 49-84L47-64Q0-52-47-64Z', vol(c, 0.2)) + ci(0, -286, 5, '#ffe27a')
    + ci(0, -152, 28, vol('#b7abe0', 0.3)) + ci(0, -152, 21, o.port) + (o.bearIn ? clip('M-21-152A21 21 0 1 1 21-152A21 21 0 1 1-21-152Z', ci(-10, -156, 6, '#b5713f') + ci(10, -156, 6, '#b5713f') + ci(0, -143, 16, vol('#c9803f', 0.2)) + ci(-5, -146, 2.2, INK) + ci(5, -146, 2.2, INK) + el(0, -139, 6, 4.5, '#f3cf9c') + ci(0, -141, 2, INK)) : '') + shine('M-14-160C-11-167-5-170 0-170', 4, 0.8) + ci(0, -104, 11, vol('#b7abe0', 0.3)) + ci(0, -104, 7.5, '#8ff0ff') + shine('M-30-190C-38-150-40-100-34-50', 5, 0.8)
    + pa('M-7-92C-7-60-9-40 0-10 9-40 7-60 7-92Z', vol(c, 0.28)));
}
const suit = (c) => pa('M-20 0C-30-28-16-50 0-50S30-28 20 0Z', vol('#f6f3ff', 0.18)) + re(-11, -32, 22, 15, 3, vol(c, 0.2)) + ci(-5, -25, 2.6, '#ffe27a') + ci(4, -25, 2.6, '#8ff0ff') + ln('M-24-12Q0-4 24-12', c, 3.5);
function catScene(o) {
  let s = ln('M358 552V424', '#e6e0ff', 5) + ci(358, 422, 6, '#ffe27a') + (o.flagUp ? pa('M360 428C384 416 402 442 436 430L430 452 436 476C404 488 384 462 360 474Z', vol(o.flag, 0.25)) + g('translate(396 452) scale(.85)', ci(0, 4, 7, '#fff') + ci(-9, -3, 3.4, '#fff') + ci(-3.5, -8, 3.4, '#fff') + ci(3.5, -8, 3.4, '#fff') + ci(9, -3, 3.4, '#fff')) : '');
  return s + g('translate(300 556) scale(1.36)', cat({ c: o.cat, body: suit(o.suitC), hat: helmet(o.suitC) }));
}
function buggy(o) {
  const c = o.buggy, wheel = (x) => ci(x, -20, 24, '#4b4272') + ci(x, -20, 15, vol('#b7abe0', 0.3)) + many(6, (i) => ln(`M${x}-20l${n(Math.cos(i * 1.047) * 13)} ${n(Math.sin(i * 1.047) * 13)}`, '#5b5288', 3)) + ci(x, -20, 4.5, '#ffe27a') + many(12, (i) => `<path transform="translate(${x} -20) rotate(${i * 30})" d="M0-25v5" stroke="#8476bd" stroke-width="4"/>`);
  return g('translate(146 556)', soft(8, 2, 112, 12, 0.5) + (o.dish ? ln('M-62-70V-108', '#e6e0ff', 4.5) + g('translate(-62 -112) rotate(-32)', pa('M-24 0C-24 18 24 18 24 0Z', vol('#f6f3ff', 0.25)) + ln('M0 2V-14', '#b7abe0', 3) + ci(0, -15, 4, '#ff6f6f')) : '') + g('translate(-8 -34) scale(1.12)', dog({ body: suit('#3d8fd6'), hat: helmet('#3d8fd6') }))
    + pa('M-84-46C-84-60-74-62-62-62H-44V-48H34L46-72H56L50-46H76C88-46 92-38 90-24H-84Z', vol(c, 0.25)) + re(-80, -32, 166, 10, 5, dk(c, 0.3)) + shine('M-74-54H-52', 4) + ci(86, -38, 7, '#fff6c8') + ci(90, -38, 30, glow('#fff3b0', 0.6)) + wheel(-54) + wheel(56));
}
function dome(o) {
  return g('translate(716 466)', soft(8, 2, 96, 11, 0.5) + pa('M-76 0C-76-92 76-92 76 0Z', vol('#8fd8f0', 0.2), 'opacity=".6"') + (o.plant ? ln('M-30 0V-30M22 0V-38', '#3c8a55', 4) + crown(5, -30, -36, 22, 20, 9, ['#2f8757', '#4fae62', '#83cb68'], 20) + crown(8, 22, -42, 20, 18, 8, ['#2f8757', '#4fae62', '#83cb68'], 20) : '') + ln('M-76 0C-76-92 76-92 76 0M-40 0C-40-60-20-70 0-70M40 0C40-60 20-70 0-70M-68-32Q0-18 68-32', '#f6f3ff', 3.4, 'opacity=".9"') + re(-82, -8, 164, 14, 6, vol('#e6e0ff', 0.25)) + shine('M-58-26C-52-44-38-54-26-59', 5, 0.75) + ln('M0-70V-92', '#e6e0ff', 4) + ci(0, -94, 6, o.beacon) + ci(0, -94, 24, glow(o.beacon, 0.8)));
}
const crystals = (x, y, k, c) => g(`translate(${x} ${y}) scale(${k})`, soft(4, 0, 46, 7) + [[-22, -50, 13, -16], [20, -44, 12, 18], [0, -74, 17, 0]].map(([a, h, w, r]) => `<g transform="translate(${a} 0) rotate(${r})">${pa(`M${-w} 0V${h * 0.7}L0 ${h} ${w} ${h * 0.7}V0Z`, vol(c, 0.32))}${pa(`M0 ${h}L${w} ${h * 0.7}V0H${w * 0.25}V${h * 0.62}Z`, dk(c, 0.3), 'opacity=".6"')}${shine(`M${-w * 0.5} ${h * 0.6}V-12`, 3, 0.6)}</g>`).join(''));
const alien = () => soft(6, 0, 40, 6) + pa('M-26 0C-32-30-22-60 0-60S32-30 26 0Q13 6 0 0-13 6-26 0Z', vol('#ff9ad0', 0.28)) + ln('M24-30C38-34 42-46 40-56M-24-28C-34-24-36-16-34-10', '#f07ab8', 8) + ln('M0-58V-72', '#f07ab8', 4) + ci(0, -74, 5.5, '#ffe27a') + ci(0, -38, 13, '#fff') + ci(1, -37, 7, INK) + ci(3, -40, 2.6, '#fff') + pa('M-9-18Q0-8 9-18Z', INK) + ci(-17, -24, 4, '#ffc4e4') + ci(17, -24, 4, '#ffc4e4');

function draw(o) {
  let s = skyAll(o) + ufo(o);
  if (o.sat) s += g('translate(480 260) rotate(18)', re(-56, -10, 32, 20, 2, vol('#3d8fd6', 0.3)) + re(24, -10, 32, 20, 2, vol('#3d8fd6', 0.3)) + ln('M-40-10v20M40-10v20M-56 0h32M24 0h32', '#bfe0ff', 1.6) + re(-26, -2, 52, 4, 0, '#e6e0ff') + re(-13, -15, 26, 30, 5, vol('#ffd07a', 0.25)) + ln('M0 15V26', '#e6e0ff', 3) + pa('M-9 25Q0 36 9 25Z', '#f6f3ff'));
  s += moon(o) + dome(o) + rocket(o) + crystals(40, 466, 0.95, o.crystal) + (o.gems ? crystals(772, 590, 1.05, '#ff9ad0') : '');
  s += buggy(o) + catScene(o) + (o.alien ? g('translate(668 570) scale(1.15)', alien()) : '') + (o.box ? g('translate(472 564)', soft(6, 2, 46, 7) + re(-34, -46, 68, 48, 6, vol('#ffb046', 0.25)) + re(-34, -28, 68, 8, 0, '#e6e0ff') + re(-9, -34, 18, 18, 4, vol('#e6e0ff', 0.3)) + shine('M-27-40H-8', 4) + star(0, -25, 4, '#ff6f6f')) : '');
  return s + finish('#0d0a3a', 0.35, '#ff9ad0', 0.12, 'cx=".8" cy=".3" r=".8"');
}
scene('space', {
  title: 'Moon Base', level: 'Easy', count: 4, win: 'Out of this world!', shade: '#2d1f66', page: ['#5a3fa8', '#3f2a86', '#291b62', '#1c1249'],
  defaults: { ring: '#ffd07a', planet: '#ff9a6a', earth: true, red: true, comet: true, ufo: '#8a7cf0', pilot: true, sat: true, fins: '#ef5a5a', nose: '#ef5a5a', port: '#8ff0ff', bearIn: true, flagUp: true, flag: '#ffb02e', cat: '#f09a45', suitC: '#ef5a5a', buggy: '#ffc440', dish: true, plant: true, beacon: '#ff6f6f', crystal: '#62e0d0', gems: true, alien: true, box: true },
  draw,
  first: ['ringed planet', 'rocket fins', 'alien', 'flag'],
  changes: [['ring', { ring: '#8ff0c0' }], ['ringed planet', { planet: '#5cc4e0' }], ['earth', { earth: false }], ['red planet', { red: false }], ['comet', { comet: false }], ['saucer', { ufo: '#4fc48a' }], ['saucer pilot', { pilot: false }], ['satellite', { sat: false }], ['rocket fins', { fins: '#3d8fd6' }], ['rocket nose', { nose: '#ffc440' }], ['bear in the rocket', { bearIn: false }], ['no flag', { flagUp: false }], ['flag', { flag: '#3d8fd6' }], ['cat', { cat: '#8e93a8' }], ['cat suit', { suitC: '#4fae62' }], ['buggy', { buggy: '#ff8fb0' }], ['dish', { dish: false }], ['dome plants', { plant: false }], ['crystals', { crystal: '#ffb046' }], ['pink crystals', { gems: false }], ['alien', { alien: false }], ['supply box', { box: false }]],
});
})();

/* Happy Farm: early sun, a red barn and the cat at the wheel */
(() => {
const FENCE = '#f7ead2';
function back(o) {
  let s = re(0, 0, 800, 330, 0, grad([[0, '#7cc6ee'], [0.5, '#cfeefb'], [1, '#fff0c4']])) + ci(330, 196, 240, glow('#ffe9a0', 0.95)) + ci(330, 196, 36, '#fffbe0') + (o.cloud ? cloud(440, 72, 0.95, 8) : '') + cloud(212, 60, 0.6, 23) + cloud(700, 50, 0.6, 11);
  if (o.birds) s += [[540, 130, 1.1], [574, 112, 0.9], [512, 106, 0.8]].map(([x, y, k]) => g(`translate(${x} ${y}) scale(${k})`, pa('M0 3C-5-7-13-9-20-5-12-5-5 0-1 7H1C5 0 12-5 20-5 13-9 5-7 0 3Z', '#5b6580'))).join('');
  s += pa('M0 250C120 190 240 214 360 232S620 190 800 226V420H0Z', grad([[0, '#b9dfa0'], [1, '#93cc84']]));
  // striped fields
  s += pa('M0 290C160 236 300 262 420 262S680 240 800 262V440H0Z', '#a8d66e');
  s += clip('M0 290C160 236 300 262 420 262S680 240 800 262V440H0Z', many(13, (i) => pa(`M330 246L${-260 + i * 100} 450H${-212 + i * 100}Z`, i % 2 ? '#f0cf6a' : '#86c25c', 'opacity=".85"')));
  // windmill
  s += g('translate(96 272)', soft(6, 2, 44, 6, 0.35) + pa('M-28 0-17-104H17L28 0Z', vol('#fff3dc', 0.18)) + pa('M-20-102C-20-124 20-124 20-102Z', vol('#c9603f', 0.25)) + pa('M-9 0V-24C-9-34 9-34 9-24V0Z', '#8a5a3c') + re(-6, -66, 12, 14, 3, '#7fb5d0') + `<g transform="translate(0 -106) rotate(${o.mill})">` + [0, 90, 180, 270].map((a) => `<g transform="rotate(${a})">${ln('M0 0V-74', '#8a5a3c', 4)}${re(2, -72, 20, 50, 2, vol('#fffaf0', 0.12))}${ln('M2-60H22M2-47H22M2-34H22M12-72V-22', '#c9a07c', 1.6)}</g>`).join('') + '</g>' + ci(0, -106, 6, '#ffc440'));
  return s;
}
function barn(o) {
  const c = o.barn, W = '#fffaf0';
  let s = soft(590, 418, 230, 18, 0.4);
  if (o.silo) s += re(716, 176, 76, 236, 4, grad([[0, '#eef3f7'], [0.4, '#cfd9e3'], [1, '#8f9cb3']], 1, 0)) + many(6, (i) => re(716, 206 + i * 34, 76, 3, 0, '#8f9cb3', 'opacity=".7"')) + pa('M712 180C712 126 796 126 796 180Z', vol('#c9603f', 0.25));
  s += pa('M488 412V262L520 196 598 150 676 196 708 262V412Z', vol(c, 0.16)) + many(12, (i) => re(496 + i * 18, 240, 2, 172, 0, dk(c, 0.3), 'opacity=".45"'));
  s += pa('M598 130 508 184 468 268 484 276 520 198 598 150 676 198 712 276 728 268 688 184Z', vol('#6f5a72', 0.25)) + ln('M488 270 520 198 598 152 676 198 708 270', W, 5);
  s += re(572, 196, 52, 44, 3, W) + re(577, 201, 42, 34, 2, '#5f3a48') + (o.hay ? pa('M577 235V222C586 210 612 210 619 222V235Z', vol('#ffd36a', 0.25)) + ln('M584 222l-6 12M596 216v16M610 220l6 12', '#c99a3c', 2) : '');
  // doors
  s += re(542, 280, 112, 132, 3, W) + re(548, 286, 49, 126, 0, vol(c, 0.22)) + re(599, 286, 49, 126, 0, vol(c, 0.22)) + ln('M551 290 594 408M594 290 551 408M602 290 645 408M645 290 602 408', W, 5) + re(548, 344, 49, 5, 0, W) + re(599, 344, 49, 5, 0, W);
  s += re(500, 300, 30, 34, 3, W) + re(504, 304, 22, 26, 1, '#ffe08a') + ln('M515 304v26M504 317h22', W, 3) + re(666, 300, 30, 34, 3, W) + re(670, 304, 22, 26, 1, '#ffe08a') + ln('M681 304v26M670 317h22', W, 3);
  // weather cock
  if (o.cock) s += ln('M598 130V92M584 106H612', '#5b4a5e', 3.5) + g('translate(600 90)', pa('M-20-4C-26-20-18-28-12-30-12-18-4-12 6-14 6-24 14-28 18-24L26-20 18-17C20-4 10 4 0 4-10 4-16 2-20-4Z', vol('#ffb02e', 0.3)) + pa('M8-26C8-34 14-32 14-28 18-32 20-28 18-24Z', '#e2504a') + ci(15, -21, 1.8, INK));
  return s;
}
function yard() {
  let s = pa('M0 400C160 376 300 392 440 400S680 408 800 398V600H0Z', grad([[0, '#a5da74'], [0.5, '#84c863'], [1, '#5aa856']])) + pa('M548 410H650C650 450 560 470 500 500S420 570 430 600H150C170 550 330 510 420 480S548 440 548 410Z', grad([[0, '#f3dcab'], [1, '#e0be86']]));
  const r = rng(19); for (let i = 0; i < 90; i++) { const x = r() * 800, y = 412 + r() * 185; s += ln(`M${n(x)} ${n(y)}q-2-8-5-10M${n(x)} ${n(y)}q1-9 1-13M${n(x)} ${n(y)}q3-7 6-9`, i % 2 ? '#4c9c50' : '#c2ea8c', 2, 'opacity=".6"'); }
  return s;
}
const fence = (x0, x1, y) => many(Math.floor((x1 - x0) / 34) + 1, (i) => re(x0 + i * 34, y - 40, 11, 44, 3, vol(FENCE, 0.18)) + pa(`M${x0 + i * 34} ${y - 38}l5.500-8 5.500 8z`, FENCE)) + re(x0 - 6, y - 32, x1 - x0 + 22, 6, 2, vol(FENCE, 0.2)) + re(x0 - 6, y - 16, x1 - x0 + 22, 6, 2, vol(FENCE, 0.2));
function tractor(o) {
  const c = o.tractor, wheel = (x, y, R) => ci(x, y, R, '#39304c') + many(14, (i) => `<path transform="translate(${x} ${y}) rotate(${n(i * 25.7)})" d="M0 ${-R - 2}v7" stroke="#5b4a5e" stroke-width="6"/>`) + ci(x, y, R * 0.62, vol('#ffc440', 0.28)) + ci(x, y, R * 0.2, '#8a5a2c') + many(5, (i) => ci(x + Math.cos(i * 1.257) * R * 0.4, y + Math.sin(i * 1.257) * R * 0.4, R * 0.07, '#8a5a2c'));
  return g('translate(212 486)', soft(10, 4, 130, 14, 0.5) + (o.smoke ? ci(78, -150, 10, '#fff', 'opacity=".7"') + ci(92, -168, 13, '#fff', 'opacity=".5"') + ci(110, -186, 9, '#fff', 'opacity=".35"') : '') + re(70, -138, 9, 52, 3, '#5b4a5e') + re(-72, -156, 110, 12, 5, vol(c, 0.25)) + ln('M-60-146V-70M28-146 34-80', dk(c, 0.25), 7) + re(-66, -78, 42, 12, 4, '#39304c') + g('translate(-24 -52) scale(1.16)', cat({ c: o.cat, hat: hats.straw('#e2504a') }))
    + pa('M-78-74H-40L-30-46H22L30-92H92C106-92 110-82 110-70V-34H-78Z', vol(c, 0.25)) + re(36, -84, 60, 6, 3, li(c, 0.4)) + ln('M50-66H92M50-56H92M50-46H92', dk(c, 0.35), 3) + ci(108, -72, 7, '#fff6c8') + ln('M14-62 4-90', '#39304c', 5) + el(2, -92, 13, 5, 'none', 'stroke="#39304c" stroke-width="4"') + wheel(-44, -38, 42) + wheel(78, -24, 28));
}
function cow(o) {
  const c = '#fffaf0', p = o.patch;
  return g('translate(452 462)', soft(6, 2, 78, 9, 0.45) + ln('M62-66C76-60 74-40 70-28', c, 5) + ci(70, -26, 6, p) + [-44, -24, 34, 52].map((x, i) => re(x - 6, -32, 13, 32, 4, vol(i % 2 ? '#e9ddd0' : c, 0.14)) + re(x - 6, -7, 13, 8, 2, '#5b4a5e')).join('') + pa('M-54-76C-40-88 50-88 62-72 70-50 64-26 50-24H-42C-58-28-62-60-54-76Z', vol(c, 0.14)) + pa('M-20-83C0-90 18-84 14-66 4-52-22-56-20-83ZM36-84C54-84 66-74 64-56 50-48 34-60 36-84ZM-36-40C-22-46-10-36-16-24H-42Z', p) + el(26, -24, 12, 8, '#ffb3b8')
    + g('translate(-56 -84)', pa('M-28-10C-44-18-48-4-38 2-30 4-26-2-24-6ZM26-10C42-18 46-4 36 2 28 4 24-2 22-6Z', vol(p, 0.2)) + pa('M-16-20C-22-32-16-38-12-34ZM14-20C20-32 14-38 10-34Z', '#f3dcab', 'stroke="#f3dcab" stroke-width="4" stroke-linejoin="round"') + pa('M0-24C18-24 24-12 22 2 20 18 14 24 0 24S-22 18-24 2C-26-12-18-24 0-24Z', vol(c, 0.14)) + pa('M4-24C20-22 24-10 20 0 8 2 0-8 4-24Z', p) + el(-1, 15, 19, 12, vol('#ffb3b8', 0.15)) + ci(-8, 13, 2.6, '#b5606a') + ci(6, 13, 2.6, '#b5606a') + ln('M-8 20Q-1 25 6 20', '#b5606a', 2) + ci(-10, -5, 3.8, INK) + ci(9, -5, 3.8, INK) + ci(-9, -6, 1.4, '#fff') + ci(10, -6, 1.4, '#fff')) + ci(-56, -52, 6, vol('#ffc440', 0.3)));
}
const sheep = (x, y, k, f) => g(`translate(${x} ${y}) scale(${k * f} ${k})`, soft(4, 2, 50, 7, 0.45) + [-22, -8, 14, 26].map((a) => re(a - 4, -20, 8, 22, 3, '#5b4a5e')).join('') + [[-28, -38, 18], [-10, -50, 20], [14, -50, 20], [30, -36, 18], [16, -26, 18], [-14, -26, 18], [0, -38, 22]].map(([a, b, R]) => ci(a, b, R, vol('#fffaf0', 0.16))).join('') + el(-42, -42, 13, 17, vol('#6b5870', 0.25), 'transform="rotate(12 -42 -42)"') + el(-27, -50, 10, 5, '#5b4a5e', 'transform="rotate(20 -27 -50)"') + ci(-40, -58, 10, '#fffaf0') + ci(-32, -60, 8, '#fffaf0') + ci(-47, -44, 2.8, '#fff') + ci(-47.5, -44, 1.6, INK) + ci(-37, -43, 2.8, '#fff') + ci(-37.5, -43, 1.6, INK));
const hen = (o) => g('translate(536 550)', soft(4, 2, 40, 6, 0.45) + ln('M-6-12V0M8-12V0', '#ffab3d', 4) + pa('M30-60C50-66 52-40 40-24 30-8 0-4-14-12-34-20-34-42-28-58-30-78-8-82-6-62-4-46 18-44 30-60Z', vol(o.hen, 0.22)) + pa('M-4-38C12-42 26-34 24-24 10-14-6-20-4-38Z', dk(o.hen, 0.18)) + pa('M-26-70C-34-80-26-86-22-80-22-90-12-88-13-79-6-84-4-74-9-69Z', '#e2504a') + pa('M-30-62-42-57-29-53Z', '#ffab3d') + pa('M-28-53C-32-44-24-42-22-50Z', '#e2504a') + ci(-20, -63, 2.8, INK));
const chick = (x, y, k) => g(`translate(${x} ${y}) scale(${k})`, soft(2, 1, 18, 4) + ln('M-4-6V0M5-6V0', '#ff9f3c', 2.6) + ci(0, -18, 15, vol('#ffe27a', 0.22)) + ci(-4, -34, 11, vol('#ffe27a', 0.2)) + pa('M-14-34-22-31-14-29Z', '#ff9f3c') + ci(-7, -36, 2, INK) + pa('M2-20Q12-22 14-14 6-8 2-20Z', '#f0b93c'));
const pumpkin = (x, y, k, c) => g(`translate(${x} ${y}) scale(${k})`, soft(5, 1, 44, 6) + [-22, 22, -11, 11, 0].map((a) => el(a, -24, 19, 25, vol(c, 0.28))).join('') + ln('M0-48C0-58 6-62 12-62', '#4a8a4c', 7) + shine('M-28-30C-28-38-24-42-20-44', 4, 0.5));
const sunflower = (x, y, h, c) => ln(`M${x} ${y}Q${x + 8} ${y - h / 2} ${x} ${y - h}`, '#3c8a55', 6) + leaf(x + 3, y - h * 0.35, 20, -30, '#4a9a5c') + leaf(x + 3, y - h * 0.5, 20, -150, '#3c8a55') + many(14, (i) => `<ellipse transform="translate(${x} ${y - h}) rotate(${i * 25.7})" cx="20" cy="0" rx="13" ry="6" fill="${i % 2 ? c : li(c, 0.3)}"/>`) + ci(x, y - h, 14, vol('#7a4a30', 0.3)) + ci(x - 3, y - h - 4, 3, '#a8693f');
const crow = (o) => g('translate(52 486)', soft(4, 2, 34, 6, 0.4) + re(-4, -150, 8, 152, 2, vol('#a8693f', 0.2)) + re(-52, -112, 104, 7, 2, vol('#a8693f', 0.2)) + pa('M-48-120-50-100-22-96-24-44H24L22-96 50-100 48-120Z', vol(o.shirt, 0.22)) + ln('M-24-74H24M-23-58H23M-8-118V-46M10-118V-46', '#fff', 2.6, 'opacity=".55"') + ln('M-50-112l-12-5M-50-108l-13 1M-50-104l-11 6M50-112l12-5M50-108l13 1M50-104l11 6M-18-44l-5 10M-6-44v11M8-44v11M18-44l5 10', '#f0c25a', 3.4) + ci(0, -138, 19, vol('#f6dca8', 0.18)) + ci(-6, -140, 2.6, INK) + ci(7, -140, 2.6, INK) + pa('M0-137l4 5h-7z', '#ff9f3c') + ln('M-8-129Q0-123 8-129', '#8a4a3c', 2.2) + g('translate(0 -139)', hats.straw('#3d8fd6')));

function draw(o) {
  let s = back(o) + barn(o) + yard() + fence(296, 400, 414) + fence(668, 800, 424);
  s += cow(o) + (o.sheepA ? sheep(758, 456, 0.85, 1) : '') + crow(o) + tractor(o);
  // hay with the dog on top
  s += g('translate(640 586)', soft(6, 2, 84, 11, 0.5) + re(-66, -60, 132, 62, 12, vol('#ffd36a', 0.24)) + many(16, (i) => ln(`M${-58 + i * 7.6}-${52 - (i * 13) % 34}l${(i % 3) * 4 - 4} 14`, i % 2 ? '#c99a3c' : '#fff0b0', 2.4)) + re(-40, -61, 8, 63, 0, '#c9603f') + re(32, -61, 8, 63, 0, '#c9603f')) + g('translate(640 528) scale(1.28)', dog({ collar: o.collar }));
  s += hen(o) + chick(476, 560, 1) + (o.chicks ? chick(440, 568, 1) + chick(404, 560, 0.92) : '');
  s += (o.pumpkin ? pumpkin(60, 576, 1.12, '#ff9a3c') : '') + pumpkin(132, 590, 0.8, '#ff9a3c') + (o.pail ? g('translate(352 578)', soft(5, 2, 36, 6) + pa('M-28-46H28L22 0Q0 6-22 0Z', vol('#b9c6d9', 0.3)) + el(0, -46, 28, 7, '#fffaf0') + ln('M-28-46C-26-76 26-76 28-46', '#8f9cb3', 4) + shine('M-19-34-15-8', 4)) : '');
  s += sunflower(774, 606, 104, o.sun) + sunflower(738, 612, 66, o.sun);
  if (o.bee) s += g('translate(258 558) rotate(-12) scale(1.35)', bee());
  return s + finish('#2f5a2c', 0.22, '#ffe9a0', 0.24, 'cx=".41" cy=".32" r=".8"');
}
scene('farm', {
  title: 'Happy Farm', level: 'Easy', count: 4, win: 'Good as gold!', shade: '#3d4a36', page: ['#8fc46a', '#4f9a5a', '#2c6b4c', '#1f5040'],
  defaults: { cloud: true, birds: true, mill: 18, silo: true, barn: '#d94f45', hay: true, cock: true, tractor: '#3f9f6a', smoke: true, cat: '#f09a45', patch: '#5f4a48', sheepA: true, shirt: '#e2504a', collar: '#3d7fc4', hen: '#fff3e4', chicks: true, pumpkin: true, pail: true, sun: '#ffc440', bee: true },
  draw,
  first: ['tractor', 'sheep', 'weather cock', 'pumpkin'],
  changes: [['cloud', { cloud: false }], ['birds', { birds: false }], ['windmill sails', { mill: 58 }], ['silo', { silo: false }], ['barn', { barn: '#3d8fd6' }], ['hay in the loft', { hay: false }], ['weather cock', { cock: false }], ['tractor', { tractor: '#3d7fc4' }], ['smoke', { smoke: false }], ['cat', { cat: '#8e93a8' }], ['cow', { patch: '#d98248' }], ['sheep', { sheepA: false }], ['scarecrow', { shirt: '#3d8fd6' }], ['hen', { hen: '#c9703c' }], ['chicks', { chicks: false }], ['pumpkin', { pumpkin: false }], ['pail', { pail: false }], ['sunflowers', { sun: '#ff8fb0' }], ['bee', { bee: false }]],
});
})();

/* Picnic from Above: a gingham blanket on the grass, seen from straight overhead */
(() => {
// lying-flat things cast a short shadow down and to the right
const flat = (x, y, a, s) => g(`translate(${x} ${y}) rotate(${a})`, s);
const drop = (d, k = 6) => pa(d, SHADE, `opacity=".22" transform="translate(${k} ${k})"`);
function grass() {
  let s = re(0, 0, 800, 600, 0, grad([[0, '#8fd06a'], [1, '#5fae5a']], 1, 1));
  const r = rng(3);
  for (let i = 0; i < 260; i++) { const x = r() * 800, y = r() * 600; s += ln(`M${n(x)} ${n(y)}l${n(r() * 6 - 3)} -${n(5 + r() * 6)}`, i % 3 ? '#4f9e50' : '#b8e68a', 2.2, 'opacity=".6"'); }
  for (let i = 0; i < 16; i++) s += daisy(r() * 800, r() * 600, 6 + r() * 3);
  return s;
}
function blanket(o) {
  const c = o.cloth, B = 'M80 70 740 40 760 560 60 580Z';
  let s = drop(B, 10) + pa(B, '#fffaf0');
  s += clip(B, `<g transform="rotate(-2.5 400 300)">${many(16, (i) => re(40 + i * 46, -20, 23, 660, 0, c, 'opacity=".55"'))}${many(14, (i) => re(20, -20 + i * 46, 780, 23, 0, c, 'opacity=".55"'))}</g>`);
  return s + ln('M80 70 740 40 760 560 60 580Z', '#fff', 4, 'opacity=".55" stroke-dasharray="2 9"');
}
const plate = (R, rim = '#fffaf0') => drop(`M${-R} 0A${R} ${R} 0 1 0 ${R} 0A${R} ${R} 0 1 0 ${-R} 0Z`) + ci(0, 0, R, vol(rim, 0.12)) + ci(0, 0, R * 0.76, '#f3efe6') + ci(0, 0, R * 0.76, 'none', 'stroke="#fff" stroke-width="2"');
function basket(o) {
  const c = '#d9a05c';
  let s = drop('M-110-70H110V70H-110Z', 10) + re(-110, -70, 220, 140, 14, vol(c, 0.18)) + clip('M-102-62H102V62H-102Z', many(10, (i) => re(-102, -62 + i * 14, 204, 7, 0, '#b9783f', 'opacity=".35"')) + many(16, (i) => re(-102 + i * 14, -62, 7, 124, 0, '#ffd9a0', 'opacity=".25"')));
  // open lid shows the inside: a cloth, bread and a bottle
  s += re(-96, -56, 192, 112, 10, '#8a5a3c') + pa('M-96-56H96L60 0-96 30Z', vol(o.napkin, 0.12)) + many(5, (i) => re(-96 + i * 38, -56, 19, 84, 0, '#fff', 'opacity=".35"'));
  s += g('translate(30 14) rotate(-24)', el(0, 0, 58, 19, vol('#e5a35c', 0.3)) + ln('M-30-10l8 18M-8-14l8 26M14-12l8 22M36-6l6 12', '#b9763a', 3.4));
  if (o.bottle) s += g('translate(-50 20) rotate(30)', re(-16, -46, 32, 74, 10, vol('#4fae62', 0.2), 'opacity=".9"') + re(-7, -66, 14, 24, 3, vol('#3c8a4c', 0.2)) + re(-14, -18, 28, 26, 2, '#fffaf0') + heart(0, -6, 0.7, '#e2504a'));
  return s + ln('M-118-6C-150-6-150 6-118 6M118-6C150-6 150 6 118 6', '#8a5a3c', 7);
}
function watermelon(o) {
  const d = 'M-62 0A62 62 0 0 0 62 0Z';
  return drop(d) + pa(d, '#3c8a4c') + pa('M-56 0A56 56 0 0 0 56 0Z', '#e8f6c2') + pa('M-50 0A50 50 0 0 0 50 0Z', vol(o.melon, 0.12)) + (o.seeds ? [[-26, 14, -30], [-8, 24, -10], [12, 22, 15], [30, 12, 34], [0, 38, 0], [-22, 32, -24], [22, 34, 24]].map(([x, y, a]) => el(x, y, 2.6, 5, INK, `transform="rotate(${a} ${x} ${y})"`)).join('') : '');
}
const sandwich = (o) => drop('M-60-50H60V50H-60Z') + pa('M-58-46 58-46 58 46Z', '#f3d08a') + (o.lettuce ? pa('M-62-40L-50-50-40-44-30-52-20-42 0-54 10-46 22-56 38-44 50-52 64-46 64-30 70-20 62-8 68 4 60 14 66 28 58 38 64 52 52 52Z', '#6cc454') : '') + pa('M-56-46 56-46 56 44Z', '#ff8f6a', 'opacity=".95"') + pa('M-56-44 52-44 52 40Z', vol('#ffe6b0', 0.15)) + ln('M-56-44 52-44 52 40Z', '#d99a54', 7) + ci(18, -16, 4, '#d9a05c', 'opacity=".5"') + ci(34, -26, 3, '#d9a05c', 'opacity=".5"');
function strawberries(o) {
  const berry = (x, y, a) => flat(x, y, a, pa('M0 18C-14 10-16-6-12-12-6-18 6-18 12-12 16-6 14 10 0 18Z', vol('#ef3d4a', 0.3)) + pa('M-10-12-4-20 0-14 4-20 10-12 0-8Z', '#4fae62') + many(6, (i) => ci(-6 + (i % 3) * 6, -4 + Math.floor(i / 3) * 9, 1.3, '#ffe08a')));
  return drop('M-56 0A56 56 0 1 0 56 0A56 56 0 1 0-56 0Z') + ci(0, 0, 56, vol(o.bowl, 0.2)) + ci(0, 0, 47, dk(o.bowl, 0.15)) + berry(-18, -16, -20) + berry(16, -18, 30) + berry(-22, 16, 160) + berry(14, 18, 200) + berry(0, 0, 80);
}
const lemonade = (o) => drop('M-40 0A40 40 0 1 0 40 0A40 40 0 1 0-40 0Z') + ci(0, 0, 40, '#eafaff', 'opacity=".85"') + ci(0, 0, 34, vol(o.drink, 0.15)) + [[-12, -12], [12, 6], [-8, 14]].map(([x, y]) => re(x - 7, y - 7, 14, 14, 3, '#ffffff', 'opacity=".55"')).join('') + (o.lemon ? g('translate(16 -16)', ci(0, 0, 15, '#ffe27a') + ci(0, 0, 12, '#fff3b0') + many(6, (i) => `<path transform="rotate(${i * 60})" d="M0 0 10-4 10 4Z" fill="#ffe27a"/>`)) : '') + ln('M-24 22 30-34', '#ff8fb0', 6) + ln('M-24 22 30-34', '#fff', 2, 'stroke-dasharray="4 4"');
const cheese = () => drop('M-46 30 46 30 46-30Z') + pa('M-46 30 46 30 46-30Z', vol('#ffd04f', 0.2)) + ci(24, 12, 7, '#f0b52f') + ci(36, -10, 5, '#f0b52f') + ci(8, 22, 4, '#f0b52f');
const grapes = (c) => many(13, (i) => { const x = ((i * 37) % 60) - 30, y = Math.floor(i / 4) * 16 - 22 + (i % 2) * 5; return ci(x + 2, y + 3, 11, SHADE, 'opacity=".2"') + ci(x, y, 11, vol(c, 0.32)) + ci(x - 3, y - 4, 3, '#fff', 'opacity=".55"'); }) + ln('M0-34C2-46 8-52 16-54', '#6b4330', 4) + leaf(8, -44, 14, -30, '#4fae62');
const cookie = (x, y, c) => g(`translate(${x} ${y})`, ci(2, 3, 18, SHADE, 'opacity=".2"') + ci(0, 0, 18, vol('#e5a35c', 0.25)) + [[-6, -6], [7, -4], [-2, 7], [8, 8], [-9, 4]].map(([a, b]) => ci(a, b, 3, c)).join(''));
const cupcake = (c) => ci(3, 4, 36, SHADE, 'opacity=".22"') + ci(0, 0, 36, '#8fc8f7') + many(16, (i) => `<path transform="rotate(${i * 22.5})" d="M0-36V-27" stroke="#5f9fd6" stroke-width="2.4"/>`) + ci(0, 0, 28, vol(c, 0.25)) + pa('M0-22C12-22 22-12 22 0S12 22 0 22-22 12-22 0-12-22 0-22ZM0-10C6-10 10-6 10 0S6 10 0 10-10 6-10 0-6-10 0-10Z', dk(c, 0.12), 'fill-rule="evenodd" opacity=".6"') + ci(0, 0, 8, vol('#e2304a', 0.3));
const cutlery = (c) => drop('M-40-62H40V62H-40Z', 4) + re(-40, -62, 80, 124, 6, vol(c, 0.12)) + re(-40, -62, 80, 124, 6, 'none', 'stroke="#fff" stroke-width="3" stroke-dasharray="6 5" opacity=".7"') + g('translate(-14 0)', re(-4, -10, 8, 62, 4, '#cfd8e6') + pa('M-10-52V-30Q-10-18 0-18 10-18 10-30V-52M-3.500-52V-30M3.500-52V-30', 'none', 'stroke="#cfd8e6" stroke-width="3.400" stroke-linecap="round"')) + g('translate(16 0)', re(-4, -6, 8, 58, 4, '#cfd8e6') + pa('M-6-8V-50C6-46 8-30 6-8Z', '#e4eaf3'));
const sunhat = (o) => drop('M-80 0A80 80 0 1 0 80 0A80 80 0 1 0-80 0Z') + ci(0, 0, 80, vol('#f3d08a', 0.14)) + many(4, (i) => ci(0, 0, 70 - i * 9, 'none', 'stroke="#d9b06c" stroke-width="2" opacity=".6"')) + ci(0, 0, 44, vol('#f6dca0', 0.2)) + ci(0, 0, 44, 'none', `stroke="${o.band}" stroke-width="9"`) + (o.flower ? g('translate(28 -32)', daisy(0, 0, 16, '#fffaf0', '#ffc440')) : '');
const glasses = () => g('rotate(-14)', ln('M-46-4C-56-8-60-16-60-22M46-4C56-8 60-16 60-22', INK, 3.5) + ci(-24, 0, 21, INK) + ci(24, 0, 21, INK) + ci(-24, 0, 17, grad([[0, '#5a4f8a'], [1, '#2b2438']])) + ci(24, 0, 17, grad([[0, '#5a4f8a'], [1, '#2b2438']])) + ln('M-6-2Q0-8 6-2', INK, 3.6) + shine('M-34-6-26-12M14-6 22-12', 3, 0.6));
const book = (o) => drop('M-70-50H70V50H-70Z') + re(-70, -50, 140, 100, 6, vol(o.book, 0.18)) + re(-62, -44, 60, 88, 2, '#fffdf4') + re(2, -44, 60, 88, 2, '#fdf6e6') + many(6, (i) => re(-54, -32 + i * 12, 44, 3, 1, '#c9c2b4') + re(10, -32 + i * 12, 44, 3, 1, '#c9c2b4')) + ln('M0-48V48', dk(o.book, 0.3), 3) + re(30, -60, 10, 34, 0, '#e2504a');
const ladybug = () => el(3, 4, 14, 16, SHADE, 'opacity=".22"') + ci(0, -16, 8, INK) + el(0, 0, 14, 16, vol('#ef3d4a', 0.25)) + ln('M0-14V16', INK, 2) + [[-7, -4], [7, -4], [-6, 8], [6, 8]].map(([x, y]) => ci(x, y, 3, INK)).join('');
const ants = () => many(6, (i) => g(`translate(${i * 22} ${Math.sin(i) * 6}) rotate(${-10 + i * 3})`, ci(-6, 0, 3.4, INK) + ci(0, 0, 3, INK) + ci(7, 0, 4, INK) + ln('M0 0-4-6M0 0 4-6M0 0-4 6M0 0 4 6', INK, 1.2)));
// the dog looks over the bottom edge, the cat naps on a cushion
const peek = (o) => g('translate(400 604)', g('translate(0 -64) scale(1.55)', dogHead({ hat: o.dogHat ? g('translate(0 -16)', hats.party('#3d8fd6')) : '' })) + el(-64, -22, 20, 14, vol('#fff3df', 0.1)) + el(64, -22, 20, 14, vol('#fff3df', 0.1)) + ln('M-70-26v8M-62-26v8M58-26v8M66-26v8', '#caa27c', 2));

function draw(o) {
  let s = grass() + (o.frisbee ? flat(748, 80, 0, ci(4, 6, 40, SHADE, 'opacity=".25"') + ci(0, 0, 40, vol(o.disc, 0.22)) + ci(0, 0, 28, 'none', `stroke="${dk(o.disc, 0.2)}" stroke-width="3"`) + ci(0, 0, 14, 'none', `stroke="${dk(o.disc, 0.2)}" stroke-width="3"`)) : '') + blanket(o);
  s += flat(600, 150, 4, basket(o)) + flat(178, 150, -8, plate(78) + watermelon(o)) + flat(380, 140, 6, plate(66, o.plate) + g('scale(.8)', sandwich(o)));
  s += flat(214, 336, 0, strawberries(o)) + flat(402, 316, 0, lemonade(o)) + flat(558, 342, 14, plate(62) + g('translate(-14 -10)', cheese()) + (o.grapes ? g('translate(22 20) scale(.7)', grapes(o.grape)) : ''));
  s += flat(700, 330, 0, cupcake(o.icing)) + (o.cookies ? cookie(98, 448, '#6b4330') + cookie(136, 476, '#6b4330') + cookie(96, 500, '#e2504a') : '') + flat(260, 488, 10, cutlery(o.napkin2)) + flat(574, 498, -10, book(o));
  s += flat(700, 470, 18, glasses());
  // the cat naps on a cushion in the corner
  s += flat(120, 280, -8, drop('M-70-52H70V52H-70Z') + re(-70, -52, 140, 104, 24, vol(o.cushion, 0.18)) + many(4, (i) => ci(-42 + i * 28, 0, 4, dk(o.cushion, 0.3))) + g('translate(4 30)', napCat(o.cat)));
  s += flat(722, 556, 0, sunhat(o)) + (o.bug ? flat(470, 210, 30, ladybug()) : '') + (o.ants ? g('translate(110 572)', ants()) : '') + (o.butter ? g('translate(498 80) rotate(-10) scale(1.1)', butterfly('#5b8fd6')) : '') + peek(o);
  return s + finish('#2c5a2c', 0.24, '#fff6c8', 0.22);
}
scene('picnic', {
  title: 'Picnic from Above', level: 'Easy', count: 4, win: 'Delicious work!', shade: '#2c4a2c', page: ['#e86a5c', '#bf4a4a', '#8a3440', '#682a36'],
  defaults: { cloth: '#e2504a', napkin: '#5b8fd6', bottle: true, melon: '#ff5a6a', seeds: true, plate: '#fffaf0', lettuce: true, bowl: '#5b8fd6', drink: '#ffe27a', lemon: true, grapes: true, grape: '#8a63c9', icing: '#ff9ac0', cookies: true, napkin2: '#ffc440', book: '#3d8fd6', cushion: '#ffc440', cat: '#f09a45', band: '#e2504a', flower: true, bug: true, ants: true, butter: true, frisbee: true, disc: '#ff8f3a', dogHat: true },
  draw,
  first: ['watermelon', 'lemon slice', 'cushion', 'ladybird'],
  changes: [['basket cloth', { napkin: '#4fae62' }], ['bottle', { bottle: false }], ['watermelon', { melon: '#ffb02e' }], ['pips', { seeds: false }], ['plate', { plate: '#ffb0a0' }], ['lettuce', { lettuce: false }], ['strawberry bowl', { bowl: '#e8628a' }], ['lemonade', { drink: '#ff9ac0' }], ['lemon slice', { lemon: false }], ['grapes', { grapes: false }], ['grape colour', { grape: '#7cc44f' }], ['cupcake', { icing: '#9ce0c4' }], ['cookies', { cookies: false }], ['napkin', { napkin2: '#ff8fb0' }], ['book', { book: '#4fae62' }], ['cushion', { cushion: '#8fc8f7' }], ['cat', { cat: '#8e93a8' }], ['hat band', { band: '#3d8fd6' }], ['hat flower', { flower: false }], ['ladybird', { bug: false }], ['ants', { ants: false }], ['butterfly', { butter: false }], ['frisbee', { frisbee: false }], ['party hat', { dogHat: false }]],
});
})();

/* Under the Sea: a coral reef, a treasure chest and the cat in a yellow submarine */
(() => {
function water(o) {
  let s = re(0, 0, 800, 600, 0, grad([[0, '#5fd3ea'], [0.35, '#2aa0cf'], [0.75, '#1c6fb0'], [1, '#174f8f']]));
  s += pa('M140 0H230L80 600H-60ZM330 0H380L330 600H200ZM520 0H600L640 600H480ZM690 0H740L860 600H760Z', grad([[0, '#e8fff6', 0.32], [0.8, '#e8fff6', 0]]));
  for (let i = 0; i < 9; i++) { let d = `M0 ${12 + i * 3}`; for (let x = 0; x <= 800; x += 40) d += `Q${x + 20} ${i % 2 ? 2 : 22} ${x + 40} ${12 + i * 3}`; s += ln(d, '#e8fffb', 2, `opacity="${0.3 - i * 0.03}"`); }
  // far whale and rocks
  if (o.whale) s += g('translate(600 148) scale(1.15)', pa('M-90 6C-90-30-40-44 10-40S80-20 92 0L110-12 124-22 132-18 126 0 126 14 132 30 116 28 102 16 88 12C60 32 10 36-30 34S-90 30-90 6Z', '#3f87b8', 'opacity=".7"') + ci(-58, -8, 4, '#1c4f8a', 'opacity=".8"') + ln('M-74 10Q-50 20-20 16', '#1c4f8a', 2.6, 'opacity=".6"'));
  s += pa('M0 410C60 360 140 380 190 350S300 380 360 372 520 340 600 366 740 350 800 370V600H0Z', '#1f6aa6', 'opacity=".7"');
  return s;
}
function floor(o) {
  let s = pa('M0 470C120 444 240 470 380 462S640 440 800 466V600H0Z', grad([[0, '#ffe2a6'], [1, '#e8b978']]));
  const r = rng(8); for (let i = 0; i < 110; i++) s += el(r() * 800, 480 + r() * 120, 1 + r() * 1.6, 0.8 + r() * 0.6, i % 2 ? '#c99358' : '#fff4d4', 'opacity=".75"');
  s += ln('M20 520q30-10 60 0t60 0M600 560q30-10 60 0t60 0M330 580q30-10 60 0t60 0', '#fff6dc', 3, 'opacity=".6"');
  return s;
}
const weed = (x, y, h, c, seed) => { const r = rng(seed); let s = ''; for (let i = 0; i < 4; i++) { const dx = (i - 1.5) * 10, d = `M${x + dx} ${y}C${n(x + dx - 18 + r() * 8)} ${y - h * 0.35} ${n(x + dx + 18)} ${y - h * 0.65} ${n(x + dx - 6 + r() * 12)} ${y - h * (0.7 + r() * 0.3)}`; s += ln(d, dk(c, 0.2), 10) + ln(d, c, 7); } return s; };
function coral(x, y, k, c, seed) {
  const r = rng(seed); let s = '';
  const arm = (x0, y0, a, l, w, d) => { const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l; s += ln(`M${n(x0)} ${n(y0)}L${n(x1)} ${n(y1)}`, c, w) + ci(x1, y1, w * 0.62, li(c, 0.3)); if (d) { arm(x1, y1, a - 0.5 - r() * 0.3, l * 0.72, w * 0.8, d - 1); arm(x1, y1, a + 0.5 + r() * 0.3, l * 0.72, w * 0.8, d - 1); } };
  arm(0, 0, -1.57, 46, 16, 3);
  return g(`translate(${x} ${y}) scale(${k})`, soft(4, 2, 64, 8, 0.4) + s);
}
const brain = (x, y, k, c) => g(`translate(${x} ${y}) scale(${k})`, soft(4, 2, 54, 7, 0.4) + pa('M-50 0C-54-40-26-60 0-60S54-40 50 0Z', vol(c, 0.25)) + ln('M-38-12C-30-30-14-22-10-38S10-46 18-30 38-30 40-14M-28-4C-20-18-4-10 0-24S22-22 28-6', dk(c, 0.25), 4));
const fish = (x, y, k, c, stripe, f = 1) => g(`translate(${x} ${y}) scale(${k * f} ${k})`, pa('M30 0C20-22-20-22-34 0-20 22 20 22 30 0L52-16V16Z', vol(c, 0.25)) + (stripe ? pa('M2-17C8-8 8 8 2 17H-10C-4 8-4-8-10-17ZM20-11C24-4 24 4 20 11L14 13C17 4 17-4 14-13Z', stripe) : '') + pa('M-6-14C4-28 16-24 18-14Z', dk(c, 0.15)) + ci(-20, -4, 5.5, '#fff') + ci(-21, -4, 3, INK) + ln('M-31 6Q-27 8-23 6', INK, 1.6));
function turtle(o) {
  const c = '#7cc49a';
  return g('translate(196 236) rotate(-10)', el(-46, 32, 26, 9, vol(c, 0.2), 'transform="rotate(30 -46 32)"') + el(46, 32, 22, 8, vol(c, 0.2), 'transform="rotate(-30 46 32)"') + el(-50, -24, 34, 11, vol(c, 0.2), 'transform="rotate(-24 -50 -24)"') + el(52, -22, 30, 10, vol(c, 0.2), 'transform="rotate(24 52 -22)"')
    + el(0, 0, 60, 42, vol(o.shell, 0.22)) + pa('M-18-14 0-26 18-14 14 8-14 8ZM-46-2-22-12-18 12-38 22ZM46-2 22-12 18 12 38 22ZM-18 14H18L8 34H-8Z', dk(o.shell, 0.2), 'opacity=".6"') + g('translate(0 -42)', ci(0, -12, 20, vol(c, 0.2)) + ci(-8, -14, 3, INK) + ci(8, -14, 3, INK) + ln('M-6-4Q0 0 6-4', INK, 2)));
}
function octopus(o) {
  const c = o.octo;
  let s = soft(10, 4, 90, 12, 0.45);
  for (const [a, b, c2, d] of [[-40, -10, -86, -4], [-24, 0, -50, 18], [-6, 4, -10, 26], [10, 4, 30, 26], [26, 0, 62, 16], [40, -10, 90, -4]]) s += ln(`M${a} -24C${a} ${b} ${(a + c2) / 2} ${b + 10} ${c2} ${d}`, dk(c, 0.18), 17) + ln(`M${a} -24C${a} ${b} ${(a + c2) / 2} ${b + 10} ${c2} ${d}`, c, 13);
  s += pa('M-48-26C-58-80-30-110 0-110S58-80 48-26C30-14-30-14-48-26Z', vol(c, 0.25)) + ci(-26, -78, 7, li(c, 0.35)) + ci(30, -84, 5, li(c, 0.35)) + el(-16, -50, 10, 12, '#fff') + el(16, -50, 10, 12, '#fff') + ci(-14, -48, 6, INK) + ci(18, -48, 6, INK) + ci(-12, -51, 2, '#fff') + ci(20, -51, 2, '#fff') + ln('M-8-30Q0-24 8-30', INK, 3) + ci(-30, -34, 6, '#ffb3c8') + ci(30, -34, 6, '#ffb3c8');
  return g('translate(708 520)', s + (o.octoHat ? g('translate(0 -92)', hats.cap('#3d8fd6')) : ''));
}
function chest(o) {
  let s = soft(10, 2, 92, 11, 0.5);
  if (o.open) s += pa('M-66-56C-66-112 66-112 66-56Z', '#6b3f2e') + pa('M-60-62C-60-104 60-104 60-62Z', vol('#a8693f', 0.2)) + many(6, (i) => ci(-40 + i * 16, -50 - (i % 2) * 8, 9, vol('#ffd04f', 0.3))) + ci(-30, -60, 9, vol('#e8628a', 0.3)) + star(26, -64, 10, '#8ff0ff') + ci(0, -60, 70, glow('#fff3b0', 0.7));
  s += re(-70, -56, 140, 58, 6, vol('#a8693f', 0.22)) + ln('M-70-34H70', '#6b3f2e', 3) + re(-74, -60, 148, 12, 4, vol(o.trim, 0.3)) + re(-54, -56, 12, 58, 0, vol(o.trim, 0.3)) + re(42, -56, 12, 58, 0, vol(o.trim, 0.3)) + re(-12, -46, 24, 26, 4, vol(o.trim, 0.3)) + pa('M0-40A4 4 0 1 0 0-32V-26', INK);
  return g('translate(452 552)', s);
}
function sub(o) {
  const c = o.sub;
  return g('translate(470 216)', el(0, 66, 120, 12, '#0f4f8a', 'opacity=".3"') + re(-30, -86, 12, 40, 3, '#8f9cb3') + re(-30, -88, 34, 10, 4, '#8f9cb3') + pa('M-110 0C-110-46-60-60 0-60S110-46 110 0 60 60 0 60-110 46-110 0Z', vol(c, 0.25)) + re(-52, -92, 90, 40, 18, vol(c, 0.25))
    + pa('M100-16 136-40V40L100 16Z', vol(dk(c, 0.15), 0.2)) + (o.prop ? g('translate(140 0)', el(0, -18, 8, 18, '#8f9cb3') + el(0, 18, 8, 18, '#8f9cb3')) : '') + ln('M-96 22Q0 40 96 22', dk(c, 0.3), 4)
    + [-50, 40].map((x, i) => ci(x, -6, 28, vol('#b9c3d3', 0.3)) + ci(x, -6, 21, grad([[0, '#bff3ff'], [1, '#4fb0d8']])) + (i === 0 && o.catSub ? clip(`M${x - 21} -6A21 21 0 1 1 ${x + 21} -6A21 21 0 1 1 ${x - 21} -6Z`, g(`translate(${x} 0) scale(.62)`, catHead({ c: o.cat }))) : '') + (i === 1 && o.fishIn ? clip(`M${x - 21} -6A21 21 0 1 1 ${x + 21} -6A21 21 0 1 1 ${x - 21} -6Z`, fish(x, -4, 0.45, '#ff8a3c', '#fff')) : '') + shine(`M${x - 13} -16C${x - 10} -22 ${x - 5} -25 ${x} -26`, 3.5, 0.85)).join('')
    + shine('M-80-26C-60-46-30-52 0-54', 6, 0.5) + ci(-104, -30, 12, '#fff', 'opacity=".35"') + ci(-120, -62, 8, '#fff', 'opacity=".3"') + ci(-112, -90, 5, '#fff', 'opacity=".25"'));
}
const jelly = (x, y, k, c) => g(`translate(${x} ${y}) scale(${k})`, many(4, (i) => ln(`M${-18 + i * 12} -4C${-24 + i * 12} 20 ${-8 + i * 12} 34 ${-16 + i * 12} 58`, c, 4, 'opacity=".75"')) + pa('M-36 0C-36-44 36-44 36 0Q30-6 24 0 18-6 12 0 6-6 0 0-6-6-12 0-18-6-24 0-30-6-36 0Z', vol(c, 0.3), 'opacity=".9"') + shine('M-24-14C-20-28-10-32-2-33', 5, 0.7) + ci(-8, -14, 2.6, INK) + ci(8, -14, 2.6, INK));
const seahorse = (o) => g('translate(84 338)', pa('M10-70C28-70 34-52 24-44 34-34 36-12 22 0 16 12 16 26 6 32-6 38-14 26-4 22 4 18 4 8-6 0-18-10-18-28-6-38-18-42-30-48-34-54-24-58-14-54-8-56-6-66 2-70 10-70Z', vol(o.horse, 0.25)) + many(5, (i) => ln(`M${4 + i * 4}-${36 - i * 8}h8`, dk(o.horse, 0.2), 2.6)) + ci(6, -58, 3.4, INK) + pa('M-20-36C-30-28-28-18-18-16Z', li(o.horse, 0.3)));
const anchor = () => g('translate(330 540) rotate(-20)', soft(4, 6, 50, 7, 0.4) + ln('M0-80V8M-22-62H22M-44-20C-44 6-20 14 0 14S44 6 44-20M-44-20l-8 8M44-20l8 8', '#5b6a86', 9) + ci(0, -92, 12, 'none', 'stroke="#5b6a86" stroke-width="7"'));
const starfish = (x, y, a, c) => g(`translate(${x} ${y}) rotate(${a})`, pa(starPath(24, 10), c, `stroke="${c}" stroke-width="10" stroke-linejoin="round"`) + many(5, (i) => ci(Math.cos(i * 1.2566 - 1.571) * 16, Math.sin(i * 1.2566 - 1.571) * 16, 2, '#fff6da')));
const shellPink = () => soft(5, 16, 28, 5) + pa('M0 18C-12 18-16 14-14 9-30 4-34-12-26-20-22-30-10-34 0-34S22-30 26-20C34-12 30 4 14 9 16 14 12 18 0 18Z', vol('#ffb3b0', 0.22)) + [-21, -11, 0, 11, 21].map((x) => ln(`M${x * 0.2} 12Q${x * 0.8}-8 ${x} ${n(-30 + Math.abs(x) * 0.42)}`, '#e27f86', 2.6)).join('');
const bubbles = (x, y, k) => many(k, (i) => ci(x + Math.sin(i * 2.3) * 8, y - i * 22, 4 + (i % 3) * 2.4, 'none', 'stroke="#ffffff" stroke-width="2" opacity=".7"'));

function draw(o) {
  let s = water(o) + (o.jellyA ? jelly(120, 90, 1, '#ff9ad0') : '') + jelly(290, 70, 0.62, '#c8a5f0') + turtle(o) + sub(o) + fish(700, 300, 1, o.fishA, '#fff') + fish(650, 350, 0.62, '#ffc440', '#3d8fd6') + (o.school ? fish(300, 340, 0.5, '#8fe0ff', null) + fish(338, 364, 0.45, '#8fe0ff', null) + fish(286, 382, 0.42, '#8fe0ff', null) : '');
  s += floor(o) + weed(40, 520, 170, '#3fae7a', 3) + weed(770, 490, 150, '#3fae7a', 4) + (o.weedR ? weed(560, 500, 120, '#7cd06a', 7) : '');
  s += coral(170, 520, 1.2, o.coral, 5) + brain(270, 530, 0.9, '#ffb46a') + coral(610, 520, 0.9, '#c8a5f0', 9) + seahorse(o) + anchor() + chest(o) + octopus(o);
  // the dog in a diving helmet sits by the chest
  s += g('translate(360 594) scale(1.25)', dog({ hat: helmet('#ffc440') + (o.bubblesD ? bubbles(18, -60, 4) : '') }));
  s += (o.star ? starfish(560, 576, 14, '#ff7d5a') : '') + g('translate(770 582)', shellPink()) + bubbles(560, 420, 5) + bubbles(200, 420, 4);
  return s + finish('#0f2f6b', 0.32, '#e8fff6', 0.16, 'cx=".4" cy="0" r=".9"');
}
scene('sea', {
  title: 'Under the Sea', level: 'Easy', count: 4, win: 'Fin-tastic!', shade: '#173a6b', page: ['#2fa6cf', '#1c7fb5', '#155d93', '#104677'],
  defaults: { whale: true, jellyA: true, shell: '#a8693f', sub: '#ffc440', prop: true, catSub: true, cat: '#f09a45', fishIn: true, fishA: '#ff8a3c', school: true, weedR: true, coral: '#ff6f91', horse: '#ffb02e', open: true, trim: '#ffc440', octo: '#a678dc', octoHat: true, bubblesD: true, star: true },
  draw,
  first: ['submarine', 'octopus hat', 'turtle shell', 'starfish'],
  changes: [['whale', { whale: false }], ['jellyfish', { jellyA: false }], ['turtle shell', { shell: '#5b8fd6' }], ['submarine', { sub: '#ff6f6f' }], ['propeller', { prop: false }], ['cat in the porthole', { catSub: false }], ['cat', { cat: '#8e93a8' }], ['fish in the porthole', { fishIn: false }], ['big fish', { fishA: '#8a63c9' }], ['little fish', { school: false }], ['seaweed', { weedR: false }], ['coral', { coral: '#4fc4e0' }], ['seahorse', { horse: '#62d08a' }], ['treasure', { open: false }], ['chest trim', { trim: '#cfd8e6' }], ['octopus', { octo: '#ff8f6a' }], ['octopus hat', { octoHat: false }], ['dog bubbles', { bubblesD: false }], ['starfish', { star: false }]],
});
})();

/* Sunny Bedroom: morning light, a patchwork quilt and toys everywhere */
(() => {
function walls(o) {
  let s = re(0, 0, 800, 430, 0, grad([[0, '#c9d8ff'], [1, '#e6ddff']]));
  const r = rng(5); for (let i = 0; i < 34; i++) { const x = (i % 9) * 92 + (Math.floor(i / 9) % 2) * 46 + 20, y = Math.floor(i / 9) * 96 + 40; s += star(x, y, 5, '#ffffff') + ci(x + 40, y + 46, 3, '#b3c3f0'); }
  s += re(0, 330, 800, 100, 0, '#aab9ee') + re(0, 326, 800, 8, 2, '#fffaf0');
  // wooden floor
  s += re(0, 430, 800, 170, 0, grad([[0, '#e0a46b'], [1, '#c98a55']]));
  for (let i = 0; i < 6; i++) s += re(0, 452 + i * 26, 800, 2, 0, '#a8693f', 'opacity=".4"') + many(4, (k) => re(((i * 173 + k * 220) % 800), 430 + i * 26 + 22, 2, 26, 0, '#a8693f', 'opacity=".4"'));
  return s + re(0, 424, 800, 10, 0, '#fffaf0');
}
function win(o) {
  let s = re(46, 54, 196, 240, 10, vol('#fffaf0', 0.12)) + re(58, 66, 172, 216, 4, grad([[0, '#7fcff5'], [1, '#ffe9c4']]));
  s += clip('M58 66H230V282H58Z', ci(194, 108, 70, glow('#fff3b0', 0.9)) + ci(194, 108, 17, '#fff8d0') + (o.balloonW ? g('translate(112 132) scale(.7)', ln('M-13 27-6 44M13 27 6 44', '#7a4b36', 1.4) + re(-7, 43, 14, 10, 3, '#a9683f') + pa('M0-44C26-44 40-26 38-6 36 12 18 22 13 30H-13C-18 22-36 12-38-6-40-26-26-44 0-44Z', vol(o.balloonC, 0.3)) + pa('M0-44C13-44 20-26 19-6 18 12 9 22 6.5 30H-6.5C-9 22-18 12-19-6-20-26-13-44 0-44Z', '#fff6e3')) : '') + crown(4, 100, 270, 80, 34, 16, ['#4fa56a', '#6dbb6a', '#94d070'], 30) + crown(5, 210, 276, 60, 30, 14, ['#3f9c5b', '#5bb261', '#83cb68'], 24));
  s += re(140, 66, 8, 216, 0, '#fffaf0') + re(58, 170, 172, 8, 0, '#fffaf0') + re(36, 288, 216, 16, 5, vol('#fffaf0', 0.12));
  for (const m of [0, 1]) s += g(m ? 'translate(288 0) scale(-1 1)' : '', pa('M30 40H92C88 100 70 150 56 186 62 230 64 270 60 318H30Z', vol(o.curtain, 0.2)) + many(4, (i) => ln(`M${40 + i * 12} 44C${40 + i * 10} 120 ${38 + i * 6} 220 ${36 + i * 6} 314`, dk(o.curtain, 0.25), 2, 'opacity=".45"')) + re(32, 184, 30, 8, 4, '#ffc440'));
  s += ln('M20 38H268', '#8a5a3c', 7) + ci(20, 38, 7, '#ffc440') + ci(268, 38, 7, '#ffc440');
  if (o.plant) s += g('translate(206 290)', pot(34, 24, '#ff8f6a') + foliage(8, 26, 0, -38, 18, 16, 11, GREEN));
  return s + g('translate(88 290)', re(-8, -36, 16, 36, 3, vol('#5b8fd6', 0.2)) + ci(0, -42, 10, vol('#ffc440', 0.25)) + ln('M-6-28h12', '#fff', 2));
}
function wallThings(o) {
  // fairy lights
  let s = ln('M260 40Q420 90 560 46T790 60', '#5b4a66', 2);
  for (let i = 0; i < 14; i++) { const t = (i + 0.5) / 14, x = 260 + t * 530, y = t < 0.57 ? 40 + 4 * 50 * t / 0.57 * (1 - t / 0.57) * 0.5 + 6 : 46 + 4 * 14 * ((t - 0.57) / 0.43) * (1 - (t - 0.57) / 0.43) * 0.5 + 8; const c = i === 6 ? o.bulb : ['#ffc440', '#ff8fb0', '#8ff0c0', '#8fc8f7'][i % 4]; s += ci(x, y + 8, 14, glow(c, 0.7)) + el(x, y + 8, 4.5, 6, c) + re(x - 3, y, 6, 4, 1, '#5b4a66'); }
  // frames
  s += g('translate(668 150) rotate(2)', re(-56, -46, 112, 92, 4, SHADE, 'opacity=".2" transform="translate(4 5)"') + re(-56, -46, 112, 92, 4, vol(o.frame, 0.2)) + re(-46, -36, 92, 72, 2, '#bfe6ff') + pa('M-46 36-16-6 4 16 22-4 46 24V36Z', '#5fb36a') + pa('M-16-6-8 4-24 4Z', '#fff') + ci(26, -18, 8, '#ffc440'));
  s += g('translate(752 250) rotate(-3)', re(-30, -38, 60, 76, 3, SHADE, 'opacity=".2" transform="translate(4 5)"') + re(-30, -38, 60, 76, 3, '#fffdf4') + (o.dino ? g('translate(0 6) scale(.62)', pa('M-34 24V4C-34-18-14-26 0-26 8-26 10-36 10-44 10-54 30-56 32-44 34-32 24-26 24-14 34-10 44 0 40 24H26V8H-20V24Z', '#62c274') + ci(22, -46, 2.6, INK) + pa('M-24-24-18-34-12-24ZM-8-27-2-37 4-27Z', '#ffc440')) : '') + tx(0, 32, 10, '#e2504a', 'RAWR'));
  // shelf above the bed
  s += re(336, 156, 264, 10, 3, vol('#c98a55', 0.2)) + pa('M356 166h10l-10 14zM570 166h10v14z', '#a8693f');
  s += books(342, 156, [[14, 50, '#e2504a'], [12, 44, '#3d8fd6'], [16, 54, o.bookC], [11, 40, '#4fae62']]);
  if (o.globe) s += g('translate(452 156)', soft(2, 0, 22, 4) + re(-14, -6, 28, 6, 2, '#5b4a66') + ln('M0-6V-14', '#5b4a66', 3) + ci(0, -36, 22, vol('#5cc4e0', 0.25)) + pa('M-14-48C-4-54 8-48 6-40-2-38-6-30-14-34ZM4-28C14-30 20-22 16-16 8-14 2-20 4-28Z', '#7cc44f') + ln('M-26-36A26 26 0 0 1 4-60', '#c9a15c', 3));
  if (o.rocketToy) s += g('translate(512 156)', pa('M0-62C12-50 14-28 10-10H-10C-14-28-12-50 0-62Z', vol('#fffaf0', 0.15)) + pa('M-10-20-20-2H-8ZM10-20 20-2H8Z', '#e2504a') + ci(0, -36, 6, '#8fc8f7') + pa('M0-62C6-56 9-50 10-44H-10C-9-50-6-56 0-62Z', '#e2504a'));
  s += g('translate(570 156)', pot(32, 22, '#ffc440') + ln('M0-22C-4-40 6-50 2-62M0-22C8-34 14-36 18-44', '#4a9a5c', 3) + ci(2, -64, 8, '#ff8fb0') + ci(18, -46, 6, '#ffc440'));
  return s;
}
function bed(o) {
  const q = o.quilt;
  let s = soft(500, 508, 240, 16, 0.5);
  // headboard
  s += pa('M290 240C290 196 330 186 360 196 380 160 430 150 470 170 500 150 560 150 600 176 640 160 700 170 708 216V420H290Z', vol('#8fb5ea', 0.16)) + pa('M310 250C310 214 340 206 362 214 382 184 428 176 466 194 496 176 556 176 590 198 626 186 684 194 688 230V420H310Z', '#a9c6f2');
  s += re(296, 410, 20, 96, 4, vol('#c98a55', 0.2)) + re(682, 410, 20, 96, 4, vol('#c98a55', 0.2));
  // pillows and mattress
  s += pa('M330 300C330 268 350 262 420 264S470 272 470 300 450 330 400 330 330 330 330 300Z', vol('#fffaf0', 0.12)) + pa('M500 300C500 268 520 262 590 264S650 272 650 300 630 330 570 330 500 330 500 300Z', vol(o.pillow, 0.15)) + many(3, (i) => heart(540 + i * 24, 296, 0.8, '#fff'));
  s += re(306, 318, 390, 30, 8, '#fffaf0');
  // patchwork quilt
  const C = ['#ffb0a0', '#ffe27a', '#9ce0c4', '#8fc8f7', '#c8a5f0', '#ffffff'];
  let p = ''; for (let y = 0; y < 4; y++) for (let x = 0; x < 10; x++) { const c = y === 1 && x === 3 ? o.patch : C[(x * 2 + y * 3) % 6]; p += re(296 + x * 41, 336 + y * 42, 41, 42, 0, c) + ((x + y) % 3 === 0 ? ci(316.5 + x * 41, 357 + y * 42, 6, '#fff', 'opacity=".6"') : ''); }
  s += clip('M296 340Q500 326 706 340V500H296Z', p + many(10, (i) => re(296 + i * 41, 330, 1.6, 180, 0, '#fff', 'opacity=".6"')) + many(4, (i) => re(296, 336 + i * 42, 420, 1.6, 0, '#fff', 'opacity=".6"'))) + ln('M296 340Q500 326 706 340', '#fff', 5);
  s += pa('M296 340Q500 326 706 340V500H296Z', grad([[0, '#ffffff', 0.18], [0.5, '#ffffff', 0], [1, SHADE, 0.22]], 1, 0.4));
  // the cat asleep on the quilt
  return s + g('translate(574 350) scale(1.05)', napCat(o.cat));
}
function stand(o) {
  let s = soft(764, 512, 60, 8, 0.45) + re(718, 404, 92, 106, 6, vol('#fffaf0', 0.12)) + re(728, 438, 72, 30, 4, '#e6ddff') + re(728, 474, 72, 30, 4, '#e6ddff') + ci(764, 453, 4, '#ffc440') + ci(764, 489, 4, '#ffc440');
  // lamp
  s += ci(752, 330, 70, glow('#fff3b0', o.lamp ? 0.6 : 0)) + re(746, 344, 12, 54, 3, vol('#c9a15c', 0.3)) + el(752, 400, 26, 6, vol('#c9a15c', 0.3)) + pa('M724 344H780L768 296H736Z', vol(o.lamp ? '#ffe9a6' : '#d9ccec', 0.15));
  s += g('translate(776 396)', clockFace(23, o.alarm, o.time) + ln('M-14-20-19-27M14-20 19-27', o.alarm, 5) + ci(-19, -27, 7, o.alarm) + ci(19, -27, 7, o.alarm));
  return s;
}
const teddy = (o) => g('translate(258 512)', soft(6, 2, 52, 8, 0.5) + [[-26, -18], [26, -18]].map(([x, y]) => el(x, y, 15, 13, vol('#c98a55', 0.22))).join('') + el(0, -42, 30, 34, vol('#c98a55', 0.22)) + el(0, -36, 18, 20, '#f3d0a0') + el(-30, -54, 10, 16, vol('#c98a55', 0.22), 'transform="rotate(30 -30 -54)"') + el(30, -54, 10, 16, vol('#c98a55', 0.22), 'transform="rotate(-30 30 -54)"') + ci(-20, -104, 11, vol('#c98a55', 0.22)) + ci(20, -104, 11, vol('#c98a55', 0.22)) + ci(-20, -104, 6, '#f3d0a0') + ci(20, -104, 6, '#f3d0a0') + ci(0, -86, 26, vol('#c98a55', 0.22)) + el(0, -78, 12, 9, '#f3d0a0') + el(0, -81, 4.5, 3.4, INK) + ci(-9, -91, 3, INK) + ci(9, -91, 3, INK) + ln('M-4-74Q0-71 4-74', INK, 1.8) + (o.teddyBow ? bowTie(-60, o.teddyBow) : ''));
function floorThings(o) {
  // rug, the sleeping dog, toys
  let s = el(452, 556, 210, 40, dk(o.rug, 0.2)) + el(452, 552, 210, 40, vol(o.rug, 0.12)) + el(452, 552, 176, 30, 'none', 'stroke="#fff" stroke-width="3" opacity=".7"') + el(452, 552, 136, 21, 'none', `stroke="${li(o.rug, 0.4)}" stroke-width="7"`);
  s += g('translate(456 566) scale(1.3)', napDog());
  // toy box
  s += g('translate(112 520)', soft(8, 2, 100, 11, 0.5) + re(-92, -92, 184, 92, 8, vol('#ff8f6a', 0.16)) + re(-92, -92, 184, 18, 6, '#ffb08a') + star(-40, -46, 15, '#fff6d8') + heart(36, -48, 1.7, '#fff6d8') + (o.ball ? ci(-48, -102, 26, vol('#5b8fd6', 0.3)) + pa('M-74-102Q-48-112-22-102', 'none', 'stroke="#fff" stroke-width="5"') : '') + (o.duck ? g('translate(30 -98)', pa('M-20 0C-24-14-16-20-6-18-8-30 8-36 14-26 16-18 12-12 22-12L26 0Z', vol('#ffd84f', 0.25)) + pa('M14-26 24-24 15-20Z', '#ff9f3c') + ci(6, -26, 2.2, INK)) : ''));
  // letter blocks
  const block = (x, y, c, l) => g(`translate(${x} ${y})`, re(-20, -40, 40, 40, 5, vol(c, 0.25)) + re(-15, -35, 30, 30, 3, '#fffaf0', 'opacity=".9"') + tx(0, -12, 24, c, l));
  s += block(216, 584, '#e2504a', 'A') + block(258, 588, o.blockB, 'B') + (o.blockC ? block(236, 548, '#4fae62', 'C') : '');
  if (o.car) s += g('translate(668 584)', soft(6, 2, 56, 7) + pa('M-48-12C-48-26-36-28-28-28L-14-46H18L36-28C46-28 52-24 52-12Z', vol(o.carC, 0.25)) + pa('M-10-42H6V-28H-24ZM10-42H16L30-28H10Z', '#bfe6ff') + ci(-26, -10, 11, '#39304c') + ci(30, -10, 11, '#39304c') + ci(-26, -10, 4.5, '#cfd8e6') + ci(30, -10, 4.5, '#cfd8e6'));
  if (o.slippers) s += [[742, 572, -12], [782, 586, 8]].map(([x, y, a]) => g(`translate(${x} ${y}) rotate(${a})`, el(0, 0, 16, 28, vol('#ff8fb0', 0.2)) + el(0, -12, 13, 14, '#fff3f6') + ci(-5, -26, 3, INK) + ci(5, -26, 3, INK))).join('');
  return s;
}
// a mobile of planets hanging from the ceiling
const mobile = (o) => g('translate(214 0)', ln('M0 0V40M-52 40H52M-52 40V76M52 40V92M0 40V108', '#5b4a66', 1.6) + ci(-52, 84, 12, vol('#ffc440', 0.3)) + ci(52, 102, 11, vol(o.planetM, 0.3)) + ln('M38 104A16 5 0 0 0 66 100', '#fff', 2.4) + star(0, 116, 11, '#fff3a6'));

function draw(o) {
  let s = walls(o) + win(o) + wallThings(o) + bed(o) + stand(o) + teddy(o) + floorThings(o) + mobile(o);
  return s + pa('M58 66H230L560 600H120Z', grad([[0, '#fff6c8', 0.28], [1, '#fff6c8', 0]]), 'pointer-events="none"') + finish('#3b2f6b', 0.22, '#fff1c0', 0.16, 'cx=".15" cy=".2" r=".9"');
}
scene('bedroom', {
  title: 'Sunny Bedroom', level: 'Medium', count: 5, win: 'Rise and shine!', shade: '#3b2f6b', page: ['#9c8fe8', '#7563c9', '#5643a3', '#40317f'],
  defaults: { curtain: '#ffb0a0', balloonW: true, balloonC: '#ef5d5a', plant: true, bulb: '#ffc440', frame: '#ffc440', dino: true, bookC: '#ffc440', globe: true, rocketToy: true, pillow: '#ffb0a0', patch: '#ffe27a', cat: '#f09a45', lamp: true, alarm: '#e2504a', time: [7, 0], teddyBow: '#3d8fd6', rug: '#5cc4b0', ball: true, duck: true, blockB: '#3d8fd6', blockC: true, car: true, carC: '#ffc440', slippers: true, planetM: '#ff8fb0' },
  draw,
  first: ['curtains', 'globe', 'teddy bow', 'toy car', 'rug'],
  changes: [['curtains', { curtain: '#8fc8f7' }], ['balloon outside', { balloonW: false }], ['balloon colour', { balloonC: '#4fae62' }], ['windowsill plant', { plant: false }], ['fairy light', { bulb: '#3d8fd6' }], ['picture frame', { frame: '#e8628a' }], ['dinosaur', { dino: false }], ['book', { bookC: '#8a63c9' }], ['globe', { globe: false }], ['toy rocket', { rocketToy: false }], ['pillow', { pillow: '#9ce0c4' }], ['quilt patch', { patch: '#3d8fd6' }], ['cat', { cat: '#8e93a8' }], ['lamp', { lamp: false }], ['alarm clock', { alarm: '#3d8fd6' }], ['teddy bow', { teddyBow: null }], ['rug', { rug: '#ff9ac0' }], ['ball', { ball: false }], ['rubber duck', { duck: false }], ['block B', { blockB: '#ffc440' }], ['block C', { blockC: false }], ['toy car', { carC: '#e2504a' }], ['slippers', { slippers: false }], ['mobile', { planetM: '#5cc4e0' }]],
});
})();

/* Main Street: three little shops after a spring shower, with a rainbow */
(() => {
function sky(o) {
  let s = re(0, 0, 800, 300, 0, grad([[0, '#6cc3ee'], [1, '#d9f2f7']]));
  if (o.rainbow) ['#ff7d7d', '#ffb46a', '#ffe27a', '#8fe0a0', '#8fc8f7', '#b89af0'].forEach((c, i) => { s += `<circle cx="640" cy="290" r="${230 - i * 12}" fill="none" stroke="${c}" stroke-width="12.5" opacity=".6"/>`; });
  return s + cloud(120, 40, 0.8, 8) + (o.cloud ? cloud(700, 46, 0.62, 11) : '');
}
const awning = (x, w, y, c, k = 7) => { let s = ''; const sw = w / k; for (let i = 0; i < k; i++) s += pa(`M${n(x + i * sw)} ${y}H${n(x + (i + 1) * sw)}L${n(x + (i + 1) * sw + 4)} ${y + 44}Q${n(x + (i + 0.5) * sw + 2)} ${y + 58} ${n(x + i * sw + 4)} ${y + 44}Z`, vol(i % 2 ? '#fffaf0' : c, 0.15)); return s + re(x - 4, y - 6, w + 8, 10, 4, vol(dk(c, 0.15), 0.2)); };
const winBox = (x, y, w, h, lit, extra = '') => re(x - 6, y - 6, w + 12, h + 12, 4, '#fffaf0') + re(x, y, w, h, 2, lit ? grad([[0, '#fff3c4'], [1, '#ffd07a']]) : grad([[0, '#9fd4ec'], [1, '#5fa4cf']])) + extra + re(x + w / 2 - 2.5, y, 5, h, 0, '#fffaf0') + re(x, y + h / 2 - 2.5, w, 5, 0, '#fffaf0') + pa(`M${x + 4} ${y + h - 6}L${x + w * 0.4} ${y + 4}H${x + w * 0.55}L${x + 10} ${y + h - 2}Z`, '#fff', 'opacity=".3"');
const flowerBox = (x, y, w, c, seed) => re(x, y, w, 16, 3, vol('#a8693f', 0.2)) + foliage(seed, Math.round(w / 2.4), x + w / 2, y - 4, w / 2, 10, 7, GREEN) + blooms(seed + 1, Math.round(w / 12), x + w / 2, y - 8, w / 2 - 6, 8, 6, c);
function shops(o) {
  let s = '';
  // bakery
  s += re(10, 70, 250, 380, 4, vol('#ffd9a8', 0.12)) + pa('M0 78 135 14 270 78Z', vol('#c9603f', 0.2)) + re(0, 70, 270, 12, 2, '#fffaf0');
  s += winBox(36, 98, 76, 80, true) + winBox(158, 98, 76, 80, true, o.catUp ? clip('M158 98H234V178H158Z', g('translate(196 176) scale(.9)', catHead({ c: o.cat }))) : '') + flowerBox(30, 184, 88, '#ff6f91', 3) + flowerBox(152, 184, 88, o.boxB, 5);
  s += awning(20, 230, 252, o.awnB) + re(22, 240, 226, 2, 0, '#fffaf0');
  s += re(30, 312, 112, 136, 3, '#fffaf0') + re(36, 318, 100, 130, 2, grad([[0, '#fff3c4'], [1, '#ffcf7a']])) + ln('M36 362H136M36 406H136', '#d9a05c', 4) + g('translate(66 360)', el(0, 0, 22, 10, vol('#d9853f', 0.3)) + ln('M-10-4l4 6M0-6l3 7M10-4l2 6', '#8a4a2c', 2)) + g('translate(108 404)', pa('M-20 0C-24-14-14-20 0-20S24-14 20 0Z', vol('#e8a95c', 0.25)) + pa('M-20-8Q0-16 20-8L20-2Q0-10-20-2Z', '#ff9ac0')) + ci(70, 436, 12, vol('#ff9ac0', 0.25)) + ci(104, 436, 12, vol(o.bun, 0.25));
  s += re(160, 312, 74, 136, 3, '#fffaf0') + re(166, 318, 62, 130, 2, vol('#5b8fd6', 0.2)) + re(174, 328, 46, 50, 3, '#bfe6ff') + ci(220, 400, 4, '#ffc440');
  s += g('translate(136 214)', re(-68, -15, 136, 30, 15, vol('#8a4a3c', 0.2)) + tx(0, 7, 18, '#fff6dc', 'BAKERY', 'letter-spacing="2"'));
  // flower shop
  s += re(270, 40, 260, 410, 4, vol('#bfe6d8', 0.12)) + re(262, 34, 276, 16, 3, vol('#fffaf0', 0.1)) + many(11, (i) => re(266 + i * 24.5, 22, 14, 14, 2, '#fffaf0'));
  s += winBox(300, 78, 64, 98, false) + winBox(436, 78, 64, 98, false) + flowerBox(294, 184, 76, '#ffc440', 7) + flowerBox(430, 184, 76, '#ff6f91', 9);
  if (o.laundry) s += ln('M364 96Q400 120 436 96', '#5b4a66', 1.6) + g('translate(388 108) rotate(10)', re(-9, 0, 18, 24, 2, '#e2504a') + re(-12, 0, 24, 8, 2, '#e2504a')) + g('translate(414 110) rotate(-10)', re(-8, 0, 16, 22, 3, '#ffc440'));
  s += awning(282, 236, 236, o.awnF) + g('translate(400 216)', re(-74, -16, 148, 32, 16, vol('#2f8f7a', 0.2)) + tx(0, 7, 18, '#fff6dc', 'FLOWERS', 'letter-spacing="2"'));
  s += re(290, 300, 220, 150, 3, '#fffaf0') + re(298, 308, 204, 142, 2, grad([[0, '#d9f5ec'], [1, '#a5ddc8']])) + re(370, 330, 60, 120, 3, vol('#2f8f7a', 0.2)) + re(378, 340, 44, 54, 2, '#bfe6ff') + ci(420, 404, 4, '#ffc440');
  for (const [x, c] of [[320, '#ff6f91'], [452, '#ffc440'], [486, o.potF]]) s += g(`translate(${x} 448)`, pot(30, 26, '#e08a5c') + blooms(x, 6, 0, -38, 12, 8, 7, c) + foliage(x + 1, 14, 0, -32, 14, 8, 7, GREEN));
  s += g('translate(338 448)', re(-14, -44, 28, 44, 3, vol('#5b8fd6', 0.2)) + ln('M-6-44V-62M0-44V-70M6-44V-60', '#4a9a5c', 3) + ci(-6, -64, 6, '#ff6f91') + ci(0, -72, 6, '#ffc440') + ci(6, -62, 6, '#c8a5f0'));
  // bookshop
  s += re(540, 90, 250, 360, 4, vol(o.bookshop, 0.12)) + pa('M530 98 665 30 800 98Z', vol('#5b4a7a', 0.2)) + re(530, 90, 270, 12, 2, '#fffaf0') + ci(665, 68, 16, '#fffaf0') + ci(665, 68, 11, '#7fb5d0');
  s += winBox(566, 124, 70, 86, false) + winBox(694, 124, 70, 86, o.lampOn);
  s += awning(550, 230, 244, '#3d7fc4') + g('translate(665 226)', re(-66, -15, 132, 30, 15, vol('#3b2f5c', 0.2)) + tx(0, 7, 17, '#fff6dc', 'BOOKS', 'letter-spacing="2"'));
  s += re(560, 306, 130, 144, 3, '#fffaf0') + re(566, 312, 118, 138, 2, '#ffe9c4') + many(3, (j) => books(572, 354 + j * 44, [[12, 32, '#e2504a'], [10, 28, '#3d8fd6'], [14, 34, '#4fae62'], [10, 26, '#ffc440'], [12, 32, '#8a63c9'], [12, 30, '#e8628a'], [10, 28, '#3d8fd6'], [14, 34, '#ff9a3c']]) + re(566, 354 + j * 44, 118, 4, 0, '#a8693f'));
  s += re(704, 316, 70, 134, 3, '#fffaf0') + re(710, 322, 58, 128, 2, vol('#3b2f5c', 0.2)) + re(718, 332, 42, 50, 2, '#ffd07a') + ci(760, 396, 4, '#ffc440');
  if (o.hanging) s += ln('M790 262H758', '#5b4a66', 4) + g('translate(772 296)', ln('M-10-34V-22M10-34V-22', '#5b4a66', 2) + re(-22, -22, 44, 36, 5, vol('#ffc440', 0.25)) + pa('M-12 8V-14H8C12-14 12-6 8-6 12-6 12 2 8 2H-12', 'none', 'stroke="#8a4a3c" stroke-width="3"'));
  return s;
}
function street(o) {
  let s = re(0, 448, 800, 70, 0, grad([[0, '#e6dacd'], [1, '#cdbfb4']])) + many(17, (i) => re(i * 50, 448, 2, 70, 0, '#b3a59b')) + re(0, 512, 800, 10, 0, '#fffaf0');
  s += re(0, 522, 800, 78, 0, grad([[0, '#6f7a8e'], [1, '#55607a']])) + many(8, (i) => re(30 + i * 104, 560, 56, 6, 3, '#fffaf0', 'opacity=".8"'));
  // puddles with sky in them
  s += el(170, 494, 56, 10, '#9fd4ec', 'opacity=".85"') + ln('M136 492h30M180 496h22', '#fff', 2, 'opacity=".8"') + el(560, 584, 70, 9, '#9fd4ec', 'opacity=".5"');
  return s;
}
const lamp = (x) => g(`translate(${x} 500)`, soft(6, 2, 26, 4) + re(-12, -10, 24, 10, 3, '#2f4a5a') + re(-4, -170, 8, 160, 2, vol('#3a5a6a', 0.2)) + ci(0, -198, 40, glow('#fff3b0', 0.55)) + pa('M-16-176H16L10-206H-10Z', '#fff3b0') + pa('M-20-176H20L16-170H-16ZM-14-206H14L0-222Z', '#2f4a5a') + ci(0, -224, 4, '#ffc440'));
function cafe(o) {
  let s = g('translate(470 494)', soft(10, 2, 80, 9, 0.5) + re(-2, -150, 5, 150, 2, '#fffaf0') + pa('M-74-142Q0-188 74-142Z', vol(o.umbrella, 0.2)) + many(4, (i) => pa(`M${-74 + i * 37}-142Q${-55 + i * 37}-132 ${-37 + i * 37}-142`, li(o.umbrella, 0.3))) + ci(0, -168, 4, '#ffc440') + re(-44, -58, 88, 8, 4, vol('#fffaf0', 0.12)) + ln('M-30-50-36 0M30-50 36 0', '#5b4a66', 4) + g('translate(-14 -58) scale(.62)', mug('#ffc440')) + (o.cake ? g('translate(20 -58)', pa('M-14 0H14L10-18H-10Z', vol('#ffd9a8', 0.2)) + pa('M-12-18C-12-28 12-28 12-18Z', '#ff9ac0') + ci(0, -28, 4, '#e2304a')) : ''));
  return s + g('translate(568 504) scale(1.35)', dog({ collar: o.collar }));
}
const mailbox = (o) => g('translate(266 506)', soft(4, 2, 30, 5) + re(-6, -46, 12, 46, 2, '#4b4260') + pa('M-24-46V-82C-24-100 24-100 24-82V-46Z', vol(o.mail, 0.22)) + re(-14, -84, 28, 4, 2, dk(o.mail, 0.4)) + (o.mailFlag ? ln('M24-60H36V-80', '#ffc440', 4) + pa('M36-80H48V-70H36Z', '#ffc440') : ''));
const bike = (o) => g('translate(140 586)', soft(4, 2, 90, 8) + ci(-56, -32, 30, 'none', 'stroke="#39304c" stroke-width="6"') + ci(56, -32, 30, 'none', 'stroke="#39304c" stroke-width="6"') + ln('M-56-32-12-32 18-74-30-74ZM-12-32 26-74 56-32M26-74 20-92M10-92H30M-30-74-34-84M-42-86H-26', o.bike, 5) + (o.basket ? g('translate(48 -78)', pa('M-16 0H16L12 18H-12Z', vol('#d9a05c', 0.2)) + blooms(4, 4, 0, -2, 10, 4, 6, '#ff6f91')) : '') + ci(-12, -32, 6, '#4b4260'));
const pigeon = (x, y, f, c) => g(`translate(${x} ${y}) scale(${f} 1)`, soft(2, 1, 16, 3) + ln('M-2-6V0M3-6V0', '#e8776f', 2) + pa('M-24-13C-14-10-12-24 0-25 9-25 10-30 10-34 10-41 21-42 22-34 23-24 18-6 3-5-6-4-16-8-24-13Z', vol(c, 0.25)) + pa('M-18-13C-8-14-6-20 3-20 8-19 6-9-2-8-8-8-14-10-18-13Z', dk(c, 0.22)) + pa('M10-30Q16-25 22-29L21-23Q15-20 10-24Z', '#58a58f') + ci(17, -35.5, 1.7, INK) + pa('M21.5-36 27-33.5 21.5-32.5Z', '#f2b544'));
function car(o) {
  const c = o.carC;
  return g('translate(648 604) scale(.86)', soft(6, 2, 116, 10, 0.5) + pa('M-104-24C-104-46-90-52-70-54L-44-92H38L70-56C94-54 106-46 106-24Z', vol(c, 0.22)) + pa('M-38-84H-4V-56H-60ZM4-84H32L56-56H4Z', '#bfe6ff') + shine('M-30-80-44-60M10-80 0-60', 4, 0.6) + re(-104, -36, 210, 6, 3, '#fffaf0', 'opacity=".7"') + ci(-62, -18, 22, '#39304c') + ci(64, -18, 22, '#39304c') + ci(-62, -18, 10, '#cfd8e6') + ci(64, -18, 10, '#cfd8e6') + ci(100, -40, 6, '#fff3b0') + (o.surf ? g('translate(0 -98)', re(-80, -8, 160, 14, 7, vol('#ffc440', 0.25)) + re(-30, -8, 8, 14, 0, '#e2504a')) : ''));
}
function bunting(o) {
  let s = ln('M0 6Q400 110 800 0', '#7a4b36', 2);
  for (let i = 0; i < 18; i++) { if (i === 11 && !o.flagX) continue; const t = (i + 0.5) / 18, x = t * 800, y = 6 * (1 - t) + 4 * 52 * t * (1 - t) * 1.04 - t * 0, c = i === 4 ? o.flagC : ['#ff7d7d', '#ffc440', '#5cc4b0', '#8fc8f7', '#c8a5f0'][i % 5]; s += pa(`M${n(x - 14)} ${n(y)}L${n(x + 14)} ${n(y)}L${n(x)} ${n(y + 28)}Z`, vol(c, 0.2)); }
  return s;
}
const balloons = (o) => g('translate(36 470)', ln('M0 0C-6-40 10-80 0-130M0 0C10-40 24-60 30-112', '#fff', 1.6) + ci(0, -146, 18, vol('#e8628a', 0.28)) + (o.balloonB ? ci(32, -128, 17, vol('#5cc4e0', 0.28)) : '') + shine('M-8-156C-5-160 0-162 4-162', 3));

function draw(o) {
  let s = sky(o) + shops(o) + street(o) + lamp(256) + lamp(536) + cafe(o) + mailbox(o);
  if (o.pigeons) s += pigeon(330, 506, 1, '#9aa4bd') + pigeon(372, 500, -1, '#c3b3c4');
  s += balloons(o) + bike(o) + car(o) + bunting(o);
  return s + finish('#2c3f6b', 0.2, '#fff6c8', 0.18, 'cx=".8" cy="0" r=".9"');
}
scene('street', {
  title: 'Main Street', level: 'Medium', count: 5, win: 'Street smart!', shade: '#3b3550', page: ['#7fc0e0', '#4f8fc4', '#3a6aa0', '#2c5080'],
  defaults: { rainbow: true, cloud: true, catUp: true, cat: '#f09a45', boxB: '#ff6f91', awnB: '#e2504a', bun: '#ffc440', laundry: true, awnF: '#2f8f7a', potF: '#c8a5f0', bookshop: '#ffe6b8', lampOn: true, hanging: true, umbrella: '#ffc440', cake: true, collar: '#e2504a', mail: '#e2504a', mailFlag: true, pigeons: true, balloonB: true, bike: '#3d8fd6', basket: true, carC: '#5cc4b0', surf: true, flagC: '#ff7d7d', flagX: true },
  draw,
  first: ['bakery cat', 'umbrella', 'surfboard', 'post box', 'bunting flag'],
  changes: [['rainbow', { rainbow: false }], ['cloud', { cloud: false }], ['bakery cat', { catUp: false }], ['cat', { cat: '#8e93a8' }], ['window box', { boxB: '#8fc8f7' }], ['bakery awning', { awnB: '#3d8fd6' }], ['bun', { bun: '#8a5a3c' }], ['washing line', { laundry: false }], ['flower awning', { awnF: '#c8506a' }], ['flower pot', { potF: '#ffc440' }], ['bookshop wall', { bookshop: '#c9e6ff' }], ['upstairs light', { lampOn: false }], ['hanging sign', { hanging: false }], ['umbrella', { umbrella: '#e8628a' }], ['cake', { cake: false }], ['dog collar', { collar: '#3d8fd6' }], ['post box', { mail: '#3d8fd6' }], ['post flag', { mailFlag: false }], ['pigeons', { pigeons: false }], ['balloon', { balloonB: false }], ['bicycle', { bike: '#4fae62' }], ['bike basket', { basket: false }], ['car', { carC: '#ff9a3c' }], ['surfboard', { surf: false }], ['bunting flag', { flagC: '#4fae62' }], ['missing flag', { flagX: false }]],
});
})();

/* Night Desk: homework by lamplight, the city asleep outside */
(() => {
function room(o) {
  let s = re(0, 0, 800, 600, 0, grad([[0, '#3b3f7a'], [1, '#5a4f8a']]));
  for (let x = 0; x < 800; x += 56) s += re(x, 0, 2, 400, 0, '#4a4f8f', 'opacity=".6"');
  // window with the city
  s += re(500, 30, 270, 250, 8, vol('#e6ddff', 0.12)) + re(512, 42, 246, 226, 4, grad([[0, '#1c1a4a'], [0.7, '#3b2f7a'], [1, '#7a4f9e']]));
  let city = ''; const r = rng(4);
  for (let i = 0; i < 40; i++) city += ci(512 + r() * 246, 42 + r() * 120, 0.6 + r() * 1.4, '#fff', `opacity="${n((0.4 + r() * 0.6) * 10) / 10}"`);
  if (o.moon) city += ci(700, 96, 60, glow('#fff3c4', 0.5)) + ci(700, 96, 24, '#fff6d0') + ci(712, 88, 20, '#2a2560');
  if (o.ufo) city += g('translate(580 92) rotate(-10) scale(.5)', pa('M-38-4C-38-40 38-40 38-4Z', '#bff3ff', 'opacity=".6"') + pa('M-82 4C-60-14 60-14 82 4 60 26-60 26-82 4Z', vol('#8a7cf0', 0.3)) + [-50, 0, 50].map((x) => ci(x, 8, 6, '#ffe27a')).join(''));
  const B = [[512, 190, 40], [550, 150, 34], [582, 200, 30], [610, 130, 44], [652, 176, 36], [686, 112, 30], [714, 168, 44]];
  for (const [x, y, w] of B) { city += re(x, y, w, 270 - y, 0, '#2b2660'); for (let a = y + 12; a < 262; a += 18) for (let b = x + 6; b < x + w - 6; b += 12) if (r() < 0.5) city += re(b, a, 6, 8, 1, '#ffd36a', `opacity="${n((0.5 + r() * 0.5) * 10) / 10}"`); }
  if (o.antenna) city += ln('M618 132V92', '#2b2660', 4) + ci(618, 90, 6, '#ff6f6f') + ci(618, 90, 20, glow('#ff6f6f', 0.8));
  s += clip('M512 42H758V268H512Z', city) + re(631, 42, 8, 226, 0, '#e6ddff') + re(512, 151, 246, 8, 0, '#e6ddff') + re(490, 274, 290, 14, 4, vol('#e6ddff', 0.12));
  if (o.cactus) s += g('translate(726 276)', pot(30, 20, '#e08a5c') + re(-8, -60, 16, 44, 8, vol('#4fae62', 0.25)) + re(-22, -48, 10, 20, 5, vol('#4fae62', 0.25)) + ci(0, -62, 5, '#ff8fb0'));
  return s;
}
function board(o) {
  // corkboard with notes and photos
  let s = re(36, 40, 400, 250, 8, vol('#a8693f', 0.2)) + re(48, 52, 376, 226, 4, grad([[0, '#e2b07a'], [1, '#d69e64']]));
  const r = rng(6); for (let i = 0; i < 90; i++) s += ci(50 + r() * 372, 54 + r() * 222, 1.2, '#b98450', 'opacity=".6"');
  const pin = (x, y, c) => ci(x + 1.5, y + 2, 5, SHADE, 'opacity=".3"') + ci(x, y, 5, vol(c, 0.3));
  const note = (x, y, a, c, lines) => g(`translate(${x} ${y}) rotate(${a})`, re(-34, -30, 68, 64, 2, SHADE, 'opacity=".2" transform="translate(3 4)"') + re(-34, -30, 68, 64, 2, c) + many(lines, (i) => ln(`M-24 ${-14 + i * 12}h${i % 2 ? 36 : 48}`, dk(c, 0.3), 3)) + pin(0, -24, '#e2504a'));
  s += note(96, 106, -6, o.note, 3) + note(98, 214, 5, '#8fe0c4', 2);
  // a photo of the dog, a map, a drawing of the cat, a ticket
  s += g('translate(196 120) rotate(4)', re(-46, -42, 92, 92, 2, SHADE, 'opacity=".2" transform="translate(3 4)"') + re(-46, -42, 92, 92, 2, '#fffdf4') + re(-38, -34, 76, 66, 1, o.photo) + pa('M-38 32V14Q0 0 38 14V32Z', '#7cc48a') + g('translate(2 28) scale(.6)', dog()) + pin(0, -36, '#3d8fd6'));
  s += g('translate(318 116) rotate(-3)', re(-70, -46, 140, 92, 2, '#cfe9f5') + pa('M-60-30C-40-40-20-20 0-30S30-36 40-20 60-10 60 10-40 30-60 20Z', '#a9d68a') + ln('M-40 10C-20-10 10 20 30-10', '#e2504a', 2.4, 'stroke-dasharray="5 5"') + (o.mapX ? pa('M24-18 36-6M36-18 24-6', 'none', 'stroke="#e2504a" stroke-width="4" stroke-linecap="round"') : '') + pin(-60, -40, '#ffc440') + pin(60, -40, '#ffc440'));
  s += g('translate(236 228) rotate(-5)', re(-46, -38, 92, 80, 2, '#fffdf4') + g('translate(0 14) scale(.48)', catHead({ c: o.drawn })) + tx(0, 36, 10, '#3d8fd6', 'MY CAT') + pin(0, -32, '#4fae62'));
  if (o.ticket) s += g('translate(356 228) rotate(8)', re(-46, -20, 92, 40, 4, vol('#ffc440', 0.2)) + ln('M20-20V20', '#c9812a', 2, 'stroke-dasharray="3 3"') + tx(-12, 5, 12, '#8a4a2c', 'ZOO') + star(33, 0, 7, '#e2504a') + pin(-36, -14, '#8a63c9'));
  return s;
}
function shelfStuff(o) {
  let s = re(36, 312, 420, 10, 3, vol('#c98a55', 0.2)) + books(50, 312, [[16, 66, '#e2504a'], [14, 58, '#3d8fd6'], [18, 70, '#ffc440'], [12, 54, '#4fae62'], [16, 64, o.spine], [14, 60, '#e8628a']]);
  s += g('translate(254 312)', clockFace(32, o.clock, o.time) + re(-20, 26, 40, 6, 3, '#5b4a66'));
  if (o.trophy) s += g('translate(326 312)', re(-18, -10, 36, 10, 2, '#5b4a66') + re(-5, -26, 10, 16, 2, vol('#ffc440', 0.3)) + pa('M-20-62H20C20-40 10-28 0-28S-20-40-20-62Z', vol('#ffc440', 0.3)) + ln('M-20-56C-32-56-32-40-16-38M20-56C32-56 32-40 16-38', '#ffc440', 4) + star(0, -48, 7, '#fff3b0'));
  s += g('translate(404 312)', soft(2, 0, 26, 4) + pa('M-24 0C-28-30-18-46 0-46S28-30 24 0Z', vol(o.piggy, 0.25)) + ci(-24, -24, 7, vol(o.piggy, 0.25)) + ci(-26, -24, 1.6, '#8a4a5a') + ci(-10, -30, 2.4, INK) + pa('M-6-44-12-56 0-48Z', o.piggy) + re(-6, -46, 12, 3, 1.5, '#8a4a5a'));
  return s;
}
function desk(o) {
  let s = re(0, 400, 800, 200, 0, grad([[0, '#c98a55'], [1, '#a8693f']])) + re(0, 400, 800, 10, 0, '#e0a468') + many(5, (i) => ln(`M0 ${440 + i * 34}Q400 ${430 + i * 34} 800 ${446 + i * 34}`, '#94603f', 2, 'opacity=".4"'));
  // lamp and its pool of light
  s += el(200, 476, 250, 90, glow('#ffe9a6', o.lampOn ? 0.55 : 0.05));
  s += g('translate(92 456)', soft(14, 2, 56, 8) + el(0, -4, 46, 10, vol(o.lampC, 0.3)) + ln('M0-8 18-110 84-136', o.lampC, 10) + ci(18, -110, 8, dk(o.lampC, 0.3)) + g('translate(84 -136) rotate(30)', pa('M-26 0C-26-34 26-34 26 0Z', vol(o.lampC, 0.3)) + el(0, 0, 26, 7, o.lampOn ? '#fff8d0' : '#8a7ca8')));
  // laptop
  s += g('translate(400 470)', soft(8, 2, 140, 12, 0.5) + pa('M-120-150H120V-8H-120Z', vol('#cfd8e6', 0.15)) + re(-110, -142, 220, 126, 4, '#1c1a3a') + clip('M-110-142H110V-16H-110Z', re(-110, -142, 220, 126, 0, grad([[0, '#ffd9ec'], [1, '#bfe6ff']])) + g('translate(-56 -40) scale(.5)', star(0, 0, 40, '#ffc440')) + g('translate(40 -80) scale(.7)', heart(0, 0, 3, o.screen)) + re(-90, -132, 180, 16, 4, '#fff', 'opacity=".7"') + many(3, (i) => re(-80 + i * 30, -126, 20, 4, 2, '#8a7ca8'))) + pa('M-140 0H140L124-12H-124Z', vol('#e6ebf2', 0.15)) + re(-30, -10, 60, 6, 3, '#b9c3d3'));
  // mug and pencils
  s += g('translate(632 456) scale(.9)', mug('#5b8fd6', star(0, -24, 9, '#fff'))) + steam(632, 408, 0.7);
  s += g('translate(560 452)', pa('M-22-56H22L18 0H-18Z', vol(o.cup, 0.2)) + many(5, (i) => re(-17 + i * 7, -96 + (i % 2) * 10, 6, 44, 2, ['#e2504a', '#ffc440', '#4fae62', '#3d8fd6', '#e8628a'][i]) + pa(`M${-17 + i * 7} ${-96 + (i % 2) * 10}l3-8 3 8z`, '#f3d0a0')));
  // homework, glasses and a ruler
  s += g('translate(258 520) rotate(-8)', re(-80, -46, 160, 104, 2, SHADE, 'opacity=".25" transform="translate(5 5)"') + re(-80, -46, 160, 104, 2, '#fffdf4') + many(6, (i) => ln(`M-66 ${-30 + i * 14}H66`, '#bfd6f0', 1.6)) + ln('M-80-46V58', '#ffb0a0', 1.6) + tx(-26, -26, 14, '#3d4a6a', '2 + 3 = 5') + (o.tick ? ln('M30-40l8 8 16-18', '#4fae62', 4) : '') + star(46, 30, 9, '#ffc440'));
  s += g('translate(162 556) rotate(18)', re(-100, -12, 200, 24, 3, vol('#ffd04f', 0.2)) + many(19, (i) => ln(`M${-92 + i * 10}-12v${i % 2 ? 6 : 10}`, '#8a6a2c', 1.4)));
  if (o.eraser) s += g('translate(368 560) rotate(-14)', re(-22, -11, 44, 22, 5, vol('#ff9ac0', 0.2)) + re(4, -11, 18, 22, 3, '#5b8fd6'));
  s += g('translate(560 548) rotate(-10)', ln('M-56-4C-64-8-66-16-66-22M56-4C64-8 66-16 66-22', '#5b4a66', 3) + ci(-26, 0, 22, 'none', 'stroke="#5b4a66" stroke-width="5"') + ci(26, 0, 22, 'none', 'stroke="#5b4a66" stroke-width="5"') + ci(-26, 0, 19, '#bfe6ff', 'opacity=".4"') + ci(26, 0, 19, '#bfe6ff', 'opacity=".4"') + ln('M-6-4Q0-10 6-4', '#5b4a66', 4));
  // headphones
  if (o.phones) s += g('translate(730 560)', ln('M-40 4C-46-50 46-50 40 4', o.phonesC, 8) + re(-52, -12, 22, 34, 9, vol(o.phonesC, 0.25)) + re(30, -12, 22, 34, 9, vol(o.phonesC, 0.25)));
  // the cat asleep on a pile of books
  s += g('translate(706 400)', soft(4, 2, 80, 8) + books(-62, 0, []) + re(-64, -22, 128, 22, 4, vol('#3d8fd6', 0.2)) + re(-58, -40, 118, 18, 4, vol(o.bookTop, 0.2)) + re(-64, -18, 4, 14, 0, '#fffaf0') + g('translate(0 -40) scale(.86)', napCat(o.cat)));
  return s;
}
function draw(o) {
  let s = room(o) + board(o) + shelfStuff(o) + desk(o);
  if (o.moth) s += g('translate(468 190) rotate(20) scale(.8)', butterfly('#c8a5f0'));
  return s + finish('#14123f', 0.36, '#ffe9a6', o.lampOn ? 0.16 : 0.02, 'cx=".3" cy=".75" r=".7"');
}
scene('desk', {
  title: 'Night Desk', level: 'Medium', count: 5, win: 'Top of the class!', shade: '#1f1a4a', page: ['#5a5aa8', '#3f3f88', '#2c2a66', '#1f1d4d'],
  defaults: { moon: true, ufo: true, antenna: true, cactus: true, note: '#fff3a6', photo: '#9fd4ec', mapX: true, drawn: '#f09a45', ticket: true, spine: '#8a63c9', clock: '#5cc4b0', time: [9, 0], trophy: true, piggy: '#ff9ac0', lampOn: true, lampC: '#e2504a', screen: '#e8628a', cup: '#5cc4b0', tick: true, eraser: true, phones: true, phonesC: '#ffc440', bookTop: '#e2504a', cat: '#f09a45', moth: true },
  draw,
  first: ['moon', 'trophy', 'tick', 'headphones', 'sticky note'],
  changes: [['moon', { moon: false }], ['saucer', { ufo: false }], ['antenna light', { antenna: false }], ['cactus', { cactus: false }], ['sticky note', { note: '#ff9ac0' }], ['dog photo', { photo: '#ffc6a0' }], ['map cross', { mapX: false }], ['cat drawing', { drawn: '#8e93a8' }], ['ticket', { ticket: false }], ['book spine', { spine: '#ff9a3c' }], ['clock', { clock: '#ffc440' }], ['clock time', { time: [6, 40] }], ['trophy', { trophy: false }], ['piggy bank', { piggy: '#8fc8f7' }], ['lamp', { lampC: '#3d8fd6' }], ['screen heart', { screen: '#4fae62' }], ['pencil pot', { cup: '#ffc440' }], ['tick', { tick: false }], ['eraser', { eraser: false }], ['no headphones', { phones: false }], ['headphones', { phonesC: '#e8628a' }], ['top book', { bookTop: '#4fae62' }], ['cat', { cat: '#8e93a8' }], ['moth', { moth: false }]],
});
})();

/* Sunset Station: a platform in real perspective */
(() => {
const F = 520, VX = 450, VY = 300, EYE = 1.7;                        // focal length, vanishing point, eye height in metres
const P = (X, Y, Z) => [VX + F * X / Z, VY + F * (EYE - Y) / Z];     // metres -> picture
// a prop drawn in centimetres, standing on the platform at X, Z
const stand = (X, Z, s, big = 1, flip = 1) => { const [x, y] = P(X, 0, Z), k = F / Z / 100 * big; return g(`translate(${n(x)} ${n(y)}) scale(${(k * flip).toFixed(3)} ${k.toFixed(3)})`, s); };
const DEFAULTS = {
  cloud: true, balloon: '#ee5d5a', birds: 3, spire: true, flagGap: -1, flagHue: -1,
  horn: true, dest: 'EXPRESS', driver: true, wiper: true, lampL: true, num: '12', badge: '#fff3d6', hook: true,
  time: [10, 9], clock: '#c9403f', sign: 'STATION', signBg: '#1f6f78', basket: '#ff6f8f', lit: true, box: '#ff7a5c', door: '#c9553f',
  cat: '#f09a45', bow: '#3d7fc4', chest: '#8a4f32', suit: '#2e9a94', sticker: true, upright: '#f0b840', umbrella: '#d8433f',
  dog: 1, collar: '#d8433f', pigeon: true, ticket: true, planter: '#b57bee', hat: true, cushion: '#e8a13a', flag: '#e2554f', lantern: true,
};
const IRON = '#1d4f53', IRON_L = '#3b7f7f', IRON_D = '#123338';

function sky(o) {
  let s = re(0, 0, 800, 600, 0, grad([[0, '#4fa9cf'], [0.2, '#8fcfdb'], [0.34, '#ffe6b5'], [0.47, '#ffbf86'], [0.6, '#f79f7c']]));
  s += ci(418, 232, 260, glow('#fff0b8', 0.95)) + ci(418, 232, 27, '#fffbe6');
  const cloud = (x, y, k, seed, a = 1) => {
    const r = rng(seed), b = []; for (let i = 0; i < 9; i++) { const t = (i / 8) * 2 - 1; b.push([t * 62, -14 * (1 - t * t) - r() * 14, 13 + (1 - t * t) * 15 + r() * 5]); }
    const base = grad([[0, '#ffffff'], [0.55, '#ffeeda'], [1, '#f6b9a3']]);
    return `<g transform="translate(${x} ${y}) scale(${k})" opacity="${a}">${b.map((c) => ci(...c, '#f3b9a6')).join('')}${re(-72, -13, 144, 20, 10, '#f3b9a6')}${b.map((c) => ci(c[0] - 2, c[1] - 4, c[2] * 0.9, base)).join('')}</g>`;
  };
  s += cloud(40, 62, 0.62, 5, 0.9) + cloud(330, 176, 0.42, 11, 0.8) + cloud(500, 116, 0.5, 23, 0.85);
  if (o.cloud) s += cloud(268, 124, 0.62, 8);
  // hot-air balloon
  const c = o.balloon, c2 = '#fff0cf';
  s += g('translate(112 100) scale(.92)', ln('M-13 27 -6 44M13 27 6 44', '#7a4b36', 1.4) + re(-7, 43, 14, 10, 3, vol('#a9683f'))
    + pa('M0-44C26-44 40-26 38-6 36 12 18 22 13 30H-13C-18 22-36 12-38-6-40-26-26-44 0-44Z', vol(c, 0.3))
    + pa('M0-44C13-44 20-26 19-6 18 12 9 22 6.500 30H-6.500C-9 22-18 12-19-6-20-26-13-44 0-44Z', vol(c2, 0.2)) + pa('M0-44C5-44 7-26 7-6 7 12 3 22 2 30H-2C-3 22-7 12-7-6-7-26-5-44 0-44Z', vol(c, 0.3))
    + pa('M-13 27H13V31H-13Z', dk(c, 0.35)) + pa('M-32-18C-30-32-18-40-9-42-22-34-28-24-28-8Z', '#fff', 'opacity=".35"'));
  const B = [[356, 112, 1], [384, 98, 0.8], [408, 120, 0.7]];
  for (let i = 0; i < o.birds; i++) s += g(`translate(${B[i][0]} ${B[i][1]}) scale(${B[i][2]})`, pa('M0 3C-5-7-13-9-20-5-12-5-5 0-1 7H1C5 0 12-5 20-5 13-9 5-7 0 3Z', '#3f4a63'));
  return s;
}

function land(o) {
  let s = pa('M0 262C60 232 130 250 190 238S300 214 360 244 470 226 540 242 700 210 800 240V420H0Z', grad([[0, '#c9a7b4'], [1, '#e9b79b']]));
  s += pa('M250 282C310 250 360 262 410 266S520 246 600 262 720 250 800 262V420H250Z', grad([[0, '#8fae92'], [0.3, '#b9b580']]));
  // little town
  const house = (x, y, w, h, wall, roof, lit) => re(x, y - h, w, h, 0, wall) + pa(`M${x - 3} ${y - h}L${x + w * 0.5} ${y - h - w * 0.55}L${x + w + 3} ${y - h}Z`, roof) + (lit ? re(x + w * 0.3, y - h * 0.7, w * 0.36, h * 0.32, 0.5, '#ffe08a') : '');
  s += house(334, 286, 20, 22, '#f7d9b0', '#b95a4a', 1) + house(392, 290, 18, 17, '#f3cfa6', '#a3525a', 1) + house(410, 290, 22, 24, '#fbe3bd', '#c4674b', 1) + house(474, 290, 20, 19, '#f7d9b0', '#a3525a', 1) + house(500, 290, 24, 26, '#fbe3bd', '#b95a4a', 1);
  if (o.spire) s += re(361, 226, 19, 62, 0, grad([[0, '#fbe3bd'], [1, '#e0a982']])) + pa('M358 227 370.500 186 383 227Z', '#4d7f88') + ln('M370.500 186V175M366.500 179h8', '#4d5a6a', 1.8) + ci(370.5, 239, 4.6, '#fffbe6') + ln('M370.500 239v-3M370.500 239h2', '#4d5a6a', 1) + re(366.5, 250, 8, 13, 4, '#8d6a6a');
  const r = rng(3);
  for (let i = 0; i < 34; i++) { const x = 436 + i * 6.4 + r() * 6, y = 291 - r() * 10 - (i > 12 ? 8 : 0), z = 8 + r() * 10; s += ci(x, y + 3, z, '#4c8064') + ci(x - 2, y - 1, z * 0.82, ['#6d9b62', '#86ab62', '#a6b862'][i % 3]); }
  for (let i = 0; i < 12; i++) s += ci(324 + i * 10, 294 - r() * 4, 7 + r() * 5, ['#6d9b62', '#86ab62'][i % 2]);
  return s;
}

function train(o) {
  // track bed
  let s = pa('M0 440H400L300 620H0Z', grad([[0, '#8a6a68'], [1, '#6b5563']]));
  const r = rng(77);
  for (let i = 0; i < 170; i++) { const y = 540 + r() * 62; s += el(r() * 300, y, 3 + r() * 4, 2 + r() * 2, ['#a08783', '#7b6570', '#c2a597', '#5d4a5a'][i % 4]); }
  for (const Z of [4.2, 4.75, 5.3]) { const a = P(-4.5, -0.88, Z), b = P(-1.35, -0.88, Z); s += re(a[0], a[1] - 2, b[0] - a[0], 12, 2, vol('#7d5240')); }
  for (const X of [-3.75, -2.15]) s += pa(pts([P(X - 0.06, -0.8, 5.4), P(X + 0.06, -0.8, 5.4), P(X + 0.06, -0.8, 4.1), P(X - 0.06, -0.8, 4.1)]), grad([[0, '#e6d3c4'], [1, '#948ca3']]));

  // carriages running into the distance
  const SX = -1.35, side = (z0, z1, y0, y1) => pts([P(SX, y1, z0), P(SX, y1, z1), P(SX, y0, z1), P(SX, y0, z0)]);
  s += pa(side(5.2, 40, -0.9, -0.35), '#3a2c45');
  s += pa(side(5.2, 40, -0.35, 2.35), grad([[0, '#8f2436'], [0.5, '#c94343'], [1, '#f08a5d']], 1, 0));
  s += pa(side(5.2, 40, 1.02, 2.35), grad([[0, '#d9ba92'], [0.5, '#f5dcae'], [1, '#ffedc0']], 1, 0));
  s += pa(side(5.2, 40, 0.94, 1.02), '#f2b544') + pa(side(5.2, 40, 2.26, 2.36), '#6f2436') + pa(side(5.2, 40, 0.1, 0.16), '#f2b544');
  for (let z = 5.75, i = 0; z < 24; z += 1.5, i++) {
    if (i % 5 === 1) { s += pa(side(z, z + 0.95, -0.3, 2.1), '#7d2034') + pa(side(z + 0.12, z + 0.83, -0.2, 2.0), grad([[0, '#b23a41'], [1, '#d9574c']], 1, 0)) + pa(side(z + 0.25, z + 0.7, 1.1, 1.85), '#ffe39a'); continue; }
    s += pa(side(z, z + 1.1, 1.12, 2.08), '#7d4a3c') + pa(side(z + 0.09, z + 1.01, 1.19, 2.01), grad([[0, '#ffd27a'], [1, '#fff0b8']]));
  }
  for (const z of [13.1, 21]) s += pa(side(z, z + 0.25, -0.35, 2.36), '#3a2c45');

  // cab front, 100 px to the metre
  const body = 'M-15 512V268C-15 200 58 172 150 172S315 200 315 268V512Z';
  if (o.horn) s += g('translate(150 172)', pa('M-20-4h34l9-5v16l-9-5h-34z', vol('#f2b544', 0.4)) + pa('M-10-13h26l8-4.500v14l-8-4.500h-26z', vol('#f2b544', 0.4)) + re(-14, -12, 5, 16, 1.5, '#8a5a2c'));
  s += re(-12, 500, 322, 64, 6, '#2f2439');
  s += pa(body, grad([[0, '#d94a45'], [0.55, '#cf3a3f'], [1, '#9b2638']]));
  s += pa('M-15 345C70 345 122 372 150 436 178 372 230 345 315 345V268C315 200 242 172 150 172S-15 200-15 268Z', grad([[0, '#fff1d0'], [0.6, '#f9ddae'], [1, '#e8bd8d']]));
  s += ln('M-15 345C70 345 122 372 150 436 178 372 230 345 315 345', '#f2b544', 7) + ln('M-15 342C70 342 122 369 150 432 178 369 230 342 315 342', '#ffe6a0', 1.8);
  s += ln('M-15 268C-15 200 58 174 150 174S315 200 315 268', '#8f2a38', 7) + ln('M-8 256C0 204 66 180 150 180', '#ffd9a0', 2, 'opacity=".8"');
  // destination board
  s += re(86, 186, 128, 27, 9, '#2b2438') + re(89, 189, 122, 21, 7, grad([[0, '#3c3350'], [1, '#231c30']])) + tx(150, 206, 17, '#ffc94f', o.dest, 'letter-spacing="1.5"');
  // windscreens
  const pane = (m) => {
    const d = 'M12 320V248C12 234 24 228 44 224L132 219Q141 219 141 228V320Q141 330 131 330H22Q12 330 12 320Z';
    return g(m ? 'translate(300 0) scale(-1 1)' : '', pa(d, '#2b2438', 'stroke="#2b2438" stroke-width="7" stroke-linejoin="round"') + pa(d, grad([[0, '#75b9c4'], [0.5, '#4d8d9e'], [1, '#356073']])) + `<path d="${d}" fill="${grad([[0, '#ffd27a', 0], [1, '#ffc56b', 0.75]])}"/>`);
  };
  s += pane(0) + pane(1);
  if (o.driver) s += g('translate(226 330)', pa('M-34 0C-34-20-20-28 0-28S34-20 34 0Z', vol('#31456e')) + pa('M-8-29h16l-8 14z', '#fff6e3') + pa('M-3-24h6l2 14-5 5-5-5z', '#d33f3f')
    + el(0, -45, 16, 18, vol('#eab48a', 0.2)) + ci(-16, -44, 4, '#dc9d75') + ci(16, -44, 4, '#dc9d75') + pa('M-17-51C-19-67-9-72 0-72S19-67 17-51Z', vol('#31456e')) + pa('M-20-51C-10-56 10-56 20-51 12-46-12-46-20-51Z', '#1f2c4c') + re(-5, -65, 10, 7, 2, '#f2b544')
    + ci(-6, -43, 2, '#2b2438') + ci(6, -43, 2, '#2b2438') + ln('M-5-34Q0-30 5-34', '#7a3d35', 2) + ci(-10, -37, 3, '#f0907a', 'opacity=".6"') + ci(10, -37, 3, '#f0907a', 'opacity=".6"'));
  s += pa('M26 326 62 226 88 224 50 326ZM64 326 100 223 108 222.500 73 326Z', '#fff', 'opacity=".3"') + pa('M262 326 282 262V242L252 326Z', '#fff', 'opacity=".28"');
  if (o.wiper) s += ln('M118 332 60 264', '#231c30', 4.5) + ln('M82 298 46 246', '#231c30', 3) + ci(118, 333, 6, '#4b4260');
  s += ln('M182 332 226 330', '#231c30', 4.5) + ci(182, 333, 6, '#4b4260');
  // handrails, lamps, number
  for (const x of [18, 282]) s += ln(`M${x} 366V476`, '#7e2133', 6) + ln(`M${x} 366V476`, '#ffd98a', 3.4) + ci(x, 364, 5, '#f2b544') + ci(x, 478, 5, '#f2b544');
  const lamp = (x, on) => (on ? ci(x, 420, 92, glow('#fff0b0', 0.85)) : '') + ci(x, 420, 33, '#6f1f30') + ci(x, 418, 31, grad([[0, '#fff3cf'], [0.5, '#d99a3c'], [1, '#8a5a2c']], 0.6, 1)) + ci(x, 419, 24, '#3a2c45')
    + ci(x, 419, 22, on ? grad([[0, '#ffffff'], [0.5, '#fff3b8'], [1, '#ffc94f']], 0, 0, true) : grad([[0, '#8d93a8'], [1, '#4d5068']])) + pa(`M${x - 14} 412a16 16 0 0 1 15-11l-3 6a13 13 0 0 0-8 8z`, '#fff', `opacity="${on ? 0.9 : 0.5}"`);
  s += lamp(66, o.lampL) + lamp(234, true);
  s += ci(150, 470, 29, '#7e2133') + ci(150, 468, 28, vol('#f2b544', 0.4)) + ci(150, 468, 22.5, o.badge) + tx(150, 477, 25, '#8f2436', o.num);
  s += pa(body, grad([[0, SHADE, 0.45], [0.14, SHADE, 0], [0.3, '#ffffff', 0.12], [0.55, '#ffffff', 0], [0.88, SHADE, 0.06], [1, SHADE, 0.4]], 1, 0));
  // buffers and cow-catcher
  s += re(-12, 506, 322, 17, 5, vol('#8a3040', 0.2)) + pa('M36 523H264L292 566H8Z', grad([[0, '#59486a'], [1, '#33273f']]));
  for (let i = 0; i < 12; i++) s += ln(`M${48 + i * 18.5} 526L${26 + i * 22.5} 563`, '#f2b544', 4.2);
  s += ln('M8 566H292', '#f2b544', 5);
  if (o.hook) s += ln('M150 514v15a9 9 0 1 0 9 9', '#241b2e', 8) + ln('M150 514v15a9 9 0 1 0 9 9', '#c9c3d3', 4.5);
  for (const x of [66, 234]) s += ci(x, 518, 18, '#33273f') + ci(x, 516, 17, grad([[0, '#f4ecf2'], [0.6, '#a9a3b3'], [1, '#6a6080']], 0.6, 1)) + ci(x - 4, 511, 6, '#fff', 'opacity=".6"');
  return s;
}

function platform() {
  const EDGE = -1.02, WALL = 3.4, q = (x0, x1, z0, z1) => pts([P(x0, 0, z0), P(x1, 0, z0), P(x1, 0, z1), P(x0, 0, z1)]);
  let s = pa(q(EDGE, 14, 2.7, 60), grad([[0, '#ffdca0'], [0.18, '#f3bf94'], [0.55, '#cf9d8d'], [1, '#a87f88']]));
  const r = rng(41);
  for (let z = 2.4, row = 0; z < 13; z += 0.62, row++) for (let x = -0.38 - (row % 2) * 0.31; x < WALL; x += 0.62) { const v = r(); if (v < 0.5) s += pa(q(Math.max(x, -0.38), Math.min(x + 0.62, WALL), z, z + 0.62), v < 0.25 ? '#ffe9c4' : '#7a4f69', `opacity="${n((v < 0.25 ? 0.2 : 0.13) * (0.5 + r() * 0.5) * 10) / 10}"`); }
  let lines = '';
  for (let z = 2.4, row = 0; z < 16; z += 0.62, row++) {
    const a = P(-0.38, 0, z), b = P(WALL, 0, z); lines += `<path d="M${n(a[0])} ${n(a[1])}H${n(b[0])}" stroke-width="${n(6 / z)}"/>`;
    if (z < 10) for (let x = -0.38 + 0.62 - (row % 2) * 0.31; x < WALL; x += 0.62) { const c = P(x, 0, z), d = P(x, 0, z + 0.62); lines += `<path d="M${n(c[0])} ${n(c[1])}L${n(d[0])} ${n(d[1])}" stroke-width="${n(6 / z)}"/>`; }
  }
  s += `<g stroke="#8a5a6c" stroke-opacity=".38">${lines}</g>`;
  // white coping and the yellow safety line
  s += pa(q(EDGE, -0.78, 2.7, 60), grad([[0, '#fff3d4'], [1, '#e2c3b4']])) + pa(q(-0.64, -0.42, 2.7, 60), grad([[0, '#ffe08a'], [1, '#eea532']]));
  for (let z = 2.8; z < 11; z += 0.8) { const a = P(EDGE, 0, z), b = P(-0.78, 0, z); s += ln(`M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`, '#b48a86', 5 / z); }
  for (let z = 2.75; z < 8; z += 0.13) for (const x of [-0.58, -0.48]) { const a = P(x, 0, z); s += el(a[0], a[1], 9 / z, 4.2 / z, '#ffd873'); }
  // low sun: a warm path of light, with long shadows from the posts
  s += pa(q(-1.02, 3.4, 2.7, 60), grad([[0, '#fff3c4', 0.85], [0.3, '#ffdf9a', 0.35], [1, '#ffdf9a', 0]], 0, 0, 'cx=".2" cy="0" r=".8"'));
  for (const z of [5.6, 8, 10.4, 12.8]) s += pa(pts([P(0.89, 0, z), P(1.01, 0, z), P(1.75, 0, z - 2.5), P(1.5, 0, z - 2.5)]), SHADE, 'opacity=".2"');
  return s;
}

function building(o) {
  const X = 3.4, w = (z0, z1, y0, y1) => pts([P(X, y1, z0), P(X, y1, z1), P(X, y0, z1), P(X, y0, z0)]);
  const arch = (z0, z1, y0, y1, rise) => { const a = [P(X, y0, z0), P(X, y1, z0)]; for (let i = 1; i < 12; i++) { const t = i / 12; a.push(P(X, y1 + Math.sin(t * Math.PI) * rise, z0 + (z1 - z0) * t)); } a.push(P(X, y1, z1), P(X, y0, z1)); return pts(a); };
  let s = pa(w(4.4, 17, 0, 3.7), grad([[0, '#ffe9b8'], [0.5, '#f7cf9a'], [1, '#dca587']], 1, 0));
  // brick skirting
  s += pa(w(4.4, 17, 0, 0.95), grad([[0, '#d9825f'], [1, '#a64f4b']], 1, 0));
  const r = rng(9);
  for (let y = 0.12, k = 0; y < 0.9; y += 0.135, k++) for (let z = 4.5 + (k % 2) * 0.17; z < 12; z += 0.34) if (r() < 0.62) s += pa(w(z, z + 0.31, y, y + 0.115), ['#e79a72', '#8f4048', '#c96a55'][Math.floor(r() * 3)], 'opacity=".55"');
  s += pa(w(4.4, 17, 0.93, 1.04), '#fff0cf') + pa(w(4.4, 17, 0.9, 0.94), '#8f5a55') + pa(w(4.4, 17, 0, 0.1), '#7a4550') + pa(w(4.4, 17, 3.05, 3.16), '#fff0cf') + pa(w(4.4, 17, 3.0, 3.05), '#c08a74');
  const lit = grad([[0, '#fff2b8'], [0.6, '#ffc964'], [1, '#f39a4c']]), dark = grad([[0, '#7aa9b4'], [1, '#3c5f74']]);
  const win = (z0, z1, on) => {
    let t = pa(arch(z0 - 0.12, z1 + 0.12, 1.12, 2.35, 0.48), '#fff3d6') + pa(arch(z0, z1, 1.2, 2.35, 0.38), '#1f5c62') + pa(arch(z0 + 0.07, z1 - 0.07, 1.27, 2.34, 0.31), on ? lit : dark);
    const m = (z0 + z1) / 2; t += pa(w(m - 0.03, m + 0.03, 1.2, 2.7), '#1f5c62') + pa(w(z0, z1, 2.0, 2.06), '#1f5c62');
    t += pa(pts([P(X, 2.34, z0 + 0.07), P(X, 2.34, z0 + 0.34), P(X, 1.7, z0 + 0.1), P(X, 1.27, z0 + 0.07)]), on ? '#fff6dc' : '#a9c3c6', 'opacity=".75"') + pa(pts([P(X, 2.34, z1 - 0.07), P(X, 2.34, z1 - 0.34), P(X, 1.7, z1 - 0.1), P(X, 1.27, z1 - 0.07)]), on ? '#fff6dc' : '#a9c3c6', 'opacity=".75"');
    return t + pa(w(z0 - 0.16, z1 + 0.16, 1.04, 1.13), '#e2b48f');
  };
  s += win(11.2, 12.5, true) + win(8.95, 10.25, true);
  // door
  s += pa(arch(7.1, 8.3, 0.02, 2.3, 0.42), '#fff3d6') + pa(arch(7.2, 8.2, 0.02, 2.28, 0.34), dk(o.door, 0.4)) + pa(w(7.26, 8.14, 0.04, 2.1), o.door) + pa(arch(7.3, 8.1, 2.18, 2.3, 0.26), lit);
  s += pa(w(7.36, 7.64, 1.1, 1.95), '#ffd98a') + pa(w(7.76, 8.04, 1.1, 1.95), '#ffd98a') + pa(w(7.36, 7.64, 0.2, 0.9), dk(o.door, 0.2)) + pa(w(7.76, 8.04, 0.2, 0.9), dk(o.door, 0.2)) + pa(w(7.68, 7.72, 0.04, 2.1), dk(o.door, 0.45));
  s += win(5.35, 6.55, o.lit);
  if (o.lit) s += `<g opacity=".5">${ci(744, 290, 80, glow('#ffe08a', 0.5))}</g>`;
  // window box
  s += pa(w(5.25, 6.65, 0.98, 1.2), '#2b6f70');
  { const a = P(X, 1.28, 5.95); s += foliage(51, 60, a[0], a[1], 34, 11, 6, GREEN) + blooms(52, 9, a[0], a[1] - 4, 33, 10, 6.4, o.box); }
  // wall lantern
  if (o.lantern) { const [x, y] = P(3.15, 2.35, 6.85); s += ci(x, y, 46, glow('#ffe08a', 0.9)) + ln(`M${n(x + 18)} ${n(y - 20)}q-10-12-18-4`, IRON, 4) + g(`translate(${n(x)} ${n(y)})`, pa('M-9-13h18l-3 24h-12z', IRON_D) + pa('M-6-10h12l-2 18h-8z', '#fff0a8') + pa('M-12-12 0-22 12-12Z', IRON) + ci(0, -23, 2.5, '#f2b544') + re(-6, 10, 12, 4, 1.5, IRON)); }
  return s;
}

function canopy() {
  const E = 0.5, W = 3.4, Yx = (x) => 3.25 + (x - E) / (W - E) * 0.5, p = (x, z) => P(x, Yx(x), z);
  let s = pa(pts([p(E, 2.2), p(W, 2.2), p(W, 18), p(E, 18)]), grad([[0, '#8fd0d4'], [0.5, '#c8e6d4'], [1, '#ffe9b5']]));
  const cols = [E, 1.22, 1.95, 2.67, W], r = rng(12);
  for (let z = 2.2; z < 17; z += 1) for (let i = 0; i < 4; i++) s += pa(pts([p(cols[i], z), p(cols[i + 1], z), p(cols[i + 1], z + 1), p(cols[i], z + 1)]), ['#ffffff', '#4fa9b5', '#fff2c4'][Math.floor(r() * 3)], `opacity="${n((0.1 + r() * 0.22) * 10) / 10}"`);
  for (const x of cols) s += pa(pts([p(x - 0.03, 2.2), p(x + 0.03, 2.2), p(x + 0.03, 18), p(x - 0.03, 18)]), IRON);
  for (let z = 2.2; z < 18; z += 1) { const a = p(E, z), b = p(W, z), k = F / z * 0.07; s += pa(`M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}v${n(k)}L${n(a[0])} ${n(a[1] + k)}Z`, z % 2 < 1 ? IRON : IRON_D); s += ln(`M${n(a[0])} ${n(a[1] + k)}L${n(b[0])} ${n(b[1] + k)}`, IRON_L, k * 0.14); }
  return s;
}

function posts(list) {
  let s = '';
  for (const z of list) {
    const k = F / z, [x, y] = P(0.95, 0, z), top = P(0.95, 3.3, z)[1], m = grad([[0, '#6fb0a6'], [0.3, IRON_L], [1, IRON_D]], 1, 0);
    const u = (v) => n(v * k);
    s += re(x - 0.055 * k, top, 0.11 * k, y - top, 0, m) + re(x - 0.13 * k, y - 0.42 * k, 0.26 * k, 0.42 * k, u(0.03), m) + re(x - 0.17 * k, y - 0.1 * k, 0.34 * k, 0.1 * k, u(0.02), m) + re(x - 0.1 * k, y - 0.52 * k, 0.2 * k, 0.07 * k, u(0.03), '#f2b544');
    s += re(x - 0.12 * k, top + 0.72 * k, 0.24 * k, 0.09 * k, u(0.03), '#f2b544') + re(x - 0.09 * k, top + 0.64 * k, 0.18 * k, 0.07 * k, u(0.03), m);
    for (const d of [-1, 1]) s += ln(`M${n(x)} ${n(top + 0.68 * k)}C${n(x + d * 0.04 * k)} ${n(top + 0.3 * k)} ${n(x + d * 0.2 * k)} ${n(top + 0.1 * k)} ${n(x + d * 0.46 * k)} ${n(top + 0.04 * k)}`, IRON, 0.06 * k) + ci(x + d * 0.15 * k, top + 0.17 * k, 0.09 * k, 'none', `stroke="${IRON}" stroke-width="${n(0.045 * k)}"`);
  }
  return s;
}

function valance() {
  let s = ''; const X = 0.48;
  for (let z = 17.8; z > 2.3; z -= 0.2) { const a = P(X, 3.3, z), b = P(X, 3.3, z - 0.2), c = P(X, 3.06, z - 0.2), m = P(X, 2.96, z - 0.1), d = P(X, 3.06, z); s += pa(pts([a, b, c, m, d]), Math.round(z * 5) % 2 ? '#fff0cf' : '#c9463f'); }
  s += pa(pts([P(X, 3.36, 2.2), P(X, 3.36, 18), P(X, 3.26, 18), P(X, 3.26, 2.2)]), IRON);
  for (let z = 15; z > 2.8; z -= 0.8) { const a = P(X, 2.84, z), k = F / z; s += ci(a[0], a[1], 0.26 * k, glow('#fff0a8', 0.9)) + ci(a[0], a[1], 0.05 * k, '#fffbe0') + re(a[0] - 0.022 * k, a[1] - 0.09 * k, 0.044 * k, 0.05 * k, 0, IRON_D); }
  return s;
}

function hanging(o) {
  // clock on a bracket
  let s = ln('M538 160H487V176', IRON, 6) + ln('M538 186C516 186 508 176 506 162', IRON, 4) + g('translate(487 208)', ci(0, 2, 36, IRON_D) + ci(0, 0, 35, vol(o.clock, 0.35)) + ci(0, 0, 28.5, dk(o.clock, 0.4)) + ci(0, 0, 27.5, grad([[0, '#ffffff'], [1, '#ffe9c4']]))
    + Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30})" d="M0-24v${i % 3 ? 3 : 6}" stroke="#2b3440" stroke-width="${i % 3 ? 1.8 : 3}" stroke-linecap="round"/>`).join('')
    + `<path transform="rotate(${(o.time[0] + o.time[1] / 60) * 30})" d="M0 3V-12" stroke="#2b3440" stroke-width="4" stroke-linecap="round"/><path transform="rotate(${o.time[1] * 6})" d="M0 4V-18" stroke="#2b3440" stroke-width="3" stroke-linecap="round"/>` + ci(0, 0, 3, '#d33f3f') + pa('M-21-13A25 25 0 0 1 2-25 30 30 0 0 0-21-13Z', '#fff', 'opacity=".9"') + pa('M-7-36 0-46 7-36Z', '#f2b544') + pa('M-6 36h12l-6 8z', '#f2b544'));
  // station sign
  s += ln('M612 108V152M744 108V152', IRON_D, 4) + re(584, 152, 190, 54, 13, SHADE, 'opacity=".28" transform="translate(5 7)"') + re(583, 149, 190, 54, 13, '#fff3d6') + re(588, 154, 180, 44, 9, vol(o.signBg, 0.18)) + re(592, 158, 172, 36, 6, 'none', 'stroke="#ffe6a8" stroke-width="1.8"') + tx(679, 187, 31, '#fff8e6', o.sign, 'letter-spacing="2.5"');
  for (const x of [612, 744]) s += ci(x, 151, 5, '#f2b544');
  return s;
}
function basket(o) {
  return g('translate(553 78)', ln('M0-80V-30M0-30-34 6M0-30 34 6M0-30V0', IRON_D, 2.4) + pa('M-38 4H38C36 30 20 42 0 42S-36 30-38 4Z', vol('#9a5f3c', 0.3)) + ln('M-35 14H35M-30 25H30M-19 35H19', '#6f3f30', 2, 'opacity=".5"')
    + foliage(61, 90, 0, 4, 46, 19, 9, GREEN) + foliage(62, 16, -34, 26, 9, 22, 7, GREEN.slice(1)) + foliage(63, 16, 35, 22, 9, 20, 7, GREEN.slice(1)) + blooms(64, 13, 0, -2, 46, 18, 10.5, o.basket));
}

/* ---------- people, animals, luggage (centimetres, feet at 0,0) ---------- */
function conductor(o) {
  const c = '#2f4a7c';
  return ground(46, 9, 0.5, 14) + el(-10, -4, 11, 6, '#2b2438') + el(11, -4, 11, 6, '#2b2438') + re(-18, -52, 16, 48, 4, '#26355c') + re(3, -52, 16, 48, 4, '#22304f')
    + ln('M-22-126C-34-112-38-98-34-84', c, 14) + ci(-33, -78, 7, '#e8ae85') + pa('M-38-74h12l2 22h-16z', '#f2b544') + pa('M-36-70h8l2 14h-12z', '#fffbd6') + ln('M-38-76q6-8 12 0', '#8a5a2c', 2) + ci(-32, -62, 26, glow('#ffe98a', 0.7))
    + pa('M-19-140C-31-134-31-76-29-44Q0-36 29-44C31-76 31-134 19-140Z', vol(c, 0.22)) + pa('M-9-141H9L0-116Z', '#fff6e3') + pa('M-3-138h6l2 16-5 6-5-6z', '#d33f3f') + ln('M0-114V-42', dk(c, 0.45), 1.6) + [-104, -88, -72].map((y) => ci(-7, y, 2.7, '#ffd26a') + ci(8, y, 2.7, '#ffd26a')).join('') + re(-29, -66, 58, 5, 1, '#22304f')
    + ln('M50-178 74-206', '#8a5a2c', 3.5) + pa('M72-206C86-222 100-200 118-214L106-178C90-166 76-184 60-190Z', vol(o.flag, 0.3)) + ln('M20-130C36-134 44-152 49-172', c, 14) + ci(50, -177, 7.5, '#e8ae85')
    + re(-6, -148, 12, 12, 4, '#d99a72') + el(0, -160, 16, 17.5, vol('#f0bd94', 0.18)) + ci(-16, -158, 4, '#e0a37c') + ci(16, -158, 4, '#e0a37c') + ln('M-15-152C-16-168-16-166-15-166M15-152C16-168 16-166 15-166', '#e9e2dc', 5)
    + pa('M-18-166C-25-184-12-188 0-188S25-184 18-166Z', vol(c, 0.25)) + re(-18, -172, 36, 6, 2, '#d33f3f') + pa('M-21-166C-8-171 8-171 21-166 12-160-12-160-21-166Z', '#1b2543') + ci(0, -178, 4, '#ffd26a')
    + ci(-6, -158, 2, '#2b2438') + ci(6, -158, 2, '#2b2438') + pa('M0-153C-5-157-13-153-14-147-8-149-3-148 0-150 3-148 8-149 14-147 13-153 5-157 0-153Z', '#f6f0ea') + ci(0, -154, 2.6, '#e0936f') + ci(-11, -153, 3, '#f08a72', 'opacity=".5"') + ci(11, -153, 3, '#f08a72', 'opacity=".5"');
}
function suitcase(x, y, w, h, c, opt = {}) {
  const b = '#f2b544';
  let s = (opt.handle === false ? '' : ln(`M${x + w / 2 - 9} ${y}v-5q0-3 3-3h12q3 0 3 3v5`, dk(c, 0.45), 3.6)) + re(x, y, w, h, 5, vol(c, 0.22)) + re(x + 1.5, y + 1.2, w - 3, 3, 1.5, li(c, 0.5), 'opacity=".7"') + ln(`M${x + 1} ${y + h * 0.36}H${x + w - 1}`, dk(c, 0.45), 1.5);
  if (opt.straps) for (const t of [0.2, 0.74]) s += re(x + w * t, y - 0.5, 6, h + 0.5, 1, dk(c, 0.42)) + re(x + w * t - 1, y + h * 0.3, 8, 7, 1.5, b) + re(x + w * t + 1.4, y + h * 0.3 + 2, 3.2, 3, 0.5, dk(c, 0.42));
  for (const [cx, cy, a] of [[x, y, 0], [x + w, y, 90], [x + w, y + h, 180], [x, y + h, 270]]) s += `<path transform="translate(${cx} ${cy}) rotate(${a})" d="M0 5Q0 0 5 0H11Q10 10 0 11Z" fill="${b}"/>`;
  if (opt.clasp) s += re(x + w / 2 - 6, y + h * 0.36 - 4, 12, 9, 2, '#8a5a2c') + re(x + w / 2 - 5, y + h * 0.36 - 4, 10, 8, 2, b) + ci(x + w / 2, y + h * 0.36, 1.6, '#5a3a24');
  return s;
}
function bench(o) {
  const wood = ['#d98d4f', '#cb7c46', '#be6f40'];
  let s = ground(86, 9, 0.45, 8);
  for (const x of [-62, 62]) s += ln(`M${x} 0C${x - 4}-18 ${x + 4}-24 ${x}-44V-90`, IRON_D, 6.5) + ln(`M${x - 1.5} 0C${x - 5.5}-18 ${x + 2.5}-24 ${x - 1.5}-44V-90`, IRON_L, 2.4);
  wood.forEach((c, i) => { s += re(-74, -94 + i * 13, 148, 10.5, 3.5, vol(c, 0.25)) + re(-71, -93 + i * 13, 142, 2.2, 1, '#ffd9a0', 'opacity=".6"'); });
  s += re(-30, -82, 34, 34, 8, vol(o.cushion, 0.28), 'transform="rotate(-7 -13 -65)"') + ci(-13, -65, 3, dk(o.cushion, 0.3));
  s += re(-77, -52, 154, 9, 3.5, vol('#dd9555', 0.25)) + re(-77, -44, 154, 8, 3, vol('#a95f3a', 0.2));
  for (const x of [-62, 62]) s += ln(`M${x}-64q${x < 0 ? -14 : 14} 2 ${x < 0 ? -12 : 12} 16`, IRON, 6) + ci(x, -20, 5, 'none', `stroke="${IRON}" stroke-width="3"`);
  if (o.hat) s += el(38, -54, 25, 5.5, '#b98a4f') + el(38, -56, 25, 5.5, vol('#f3d08a', 0.2)) + pa('M24-56C23-74 30-76 38-74S53-74 52-56Q38-51 24-56Z', vol('#f3d08a', 0.2)) + pa('M24-61Q38-56 52-61V-56Q38-51 24-56Z', '#d8433f');
  return s;
}
function luggage(o) {
  let s = ground(86, 11, 0.5, 14);
  // upright case
  s += g('translate(-62 0)', suitcase(-22, -66, 40, 64, o.upright, {}) + [-12, -2, 8].map((x) => ln(`M${x}-40V-8`, dk(o.upright, 0.3), 1.6, 'opacity=".6"')).join('') + ci(-14, -1, 3.4, '#2b2438') + ci(10, -1, 3.4, '#2b2438'));
  s += suitcase(-40, -46, 100, 46, o.chest, { straps: 1, clasp: 1, handle: false }) + suitcase(-30, -80, 80, 34, o.suit, {});
  if (o.sticker) s += g('translate(32 -59) rotate(-10)', ci(0, 0, 9, '#fff6e3') + ci(0, 0, 7.5, '#ee6a5b') + pa('M0-5.500 1.700-1.800 5.500-1.400 2.700 1.300 3.500 5.200 0 3.200-3.500 5.200-2.700 1.300-5.500-1.400-1.700-1.800Z', '#fff6e3'));
  s += g('translate(-12 -59) rotate(6)', re(-10, -6, 20, 12, 1.5, '#fff6e3') + re(-8.5, -4.5, 17, 9, 1, '#7cc7d4') + pa('M-8.500 4.500-2-2 2 1.500 5-1.500 8.500 2V4.500Z', '#3f8f6c') + ci(4.5, -2, 1.6, '#ffd26a'));
  s += g('translate(8 -80) scale(.94)', cat({ c: o.cat, bow: o.bow }));
  if (o.umbrella) s += g('translate(74 0) rotate(-11)', ln('M0-6V-92', '#6a4030', 3.4) + ln('M0-90c0-12 13-12 13-2', '#a9683f', 5) + pa('M-8.500-74C-9-40-4-14 0-3 4-14 9-40 8.500-74Q0-80-8.500-74Z', vol(o.umbrella, 0.3)) + ln('M-2.500-75C-4-42-2-20 0-5M3-75C5-42 3-20 0-5', dk(o.umbrella, 0.35), 1.2) + re(-7.5, -46, 15, 4.5, 2, '#f2b544', 'transform="rotate(-6)"'));
  return s;
}
const pigeon = (c) => ground(15, 3, 0.4, 3) + ln('M-2-6V0M3-6V0', '#e8776f', 2) + pa('M-24-13C-14-10-12-24 0-25 9-25 10-30 10-34 10-41 21-42 22-34 23-24 18-6 3-5-6-4-16-8-24-13Z', vol(c, 0.25)) + pa('M-18-13C-8-14-6-20 3-20 8-19 6-9-2-8-8-8-14-10-18-13Z', dk(c, 0.22)) + ln('M-13-11-2-12', '#2f3a56', 1.8) + pa('M10-30Q16-25 22-29L21-23Q15-20 10-24Z', '#58a58f') + ci(17, -35.500, 1.7, '#2b2438') + pa('M21.500-36 27-33.500 21.500-32.500Z', '#f2b544');
function planter(o) {
  return ground(46, 8, 0.5, 4) + pa('M-34-44H34L28 0Q0 5-28 0Z', vol('#b9653f', 0.25)) + pa('M-33-36Q0-29 33-36L32-29Q0-22-32-29ZM-30-14Q0-7 30-14L29-8Q0-1-29-8Z', IRON) + ln('M-12-42-10 1M12-42 10 1', '#7d3f35', 1.6, 'opacity=".6"') + foliage(71, 110, 0, -58, 42, 24, 9, GREEN) + foliage(72, 12, -32, -40, 8, 12, 7, GREEN.slice(1)) + blooms(73, 13, 0, -66, 40, 21, 9.5, o.planter) + blooms(74, 5, 2, -58, 24, 12, 7, '#fff3d6');
}

function bunting(o) {
  const C = ['#ee5d5a', '#f7c04a', '#3fa69b', '#fff3d6', '#5b8fd6'], A = [-12, -4], B = [552, -14], sag = 84;
  const at = (t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t + sag * 4 * t * (1 - t) * 0.62];
  let s = '', line = 'M' + A;
  for (let i = 1; i <= 24; i++) line += 'L' + at(i / 24).map(n);
  for (let i = 0; i < 15; i++) {
    if (i === o.flagGap) continue;
    const a = at((i + 0.14) / 15), b = at((i + 0.86) / 15), c = i === o.flagHue ? '#a06be0' : C[i % 5], m = [(a[0] + b[0]) / 2 - 1, (a[1] + b[1]) / 2 + 33];
    s += pa(pts([a, b, m]), vol(c, 0.2)) + pa(pts([a, [a[0] + (b[0] - a[0]) * 0.4, a[1] + (b[1] - a[1]) * 0.4], m]), '#fff', 'opacity=".2"');
  }
  return s + ln(line, '#7a4b36', 2.2);
}

function draw(o) {
  let s = sky(o) + land(o) + bunting(o) + train(o) + platform() + building(o) + canopy() + posts([12.8, 10.4, 8]);
  s += valance() + stand(-0.12, 7.4, conductor(o)) + posts([5.6]) + hanging(o) + basket(o);
  s += stand(2.12, 4.6, bench(o)) + stand(0.71, 3.95, luggage(o));
  s += stand(-0.12, 4.35, pigeon('#9aa4bd'), 1.15) + (o.pigeon ? stand(-0.36, 3.75, pigeon('#c3b3c4'), 1.15, -1) : '');
  if (o.ticket) s += g('translate(452 572) rotate(-14)', re(-21, -9, 44, 20, 3, SHADE, 'opacity=".3"') + re(-23, -12, 44, 20, 3, vol('#ffdc82', 0.3)) + ln('M9-11V7', '#a9683f', 1.4, 'stroke-dasharray="2.5 3"') + ln('M-17-6H2M-17-1H-2M-17 4H0', '#a9683f', 1.8) + ci(15, -2, 3, '#d33f3f'));
  s += stand(1.51, 3.3, dog({ collar: o.collar }), 0.9, o.dog) + g('translate(772 603) scale(1.36)', planter(o));
  // evening light over everything
  s += `<g pointer-events="none">${pa('M418 232 120 600H300ZM418 232 380 600H520ZM418 232 640 600H760Z', grad([[0, '#fff3c4', 0.34], [0.7, '#fff3c4', 0.05], [1, '#fff3c4', 0]]))}${re(0, 0, 800, 600, 0, grad([[0, '#ffd98a', 0.2], [0.5, '#ffb37a', 0.05], [1, '#ffb37a', 0]], 0, 0, 'cx=".52" cy=".4" r=".6"'))}${re(0, 0, 800, 600, 0, grad([[0.62, '#3a1f52', 0], [1, '#3a1f52', 0.3]], 0, 0, 'cx=".5" cy=".46" r=".78"'))}</g>`;
  return s;
}

scene('station', {
  title: 'Sunset Station', level: 'Medium', count: 5, win: 'All aboard!', shade: '#4a2b55', page: ['#2c6a70', '#1b4a53', '#12313a', '#0c232b'],
  defaults: DEFAULTS, draw,
  first: ['balloon', 'headlamp', 'cat', 'straw hat', 'pigeon'],
  changes: [
  ['cloud', { cloud: false }], ['balloon', { balloon: '#4a86d8' }], ['birds', { birds: 1 }], ['spire', { spire: false }],
  ['bunting gap', { flagGap: 5 }], ['bunting colour', { flagHue: 8 }],
  ['horn', { horn: false }], ['destination', { dest: 'COASTAL' }], ['driver', { driver: false }], ['wiper', { wiper: false }], ['headlamp', { lampL: false }, [66, 420, 47, 47]], ['number', { num: '21' }], ['hook', { hook: false }],
  ['clock time', { time: [4, 41] }], ['clock rim', { clock: '#3a78b8' }], ['sign', { signBg: '#8f3d5c' }], ['basket', { basket: '#ffc23d' }],
  ['window', { lit: false }], ['window box', { box: '#6f9cf0' }], ['door', { door: '#3d8f6b' }], ['lantern', { lantern: false }],
  ['cat', { cat: '#8e93a8' }], ['bow', { bow: null }], ['teal case', { suit: '#7d5bb0' }], ['sticker', { sticker: false }], ['yellow case', { upright: '#e2698a' }], ['umbrella', { umbrella: null }],
  ['dog turns', { dog: -1 }], ['dog collar', { collar: '#3d7fc4' }], ['pigeon', { pigeon: false }], ['ticket', { ticket: false }], ['planter', { planter: '#ffb03a' }], ['straw hat', { hat: false }], ['cushion', { cushion: '#4fa9a0' }], ['guard flag', { flag: '#3d6fc4' }],
],
});
})();

/* Toy Shop: three shelves of toys, a plane on a string, the cat on the counter and the dog by the toy box */
(() => {
const WOOD = '#b9774a';
const shelf = (y) => re(18, y, 512, 12, 3, vol(WOOD, 0.2)) + re(18, y + 12, 512, 7, 0, SHADE, 'opacity=".16"') + [56, 478].map((x) => pa(`M${x} ${y + 12}H${x + 14}V${y + 36}Z`, dk(WOOD, 0.15))).join('');
const blk = (x, y, s, c, t) => g(`translate(${x} ${y}) scale(${s})`, re(0, -30, 30, 30, 4, vol(c, 0.22)) + re(4, -26, 22, 22, 3, li(c, 0.25)) + tx(15, -8, 18, dk(c, 0.45), t));

function wall(o) {
  let s = re(0, 0, 800, 440, 0, grad([[0, '#ffe7bf'], [1, '#f6cf98']])) + many(20, (i) => re(i * 40 + 13, 0, 14, 440, 0, '#ffdba6', 'opacity=".75"'));
  s += re(0, 424, 800, 18, 0, vol('#c98a55', 0.2));
  // a garland of paper stars
  s += ln('M0 20Q270 76 540 20', '#9a6a4a', 2);
  for (let i = 0; i < 9; i++) {
    if (i === 6 && !o.starX) continue;
    const t = (i + 0.5) / 9, x = 540 * t, y = 20 + 112 * t * (1 - t);
    s += ln(`M${n(x)} ${n(y)}v5`, '#9a6a4a', 1.4) + star(x, y + 17, 11, i === 3 ? o.starC : ['#ff7d7d', '#5cc4b0', '#8fc8f7', '#ffc440', '#c8a5f0'][i % 5]);
  }
  // a plane on a string
  s += ln('M446 0V70', '#9a6a4a', 1.4) + g('translate(446 82)', pa('M-28-6-40-26H-30L-16-6Z', vol(dk(o.plane, 0.1), 0.2)) + el(-2, 6, 14, 22, dk(o.plane, 0.25), 'transform="rotate(70 -2 6)"') + el(0, 0, 36, 11, vol(o.plane, 0.24)) + ci(36, 0, 5, '#fff3e0') + el(42, 0, 3, 15, '#5b4a66') + many(3, (i) => ci(-14 + i * 11, -2, 3.2, '#bff3ff')) + el(0, 4, 14, 4, li(o.plane, 0.3)));
  return s;
}

/* ---------- top shelf ---------- */
const teddy = (o) => { const c = '#c98a55', l = '#f3d0a0'; return g('translate(72 180)', soft(2, 0, 32, 4) + ci(-17, -7, 9.5, vol(c)) + ci(17, -7, 9.5, vol(c)) + el(0, -26, 20, 22, vol(c, 0.25)) + el(0, -22, 11, 12, l)
  + el(-21, -32, 7, 13, vol(c), 'transform="rotate(25 -21 -32)"') + el(21, -32, 7, 13, vol(c), 'transform="rotate(-25 21 -32)"') + ci(-17, -6, 5, l) + ci(17, -6, 5, l)
  + ci(-14, -70, 7, c) + ci(14, -70, 7, c) + ci(-14, -70, 3.6, l) + ci(14, -70, 3.6, l) + ci(0, -58, 17, vol(c, 0.25)) + el(0, -51, 8, 6, l) + el(0, -54, 3.2, 2.4, INK) + ci(-6.5, -61, 2.2, INK) + ci(6.5, -61, 2.2, INK)
  + (o.patch ? re(-7, -30, 14, 14, 2, '#ff9ac0') + ln('M-7-30l3 3M7-30l-3 3M-7-16l3-3M7-16l-3-3', '#c0506a', 1.2) : '') + g('translate(0 -42) scale(.9)', bowTie(0, o.teddyBow))); };
const robot = (o) => g('translate(160 180)', soft(2, 0, 32, 4) + re(-16, -16, 12, 16, 3, vol('#6f8fa8')) + re(4, -16, 12, 16, 3, vol('#6f8fa8')) + re(-30, -46, 8, 24, 4, vol('#8fb8d0')) + re(22, -46, 8, 24, 4, vol('#8fb8d0'))
  + re(-22, -52, 44, 38, 7, vol('#a9cce0', 0.2)) + ci(-8, -33, 9, vol(o.dial, 0.25)) + ln('M-8-33l4-5', INK, 2) + re(5, -45, 11, 5, 2, '#e2504a') + re(5, -36, 11, 5, 2, '#4fae62') + re(5, -27, 11, 5, 2, '#ffc440')
  + re(-6, -56, 12, 5, 2, '#6f8fa8') + re(-18, -80, 36, 26, 7, vol('#a9cce0', 0.2)) + ci(-8, -68, 5, '#2b3a4a') + ci(8, -68, 5, '#2b3a4a') + ci(-7, -70, 2.2, '#bff3ff') + ci(9, -70, 2.2, '#bff3ff') + re(-8, -61, 16, 3, 1.5, '#6f8fa8')
  + (o.antenna ? ln('M0-80V-91', '#6f8fa8', 3) + ci(0, -96, 7, vol('#ff6f6f', 0.3)) : ''));
const jack = (o) => g('translate(246 180)', soft(2, 0, 32, 4) + pa('M-24-40-42-52-36-60-18-46Z', vol('#3d8fd6')) + re(-24, -40, 48, 40, 4, vol('#5cc4b0', 0.2)) + star(0, -20, 10, '#ffc440')
  + ln('M0-40l-8-4 16-5-16-5 16-5-8-3', '#9aa4bd', 2.6) + el(0, -58, 15, 4.5, '#fff3e0') + ci(0, -70, 13, vol('#ffe0c4', 0.2)) + ci(0, -67, 4, '#e2504a') + ci(-6, -73, 2, INK) + ci(6, -73, 2, INK) + ln('M-6-62Q0-58 6-62', INK, 1.6)
  + pa('M-12-80 1-106 12-80Z', vol(o.jackHat, 0.25)) + ci(1, -107, 4, '#fff3b0'));
const rings = (o) => g('translate(320 180)', soft(2, 0, 30, 4) + el(0, -5, 26, 6, vol('#c98a55')) + re(-3, -68, 6, 62, 3, '#e0a468')
  + [[24, '#e2504a'], [20, '#ff9a3c'], [16, o.ring], [12, '#3d8fd6']].map(([w, c], i) => el(0, -16 - i * 12, w, 7, vol(c, 0.25))).join('') + (o.ringTop ? ci(0, -65, 8, vol('#ffc440', 0.25)) : ''));
const doll = (x, h, c) => g(`translate(${x} 180) scale(${n(h / 56 * 100) / 100})`, soft(1, 0, 18, 3) + pa('M0-56C12-56 16-46 14-36 22-26 22-8 18 0H-18C-22-8-22-26-14-36-16-46-12-56 0-56Z', vol(c, 0.25))
  + ci(0, -42, 10, '#ffe7cf') + pa('M-10-44C-10-52 10-52 10-44 6-48-6-48-10-44Z', dk(c, 0.35)) + ci(-4, -42, 1.6, INK) + ci(4, -42, 1.6, INK) + ci(-6, -38, 2, '#ff9ac0') + ci(6, -38, 2, '#ff9ac0') + el(0, -15, 11, 12, '#fff3e0') + bloom(0, -15, 6, dk(c, 0.05)));
const rocket = (o) => g('translate(496 180)', soft(2, 0, 26, 4) + pa('M-11-14-24 0-22-24-11-36Z', vol(o.fin, 0.2)) + pa('M11-14 24 0 22-24 11-36Z', vol(o.fin, 0.2)) + pa('M0-80C14-66 14-36 12-6H-12C-14-36-14-66 0-80Z', vol('#eef2f8', 0.2))
  + pa('M0-80C6-74 9-68 10-62H-10C-9-68-6-74 0-80Z', '#e2504a') + ci(0, -44, 7.5, '#5b8fd6') + ci(0, -44, 5, '#bff3ff') + re(-12, -12, 24, 5, 2, '#9aa4bd') + pa('M-7-7H7L4 0H-4Z', '#ffc440'));

/* ---------- middle shelf ---------- */
const duck = (x, c) => g(`translate(${x} 290)`, soft(2, 0, 20, 3) + el(0, -12, 17, 11, vol(c, 0.22)) + pa('M-15-14C-22-22-19-27-13-21Z', vol(c)) + ci(8, -27, 9.5, vol(c, 0.22)) + pa('M16-29 25-25 16-22Z', '#ff8a3c') + ci(10, -29, 1.8, INK) + el(-2, -12, 8, 5, dk(c, 0.12)));
const drum = (o) => g('translate(264 290)', soft(2, 0, 30, 4) + re(-24, -40, 48, 38, 3, vol(o.drum, 0.22)) + ln('M-24-36-12-6 0-36 12-6 24-36', '#fff3e0', 2.4) + el(0, -2, 24, 5, vol('#ffc440')) + el(0, -40, 24, 7, '#ffc440') + el(0, -41, 21, 5.5, '#fff6e6')
  + (o.sticks ? ln('M-22-62 8-44M22-62-8-44', '#c98a55', 3.6) + ci(-22, -62, 4.5, '#e2504a') + ci(22, -62, 4.5, '#e2504a') : ''));
const xylo = (o) => g('translate(348 290)', soft(2, 0, 46, 4) + pa('M-46-8H46L40-2H-40Z', '#a8693f') + ['#e2504a', '#ff9a3c', '#ffd23f', o.xylo, '#3d8fd6', '#8a63c9'].map((c, i) => re(-42 + i * 14, -48 + i * 4, 12, 40 - i * 4, 3, vol(c, 0.2)) + ci(-36 + i * 14, -43 + i * 4, 1.6, '#fff3e0') + ci(-36 + i * 14, -13, 1.6, '#fff3e0')).join('')
  + ln('M30-2 50-20', '#c98a55', 2.6) + ci(51, -21, 4.5, '#e2504a'));
const spin = (o) => g('translate(430 290)', soft(2, 0, 20, 3) + clip('M0 0C-6-6-24-18-24-30-24-40-12-46 0-46S24-40 24-30C24-18 6-6 0 0Z', pa('M0 0C-6-6-24-18-24-30-24-40-12-46 0-46S24-40 24-30C24-18 6-6 0 0Z', vol('#ff9ac0', 0.25)) + re(-26, -35, 52, 9, 0, o.topStripe) + re(-26, -20, 52, 4, 0, '#fff3e0', 'opacity=".8"'))
  + re(-3, -57, 6, 12, 2, vol('#8a63c9')));
const globe = (o) => { const r = rng(12); return g('translate(492 290)', soft(2, 0, 26, 4) + ci(0, -38, 22, grad([[0, '#e6f6ff'], [1, '#a9d8f0']])) + el(0, -22, 18, 4, '#fff') + pa('M-9-24 0-50 9-24Z', '#3c8a55') + re(-2, -24, 4, 5, 0, '#8a5a3c')
  + many(9, () => ci(-14 + r() * 28, -54 + r() * 26, 1.4, '#fff')) + shine('M-14-48C-10-54-4-57 2-57', 3, 0.75) + pa('M-24-18H24L20 0H-20Z', vol(o.globe, 0.25)) + re(-24, -19, 48, 4, 2, dk(o.globe, 0.2))); };

/* ---------- bottom shelf ---------- */
const car = (o) => g('translate(66 400)', soft(2, 0, 38, 4) + pa('M-36-10C-36-22-30-24-22-24L-14-38H12L22-24C32-24 36-20 36-10Z', vol(o.car, 0.22)) + pa('M-11-34H-1V-24H-17ZM3-34H10L17-24H3Z', '#bff3ff')
  + ci(-20, -8, 8, '#39304c') + ci(20, -8, 8, '#39304c') + ci(-20, -8, 3.5, '#cfd8e6') + ci(20, -8, 3.5, '#cfd8e6') + ci(33, -17, 2.5, '#fff3b0'));
const boat = (o) => g('translate(160 400)', soft(2, 0, 36, 4) + ln('M0-14V-88', '#8a5a3c', 3) + pa('M3-72C22-56 30-36 28-22H3Z', vol(o.sail, 0.2)) + pa('M-3-64C-16-50-20-34-20-22H-3Z', vol('#fff3e0', 0.15))
  + (o.flag ? pa('M2-88H24L18-81 24-74H2Z', '#e2504a') : '') + pa('M-34-20H34L26 0H-26Z', vol('#3d8fd6', 0.22)) + re(-30, -15, 60, 3, 1, '#fff3e0'));
const dino = (o) => g('translate(254 400)', soft(4, 0, 44, 4) + [[-18, -32], [-4, -38], [10, -36], [22, -28]].map(([x, y]) => pa(`M${x - 9} ${y + 6}L${x} ${y - 10}L${x + 9} ${y + 6}Z`, vol(o.dino, 0.2))).join('')
  + pa('M-44-8C-36-12-30-20-24-24-14-36 14-38 24-26 32-30 40-38 46-36 54-32 52-20 44-18 38-16 32-12 26-8Z', vol('#6cbf6a', 0.25)) + re(-20, -14, 10, 14, 4, vol('#5aa85a')) + re(10, -14, 10, 14, 4, vol('#5aa85a')) + ci(46, -30, 1.9, INK) + ln('M46-23Q50-22 52-24', INK, 1.2));
const beachBall = (x, y, r, cs) => g(`translate(${x} ${y})`, clip(`M${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, g('rotate(-22)', cs.map((c, i) => re(-r - 2 + i * (2 * r + 4) / cs.length, -r - 6, (2 * r + 4) / cs.length + 0.5, 2 * r + 12, 0, c)).join('')))
  + ci(0, 0, r, grad([[0, '#ffffff', 0.45], [0.55, '#ffffff', 0], [1, SHADE, 0.35]], 0, 0, 'cx=".35" cy=".3" r=".75"')));
const ball = (o) => g('translate(346 400)', soft(2, 0, 24, 3) + beachBall(0, -22, 22, ['#e2504a', '#fff6e6', o.ball, '#fff6e6', '#ffc440']));
const yoyo = (o) => ln('M404 302V348', '#5b4a66', 1.4) + g('translate(404 360)', ci(0, 0, 13, vol(o.yoyo, 0.25)) + ci(0, 0, 5, li(o.yoyo, 0.4)) + ci(0, 0, 2, '#5b4a66'));
const musicBox = (o) => g('translate(474 400)', soft(2, 0, 36, 4) + re(-32, -30, 64, 30, 4, vol('#8a63c9', 0.2)) + re(-26, -22, 52, 4, 2, '#ffc440', 'opacity=".7"') + re(-34, -35, 68, 7, 3, vol('#ffc440', 0.3)) + ln('M32-14h8M40-20v12', '#ffc440', 3)
  + (o.dancer ? g('translate(0 -35)', ln('M-2 0-1-12M2 0 1-12', '#ffe0c4', 2.6) + el(0, -14, 13, 5, '#ff9ac0') + pa('M-5-16-4-29H4L5-16Z', '#ff9ac0') + ln('M-3-27-11-36M3-27 11-36', '#ffe0c4', 2.2) + ci(0, -34, 5, '#ffe0c4') + el(0, -38.5, 4.5, 2.6, '#8a4a2c')) : ''));

/* ---------- window and counter ---------- */
function shopWindow(o) {
  let s = re(552, 34, 236, 236, 8, vol('#fffaf0', 0.08)), v = re(564, 46, 212, 206, 0, grad([[0, '#7fc8ee'], [1, '#d6f0f7']]));
  if (o.sun) v += ci(742, 84, 50, glow('#fff3b0', 0.7)) + ci(742, 84, 17, '#fff1a8');
  v += cloud(714, 200, 0.42, 3) + crown(5, 600, 252, 52, 36, 14, GREEN, 30) + crown(9, 748, 258, 46, 30, 13, GREEN, 30);
  v += ln('M604 166C598 190 612 214 606 250', '#ffffff', 1.4) + g('translate(604 138)', pa('M0-26C16-26 22-14 20-2 18 10 6 18 0 22-6 18-18 10-20-2-22-14-16-26 0-26Z', vol(o.balloon, 0.28)) + pa('M-3 22H3L2 27H-2Z', dk(o.balloon, 0.3)) + shine('M-12-12C-10-18-6-21-2-22', 3, 0.6));
  v += pa('M580 252 660 46H690L610 252Z', '#ffffff', 'opacity=".14"') + pa('M640 252 720 46H732L652 252Z', '#ffffff', 'opacity=".12"');
  s += clip('M564 46H776V252H564Z', v) + ln('M642 46 650 90M698 46 690 90', '#8a5a3c', 1.6) + g('translate(670 104)', re(-42, -16, 84, 32, 8, SHADE, 'opacity=".2" transform="translate(3 3)"') + re(-42, -16, 84, 32, 8, vol('#fffaf0', 0.1)) + tx(0, 8, 20, '#d8433f', o.sign, 'letter-spacing="2"'));
  return s + re(544, 262, 252, 12, 4, vol('#fffaf0', 0.1));
}
function counter(o) {
  let s = re(548, 330, 252, 140, 0, vol('#d98b5a', 0.15)) + re(562, 346, 104, 108, 6, dk('#d98b5a', 0.12)) + re(682, 346, 104, 108, 6, dk('#d98b5a', 0.12)) + re(540, 316, 262, 14, 4, vol(WOOD, 0.2));
  s += star(614, 400, 19, o.cStar) + heart(734, 398, 2.2, '#ff9ac0');
  // till
  s += g('translate(612 318)', soft(4, 0, 46, 5) + pa('M-40 0H40L34-44H-34Z', vol('#e8628a', 0.2)) + many(6, (i) => re(-26 + (i % 3) * 18, -38 + Math.floor(i / 3) * 12, 14, 8, 2, '#fff3e0', 'opacity=".9"')) + re(-40, -10, 80, 10, 2, dk('#e8628a', 0.25))
    + re(-32, -78, 64, 34, 6, vol('#e8628a', 0.2)) + re(-27, -73, 54, 24, 3, '#1f3a34') + tx(0, -53, 21, '#8ff0b0', o.price));
  // jar of lollies
  const L = [[-13, -76, '#e2504a'], [1, -86, o.lolly], [14, -74, '#ffc440']];
  s += g('translate(700 318)', soft(4, 0, 30, 4) + L.map(([x, y]) => ln(`M${n(x * 0.4)} -30L${x} ${y}`, '#fff6e6', 3)).join('') + L.map(([x, y, c]) => ci(x, y, 11, vol(c, 0.25)) + ln(`M${x - 6} ${y}a6 6 0 0 1 12 0`, '#ffffff', 2, 'opacity=".7"')).join('')
    + re(-24, -52, 48, 52, 10, '#d9f2ff', 'opacity=".5"') + many(8, (i) => ci(-14 + (i % 4) * 9.5, -10 - Math.floor(i / 4) * 11, 5, ['#ff7d7d', '#ffc440', '#5cc4b0', '#c8a5f0'][(i + Math.floor(i / 4)) % 4])) + re(-20, -58, 40, 8, 3, vol('#5cc4b0')) + shine('M-16-44V-12', 3, 0.6));
  return s + g('translate(764 318) scale(.8)', cat({ c: o.cat, bow: o.bow }));
}

/* ---------- the floor ---------- */
const engine = (o) => g('translate(222 578) scale(-1 1)', soft(10, 0, 44, 5) + re(-30, -30, 50, 22, 5, vol(o.train, 0.22)) + re(-34, -54, 24, 28, 4, vol(o.train, 0.22)) + re(-30, -49, 16, 12, 2, '#bff3ff') + re(-38, -58, 32, 6, 3, dk(o.train, 0.3))
  + re(6, -46, 11, 18, 3, '#39304c') + el(11.5, -46, 8, 3, '#5b4a66') + pa('M20-12H30L26-28H20Z', '#ffc440') + ci(-22, -6, 8, '#39304c') + ci(0, -6, 8, '#39304c') + ci(14, -5, 6, '#39304c') + ci(-22, -6, 3, '#ffc440') + ci(0, -6, 3, '#ffc440') + ci(14, -5, 2.4, '#ffc440')
  + (o.smoke ? ci(14, -58, 7, '#ffffff', 'opacity=".9"') + ci(22, -72, 9, '#ffffff', 'opacity=".85"') + ci(34, -88, 11, '#ffffff', 'opacity=".8"') : ''));
const wagon = (x, c, load) => g(`translate(${x} 578)`, soft(0, 0, 32, 4) + ln('M-36-16H-28', '#5b4a66', 3) + load + re(-28, -30, 56, 22, 4, vol(c, 0.22)) + re(-28, -30, 56, 5, 2, li(c, 0.3)) + ci(-16, -6, 7, '#39304c') + ci(16, -6, 7, '#39304c') + ci(-16, -6, 2.6, '#ffc440') + ci(16, -6, 2.6, '#ffc440'));
const horse = (o) => g('translate(96 590)', soft(0, 0, 74, 6) + ln('M-34-6-26-46M-18-2-14-46M18-2 14-46M34-6 26-46', '#e6d6c0', 7) + ln('M-74-14Q0 16 74-14', '#a8693f', 8) + ln('M-74-15Q0 14 74-15', '#c98a55', 3.5)
  + ln('M-44-64C-62-64-66-46-58-34', '#8a4a2c', 8) + el(0, -60, 46, 20, vol('#fff3e0', 0.2)) + pa('M26-68C34-86 38-100 46-106 56-112 70-106 72-96 74-88 64-84 56-88 50-90 46-82 42-62Z', vol('#fff3e0', 0.2))
  + ci(-20, -62, 5, '#efe2cf') + ci(-6, -54, 4, '#efe2cf') + ci(12, -62, 4.5, '#efe2cf') + pa('M48-106 50-120 57-108Z', '#fff3e0') + ln('M44-108C36-100 30-86 24-72', o.mane, 9) + ci(59, -99, 2.4, INK) + ci(70, -90, 1.6, '#8a6a5a')
  + pa('M-18-78Q2-86 22-78L20-58Q2-52-16-58Z', vol(o.saddle, 0.2)) + ln('M2-56V-42', '#5b4a66', 2) + re(-3, -44, 10, 4, 2, '#5b4a66'));
const chest = (o) => g('translate(484 594)', soft(6, 0, 66, 6) + pa('M-56-60-50-98H50L56-60Z', vol(dk('#5b8fd6', 0.25), 0.2)) + ci(-26, -68, 13, vol('#ffc440', 0.25)) + ln('M22-62V-98', '#8a5a3c', 3) + pa('M22-98H40L35-91 40-84H22Z', o.chestFlag)
  + re(-6, -84, 10, 24, 4, vol('#e2504a', 0.25)) + re(-58, -62, 116, 62, 6, vol('#5b8fd6', 0.2)) + re(-58, -62, 116, 8, 4, '#ffc440') + re(-58, -14, 116, 6, 2, '#ffc440', 'opacity=".75"') + (o.chestStar ? star(0, -36, 13, '#fff3e0') : ''));
function floor(o) {
  let s = re(0, 440, 800, 160, 0, grad([[0, '#d9a066'], [1, '#b87a4c']])) + many(10, (i) => ln(`M${i * 90 - 5} 440L${n((i * 90 - 5 - 400) * 1.7 + 400)} 600`, '#a86d42', 2, 'opacity=".45"')) + many(3, (i) => ln(`M0 ${474 + i * 42}H800`, '#a86d42', 1.5, 'opacity=".3"'));
  s += el(300, 546, 178, 44, vol('#7fc7c0', 0.12)) + el(300, 546, 164, 36, 'none', 'stroke="#fff6e6" stroke-width="3" stroke-dasharray="8 6" opacity=".7"');
  s += el(300, 544, 136, 28, 'none', 'stroke="#8a5a3c" stroke-width="7"') + el(300, 544, 136, 28, 'none', 'stroke="#c98a55" stroke-width="2.5"');
  s += (o.wagon ? wagon(362, '#5cc4b0', ci(0, -38, 11, vol('#e8628a', 0.25))) : '') + wagon(294, '#ffc440', re(-22, -46, 18, 18, 3, vol('#e2504a', 0.2)) + re(0, -46, 18, 18, 3, vol('#3d8fd6', 0.2))) + engine(o);
  s += horse(o) + chest(o) + g('translate(556 590)', soft(3, 0, 18, 3) + ci(0, -16, 16, vol(o.floorBall, 0.3)) + ln('M-15-20Q0-10 15-20', '#fff6e6', 3.5));
  s += g('translate(634 596) scale(1.05)', dog({ collar: o.collar, hat: o.cap ? hats.cap('#3d8fd6') : '' }));
  s += g('translate(744 594)', soft(0, 0, 46, 5) + blk(-35, 0, 1.12, '#ffc440', 'E') + blk(1, 0, 1.12, '#e2504a', 'F') + (o.topBlock ? blk(-16, -34, 1.12, '#5cc4b0', 'G') : ''));
  return s;
}

function draw(o) {
  let s = wall(o) + shelf(180) + shelf(290) + shelf(400);
  s += teddy(o) + robot(o) + jack(o) + rings(o) + doll(384, 56, '#e2504a') + doll(421, 44, o.dollC) + (o.doll ? doll(451, 32, '#4fae62') : '') + rocket(o);
  s += blk(30, 290, 1, '#e2504a', 'A') + blk(62, 290, 1, o.blockC, 'B') + blk(94, 290, 1, '#ffc440', 'C') + blk(46, 260, 1, '#8a63c9', 'D') + duck(150, o.duck) + (o.duck2 ? duck(194, '#ffd23f') : '') + drum(o) + xylo(o) + spin(o) + globe(o);
  s += car(o) + boat(o) + dino(o) + ball(o) + yoyo(o) + musicBox(o);
  s += shopWindow(o) + counter(o) + floor(o);
  return s + finish('#6b3a2a', 0.24, '#fff1c0', 0.16, 'cx=".75" cy=".1" r=".9"');
}
scene('toyshop', {
  title: 'Toy Shop', level: 'Hard', count: 6, win: 'Toy shop champ!', shade: '#5a3442', page: ['#ffcf94', '#ee9a5c', '#b85a40', '#7a3330'],
  defaults: { starC: '#ffc440', starX: true, plane: '#e2504a', teddyBow: '#3d8fd6', patch: true, antenna: true, dial: '#ffc440', jackHat: '#e2504a', ring: '#4fae62', ringTop: true, dollC: '#5b8fd6', doll: true, fin: '#e2504a',
    blockC: '#5cc4b0', duck: '#ffd23f', duck2: true, drum: '#e2504a', sticks: true, xylo: '#4fae62', topStripe: '#3d8fd6', globe: '#8a63c9', car: '#3d8fd6', sail: '#ffc440', flag: true, dino: '#ff9a3c', ball: '#3d8fd6', yoyo: '#e8628a', dancer: true,
    sun: true, balloon: '#e8628a', sign: 'OPEN', price: '4.20', lolly: '#4fae62', cStar: '#ffc440', cat: '#f09a45', bow: '#e2504a',
    train: '#e2504a', smoke: true, wagon: true, mane: '#8a4a2c', saddle: '#e2504a', chestFlag: '#4fae62', chestStar: true, floorBall: '#8a63c9', collar: '#e2504a', cap: true, topBlock: true },
  draw,
  first: ['plane', 'drumsticks', 'boat flag', 'open sign', 'saddle', 'dog cap'],
  changes: [['paper star', { starC: '#e8628a' }], ['missing star', { starX: false }], ['plane', { plane: '#ffc440' }], ['teddy bow', { teddyBow: '#e2504a' }], ['teddy patch', { patch: false }], ['robot antenna', { antenna: false }], ['robot dial', { dial: '#5cc4b0' }],
    ['clown hat', { jackHat: '#8a63c9' }], ['ring', { ring: '#5cc4e0' }], ['ring top', { ringTop: false }], ['middle doll', { dollC: '#4fae62' }], ['smallest doll', { doll: false }], ['rocket fins', { fin: '#3d8fd6' }],
    ['letter block', { blockC: '#ff9a3c' }], ['duck', { duck: '#ff9a3c' }], ['second duck', { duck2: false }], ['drum', { drum: '#3d8fd6' }], ['drumsticks', { sticks: false }], ['xylophone bar', { xylo: '#e8628a' }], ['spinning top', { topStripe: '#ffc440' }], ['snow globe', { globe: '#e2504a' }],
    ['toy car', { car: '#ffc440' }], ['sail', { sail: '#ff7d7d' }], ['boat flag', { flag: false }], ['dinosaur', { dino: '#e8628a' }], ['beach ball', { ball: '#4fae62' }], ['yo-yo', { yoyo: '#8a63c9' }], ['dancer', { dancer: false }],
    ['sun', { sun: false }], ['balloon', { balloon: '#ffc440' }], ['open sign', { sign: 'SHUT' }], ['price', { price: '7.90' }], ['lolly', { lolly: '#8a63c9' }], ['counter star', { cStar: '#fff3e0' }], ['cat', { cat: '#8e93a8' }], ['cat bow', { bow: '#3d8fd6' }],
    ['engine', { train: '#4fae62' }], ['smoke', { smoke: false }], ['last wagon', { wagon: false }], ['mane', { mane: '#e2504a' }], ['saddle', { saddle: '#3d8fd6' }], ['chest flag', { chestFlag: '#ffc440' }], ['chest star', { chestStar: false }], ['ball', { floorBall: '#ff9a3c' }],
    ['dog collar', { collar: '#ffc440' }], ['dog cap', { cap: false }], ['top block', { topBlock: false }]],
});
})();

/* Night Market: three stalls under strings of lanterns, fireworks over the rooftops */
(() => {
const awning = (x, w, y, c, k = 7) => { let s = ''; const sw = w / k; for (let i = 0; i < k; i++) s += pa(`M${n(x + i * sw)} ${y}H${n(x + (i + 1) * sw)}L${n(x + (i + 1) * sw + 4)} ${y + 44}Q${n(x + (i + 0.5) * sw + 2)} ${y + 58} ${n(x + i * sw + 4)} ${y + 44}Z`, vol(i % 2 ? '#fff1d6' : c, 0.15)); return s + re(x - 4, y - 6, w + 8, 10, 4, vol(dk(c, 0.15), 0.2)); };
const lantern = (x, y, c) => g(`translate(${n(x)} ${n(y)})`, ci(0, 20, 28, glow(c, 0.42)) + ln('M0 0V5', '#2a2050', 1.4) + re(-5, 4, 10, 4, 1.5, '#3a2c50') + el(0, 19, 11, 14, vol(li(c, 0.15), 0.3)) + ln('M-8 13Q0 16 8 13M-8 25Q0 28 8 25', dk(c, 0.3), 1.2, 'opacity=".6"') + re(-5, 32, 10, 4, 1.5, '#3a2c50') + ln('M0 36V42', c, 1.6));
const fire = (x, y, r, c) => g(`translate(${x} ${y})`, ci(0, 0, r * 1.4, glow(c, 0.3)) + many(12, (i) => { const a = i * 0.5236 + 0.2, ca = Math.cos(a), sa = Math.sin(a); return ln(`M${n(ca * r * 0.35)} ${n(sa * r * 0.35)}L${n(ca * r)} ${n(sa * r)}`, c, 3) + ci(ca * r * 1.18, sa * r * 1.18, 2.6, li(c, 0.45)); }) + ci(0, 0, 3, li(c, 0.5)));

function sky(o) {
  let s = re(0, 0, 800, 360, 0, grad([[0, '#1f2466'], [0.5, '#46388a'], [0.85, '#a85a8c'], [1, '#d77a86']]));
  const r = rng(7); for (let i = 0; i < 70; i++) s += ci(r() * 800, r() * 210, 0.6 + r() * 1.3, '#fff', `opacity="${n((0.35 + r() * 0.65) * 10) / 10}"`);
  if (o.moon) s += ci(400, 52, 70, glow('#fff3c4', 0.45)) + ci(400, 52, 24, '#fff6d0') + ci(412, 44, 20, '#22276a');
  if (o.shoot) s += ln('M206 28 270 58', '#ffffff', 3, 'opacity=".75"') + ln('M180 16 206 28', '#ffffff', 1.6, 'opacity=".35"') + star(272, 59, 6, '#fff6d0');
  s += fire(132, 186, 38, o.fw) + (o.fw2 ? fire(560, 192, 30, '#7fe8c4') : '');
  return s;
}
function town(o) {
  let s = pa('M0 300C80 270 160 290 240 276S420 262 500 282 680 266 800 280V360H0Z', '#2e2462');
  const H = [[-10, 110, 252], [92, 96, 230], [180, 90, 264], [262, 120, 238], [374, 92, 260], [460, 110, 234], [560, 100, 258], [738, 80, 244]], r = rng(3);
  for (const [x, w, y] of H) {
    s += pa(`M${x} 360V${y}L${n(x + w / 2)} ${y - 32}L${x + w} ${y}V360Z`, '#3a2c6e') + pa(`M${x - 4} ${y + 2}L${n(x + w / 2)} ${y - 36}L${x + w + 4} ${y + 2}`, 'none', 'stroke="#4b3a82" stroke-width="5" stroke-linejoin="round"');
    for (let k = 0; k < 2; k++) if (r() < 0.7) s += re(x + w * (0.22 + k * 0.4), y + 14, 11, 13, 2, '#ffd36a', `opacity="${n((0.6 + r() * 0.4) * 10) / 10}"`);
  }
  s += (o.attic ? ci(322, 220, 22, glow('#ffd36a', 0.6)) : '') + ci(322, 220, 9, o.attic ? '#ffd36a' : '#251c52') + ln('M313 220H331M322 211V229', '#3a2c6e', 2);
  // the clock tower
  s += re(659, 140, 62, 220, 0, vol('#4b3a82', 0.15)) + pa('M650 142 690 96 730 142Z', '#2e2462') + ln('M690 98V76', '#2e2462', 3) + pa('M688 76H668L673 83 668 90H688Z', o.flag);
  s += g('translate(690 188)', clockFace(27, '#c9a35a', o.time, '#fff3c4')) + re(680, 230, 20, 26, 10, '#ffd36a', 'opacity=".85"');
  return s;
}
function lanterns(o) {
  let s = ln('M-10 30Q400 230 810 30', '#2a2050', 1.6);
  for (let i = 0; i < 13; i++) {
    if (i === 9 && !o.lantX) continue;
    const t = (i + 0.5) / 13;
    s += lantern(-10 + 820 * t, 30 + 400 * t * (1 - t), i === 4 ? o.lantC : ['#ff6f6f', '#ffc440', '#ff9a3c', '#ff7da8', '#ffc440'][i % 5]);
  }
  return s;
}

/* ---------- the stalls ---------- */
const table = (x, w, cloth) => re(x - 4, 394, w + 8, 10, 4, vol('#c98a55', 0.2)) + re(x, 404, w, 66, 0, vol('#8a5a3c', 0.15)) + pa(`M${x} 404H${x + w}V424` + many(Math.round(w / 26), (i) => { const sw = w / Math.round(w / 26); return `Q${n(x + w - (i + 0.5) * sw)} 438 ${n(x + w - (i + 1) * sw)} 424`; }) + 'Z', vol(cloth, 0.15));
const stall = (x, w, c, back) => re(x + 6, 300, w - 12, 100, 0, back) + re(x + 2, 270, 8, 200, 2, '#5a3a2a') + re(x + w - 10, 270, 8, 200, 2, '#5a3a2a') + awning(x, w, 262, c, 8);
const apple = (x, y, c = '#e2504a') => ci(x, y, 11, vol(c, 0.28)) + ln(`M${x} ${y - 10}l2-5`, '#5a3a2a', 2) + leaf(x + 2, y - 14, 5, -30, '#4fae62');
const orange = (x, y, c = '#ff9a3c') => ci(x, y, 11, vol(c, 0.25)) + ci(x - 1, y - 9, 1.6, '#4f8a3c');
const PYR = [[-22, -11], [0, -11], [22, -11], [-11, -30], [11, -30], [0, -49]];
const slice = (x, a) => g(`translate(${x} 400) rotate(${a})`, pa('M-23 0A23 23 0 0 1 23 0Z', '#3c8a55') + pa('M-20 0A20 20 0 0 1 20 0Z', '#eaf5c8') + pa('M-17 0A17 17 0 0 1 17 0Z', vol('#ff5a6a', 0.2)) + many(5, (i) => el(-10 + i * 5, -7 - (i % 2) * 4, 1.3, 2.2, '#2b2438')));
function fruit(o) {
  let s = stall(14, 264, o.awn, '#5a2f4a') + g('translate(146 246)', re(-46, -14, 92, 26, 8, vol('#fff1d6', 0.1)) + tx(0, 6, 16, '#a8393f', 'FRUIT', 'letter-spacing="2"'));
  if (o.bananas) s += ln('M252 318V330', '#5a3a2a', 2) + g('translate(252 330)', ['M-2 0C-14 10-14 28-4 36', 'M0 0C-6 12-4 30 6 36', 'M2 0C4 14 10 28 18 32', 'M0 0C10 8 20 18 24 26'].map((d) => ln(d, '#e8b73a', 8) + ln(d, '#ffd84a', 5)).join('') + re(-4, -2, 8, 6, 2, '#6a8a3a'));
  s += table(14, 264, '#e2504a');
  s += g('translate(62 400)', PYR.map(([x, y], i) => (i < 5 || o.topApple ? apple(x, y) : '')).join(''));
  s += ln('M102 396V370', '#5a3a2a', 2) + g('translate(102 364)', re(-13, -9, 26, 17, 2, o.tag) + tx(0, 4, 11, '#5a3a2a', '3p'));
  s += g('translate(140 400)', PYR.map(([x, y], i) => orange(x, y, i === 3 ? o.lemon : '#ff9a3c')).join(''));
  s += slice(202, -6) + (o.melon2 ? slice(244, 7) : '');
  return s;
}
function crafts(o) {
  let s = stall(286, 232, '#2f8f7a', '#2c3f5a') + g('translate(402 246)', re(-50, -14, 100, 26, 8, vol('#fff1d6', 0.1)) + tx(0, 6, 16, '#2f6f62', 'CRAFTS', 'letter-spacing="2"'));
  // a rug on the back
  s += g('translate(402 346)', re(-44, -34, 88, 66, 3, vol('#b8384a', 0.15)) + re(-38, -28, 76, 54, 2, 'none', 'stroke="#ffc440" stroke-width="2.5"') + pa('M0-22 26 0 0 22-26 0Z', o.rugD) + pa('M0-11 13 0 0 11-13 0Z', '#b8384a') + [-32, 32].map((x) => pa(`M${x}-8 ${x + 6} 0 ${x} 8 ${x - 6} 0Z`, '#ffc440')).join('') + many(11, (i) => ln(`M${-40 + i * 8} 32v6`, '#fff1d6', 1.6)));
  if (o.chime) s += ln('M356 316V326', '#c9a35a', 1.4) + re(338, 326, 36, 4, 2, '#c9a35a') + many(4, (i) => re(341 + i * 9, 331, 5, 12 + i * 3, 2.5, vol('#e6ecf4', 0.2))) + ln('M356 330V344', '#c9a35a', 1) + ci(356, 347, 3.5, '#c9a35a');
  s += ln('M486 318V328', '#2a2050', 1.4) + g('translate(486 350)', pa('M-7 20-12 34 0 26 12 34 7 20Z', dk(o.fish, 0.15)) + el(0, 0, 10, 23, vol(o.fish, 0.25)) + ln('M-8-2Q0 4 8-2M-8 8Q0 14 8 8', '#fff1d6', 2, 'opacity=".7"') + ci(-4, -14, 2.4, '#fff') + ci(-4, -14, 1.2, INK));
  s += table(286, 232, '#2f8f7a');
  s += g('translate(318 400)', soft(2, 0, 20, 3) + pa('M-8-58H8V-50C20-44 18-10 12 0H-12C-18-10-20-44-8-50Z', vol(o.vase, 0.25)) + re(-14, -32, 28, 5, 2, '#fff1d6', 'opacity=".8"') + el(0, -58, 8, 2.5, dk(o.vase, 0.3)));
  s += g('translate(370 400)', soft(2, 0, 24, 3) + el(0, -20, 22, 20, vol('#d98b5a', 0.25)) + el(0, -38, 13, 4, dk('#d98b5a', 0.3)) + (o.dots ? many(8, (i) => ci(-15 + (i % 4) * 10, -26 + Math.floor(i / 4) * 12 + (i % 2) * 3, 3.6, '#fff1d6')) : ''));
  s += g('translate(430 400)', soft(2, 0, 28, 3) + ln('M18-22Q30-26 33-40', o.teapot, 6) + ln('M-20-30C-35-30-35-8-20-11', dk(o.teapot, 0.2), 4) + el(0, -19, 22, 19, vol(o.teapot, 0.25)) + el(0, -37, 11, 4, dk(o.teapot, 0.25)) + ci(0, -42, 4, li(o.teapot, 0.3)) + many(3, (i) => ci(-10 + i * 10, -18, 3, '#fff1d6', 'opacity=".8"')));
  const bowl = (y, w, c) => pa(`M${-w} ${y}Q0 ${y + 26} ${w} ${y}Z`, vol(c, 0.25)) + el(0, y, w, 3.5, li(c, 0.25));
  s += g('translate(484 400)', soft(2, 0, 30, 3) + bowl(-13, 26, '#e8628a') + bowl(-25, 22, '#ffc440') + (o.bowl ? bowl(-37, 18, '#5cc4b0') : ''));
  return s;
}
const jar = (x, sweets, lid) => { const r = rng(x); return g(`translate(${x} 400)`, soft(2, 0, 22, 3) + many(10, (i) => ci(-11 + (i % 3) * 11 + r() * 2, -8 - Math.floor(i / 3) * 10, 5.2, sweets[i % sweets.length])) + re(-18, -46, 36, 46, 8, '#d9f2ff', 'opacity=".35"') + re(-15, -53, 30, 8, 3, vol(lid, 0.25)) + shine('M-12-38V-10', 3, 0.5)); };
const cake = (x, y, k, c, cherry) => g(`translate(${x} ${y}) scale(${k})`, pa('M-11 0H11L13-14H-13Z', '#fff1d6') + ln('M-6-13-5 0M0-14V0M6-13 5 0', '#e8c9a8', 1.4) + el(0, -16, 15, 6, c) + el(0, -22, 11, 6, li(c, 0.15)) + el(0, -27, 6, 4, li(c, 0.3)) + (cherry ? ln('M1-33Q3-40 8-42', '#4f8a3c', 1.6) + ci(0, -34, 6, vol('#e2304a', 0.3)) : ''));
function sweets(o) {
  let s = stall(526, 262, '#e8628a', '#4a2f5a') + g('translate(657 246)', re(-52, -14, 104, 26, 8, vol('#fff1d6', 0.1)) + tx(0, 6, 16, '#b8385a', 'SWEETS', 'letter-spacing="2"'));
  s += ln('M752 318V328', '#2a2050', 1.4) + ci(752, 348, 30, glow(o.starLamp, 0.5)) + star(752, 348, 16, o.starLamp);
  s += table(526, 262, '#e8628a');
  s += jar(562, ['#ff7da8', '#ffc440', '#7fe0c0', '#c8a5f0'], o.lid) + jar(608, [o.sweets], '#5cc4b0');
  s += g('translate(672 400)', soft(2, 0, 34, 3) + el(0, -4, 34, 4, '#fff1d6') + re(-3, -40, 6, 36, 2, '#e8c9a8') + el(0, -40, 24, 3.5, '#fff1d6') + cake(-17, -7, 1, '#ff9ac0') + cake(17, -7, 1, o.icing) + cake(0, -43, 1.2, '#fff6e6', o.cherry));
  const capple = (x) => g(`translate(${x} 400)`, soft(2, 0, 16, 3) + ln('M0-22V-50', '#e8d4a8', 3) + ci(0, -14, 14, vol('#d8233f', 0.3)) + el(0, -2, 15, 4, '#a8183a') + shine('M-8-20C-6-24-3-26 0-26', 3, 0.7));
  s += capple(730) + (o.candyApple ? capple(760) : '');
  return s;
}
const lamp = (o) => (o.lamp ? ci(521, 296, 60, glow('#ffd36a', 0.6)) : '') + re(518, 310, 6, 160, 2, '#2a2050') + pa('M507 288H535L530 310H512Z', o.lamp ? '#fff3b0' : '#5a5a7a') + pa('M503 288H539L521 274Z', '#2a2050') + re(509, 308, 24, 5, 2, '#2a2050');

/* ---------- in front ---------- */
const crate = (x, y, w, h) => re(x, y, w, h, 3, vol('#b9844f', 0.2)) + many(3, (i) => re(x + 4, y + 6 + i * (h - 12) / 3, w - 8, (h - 12) / 3 - 4, 2, dk('#b9844f', 0.12))) + re(x, y, 6, h, 2, '#8a5a3c') + re(x + w - 6, y, 6, h, 2, '#8a5a3c');
const melon = (x, y, rx, ry) => el(x, y, rx, ry, vol('#3c8a55', 0.25)) + ln(`M${x - rx * 0.5} ${y - ry * 0.8}Q${x - rx * 0.7} ${y} ${x - rx * 0.5} ${y + ry * 0.8}M${x} ${y - ry}V${y + ry}M${x + rx * 0.5} ${y - ry * 0.8}Q${x + rx * 0.7} ${y} ${x + rx * 0.5} ${y + ry * 0.8}`, '#2a6a3f', 2.4);
const sunflower = (x, y, r) => many(12, (i) => `<ellipse transform="translate(${n(x)} ${n(y)}) rotate(${i * 30})" cx="${n(r * 0.7)}" cy="0" rx="${n(r * 0.5)}" ry="${n(r * 0.2)}" fill="#ffc440"/>`) + ci(x, y, r * 0.45, '#7a4a2a') + ci(x - r * 0.12, y - r * 0.12, r * 0.2, '#9a6a3a');
const bucket = (x, c, flowers) => g(`translate(${x} 594)`, soft(4, 0, 30, 4) + flowers + pa('M-24-44H24L19 0H-19Z', vol(c, 0.2)) + el(0, -44, 24, 5, dk(c, 0.3)) + re(-22, -30, 44, 4, 1, li(c, 0.3), 'opacity=".6"'));
function front(o) {
  let s = re(0, 470, 800, 130, 0, grad([[0, '#5e4c78'], [1, '#3a2f56']]));
  const r = rng(21); for (let i = 0; i < 80; i++) { const y = 476 + r() * 120; s += el(r() * 800, y, 10 + (y - 470) / 12, 3 + (y - 470) / 40, '#6e5c8a', 'opacity=".5"'); }
  s += el(146, 478, 150, 18, glow('#ffd36a', 0.25)) + el(402, 478, 130, 16, glow('#ffd36a', 0.25)) + el(657, 478, 150, 18, glow('#ffd36a', 0.25));
  // crates of melons with the cat on top
  s += soft(100, 582, 96, 8) + crate(20, 506, 86, 76) + melon(44, 498, 19, 13) + melon(82, 500, 17, 12) + melon(62, 490, 15, 11) + re(38, 534, 50, 20, 3, o.label) + tx(63, 548, 11, '#5a3a2a', 'MELONS');
  s += crate(110, 522, 76, 60) + g('translate(148 522) scale(.8)', cat({ c: o.cat, bow: o.bow }));
  // bread basket
  s += g('translate(254 592)', soft(4, 0, 46, 5) + (o.baguette ? g('rotate(22)', re(-8, -78, 16, 58, 8, vol('#d9954f', 0.25)) + ln('M-4-70l8 4M-4-58l8 4M-4-46l8 4', '#b8733a', 2)) : '') + ci(-14, -28, 15, vol('#c98040', 0.25)) + ln('M-22-32q8-6 16 0', '#e8b070', 2) + ci(14, -26, 12, vol('#e0a050', 0.25))
    + pa('M-40-26H40L32 0H-32Z', vol('#c98a55', 0.2)) + many(3, (i) => ln(`M-36 ${-18 + i * 7}H36`, '#a8693f', 1.6, 'opacity=".7"')) + el(0, -26, 40, 5, '#d9a066'));
  s += g('translate(384 596) scale(1.1)', dog({ collar: o.collar, hat: o.hat ? hats.straw(o.band) : '' }));
  s += bucket(604, '#9aa4bd', tulip(-12, -40, 40, '#ff6f91') + tulip(2, -40, 56, o.tulip) + tulip(14, -40, 42, '#ff6f91'));
  s += bucket(678, o.bucket, ln('M-8-40V-74M12-40V-62', '#3c8a55', 3) + leaf(-8, -54, 10, -150, '#4a9a5c') + leaf(12, -50, 9, -30, '#4a9a5c') + sunflower(-8, -76, 15) + (o.sunflower ? sunflower(12, -64, 13) : ''));
  s += bucket(752, '#e8628a', ln('M-10-40V-60M0-40V-70M10-40V-58', '#3c8a55', 2.4) + daisy(-10, -62, 8) + daisy(0, -72, 9) + daisy(10, -60, 8));
  return s;
}

function draw(o) {
  let s = sky(o) + town(o) + lanterns(o) + fruit(o) + crafts(o) + sweets(o) + lamp(o) + front(o);
  return s + finish('#120f3a', 0.32, '#ffcf8a', 0.1, 'cx=".5" cy=".7" r=".7"');
}
scene('market', {
  title: 'Night Market', level: 'Hard', count: 7, win: 'Market master!', shade: '#1f1840', page: ['#6a5ab0', '#4a3a8a', '#2c2466', '#1c1848'],
  defaults: { moon: true, shoot: true, fw: '#ff7d9a', fw2: true, attic: true, flag: '#ff6f6f', time: [10, 10], lantC: '#ffc440', lantX: true,
    awn: '#e2504a', bananas: true, topApple: true, tag: '#fff1d6', lemon: '#ff9a3c', melon2: true,
    rugD: '#ffc440', chime: true, fish: '#ff7d4a', vase: '#3d8fd6', dots: true, teapot: '#5cc4b0', bowl: true,
    starLamp: '#ffe27a', lid: '#e2504a', sweets: '#ff7da8', icing: '#c8a5f0', cherry: true, candyApple: true, lamp: true,
    label: '#fff1d6', cat: '#f09a45', bow: '#3d8fd6', baguette: true, collar: '#e2504a', hat: true, band: '#e2504a', tulip: '#ff6f91', bucket: '#5b8fd6', sunflower: true },
  draw,
  first: ['moon', 'missing lantern', 'bananas', 'wind chime', 'cherry', 'dog hat', 'tulip'],
  changes: [['moon', { moon: false }], ['shooting star', { shoot: false }], ['firework', { fw: '#ffd84a' }], ['second firework', { fw2: false }], ['attic window', { attic: false }], ['tower flag', { flag: '#7fe0c0' }], ['tower clock', { time: [4, 40] }],
    ['lantern', { lantC: '#6fd0e8' }], ['missing lantern', { lantX: false }], ['fruit awning', { awn: '#8a63c9' }], ['bananas', { bananas: false }], ['top apple', { topApple: false }], ['price tag', { tag: '#ffd84a' }], ['lemon', { lemon: '#ffe14a' }], ['melon slice', { melon2: false }],
    ['rug', { rugD: '#5cc4e0' }], ['wind chime', { chime: false }], ['paper fish', { fish: '#5b8fd6' }], ['vase', { vase: '#8a63c9' }], ['pot dots', { dots: false }], ['teapot', { teapot: '#ff9a3c' }], ['top bowl', { bowl: false }],
    ['star lamp', { starLamp: '#ff7da8' }], ['jar lid', { lid: '#4fae62' }], ['sweets', { sweets: '#ffc440' }], ['icing', { icing: '#7fe0c0' }], ['cherry', { cherry: false }], ['candy apple', { candyApple: false }], ['street lamp', { lamp: false }],
    ['melon label', { label: '#ffd84a' }], ['cat', { cat: '#8e93a8' }], ['cat bow', { bow: '#e2504a' }], ['baguette', { baguette: false }], ['dog collar', { collar: '#ffc440' }], ['dog hat', { hat: false }], ['hat band', { band: '#3d8fd6' }],
    ['tulip', { tulip: '#ffc440' }], ['bucket', { bucket: '#4fae62' }], ['sunflower', { sunflower: false }]],
});
})();

Object.assign(ZONES, {"park":{"cloud":[536,66,88,42],"no kite":[402,127,42,94],"kite":[402,94,42,56],"gazebo":[706,169,60,32],"bridge":[600,298,118,53],"lily":[338,344,33,26],"ducklings":[402,344,47,26],"apples":[149,120,118,86],"birdhouse":[116,323,31,30],"bird":[194,222,38,27],"cat":[277,339,52,65],"cart":[681,514,101,43],"awning":[666,375,91,42],"cone":[682,520,26,32],"squirrel":[63,446,43,47],"no butterfly":[533,427,38,31],"butterfly":[533,427,38,31],"ball":[330,556,34,34],"toadstool":[528,564,40,34],"tulips":[128,529,140,26]},
"kitchen":{"curtains":[393,132,153,116],"cloud":[358,88,38,26],"jar":[90,88,26,26],"no teapot":[191,80,53,33],"teapot":[191,83,53,30],"plate":[77,168,27,30],"whisk":[92,274,27,53],"fridge":[710,312,107,251],"drawing":[721,172,51,56],"fruit basket":[687,60,61,42],"cereal":[766,58,31,45],"oven":[326,474,76,45],"pan":[326,331,76,41],"bananas":[89,303,47,26],"fruit bowl":[78,348,68,28],"icing":[540,299,59,27],"cherry":[540,265,26,29],"clock":[576,166,47,47],"clock time":[575,166,27,26],"herbs":[346,192,50,53],"chef hat":[182,264,39,40],"cat":[196,323,53,56],"mat":[470,572,137,31],"dog bowl":[640,576,49,27]},
"candy":{"cloud":[538,59,85,42],"sauce":[301,224,74,51],"cherry":[300,164,26,30],"chimney":[719,263,27,37],"roof heart":[650,343,32,31],"door":[650,439,37,48],"cat in the window":[575,412,32,32],"cat":[575,410,31,28],"sail":[317,350,28,52],"lollipop":[62,252,57,57],"cane":[491,421,39,73],"no cane":[490,424,42,78],"gumdrop":[32,444,39,36],"no gummy bear":[124,491,49,66],"gummy bear":[124,489,49,64],"cupcake":[50,537,53,69],"doughnut":[612,537,53,45],"sweet":[352,560,52,31],"jelly beans":[711,570,41,36],"butterfly":[628,167,36,28]},
"beach":{"cloud":[328,63,95,45],"seagull":[295,167,71,33],"sail":[174,195,70,63],"lighthouse":[470,124,30,83],"coconuts":[706,152,34,28],"dog":[265,300,94,57],"swim ring":[262,316,74,32],"parasol":[526,276,145,71],"cat":[616,399,55,69],"sunglasses":[602,375,42,26],"towel":[587,449,121,31],"surfboard colour":[751,355,42,102],"surfboard":[751,361,42,108],"castle flag":[706,434,26,26],"castle turret":[691,473,41,64],"ball colour":[104,520,70,70],"ball":[115,522,81,71],"crab":[296,534,88,55],"bucket":[468,542,49,46],"spade":[526,535,37,56],"starfish":[205,450,44,43],"shell":[369,466,38,37]},
"space":{"ring":[664,118,121,50],"ringed planet":[663,118,71,71],"earth":[112,99,80,79],"red planet":[388,78,36,36],"comet":[560,36,87,46],"saucer":[262,200,92,27],"saucer pilot":[259,167,28,29],"satellite":[472,262,58,37],"rocket fins":[560,418,96,47],"rocket nose":[560,227,50,50],"bear in the rocket":[560,324,26,26],"no flag":[397,452,48,37],"flag":[397,452,48,37],"cat":[315,497,57,70],"cat suit":[300,527,45,29],"buggy":[148,509,103,34],"dish":[85,456,29,39],"dome plants":[712,430,57,37],"crystals":[39,434,49,45],"pink crystals":[764,556,47,50],"alien":[671,528,59,59],"supply box":[473,544,46,36]},
"farm":{"cloud":[437,50,84,37],"birds":[543,119,57,28],"windmill sails":[96,166,83,83],"silo":[754,267,49,145],"barn":[598,284,128,140],"hay in the loft":[598,224,30,26],"weather cock":[600,95,32,46],"tractor":[229,391,109,75],"smoke":[305,318,34,36],"cat":[200,383,50,62],"cow":[440,398,103,53],"sheep":[754,429,54,42],"scarecrow":[52,404,60,49],"hen":[544,511,50,40],"chicks":[421,545,43,35],"pumpkin":[60,542,57,48],"pail":[353,546,39,49],"sunflowers":[754,524,58,65],"bee":[259,551,29,31]},
"picnic":{"basket cloth":[598,130,112,51],"bottle":[556,152,42,52],"watermelon":[179,172,60,37],"pips":[181,172,42,28],"plate":[380,140,79,79],"lettuce":[386,141,62,56],"strawberry bowl":[214,336,68,68],"lemonade":[402,316,43,43],"lemon slice":[419,298,26,26],"grapes":[575,362,35,40],"grape colour":[574,365,33,34],"cupcake":[700,330,37,37],"cookies":[116,475,48,55],"napkin":[260,488,58,78],"book":[573,498,90,73],"cushion":[120,280,86,69],"cat":[125,286,69,38],"hat band":[722,554,60,58],"hat flower":[750,524,26,26],"ladybird":[471,209,26,30],"ants":[165,572,79,26],"butterfly":[496,80,40,31],"frisbee":[766,82,34,53],"party hat":[401,466,27,41]},
"sea":{"whale":[628,143,140,52],"jellyfish":[120,102,45,59],"turtle shell":[196,236,71,52],"submarine":[483,199,140,90],"propeller":[610,216,26,46],"cat in the porthole":[420,214,26,26],"cat":[420,212,26,26],"fish in the porthole":[513,210,27,26],"big fish":[710,297,53,28],"little fish":[317,359,56,40],"seaweed":[559,441,34,76],"coral":[169,455,90,87],"seahorse":[85,319,40,63],"treasure":[452,467,76,34],"chest trim":[461,523,77,41],"octopus":[707,485,106,81],"octopus hat":[709,405,28,26],"dog bubbles":[379,392,28,60],"starfish":[562,574,36,35]},
"bedroom":{"curtains":[144,179,134,160],"balloon outside":[112,135,36,43],"balloon colour":[112,127,37,36],"windowsill plant":[209,258,43,47],"fairy light":[506,69,26,26],"picture frame":[668,150,70,59],"dinosaur":[754,247,33,34],"book":[379,129,26,37],"globe":[449,126,33,42],"toy rocket":[512,125,27,39],"pillow":[575,291,90,37],"quilt patch":[439,399,29,30],"cat":[574,327,70,41],"lamp":[752,328,40,43],"alarm clock":[775,390,34,38],"teddy bow":[258,453,26,26],"rug":[453,554,218,52],"ball":[64,418,35,34],"rubber duck":[144,406,32,26],"block B":[258,568,29,29],"block C":[236,528,29,29],"toy car":[670,555,61,26],"slippers":[762,572,47,38],"mobile":[266,102,26,26]},
"street":{"rainbow":[665,252,158,224],"cloud":[702,33,55,29],"bakery cat":[196,165,28,26],"cat":[196,165,29,26],"window box":[190,175,45,26],"bakery awning":[136,274,135,38],"bun":[104,436,26,26],"washing line":[400,114,46,27],"flower awning":[401,258,139,38],"flower pot":[486,408,28,26],"bookshop wall":[665,273,146,198],"upstairs light":[729,167,46,55],"hanging sign":[772,285,31,34],"umbrella":[470,343,84,26],"cake":[490,420,26,26],"dog collar":[568,448,32,26],"post box":[266,435,33,34],"post flag":[301,436,26,26],"pigeons":[350,485,51,33],"balloon":[68,342,26,26],"bicycle":[140,524,70,43],"bike basket":[188,510,26,26],"car":[648,554,104,39],"surfboard":[648,519,83,26],"bunting flag":[200,58,26,26],"missing flag":[511,65,26,26]},
"desk":{"moon":[699,93,55,53],"saucer":[577,90,46,26],"antenna light":[618,90,26,26],"cactus":[725,245,30,46],"sticky note":[96,108,46,45],"dog photo":[196,109,50,34],"map cross":[347,102,26,26],"cat drawing":[237,239,26,26],"ticket":[356,224,58,29],"book spine":[124,280,26,42],"clock":[254,309,42,39],"clock time":[246,309,26,26],"trophy":[326,279,40,39],"piggy bank":[401,286,37,36],"lamp":[125,378,92,100],"screen heart":[440,389,29,27],"pencil pot":[560,424,30,38],"tick":[293,473,26,26],"eraser":[368,559,32,26],"no headphones":[730,551,65,41],"headphones":[730,551,65,41],"top book":[707,369,73,26],"cat":[706,341,59,35],"moth":[470,189,31,27]},
"station":{"cloud":[266,112,59,30],"balloon":[112,94,45,45],"birds":[395,108,36,26],"spire":[370,219,26,56],"bunting gap":[194,56,26,26],"bunting colour":[307,57,26,26],"horn":[152,163,31,26],"destination":[150,200,50,26],"driver":[226,294,43,46],"wiper":[84,292,51,59],"headlamp":[66,420,47,47],"number":[150,468,26,26],"hook":[150,530,26,29],"clock time":[486,207,26,26],"clock rim":[487,208,46,46],"sign":[678,176,106,31],"basket":[548,76,61,37],"window":[749,277,38,71],"window box":[746,332,39,26],"door":[680,321,26,94],"lantern":[695,253,39,41],"cat":[568,365,52,66],"bow":[554,374,27,26],"teal case":[556,440,64,32],"sticker":[586,446,26,26],"yellow case":[459,472,36,61],"umbrella":[627,453,26,76],"dog turns":[676,511,67,76],"dog collar":[687,509,33,26],"pigeon":[397,507,45,43],"ticket":[451,571,33,26],"planter":[756,514,56,49],"straw hat":[733,422,38,26],"cushion":[675,416,29,26],"guard flag":[504,283,28,26]},
"toyshop":{"paper star":[210,62,26,26],"missing star":[390,56,26,26],"plane":[443,79,45,33],"teddy bow":[72,138,26,26],"teddy patch":[72,157,26,26],"robot antenna":[160,89,26,26],"robot dial":[152,147,26,26],"clown hat":[246,88,26,26],"ring":[320,140,26,26],"ring top":[320,115,26,26],"middle doll":[421,158,26,31],"smallest doll":[451,164,26,26],"rocket fins":[496,163,33,26],"letter block":[77,275,26,26],"duck":[149,271,26,26],"second duck":[196,273,29,28],"drum":[264,269,33,26],"drumsticks":[264,235,37,26],"xylophone bar":[354,268,26,26],"spinning top":[430,259,33,26],"snow globe":[492,280,32,26],"toy car":[65,376,46,26],"sail":[175,354,26,33],"boat flag":[173,319,26,26],"dinosaur":[254,364,36,26],"beach ball":[346,378,26,30],"yo-yo":[404,360,26,26],"dancer":[474,345,26,30],"sun":[742,83,32,32],"balloon":[604,137,29,35],"open sign":[669,105,35,26],"price":[606,257,27,26],"lolly":[701,232,26,26],"counter star":[614,398,29,28],"cat":[772,283,36,45],"cat bow":[764,289,26,26],"engine":[230,545,38,34],"smoke":[196,503,28,33],"last wagon":[358,555,42,35],"mane":[130,500,26,31],"saddle":[98,521,29,26],"chest flag":[515,503,26,26],"chest star":[484,557,26,26],"ball":[556,574,26,26],"dog collar":[634,552,27,26],"dog cap":[636,501,30,26],"top block":[745,543,26,26]},
"market":{"moon":[400,50,59,60],"shooting star":[229,40,61,34],"firework":[132,178,57,48],"second firework":[560,191,47,46],"attic window":[322,220,26,26],"tower flag":[678,83,26,26],"tower clock":[690,188,26,26],"lantern":[274,143,26,27],"missing lantern":[589,131,26,28],"fruit awning":[146,284,153,38],"bananas":[258,348,30,31],"top apple":[62,347,26,26],"price tag":[102,363,26,26],"lemon":[129,370,26,26],"melon slice":[245,390,31,26],"rug":[402,346,34,30],"wind chime":[355,333,26,26],"paper fish":[486,343,26,26],"vase":[318,370,26,40],"pot dots":[370,381,28,26],"teapot":[431,378,44,31],"top bowl":[484,367,26,26],"star lamp":[752,346,26,26],"jar lid":[562,351,26,26],"sweets":[608,377,26,29],"icing":[689,372,26,26],"cherry":[673,315,26,26],"candy apple":[760,376,26,35],"street lamp":[520,297,47,49],"melon label":[63,544,34,26],"cat":[156,487,36,45],"cat bow":[148,493,26,26],"baguette":[274,538,26,28],"dog collar":[384,550,28,26],"dog hat":[384,496,42,26],"hat band":[384,501,26,26],"tulip":[606,491,26,26],"bucket":[678,569,32,34],"sunflower":[691,530,26,26]}});
window.DT_SCENES = { SCENES, ZONES, paint };
})();
