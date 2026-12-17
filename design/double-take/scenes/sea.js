/* Under the Sea: a coral reef, a treasure chest and the cat in a yellow submarine */
(() => {
function water(o) {
  let s = re(0, 0, 800, 600, 0, grad([[0, '#5fd3ea'], [0.35, '#2aa0cf'], [0.75, '#1c6fb0'], [1, '#174f8f']]));
  s += pa('M140 0H230L80 600H-60ZM330 0H380L330 600H200ZM520 0H600L640 600H480ZM690 0H740L860 600H760Z', grad([[0, '#e8fff6', 0.32], [0.8, '#e8fff6', 0]]));
  for (let i = 0; i < 9; i++) { let d = `M0 ${12 + i * 3}`; for (let x = 0; x <= 800; x += 40) d += `Q${x + 20} ${i % 2 ? 2 : 22} ${x + 40} ${12 + i * 3}`; s += ln(d, '#e8fffb', 2, `opacity="${0.3 - i * 0.03}"`); }
  // far whale and rocks
  if (o.whale) s += g('translate(600 148) scale(1.15)', pa('M-90 6C-90-30-40-44 10-40S80-20 92 0L110-12 124-22 132-18 126 0 126 14 132 30 116 28 102 16 88 12C60 32 10 36-30 34S-90 30-90 6Z', '#3f87b8', 'opacity=".7"') + ci(-58, -8, 4, '#1c4f8a', 'opacity=".8"') + ln('M-74 10Q-50 20-20 16', '#1c4f8a', 2.6, 'opacity=".6"'));
  s += pa('M0 410C60 360 140 380 190 350S300 380 360 372 520 340 600 366 740 350 800 370V600H0Z', '#1f6aa6', 'opacity=".7"');
  return s;
}
function floor(o) {
  let s = pa('M0 470C120 444 240 470 380 462S640 440 800 466V600H0Z', grad([[0, '#ffe2a6'], [1, '#e8b978']]));
  const r = rng(8); for (let i = 0; i < 110; i++) s += el(r() * 800, 480 + r() * 120, 1 + r() * 1.6, 0.8 + r() * 0.6, i % 2 ? '#c99358' : '#fff4d4', 'opacity=".75"');
  s += ln('M20 520q30-10 60 0t60 0M600 560q30-10 60 0t60 0M330 580q30-10 60 0t60 0', '#fff6dc', 3, 'opacity=".6"');
  return s;
}
const weed = (x, y, h, c, seed) => { const r = rng(seed); let s = ''; for (let i = 0; i < 4; i++) { const dx = (i - 1.5) * 10, d = `M${x + dx} ${y}C${n(x + dx - 18 + r() * 8)} ${y - h * 0.35} ${n(x + dx + 18)} ${y - h * 0.65} ${n(x + dx - 6 + r() * 12)} ${y - h * (0.7 + r() * 0.3)}`; s += ln(d, dk(c, 0.2), 10) + ln(d, c, 7); } return s; };
function coral(x, y, k, c, seed) {
  const r = rng(seed); let s = '';
  const arm = (x0, y0, a, l, w, d) => { const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l; s += ln(`M${n(x0)} ${n(y0)}L${n(x1)} ${n(y1)}`, c, w) + ci(x1, y1, w * 0.62, li(c, 0.3)); if (d) { arm(x1, y1, a - 0.5 - r() * 0.3, l * 0.72, w * 0.8, d - 1); arm(x1, y1, a + 0.5 + r() * 0.3, l * 0.72, w * 0.8, d - 1); } };
  arm(0, 0, -1.57, 46, 16, 3);
  return g(`translate(${x} ${y}) scale(${k})`, soft(4, 2, 64, 8, 0.4) + s);
}
const brain = (x, y, k, c) => g(`translate(${x} ${y}) scale(${k})`, soft(4, 2, 54, 7, 0.4) + pa('M-50 0C-54-40-26-60 0-60S54-40 50 0Z', vol(c, 0.25)) + ln('M-38-12C-30-30-14-22-10-38S10-46 18-30 38-30 40-14M-28-4C-20-18-4-10 0-24S22-22 28-6', dk(c, 0.25), 4));
const fish = (x, y, k, c, stripe, f = 1) => g(`translate(${x} ${y}) scale(${k * f} ${k})`, pa('M30 0C20-22-20-22-34 0-20 22 20 22 30 0L52-16V16Z', vol(c, 0.25)) + (stripe ? pa('M2-17C8-8 8 8 2 17H-10C-4 8-4-8-10-17ZM20-11C24-4 24 4 20 11L14 13C17 4 17-4 14-13Z', stripe) : '') + pa('M-6-14C4-28 16-24 18-14Z', dk(c, 0.15)) + ci(-20, -4, 5.5, '#fff') + ci(-21, -4, 3, INK) + ln('M-31 6Q-27 8-23 6', INK, 1.6));
function turtle(o) {
  const c = '#7cc49a';
  return g('translate(196 236) rotate(-10)', el(-46, 32, 26, 9, vol(c, 0.2), 'transform="rotate(30 -46 32)"') + el(46, 32, 22, 8, vol(c, 0.2), 'transform="rotate(-30 46 32)"') + el(-50, -24, 34, 11, vol(c, 0.2), 'transform="rotate(-24 -50 -24)"') + el(52, -22, 30, 10, vol(c, 0.2), 'transform="rotate(24 52 -22)"')
    + el(0, 0, 60, 42, vol(o.shell, 0.22)) + pa('M-18-14 0-26 18-14 14 8-14 8ZM-46-2-22-12-18 12-38 22ZM46-2 22-12 18 12 38 22ZM-18 14H18L8 34H-8Z', dk(o.shell, 0.2), 'opacity=".6"') + g('translate(0 -42)', ci(0, -12, 20, vol(c, 0.2)) + ci(-8, -14, 3, INK) + ci(8, -14, 3, INK) + ln('M-6-4Q0 0 6-4', INK, 2)));
}
function octopus(o) {
  const c = o.octo;
  let s = soft(10, 4, 90, 12, 0.45);
  for (const [a, b, c2, d] of [[-40, -10, -86, -4], [-24, 0, -50, 18], [-6, 4, -10, 26], [10, 4, 30, 26], [26, 0, 62, 16], [40, -10, 90, -4]]) s += ln(`M${a} -24C${a} ${b} ${(a + c2) / 2} ${b + 10} ${c2} ${d}`, dk(c, 0.18), 17) + ln(`M${a} -24C${a} ${b} ${(a + c2) / 2} ${b + 10} ${c2} ${d}`, c, 13);
  s += pa('M-48-26C-58-80-30-110 0-110S58-80 48-26C30-14-30-14-48-26Z', vol(c, 0.25)) + ci(-26, -78, 7, li(c, 0.35)) + ci(30, -84, 5, li(c, 0.35)) + el(-16, -50, 10, 12, '#fff') + el(16, -50, 10, 12, '#fff') + ci(-14, -48, 6, INK) + ci(18, -48, 6, INK) + ci(-12, -51, 2, '#fff') + ci(20, -51, 2, '#fff') + ln('M-8-30Q0-24 8-30', INK, 3) + ci(-30, -34, 6, '#ffb3c8') + ci(30, -34, 6, '#ffb3c8');
  return g('translate(708 520)', s + (o.octoHat ? g('translate(0 -92)', hats.cap('#3d8fd6')) : ''));
}
function chest(o) {
  let s = soft(10, 2, 92, 11, 0.5);
  if (o.open) s += pa('M-66-56C-66-112 66-112 66-56Z', '#6b3f2e') + pa('M-60-62C-60-104 60-104 60-62Z', vol('#a8693f', 0.2)) + many(6, (i) => ci(-40 + i * 16, -50 - (i % 2) * 8, 9, vol('#ffd04f', 0.3))) + ci(-30, -60, 9, vol('#e8628a', 0.3)) + star(26, -64, 10, '#8ff0ff') + ci(0, -60, 70, glow('#fff3b0', 0.7));
  s += re(-70, -56, 140, 58, 6, vol('#a8693f', 0.22)) + ln('M-70-34H70', '#6b3f2e', 3) + re(-74, -60, 148, 12, 4, vol(o.trim, 0.3)) + re(-54, -56, 12, 58, 0, vol(o.trim, 0.3)) + re(42, -56, 12, 58, 0, vol(o.trim, 0.3)) + re(-12, -46, 24, 26, 4, vol(o.trim, 0.3)) + pa('M0-40A4 4 0 1 0 0-32V-26', INK);
  return g('translate(452 552)', s);
}
function sub(o) {
  const c = o.sub;
  return g('translate(470 216)', el(0, 66, 120, 12, '#0f4f8a', 'opacity=".3"') + re(-30, -86, 12, 40, 3, '#8f9cb3') + re(-30, -88, 34, 10, 4, '#8f9cb3') + pa('M-110 0C-110-46-60-60 0-60S110-46 110 0 60 60 0 60-110 46-110 0Z', vol(c, 0.25)) + re(-52, -92, 90, 40, 18, vol(c, 0.25))
    + pa('M100-16 136-40V40L100 16Z', vol(dk(c, 0.15), 0.2)) + (o.prop ? g('translate(140 0)', el(0, -18, 8, 18, '#8f9cb3') + el(0, 18, 8, 18, '#8f9cb3')) : '') + ln('M-96 22Q0 40 96 22', dk(c, 0.3), 4)
    + [-50, 40].map((x, i) => ci(x, -6, 28, vol('#b9c3d3', 0.3)) + ci(x, -6, 21, grad([[0, '#bff3ff'], [1, '#4fb0d8']])) + (i === 0 && o.catSub ? clip(`M${x - 21} -6A21 21 0 1 1 ${x + 21} -6A21 21 0 1 1 ${x - 21} -6Z`, g(`translate(${x} 0) scale(.62)`, catHead({ c: o.cat }))) : '') + (i === 1 && o.fishIn ? clip(`M${x - 21} -6A21 21 0 1 1 ${x + 21} -6A21 21 0 1 1 ${x - 21} -6Z`, fish(x, -4, 0.45, '#ff8a3c', '#fff')) : '') + shine(`M${x - 13} -16C${x - 10} -22 ${x - 5} -25 ${x} -26`, 3.5, 0.85)).join('')
    + shine('M-80-26C-60-46-30-52 0-54', 6, 0.5) + ci(-104, -30, 12, '#fff', 'opacity=".35"') + ci(-120, -62, 8, '#fff', 'opacity=".3"') + ci(-112, -90, 5, '#fff', 'opacity=".25"'));
}
const jelly = (x, y, k, c) => g(`translate(${x} ${y}) scale(${k})`, many(4, (i) => ln(`M${-18 + i * 12} -4C${-24 + i * 12} 20 ${-8 + i * 12} 34 ${-16 + i * 12} 58`, c, 4, 'opacity=".75"')) + pa('M-36 0C-36-44 36-44 36 0Q30-6 24 0 18-6 12 0 6-6 0 0-6-6-12 0-18-6-24 0-30-6-36 0Z', vol(c, 0.3), 'opacity=".9"') + shine('M-24-14C-20-28-10-32-2-33', 5, 0.7) + ci(-8, -14, 2.6, INK) + ci(8, -14, 2.6, INK));
const seahorse = (o) => g('translate(84 338)', pa('M10-70C28-70 34-52 24-44 34-34 36-12 22 0 16 12 16 26 6 32-6 38-14 26-4 22 4 18 4 8-6 0-18-10-18-28-6-38-18-42-30-48-34-54-24-58-14-54-8-56-6-66 2-70 10-70Z', vol(o.horse, 0.25)) + many(5, (i) => ln(`M${4 + i * 4}-${36 - i * 8}h8`, dk(o.horse, 0.2), 2.6)) + ci(6, -58, 3.4, INK) + pa('M-20-36C-30-28-28-18-18-16Z', li(o.horse, 0.3)));
const anchor = () => g('translate(330 540) rotate(-20)', soft(4, 6, 50, 7, 0.4) + ln('M0-80V8M-22-62H22M-44-20C-44 6-20 14 0 14S44 6 44-20M-44-20l-8 8M44-20l8 8', '#5b6a86', 9) + ci(0, -92, 12, 'none', 'stroke="#5b6a86" stroke-width="7"'));
const starfish = (x, y, a, c) => g(`translate(${x} ${y}) rotate(${a})`, pa(starPath(24, 10), c, `stroke="${c}" stroke-width="10" stroke-linejoin="round"`) + many(5, (i) => ci(Math.cos(i * 1.2566 - 1.571) * 16, Math.sin(i * 1.2566 - 1.571) * 16, 2, '#fff6da')));
const shellPink = () => soft(5, 16, 28, 5) + pa('M0 18C-12 18-16 14-14 9-30 4-34-12-26-20-22-30-10-34 0-34S22-30 26-20C34-12 30 4 14 9 16 14 12 18 0 18Z', vol('#ffb3b0', 0.22)) + [-21, -11, 0, 11, 21].map((x) => ln(`M${x * 0.2} 12Q${x * 0.8}-8 ${x} ${n(-30 + Math.abs(x) * 0.42)}`, '#e27f86', 2.6)).join('');
const bubbles = (x, y, k) => many(k, (i) => ci(x + Math.sin(i * 2.3) * 8, y - i * 22, 4 + (i % 3) * 2.4, 'none', 'stroke="#ffffff" stroke-width="2" opacity=".7"'));

function draw(o) {
  let s = water(o) + (o.jellyA ? jelly(120, 90, 1, '#ff9ad0') : '') + jelly(290, 70, 0.62, '#c8a5f0') + turtle(o) + sub(o) + fish(700, 300, 1, o.fishA, '#fff') + fish(650, 350, 0.62, '#ffc440', '#3d8fd6') + (o.school ? fish(300, 340, 0.5, '#8fe0ff', null) + fish(338, 364, 0.45, '#8fe0ff', null) + fish(286, 382, 0.42, '#8fe0ff', null) : '');
  s += floor(o) + weed(40, 520, 170, '#3fae7a', 3) + weed(770, 490, 150, '#3fae7a', 4) + (o.weedR ? weed(560, 500, 120, '#7cd06a', 7) : '');
  s += coral(170, 520, 1.2, o.coral, 5) + brain(270, 530, 0.9, '#ffb46a') + coral(610, 520, 0.9, '#c8a5f0', 9) + seahorse(o) + anchor() + chest(o) + octopus(o);
  // the dog in a diving helmet sits by the chest
  s += g('translate(360 594) scale(1.25)', dog({ hat: helmet('#ffc440') + (o.bubblesD ? bubbles(18, -60, 4) : '') }));
  s += (o.star ? starfish(560, 576, 14, '#ff7d5a') : '') + g('translate(770 582)', shellPink()) + bubbles(560, 420, 5) + bubbles(200, 420, 4);
  return s + finish('#0f2f6b', 0.32, '#e8fff6', 0.16, 'cx=".4" cy="0" r=".9"');
}
scene('sea', {
  title: 'Under the Sea', level: 'Easy', count: 4, win: 'Fin-tastic!', shade: '#173a6b', page: ['#2fa6cf', '#1c7fb5', '#155d93', '#104677'],
  defaults: { whale: true, jellyA: true, shell: '#a8693f', sub: '#ffc440', prop: true, catSub: true, cat: '#f09a45', fishIn: true, fishA: '#ff8a3c', school: true, weedR: true, coral: '#ff6f91', horse: '#ffb02e', open: true, trim: '#ffc440', octo: '#a678dc', octoHat: true, bubblesD: true, star: true },
  draw,
  first: ['submarine', 'octopus hat', 'turtle shell', 'starfish'],
  changes: [['whale', { whale: false }], ['jellyfish', { jellyA: false }], ['turtle shell', { shell: '#5b8fd6' }], ['submarine', { sub: '#ff6f6f' }], ['propeller', { prop: false }], ['cat in the porthole', { catSub: false }], ['cat', { cat: '#8e93a8' }], ['fish in the porthole', { fishIn: false }], ['big fish', { fishA: '#8a63c9' }], ['little fish', { school: false }], ['seaweed', { weedR: false }], ['coral', { coral: '#4fc4e0' }], ['seahorse', { horse: '#62d08a' }], ['treasure', { open: false }], ['chest trim', { trim: '#cfd8e6' }], ['octopus', { octo: '#ff8f6a' }], ['octopus hat', { octoHat: false }], ['dog bubbles', { bubblesD: false }], ['starfish', { star: false }]],
});
})();
