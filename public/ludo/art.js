/*
 * The pictures of Ludo, drawn in code: the board, the pawns, the faces of the players and the sides of the die.
 * Everything that has a colour takes it from CSS (--c, --d and --l), so the same drawing works for all four players
 * and in light and dark.
 */
(function () {
  const E = window.LudoEngine;
  const NAMES = ['Red', 'Green', 'Yellow', 'Blue'];
  const BOTS = ['Rosie', 'Basil', 'Sunny', 'Finn'];
  const f = (n) => +n.toFixed(3);

  /** One mark for each colour, about 20 wide around (0, 0): heart, clover, sun and diamond. */
  const ring = (n, r) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2, q = r(i); return `${i ? 'L' : 'M'}${f(Math.cos(a) * q)} ${f(Math.sin(a) * q)}`; }).join('') + 'Z';
  const dot = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const MARKS = [
    'M0 9.6L-8.4 1A5.5 5.5 0 0 1 0 -6A5.5 5.5 0 0 1 8.4 1Z',
    dot(0, -5, 4.9) + dot(-5, 2.4, 4.9) + dot(5, 2.4, 4.9) + 'M-1.5 0L-3 10.4H3L1.5 0Z',
    ring(16, (i) => (i % 2 ? 6.6 : 10.4)),
    'M0 -10.6L8 0L0 10.6L-8 0Z',
  ];
  const mark = (c, x, y, s, fill = 'var(--c)') => `<path d="${MARKS[c]}" transform="translate(${x} ${y}) scale(${s})" fill="${fill}"/>`;
  const STAR = ring(10, (i) => (i % 2 ? 4.6 : 10));

  /** Gradients shared by all pawns and faces. */
  const defs = NAMES.map((_, c) => `
    <radialGradient id="ball${c}" cx=".36" cy=".28" r=".8"><stop offset="0" style="stop-color:var(--l${c})"/><stop offset=".5" style="stop-color:var(--c${c})"/><stop offset="1" style="stop-color:var(--d${c})"/></radialGradient>
    <linearGradient id="cone${c}" x1="0" x2="1"><stop offset="0" style="stop-color:var(--c${c})"/><stop offset=".3" style="stop-color:var(--l${c})"/><stop offset=".62" style="stop-color:var(--c${c})"/><stop offset="1" style="stop-color:var(--d${c})"/></linearGradient>`).join('');

  const BODY = 'M22 38C23 52 17 60 11 66C7 70 8 77 14 78.5C24 81 36 81 46 78.5C52 77 53 70 49 66C43 60 37 52 38 38Z';
  /** A pawn, 60 by 84. Its white edge keeps it apart from squares of its own colour. */
  const pawn = (c) => `<svg viewBox="0 0 60 84" aria-hidden="true"><g fill="#fff" stroke="#fff" stroke-width="6" stroke-linejoin="round"><path d="${BODY}"/><circle cx="30" cy="24" r="20"/></g><path d="${BODY}" fill="url(#cone${c})"/><path d="M12 69C22 74 38 74 48 69" fill="none" stroke="var(--d${c})" stroke-opacity=".45" stroke-width="2"/><circle cx="30" cy="24" r="20" fill="url(#ball${c})"/>${mark(c, 30, 25, 1.14, '#fff')}<ellipse cx="22" cy="11.5" rx="7.5" ry="4" transform="rotate(-32 22 11.5)" fill="#fff" opacity=".55"/></svg>`;

  // ---------- the players' faces ----------
  const INK = '#2a1d33';
  const EYES = `<g class="eyes" fill="${INK}"><ellipse cx="24" cy="33" rx="3.4" ry="4.4"/><ellipse cx="40" cy="33" rx="3.4" ry="4.4"/><circle cx="25.2" cy="31.4" r="1.2" fill="#fff"/><circle cx="41.2" cy="31.4" r="1.2" fill="#fff"/></g>`;
  const MOODS = `<g class="m calm"><path d="M26 42Q32 47 38 42" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/></g>
    <g class="m glad"><path d="M23.5 40.5H40.5Q40 51 32 51T23.5 40.5Z" fill="${INK}"/><path d="M27 47.5Q32 44.5 37 47.5Q35 51 32 51T27 47.5Z" fill="#ff7d8a"/></g>
    <g class="m hurt"><ellipse cx="32" cy="45" rx="4" ry="4.6" fill="${INK}"/><path d="M18.5 28.5L26 25M45.5 28.5L38 25" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/></g>`;
  /** What tells the bots apart: a bow, a sprout, sunglasses on the forehead and headphones. */
  const EXTRAS = [
    `<g stroke="#fff" stroke-width="2" stroke-linejoin="round"><path d="M44 14L54 6Q58 14 55 21Z" fill="#ff9fb0"/><path d="M44 14L33 8Q31 15 34 22Z" fill="#ff9fb0"/><circle cx="44" cy="14.5" r="4" fill="#fff3f5" stroke="#ff7d92"/></g>`,
    `<g fill="#9be36b" stroke="#fff" stroke-width="2" stroke-linejoin="round"><path d="M32 13Q31 3 42 2Q43 12 32 13Z"/><path d="M32 13Q32 5 23 4.5Q22 13 32 13Z"/></g>`,
    `<g><path d="M12 22Q32 15 52 22" fill="none" stroke="#3a2a12" stroke-width="3"/><rect x="16" y="15" width="14" height="10" rx="4.5" fill="#3a2a12"/><rect x="34" y="15" width="14" height="10" rx="4.5" fill="#3a2a12"/><path d="M19 18l4 4M37 18l4 4" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/></g>`,
    `<g><path d="M9 34C8 4 56 4 55 34" fill="none" stroke="#17305e" stroke-width="4.5"/><rect x="4" y="28" width="10" height="16" rx="5" fill="#ffd65c" stroke="#fff" stroke-width="1.5"/><rect x="50" y="28" width="10" height="16" rx="5" fill="#ffd65c" stroke="#fff" stroke-width="1.5"/></g>`,
  ];
  const face = (c, bot) => `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="36" r="24" fill="url(#ball${c})"/><ellipse cx="23" cy="19" rx="7" ry="3.6" transform="rotate(-28 23 19)" fill="#fff" opacity=".5"/>${bot ? EXTRAS[c] : ''}<g fill="#fff" opacity=".28"><ellipse cx="17.5" cy="41" rx="4" ry="2.6"/><ellipse cx="46.5" cy="41" rx="4" ry="2.6"/></g>${EYES}${MOODS}</svg>`;

  // ---------- the die ----------
  const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  const side = (n, cls = '') => `<svg class="side ${cls}" viewBox="-50 -50 100 100" aria-hidden="true"><rect x="-50" y="-50" width="100" height="100" rx="17" class="bone"/>${PIPS[n].map(([x, y]) => `<circle cx="${x * 25}" cy="${y * 25}" r="${n === 1 ? 14 : 10.5}"/>`).join('')}</svg>`;

  // ---------- the board ----------
  const YARDS = [[0, 9], [0, 0], [9, 0], [9, 9]];
  const square = (x, y, cls, style = '') => `<rect class="${cls}" x="${f(x + 0.045)}" y="${f(y + 0.045)}" width=".91" height=".91" rx=".17"${style}/>`;
  const star = (x, y, cls) => `<path class="${cls}" d="${STAR}" transform="translate(${x + 0.5} ${y + 0.52}) scale(.033)"/>`;
  /** The whole board. `colours` gives the colour of each seat, `used` the seats somebody sits on. */
  function board(colours, used) {
    let out = '';
    const paint = (s) => ` style="--c:var(--c${colours[s]});--d:var(--d${colours[s]});--l:var(--l${colours[s]})"`;
    YARDS.forEach(([x, y], s) => {
      out += `<g class="yard${used.includes(s) ? '' : ' empty'}"${paint(s)}><rect class="plot" x="${x + 0.06}" y="${y + 0.06}" width="5.88" height="5.88" rx=".85"/><rect class="den" x="${x + 0.92}" y="${y + 0.92}" width="4.16" height="4.16" rx=".95"/>`;
      for (const [a, b] of nests(s)) out += `<circle class="nest" cx="${a}" cy="${b}" r=".76"/>`;
      out += `${mark(colours[s], x + 3, y + 3, 0.034)}</g>`;
    });
    E.RING.forEach(([x, y], i) => {
      const s = Math.floor(i / 13);
      if (i % 13 === 0) out += `<g class="start${used.includes(s) ? '' : ' empty'}"${paint(s)}>${square(x, y, 'own')}${star(x, y, 'white')}</g>`;
      else out += square(x, y, 'sq') + (E.isSafe(i) ? star(x, y, 'safe') : '');
    });
    for (let s = 0; s < 4; s++) {
      out += `<g class="lane${used.includes(s) ? '' : ' empty'}"${paint(s)}>`;
      for (let p = E.LAST + 1; p < E.HOME; p++) out += square(...E.cell(s, p), 'own');
      // the arrow where the home column begins, and the player's part of the middle
      const [x, y] = E.cell(s, E.LAST);
      out += `<path class="turn" d="M-.2 .13L0 -.11L.2 .13" transform="translate(${x + 0.5} ${y + 0.5}) rotate(${s * 90})"/><path class="own" d="M0 0L-1.44 1.44Q0 1.56 1.44 1.44Z" transform="translate(7.5 7.5) rotate(${s * 90})"/></g>`;
    }
    return `<svg viewBox="0 0 15 15">${out}</svg>`;
  }
  /** The middles of the four nests in a yard. */
  const nests = (s) => { const [x, y] = YARDS[s]; return [[x + 1.95, y + 1.95], [x + 4.05, y + 1.95], [x + 1.95, y + 4.05], [x + 4.05, y + 4.05]]; };

  document.getElementById('defs').innerHTML = defs;
  window.LudoArt = { NAMES, BOTS, MARKS, STAR, YARDS, mark, pawn, face, side, board, nests };
})();
