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
