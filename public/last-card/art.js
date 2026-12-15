/*
 * The look of Last Card: the four suits, the cards and the faces around the table, all drawn as SVG. Every colour has
 * its own shape as well (red diamond, yellow sun, green clover, blue circle), so nobody needs to tell colours apart.
 */
(function () {
  const E = window.LastCardEngine;
  // [light, body, deep, the dark used for numbers on white]
  const PAINT = [
    ['#ff7a70', '#f2383f', '#c81e34', '#b3152b'],
    ['#ffd75e', '#ffb516', '#ee8f00', '#8f4d00'],
    ['#52d88f', '#17ad62', '#0a8049', '#05693a'],
    ['#63a9ff', '#2470f2', '#154ec4', '#0f41a8'],
  ];
  // the table while each colour is in play: [middle, edge]
  const TABLE = [['#b32a45', '#3a0d2a'], ['#d98d10', '#5c2d08'], ['#12855a', '#072f33'], ['#2f5fd0', '#131843']];
  const NAMES = ['red', 'yellow', 'green', 'blue'];

  const round = (n) => Math.round(n * 100) / 100;
  const radius = [
    (a) => 1.12 * Math.pow(Math.pow(Math.abs(Math.cos(a)), 1.28) + Math.pow(Math.abs(Math.sin(a)), 1.28), -1 / 1.28),
    (a) => 1 + 0.075 * Math.cos(a * 12),
    (a) => 0.98 - 0.15 * Math.cos(a * 4),
    () => 1,
  ];
  /** The outline of suit c around (0, 0). */
  function suit(c, r) {
    let d = '';
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2, q = radius[c](a) * r;
      d += (i ? 'L' : 'M') + round(Math.cos(a) * q) + ' ' + round(Math.sin(a) * q);
    }
    return d + 'Z';
  }
  const SUITS = [0, 1, 2, 3].map((c) => suit(c, 10));
  const mark = (c, x, y, r, fill, cls = '') => `<path class="${cls}" d="${SUITS[c]}" transform="translate(${x} ${y}) scale(${r / 10})" fill="${fill}"/>`;

  const text = (t, x, y, size, fill, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle" ${extra}>${t}</text>`;
  /** A 6 and a 9 get a line under them. */
  const number = (v, x, y, size, fill) => text(v, x, y, size, fill)
    + (v === '6' || v === '9' ? `<rect x="${x - size * 0.2}" y="${y + size * 0.1}" width="${size * 0.4}" height="${size * 0.085}" rx="${size * 0.04}" fill="${fill}"/>` : '');
  const ICON = {
    skip: '<circle r="15"/><path d="M-10.6 10.6 L10.6 -10.6"/>',
    turn: '<path d="M-15 3 V-1 A8 8 0 0 1 -7 -9 H13 M7 -16 L14 -9 L7 -2"/><path d="M15 -3 V1 A8 8 0 0 1 7 9 H-13 M-7 16 L-14 9 L-7 2"/>',
  };
  const icon = (v, x, y, s, colour, w) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${ICON[v]}</g>`;
  const LABEL = { plus2: '+2', plus4: '+4' };

  function corner(k, c) {
    const ink = c === 1 ? '#5c3000' : '#fff';
    if (k.c === E.WILD) {
      if (k.v === 'plus4') return text('+4', 18, 28, 21, '#fff');
      return [0, 1, 2, 3].map((s) => mark(s, 12 + (s % 2) * 10, 16 + (s >> 1) * 10, 4.4, PAINT[s][1])).join('');
    }
    const sign = ICON[k.v] ? icon(k.v, 17, 19, 0.52, ink, 6.4) : number(LABEL[k.v] || k.v, LABEL[k.v] ? 18 : 16, 28, LABEL[k.v] ? 21 : 27, ink);
    return sign + mark(c, 16, 43, 6, ink);
  }

  let uid = 0;
  /** The face of a card. */
  function face(id) {
    const k = E.CARDS[id], wild = k.c === E.WILD, n = 'lc' + uid++;
    const p = wild ? ['#3d3268', '#231b42', '#150f2c'] : PAINT[k.c];
    let mid;
    if (wild) {
      const four = k.v === 'plus4', off = four ? 20 : 17.5;
      mid = [0, 1, 2, 3].map((s) => `<g class="s s${s}">${mark(s, 50 + (s % 2 ? off : -off), 73 + (s > 1 ? off : -off), four ? 14 : 15.5, PAINT[s][1])}</g>`).join('');
      if (k.v === 'plus4') mid += text('+4', 49, 88, 43, '#fff', `stroke="#231b42" stroke-width="10" stroke-linejoin="round" paint-order="stroke"`);
    } else {
      mid = mark(k.c, 50, 73, 34, '#fff')
        + (ICON[k.v] ? icon(k.v, 50, 73, k.v === 'skip' ? 1.12 : 1.18, p[3], 6.6) : number(LABEL[k.v] || k.v, LABEL[k.v] ? 48.5 : 50, LABEL[k.v] ? 87 : 92, LABEL[k.v] ? 40 : 54, p[3]));
    }
    const c = corner(k, k.c);
    return `<svg viewBox="0 0 100 146" aria-hidden="true"><defs><linearGradient id="${n}" x1="0" y1="0" x2="0.5" y2="1"><stop stop-color="${p[0]}"/><stop offset="0.42" stop-color="${p[1]}"/><stop offset="1" stop-color="${p[2]}"/></linearGradient></defs>`
      + `<rect width="100" height="146" rx="15" fill="url(#${n})"/><path d="M0 60 V15 A15 15 0 0 1 15 0 H85 A15 15 0 0 1 100 15 V28 Q52 26 0 60Z" fill="#fff" opacity="${wild ? 0.07 : 0.13}"/>`
      + `<rect x="1.6" y="1.6" width="96.8" height="142.8" rx="13.6" fill="none" stroke="#fff" stroke-opacity="${wild ? 0.3 : 0.45}" stroke-width="3.2"/>`
      + `${mid}${c}<g transform="rotate(180 50 73)">${c}</g></svg>`;
  }
  const BACK = `<svg viewBox="0 0 100 146" aria-hidden="true"><rect width="100" height="146" rx="15" fill="#2b2156"/><rect x="1.6" y="1.6" width="96.8" height="142.8" rx="13.6" fill="none" stroke="#fff" stroke-opacity="0.75" stroke-width="3.2"/>`
    + `<rect x="10" y="10" width="80" height="126" rx="9" fill="none" stroke="#8d7be0" stroke-opacity="0.55" stroke-width="2"/><path d="M50 22 L84 73 L50 124 L16 73Z" fill="#3c3073"/>`
    + `${mark(0, 50, 50, 11, PAINT[0][1])}${mark(1, 68, 73, 11, PAINT[1][1])}${mark(2, 32, 73, 11, PAINT[2][1])}${mark(3, 50, 96, 11, PAINT[3][1])}</svg>`;

  function name(id) {
    const k = E.CARDS[id], v = { skip: 'skip', turn: 'reverse', plus2: 'draw two', wild: 'wild', plus4: 'wild draw four' }[k.v] || k.v;
    return k.c === E.WILD ? v : `${NAMES[k.c]} ${v}`;
  }

  // ---------- faces ----------
  // Each face has three moods: calm, glad and hurt. The CSS shows the one that matches the class on the seat.
  const moods = (ink, y = 50, gap = 17, mouth = 66) => {
    const at = (f) => f(50 - gap) + f(50 + gap);
    const line = `fill="none" stroke="${ink}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"`;
    return `<g class="m calm"><g class="eyes">${at((x) => `<ellipse cx="${x}" cy="${y}" rx="4.8" ry="6" fill="${ink}"/><circle cx="${x + 1.7}" cy="${y - 2.3}" r="1.7" fill="#fff"/>`)}</g><path d="M45 ${mouth} Q50 ${mouth + 4.5} 55 ${mouth}" ${line}/></g>`
      + `<g class="m glad">${at((x) => `<path d="M${x - 6} ${y + 2} Q${x} ${y - 7} ${x + 6} ${y + 2}" ${line}/>`)}<path d="M41 ${mouth - 2} H59 Q58 ${mouth + 11} 50 ${mouth + 11} Q42 ${mouth + 11} 41 ${mouth - 2}Z" fill="${ink}"/><path d="M45.5 ${mouth + 7.5} Q50 ${mouth + 3.5} 54.5 ${mouth + 7.5} Q50 ${mouth + 12} 45.5 ${mouth + 7.5}Z" fill="#ff7f8e"/></g>`
      + `<g class="m hurt"><path d="M${50 - gap - 5} ${y - 5} L${50 - gap + 4} ${y} L${50 - gap - 5} ${y + 5} M${50 + gap + 5} ${y - 5} L${50 + gap - 4} ${y} L${50 + gap + 5} ${y + 5}" ${line}/><path d="M42 ${mouth + 6} Q46 ${mouth - 1} 50 ${mouth + 4} T58 ${mouth + 2}" ${line}/></g>`;
  };
  const blush = (y, c = '#ff8d8d') => `<ellipse cx="24" cy="${y}" rx="6" ry="4" fill="${c}" opacity="0.55"/><ellipse cx="76" cy="${y}" rx="6" ry="4" fill="${c}" opacity="0.55"/>`;
  const FACES = {
    cat: ['#8d6bff', `<path d="M17 50 L20 15 Q22 11 26 14 L46 30Z M83 50 L80 15 Q78 11 74 14 L54 30Z" fill="#ffb469"/><path d="M24 34 L25 21 L36 30Z M76 34 L75 21 L64 30Z" fill="#ff8f8f"/><ellipse cx="50" cy="56" rx="36" ry="31" fill="#ffc27d"/><path d="M50 25 V37 M40 27 L42 36 M60 27 L58 36" stroke="#ee8f3f" stroke-width="4.5" stroke-linecap="round"/><path d="M47 59 H53 L50 62.5Z" fill="#c2554e" stroke="#c2554e" stroke-width="2" stroke-linejoin="round"/>${moods('#3d2415', 52)}${blush(65)}`],
    bear: ['#3fc7c0', `<circle cx="22" cy="29" r="13" fill="#9a6544"/><circle cx="78" cy="29" r="13" fill="#9a6544"/><circle cx="22" cy="29" r="6.5" fill="#e3ab86"/><circle cx="78" cy="29" r="6.5" fill="#e3ab86"/><ellipse cx="50" cy="55" rx="37" ry="33" fill="#b37a55"/><ellipse cx="50" cy="66" rx="17" ry="14" fill="#f0cdab"/><ellipse cx="50" cy="58" rx="5.5" ry="4" fill="#3a2216"/>${moods('#3a2216', 46, 18, 67)}`],
    bunny: ['#ff8fb4', `<ellipse cx="35" cy="22" rx="9.5" ry="24" fill="#fff" transform="rotate(-8 35 22)"/><ellipse cx="65" cy="22" rx="9.5" ry="24" fill="#fff" transform="rotate(8 65 22)"/><ellipse cx="35" cy="23" rx="4.5" ry="16" fill="#ffc0d0" transform="rotate(-8 35 23)"/><ellipse cx="65" cy="23" rx="4.5" ry="16" fill="#ffc0d0" transform="rotate(8 65 23)"/><ellipse cx="50" cy="62" rx="35" ry="29" fill="#fff"/><path d="M47 64 H53 L50 67Z" fill="#ff7f9c" stroke="#ff7f9c" stroke-width="2" stroke-linejoin="round"/>${moods('#43304e', 58, 17, 71)}${blush(71, '#ff9fb8')}`],
    penguin: ['#ffcf5a', `<path d="M50 9 Q46 3 41 6 M50 9 Q54 2 59 6" fill="none" stroke="#2f3a68" stroke-width="5" stroke-linecap="round"/><ellipse cx="50" cy="52" rx="38" ry="40" fill="#2f3a68"/><path d="M50 40 Q42 26 29 31 Q17 37 19 55 Q22 82 50 86 Q78 82 81 55 Q83 37 71 31 Q58 26 50 40Z" fill="#fff"/>${moods('#232b50', 50, 16, 71)}<path d="M41 59 Q50 53 59 59 Q50 69 41 59Z" fill="#ff9c2e"/>${blush(63)}`],
    you: ['#ff6b57', `<circle cx="50" cy="52" r="35" fill="#ffd35c"/><path d="M14 43 Q18 11 50 10 Q82 11 86 43 Q50 30 14 43Z" fill="#2c6cf0"/><path d="M50 35 Q70 35 92 46 Q90 52 84 51 Q66 41 50 41Z" fill="#1a4fc0"/><circle cx="50" cy="11" r="4.5" fill="#fff"/>${moods('#47300a', 56, 15, 69)}${blush(67)}`],
  };
  const avatar = (who) => `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="${FACES[who][0]}"/><svg x="9" y="12" width="82" height="82" viewBox="0 0 100 100" overflow="visible">${FACES[who][1]}</svg></svg>`;

  window.LastCardArt = { PAINT, TABLE, NAMES, SUITS, suit, mark, face, BACK, name, avatar };
})();
