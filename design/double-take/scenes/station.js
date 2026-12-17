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
