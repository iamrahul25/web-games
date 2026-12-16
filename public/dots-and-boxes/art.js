/*
 * The pictures of Dots and Boxes, drawn in code: the marks that fill a player's boxes and the faces of the players.
 * Everything that has a colour takes it from CSS (--c, --d and --l), so one drawing works for all four players and in
 * light and dark.
 */
(function () {
  const NAMES = ['Red', 'Green', 'Yellow', 'Blue'];
  const BOTS = ['Rosie', 'Basil', 'Sunny', 'Finn'];
  /** The colour each seat plays with: two players are red and blue, which are easy to tell apart. */
  const COLOURS = [0, 3, 1, 2];
  const f = (n) => +n.toFixed(3);

  /** One mark for each colour, about 20 wide around (0, 0): heart, clover, sun and diamond. A box shows it as well as its colour. */
  const ring = (n, r) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2, q = r(i); return `${i ? 'L' : 'M'}${f(Math.cos(a) * q)} ${f(Math.sin(a) * q)}`; }).join('') + 'Z';
  const dot = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const MARKS = [
    'M0 9.6L-8.4 1A5.5 5.5 0 0 1 0 -6A5.5 5.5 0 0 1 8.4 1Z',
    dot(0, -5, 4.9) + dot(-5, 2.4, 4.9) + dot(5, 2.4, 4.9) + 'M-1.5 0L-3 10.4H3L1.5 0Z',
    ring(16, (i) => (i % 2 ? 6.6 : 10.4)),
    'M0 -10.6L8 0L0 10.6L-8 0Z',
  ];
  const STAR = ring(10, (i) => (i % 2 ? 4.6 : 10));
  /** A mark as a small picture of its own. */
  const markIcon = (c) => `<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="${MARKS[c]}" fill="var(--c)"/></svg>`;

  /** Gradients shared by all faces. */
  const defs = NAMES.map((_, c) => `
    <radialGradient id="ball${c}" cx=".36" cy=".28" r=".8"><stop offset="0" style="stop-color:var(--l${c})"/><stop offset=".5" style="stop-color:var(--c${c})"/><stop offset="1" style="stop-color:var(--d${c})"/></radialGradient>`).join('');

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

  document.getElementById('defs').innerHTML = defs;
  window.DotsArt = { NAMES, BOTS, COLOURS, MARKS, STAR, markIcon, face };
})();
