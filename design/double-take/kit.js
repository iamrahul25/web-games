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
