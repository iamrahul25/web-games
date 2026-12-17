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
