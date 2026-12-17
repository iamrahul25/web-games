/* Cosy Kitchen: the cat is cooking and the dog is hoping */
(() => {
const WOOD = '#c98a55';
function room() {
  let s = re(0, 0, 800, 600, 0, grad([[0, '#ffe9c2'], [1, '#ffd9a0']]));
  for (let x = 0; x < 800; x += 40) s += re(x, 0, 20, 260, 0, '#ffffff', 'opacity=".22"');
  // tiled splashback
  s += re(0, 248, 800, 130, 0, '#bfe3dc'); const r = rng(6);
  for (let y = 0; y < 4; y++) for (let x = -1; x < 21; x++) { const c = ['#f4fffb', '#e3f6f1', '#d3efe8', '#fbfffd'][Math.floor(r() * 4)]; s += re(x * 40 + (y % 2) * 20 + 1.5, 250 + y * 32, 37, 29, 4, c); }
  // chequered floor
  s += re(0, 530, 800, 70, 0, '#f7e6cf');
  const k = (y) => 60 + (y - 530) * 0.62;
  for (let j = 0; j < 3; j++) for (let i = -9; i < 10; i++) { const y0 = [530, 546, 568][j], y1 = [546, 568, 600][j]; if ((i + j) % 2) s += pa(`M${n(400 + i * k(y0))} ${y0}H${n(400 + (i + 1) * k(y0))}L${n(400 + (i + 1) * k(y1))} ${y1}H${n(400 + i * k(y1))}Z`, '#e08a6c', 'opacity=".8"'); }
  return s;
}
function windowView(o) {
  let s = re(272, 36, 246, 206, 8, '#a8693f') + re(268, 32, 246, 206, 8, vol('#fffaf0', 0.1)) + re(282, 46, 218, 178, 3, grad([[0, '#6cc3ee'], [1, '#dff6ea']]));
  s += clip('M282 46H500V224H282Z', ci(456, 78, 90, glow('#fff3b0', 0.9)) + ci(456, 78, 18, '#fff3b0') + (o.cloud ? cloud(350, 100, 0.52, 8) : '') + pa('M282 186C330 150 380 170 420 178S480 160 500 166V224H282Z', '#8fd08a') + pa('M282 206C340 186 420 200 500 190V224H282Z', '#5fb36a') + ci(330, 176, 17, '#4a9a5c') + ci(344, 182, 13, '#62b46a') + ci(318, 184, 12, '#62b46a'));
  s += re(387, 46, 8, 178, 0, '#fffaf0') + re(282, 134, 218, 7, 0, '#fffaf0') + re(254, 228, 274, 14, 4, vol('#fffaf0', 0.14));
  for (const m of [0, 1]) s += g(m ? 'translate(786 0) scale(-1 1)' : '', pa('M262 34H350C346 80 322 120 286 150 288 180 292 210 290 232H262Z', vol(o.curtain, 0.2)) + ln('M282 40C282 90 276 120 272 146M306 40C302 80 292 110 282 132M328 40C322 70 308 96 294 116', dk(o.curtain, 0.3), 2.4, 'opacity=".5"') + re(262, 146, 30, 8, 4, '#ffc440'));
  return s + ln('M246 32H536', '#8a5a3c', 7) + ci(246, 32, 7, '#ffc440') + ci(536, 32, 7, '#ffc440');
}
function shelves(o) {
  const plank = (y) => re(26, y + 6, 208, 7, 2, SHADE, 'opacity=".18"') + re(22, y, 212, 11, 3, vol(WOOD, 0.22)) + pa(`M44 ${y + 11}h10l-10 16zM202 ${y + 11}h10v16z`, dk(WOOD, 0.25));
  const jar = (x, y, w, h, c) => re(x, y - h, w, h, 6, '#eafaff', 'opacity=".75"') + re(x + 2.5, y - h * 0.72, w - 5, h * 0.72 - 2, 4, vol(c, 0.2)) + re(x + 1, y - h - 7, w - 2, 10, 3, vol(WOOD, 0.25)) + shine(`M${x + 6} ${y - h + 8}V${y - 10}`, 3, 0.8);
  let s = plank(104) + plank(190) + jar(34, 104, 34, 46, '#e8b04a') + jar(74, 104, 32, 42, o.jar) + jar(112, 104, 34, 50, '#8a5a3c');
  if (o.teapot) s += g('translate(192 104)', ln('M24-30C44-36 44-8 22-10', dk(o.pot, 0.15), 6) + pa('M-24-26C-36-28-40-38-46-40L-40-44C-34-42-28-36-20-34Z', o.pot) + pa('M-26-22C-26-44 26-44 26-22 26-6 16 0 0 0S-26-6-26-22Z', vol(o.pot, 0.28)) + pa('M-12-38Q0-46 12-38Z', li(o.pot, 0.2)) + ci(0, -45, 4.5, '#ffc440') + daisy(0, -19, 10) + shine('M-18-26C-17-31-13-34-9-35', 3.4));
  for (const [x, c] of [[46, '#fffaf0'], [80, o.plate], [114, '#fffaf0']]) s += ci(x + 2, 170, 20, SHADE, 'opacity=".18"') + ci(x, 168, 21, vol(c, 0.16)) + ci(x, 168, 13, 'none', 'stroke="#fff" stroke-width="2.5" opacity=".8"');
  s += g('translate(160 190) scale(.72)', mug('#ffc440')) + g('translate(204 190) scale(.72)', mug('#5cc4b0'));
  // hanging tools
  s += ln('M28 236H228', '#7b6a78', 5) + ci(28, 236, 5, '#5b4a5e') + ci(228, 236, 5, '#5b4a5e') + ln('M52 236V290', '#8a5a3c', 5) + ci(52, 300, 13, vol('#b9c3d3', 0.3)) + el(50, 297, 8, 6, '#8d97aa');
  if (o.whisk) s += ln('M92 236V272', '#e2504a', 8) + many(4, (i) => el(92, 294, 4 + i * 4.4, 23, 'none', 'stroke="#76829a" stroke-width="2.6"'));
  return s + ln('M230 236V270', '#4b4260', 7) + ci(230, 290, 23, vol('#4b4260', 0.3)) + ci(230, 290, 17, '#39304c');
}
function fridge(o) {
  const c = o.fridge; let s = soft(712, 540, 110, 12, 0.5) + re(632, 528, 18, 12, 2, '#4b4260') + re(766, 528, 18, 12, 2, '#4b4260') + re(620, 92, 180, 440, 22, vol(c, 0.16)) + re(620, 246, 180, 5, 0, dk(c, 0.35)) + re(626, 98, 168, 8, 4, '#fff', 'opacity=".45"') + shine('M636 124V180M636 350V500', 7, 0.28);
  s += re(636, 182, 10, 50, 5, vol('#f2f5fa', 0.3)) + re(636, 266, 10, 70, 5, vol('#f2f5fa', 0.3));
  if (o.drawing) s += g('translate(720 174) rotate(4)', re(-36, -42, 76, 84, 2, SHADE, 'opacity=".2"') + re(-38, -44, 76, 84, 2, '#fffdf4') + ci(18, -24, 9, '#ffc440') + pa('M-30 34C-10 18 10 30 32 22V34Z', '#7cc48a') + re(-20, 2, 24, 24, 1, '#ef7d6a') + pa('M-25 3-8-14 9 3Z', '#8a5a3c') + ln('M22 26V10', '#4a9a5c', 3) + ci(22, 6, 6, '#ff8fb0') + ci(0, -43, 6, vol('#e2504a', 0.3)));
  s += star(684, 296, 10, '#ffc440') + heart(766, 300, 1.3, '#e8628a') + re(690, 330, 60, 50, 2, '#fff3a6') + ln('M700 344h40M700 356h40M700 368h24', '#b9a45c', 3) + ci(720, 331, 5, vol('#3d8fd6', 0.3));
  if (o.basket) s += g('translate(690 92)', foliage(3, 30, 0, -34, 34, 14, 12, GREEN) + [[-18, -34, '#ef4b4b'], [2, -38, '#ffb02e'], [22, -33, '#ef4b4b']].map(([x, y, f]) => ci(x, y, 13, vol(f, 0.3))).join('') + pa('M-42-30H42L34 0H-34Z', vol('#d9a05c', 0.22)) + ln('M-39-20H39M-37-10H37', '#a8693f', 2.4));
  return s + (o.cereal ? re(744, 24, 44, 68, 3, vol('#5b8fd6', 0.22)) + ci(766, 56, 14, '#fffaf0') + star(766, 56, 7, '#ffc440') : '');
}
function counter(o) {
  let s = re(0, 386, 620, 146, 0, vol('#5aa9a0', 0.1)) + re(0, 520, 620, 14, 0, '#2c5b62') + re(0, 384, 620, 12, 0, SHADE, 'opacity=".25"');
  for (const [x, w] of [[10, 116], [134, 100], [416, 94], [518, 94]]) s += re(x, 398, w, 30, 5, vol('#7cc4b8', 0.16)) + re(x, 434, w, 82, 5, vol('#7cc4b8', 0.16)) + re(x + 10, 444, w - 20, 62, 4, 'none', 'stroke="#4d9c94" stroke-width="2.5"') + ci(x + w / 2, 413, 5, vol('#ffc440', 0.3)) + ci(x + w - 14, 474, 5, vol('#ffc440', 0.3));
  // oven
  s += re(244, 386, 164, 146, 6, vol('#eef1f6', 0.18)) + re(258, 434, 136, 80, 10, '#39304c') + re(264, 440, 124, 68, 8, o.ovenOn ? grad([[0, '#ff9a3c'], [1, '#ffd36a']]) : '#5a5270');
  s += clip('M264 440H388V508H264Z', ln('M264 490H388', '#39304c', 3) + g('translate(326 488)', pa('M-34 0C-40-22-24-34 0-34S40-22 34 0Z', vol(o.ovenOn ? '#d9853f' : '#7d6a70', 0.3)) + ln('M-16-28l6 10M0-31l4 11M16-28l3 10', '#8a4a2c', 3))) + shine('M274 498 300 446M288 500 310 448', 5, 0.25) + re(262, 424, 128, 7, 3.5, vol('#b9c3d3', 0.3));
  for (let i = 0; i < 4; i++) s += ci(270 + i * 24, 406, 7.5, vol(i === 1 ? '#e2504a' : '#4b4260', 0.3)) + ln(`M${270 + i * 24} 406v-5`, '#fff', 2);
  s += re(362, 398, 34, 15, 3, '#2b3a44') + tx(379, 410, 11, '#8ff0c0', '12:30');
  return s + re(0, 368, 622, 18, 3, vol('#e0a468', 0.22)) + re(0, 369, 620, 4, 2, '#ffe0ae', 'opacity=".8"');
}
function onTop(o) {
  let s = re(254, 362, 144, 8, 3, '#39304c');
  s += steam(318, 278, 1) + steam(344, 284, 0.8) + g('translate(326 362)', soft(6, 1, 60, 5) + re(-66, -42, 132, 9, 4.5, dk(o.pan, 0.35)) + re(-48, -56, 96, 56, 9, vol(o.pan, 0.26)) + re(-52, -62, 104, 11, 5, vol(li(o.pan, 0.12), 0.2)) + re(-9, -73, 18, 9, 4, '#39304c') + shine('M-36-42V-14', 6, 0.4));
  s += g('translate(78 368)', soft(6, 1, 62, 6) + (o.banana ? pa('M-34-44C-20-78 18-90 44-70 22-66-4-52-18-36Z', vol('#ffd84f', 0.25)) + ci(44, -70, 3.5, '#6b4330') : '') + ci(-28, -40, 17, vol('#ef4b4b', 0.3)) + ci(4, -44, 17, vol('#ff9a3c', 0.3)) + ci(32, -39, 16, vol('#7cc44f', 0.3)) + ci(-33, -46, 4, '#fff', 'opacity=".7"') + ci(27, -45, 4, '#fff', 'opacity=".6"') + pa('M-56-36H56C54-10 36 0 0 0S-54-10-56-36Z', vol(o.bowlC, 0.25)) + re(-58, -39, 116, 7, 3.5, li(o.bowlC, 0.3)) + ln('M-40-20q10 8 20 0t20 0 20 0 20 0', '#fff', 3, 'opacity=".7"'));
  // cake
  s += g('translate(540 368)', soft(6, 1, 56, 6) + re(-7, -24, 14, 22, 2, '#d5e4ea') + el(0, -2, 30, 5, vol('#eaf5f8', 0.2)) + el(0, -26, 62, 8, vol('#eaf5f8', 0.2)) + re(-46, -78, 92, 50, 8, vol('#f6d3a0', 0.2)) + re(-46, -56, 92, 7, 0, '#fffaf0') + pa('M-48-72C-48-92 48-92 48-72V-62C44-50 36-54 34-64 30-46 20-46 16-62 12-52 2-52-2-64-8-46-20-48-22-64-28-52-44-50-48-62Z', vol(o.icing, 0.22)) + (o.cherry ? ci(0, -96, 13, vol('#e2304a', 0.35)) + ci(-4, -101, 3.5, '#fff', 'opacity=".8"') + ln('M1-108Q4-120 12-122', '#4a9a5c', 3) : '') + [-30, 28].map((x) => ci(x, -86, 6, '#fffaf0')).join(''));
  return s + g('translate(440 368) scale(1.02)', mug('#e8628a', heart(0, -24, 1, '#fff'))) + steam(440, 316, 0.7);
}
function draw(o) {
  let s = room() + windowView(o) + shelves(o) + g('translate(576 166)', clockFace(36, o.clock, o.time));
  if (o.herb) s += g('translate(344 229)', pot(40, 28, '#e08a5c') + foliage(41, 34, 0, -44, 24, 20, 13, GREEN));
  s += g('translate(436 229)', pot(34, 26, '#5b8fd6') + tulip(-7, -24, 34, '#ff8fb0') + tulip(8, -24, 28, '#ffd04f'));
  // the cook stands behind the worktop
  s += g('translate(186 402) scale(1.42)', cat({ c: o.cat, hat: o.hat ? hats.chef : '', body: pa('M-13-44H13L20 0H-20Z', vol('#ffffff', 0.12)) + heart(0, -27, 0.9, '#e2504a') }));
  s += fridge(o) + counter(o) + onTop(o);
  // the dog on the mat
  s += el(470, 572, 120, 22, dk(o.mat, 0.25)) + el(470, 569, 120, 21, vol(o.mat, 0.15)) + el(470, 569, 100, 15.5, 'none', 'stroke="#fff" stroke-width="3" stroke-dasharray="10 7" opacity=".8"');
  s += g('translate(462 580) scale(1.5)', dog({ collar: '#3d7fc4' }));
  if (o.bowl) s += g('translate(640 590)', soft(4, 1, 44, 5) + el(0, -22, 30, 8, '#8a5a3c') + [[-10, -25, 6], [4, -27, 6], [14, -23, 5]].map((b) => ci(...b, '#a8693f')).join('') + pa('M-32-22C-20-14 20-14 32-22L40 0H-40Z', vol('#ffc440', 0.25)) + g('translate(0 -8) rotate(-8)', re(-9, -2.5, 18, 5, 2, '#fff') + [-9, 9].map((x) => ci(x, -3, 3.6, '#fff') + ci(x, 3, 3.6, '#fff')).join('')));
  return s + pa('M282 46H500L330 600H20Z', grad([[0, '#fff6c8', 0.2], [1, '#fff6c8', 0]]), 'pointer-events="none"') + finish('#6b3048', 0.2, '#fff1c0', 0.22, 'cx=".48" cy=".2" r=".8"');
}
scene('kitchen', {
  title: 'Cosy Kitchen', level: 'Easy', count: 3, win: 'Sharp eyes!', shade: '#5a3348', page: ['#e0946a', '#b9604f', '#85404a', '#632f3f'],
  defaults: { cloud: true, curtain: '#ef6a5b', jar: '#e2504a', teapot: true, pot: '#5b8fd6', plate: '#ffb0a0', whisk: true, fridge: '#8fd0c4', drawing: true, basket: true, cereal: true, ovenOn: true, pan: '#e2504a', banana: true, bowlC: '#5b8fd6', icing: '#ff9ac0', cherry: true, clock: '#ffb02e', time: [10, 9], herb: true, hat: true, cat: '#f09a45', mat: '#5b8fd6', bowl: true },
  draw,
  first: ['curtains', 'chef hat', 'icing'],
  changes: [['curtains', { curtain: '#5b8fd6' }], ['cloud', { cloud: false }], ['jar', { jar: '#7cc44f' }], ['no teapot', { teapot: false }], ['teapot', { pot: '#e8628a' }], ['plate', { plate: '#7fa8e6' }], ['whisk', { whisk: false }], ['fridge', { fridge: '#ffd07a' }], ['drawing', { drawing: false }], ['fruit basket', { basket: false }], ['cereal', { cereal: false }], ['oven', { ovenOn: false }], ['pan', { pan: '#3d8fd6' }], ['bananas', { banana: false }], ['fruit bowl', { bowlC: '#e8628a' }], ['icing', { icing: '#8a5a3c' }], ['cherry', { cherry: false }], ['clock', { clock: '#e2504a' }], ['clock time', { time: [4, 40] }], ['herbs', { herb: false }], ['chef hat', { hat: false }], ['cat', { cat: '#8e93a8' }], ['mat', { mat: '#e2504a' }], ['dog bowl', { bowl: false }]],
});
})();
