/*
 * The pictures of Deedhaven, drawn in code: houses that grow floor by floor with a roof for every district, the other
 * squares, and the four animals, who are the players and sail round the harbour in their boats. Pictures of a square take
 * the colours of its district from CSS (--g, with --gd deeper and --gl lighter), those of a player --c, --d and --l.
 */
(function () {
  'use strict';
  const f = (n) => +n.toFixed(2);
  const svg = (box, inner, cls = '') => `<svg viewBox="${box}" aria-hidden="true"${cls ? ` class="${cls}"` : ''}>${inner}</svg>`;
  const STAR = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, q = i % 2 ? 4.6 : 10; return `${i ? 'L' : 'M'}${f(Math.cos(a) * q)} ${f(Math.sin(a) * q)}`; }).join('') + 'Z';
  const INK = '#26313f';

  // ---------- houses (48 by 48; the ground is at 45) ----------
  // a: the district's colour, b: deeper, l: lighter, w: a lit window
  /** The six roofs, standing on a wall whose top is at y. */
  const ROOFS = [
    // Old Nets: a crooked gable with a chimney
    (y) => `<path class="b" d="M30 ${y - 11}H34V${y - 2}H30Z"/><path class="a" d="M8 ${y}L22 ${y - 12}L40 ${y}Z"/>`,
    // Gull Hill: a pointed hat with a gull on top
    (y) => `<path class="a" d="M9 ${y}Q20 ${y - 4} 24 ${y - 12}Q28 ${y - 4} 39 ${y}Z"/><path class="s" d="M19 ${y - 12.500}q2.500-2.500 5 0q2.500-2.500 5 0" stroke-width="1.800"/>`,
    // The Ropeworks: a workshop's teeth
    (y) => `<path class="a" d="M9 ${y}V${y - 9}L19 ${y - 3}V${y - 9}L29 ${y - 3}V${y - 9}L39 ${y - 3}V${y}Z"/>`,
    // Glass Gardens: a glass dome
    (y) => `<path class="l" d="M10 ${y}Q10 ${y - 12} 24 ${y - 12}T38 ${y}Z"/><path class="s" d="M10 ${y}Q10 ${y - 12} 24 ${y - 12}T38 ${y}ZM24 ${y - 12}V${y}M17 ${y}Q17 ${y - 8} 24 ${y - 12}Q31 ${y - 8} 31 ${y}" stroke-width="1.500"/>`,
    // Clock Quarter: a steep roof with a clock
    (y) => `<path class="a" d="M9 ${y}L16 ${y - 12}H32L39 ${y}Z"/><circle class="w" cx="24" cy="${y - 5.500}" r="4.200"/><path class="s" d="M24 ${y - 8}V${y - 5.500}L26 ${y - 4.500}" stroke-width="1.400"/>`,
    // Pearl Shore: a scallop shell with a pearl
    (y) => `<path class="a" d="M8 ${y}Q8 ${y - 11} 24 ${y - 11}T40 ${y}Z"/><path class="s" d="M24 ${y}V${y - 10}M24 ${y}L15 ${y - 8.500}M24 ${y}L33 ${y - 8.500}" stroke-width="1.300"/><circle fill="#fff" cx="24" cy="${y - 11}" r="2.600"/>`,
  ];
  function house(group, floors = 0) {
    const H = 6.4, base = 10, top = 45 - base - floors * H;
    let s = `<path class="l" d="M3 47Q3 43.500 8 43.500H40Q45 43.500 45 47Z"/><rect class="l" x="11" y="${45 - base}" width="26" height="${base}"/><path class="b" d="M21 45V39Q21 36.500 24 36.500T27 39V45Z"/><path class="w" d="M13.500 38H18V42H13.500ZM30 38H34.500V42H30Z"/>`;
    for (let k = 1; k <= floors; k++) {
      const y = 45 - base - k * H;
      s += `<rect class="${k % 2 ? 'a' : 'l'}" x="11" y="${f(y)}" width="26" height="${H + 0.2}"/><rect class="b" x="10" y="${f(y + H - 1)}" width="28" height="1.300"/>${[14, 21.8, 29.6].map((x) => `<rect class="w" x="${x}" y="${f(y + 1.4)}" width="4.400" height="3"/>`).join('')}`;
    }
    return s + ROOFS[group](top);
  }
  const sea = (y) => `<path class="s" d="M3 ${y}q3.500-3 7 0t7 0t7 0t7 0t7 0t7 0" stroke-width="2"/>`;
  const boat = (extra) => `<path class="b" d="M27 8H34V18H27Z"/><path class="l" d="M11 18H37V27H11Z"/><path class="w" d="M14 20.500H18.500V24.500H14ZM21.500 20.500H26V24.500H21.500ZM29 20.500H33.500V24.500H29Z"/><path class="a" d="M3 27H45L40 40H9Z"/><path class="b" d="M4.500 31H43.500L42.500 34H5.500Z"/>${extra}${sea(43.5)}`;
  const ICONS = {
    'Heron Ferry': boat('<path class="s" d="M14 18V9Q14 4 18 5L23 7" stroke-width="2.400"/>'),
    'Turtle Ferry': boat('<path class="a" d="M8 18Q10 8 18 8T26 18Z"/><path class="s" d="M13 17L16 11H21L23 17" stroke-width="1.400"/>'),
    'Narwhal Ferry': boat('<path class="a" d="M9 18Q9 11 16 11Q23 11 24 18Z"/><path class="s" d="M12 12L5 2" stroke-width="2.400"/>'),
    // a gate between two towers, with the sea behind it
    gate: '<path class="b" d="M5 14H15V45H5ZM33 14H43V45H33Z"/><path class="a" d="M3 14L10 4L17 14ZM31 14L38 4L45 14ZM13 20Q24 10 35 20V27Q24 17 13 27Z"/><path class="w" d="M8 19H12V24H8ZM36 19H40V24H36Z"/><path class="l" d="M15 45V33Q24 23 33 33V45Z"/>' + sea(41),
    bottle: '<g transform="rotate(24 24 26)"><path class="w" d="M19 3H29V8H19Z"/><path class="a" d="M20 8H28V16Q35 19 35 26V42Q35 46 31 46H17Q13 46 13 42V26Q13 19 20 16Z"/><path fill="#fff8e2" d="M17 25H31V41H17Z"/><path class="s" d="M20 29.500H28M20 33H28M20 36.500H25" stroke-width="1.600"/></g>',
    // a rubber stamp on a bill
    dues: '<path fill="#fff8e2" d="M6 20H42V46H6Z"/><path class="s" d="M6 20H42V46H6ZM11 41H24" stroke-width="1.800"/><path class="b" d="M19 3H29Q31 9 27 14V20H21V14Q17 9 19 3Z"/><path class="a" d="M13 20H35V27H13Z"/><path class="s" d="M29 35a5 5 0 1 0 8 0" stroke-width="2.200"/>',
    // a windsock on the breakwater
    break: '<path class="s" d="M8 5V42" stroke-width="3.200"/><path class="a" d="M9 6L24 8V21L9 23Z"/><path class="w" d="M24 8L33 9.500V19.500L24 21Z"/><path class="a" d="M33 9.500L44 12V17L33 19.500Z"/><path class="b" d="M2 42Q8 36 14 40Q21 35 28 40Q35 36 46 42V46H2Z"/><path class="s" d="M20 29H36q4 0 4-3M24 34H42" stroke-width="2.200"/>',
    lantern: '<path class="s" d="M24 1V7" stroke-width="2.200"/><path class="b" d="M16 7H32V11H16ZM17 36H31V40H17Z"/><path class="a" d="M16 11H32Q41 23.500 31 36H17Q7 23.500 16 11Z"/><path class="w" d="M21 11H27Q31 23.500 27 36H21Q17 23.500 21 11Z"/><path class="s" d="M20 40V46M24 40V47M28 40V46" stroke-width="1.800"/>',
    fog: '<path class="l" d="M10 27Q2 26 3 19Q5 12 13 14Q16 5 25 6Q34 7 35 15Q45 14 45 22Q44 28 37 27Z"/><path class="s" d="M6 33H30M35 33H43M12 39H41M5 45H22M27 45H37" stroke-width="3"/>',
  };
  const place = (t, floors = 0) => svg('0 0 48 48', t.kind === 'plot' ? house(t.group, floors) : ICONS[t.kind === 'ferry' ? t.name : t.kind], 'pic');

  // ---------- the animals (64 by 64) ----------
  const eyes = (x1, x2, y, r = 3.4) => `<g class="eyes">${[x1, x2].map((x) => `<ellipse cx="${x}" cy="${y}" rx="${r * 0.82}" ry="${r}" fill="${INK}"/><circle cx="${x + 1}" cy="${y - 1.3}" r="1.100" fill="#fff"/>`).join('')}</g>`;
  const mouth = (x, y, w = 5) => `<g class="m calm"><path d="M${x - w} ${y}Q${x} ${y + 4.6} ${x + w} ${y}" fill="none" stroke="${INK}" stroke-width="2.200" stroke-linecap="round"/></g><g class="m glad"><path d="M${x - w - 1} ${y - 1}H${x + w + 1}Q${x + w} ${y + 8} ${x} ${y + 8}T${x - w - 1} ${y - 1}Z" fill="#8a2b3c"/><path d="M${x - 3} ${y + 5}Q${x} ${y + 3} ${x + 3} ${y + 5}Q${x} ${y + 8} ${x - 3} ${y + 5}Z" fill="#ff9aa5"/></g><g class="m hurt"><path d="M${x - w} ${y + 4}Q${x} ${y - 1.5} ${x + w} ${y + 4}" fill="none" stroke="${INK}" stroke-width="2.200" stroke-linecap="round"/></g>`;
  const HEADS = [
    // the otter
    `<circle cx="14" cy="21" r="6" fill="#7a4f33"/><circle cx="50" cy="21" r="6" fill="#7a4f33"/><circle cx="14" cy="21" r="2.800" fill="#c99671"/><circle cx="50" cy="21" r="2.800" fill="#c99671"/><path d="M10 34Q10 12 32 12T54 34Q54 55 32 55T10 34Z" fill="#9a6642"/><path d="M15 43Q15 33 26 34Q32 30 38 34Q49 33 49 43Q47 55 32 55T15 43Z" fill="#f1d9bd"/><path d="M27 34.500Q32 31 37 34.500Q36 39.500 32 39.500T27 34.500Z" fill="${INK}"/><path d="M18 42L7 40M18 46L8 48M46 42L57 40M46 46L56 48" stroke="#7a4f33" stroke-width="1.500" stroke-linecap="round"/>${eyes(22, 42, 28)}${mouth(32, 43)}`,
    // the crab
    `<path d="M9 24Q1 18 6 9Q8 14 12 14Q12 8 17 6Q21 15 15 23ZM55 24Q63 18 58 9Q56 14 52 14Q52 8 47 6Q43 15 49 23Z" fill="#c9402f"/><path d="M24 26V16M40 26V16" stroke="#c9402f" stroke-width="4" stroke-linecap="round"/><path d="M5 39Q8 23 32 23T59 39Q55 55 32 55T5 39Z" fill="#ef6a4f"/><path d="M12 35Q16 28 26 27" fill="none" stroke="#ffb59f" stroke-width="3" stroke-linecap="round"/><circle cx="15" cy="43" r="3.400" fill="#ff9d86"/><circle cx="49" cy="43" r="3.400" fill="#ff9d86"/><circle cx="24" cy="15" r="6.500" fill="#fff"/><circle cx="40" cy="15" r="6.500" fill="#fff"/>${eyes(24.5, 39.5, 15.5, 3.6)}${mouth(32, 41, 6)}`,
    // the puffin
    `<path d="M11 36Q9 9 32 9T53 36Q54 56 32 56T11 36Z" fill="#2f3947"/><path d="M14 34Q13 20 24 20Q31 20 32 27Q33 20 40 20Q51 20 50 34Q49 47 32 49T14 34Z" fill="#fdfbf5"/><path d="M19 24L27 21.500M45 24L37 21.500" stroke="#2f3947" stroke-width="2" stroke-linecap="round"/><path d="M32 29Q42 32 43 41Q38 47 32 48Q26 47 21 41Q22 32 32 29Z" fill="#f58a2c"/><path d="M32 29Q37 30.500 39.500 34Q32 37 24.500 34Q27 30.500 32 29Z" fill="#33506e"/><path d="M23 36.500Q32 41 41 36.500" fill="none" stroke="#ffd25e" stroke-width="2.400"/>${eyes(21.5, 42.5, 29.5, 3.2)}${mouth(32, 41.5, 4.5)}`,
    // the frog
    `<circle cx="18" cy="18" r="10" fill="#5fae4b"/><circle cx="46" cy="18" r="10" fill="#5fae4b"/><path d="M6 38Q6 18 32 18T58 38Q57 55 32 55T6 38Z" fill="#74c45c"/><path d="M11 44Q32 54 53 44Q49 55 32 55T11 44Z" fill="#dff2b8"/><circle cx="18" cy="18" r="6.800" fill="#fff"/><circle cx="46" cy="18" r="6.800" fill="#fff"/><circle cx="13" cy="37" r="3.600" fill="#f4a3a0"/><circle cx="51" cy="37" r="3.600" fill="#f4a3a0"/><path d="M29 31v.1M35 31v.1" stroke="#3f7d31" stroke-width="2.400" stroke-linecap="round"/>${eyes(19, 45, 18.5, 3.8)}${mouth(32, 38, 10)}`,
  ];
  const ANIMALS = ['Otter', 'Crab', 'Puffin', 'Frog'], BOTS = ['Maple', 'Pinch', 'Biscuit', 'Moss'];
  const face = (c) => svg('0 0 64 64', `<circle cx="32" cy="32" r="31" fill="var(--c)"/><path d="M3.500 44A31 31 0 0 0 60.500 44Q46 51 32 51T3.500 44Z" fill="var(--d)" opacity=".55"/><g transform="translate(5.500 5) scale(.83)">${HEADS[c]}</g>`);
  /** The same animal in its boat, as it goes round the board. */
  const HULL = 'M4 44H60Q57 62 44 62H20Q7 62 4 44Z';
  const piece = (c) => svg('0 0 64 66', `<path d="${HULL}" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><circle cx="32" cy="27" r="24" fill="#fff"/><g transform="translate(6.500 1) scale(.8)">${HEADS[c]}</g><path d="${HULL}" fill="var(--c)"/><path d="M5 48H59L58 53H6Z" fill="var(--l)"/>`);

  const SHELL = '<svg class="shell" viewBox="0 0 20 18" aria-hidden="true"><path d="M10 17L2.500 12.500Q-1 5 4.500 2.500Q10-.5 15.500 2.500Q21 5 17.500 12.500Z"/><path class="rib" d="M10 15.500V3M10 15.500L5 4.500M10 15.500L15 4.500"/></svg>';
  const PUFF = '<svg class="puff" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9H15a3 3 0 1 0-3-3M3 14H19a3 3 0 1 1-3 3M3 19H10"/></svg>';
  const GLIM = svg('0 0 48 48', ICONS.lantern, 'glim pic k-lantern');

  /** The water in the middle: a compass rose and rings of waves. */
  function chart() {
    const rays = Array.from({ length: 16 }, (_, i) => `<path class="${i % 2 ? 'q1' : 'q0'}" d="M0 0L${i % 4 ? 3.4 : 5.6} ${i % 4 ? -13 : -17}L0 ${i % 4 ? (i % 2 ? -40 : -52) : -70}Z M0 0L${i % 4 ? -3.4 : -5.6} ${i % 4 ? -13 : -17}L0 ${i % 4 ? (i % 2 ? -40 : -52) : -70}Z" transform="rotate(${i * 22.5})"/>`).join('');
    const ticks = Array.from({ length: 72 }, (_, i) => `<path class="q2" d="M0-84V${i % 6 ? -81 : -77}" transform="rotate(${i * 5})"/>`).join('');
    return svg('-100 -100 200 200', `<circle class="q2" r="96"/><circle class="q2" r="84"/><circle class="q2" r="74"/>${ticks}${rays}`, 'chart');
  }

  window.HavenArt = { STAR, ANIMALS, BOTS, SHELL, PUFF, GLIM, svg, place, piece, face, chart };
})();
