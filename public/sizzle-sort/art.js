/* Sizzle Sort art: every food is a hand-built SVG (viewBox 0 0 50 100), rasterised once per size. */
(function () {
  const OL = '#3a1a0c';
  const sw = 'stroke="' + OL + '" stroke-width="2.2" stroke-linejoin="round"';
  const stick = (y0 = 4, y1 = 97) =>
    `<path d="M23.4 ${y0} h3.2 V${y1 - 2} a1.6 1.6 0 0 1 -3.2 0z" fill="#e8b67c" stroke="${OL}" stroke-width="1.5"/><path d="M24.4 ${y0 + 2} V${y1 - 3}" stroke="#fff2d6" stroke-width=".9" opacity=".8"/>`;
  const shine = (x, y, w, h, o = 0.5) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#fff" opacity="${o}"/>`;
  const lg = (id, stops, x2 = 1, y2 = 0) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const rg = (id, stops, cx = 0.35, cy = 0.3) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r=".75">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`;
  const mark = (x1, y1, x2, y2, c = '#5a250c') => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>`;

  const FOODS = [
    { name: 'Corn', color: '#f7c21b', svg() {
      let k = '';
      for (let y = 15; y < 78; y += 6.6) for (const x of [15.5, 21.5, 27.5, 33.5]) {
        const dark = ((x * 7 + y * 3) | 0) % 9 === 0;
        k += `<rect x="${x - 2.6}" y="${y - 2.8}" width="5.2" height="5.6" rx="2.2" fill="${dark ? '#d18a12' : '#ffe766'}" stroke="#c98a10" stroke-width=".6"/>`;
      }
      return `<defs>${lg('c', [[0, '#ffd23a'], [0.55, '#f8b800'], [1, '#d98b00']])}</defs>${stick(70, 97)}
      <rect x="11.5" y="8" width="27" height="76" rx="13.5" fill="url(#c)" ${sw}/>
      <clipPath id="cc"><rect x="11.5" y="8" width="27" height="76" rx="13.5"/></clipPath><g clip-path="url(#cc)">${k}
      ${mark(12, 30, 38, 22, '#7a3e06')}${mark(12, 50, 38, 42, '#7a3e06')}${mark(12, 70, 38, 62, '#7a3e06')}</g>
      <path d="M13 68 C6 76 10 88 20 92 C17 84 18 76 22 70Z" fill="#7cc443" ${sw}/><path d="M37 68 C44 76 40 88 30 92 C33 84 32 76 28 70Z" fill="#5aa532" ${sw}/>
      ${shine(17, 22, 2.2, 8, 0.55)}`;
    } },
    { name: 'Sausage', color: '#c2412a', svg() {
      return `<defs>${lg('s', [[0, '#f07a57'], [0.45, '#c8452c'], [1, '#7c1f10']])}</defs>${stick(72, 97)}
      <rect x="13" y="6" width="24" height="76" rx="12" fill="url(#s)" ${sw}/>
      ${[18, 33, 48, 63].map((y) => `<path d="M16.5 ${y + 5} L33.5 ${y - 3}" stroke="#6a1608" stroke-width="2.8" stroke-linecap="round"/><path d="M17.5 ${y + 8} L33.5 ${y + 0.5}" stroke="#ffa98a" stroke-width="1.1" stroke-linecap="round" opacity=".8"/>`).join('')}
      <rect x="16.5" y="11" width="4" height="60" rx="2" fill="#fff" opacity=".35"/>`;
    } },
    { name: 'Shrimp', color: '#ff8a4c', svg() {
      const one = (y) => `<path d="M33 ${y - 10} A11 10.5 0 1 0 31 ${y + 9}" fill="none" stroke="${OL}" stroke-width="13.5" stroke-linecap="round"/>
        <path d="M33 ${y - 10} A11 10.5 0 1 0 31 ${y + 9}" fill="none" stroke="#ff8a4c" stroke-width="10" stroke-linecap="round"/>
        <path d="M33 ${y - 10} A11 10.5 0 1 0 31 ${y + 9}" fill="none" stroke="#ffd7b8" stroke-width="10" stroke-dasharray="1.6 5"/>
        <path d="M33 ${y - 10} A11 10.5 0 1 0 31 ${y + 9}" fill="none" stroke="#fff" stroke-width="2" opacity=".45" transform="translate(-2 -1.5) scale(1)"/>
        <path d="M31 ${y + 9} l9 -3 l-2 6 l4 4 l-9 0z" fill="#ff6a2e" ${sw}/><circle cx="34" cy="${y - 10.5}" r="1.6" fill="${OL}"/>`;
      return `${stick(4, 97)}${one(18)}${one(46)}${one(74)}`;
    } },
    { name: 'Mushroom', color: '#9b5e3c', svg() {
      const one = (y) => `<rect x="19" y="${y}" width="12" height="11" rx="3" fill="#fbecd2" ${sw}/>
        <path d="M8 ${y + 1} A17 14 0 0 1 42 ${y + 1} Q42 ${y + 4} 38 ${y + 4} H12 Q8 ${y + 4} 8 ${y + 1}Z" fill="url(#m)" ${sw}/>
        <circle cx="18" cy="${y - 5}" r="2.2" fill="#e8c39a" opacity=".8"/><circle cx="30" cy="${y - 8}" r="1.6" fill="#e8c39a" opacity=".8"/>
        ${shine(17, y - 7, 4, 1.8, 0.45)}`;
      return `<defs>${lg('m', [[0, '#c27a4a'], [1, '#6d3a1d']], 0, 1)}</defs>${stick(4, 97)}${one(16)}${one(44)}${one(72)}`;
    } },
    { name: 'Takoyaki', color: '#a65a24', svg() {
      const one = (y) => `<circle cx="25" cy="${y}" r="12.5" fill="url(#t)" ${sw}/>
        <path d="M13 ${y - 2} C15 ${y - 13} 35 ${y - 13} 37 ${y - 2} C33 ${y + 1} 30 ${y - 2} 27 ${y + 1} C23 ${y - 2} 19 ${y + 2} 13 ${y - 2}Z" fill="#4a1e0a"/>
        <path d="M15 ${y - 6} l4 3 l4 -4 l4 4 l4 -4 l4 3" fill="none" stroke="#fffbe8" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="20" cy="${y - 9}" r="1.1" fill="#4caf50"/><circle cx="29" cy="${y - 10}" r="1" fill="#4caf50"/><circle cx="25" cy="${y - 4}" r="1" fill="#6cc04a"/>
        <path d="M27 ${y - 11} l3 -2" stroke="#f4a3a0" stroke-width="1.4" stroke-linecap="round"/>`;
      return `<defs>${rg('t', [[0, '#e9a35a'], [0.7, '#b0601f'], [1, '#7d3d12']])}</defs>${stick(4, 97)}${one(18)}${one(45)}${one(72)}`;
    } },
    { name: 'Veggie kebab', color: '#e8382c', svg() {
      const red = (y) => `<rect x="12" y="${y - 7}" width="26" height="14" rx="4" fill="#e8382c" ${sw}/>${shine(18, y - 3, 4, 1.6, 0.5)}`;
      const grn = (y) => `<rect x="13" y="${y - 7}" width="24" height="14" rx="4" fill="#47a83a" ${sw}/>${shine(19, y - 3, 4, 1.6, 0.45)}`;
      const oni = (y) => `<rect x="11" y="${y - 6}" width="28" height="12" rx="6" fill="#f6e9f2" ${sw}/><path d="M15 ${y} H35 M17 ${y - 3} H33" stroke="#c48ab5" stroke-width="1.2"/>`;
      const yel = (y) => `<rect x="12" y="${y - 6.5}" width="26" height="13" rx="6.5" fill="#ffd84a" ${sw}/><circle cx="20" cy="${y}" r="1" fill="#c69a12"/><circle cx="25" cy="${y + 1}" r="1" fill="#c69a12"/><circle cx="30" cy="${y}" r="1" fill="#c69a12"/>`;
      return `${stick(4, 97)}${red(12)}${oni(27)}${grn(41)}${yel(56)}${red(71)}${mark(14, 16, 22, 9)}${mark(28, 75, 36, 68)}`;
    } },
    { name: 'Drumstick', color: '#d9772e', svg() {
      return `<defs>${lg('d', [[0, '#f5a04a'], [0.5, '#d06a22'], [1, '#8a3a10']])}</defs>
      <rect x="21" y="58" width="8" height="28" rx="3" fill="#fbf3e1" ${sw}/><circle cx="20" cy="88" r="5" fill="#fbf3e1" ${sw}/><circle cx="30" cy="88" r="5" fill="#fbf3e1" ${sw}/><rect x="21" y="80" width="8" height="8" fill="#fbf3e1"/>
      <path d="M25 5 C40 5 43 26 40 42 C38 54 32 64 25 66 C18 64 12 54 10 42 C7 26 10 5 25 5Z" fill="url(#d)" ${sw}/>
      ${mark(13, 28, 35, 18)}${mark(12, 42, 38, 31)}${mark(16, 54, 36, 45)}
      <path d="M16 12 C18 9 22 8 24 9" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".55" fill="none"/>
      <circle cx="30" cy="25" r="1.2" fill="#3f8f2d"/><circle cx="21" cy="38" r="1.2" fill="#3f8f2d"/><circle cx="29" cy="49" r="1.1" fill="#3f8f2d"/>`;
    } },
    { name: 'Fish', color: '#4f8fd0', svg() {
      return `<defs>${lg('f', [[0, '#a6d4ff'], [0.5, '#5b97d6'], [1, '#2c5d99']])}</defs>${stick(2, 98)}
      <path d="M25 4 C41 16 42 56 25 76 C8 56 9 16 25 4Z" fill="url(#f)" ${sw}/>
      <path d="M25 72 L13 92 Q25 86 37 92Z" fill="#5b97d6" ${sw}/>
      <path d="M25 10 C33 20 34 50 25 68" stroke="#e9f4ff" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>
      <circle cx="25" cy="17" r="3.6" fill="#fff" ${sw}/><circle cx="25.6" cy="17.4" r="1.6" fill="${OL}"/>
      <path d="M17 26 Q25 31 33 26" stroke="${OL}" stroke-width="1.6" fill="none"/>
      ${mark(14, 40, 36, 34)}${mark(14, 52, 35, 46)}
      <path d="M9.5 42 l-5 4 l5 3z M40.5 42 l5 4 l-5 3z" fill="#3e7bbd" ${sw}/>`;
    } },
    { name: 'Tomatoes', color: '#e5281b', svg() {
      const one = (y) => `<circle cx="25" cy="${y}" r="10.8" fill="url(#to)" ${sw}/>${shine(21, y - 5, 3, 2, 0.75)}`;
      return `<defs>${rg('to', [[0, '#ff8a6a'], [0.6, '#e5281b'], [1, '#a8160c']])}</defs>${stick(4, 97)}${one(16)}${one(37)}${one(58)}${one(79)}
      <path d="M25 7 l3 -4 l1 4 l5 -1 l-3 4 l4 2 l-6 1 l-4 3 l-4 -3 l-6 -1 l4 -2 l-3 -4 l5 1 l1 -4z" fill="#3f9c35" ${sw}/>`;
    } },
    { name: 'Pineapple', color: '#ffd84f', svg() {
      const one = (y) => `<path d="M10 ${y - 8} H40 L35 ${y + 9} H15Z" fill="url(#p)" ${sw} />
        <path d="M11 ${y - 8} H39" stroke="#f08c1c" stroke-width="3"/>${mark(17, y + 5, 21, y - 4, '#9a5a10')}${mark(27, y + 5, 31, y - 4, '#9a5a10')}`;
      return `<defs>${lg('p', [[0, '#fff3a6'], [1, '#ffcf3a']], 0, 1)}</defs>${stick(10, 97)}
      <path d="M25 13 C20 6 16 4 13 3 C18 8 19 11 21 14Z M25 13 C30 6 34 4 37 3 C32 8 31 11 29 14Z M25 14 C24 7 25 3 25 1 C26 4 27 8 25 14Z" fill="#4cae3a" ${sw}/>
      ${one(26)}${one(49)}${one(72)}`;
    } },
    { name: 'Marshmallow', color: '#ffc3d6', svg() {
      const one = (y, toast) => `<rect x="12" y="${y - 9}" width="26" height="19" rx="6" fill="url(#mm${toast})" ${sw}/>
        <ellipse cx="25" cy="${y - 7}" rx="10.5" ry="2.4" fill="#fff" opacity=".75"/>`;
      return `<defs>${lg('mm0', [[0, '#ffe8ef'], [0.5, '#ffd0de'], [1, '#f6a8c0']])}${lg('mm1', [[0, '#f7d9b0'], [0.5, '#ffe9f0'], [1, '#c8783e']])}</defs>${stick(4, 97)}${one(17, 0)}${one(44, 1)}${one(71, 0)}`;
    } },
    { name: 'Tofu', color: '#e2be7a', svg() {
      const one = (y) => `<path d="M13 ${y - 6} L19 ${y - 11} H39 L33 ${y - 6}Z" fill="#fbe6b6" ${sw}/><path d="M33 ${y - 6} L39 ${y - 11} V${y + 6} L33 ${y + 11}Z" fill="#c99a4e" ${sw}/>
        <rect x="11" y="${y - 6}" width="22" height="17" fill="#e8c27c" ${sw}/>${mark(14, y + 6, 22, y - 2, '#8a5520')}${mark(21, y + 8, 30, y - 1, '#8a5520')}
        <ellipse cx="24" cy="${y - 9}" rx="1.1" ry=".6" fill="#fff"/><ellipse cx="30" cy="${y - 8}" rx="1.1" ry=".6" fill="#fff"/>`;
      return `${stick(4, 97)}${one(19)}${one(46)}${one(73)}`;
    } },
    { name: 'Eggplant', color: '#7a3aa0', svg() {
      const one = (y) => `<path d="M10 ${y - 9} H40 A15 11 0 0 1 10 ${y - 9}Z" fill="#6a2c8e" ${sw} transform="translate(0 ${4})"/>
        <path d="M13 ${y - 5} H37 A12 8 0 0 1 13 ${y - 5}Z" fill="#fbf0cf"/>
        <circle cx="20" cy="${y - 2}" r=".9" fill="#b59a5a"/><circle cx="25" cy="${y}" r=".9" fill="#b59a5a"/><circle cx="30" cy="${y - 2}" r=".9" fill="#b59a5a"/>
        ${mark(16, y, 21, y - 5, '#8a6a2a')}${mark(28, y + 1, 33, y - 4, '#8a6a2a')}`;
      return `${stick(4, 97)}${one(18)}${one(45)}${one(72)}<path d="M20 4 h10 l-2 5 h-6z" fill="#3e8a2e" ${sw}/>`;
    } },
    { name: 'Chillies', color: '#3fae3a', svg() {
      const one = (x, flip) => `<path d="M${x} 12 C${x + 7 * flip} 30 ${x + 6 * flip} 62 ${x - 2 * flip} 88 C${x - 7 * flip} 64 ${x - 6 * flip} 32 ${x} 12Z" fill="url(#ch)" ${sw}/>
        <path d="M${x} 13 C${x - 2} 8 ${x + 1} 4 ${x + 3 * flip} 3" stroke="#2d6b1f" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M${x + 1.5 * flip} 22 C${x + 3 * flip} 36 ${x + 3 * flip} 52 ${x + 1 * flip} 66" stroke="#fff" stroke-width="1.6" opacity=".55" fill="none" stroke-linecap="round"/>`;
      return `<defs>${lg('ch', [[0, '#8adc5a'], [0.5, '#3fae3a'], [1, '#22742a']])}</defs>${stick(4, 97)}${one(17, 1)}${one(33, -1)}${mark(12, 44, 22, 38)}${mark(28, 56, 38, 50)}`;
    } },
    { name: 'Squid', color: '#f7cfc6', svg() {
      return `<defs>${lg('q', [[0, '#fff1ec'], [0.6, '#f9d2c8'], [1, '#e79c8e']])}</defs>${stick(2, 98)}
      ${[14, 19, 25, 31, 36].map((x, i) => `<path d="M${x} 58 C${x + (i % 2 ? 4 : -4)} 70 ${x + (i % 2 ? -4 : 4)} 80 ${x} 90" stroke="${OL}" stroke-width="5.2" fill="none" stroke-linecap="round"/><path d="M${x} 58 C${x + (i % 2 ? 4 : -4)} 70 ${x + (i % 2 ? -4 : 4)} 80 ${x} 90" stroke="#f6c2b6" stroke-width="2.8" fill="none" stroke-linecap="round"/>`).join('')}
      <path d="M25 4 C35 12 38 30 37 52 Q37 60 25 62 Q13 60 13 52 C12 30 15 12 25 4Z" fill="url(#q)" ${sw}/>
      <path d="M14 14 L6 24 L14 26Z M36 14 L44 24 L36 26Z" fill="#f9d2c8" ${sw}/>
      <circle cx="19" cy="52" r="3" fill="#fff" ${sw}/><circle cx="31" cy="52" r="3" fill="#fff" ${sw}/><circle cx="19.5" cy="52.5" r="1.2" fill="${OL}"/><circle cx="31.5" cy="52.5" r="1.2" fill="${OL}"/>
      <circle cx="21" cy="24" r="1.8" fill="#e98a8a"/><circle cx="29" cy="33" r="1.5" fill="#e98a8a"/><circle cx="22" cy="40" r="1.3" fill="#e98a8a"/>
      ${mark(16, 30, 34, 22, '#a8583a')}${mark(16, 42, 34, 34, '#a8583a')}`;
    } },
    { name: 'Eggs', color: '#fff6dc', svg() {
      const one = (y) => `<ellipse cx="25" cy="${y}" rx="12" ry="11" fill="url(#e)" ${sw}/><circle cx="25" cy="${y + 0.5}" r="5.6" fill="url(#y)" stroke="#d98a0a" stroke-width="1"/>${shine(20, y - 5, 3, 1.6, 0.9)}<circle cx="31" cy="${y + 5}" r=".7" fill="${OL}"/><circle cx="18" cy="${y + 4}" r=".7" fill="${OL}"/>`;
      return `<defs>${rg('e', [[0, '#ffffff'], [0.8, '#fdf3dc'], [1, '#e6cfa0']])}${rg('y', [[0, '#ffe680'], [1, '#ffab0a']])}</defs>${stick(4, 97)}${one(18)}${one(45)}${one(72)}`;
    } },
  ];

  const COAL = `<defs>${rg('k', [[0, '#5b5b66'], [0.6, '#2a2a31'], [1, '#121217']])}</defs>
    <path d="M8 34 L17 18 L33 16 L43 30 L44 62 L36 82 L16 84 L6 66Z" fill="url(#k)" stroke="#0a0a0d" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M17 18 L22 40 L8 34 M22 40 L43 30 M22 40 L26 62 L44 62 M26 62 L16 84 M26 62 L6 66" stroke="#0a0a0d" stroke-width="1.4" fill="none"/>
    <path d="M22 40 L26 62 L36 70" stroke="#ff7a1a" stroke-width="1.8" fill="none" opacity=".9"/><path d="M14 52 L22 46" stroke="#ff9a2a" stroke-width="1.4" opacity=".8"/>
    <path d="M18 22 L28 20" stroke="#8a8a96" stroke-width="2" stroke-linecap="round"/>`;

  const FOIL = `<defs>${lg('fl', [[0, '#f4f6fa'], [0.35, '#b9c0cc'], [0.6, '#eef1f6'], [1, '#8e97a6']])}</defs>
    <path d="M10 10 L18 6 L26 9 L34 5 L41 11 L39 26 L42 40 L38 56 L41 72 L37 88 L28 93 L20 90 L11 92 L8 76 L11 60 L7 44 L11 28Z" fill="url(#fl)" stroke="#4a5262" stroke-width="2" stroke-linejoin="round"/>
    <path d="M14 18 L22 26 L18 38 L30 44 L22 58 L32 70 L20 80 M34 14 L28 28 M36 50 L28 58" stroke="#7d8696" stroke-width="1.1" fill="none" opacity=".8"/>
    <path d="M15 20 L19 50" stroke="#fff" stroke-width="2.2" opacity=".8" stroke-linecap="round"/>
    <circle cx="25" cy="49" r="10" fill="#5b6475" stroke="#2f3644" stroke-width="1.6"/>
    <text x="25" y="54.5" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="15" text-anchor="middle" fill="#fff">?</text>`;

  const HAND = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 70">
    <path d="M22 6 a5 5 0 0 1 10 0 v22 l3 -1 a5 5 0 0 1 9 1 l3 -1 a5 5 0 0 1 9 3 v14 c0 14 -8 24 -22 24 c-10 0 -16 -5 -21 -13 l-9 -14 a5 5 0 0 1 8 -6 l10 9z" fill="#fff" stroke="#2a2030" stroke-width="3" stroke-linejoin="round"/>
    <path d="M35 28 v8 M44 28 v8" stroke="#2a2030" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M18 62 c6 4 18 4 26 -2" stroke="#d8d2e0" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;

  const wrap = (inner, vb = '0 0 50 100') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${inner}</svg>`;

  // Rasterise to canvases at a given pixel width. Returns a promise of { foods: [], coal, foil }.
  function loadImg(svg) {
    return new Promise((res) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => res(null);
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }
  const imgs = Promise.all([...FOODS.map((f) => loadImg(wrap(f.svg()))), loadImg(wrap(COAL)), loadImg(wrap(FOIL)), loadImg(HAND)]);
  async function sprites(pxW) {
    const all = await imgs;
    const w = Math.max(8, Math.round(pxW)), h = w * 2;
    const raster = (im) => {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      if (im) c.getContext('2d').drawImage(im, 0, 0, w, h);
      return c;
    };
    return { foods: all.slice(0, FOODS.length).map(raster), coal: raster(all[FOODS.length]), foil: raster(all[FOODS.length + 1]), hand: all[FOODS.length + 2], w, h };
  }
  const svgOf = (i) => wrap(FOODS[i].svg());

  window.SizzleArt = { FOODS, sprites, svgOf, HAND };
})();
