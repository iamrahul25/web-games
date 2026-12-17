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
