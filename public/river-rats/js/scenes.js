// The river, one picture per venue. Three stacked layers, so the boat can rock without repainting the rest.
const R = (x, y, w, h, f, r = 0, x2 = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${x2}/>`;
const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
const trees = (y, f, seed, big) => {
  let d = `M-20 ${y + 80}`, x = -20, k = seed;
  while (x < 2300) { k = (k * 73 + 41) % 97; const w = big * (0.7 + k / 97), h = big * (0.5 + ((k * 7) % 31) / 40); d += `Q${x + w * 0.1} ${y - h} ${x + w / 2} ${y - h}T${x + w} ${y - h * 0.15}`; x += w; }
  return P(d + `L2340 ${y + 80}Z`, f);
};
const streaks = (f, n, seed) => {
  let s = '', k = seed;
  for (let i = 0; i < n; i++) { k = (k * 61 + 29) % 211; const y = 600 + i * (290 / n), w = 50 + (k % 90) + i * 7; s += R((k * 97) % 2200, y, w, 3 + i * 0.22, f, 4); }
  return s;
};
const reeds = (f, f2) => {
  let s = '';
  for (const [x, h, b] of [[820, 170, -14], [842, 220, 6], [866, 150, 16], [1370, 190, -10], [1392, 240, 8], [1416, 160, 18], [30, 210, 10], [60, 260, -8], [92, 180, 14], [1540, 230, -12], [1572, 180, 8], [1760, 230, 10], [1790, 170, -12]])
    s += `<path d="M${x} 920Q${x} ${920 - h / 2} ${x + b} ${920 - h}" stroke="${f}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M${x + 8} 920Q${x + 24} ${930 - h / 2} ${x + 46 + b} ${950 - h * 0.8}" stroke="${f}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M${x + b} ${922 - h}v44" stroke="${f2}" stroke-width="15" stroke-linecap="round"/>`;
  return s;
};
const win = (x, y, w, h, lit, frame) => R(x - 5, y - 5, w + 10, h + 10, frame, 5) + R(x, y, w, h, lit, 2) + R(x + w / 2 - 2, y, 4, h, frame) + R(x, y + h / 2 - 2, w, 4, frame);

const PAL = {
  bait: { sky: ['#8fcfe0', '#fbe9b0'], sun: '#fff6cf', far: '#9cc9b4', near: '#5fa384', water: ['#79c0c4', '#2f8791'], glint: '#d9f3ea', reed: '#2d6b52', head: '#7a4a2a' },
  boat: { sky: ['#4fb0c6', '#ffd58c'], sun: '#fff0b8', far: '#79b59a', near: '#d98b3c', water: ['#4aa5b0', '#16606f'], glint: '#ffe1a0', reed: '#174f52', head: '#8d4d22' },
  steamer: { sky: ['#4b3f7d', '#ff9a6b'], sun: '#ffd08a', far: '#7d5688', near: '#4f3a6b', water: ['#b0627f', '#3b2d62'], glint: '#ffc09a', reed: '#251c45', head: '#6b3040' },
  light: { sky: ['#0d1b36', '#2f5b7f'], sun: '#f4f1dc', far: '#214668', near: '#14304c', water: ['#214f70', '#0b1a30'], glint: '#ffe7a0', reed: '#071322', head: '#2d2430' },
};

const BUILD = {
  bait: () => ['', `${P('M860 640h500v18H860Z', '#8a5b37')}${[880, 980, 1090, 1200, 1330].map((x) => R(x, 650, 18, 120, '#6b4327')).join('')}
    ${R(930, 440, 340, 200, '#e9ddc0')}${[960, 1000, 1040, 1080, 1120, 1160, 1200, 1240].map((x) => R(x, 440, 3, 200, '#cdbf9d')).join('')}${P('M1190 440h80v200h-80Z', '#cdbf9d', 'opacity=".5"')}
    ${P('M890 448 1100 330 1310 448Z', '#b5432f')}${P('M1100 330 1310 448h-70L1085 339Z', '#8f3122')}
    ${R(955, 500, 80, 74, '#7a4a2a', 4)}${win(960, 505, 70, 64, '#ffe9a6', '#7a4a2a')}${R(1160, 510, 72, 130, '#2f6f73', 4)}<circle cx="1220" cy="578" r="5" fill="#f4c542"/>
    <g transform="rotate(-3 1100 420)">${R(1010, 384, 180, 62, '#fff7e0', 8)}<text x="1100" y="431" font-family="Shrikhand" font-size="46" fill="#b5432f" text-anchor="middle">Bait</text></g>
    <path d="M1300 640Q1330 500 1440 430M1440 430Q1470 560 1466 700" stroke="#6b4327" stroke-width="5" fill="none"/><circle cx="1466" cy="704" r="9" fill="#d13f3a"/>${R(1290, 596, 40, 44, '#2f6f73', 5)}
    ${P('M900 770h480l-30 16H930Z', '#1d5f69', 'opacity=".45"')}`],
  boat: () => [`${P('M820 620h560q-6 84-60 100H880q-50-16-60-100Z', '#1f4c57')}${P('M820 620h560l-4 26H824Z', '#f2ead6')}${R(890, 470, 400, 150, '#f0b63a', 6)}${P('M1200 470h90v150h-90Z', '#cf9320')}
    ${P('M866 474q220-60 448 0l-8 20H874Z', '#a83c2a')}${win(925, 520, 70, 52, '#fff2b8', '#7f2a1d')}${win(1035, 520, 70, 52, '#fff2b8', '#7f2a1d')}${R(1150, 508, 66, 112, '#1f6f72', 4)}<circle cx="1204" cy="568" r="5" fill="#fff2b8"/>
    ${R(1240, 392, 30, 72, '#3a2a1f', 4)}${R(1232, 384, 46, 14, '#3a2a1f', 4)}<g fill="#fff" opacity=".75"><circle cx="1268" cy="352" r="16"/><circle cx="1292" cy="318" r="23"/><circle cx="1330" cy="282" r="30"/></g>
    <g><path d="M846 620v-70M1346 620v-120" stroke="#3a2a1f" stroke-width="7"/>${P('M1346 500l70 20-70 22Z', '#d13f3a')}</g>
    ${[900, 950, 1000].map((x, i) => `${R(x, 596, 34, 24, '#a83c2a', 3)}<circle cx="${x + 9}" cy="590" r="11" fill="#3f8f5a"/><circle cx="${x + 25}" cy="590" r="11" fill="#3f8f5a"/><circle cx="${x + 17}" cy="582" r="9" fill="${['#ff8f7a', '#fff', '#ffd23f'][i]}"/>`).join('')}
    ${P('M860 722h480l-60 20H920Z', '#0d4450', 'opacity=".55"')}`, ''],
  steamer: () => [`${P('M760 630h640q-10 80-60 96H850q-70-20-90-96Z', '#7a2448')}${P('M760 630h640l-3 20H766Z', '#ffd9b0')}
    ${R(850, 540, 480, 92, '#fff1df')}${R(890, 450, 400, 84, '#fff1df')}${P('M1230 540h100v92h-100ZM1210 450h80v84h-80Z', '#e3bfae')}${R(836, 530, 508, 14, '#7a2448', 4)}${R(876, 440, 428, 14, '#7a2448', 4)}
    ${[880, 940, 1000, 1060, 1120, 1180].map((x) => R(x, 562, 34, 46, '#ffd36b', 16)).join('')}${[920, 980, 1040, 1100, 1160, 1220].map((x) => R(x, 468, 30, 42, '#ffd36b', 14)).join('')}
    ${[850, 930, 1010, 1090, 1170, 1250, 1326].map((x) => R(x, 544, 5, 88, '#c98b8b')).join('')}
    ${R(1000, 390, 120, 52, '#fff1df', 4)}${R(988, 382, 144, 12, '#7a2448', 4)}${R(1016, 404, 88, 24, '#ffd36b', 4)}
    ${[950, 1160].map((x) => `${R(x, 290, 34, 152, '#33244f')}${P(`M${x - 10} 290h54l-8-24h-38Z`, '#33244f')}${R(x, 330, 34, 16, '#ff9a6b')}`).join('')}
    <g fill="#ffe3d0" opacity=".5"><circle cx="1000" cy="240" r="22"/><circle cx="1040" cy="205" r="30"/><circle cx="1210" cy="240" r="22"/><circle cx="1252" cy="204" r="30"/></g>
    <circle cx="1392" cy="610" r="82" fill="none" stroke="#d13f3a" stroke-width="16"/><g stroke="#d13f3a" stroke-width="9"><path d="M1392 530v160M1312 610h160M1336 554l112 112M1448 554 1336 666"/></g><circle cx="1392" cy="610" r="16" fill="#ffd36b"/>
    ${P('M820 728h560l-70 22H900Z', '#1e1740', 'opacity=".5"')}`, ''],
  light: () => ['', `${P('M1090 250 380 130v230Z', '#ffe9a0', 'opacity=".22"')}${P('M1110 250 2400 90v330Z', '#ffe9a0', 'opacity=".22"')}
    ${P('M820 700q40-90 150-84 60-40 170-24 110-6 150 60 70 4 100 60-120 40-300 36t-270-48Z', '#1c2f45')}${P('M900 660q60-40 130-30 70-30 150-10-140 6-280 40Z', '#33506c')}
    ${P('M1048 610 1064 300h72l16 310Z', '#f3efe3')}${P('M1110 300h26l16 310h-34Z', '#c3c6cc')}${P('M1060 380l2-44h76l3 44ZM1053 510l3-60h89l4 60Z', '#c43d34')}
    ${R(1046, 284, 108, 18, '#22354c', 4)}${R(1068, 222, 64, 62, '#ffe48a', 4)}${R(1080, 222, 5, 62, '#22354c')}${R(1115, 222, 5, 62, '#22354c')}${P('M1058 224q42-60 84 0Z', '#c43d34')}<circle cx="1100" cy="190" r="6" fill="#c43d34"/>
    ${R(1088, 556, 30, 54, '#22354c', 14)}
    ${R(1170, 560, 150, 82, '#d9d3c4')}${P('M1156 564l89-60 89 60Z', '#8a3a34')}${win(1192, 584, 36, 32, '#ffd96b', '#5b3a2a')}${win(1262, 584, 36, 32, '#ffd96b', '#5b3a2a')}`],
};

export const waterOf = (id) => PAL[id].water[1];

export function scene(id) {
  const c = PAL[id], [boat, land] = BUILD[id]();
  const stars = id === 'light' ? Array.from({ length: 46 }, (_, i) => `<circle cx="${(i * 397) % 1600}" cy="${(i * 139) % 420}" r="${1 + (i % 3) * 0.8}" fill="#fff" opacity="${0.4 + (i % 4) * 0.15}"/>`).join('') : '';
  const sun = { bait: [1290, 250, 60], boat: [820, 300, 74], steamer: [830, 520, 96], light: [1330, 190, 44] }[id];
  const svg = (cls, inner) => `<svg class="sc ${cls}" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${inner}</svg>`;
  return svg('sc-back', `<defs><linearGradient id="sky-${id}" x2="0" y2="1"><stop stop-color="${c.sky[0]}"/><stop offset="1" stop-color="${c.sky[1]}"/></linearGradient><linearGradient id="wat-${id}" x2="0" y2="1"><stop stop-color="${c.water[0]}"/><stop offset="1" stop-color="${c.water[1]}"/></linearGradient></defs>
      ${R(-200, -600, 2700, 1200, `url(#sky-${id})`)}${stars}<circle cx="${sun[0]}" cy="${sun[1]}" r="${sun[2]}" fill="${c.sun}"/>
      ${trees(560, c.far, 13, 190)}${trees(596, c.near, 57, 110)}${R(-200, 590, 2700, 500, `url(#wat-${id})`)}${streaks(c.glint, 36, 17).replace(/<rect/g, '<rect opacity=".5"')}${land}`)
    + svg('sc-boat', boat) + svg('sc-front', reeds(c.reed, c.head));
}
