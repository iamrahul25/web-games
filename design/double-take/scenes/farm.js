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
