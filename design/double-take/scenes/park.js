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
