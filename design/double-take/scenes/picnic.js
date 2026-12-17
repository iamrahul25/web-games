/* Picnic from Above: a gingham blanket on the grass, seen from straight overhead */
(() => {
// lying-flat things cast a short shadow down and to the right
const flat = (x, y, a, s) => g(`translate(${x} ${y}) rotate(${a})`, s);
const drop = (d, k = 6) => pa(d, SHADE, `opacity=".22" transform="translate(${k} ${k})"`);
function grass() {
  let s = re(0, 0, 800, 600, 0, grad([[0, '#8fd06a'], [1, '#5fae5a']], 1, 1));
  const r = rng(3);
  for (let i = 0; i < 260; i++) { const x = r() * 800, y = r() * 600; s += ln(`M${n(x)} ${n(y)}l${n(r() * 6 - 3)} -${n(5 + r() * 6)}`, i % 3 ? '#4f9e50' : '#b8e68a', 2.2, 'opacity=".6"'); }
  for (let i = 0; i < 16; i++) s += daisy(r() * 800, r() * 600, 6 + r() * 3);
  return s;
}
function blanket(o) {
  const c = o.cloth, B = 'M80 70 740 40 760 560 60 580Z';
  let s = drop(B, 10) + pa(B, '#fffaf0');
  s += clip(B, `<g transform="rotate(-2.5 400 300)">${many(16, (i) => re(40 + i * 46, -20, 23, 660, 0, c, 'opacity=".55"'))}${many(14, (i) => re(20, -20 + i * 46, 780, 23, 0, c, 'opacity=".55"'))}</g>`);
  return s + ln('M80 70 740 40 760 560 60 580Z', '#fff', 4, 'opacity=".55" stroke-dasharray="2 9"');
}
const plate = (R, rim = '#fffaf0') => drop(`M${-R} 0A${R} ${R} 0 1 0 ${R} 0A${R} ${R} 0 1 0 ${-R} 0Z`) + ci(0, 0, R, vol(rim, 0.12)) + ci(0, 0, R * 0.76, '#f3efe6') + ci(0, 0, R * 0.76, 'none', 'stroke="#fff" stroke-width="2"');
function basket(o) {
  const c = '#d9a05c';
  let s = drop('M-110-70H110V70H-110Z', 10) + re(-110, -70, 220, 140, 14, vol(c, 0.18)) + clip('M-102-62H102V62H-102Z', many(10, (i) => re(-102, -62 + i * 14, 204, 7, 0, '#b9783f', 'opacity=".35"')) + many(16, (i) => re(-102 + i * 14, -62, 7, 124, 0, '#ffd9a0', 'opacity=".25"')));
  // open lid shows the inside: a cloth, bread and a bottle
  s += re(-96, -56, 192, 112, 10, '#8a5a3c') + pa('M-96-56H96L60 0-96 30Z', vol(o.napkin, 0.12)) + many(5, (i) => re(-96 + i * 38, -56, 19, 84, 0, '#fff', 'opacity=".35"'));
  s += g('translate(30 14) rotate(-24)', el(0, 0, 58, 19, vol('#e5a35c', 0.3)) + ln('M-30-10l8 18M-8-14l8 26M14-12l8 22M36-6l6 12', '#b9763a', 3.4));
  if (o.bottle) s += g('translate(-50 20) rotate(30)', re(-16, -46, 32, 74, 10, vol('#4fae62', 0.2), 'opacity=".9"') + re(-7, -66, 14, 24, 3, vol('#3c8a4c', 0.2)) + re(-14, -18, 28, 26, 2, '#fffaf0') + heart(0, -6, 0.7, '#e2504a'));
  return s + ln('M-118-6C-150-6-150 6-118 6M118-6C150-6 150 6 118 6', '#8a5a3c', 7);
}
function watermelon(o) {
  const d = 'M-62 0A62 62 0 0 0 62 0Z';
  return drop(d) + pa(d, '#3c8a4c') + pa('M-56 0A56 56 0 0 0 56 0Z', '#e8f6c2') + pa('M-50 0A50 50 0 0 0 50 0Z', vol(o.melon, 0.12)) + (o.seeds ? [[-26, 14, -30], [-8, 24, -10], [12, 22, 15], [30, 12, 34], [0, 38, 0], [-22, 32, -24], [22, 34, 24]].map(([x, y, a]) => el(x, y, 2.6, 5, INK, `transform="rotate(${a} ${x} ${y})"`)).join('') : '');
}
const sandwich = (o) => drop('M-60-50H60V50H-60Z') + pa('M-58-46 58-46 58 46Z', '#f3d08a') + (o.lettuce ? pa('M-62-40L-50-50-40-44-30-52-20-42 0-54 10-46 22-56 38-44 50-52 64-46 64-30 70-20 62-8 68 4 60 14 66 28 58 38 64 52 52 52Z', '#6cc454') : '') + pa('M-56-46 56-46 56 44Z', '#ff8f6a', 'opacity=".95"') + pa('M-56-44 52-44 52 40Z', vol('#ffe6b0', 0.15)) + ln('M-56-44 52-44 52 40Z', '#d99a54', 7) + ci(18, -16, 4, '#d9a05c', 'opacity=".5"') + ci(34, -26, 3, '#d9a05c', 'opacity=".5"');
function strawberries(o) {
  const berry = (x, y, a) => flat(x, y, a, pa('M0 18C-14 10-16-6-12-12-6-18 6-18 12-12 16-6 14 10 0 18Z', vol('#ef3d4a', 0.3)) + pa('M-10-12-4-20 0-14 4-20 10-12 0-8Z', '#4fae62') + many(6, (i) => ci(-6 + (i % 3) * 6, -4 + Math.floor(i / 3) * 9, 1.3, '#ffe08a')));
  return drop('M-56 0A56 56 0 1 0 56 0A56 56 0 1 0-56 0Z') + ci(0, 0, 56, vol(o.bowl, 0.2)) + ci(0, 0, 47, dk(o.bowl, 0.15)) + berry(-18, -16, -20) + berry(16, -18, 30) + berry(-22, 16, 160) + berry(14, 18, 200) + berry(0, 0, 80);
}
const lemonade = (o) => drop('M-40 0A40 40 0 1 0 40 0A40 40 0 1 0-40 0Z') + ci(0, 0, 40, '#eafaff', 'opacity=".85"') + ci(0, 0, 34, vol(o.drink, 0.15)) + [[-12, -12], [12, 6], [-8, 14]].map(([x, y]) => re(x - 7, y - 7, 14, 14, 3, '#ffffff', 'opacity=".55"')).join('') + (o.lemon ? g('translate(16 -16)', ci(0, 0, 15, '#ffe27a') + ci(0, 0, 12, '#fff3b0') + many(6, (i) => `<path transform="rotate(${i * 60})" d="M0 0 10-4 10 4Z" fill="#ffe27a"/>`)) : '') + ln('M-24 22 30-34', '#ff8fb0', 6) + ln('M-24 22 30-34', '#fff', 2, 'stroke-dasharray="4 4"');
const cheese = () => drop('M-46 30 46 30 46-30Z') + pa('M-46 30 46 30 46-30Z', vol('#ffd04f', 0.2)) + ci(24, 12, 7, '#f0b52f') + ci(36, -10, 5, '#f0b52f') + ci(8, 22, 4, '#f0b52f');
const grapes = (c) => many(13, (i) => { const x = ((i * 37) % 60) - 30, y = Math.floor(i / 4) * 16 - 22 + (i % 2) * 5; return ci(x + 2, y + 3, 11, SHADE, 'opacity=".2"') + ci(x, y, 11, vol(c, 0.32)) + ci(x - 3, y - 4, 3, '#fff', 'opacity=".55"'); }) + ln('M0-34C2-46 8-52 16-54', '#6b4330', 4) + leaf(8, -44, 14, -30, '#4fae62');
const cookie = (x, y, c) => g(`translate(${x} ${y})`, ci(2, 3, 18, SHADE, 'opacity=".2"') + ci(0, 0, 18, vol('#e5a35c', 0.25)) + [[-6, -6], [7, -4], [-2, 7], [8, 8], [-9, 4]].map(([a, b]) => ci(a, b, 3, c)).join(''));
const cupcake = (c) => ci(3, 4, 36, SHADE, 'opacity=".22"') + ci(0, 0, 36, '#8fc8f7') + many(16, (i) => `<path transform="rotate(${i * 22.5})" d="M0-36V-27" stroke="#5f9fd6" stroke-width="2.4"/>`) + ci(0, 0, 28, vol(c, 0.25)) + pa('M0-22C12-22 22-12 22 0S12 22 0 22-22 12-22 0-12-22 0-22ZM0-10C6-10 10-6 10 0S6 10 0 10-10 6-10 0-6-10 0-10Z', dk(c, 0.12), 'fill-rule="evenodd" opacity=".6"') + ci(0, 0, 8, vol('#e2304a', 0.3));
const cutlery = (c) => drop('M-40-62H40V62H-40Z', 4) + re(-40, -62, 80, 124, 6, vol(c, 0.12)) + re(-40, -62, 80, 124, 6, 'none', 'stroke="#fff" stroke-width="3" stroke-dasharray="6 5" opacity=".7"') + g('translate(-14 0)', re(-4, -10, 8, 62, 4, '#cfd8e6') + pa('M-10-52V-30Q-10-18 0-18 10-18 10-30V-52M-3.500-52V-30M3.500-52V-30', 'none', 'stroke="#cfd8e6" stroke-width="3.400" stroke-linecap="round"')) + g('translate(16 0)', re(-4, -6, 8, 58, 4, '#cfd8e6') + pa('M-6-8V-50C6-46 8-30 6-8Z', '#e4eaf3'));
const sunhat = (o) => drop('M-80 0A80 80 0 1 0 80 0A80 80 0 1 0-80 0Z') + ci(0, 0, 80, vol('#f3d08a', 0.14)) + many(4, (i) => ci(0, 0, 70 - i * 9, 'none', 'stroke="#d9b06c" stroke-width="2" opacity=".6"')) + ci(0, 0, 44, vol('#f6dca0', 0.2)) + ci(0, 0, 44, 'none', `stroke="${o.band}" stroke-width="9"`) + (o.flower ? g('translate(28 -32)', daisy(0, 0, 16, '#fffaf0', '#ffc440')) : '');
const glasses = () => g('rotate(-14)', ln('M-46-4C-56-8-60-16-60-22M46-4C56-8 60-16 60-22', INK, 3.5) + ci(-24, 0, 21, INK) + ci(24, 0, 21, INK) + ci(-24, 0, 17, grad([[0, '#5a4f8a'], [1, '#2b2438']])) + ci(24, 0, 17, grad([[0, '#5a4f8a'], [1, '#2b2438']])) + ln('M-6-2Q0-8 6-2', INK, 3.6) + shine('M-34-6-26-12M14-6 22-12', 3, 0.6));
const book = (o) => drop('M-70-50H70V50H-70Z') + re(-70, -50, 140, 100, 6, vol(o.book, 0.18)) + re(-62, -44, 60, 88, 2, '#fffdf4') + re(2, -44, 60, 88, 2, '#fdf6e6') + many(6, (i) => re(-54, -32 + i * 12, 44, 3, 1, '#c9c2b4') + re(10, -32 + i * 12, 44, 3, 1, '#c9c2b4')) + ln('M0-48V48', dk(o.book, 0.3), 3) + re(30, -60, 10, 34, 0, '#e2504a');
const ladybug = () => el(3, 4, 14, 16, SHADE, 'opacity=".22"') + ci(0, -16, 8, INK) + el(0, 0, 14, 16, vol('#ef3d4a', 0.25)) + ln('M0-14V16', INK, 2) + [[-7, -4], [7, -4], [-6, 8], [6, 8]].map(([x, y]) => ci(x, y, 3, INK)).join('');
const ants = () => many(6, (i) => g(`translate(${i * 22} ${Math.sin(i) * 6}) rotate(${-10 + i * 3})`, ci(-6, 0, 3.4, INK) + ci(0, 0, 3, INK) + ci(7, 0, 4, INK) + ln('M0 0-4-6M0 0 4-6M0 0-4 6M0 0 4 6', INK, 1.2)));
// the dog looks over the bottom edge, the cat naps on a cushion
const peek = (o) => g('translate(400 604)', g('translate(0 -64) scale(1.55)', dogHead({ hat: o.dogHat ? g('translate(0 -16)', hats.party('#3d8fd6')) : '' })) + el(-64, -22, 20, 14, vol('#fff3df', 0.1)) + el(64, -22, 20, 14, vol('#fff3df', 0.1)) + ln('M-70-26v8M-62-26v8M58-26v8M66-26v8', '#caa27c', 2));

function draw(o) {
  let s = grass() + (o.frisbee ? flat(748, 80, 0, ci(4, 6, 40, SHADE, 'opacity=".25"') + ci(0, 0, 40, vol(o.disc, 0.22)) + ci(0, 0, 28, 'none', `stroke="${dk(o.disc, 0.2)}" stroke-width="3"`) + ci(0, 0, 14, 'none', `stroke="${dk(o.disc, 0.2)}" stroke-width="3"`)) : '') + blanket(o);
  s += flat(600, 150, 4, basket(o)) + flat(178, 150, -8, plate(78) + watermelon(o)) + flat(380, 140, 6, plate(66, o.plate) + g('scale(.8)', sandwich(o)));
  s += flat(214, 336, 0, strawberries(o)) + flat(402, 316, 0, lemonade(o)) + flat(558, 342, 14, plate(62) + g('translate(-14 -10)', cheese()) + (o.grapes ? g('translate(22 20) scale(.7)', grapes(o.grape)) : ''));
  s += flat(700, 330, 0, cupcake(o.icing)) + (o.cookies ? cookie(98, 448, '#6b4330') + cookie(136, 476, '#6b4330') + cookie(96, 500, '#e2504a') : '') + flat(260, 488, 10, cutlery(o.napkin2)) + flat(574, 498, -10, book(o));
  s += flat(700, 470, 18, glasses());
  // the cat naps on a cushion in the corner
  s += flat(120, 280, -8, drop('M-70-52H70V52H-70Z') + re(-70, -52, 140, 104, 24, vol(o.cushion, 0.18)) + many(4, (i) => ci(-42 + i * 28, 0, 4, dk(o.cushion, 0.3))) + g('translate(4 30)', napCat(o.cat)));
  s += flat(722, 556, 0, sunhat(o)) + (o.bug ? flat(470, 210, 30, ladybug()) : '') + (o.ants ? g('translate(110 572)', ants()) : '') + (o.butter ? g('translate(498 80) rotate(-10) scale(1.1)', butterfly('#5b8fd6')) : '') + peek(o);
  return s + finish('#2c5a2c', 0.24, '#fff6c8', 0.22);
}
scene('picnic', {
  title: 'Picnic from Above', level: 'Easy', count: 4, win: 'Delicious work!', shade: '#2c4a2c', page: ['#e86a5c', '#bf4a4a', '#8a3440', '#682a36'],
  defaults: { cloth: '#e2504a', napkin: '#5b8fd6', bottle: true, melon: '#ff5a6a', seeds: true, plate: '#fffaf0', lettuce: true, bowl: '#5b8fd6', drink: '#ffe27a', lemon: true, grapes: true, grape: '#8a63c9', icing: '#ff9ac0', cookies: true, napkin2: '#ffc440', book: '#3d8fd6', cushion: '#ffc440', cat: '#f09a45', band: '#e2504a', flower: true, bug: true, ants: true, butter: true, frisbee: true, disc: '#ff8f3a', dogHat: true },
  draw,
  first: ['watermelon', 'lemon slice', 'cushion', 'ladybird'],
  changes: [['basket cloth', { napkin: '#4fae62' }], ['bottle', { bottle: false }], ['watermelon', { melon: '#ffb02e' }], ['pips', { seeds: false }], ['plate', { plate: '#ffb0a0' }], ['lettuce', { lettuce: false }], ['strawberry bowl', { bowl: '#e8628a' }], ['lemonade', { drink: '#ff9ac0' }], ['lemon slice', { lemon: false }], ['grapes', { grapes: false }], ['grape colour', { grape: '#7cc44f' }], ['cupcake', { icing: '#9ce0c4' }], ['cookies', { cookies: false }], ['napkin', { napkin2: '#ff8fb0' }], ['book', { book: '#4fae62' }], ['cushion', { cushion: '#8fc8f7' }], ['cat', { cat: '#8e93a8' }], ['hat band', { band: '#3d8fd6' }], ['hat flower', { flower: false }], ['ladybird', { bug: false }], ['ants', { ants: false }], ['butterfly', { butter: false }], ['frisbee', { frisbee: false }], ['party hat', { dogHat: false }]],
});
})();
