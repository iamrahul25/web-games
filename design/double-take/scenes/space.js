/* Moon Base: the cat plants a flag, the dog drives the buggy */
(() => {
const ball = (x, y, R, c, marks = '') => { const id = `M${x - R} ${y}A${R} ${R} 0 1 1 ${x + R} ${y}A${R} ${R} 0 1 1 ${x - R} ${y}Z`; return ci(x, y, R, c) + clip(id, marks) + ci(x, y, R, grad([[0, '#ffffff', 0.4], [0.4, '#ffffff', 0], [0.7, '#0d0a3a', 0.2], [1, '#0d0a3a', 0.65]], 0, 0, 'cx=".32" cy=".28" r=".8"')); };
function skyAll(o) {
  let s = re(0, 0, 800, 600, 0, grad([[0, '#171244'], [0.4, '#33217a'], [0.72, '#7a3f9e'], [1, '#c763a0']]));
  s += el(230, 250, 330, 130, glow('#4f7bff', 0.4), 'transform="rotate(-18 230 250)"') + el(600, 230, 330, 130, glow('#ff6fb5', 0.42), 'transform="rotate(-14 600 230)"');
  const r = rng(2); for (let i = 0; i < 170; i++) { const x = r() * 800, y = r() * 430, z = 0.7 + r() * r() * 2.4; s += ci(x, y, z, ['#ffffff', '#ffe9b8', '#bfe0ff'][i % 3], `opacity="${n((0.5 + r() * 0.5) * 10) / 10}"`); }
  for (const [x, y, k] of [[300, 40, 1], [470, 190, 0.8], [752, 250, 0.9], [40, 240, 0.8]]) s += pa(`M${x} ${y - 12 * k}Q${x} ${y} ${x + 12 * k} ${y} ${x} ${y} ${x} ${y + 12 * k} ${x} ${y} ${x - 12 * k} ${y} ${x} ${y} ${x} ${y - 12 * k}Z`, '#fff8d8');
  // ringed planet
  const p = o.planet;
  s += g('translate(664 118) rotate(-16)', pa('M-108 0A108 27 0 0 1 108 0L84 0A84 17 0 0 0-84 0Z', vol(o.ring, 0.2)) + ball(0, 0, 60, p, re(-70, -34, 140, 13, 6, li(p, 0.25)) + re(-70, -8, 140, 9, 4, dk(p, 0.14)) + re(-70, 14, 140, 15, 7, li(p, 0.2))) + pa('M-108 0A108 27 0 0 0 108 0L84 0A84 17 0 0 1-84 0Z', vol(o.ring, 0.2)) + ln('M-96 2A96 22 0 0 0 96 2', '#fff', 2, 'opacity=".5"'));
  // earth
  if (o.earth) s += ci(112, 100, 92, glow('#7fd0ff', 0.6)) + ball(112, 100, 50, '#3f9fe0', pa('M70 70C84 56 106 60 112 74 106 88 92 86 90 100 80 104 66 88 70 70ZM116 96C134 88 152 100 150 116 142 132 130 140 122 132 124 118 110 110 116 96ZM122 56C134 54 146 64 144 72 134 74 122 68 122 56Z', '#62c274') + ln('M66 122Q88 112 108 122M100 66q16-6 30 2', '#fff', 6, 'opacity=".7"'));
  if (o.red) s += ball(388, 78, 27, '#ff7d4f', ci(378, 70, 6, '#d9573a') + ci(398, 86, 8, '#d9573a') + ci(396, 64, 4, '#d9573a'));
  if (o.comet) s += g('translate(500 60) rotate(-24)', pa('M0-12C60-16 120-8 170 0 120 6 60 16 0 12Z', grad([[0, '#fff3b0', 0.95], [1, '#ff9ad0', 0]], 1, 0)) + star(0, 0, 14, '#ffe27a'));
  return s;
}
function ufo(o) {
  const c = o.ufo;
  return g('translate(262 196) rotate(-8)', pa('M-34 18H34L84 168H-84Z', grad([[0, '#d8ffb0', 0.55], [1, '#d8ffb0', 0]])) + pa('M-38-4C-38-54 38-54 38-4Z', '#bff3ff', 'opacity=".45"') + (o.pilot ? pa('M-18 0C-20-18-16-34 0-34S20-18 18 0Z', vol('#8fe06a', 0.25)) + ln('M-8-32-13-43M8-32 13-43', '#6bbf4a', 3) + ci(-13, -44, 4, '#ffe27a') + ci(13, -44, 4, '#ffe27a') + el(-7, -18, 5, 7, INK) + el(7, -18, 5, 7, INK) + ci(-5.5, -20, 1.8, '#fff') + ci(8.5, -20, 1.8, '#fff') + ln('M-5-7Q0-3 5-7', INK, 2) : '') + shine('M-30-14C-28-30-18-38-8-41', 4, 0.8)
    + pa('M-82 4C-60-14 60-14 82 4 60 26-60 26-82 4Z', vol(c, 0.3)) + el(0, -5, 42, 7, li(c, 0.35)) + [-56, -29, 0, 29, 56].map((x, i) => ci(x, 8 + (i % 4 ? 3 : 0), 5.5, ['#ffe27a', '#8ff0ff'][i % 2])).join(''));
}
function moon(o) {
  let s = pa('M0 408C80 374 170 392 260 404S420 372 520 384 700 420 800 378V600H0Z', grad([[0, '#8f7fc4'], [1, '#6f60a8']]));
  for (const [x, y, w, h] of [[60, 400, 40, 38], [330, 402, 52, 30], [470, 388, 38, 26], [770, 396, 50, 46]]) s += pa(`M${x - w} ${y + 8}L${x - w * 0.4} ${y - h * 0.7} ${x - w * 0.1} ${y - h * 0.5} ${x + w * 0.2} ${y - h} ${x + w} ${y + 8}Z`, '#7d6cb5') + pa(`M${x + w * 0.2} ${y - h}L${x + w} ${y + 8}H${x + w * 0.3}Z`, '#5f5096');
  s += pa('M0 452C120 420 260 444 400 436S660 420 800 446V600H0Z', grad([[0, '#d6cdf2'], [0.5, '#b7abe0'], [1, '#8f82c4']]));
  const crater = (x, y, w) => el(x, y, w, w * 0.3, '#8a7cc0') + el(x, y + w * 0.06, w * 0.86, w * 0.21, '#7264ab') + ln(`M${x - w * 0.9} ${n(y + w * 0.12)}A${w * 0.95} ${w * 0.29} 0 0 0 ${x + w * 0.9} ${n(y + w * 0.12)}`, '#ece6ff', 3.5, 'opacity=".8"');
  for (const [x, y, w] of [[330, 470, 38], [60, 480, 34], [470, 588, 56], [640, 478, 30], [28, 580, 46], [290, 590, 30]]) s += crater(x, y, w);
  const r = rng(13); for (let i = 0; i < 60; i++) { const x = r() * 800, y = 470 + r() * 125; s += el(x, y, 1.5 + r() * 3.5, 1 + r() * 1.6, i % 2 ? '#8476bd' : '#efe9ff'); }
  return s;
}
function rocket(o) {
  const c = o.fins, W = '#f6f3ff';
  return g('translate(560 474) scale(1.02)', soft(12, 2, 96, 13, 0.5) + ln('M-40-34-64 0M40-34 64 0M0-30V0', '#4b4272', 8) + el(-65, 0, 13, 4, '#4b4272') + el(65, 0, 13, 4, '#4b4272') + pa('M-40-92C-74-74-82-44-78-18L-38-40ZM40-92C74-74 82-44 78-18L38-40Z', vol(c, 0.28))
    + pa('M-24-30H24L32-12H-32Z', vol('#5b5288', 0.3)) + pa('M0-286C44-236 58-160 42-34H-42C-58-160-44-236 0-286Z', grad([[0, '#ffffff'], [0.45, W], [1, '#a79bd0']], 1, 0)) + pa('M0-286C20-264 33-238 41-210Q0-196-41-210C-33-238-20-264 0-286Z', vol(o.nose, 0.28)) + pa('M-49-84Q0-72 49-84L47-64Q0-52-47-64Z', vol(c, 0.2)) + ci(0, -286, 5, '#ffe27a')
    + ci(0, -152, 28, vol('#b7abe0', 0.3)) + ci(0, -152, 21, o.port) + (o.bearIn ? clip('M-21-152A21 21 0 1 1 21-152A21 21 0 1 1-21-152Z', ci(-10, -156, 6, '#b5713f') + ci(10, -156, 6, '#b5713f') + ci(0, -143, 16, vol('#c9803f', 0.2)) + ci(-5, -146, 2.2, INK) + ci(5, -146, 2.2, INK) + el(0, -139, 6, 4.5, '#f3cf9c') + ci(0, -141, 2, INK)) : '') + shine('M-14-160C-11-167-5-170 0-170', 4, 0.8) + ci(0, -104, 11, vol('#b7abe0', 0.3)) + ci(0, -104, 7.5, '#8ff0ff') + shine('M-30-190C-38-150-40-100-34-50', 5, 0.8)
    + pa('M-7-92C-7-60-9-40 0-10 9-40 7-60 7-92Z', vol(c, 0.28)));
}
const suit = (c) => pa('M-20 0C-30-28-16-50 0-50S30-28 20 0Z', vol('#f6f3ff', 0.18)) + re(-11, -32, 22, 15, 3, vol(c, 0.2)) + ci(-5, -25, 2.6, '#ffe27a') + ci(4, -25, 2.6, '#8ff0ff') + ln('M-24-12Q0-4 24-12', c, 3.5);
function catScene(o) {
  let s = ln('M358 552V424', '#e6e0ff', 5) + ci(358, 422, 6, '#ffe27a') + (o.flagUp ? pa('M360 428C384 416 402 442 436 430L430 452 436 476C404 488 384 462 360 474Z', vol(o.flag, 0.25)) + g('translate(396 452) scale(.85)', ci(0, 4, 7, '#fff') + ci(-9, -3, 3.4, '#fff') + ci(-3.5, -8, 3.4, '#fff') + ci(3.5, -8, 3.4, '#fff') + ci(9, -3, 3.4, '#fff')) : '');
  return s + g('translate(300 556) scale(1.36)', cat({ c: o.cat, body: suit(o.suitC), hat: helmet(o.suitC) }));
}
function buggy(o) {
  const c = o.buggy, wheel = (x) => ci(x, -20, 24, '#4b4272') + ci(x, -20, 15, vol('#b7abe0', 0.3)) + many(6, (i) => ln(`M${x}-20l${n(Math.cos(i * 1.047) * 13)} ${n(Math.sin(i * 1.047) * 13)}`, '#5b5288', 3)) + ci(x, -20, 4.5, '#ffe27a') + many(12, (i) => `<path transform="translate(${x} -20) rotate(${i * 30})" d="M0-25v5" stroke="#8476bd" stroke-width="4"/>`);
  return g('translate(146 556)', soft(8, 2, 112, 12, 0.5) + (o.dish ? ln('M-62-70V-108', '#e6e0ff', 4.5) + g('translate(-62 -112) rotate(-32)', pa('M-24 0C-24 18 24 18 24 0Z', vol('#f6f3ff', 0.25)) + ln('M0 2V-14', '#b7abe0', 3) + ci(0, -15, 4, '#ff6f6f')) : '') + g('translate(-8 -34) scale(1.12)', dog({ body: suit('#3d8fd6'), hat: helmet('#3d8fd6') }))
    + pa('M-84-46C-84-60-74-62-62-62H-44V-48H34L46-72H56L50-46H76C88-46 92-38 90-24H-84Z', vol(c, 0.25)) + re(-80, -32, 166, 10, 5, dk(c, 0.3)) + shine('M-74-54H-52', 4) + ci(86, -38, 7, '#fff6c8') + ci(90, -38, 30, glow('#fff3b0', 0.6)) + wheel(-54) + wheel(56));
}
function dome(o) {
  return g('translate(716 466)', soft(8, 2, 96, 11, 0.5) + pa('M-76 0C-76-92 76-92 76 0Z', vol('#8fd8f0', 0.2), 'opacity=".6"') + (o.plant ? ln('M-30 0V-30M22 0V-38', '#3c8a55', 4) + crown(5, -30, -36, 22, 20, 9, ['#2f8757', '#4fae62', '#83cb68'], 20) + crown(8, 22, -42, 20, 18, 8, ['#2f8757', '#4fae62', '#83cb68'], 20) : '') + ln('M-76 0C-76-92 76-92 76 0M-40 0C-40-60-20-70 0-70M40 0C40-60 20-70 0-70M-68-32Q0-18 68-32', '#f6f3ff', 3.4, 'opacity=".9"') + re(-82, -8, 164, 14, 6, vol('#e6e0ff', 0.25)) + shine('M-58-26C-52-44-38-54-26-59', 5, 0.75) + ln('M0-70V-92', '#e6e0ff', 4) + ci(0, -94, 6, o.beacon) + ci(0, -94, 24, glow(o.beacon, 0.8)));
}
const crystals = (x, y, k, c) => g(`translate(${x} ${y}) scale(${k})`, soft(4, 0, 46, 7) + [[-22, -50, 13, -16], [20, -44, 12, 18], [0, -74, 17, 0]].map(([a, h, w, r]) => `<g transform="translate(${a} 0) rotate(${r})">${pa(`M${-w} 0V${h * 0.7}L0 ${h} ${w} ${h * 0.7}V0Z`, vol(c, 0.32))}${pa(`M0 ${h}L${w} ${h * 0.7}V0H${w * 0.25}V${h * 0.62}Z`, dk(c, 0.3), 'opacity=".6"')}${shine(`M${-w * 0.5} ${h * 0.6}V-12`, 3, 0.6)}</g>`).join(''));
const alien = () => soft(6, 0, 40, 6) + pa('M-26 0C-32-30-22-60 0-60S32-30 26 0Q13 6 0 0-13 6-26 0Z', vol('#ff9ad0', 0.28)) + ln('M24-30C38-34 42-46 40-56M-24-28C-34-24-36-16-34-10', '#f07ab8', 8) + ln('M0-58V-72', '#f07ab8', 4) + ci(0, -74, 5.5, '#ffe27a') + ci(0, -38, 13, '#fff') + ci(1, -37, 7, INK) + ci(3, -40, 2.6, '#fff') + pa('M-9-18Q0-8 9-18Z', INK) + ci(-17, -24, 4, '#ffc4e4') + ci(17, -24, 4, '#ffc4e4');

function draw(o) {
  let s = skyAll(o) + ufo(o);
  if (o.sat) s += g('translate(480 260) rotate(18)', re(-56, -10, 32, 20, 2, vol('#3d8fd6', 0.3)) + re(24, -10, 32, 20, 2, vol('#3d8fd6', 0.3)) + ln('M-40-10v20M40-10v20M-56 0h32M24 0h32', '#bfe0ff', 1.6) + re(-26, -2, 52, 4, 0, '#e6e0ff') + re(-13, -15, 26, 30, 5, vol('#ffd07a', 0.25)) + ln('M0 15V26', '#e6e0ff', 3) + pa('M-9 25Q0 36 9 25Z', '#f6f3ff'));
  s += moon(o) + dome(o) + rocket(o) + crystals(40, 466, 0.95, o.crystal) + (o.gems ? crystals(772, 590, 1.05, '#ff9ad0') : '');
  s += buggy(o) + catScene(o) + (o.alien ? g('translate(668 570) scale(1.15)', alien()) : '') + (o.box ? g('translate(472 564)', soft(6, 2, 46, 7) + re(-34, -46, 68, 48, 6, vol('#ffb046', 0.25)) + re(-34, -28, 68, 8, 0, '#e6e0ff') + re(-9, -34, 18, 18, 4, vol('#e6e0ff', 0.3)) + shine('M-27-40H-8', 4) + star(0, -25, 4, '#ff6f6f')) : '');
  return s + finish('#0d0a3a', 0.35, '#ff9ad0', 0.12, 'cx=".8" cy=".3" r=".8"');
}
scene('space', {
  title: 'Moon Base', level: 'Easy', count: 4, win: 'Out of this world!', shade: '#2d1f66', page: ['#5a3fa8', '#3f2a86', '#291b62', '#1c1249'],
  defaults: { ring: '#ffd07a', planet: '#ff9a6a', earth: true, red: true, comet: true, ufo: '#8a7cf0', pilot: true, sat: true, fins: '#ef5a5a', nose: '#ef5a5a', port: '#8ff0ff', bearIn: true, flagUp: true, flag: '#ffb02e', cat: '#f09a45', suitC: '#ef5a5a', buggy: '#ffc440', dish: true, plant: true, beacon: '#ff6f6f', crystal: '#62e0d0', gems: true, alien: true, box: true },
  draw,
  first: ['ringed planet', 'rocket fins', 'alien', 'flag'],
  changes: [['ring', { ring: '#8ff0c0' }], ['ringed planet', { planet: '#5cc4e0' }], ['earth', { earth: false }], ['red planet', { red: false }], ['comet', { comet: false }], ['saucer', { ufo: '#4fc48a' }], ['saucer pilot', { pilot: false }], ['satellite', { sat: false }], ['rocket fins', { fins: '#3d8fd6' }], ['rocket nose', { nose: '#ffc440' }], ['bear in the rocket', { bearIn: false }], ['no flag', { flagUp: false }], ['flag', { flag: '#3d8fd6' }], ['cat', { cat: '#8e93a8' }], ['cat suit', { suitC: '#4fae62' }], ['buggy', { buggy: '#ff8fb0' }], ['dish', { dish: false }], ['dome plants', { plant: false }], ['crystals', { crystal: '#ffb046' }], ['pink crystals', { gems: false }], ['alien', { alien: false }], ['supply box', { box: false }]],
});
})();
