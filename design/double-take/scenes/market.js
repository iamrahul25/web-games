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
