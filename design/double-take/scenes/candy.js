/* Candy Land: a chocolate river, a gingerbread house and a wafer boat */
(() => {
const CREAM = '#fff6e6', CHOC = '#7a4534', BISC = '#d9954f';
const swirl = (R, c) => ci(0, 0, R, CREAM) + many(6, (i) => `<path transform="rotate(${i * 60})" d="M0 0C${n(R * 0.5)} ${n(-R * 0.1)} ${n(R * 0.75)} ${n(R * 0.3)} ${n(R * 0.5)} ${n(R * 0.866)}A${R} ${R} 0 0 0 ${R} 0C${n(R * 0.7)} ${n(-R * 0.35)} ${n(R * 0.35)} ${n(-R * 0.3)} 0 0Z" fill="${c}"/>`) + ci(0, 0, R, grad([[0, '#ffffff', 0.5], [0.4, '#ffffff', 0.05], [1, '#5a1f52', 0.3]], 0, 0, 'cx=".34" cy=".3" r=".75"')) + shine(`M${n(-R * 0.66)} ${n(-R * 0.36)}C${n(-R * 0.54)} ${n(-R * 0.6)} ${n(-R * 0.34)} ${n(-R * 0.72)} ${n(-R * 0.16)} ${n(-R * 0.76)}`, R * 0.12, 0.85);
const pop = (x, y, h, R, c, bow) => g(`translate(${x} ${y})`, soft(6, 2, R * 0.8, 6) + re(-4, -h, 8, h, 4, grad([[0, '#fff'], [1, '#d9cfe0']], 1, 0)) + g(`translate(0 ${-h})`, swirl(R, c)) + (bow ? g(`translate(0 ${-h + R + 8}) scale(1.2)`, bowTie(0, bow)) : ''));
function cane(x, y, h, k, c) {
  const d = `M0 0V${-h + 26}C0 ${-h - 6} 44 ${-h - 6} 44 ${-h + 26}V${-h + 36}`;
  return g(`translate(${x} ${y}) scale(${k} 1)`, soft(8, 1, 26, 5) + ln(d, '#c9a5b8', 19) + ln(d, CREAM, 16) + `<path d="${d}" fill="none" stroke="${c}" stroke-width="16" stroke-dasharray="13 15"/>` + shine(`M-4 -4V${-h + 28}`, 3.5, 0.6));
}
const gumdrop = (x, y, k, c) => g(`translate(${x} ${y}) scale(${k})`, soft(4, 0, 34, 5) + pa('M-28 0C-28-34-14-48 0-48S28-34 28 0Q0 6-28 0Z', vol(c, 0.3)) + many(12, (i) => ci(-18 + (i * 17) % 38, -6 - (i * 11) % 34, 1.5, '#fff', 'opacity=".8"')) + shine('M-16-20C-14-32-8-38-2-40', 4.5, 0.6));

function back(o) {
  let s = re(0, 0, 800, 400, 0, grad([[0, '#8fd0f5'], [0.45, '#ffd3ea'], [0.9, '#fff0d8']]));
  ['#ff7d9c', '#ffb46a', '#ffe27a', '#9ce6b4', '#8fc8f7', '#c8a5f0'].forEach((c, i) => { s += `<circle cx="330" cy="330" r="${252 - i * 15}" fill="none" stroke="${c}" stroke-width="15.5" opacity=".85"/>`; });
  const pink = ['#ffffff', '#ffe3f1', '#f7a8cf'];
  s += cloud(112, 92, 1, 8, pink, '#f29cc6') + (o.cloud ? cloud(540, 78, 0.95, 11, ['#ffffff', '#e6f6ff', '#a9d8f5'], '#97cbed') : '') + cloud(734, 60, 0.6, 23, pink, '#f29cc6');
  // ice-cream mountains
  const peak = (x, y, w, h, c, sauce, cherry) => { const q = (a, b) => `${n(x + w * a)} ${n(y - h * b)}`; return pa(`M${q(-1, 0)}C${q(-0.7, 0.5)} ${q(-0.4, 1)} ${q(0, 1)}S${q(0.7, 0.5)} ${q(1, 0)}Z`, vol(c, 0.16)) + pa(`M${q(-0.47, 0.72)}C${q(-0.3, 0.96)} ${q(-0.16, 1.02)} ${q(0, 1.02)}S${q(0.32, 0.96)} ${q(0.5, 0.7)}C${q(0.46, 0.5)} ${q(0.34, 0.52)} ${q(0.3, 0.68)} ${q(0.22, 0.36)} ${q(0.06, 0.38)} ${q(0.04, 0.64)} ${q(-0.06, 0.46)} ${q(-0.22, 0.5)} ${q(-0.24, 0.7)} ${q(-0.34, 0.54)} ${q(-0.5, 0.6)} ${q(-0.47, 0.72)}Z`, vol(sauce, 0.28)) + (cherry ? ci(x, y - h - 13, 14, vol('#e2304a', 0.35)) + ci(x - 4, y - h - 18, 3.5, '#fff', 'opacity=".8"') + ln(`M${x + 2} ${y - h - 24}q3-14 12-16`, '#4a9a5c', 3) : ''); };
  return s + peak(300, 334, 130, 150, '#fff3d6', o.sauce, o.topCherry) + peak(166, 336, 110, 96, '#ffd0e4', '#ff7da8') + peak(440, 334, 110, 100, '#cdf3e4', CHOC);
}
function land() {
  let s = pa('M0 330C120 296 260 318 400 312S680 296 800 318V600H0Z', grad([[0, '#c9f5df'], [0.4, '#a6ecd2'], [1, '#7fd6bd']]));
  const r = rng(15), C = ['#ff7da8', '#ffd04f', '#8fc8f7', '#ffffff', '#c8a5f0'];
  for (let i = 0; i < 120; i++) { const x = r() * 800, y = 345 + r() * 250; s += `<rect transform="translate(${n(x)} ${n(y)}) rotate(${n(r() * 180)})" x="-4.5" y="-1.5" width="9" height="3" rx="1.5" fill="${C[i % 5]}"/>`; }
  // chocolate river
  s += pa('M250 318C330 352 110 372 120 420S420 470 400 520 250 580 230 606H520C540 560 590 530 560 490S300 420 320 396 420 350 330 316Z', '#f9e3c6') + pa('M262 318C340 354 126 376 136 418S434 468 414 518 270 578 252 606H502C524 560 574 528 546 492S284 424 306 394 404 350 320 316Z', grad([[0, '#a9694a'], [0.5, '#8a5240'], [1, '#6a3b32']]));
  return s + ln('M180 416C240 452 400 452 470 510M300 590C330 560 440 556 480 520M200 392C230 372 300 372 316 350', '#c98d68', 5, 'opacity=".75"') + ln('M230 410C290 440 380 440 440 474M360 590C380 572 440 566 470 548', '#fff', 3, 'opacity=".35"');
}
function house(o) {
  let s = soft(16, 4, 168, 18, 0.45) + pa('M-118 0V-128L0-232 118-128V0Z', vol(BISC, 0.2)) + pa('M60 0V-180L118-128V0Z', SHADE, 'opacity=".12"');
  if (o.chimney) s += re(52, -250, 36, 76, 3, vol('#c9803f', 0.2)) + many(4, (i) => re(52 + (i % 2) * 18, -232 + i * 14, 18, 7, 0, '#ff7da8')) + pa('M46-252C46-266 94-266 94-252 94-238 84-240 82-248 78-234 68-234 66-246 60-236 46-238 46-252Z', CREAM);
  s += pa('M0-262-152-124-132-104 0-222 132-104 152-124Z', vol('#ff8fb5', 0.2));
  s += pa('M-154-126C-162-112-146-100-136-108-130-92-114-96-114-112-104-100-88-106-92-128-78-118-64-128-68-146-54-138-42-148-46-166-30-158-20-170-22-186-10-178 10-178 22-186 20-170 30-158 46-166 42-148 54-138 68-146 64-128 78-118 92-128 88-106 104-100 114-112 114-96 130-92 136-108 146-100 162-112 154-126L0-266Z', vol(CREAM, 0.12));
  [['#e2504a', -104, -146], ['#ffc440', -70, -178], ['#4fae62', -36, -210], ['#8a63c9', 36, -210], ['#3d8fd6', 70, -178], ['#ff7da8', 104, -146]].forEach(([c, x, y]) => { s += ci(x, y, 12, vol(c, 0.32)) + ci(x - 3, y - 4, 3, '#fff', 'opacity=".7"'); });
  if (o.heart) s += heart(0, -134, 2.6, '#e2504a') + heart(-3, -138, 0.9, '#ff9aa6');
  s += pa('M-34 0V-62C-34-92 34-92 34-62V0Z', CREAM) + pa('M-27 0V-60C-27-82 27-82 27-60V0Z', vol(o.door, 0.2)) + ln('M-9 0V-74M9 0V-74', dk(o.door, 0.3), 2.5) + ci(17, -34, 4.5, '#ffc440');
  // round windows, the cat in one
  for (const x of [-76, 76]) s += ci(x, -66, 31, CREAM) + ci(x, -66, 25, grad([[0, '#fff2b8'], [1, '#ffc964']])) + (x < 0 && o.catIn ? clip('M-101-66A25 25 0 0 0-51-66V-112H-101Z', g('translate(-76 -63) scale(.98)', catHead({ c: o.cat }))) : ln(`M${x - 25}-66h50M${x}-91v50`, CREAM, 4));
  s += many(6, (i) => ci(-102 + i * 12, -14, 4.5, ['#ff7da8', '#8fc8f7'][i % 2])) + many(6, (i) => ci(42 + i * 12, -14, 4.5, ['#8fc8f7', '#ff7da8'][i % 2]));
  return s + pa('M-122-2C-122-14-104-14-100-4-92-14-76-12-74-2-66-12-46-12-40 0H-34L-122 6ZM122-2C122-14 104-14 100-4 92-14 76-12 74-2 66-12 46-12 40 0H34L122 6Z', CREAM);
}
function bear(x, y, k, c) {
  const f = grad([[0, li(c, 0.5)], [0.5, c], [1, dk(c, 0.22)]], 0.5, 1);
  return g(`translate(${x} ${y}) scale(${k})`, soft(8, 0, 40, 6) + ci(-16, -82, 10, f) + ci(16, -82, 10, f) + el(-16, -7, 13, 9, f) + el(16, -7, 13, 9, f) + el(0, -30, 26, 28, f) + el(-26, -38, 8, 14, f, 'transform="rotate(28 -26 -38)"') + el(26, -38, 8, 14, f, 'transform="rotate(-28 26 -38)"') + ci(0, -68, 22, f) + el(0, -28, 15, 17, li(c, 0.55), 'opacity=".55"') + ci(-8, -70, 2.8, INK) + ci(8, -70, 2.8, INK) + el(0, -62, 9, 6.5, li(c, 0.6)) + el(0, -64, 3.4, 2.4, INK) + ln('M-4-60Q0-56 4-60', INK, 1.8) + shine('M-13-80C-8-87 0-88 6-87M-17-44C-15-50-11-54-8-55', 4, 0.7));
}
const cupcake = (x, y, k, c) => g(`translate(${x} ${y}) scale(${k})`, soft(6, 0, 44, 6) + pa('M-36-44H36L26 0H-26Z', vol('#8fc8f7', 0.2)) + ln('M-24-42-18-2M-8-42-6-2M8-42 6-2M24-42 18-2', '#5f9fd6', 3) + pa('M-42-42C-50-58-34-68-28-66-30-82-12-88-8-86-6-102 14-106 14-92 12-88 30-84 26-68 40-70 50-54 42-42 20-34-20-34-42-42Z', vol(c, 0.22)) + ln('M-28-64C-8-56 16-58 26-68M-8-84C2-80 10-84 14-92', dk(c, 0.22), 3, 'opacity=".6"') + many(9, (i) => `<rect transform="translate(${-30 + (i * 23) % 62} ${-48 - (i * 13) % 34}) rotate(${i * 47})" x="-4" y="-1.5" width="8" height="3" rx="1.5" fill="${['#e2504a', '#ffc440', '#4fae62', '#3d8fd6'][i % 4]}"/>`) + ci(4, -104, 9, vol('#e2304a', 0.35)));
const donut = (x, y, k, c) => g(`translate(${x} ${y}) scale(${k})`, soft(8, 38, 48, 7) + pa('M-46 0A46 42 0 1 0 46 0 46 42 0 1 0-46 0ZM-15 0A15 13 0 1 1 15 0 15 13 0 1 1-15 0Z', vol(BISC, 0.28), 'fill-rule="evenodd"') + pa('M-41-2C-42-28-22-38 0-38S42-28 41-2C42 10 34 14 30 22 22 18 20 30 8 28-2 24-8 34-18 26-26 16-34 20-38 10-40 6-41 2-41-2ZM-16 0A16 13.5 0 1 1 16 0 16 13.5 0 1 1-16 0Z', vol(c, 0.22), 'fill-rule="evenodd"')
  + many(14, (i) => { const a = i * 0.449 + 0.2, R = 22 + (i % 3) * 5; return `<rect transform="translate(${n(Math.cos(a) * R * 1.1)} ${n(Math.sin(a) * R * 0.9 - 3)}) rotate(${i * 53})" x="-4.5" y="-1.6" width="9" height="3.2" rx="1.6" fill="${['#ffffff', '#ffc440', '#8fc8f7', '#a6ecd2'][i % 4]}"/>`; }) + shine('M-31-12C-27-24-16-30-6-32', 4, 0.6));
const sweet = (x, y, a, c) => g(`translate(${x} ${y}) rotate(${a})`, el(4, 16, 34, 6, SHADE, 'opacity=".22"') + pa('M-16 0-42-15-37 0-42 15ZM16 0 42-15 37 0 42 15Z', vol(li(c, 0.2), 0.2)) + ci(0, 0, 19, vol(c, 0.3)) + ln('M-11-13Q-2 0-11 13M3-18Q12 0 3 18', '#fff', 4.5, 'opacity=".85"') + shine('M-12-7C-9-12-5-14-2-15', 3, 0.8));
// a wafer boat with the dog on board
const boat = (o) => g('translate(262 430) scale(1.06)', el(4, 8, 66, 8, '#4f2a28', 'opacity=".45"') + ln('M30-22V-118', CREAM, 6) + pa('M34-116C62-104 72-70 70-42L34-36Z', vol(o.sail, 0.2)) + star(50, -70, 9, '#fff') + g('translate(-10 4)', dog({ collar: '#3d7fc4' })) + pa('M-62-24H66C62 0 50 10 34 10H-32C-48 10-58 0-62-24Z', vol(BISC, 0.22)) + ln('M-56-10H62M-40-22-30 8M-14-22-10 10M12-22V10M38-22 34 10', '#a8662f', 2.4, 'opacity=".7"') + re(-66, -29, 136, 8, 4, vol('#efb878', 0.2)) + ln('M-74 12q12-6 24 0t24 0M20 14q12-6 24 0t24 0', '#e0b090', 3, 'opacity=".8"'));
const bean = (x, y, a, c) => g(`translate(${x} ${y}) rotate(${a})`, el(3, 9, 15, 4, SHADE, 'opacity=".22"') + pa('M-15 0C-15-12 0-9 6-9S17-5 15 4 4 10 0 6-15 10-15 0Z', vol(c, 0.32)) + shine('M-9-3Q-6-6-1-5', 2.6, 0.8));

function draw(o) {
  let s = back(o) + land();
  s += pop(62, 402, 150, 46, o.popA, '#3d8fd6') + pop(500, 372, 96, 30, '#4fb9a0') + gumdrop(148, 366, 0.8, '#c8a5f0') + gumdrop(452, 366, 0.72, '#ffc440');
  s += g('translate(650 476) scale(.98)', house(o)) + boat(o) + (o.caneUp ? cane(512, 480, 112, -1, o.cane) : '');
  s += gumdrop(32, 468, 1.05, o.gum) + (o.bearA ? bear(124, 540, 1.12, o.bear) : '') + bear(206, 566, 0.82, '#ffb02e') + (o.cake ? cupcake(50, 590, 0.98, '#ff9ac0') : '');
  s += donut(612, 542, 1.04, o.donut) + (o.sweet ? sweet(352, 560, -16, '#8a63c9') : '') + cane(784, 586, 130, -1, '#4fae62') + (o.beans ? bean(694, 554, 20, '#e2504a') + bean(724, 566, -30, '#3d8fd6') + bean(704, 584, 8, '#ffc440') : '');
  if (o.butter) s += g('translate(626 168) rotate(12) scale(.95)', butterfly('#8a63c9'));
  return s + finish('#8a2f6b', 0.2, '#fffbe0', 0.2);
}
scene('candy', {
  title: 'Candy Land', level: 'Easy', count: 3, win: 'Sweet success!', shade: '#6b2f5c', page: ['#f58fb8', '#d15f9c', '#96407f', '#6f2f68'],
  defaults: { cloud: true, sauce: '#7a4534', topCherry: true, chimney: true, heart: true, door: '#7a4534', catIn: true, cat: '#f09a45', sail: '#e2504a', popA: '#ff5f8f', cane: '#e2504a', caneUp: true, gum: '#4fb9a0', bearA: true, bear: '#e2404a', cake: true, donut: '#ff8fb5', sweet: true, beans: true, butter: true },
  draw,
  first: ['sail', 'gummy bear', 'lollipop'],
  changes: [['cloud', { cloud: false }], ['sauce', { sauce: '#e2504a' }], ['cherry', { topCherry: false }], ['chimney', { chimney: false }], ['roof heart', { heart: false }], ['door', { door: '#3d8fd6' }], ['cat in the window', { catIn: false }], ['cat', { cat: '#8e93a8' }], ['sail', { sail: '#3d8fd6' }], ['lollipop', { popA: '#3d8fd6' }], ['cane', { cane: '#3d8fd6' }], ['no cane', { caneUp: false }], ['gumdrop', { gum: '#ff7da8' }], ['no gummy bear', { bearA: false }], ['gummy bear', { bear: '#4fae62' }], ['cupcake', { cake: false }], ['doughnut', { donut: '#7a4534' }], ['sweet', { sweet: false }], ['jelly beans', { beans: false }], ['butterfly', { butter: false }]],
});
})();
