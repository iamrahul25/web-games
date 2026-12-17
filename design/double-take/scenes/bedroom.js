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
