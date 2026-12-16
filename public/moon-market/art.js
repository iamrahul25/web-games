/*
 * The drawings of Moon Market: cards, small cards for the table, lane emblems, the four night creatures and the moon. All
 * SVG, made here. `card(id)` is a card as you hold it (100 by 142), `mini(id)` the same card lying on the table (60 by 80).
 *
 * Every lane has five colours: c (its colour), d (deep), l (light), s (the sky above its stalls) and n (the deep sky).
 */
(function () {
  'use strict';
  const E = window.MoonEngine;
  const LANES = [
    { c: '#1fa08f', d: '#0c5a55', l: '#a9ecdc', s: '#2b7f86', n: '#0c2f3d' },
    { c: '#ee6c9f', d: '#9c2c5f', l: '#ffd0e0', s: '#a2498a', n: '#3a1846' },
    { c: '#3f86e0', d: '#1c4a94', l: '#c4dfff', s: '#3c63b4', n: '#131f52' },
    { c: '#56ad4c', d: '#24682c', l: '#cdf0b9', s: '#357f63', n: '#0e3435' },
    { c: '#dd4b45', d: '#8c1f2b', l: '#ffcabd', s: '#97374f', n: '#37132e' },
    { c: '#e9ae20', d: '#8a5a06', l: '#ffecb0', s: '#97683c', n: '#352037' },
    { c: '#f0803a', d: '#9a4210', l: '#ffd9ba', s: '#a8553f', n: '#3a1a38' },
    { c: '#8d63db', d: '#4c2f97', l: '#e0d0ff', s: '#6144ae', n: '#1f1552' },
  ];
  const INK = '#1d1a3b', CREAM = '#fff8e6', PAPER = '#fdf1d6', GOLD = '#ffd166', GOLD_D = '#c98a17', WOOD = '#8a5a3a', WOOD_D = '#5c3722';
  const FONT = 'font-family="Fredoka, Geist, system-ui, sans-serif" font-weight="600"';
  const p = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
  const line = (d, stroke, w = 2, more = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  const dot = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
  const oval = (x, y, rx, ry, fill, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
  const text = (x, y, size, fill, t, more = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle" ${FONT} ${more}>${t}</text>`;
  const at = (x, y, s, html, r = 0) => `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''} scale(${s})">${html}</g>`;
  const STAR = 'M0-10 2.9-3.6 9.800-2.900 4.600 1.700 6.100 8.500 0 5-6.100 8.500-4.600 1.700-9.800-2.900-2.900-3.600Z';
  const CRESCENT = 'M3.500-9A9.500 9.500 0 1 0 8.900 4.200 7.600 7.600 0 0 1 3.500-9Z';
  const twinkle = (x, y, s, o = 0.8) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-4Q.5-.5 4 0 .5.500 0 4-.5.500-4 0-.5-.5 0-4Z" fill="#fff6d0" opacity="${o}"/>`;

  // ---------- lane emblems, in a box of 24 ----------
  const EMBLEMS = [
    'M-8-3H5V2Q5 8-1.500 8T-8 2ZM6-1.500Q10-1.500 9 2T4.500 5V3Q7 3 7 .5H6ZM-4-5.500Q-5.500-7.500-4-9.500L-2.500-8.500Q-3.500-7-2.500-5.500ZM.5-5.500Q-1-7.500.5-9.500L2-8.500Q1-7 2-5.500Z',
    'M-4.500-4.500A6.400 6.400 0 0 1 4.500 4.500 6.400 6.400 0 0 1-4.500-4.500ZM-5.500-3-9.500-5.500-6-9-3-5.500ZM5.500 3 9.500 5.500 6 9 3 5.500Z',
    'M-9.500.5 9.500-8.500 4 8.500-.8 3.500 5-4-3.500 2.500ZM-3.500 4 .3 6.500-3.300 9.200Z',
    'M0-2.800Q-5-5-3.500-8T0-8.500Q5-11 5-6T2.700-1Q8-2 8.500 1.500T5 5.500Q4 1 1.700 2.200 4 7 0 8.800T-4 6.500Q-1 4-1.700 2.200-6 6-8.200 2.500T-6.500-2.500Q-3.500 1-2.700-1Z',
    'M-3.500-7.500 7.500-9.500V4A3.600 3.200 0 1 1 5.200 1.100V-5.200L-1.200-4V6.300A3.600 3.200 0 1 1-3.500 3.300Z',
    'M0-9A9 9 0 1 1 0 9 9 9 0 1 1 0-9ZM-1.300-5.800V.8L4 4 5.300 1.900 1.300-.6V-5.800Z',
    'M-9.500 0H9.500Q9 5.500 4.500 7.500V9H-4.500V7.500Q-9 5.500-9.500 0ZM-6-1.500Q-6-6-2-6T2-1.500H.2Q0-4.200-2-4.200T-4.200-1.500ZM1.500-5.500 8-10 9-8.500 5-1.500H3.500Z',
    'M-5-8H5L9.500-2.500 0 9-9.500-2.500ZM-4-5.800-6.200-3H-2.200L-1-5.800ZM2.200-3 0 4.500-2.200-3Z',
  ];
  const emblem = (l, fill, x = 0, y = 0, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="${EMBLEMS[l]}" fill="${fill}" fill-rule="evenodd"/>`;

  // ---------- the goods on the stalls, in a box of 52 around the middle ----------
  const steam = (x, y, s = 1) => line(`M${x} ${y}q${-3 * s}-4 0-8t0-8`, '#fff', 2, 'opacity=".55"');
  const GOODS = [
    [ // Moss Tea, Copper Kettles
      (k) => `${oval(0, 18, 21, 4.500, k.l)}${p('M-15-5H13V4Q13 18-1 18T-15 4Z', CREAM)}${line('M13-1Q22-1 20.500 6T11 11', CREAM, 3.500)}${oval(-1, -5, 14, 3.600, '#6d9c3e')}${p('M-1-5Q-9-9-7-17 1-14-1-5ZM0-6Q2-14 10-14 9-6 0-6Z', k.c)}${line('M-15 5Q-1 12 13 5', k.c, 2.500)}${steam(-10, -12)}${steam(13, -14)}`,
      () => `${line('M-11-8Q-12-23 0-23T11-8', WOOD_D, 3.500)}${p('M13 4Q21 2 22-8L26-6Q25 10 13 12Z', '#b8612f')}${p('M-17 4Q-17-10 0-10T17 4Q17 18 10 19H-10Q-17 18-17 4Z', '#e08a4a')}${p('M-13 2Q-12-6-4-7-9-2-9 7-12 6-13 2Z', '#ffd0a0')}${p('M-9-10Q0-15 9-10Z', '#b8612f')}${dot(0, -14.500, 2.600, WOOD_D)}${line('M-16 8Q0 13 16 8', '#b8612f', 2)}${steam(26, -12, -1)}`,
    ],
    [ // Star Candy, Plum Tarts, Cloud Floss
      (k) => `${line('M0 4V23', CREAM, 4)}${p(STAR, k.c, 'transform="translate(0 -6) scale(1.95)" stroke="#fff" stroke-width="1.400" stroke-linejoin="round"')}${line('M0-6Q4-6 3-10T-4-11-5-2 5 1 9-5', k.l, 2.600)}${p('M0 12-9 8V17ZM0 12 9 8V17Z', k.d)}`,
      (k) => `${p('M-20 2H20L14 18Q0 21-14 18Z', '#d99a4e')}${line('M-12 4-9 18M0 4V19M12 4 9 18', '#a86a28', 2)}${dot(-11, -3, 7, '#7b3fa0')}${dot(11, -3, 7, '#7b3fa0')}${dot(0, -7, 8, '#9a55c4')}${oval(-3, -10, 2.500, 1.600, '#e8c9ff')}${oval(-13, -6, 2, 1.300, '#d9b0f5')}${oval(9, -6, 2, 1.300, '#d9b0f5')}${line('M-20 2Q-15-2-10 2T0 2 10 2 20 2', '#f3c27a', 4)}${p('M0-14Q2-21 9-20 7-14 0-14Z', k.c)}`,
      (k) => `${p('M-8 3H8L1 24H-1Z', CREAM)}${line('M-4.500 10 5 6M-2.500 16 3 13', k.c, 2)}${dot(-9, -2, 9, k.l)}${dot(9, -2, 9, k.l)}${dot(0, -11, 12, '#ffe3ee')}${dot(0, 1, 8, '#ffe3ee')}${line('M-7-11Q0-18 6-11M-12-1Q-7-5-3 0M5 0Q9-4 13 0', k.c, 2)}`,
    ],
    [ // Secondhand Spells, Moth Kites, Old Letters
      (k) => `${p('M-19 10H16V19H-19Z', k.d)}${p('M-16 12H16V17H-16Z', CREAM)}${p('M-15 1H19V10H-15Z', '#dd4b45')}${p('M-15 3H16V8H-15Z', CREAM)}${at(0, -11, 1, `<rect x="-14" y="-13" width="28" height="23" rx="2.500" fill="${k.c}"/><rect x="-14" y="-13" width="5" height="23" rx="2" fill="${k.d}"/>${p(STAR, GOLD, 'transform="translate(3 -1.500) scale(.72)"')}`, -7)}`,
      (k) => `${line('M0 13Q6 18 0 21T2 26', k.l, 2)}${p('M0-24 18-4 0 15-18-4Z', CREAM)}${p('M0-24 18-4H0ZM0 15-18-4H0Z', k.c)}${p('M0-4Q-4-13-12-9T-4 2ZM0-4Q4-13 12-9T4 2Z', k.d)}${dot(-7, -6, 2, GOLD)}${dot(7, -6, 2, GOLD)}${oval(0, -2, 2, 6, INK)}${line('M-1-8Q-3-13-6-13M1-8Q3-13 6-13', INK, 1.300)}`,
      (k) => `${at(4, -7, 1, `<rect x="-16" y="-10" width="32" height="21" rx="2" fill="${k.l}"/>`, 12)}${at(-1, 4, 1, `<rect x="-19" y="-12" width="38" height="25" rx="2.500" fill="${CREAM}"/>${line('M-18-11 0 4 18-11', '#cdb98c', 2)}${line('M-18 12-5 0M18 12 5 0', '#e3d3a8', 1.600)}${dot(0, 3, 5.500, '#c73a3f')}${p(CRESCENT, '#ffb3a0', 'transform="translate(0 3) scale(.36)"')}`, -5)}`,
    ],
    [ // Night Roses, Grumpy Cacti, Glowcaps
      (k) => `${line('M0 2Q2 14-1 24', k.d, 3)}${p('M0 14Q8 5 16 9 12 18 0 14ZM0 18Q-8 9-16 13-12 22 0 18Z', k.c)}${dot(0, -8, 14, '#5a3fa8')}${p('M-14-8Q-12-21 0-22-9-14 0-8ZM14-8Q12 5 0 6 9-2 0-8ZM0-22Q12-21 14-8 7-15 0-8ZM-14-8Q-12 5 0 6-7-1 0-8Z', '#8a6be0')}${dot(0, -8, 5.500, '#c9b5ff')}${line('M-2.500-8Q0-12 3-9T0-5.500', '#5a3fa8', 1.600)}`,
      (k) => `${p('M-12 9H12L9 23H-9Z', '#d9713c')}<rect x="-14" y="6" width="28" height="6" rx="2" fill="#f0935c"/>${p('M-10 6V-11Q-10-22 0-22T10-11V6Z', k.c)}${p('M10-4H14V-10Q14-13 17-13T20-10V-4Q20 2 14 2H10ZM-10 0H-14V-5Q-14-8-17-8T-20-5V-1Q-20 6-13 6H-10Z', k.c)}${line('M-5-16V-13M5-16V-13M0-18V-15M-5 2V4M5 2V4', k.l, 1.600)}${line('M-7-8-2-6M7-8 2-6', INK, 1.800)}${dot(-4, -4, 1.700, INK)}${dot(4, -4, 1.700, INK)}${line('M-3.500 2Q0-1.500 3.500 2', INK, 1.800)}${p('M-3-22Q-6-27 0-28 6-27 3-22Z', '#ff8fb4')}`,
      () => `${dot(-2, -4, 22, '#7ff5e0', 'opacity=".2"')}${p('M-6-2H4L6 20H-8Z', CREAM)}${p('M8 8H15L16 20H8Z', CREAM)}${p('M-20-1Q-19-21-1-21T18-1Q8 4-1 3T-20-1Z', '#35c9b5')}${p('M3 9Q4-1 12-1T21 9Q12 13 3 9Z', '#58dcc2')}${dot(-9, -9, 3.200, '#d8fff5')}${dot(2, -14, 2.600, '#d8fff5')}${dot(8, -6, 3.200, '#d8fff5')}${dot(12, 4, 1.800, '#d8fff5')}${line('M-5 5V12M0 5V14', '#d9c79a', 1.500)}${oval(0, 21, 20, 2.600, '#2b7a4b')}`,
    ],
    [ // Cat Fiddles, Rain Drums, Brass Horns
      () => at(0, 1, 0.98, `${line('M0-6V-20', INK, 4)}${p('M-5-19-5-27-1.500-24H1.500L5-27V-19Q0-16-5-19Z', '#5c2b16')}${p('M0-9Q9-10 9-3 9 2 7 4 12 8 11 14 10 24 0 24T-11 14Q-12 8-7 4-9 2-9-3-9-10 0-9Z', '#c9662c')}${p('M-6-3Q-5-7 0-7-5-4-4 2-7 0-6-3ZM-8 13Q-8 7-4 6-7 12-3 19-8 18-8 13Z', '#f0a060')}${line('M-4 6Q-6 9-4 12M4 6Q6 9 4 12', INK, 1.500)}${line('M-1.300-18V17M1.300-18V17', CREAM, 0.800)}${p('M-4 15H4L3 20H-3Z', INK)}${line('M17-18-17 22', CREAM, 1.800)}${line('M18-16-15 23', WOOD_D, 1.600)}`, 14),
      (k) => `${p('M-17-5V12Q-17 19 0 19T17 12V-5Z', k.c)}${line('M-17 0-9 16-1 2 8 17 17 0', GOLD, 2)}${p('M-17 9V13Q-17 20 0 20T17 13V9Q17 15 0 15T-17 9Z', k.d)}${oval(0, -5, 17, 6, CREAM)}${oval(0, -5, 17, 6, 'none', `stroke="${k.d}" stroke-width="2.500"`)}${p('M-9-24Q-5-18-9-16T-13-18Q-13-20-9-24ZM4-27Q8-21 4-19T0-21Q0-23 4-27ZM14-20Q17-15 14-13T11-15Q11-17 14-20Z', '#8fd6ff')}${line('M-3-8Q0-11 4-8M6-6Q9-8 12-6', '#8fd6ff', 1.500)}`,
      () => `${line('M-22 7H4Q13 7 13-1T4-9H-6Q-13-9-13-1T-6 7', '#e0a526', 5)}${line('M-22 7H4Q13 7 13-1T4-9H-6Q-13-9-13-1', '#ffe08a', 1.500)}${p('M4 4Q14 5 18-9L25-4Q24 18 8 18Q2 16 2 10Z', '#f3bd3a')}${p('M18-9Q25-11 26-3T22 12Q18 18 15 14T18-9Z', '#b87f12')}${line('M-4-9V-16M1-9V-16M6-9V-16', '#c98a17', 2.600)}${dot(-4, -17, 2.500, CREAM)}${dot(1, -17, 2.500, CREAM)}${dot(6, -17, 2.500, CREAM)}<rect x="-26" y="4" width="5" height="6" rx="1.500" fill="#ffe08a"/>`,
    ],
    [ // Pocket Watches, Slow Sand, Owl Clocks
      () => `${line('M0-19Q12-29 20-20T14-6', '#ffe08a', 2, 'stroke-dasharray="1 3.500"')}${dot(0, -19, 4, 'none', `stroke="${GOLD_D}" stroke-width="2.500"`)}<rect x="-3" y="-17" width="6" height="6" fill="${GOLD_D}"/>${dot(0, 4, 17.500, GOLD_D)}${dot(0, 4, 15.500, GOLD)}${dot(0, 4, 12.500, CREAM)}${line('M0-6V-4M0 12V14M-10 4H-8M8 4H10', INK, 1.800)}${line('M0 4V-3M0 4 5 7', INK, 2.300)}${dot(0, 4, 1.800, '#dd4b45')}${line('M-12-3Q-9-9-4-10', '#fff', 2)}`,
      (k) => `${p('M-11-17H11Q11-6 2 1 11 8 11 19H-11Q-11 8-2 1-11-6-11-17Z', '#dff4ff', 'opacity=".9"')}${p('M-8-9H8Q6-3 0 1-6-3-8-9Z', k.c)}${p('M-9.500 18Q-8 9 0 7T9.500 18Z', k.c)}${line('M0 1V9', k.c, 1.600)}<rect x="-15" y="-22" width="30" height="5.500" rx="2" fill="${WOOD}"/><rect x="-15" y="18" width="30" height="5.500" rx="2" fill="${WOOD}"/>${line('M-13-16V18M13-16V18', WOOD_D, 2.500)}${line('M-7-13Q-7-8-4-5', '#fff', 1.800)}`,
      () => `${p('M-15-12Q-17-23-13-24-8-20 0-20T13-24Q17-23 15-12 19 0 15 12 10 21 0 21T-15 12Q-19 0-15-12Z', '#9a6b48')}${dot(-6.500, -11, 6.500, CREAM)}${dot(6.500, -11, 6.500, CREAM)}${dot(-6, -11, 3, INK)}${dot(6, -11, 3, INK)}${dot(-5, -12, 1, '#fff')}${dot(7, -12, 1, '#fff')}${p('M-2.500-8H2.500L0-3Z', '#f0a52a')}${dot(0, 8, 9.500, GOLD)}${dot(0, 8, 7.500, CREAM)}${line('M0 8V3M0 8H4', INK, 1.800)}${p('M-16-3Q-21 8-13 16-12 5-16-3ZM16-3Q21 8 13 16 12 5 16-3Z', '#6f4629')}${line('M-5 21V24M5 21V24', '#f0a52a', 2.500)}`,
    ],
    [ // Long Noodles, Moon Dumplings, Dragon Peppers, River Fish
      (k) => `${line('M7-4 20-25M12-4 25-22', WOOD, 2.400)}${line('M-15-1Q-13-13-8-4T-2-5 4-5 9-3 15-1', '#ffe08a', 4)}${line('M-11-1Q-9-8-5-2T3-1 11-1', '#f3bd3a', 3)}${p('M-21 0H21Q20 16 8 18V21H-8V18Q-20 16-21 0Z', CREAM)}${line('M-18 6Q-12 11-6 6T6 6 18 6', k.c, 2.500)}${dot(-7, -4, 4, '#fff')}${dot(-7, -4, 2.200, '#ffb429')}${steam(-14, -11)}${steam(-2, -14)}`,
      () => `${[[-10, 1, -8], [10, 1, 8], [0, -9, 0]].map(([x, y, r]) => at(x, y, 1, `${p('M-10 4Q-9-8 0-8T10 4Q0 8-10 4Z', '#fff3dc')}${line('M-6-3Q-5-5-3-5M-1-5Q0-7 1-5M3-5Q5-5 6-3', '#d9b98a', 1.500)}${dot(-3, 1, 0.900, INK)}${dot(3, 1, 0.900, INK)}${line('M-1 2.500Q0 3.500 1 2.500', INK, 0.900)}`, r)).join('')}${p('M-22 6H22V15Q22 19 18 19H-18Q-22 19-22 15Z', '#c98f55')}${line('M-22 10H22M-22 14.500H22', '#94602f', 1.500)}${steam(-16, -10)}${steam(16, -10)}`,
      (k) => `${at(-5, 1, 1, `${p('M-5-12Q9-14 8 2T-6 22Q-1 12-4 4T-5-12Z', '#dd3f33')}${line('M3-8Q5 0 2 8', '#ffb3a0', 2)}${p('M-5-11Q-2-18 5-13 2-8-5-11Z', '#4c9a42')}${line('M0-14Q0-19-4-21', '#4c9a42', 2.500)}`, 12)}${at(9, 1, 0.860, `${p('M5-12Q-9-14-8 2T6 22Q1 12 4 4T5-12Z', k.c)}${p('M5-11Q2-18-5-13-2-8 5-11Z', '#4c9a42')}${line('M0-14Q0-19 4-21', '#4c9a42', 2.500)}${dot(-3, -3, 1.300, INK)}${dot(3, -3, 1.300, INK)}`, -14)}${p('M-1 20Q-5 14 0 9 0 13 3 12 7 18 2 23Z', '#ffb429')}`,
      () => `${line('M-25 12 25-12', WOOD, 2.600)}${at(0, 0, 1, `${p('M11 0Q18-8 23-8 20 0 23 8 18 8 11 0Z', '#4f9fc4')}${p('M-20 0Q-9-13 5-9 13-6 15 0 13 6 5 9-9 13-20 0Z', '#7cc6e0')}${p('M-20 0Q-9 13 5 9 13 6 15 0Z', '#d7f2fb')}${dot(-12, -2, 2, INK)}${line('M-6-7Q-3 0-6 7M0-5Q2 0 0 5M6-4Q8 0 6 4', '#3d87a8', 1.600)}${p('M-2-10Q3-17 8-8Z', '#4f9fc4')}`, -26)}${steam(-10, -15)}${steam(8, -18)}`,
    ],
    [ // Comet Rings, Wishing Crystals
      (k) => `${p('M8-14Q-12-24-25-17-8-16 2-6Z', '#fff0b0', 'opacity=".7"')}${dot(2, 8, 12.500, 'none', `stroke="${GOLD_D}" stroke-width="5.500"`)}${dot(2, 8, 12.500, 'none', `stroke="${GOLD}" stroke-width="3"`)}${at(7, -10, 1, `${p('M-7-6H7L12 0 0 12-12 0Z', k.c)}${p('M-7-6-12 0H-4L-2-6ZM7-6 12 0H4L2-6Z', k.l)}${p('M-4 0H4L0 12Z', '#b79bf5')}`, 14)}${twinkle(20, -19, 1.200, 1)}`,
      (k) => `${p('M-5 18-18 16-21 0-14-8-6 0ZM6 18 18 16 21 3 14-5 7 2Z', k.c)}${p('M-14-8-12 17-5 18-6 0ZM14-5 12 17 6 18 7 2Z', k.l)}${p('M-9 19-10-10 0-25 10-10 9 19Z', '#b79bf5')}${p('M0-25 10-10 3-6 2 19H9L10-10Z', k.c)}${p('M-10-10-3-6 0-25Z', '#efe5ff')}${line('M-3-6 3-6', '#fff', 1.200)}${oval(0, 20, 20, 3, k.d)}${twinkle(-16, -15, 1.100, 1)}${twinkle(17, -13, 0.900, 1)}`,
    ],
  ];

  // ---------- scenes for the action cards, in a box of 84 by 62 around the middle ----------
  const night = (a, b) => `<rect x="-50" y="-40" width="100" height="80" fill="${b}"/><circle cx="22" cy="-14" r="30" fill="${a}" opacity=".35"/><circle cx="22" cy="-14" r="15" fill="#fff3c4" opacity=".92"/>${twinkle(-30, -22, 1)}${twinkle(-12, -26, 0.700)}${twinkle(-36, -4, 0.600)}${twinkle(38, 6, 0.700)}`;
  const SCENES = {
    rush: () => `${[[-30, 14, '#3d3470'], [-14, 9, '#4a3f85'], [3, 13, '#3d3470'], [20, 8, '#4a3f85'], [35, 14, '#3d3470']].map(([x, y, c], i) => at(x, y, 1, `${i % 2 ? p('M-9-5-11-17-4-11ZM9-5 11-17 4-11Z', c) : `${dot(-7, -10, 4, c)}${dot(7, -10, 4, c)}`}${dot(0, -3, 10.500, c)}${p('M-13 30Q-13 6 0 6T13 30Z', c)}${dot(-3.500, -4, 1.600, GOLD)}${dot(3.500, -4, 1.600, GOLD)}`)).join('')}`,
    spender: () => `${at(0, 6, 1.050, `${p('M-11-13Q-25 0-21 14T0 23 21 14 11-13Z', '#b5486f')}${p('M-13-5Q-20 4-16 13-13 4-7-4Z', '#e58aa8')}${p('M-13-21Q-6-17 0-21T13-21Q12-15 10-12H-10Q-12-15-13-21Z', '#8d2f55')}${line('M-11-12H11', GOLD, 3.500)}${dot(0, 6, 8, GOLD)}${p(CRESCENT, GOLD_D, 'transform="translate(0 6) scale(.55)"')}`)}${[[-24, 20], [-31, 26], [25, 22], [32, 26], [-18, -18], [19, -22]].map(([x, y]) => `${dot(x, y, 5.500, GOLD_D)}${dot(x, y - 1, 5, GOLD)}`).join('')}`,
    toll: () => `${p('M-31-14H-13V30H-31Z', '#6a4b8f')}${p('M-35-13-22-27-9-13Z', '#e06a52')}<rect x="-26" y="-6" width="9" height="11" rx="4" fill="${GOLD}"/>${at(-13, 8, 1, `<rect x="0" y="-4" width="54" height="7.500" rx="3.500" fill="${CREAM}"/>${p('M6-4H14L10 3.500H2ZM22-4H30L26 3.500H18ZM38-4H46L42 3.500H34Z', '#e06a52')}`, -9)}${dot(-13, 8, 5, GOLD_D)}${line('M34 4V12', INK, 1.500)}${p('M30 12H38L40 24H28Z', '#ffb84d')}${p('M28 24H40V27H28ZM31 9H37V12H31Z', WOOD_D)}${dot(34, 18, 12, GOLD, 'opacity=".25"')}`,
    fair: () => `${line('M-44-26Q-20-12 0-20T44-24', CREAM, 1.500)}${[[-34, -20, '#ee6c9f'], [-22, -16, GOLD], [-9, -17, '#58c9b5'], [5, -20, '#f0803a'], [18, -22, '#8fb8ff'], [31, -23, '#ee6c9f']].map(([x, y, c]) => p(`M${x - 5} ${y}h10l-5 10Z`, c)).join('')}${at(0, 12, 1, `${p('M-24 22V-2H24V22Z', '#5d3f9c')}${p('M-30-2-20-14H20L30-2Z', CREAM)}${p('M-30-2-20-14H-12L-18-2ZM-6-2-4-14H4L6-2ZM18-2 12-14H20L30-2Z', '#e0568c')}${p('M-9 22V10Q-9 4 0 4T9 10V22Z', GOLD)}`)}${[[-33, 2, '#ffd166'], [34, 0, '#8ff0dc']].map(([x, y, c]) => Array.from({ length: 8 }, (_, i) => `<path transform="translate(${x} ${y}) rotate(${i * 45})" d="M0-4V-10" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`).join('')).join('')}`,
    magpie: () => `${line('M-44 25Q0 17 44 24', WOOD_D, 5)}${p('M-10 14Q-34 12-42-2-24 4-13 0Z', '#2c6f8f')}${p('M-15 10Q-16-14 4-18 17-19 20-8 22 12 4 19-9 21-15 10Z', '#1c2145')}${p('M1 18Q18 14 18-3 8 2 2 8Z', '#fff')}${p('M-13 8Q-8-8 7-4 4 11-13 8Z', '#31538f')}${p('M19-12 31-7 19-5Z', '#f0a52a')}${dot(12, -10, 2.600, '#fff')}${dot(12.600, -10, 1.400, INK)}${dot(34, -3, 7, GOLD_D)}${dot(34, -4, 6.500, GOLD)}${p(CRESCENT, GOLD_D, 'transform="translate(34 -4) scale(.42)"')}${line('M0 19V23M6 18V22', '#f0a52a', 2)}`,
    sneak: () => `${p('M-50 12H50V42H-50Z', '#5c3722')}${p('M-50 12H50V17H-50Z', '#8a5a3a')}${at(-4, 3, 1.050, `${p('M-17-8-19-24-6-16ZM17-8 19-24 6-16Z', '#7b829e')}${p('M-21 10Q-23-17 0-17T21 10Z', '#a9b0c9')}${p('M-20 0Q-11-9 0-2 11-9 20 0 17 8 8 6 2 4 0 0-2 4-8 6-17 8-20 0Z', '#2b2c4d')}${dot(-9, 0, 3.800, '#fff')}${dot(9, 0, 3.800, '#fff')}${dot(-7.500, 0, 2, INK)}${dot(10.500, 0, 2, INK)}${oval(0, 7, 3, 2, INK)}`)}${p('M-25 10Q-24 7-20 7T-15 10V15H-25ZM9 10Q10 7 14 7T19 10V15H9Z', '#7b829e')}${at(33, 4, 0.500, GOODS[1][0](LANES[1]))}`,
    swap: () => `${at(-21, -5, 0.700, GOODS[0][0](LANES[0]))}${at(21, 7, 0.700, GOODS[6][3](LANES[6]))}${line('M-8-25Q14-28 24-13', GOLD, 4)}${p('M16-13 31-17 27-2Z', GOLD)}${line('M8 28Q-14 31-24 16', GOLD, 4)}${p('M-16 16-31 20-27 5Z', GOLD)}`,
    flit: () => `${at(0, 1, 1, `${p('M-13-5Q-32-25-43-13-31-11-33-3-25-5-22 3-17 0-13 3ZM13-5Q32-25 43-13 31-11 33-3 25-5 22 3 17 0 13 3Z', CREAM)}${p('M-14 19V-5H14V19Z', '#f1dcb4')}${p('M-19-5-13-18H13L19-5Z', '#8d63db')}${p('M-11-5-8-18H-2L-3-5ZM5-5 3-18H9L13-5Z', CREAM)}<rect x="-16" y="9" width="32" height="5" rx="1.500" fill="${WOOD}"/>${dot(-6, 5, 3.500, '#ee6c9f')}${dot(2, 5, 3.500, GOLD)}${dot(9, 6, 2.700, '#58c9b5')}`, -8)}${line('M-18 28H-30M-4 31H-20M14 27H4', '#fff', 2, 'opacity=".5"')}`,
    shoo: () => `${at(0, 0, 1, Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30})" d="M-5-17 0-${i % 2 ? 38 : 31} 5-17Z" fill="${i % 2 ? '#ffd166' : '#ff8a4c'}"/>`).join(''))}${dot(0, 0, 20, '#ff8a4c')}${at(1, 0, 1.050, `${line('M0-30V4', '#c98f55', 4.500)}${p('M-8 3H8L14 26Q0 30-14 26Z', '#ffe08a')}${line('M-6 8-9 25M0 8V27M6 8 9 25', '#c98a17', 1.600)}<rect x="-9" y="0" width="18" height="6" rx="2" fill="#dd4b45"/>`, 32)}`,
    restock: () => `${at(-14, 12, 1, `<rect x="-15" y="-13" width="30" height="26" rx="2" fill="#c98f55"/>${line('M-15-5H15M-15 5H15M-9-13V13M9-13V13', '#8a5a3a', 2)}`)}${at(17, 14, 1, `<rect x="-13" y="-11" width="26" height="22" rx="2" fill="#e0a868"/>${line('M-13-3H13M-13 4H13', '#8a5a3a', 2)}`, 4)}${at(-12, -12, 0.500, GOODS[1][1](LANES[1]))}${at(14, -7, 0.480, GOODS[0][1](LANES[0]))}${at(34, 13, 0.500, GOODS[3][1](LANES[3]))}`,
    rummage: () => `${at(-9, -11, 0.620, GOODS[2][1](LANES[2]), -18)}${at(12, -9, 0.600, GOODS[4][2](LANES[4]), 16)}${at(1, -15, 0.460, GOODS[7][1](LANES[7]))}${p('M-25-2H25L19 30H-19Z', '#8d7bd1')}${p('M-25-2H25L24 4H-24Z', '#b5a6ee')}${line('M-12 8-9 28M0 8V29M12 8 9 28', '#6a58b0', 2.500)}${p('M-21-1Q-22-9-16-9T-10-1ZM10-1Q10-9 16-9T21-1Z', '#f08a4a')}`,
    lamps: () => `${line('M-46-20Q-22 10 2-8T46-18', '#2b2350', 2.500)}${[[-35, -8, '#ffd166'], [-22, 0, '#ff7fa8'], [-8, -1, '#7ff0d8'], [6, -9, '#ffb46b'], [20, -13, '#c5a6ff'], [33, -15, '#ffd166']].map(([x, y, c]) => `${dot(x, y + 8, 13, c, 'opacity=".28"')}<rect x="${x - 2.500}" y="${y - 2}" width="5" height="4" rx="1" fill="#2b2350"/>${p(`M${x - 4} ${y + 2}Q${x - 8} ${y + 10} ${x} ${y + 15}Q${x + 8} ${y + 10} ${x + 4} ${y + 2}Z`, c)}${oval(x - 2, y + 8, 1.300, 2.600, '#fff', 'opacity=".8"')}`).join('')}${p('M-50 32Q-30 22-10 30T30 28 50 32V42H-50Z', '#241d4a')}`,
    guard: () => `${at(-3, 4, 1.050, `${p(Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (1.12 + (i * 0.760) / 12 * 1.030) * 1, r = i % 2 ? 25 : 17; return `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }).join('') + 'L22 25H-22Z', '#6b4a3a')}${p('M-13 24Q-16-8 0-8T13 24Z', '#f0d2ab')}${dot(-5, 2, 2, INK)}${dot(5, 2, 2, INK)}${oval(0, 7, 2.800, 2.200, INK)}${line('M-3.500 11.500Q0 14 3.500 11.500', INK, 1.500)}${p('M-14-6Q-12-20 0-20T14-6Q0-11-14-6Z', '#5a6fae')}${p('M-17-5Q0-13 17-5L16-2Q0-9-16-2Z', GOLD)}${dot(0, -15, 2.600, GOLD)}`)}${line('M-27 30V-24', WOOD, 3)}${p('M-31-23-27-36-23-23Z', '#dfe6f5')}${line('M22 12Q27 6 31 8', '#6b4a3a', 3.500)}${line('M31 8V13', INK, 1.500)}${dot(31, 20, 13, GOLD, 'opacity=".3"')}${p('M27 13H35L37 26H25Z', GOLD)}${p('M25 26H37V28.500H25ZM28 11H34V13H28Z', WOOD_D)}`,
  };
  /** The colour of each kind of action: plum for cards against others, pine for those that help you, gold for Shoo! */
  const TINT = {
    rush: ['#c2477e', '#4a1742', '#ffd9e6'], spender: ['#c2477e', '#4a1742', '#ffd9e6'], toll: ['#7a4fc0', '#2a1a5c', '#e6dafe'], fair: ['#7a4fc0', '#2a1a5c', '#e6dafe'],
    magpie: ['#355fa8', '#14224f', '#d5e4ff'], sneak: ['#355fa8', '#14224f', '#d5e4ff'], swap: ['#355fa8', '#14224f', '#d5e4ff'], flit: ['#355fa8', '#14224f', '#d5e4ff'],
    shoo: ['#e8833a', '#6a2418', '#ffe3c4'], restock: ['#2c8f7c', '#0c3b42', '#cdf3e6'], rummage: ['#2c8f7c', '#0c3b42', '#cdf3e6'], lamps: ['#2c8f7c', '#123a48', '#cdf3e6'], guard: ['#2c8f7c', '#123a48', '#cdf3e6'],
  };
  const COIN = { 1: ['#8fa3c8', '#42557d', '#eef3ff'], 2: ['#4fae9b', '#1a5c57', '#dcfaf0'], 3: ['#e07a96', '#8a2f54', '#ffe6ee'], 5: ['#f0a93a', '#9a5a0c', '#fff0cc'], 8: ['#8f6ae0', '#42268a', '#eee4ff'] };

  // ---------- parts of a card ----------
  let ids = 0;
  /** The badge in the corner: what the card counts for, on a little moon. */
  const badge = (v, x = 14, y = 15, s = 1) => at(x, y, s, `${dot(0, 0.800, 10.300, 'rgba(20,12,40,.35)')}${dot(0, 0, 10, GOLD_D)}${dot(0, 0, 8.700, GOLD)}${p('M-3-7.600A8.200 8.200 0 0 0-3 7.600 9.800 9.800 0 0 1-3-7.600Z', '#fff3c4')}${text(0.600, 4.600, 13, INK, v)}`);
  const fit = (t, size, width) => Math.min(size, width / (t.length * 0.560)).toFixed(2);
  const title = (t, y, fill = INK, size = 11.500) => text(50, y, fit(t, size, 86), fill, t);
  function wrap(t, per) {
    const lines = [''];
    for (const w of t.split(' ')) { const n = lines.length - 1; if ((lines[n] + ' ' + w).trim().length > per) lines.push(w); else lines[n] = (lines[n] + ' ' + w).trim(); }
    return lines;
  }
  const words = (t, y, per = 24) => wrap(t, per).map((l, i) => `<text x="50" y="${y + i * 8}" font-size="6.900" fill="${INK}" text-anchor="middle" font-family="Geist, system-ui, sans-serif" font-weight="500">${l}</text>`).join('');
  /** A striped awning with a scalloped edge, w wide, hanging from y. */
  function awning(x, y, w, h, a, b, n = 7) {
    const u = w / n;
    let html = '';
    for (let i = 0; i < n; i++) html += p(`M${(x + i * u).toFixed(2)} ${y}h${u.toFixed(2)}v${h}a${(u / 2).toFixed(2)} ${(u / 2.200).toFixed(2)} 0 0 1-${u.toFixed(2)} 0Z`, i % 2 ? b : a);
    return html;
  }
  const frame = (inner, rim) => `<svg class="face" viewBox="0 0 100 142" aria-hidden="true"><defs><clipPath id="mc${++ids}"><rect x="4" y="4" width="92" height="134" rx="7.500"/></clipPath></defs><rect width="100" height="142" rx="11" fill="${CREAM}"/><g clip-path="url(#mc${ids})">${inner}</g><rect x="4" y="4" width="92" height="134" rx="7.500" fill="none" stroke="${rim}" stroke-width="1.600"/></svg>`;
  /** What visitors pay: one column for each stall, the full lane in gold. */
  function fees(l, y, x0 = 50, width = 84) {
    const L = E.LANES[l], k = LANES[l], u = Math.min(24, width / L.size);
    return L.fee.map((f, i) => {
      const x = x0 + (i - (L.size - 1) / 2) * u, full = i === L.size - 1;
      return `<rect x="${x - u / 2 + 1.500}" y="${y}" width="${u - 3}" height="20" rx="5" fill="${full ? GOLD : k.l}"/>${Array.from({ length: i + 1 }, (_, j) => `<rect x="${x + (j - i / 2) * 4.200 - 1.600}" y="${y + 2.600}" width="3.200" height="4" rx=".9" fill="${full ? GOLD_D : k.c}"/>`).join('')}${text(x, y + 17.200, 11, full ? '#5c3600' : k.d, f)}`;
    }).join('');
  }
  function stallCard(c) {
    const k = LANES[c.lane];
    return frame(`
      <rect width="100" height="95" fill="${k.n}"/><circle cx="50" cy="62" r="46" fill="${k.s}"/><circle cx="50" cy="62" r="31" fill="${k.c}" opacity=".45"/><circle cx="50" cy="60" r="23" fill="#fff3c4" opacity=".28"/>
      ${twinkle(12, 46, 1)}${twinkle(88, 42, 0.900)}${twinkle(90, 64, 0.600)}${twinkle(9, 66, 0.600)}
      <rect x="9" y="22" width="4" height="72" fill="${WOOD_D}"/><rect x="87" y="22" width="4" height="72" fill="${WOOD_D}"/>
      ${at(50, 63, 1, GOODS[c.lane][c.k](k))}
      <rect y="87" width="100" height="10" fill="${WOOD}"/><rect y="87" width="100" height="2.500" fill="#b98054"/>
      ${p('M0 33H100V36H0Z', 'rgba(0,0,0,.18)')}${awning(0, 0, 100, 27, k.c, CREAM)}<rect width="100" height="5" fill="${k.d}"/>
      <rect y="96" width="100" height="46" fill="${PAPER}"/>${title(c.name, 110)}${fees(c.lane, 115)}
      ${badge(c.value)}${dot(86, 15, 9.500, k.d)}${emblem(c.lane, '#fff', 86, 15, 0.680)}`, k.d);
  }
  function sharedCard(c) {
    const [a, b] = c.lanes, A = LANES[a], B = LANES[b];
    const half = (l, k, y) => `${awning(0, 0, 100, 15, k.c, CREAM, 9)}<circle cx="50" cy="38" r="25" fill="${k.s}"/>${at(37, 40, 0.540, GOODS[l][0](k))}${at(65, 40, 0.540, GOODS[l][1](k))}<rect y="53" width="100" height="18" fill="${PAPER}"/>`;
    const label = (l, k, y) => `${dot(14, y, 6.500, k.c)}${emblem(l, '#fff', 14, y, 0.480)}<text x="23" y="${y + 3}" font-size="${fit(E.LANES[l].name, 8.400, 42 - (E.LANES[l].size > 3 ? 4 : 0))}" fill="${k.d}" ${FONT}>${E.LANES[l].name}</text><text x="93" y="${y + 3.200}" font-size="8.600" word-spacing="${E.LANES[l].size > 3 ? 1 : 2}" fill="${INK}" text-anchor="end" ${FONT}>${E.LANES[l].fee.join(' ')}</text>`;
    return frame(`
      <rect width="100" height="71" fill="${A.n}"/><g>${half(a, A)}</g><rect y="71" width="100" height="71" fill="${B.n}"/><g transform="translate(0 71)">${half(b, B)}</g>
      ${label(a, A, 62)}${label(b, B, 133)}${p('M0 70H100V72H0Z', CREAM)}
      ${badge(c.value)}`, A.d);
  }
  const WAGON = `${line('M-27 14H-35', WOOD_D, 3.500)}${p('M-26 12Q-26-24 0-24T26 12Z', CREAM)}${LANES.map((k, i) => p(`M${-26 + i * 6.500} 12V${[-4, -15, -21, -23.500, -23.500, -21, -15, -4][i]}L${-19.500 + i * 6.500} ${[-15, -21, -23.500, -24, -23.500, -21, -15, -4][i] + (i > 3 ? 2 : 0)}V12Z`, k.c)).join('')}${line('M-26 12Q-26-24 0-24T26 12', WOOD_D, 2.500)}<rect x="-29" y="11" width="58" height="7" rx="2" fill="${WOOD}"/><rect x="-8" y="-9" width="16" height="13" rx="3" fill="${GOLD}"/>${line('M0-9V4M-8-2.500H8', WOOD_D, 1.600)}${[-16, 16].map((x) => `${dot(x, 20, 8, WOOD_D)}${dot(x, 20, 5.500, '#e0a868')}${line(`M${x - 5} 20H${x + 5}M${x} 15V25`, WOOD_D, 1.600)}${dot(x, 20, 1.800, WOOD_D)}`).join('')}`;
  const wagonCard = () => frame(`
      <rect width="100" height="142" fill="#231b52"/><circle cx="70" cy="34" r="38" fill="#5a48a8" opacity=".6"/><circle cx="70" cy="34" r="17" fill="#fff3c4"/>${twinkle(20, 40, 1.100)}${twinkle(36, 24, 0.800)}${twinkle(90, 62, 0.700)}${twinkle(12, 62, 0.700)}
      ${p('M0 86Q26 70 52 82T100 78V100H0Z', '#3c2f7a')}${at(50, 66, 1.160, WAGON)}${p('M0 93Q50 88 100 93V100H0Z', '#2f7a5f')}
      <rect y="96" width="100" height="46" fill="${PAPER}"/>${title('Wandering Wagon', 109)}${words('Stands in any lane.', 118.500)}
      ${LANES.map((k, l) => `${dot(11 + l * 11.150, 129, 5, k.c)}${emblem(l, '#fff', 11 + l * 11.150, 129, 0.380)}`).join('')}${badge(1)}`, '#231b52');
  function coinCard(c) {
    const [a, b, l] = COIN[c.value];
    const ring = Array.from({ length: 12 }, (_, i) => { const r = (i * Math.PI) / 6, x = 50 + Math.cos(r) * 37, y = 71 + Math.sin(r) * 37; return `${dot(x.toFixed(1), y.toFixed(1), 4, '#fff3c4', 'opacity=".9"')}${i % 6 ? dot((x + (i < 6 ? 1 : -1) * (6 - Math.abs((i % 6) - 3) * 1) * 0.600).toFixed(1), y.toFixed(1), 4, b, 'opacity=".75"') : ''}`; }).join('');
    return frame(`<rect width="100" height="142" fill="${a}"/>${[64, 54, 46].map((r, i) => `<circle cx="50" cy="71" r="${r}" fill="${b}" opacity="${0.140 + i * 0.080}"/>`).join('')}
      ${Array.from({ length: 24 }, (_, i) => `<path transform="rotate(${i * 15} 50 71)" d="M50-20 53 22 47 22Z" fill="#fff" opacity=".1"/>`).join('')}${ring}
      ${dot(50, 72.500, 29, 'rgba(0,0,0,.25)')}${dot(50, 71, 28.500, b)}${dot(50, 71, 26, l)}${p('M41 48.500A25 25 0 0 0 41 93.500 31 31 0 0 1 41 48.500Z', '#fff')}${dot(50, 71, 22.500, 'none', `stroke="${a}" stroke-width="1.500" stroke-dasharray=".1 3.800" stroke-linecap="round"`)}
      ${text(50, 84.500, 39, b, c.value)}${text(50, 128, 12, '#fff', c.value === 1 ? 'moon' : 'moons')}${badge(c.value)}
      <g transform="rotate(180 50 71)">${badge(c.value)}</g>`, b);
  }
  function actionCard(c) {
    const [a, b, l] = TINT[c.kind], rush = c.kind === 'rush', A = E.ACTIONS[c.kind], id = `ac${++ids}`;
    const band = rush ? `<rect y="82" width="50" height="15" fill="${LANES[c.lanes[0]].c}"/><rect x="50" y="82" width="50" height="15" fill="${LANES[c.lanes[1]].c}"/>${emblem(c.lanes[0], '#fff', 25, 89.500, 0.620)}${emblem(c.lanes[1], '#fff', 75, 89.500, 0.620)}` : `<rect y="90" width="100" height="5" fill="${a}"/>`;
    const info = rush ? `Every rival pays the fee of your ${E.LANES[c.lanes[0]].name} or ${E.LANES[c.lanes[1]].name}.` : A.text;
    return frame(`<rect width="100" height="142" fill="${b}"/>
      <clipPath id="${id}"><path d="M9 96V46Q9 10 50 10T91 46V96Z"/></clipPath><path d="M6 96V46Q6 7 50 7T94 46V96Z" fill="${a}"/><g clip-path="url(#${id})">${at(50, 52, 1.100, night(a, b) + SCENES[c.kind]())}</g>${band}
      <rect y="${rush ? 97 : 95}" width="100" height="50" fill="${l}"/>${title(c.name, rush ? 108.500 : 107.500, b, 12)}${words(info, rush ? 117.500 : 117, 26)}${badge(c.value)}`, b);
  }
  const BACK = (() => {
    const phases = [-3, -2, -1, 0, 1, 2, 3].map((k) => { const y = 71 + k * 15; return `${dot(50, y, k ? 5 : 12, '#ffe9ae')}${k ? dot(50 + (k > 0 ? 1 : -1) * (4.200 - Math.abs(k)) * 1.500 - (k > 0 ? 0 : 0), y, 5, '#241c56') : `${dot(46, 68, 2.400, '#ecca7c')}${dot(54, 74, 3, '#ecca7c')}${dot(52, 64, 1.500, '#ecca7c')}`}`; }).join('');
    return `<svg class="face" viewBox="0 0 100 142" aria-hidden="true"><rect width="100" height="142" rx="11" fill="${CREAM}"/><rect x="4" y="4" width="92" height="134" rx="7.500" fill="#241c56"/><g fill="none" stroke="#6a58c0" stroke-width="1.200">${[18, 26, 34].map((r) => `<circle cx="50" cy="71" r="${r}" opacity="${(1.300 - r / 34).toFixed(2)}"/>`).join('')}</g>${[0, 1].map((i) => `<g transform="rotate(${i * 180} 50 71)">${awning(4, 4, 92, 11, '#8d63db', '#ffd166', 9)}${twinkle(20, 34, 1.200)}${twinkle(79, 42, 0.900)}${twinkle(16, 56, 0.700)}${twinkle(84, 60, 0.600)}${line('M9 25Q22 33 33 25M67 25Q78 33 91 25', '#ffd166', 1, 'opacity=".7"')}</g>`).join('')}${phases}<rect x="4" y="4" width="92" height="134" rx="7.500" fill="none" stroke="#8d7bea" stroke-width="1.500"/></svg>`;
  })();

  const cache = new Map();
  function card(id) {
    if (id < 0) return BACK;
    const c = E.CARDS[id];
    // the ids inside a drawing must stay unique on the page, so only the words are kept, not the element
    const make = () => (c.kind === 'stall' ? stallCard(c) : c.kind === 'shared' ? sharedCard(c) : c.kind === 'wagon' ? wagonCard() : c.kind === 'coin' ? coinCard(c) : actionCard(c));
    if (!cache.has(id)) cache.set(id, make());
    return cache.get(id);
  }
  /** The same card lying on the table. `lane`: the lane in which a shared stall or a wagon stands. */
  function mini(id, lane) {
    const c = E.CARDS[id], box = (html) => `<svg class="mini" viewBox="0 0 60 80" aria-hidden="true">${html}</svg>`;
    if (E.isStall(id)) {
      const k = LANES[lane === undefined ? c.lanes[0] : lane], other = c.kind === 'shared' ? c.lanes.find((l) => l !== lane) : -1;
      const goods = c.kind === 'stall' ? at(30, 47, 0.930, GOODS[c.lane][c.k](k)) : c.kind === 'wagon' ? at(30, 47, 0.800, WAGON) : `${at(30, 45, 0.820, GOODS[lane === undefined ? c.lanes[0] : lane][1](k))}`;
      return box(`<rect width="60" height="80" rx="8" fill="${CREAM}"/><rect x="2" y="2" width="56" height="76" rx="6.500" fill="${k.n}"/><circle cx="30" cy="48" r="26" fill="${k.s}"/><circle cx="30" cy="48" r="18" fill="${k.c}" opacity=".5"/>${goods}<path d="M2 70H58V71.500Q58 78 51.500 78H8.500Q2 78 2 71.500Z" fill="${WOOD}"/><path d="M8.500 2H51.500Q58 2 58 8.500V10H2V8.500Q2 2 8.500 2Z" fill="${k.d}"/>${awning(2, 8, 56, 9, k.c, CREAM, 7)}${other >= 0 ? `${dot(49, 66, 8, LANES[other].c, `stroke="${CREAM}" stroke-width="1.600"`)}${emblem(other, '#fff', 49, 66, 0.560)}` : ''}${badge(c.value, 11, 12, 0.880)}`);
    }
    const [a, b] = c.kind === 'coin' ? COIN[c.value] : TINT[c.kind];
    return box(`<rect width="60" height="80" rx="8" fill="${CREAM}"/><rect x="2" y="2" width="56" height="76" rx="6.500" fill="${a}"/>${c.kind === 'coin' ? `${dot(30, 44, 20, b)}${dot(30, 44, 17.500, COIN[c.value][2])}${text(30, 53.500, 27, b, c.value)}` : `<clipPath id="mm${++ids}"><rect x="5" y="18" width="50" height="46" rx="6"/></clipPath><g clip-path="url(#mm${ids})">${at(30, 41, 0.620, night(a, b) + SCENES[c.kind]())}</g>`}${badge(c.value, 11, 12, 0.880)}`);
  }

  // ---------- the night creatures ----------
  const mouth = (x, y, s = 1, ink = INK) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${ink}" stroke-width="2.200" stroke-linecap="round"><path class="m ok" d="M-4 0Q0 3.500 4 0"/><path class="m happy" d="M-6-1.500Q0 8 6-1.500Z" fill="#b8324b"/><path class="m sad" d="M-4 3Q0-1.500 4 3"/></g>`;
  const eyes = (x1, x2, y, r = 3.100) => `<g class="eyes">${dot(x1, y, r, INK)}${dot(x2, y, r, INK)}${dot(x1 + 1, y - 1.200, 1.100, '#fff')}${dot(x2 + 1, y - 1.200, 1.100, '#fff')}</g>`;
  const FACES = [
    `${p('M9 28 7 5 26 15ZM55 28 57 5 38 15Z', '#e8743a')}${p('M12 20 11 10 20 15ZM52 20 53 10 44 15Z', '#5a2a2a')}${p('M7 31Q9 12 32 12T57 31Q55 46 32 58 9 46 7 31Z', '#f2884a')}${p('M7 32Q18 30 25 37 30 43 32 43T39 37Q46 30 57 32 54 46 32 58 10 46 7 32Z', '#fff4e2')}${eyes(21, 43, 31)}${oval(32, 42, 4.200, 3.200, INK)}${mouth(32, 48.500, 0.900)}`,
    `${p('M9 21Q6 8 11 6 18 12 32 12T53 6Q58 8 55 21 60 40 50 52 42 59 32 59T14 52Q4 40 9 21Z', '#7a6bc4')}${p('M16 46Q16 38 32 38T48 46Q46 58 32 58T16 46Z', '#cfc5f7')}${dot(21, 28, 12, '#fff4e2')}${dot(43, 28, 12, '#fff4e2')}${eyes(22, 42, 28, 4.800)}${p('M28 33H36L32 41Z', '#f0a52a')}${mouth(32, 47.500, 0.850)}${line('M9 15Q18 12 24 17M55 15Q46 12 40 17', '#4d3f92', 3)}`,
    `${p('M10 26 8 8 25 14ZM54 26 56 8 39 14Z', '#6a7190')}${p('M13 19 12 12 19 15ZM51 19 52 12 45 15Z', '#2b2c4d')}${p('M6 33Q8 12 32 12T58 33Q57 56 32 57T6 33Z', '#a9b0c9')}${p('M27 13H37L35 32H29Z', '#dfe3f0')}${p('M8 32Q17 21 30 30L28 38Q18 42 10 39ZM56 32Q47 21 34 30L36 38Q46 42 54 39Z', '#2b2c4d')}${dot(21, 32, 5, '#fff')}${dot(43, 32, 5, '#fff')}${eyes(21.500, 42.500, 32, 2.900)}${oval(32, 45, 13, 10, '#f1f3fa')}${oval(32, 41, 4, 3, INK)}${mouth(32, 48, 0.900)}`,
    `${p('M5 40 0 33 7 30 3 22 11 21 9 12 17 14 18 5 25 10 32 3 39 10 46 5 47 14 55 12 53 21 61 22 57 30 64 33 59 40 60 50H4Z', '#6b4a3a')}${p('M9 40 7 33 13 31 11 24 19 24 19 16 26 19 32 12 38 19 45 16 45 24 53 24 51 31 57 33 55 40Z', '#8a6450')}${dot(13, 35, 5, '#e0b98c')}${dot(51, 35, 5, '#e0b98c')}${p('M11 42Q12 26 32 26T53 42Q51 58 32 58T11 42Z', '#f5dcb8')}${dot(17, 46, 3.500, '#f3a98c')}${dot(47, 46, 3.500, '#f3a98c')}${eyes(24, 40, 39)}${oval(32, 44.500, 4, 3, INK)}${mouth(32, 50.500, 0.900)}`,
  ];
  const NAMES = ['Fox', 'Owl', 'Raccoon', 'Hedgehog'], BOTS = ['Juniper', 'Pim', 'Soot', 'Bramble'];
  const face = (i) => `<svg class="who" viewBox="0 0 64 64" aria-hidden="true">${FACES[i]}</svg>`;

  /** The moon in its four phases: new, crescent, half, full. */
  function moon(phase) {
    const lit = '#fff0b8', craters = `${dot(-5, -4, 3.200, '#e8cc82')}${dot(5, 4, 4, '#e8cc82')}${dot(4, -8, 2, '#e8cc82')}`;
    const shape = ['', p('M0-16A16 16 0 0 1 0 16 22 22 0 0 0 0-16Z', lit, 'transform="rotate(-18)"'), p('M0-16A16 16 0 0 1 0 16Z', lit, 'transform="rotate(-18)"'), `${dot(0, 0, 16, lit)}${craters}`][phase];
    return `<svg class="moon" viewBox="-20 -20 40 40" aria-hidden="true">${dot(0, 0, 16, '#3a3273')}${shape}${dot(0, 0, 16, 'none', 'stroke="#fff3c4" stroke-width="1.200" opacity=".55"')}</svg>`;
  }
  const coin = `<svg class="coin" viewBox="-11 -11 22 22" aria-hidden="true">${dot(0, 0, 10, GOLD_D)}${dot(0, 0, 8.600, GOLD)}${p(CRESCENT, '#b87f12', 'transform="scale(.62)"')}</svg>`;
  const lampsRow = `<svg class="lampsrow" viewBox="0 0 60 16" preserveAspectRatio="none" aria-hidden="true">${line('M0 2Q30 10 60 2', '#2b2350', 1.500)}${[[8, 5, '#ffd166'], [19, 7, '#ff7fa8'], [30, 8, '#7ff0d8'], [41, 7, '#ffb46b'], [52, 5, '#c5a6ff']].map(([x, y, c]) => `${dot(x, y + 2.500, 4.500, c, 'opacity=".4"')}${oval(x, y + 2.500, 2.400, 3.200, c)}`).join('')}</svg>`;
  const guardIcon = `<svg class="guardicon" viewBox="-26 -24 52 52" aria-hidden="true">${dot(0, 2, 24, '#123a48')}${dot(0, 2, 22, '#2c8f7c')}${p('M-13 22Q-15-6 0-6T13 22Z', '#f0d2ab')}${dot(-5, 4, 2.200, INK)}${dot(5, 4, 2.200, INK)}${oval(0, 9, 3, 2.300, INK)}${p('M-14-4Q-12-18 0-18T14-4Q0-9-14-4Z', '#5a6fae')}${p('M-17-3Q0-11 17-3L16 0Q0-7-16 0Z', GOLD)}</svg>`;
  const emblemIcon = (l) => `<svg class="em" viewBox="-11 -11 22 22" aria-hidden="true">${emblem(l, 'currentColor')}</svg>`;

  window.MoonArt = { LANES, TINT, COIN, NAMES, BOTS, STAR, CRESCENT, card, mini, BACK, face, moon, coin, lampsRow, guardIcon, emblemIcon, EMBLEMS };
})();
