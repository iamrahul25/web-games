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
