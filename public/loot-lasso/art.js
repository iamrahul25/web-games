/* Loot Lasso art: every item and character is hand-built SVG (viewBox 0 0 100 100 unless noted),
   rasterised once per size by the game. Items fill a circle of radius ~44 around (50,50). */
(function () {
  const OL = '#2b1608';
  let uid = 0;
  const id = (p) => p + (++uid);
  const lg = (gid, stops, x1 = 0, y1 = 0, x2 = 1, y2 = 1) => `<linearGradient id="${gid}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
  const rg = (gid, stops, cx = 0.35, cy = 0.3, r = 0.75) => `<radialGradient id="${gid}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
  const P = (pts) => pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  const sparkle = (x, y, s, o = 0.95) => `<path d="M${x} ${y - s}Q${x + s * 0.18} ${y - s * 0.18} ${x + s} ${y}Q${x + s * 0.18} ${y + s * 0.18} ${x} ${y + s}Q${x - s * 0.18} ${y + s * 0.18} ${x - s} ${y}Q${x - s * 0.18} ${y - s * 0.18} ${x} ${y - s}Z" fill="#fff" opacity="${o}"/>`;
  const wrap = (body, vb = '0 0 100 100') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${body}</svg>`;

  /** A faceted gem from an outer outline and an inner table with the same number of points. */
  function facetGem(outer, inner, c) {
    const g1 = id('g'), g2 = id('t');
    const cx = 50, cy = 50;
    let facets = '';
    const n = outer.length;
    for (let i = 0; i < n; i++) {
      const a = outer[i], b = outer[(i + 1) % n], d = inner[(i + 1) % n], e = inner[i];
      // facet normal from centre: light comes from the top-left
      const mx = (a[0] + b[0]) / 2 - cx, my = (a[1] + b[1]) / 2 - cy, ml = Math.hypot(mx, my) || 1;
      const lit = (-mx / ml) * 0.6 + (-my / ml) * 0.8;
      const fill = lit > 0 ? `fill="#fff" fill-opacity="${(0.08 + lit * 0.32).toFixed(2)}"` : `fill="${c.deep}" fill-opacity="${(0.1 - lit * 0.35).toFixed(2)}"`;
      facets += `<polygon points="${P([a, b, d, e])}" ${fill}/>`;
    }
    let lines = '';
    for (let i = 0; i < n; i++) lines += `<path d="M${outer[i][0]} ${outer[i][1]}L${inner[i][0]} ${inner[i][1]}"/>`;
    return `<defs>${lg(g1, [[0, c.light], [0.5, c.mid], [1, c.dark]], 0.1, 0, 0.9, 1)}${rg(g2, [[0, '#fff', 0.95], [0.45, c.light], [1, c.mid]], 0.35, 0.3, 0.9)}</defs>
      <polygon points="${P(outer)}" fill="url(#${g1})"/>
      ${facets}
      <polygon points="${P(inner)}" fill="url(#${g2})"/>
      <g stroke="${c.line}" stroke-width="1.6" stroke-opacity=".55" fill="none" stroke-linejoin="round">${lines}<polygon points="${P(inner)}"/></g>
      <polygon points="${P(outer)}" fill="none" stroke="${OL}" stroke-width="4.2" stroke-linejoin="round"/>
      <path d="M${inner[0][0] - 2} ${inner[0][1] + 6}L${(inner[0][0] + inner[n - 1][0]) / 2} ${(inner[0][1] + inner[n - 1][1]) / 2 + 2}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".85"/>
      ${sparkle(outer[1][0] - 8, outer[1][1] + 10, 7)}`;
  }
  const scalePts = (pts, k, ox = 50, oy = 50, dy = 0) => pts.map(([x, y]) => [ox + (x - ox) * k, oy + (y - oy) * k + dy]);
  const ring = (n, r, rot = 0, cx = 50, cy = 50) => Array.from({ length: n }, (_, i) => { const a = rot + (i / n) * Math.PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });

  const ITEMS = {
    blue() {
      const o = [[50, 5], [89, 27], [89, 73], [50, 95], [11, 73], [11, 27]];
      return facetGem(o, scalePts(o, 0.5, 50, 50, -3), { light: '#a8e8ff', mid: '#2f9cf0', dark: '#1050b8', deep: '#0a2d78', line: '#e6f8ff' });
    },
    green() {
      const o = ring(8, 46, Math.PI / 8);
      return facetGem(o, ring(8, 25, Math.PI / 8, 50, 47), { light: '#b8ff9c', mid: '#34c74a', dark: '#0d7a2c', deep: '#064a19', line: '#eaffdf' });
    },
    red() {
      const o = [[24, 7], [76, 7], [93, 24], [93, 76], [76, 93], [24, 93], [7, 76], [7, 24]];
      const i = [[37, 27], [63, 27], [71, 35], [71, 61], [63, 69], [37, 69], [29, 61], [29, 35]];
      return facetGem(o, i, { light: '#ffb0b0', mid: '#ec3b46', dark: '#a10f22', deep: '#5c0612', line: '#ffe6e6' });
    },
    yellow() {
      const o = ring(12, 45, -Math.PI / 2);
      return facetGem(o, ring(12, 24, -Math.PI / 2, 50, 47), { light: '#fff6b0', mid: '#ffc21a', dark: '#d97f00', deep: '#7a4300', line: '#fffbe0' });
    },
    white() {
      const g = id('w'), h = id('w');
      const crown = [[30, 12], [70, 12], [93, 36], [7, 36]];
      return `<defs>${lg(g, [[0, '#ffffff'], [0.5, '#dff4ff'], [1, '#9fcde8']], 0, 0, 1, 1)}${lg(h, [[0, '#e9f8ff'], [1, '#7fb6d8']], 0, 0, 0, 1)}</defs>
        <polygon points="${P([[30, 12], [70, 12], [93, 36], [50, 93], [7, 36]])}" fill="url(#${g})"/>
        <polygon points="${P([[7, 36], [93, 36], [50, 93]])}" fill="url(#${h})"/>
        <polygon points="${P([[7, 36], [30, 36], [50, 93]])}" fill="#fff" fill-opacity=".55"/>
        <polygon points="${P([[70, 36], [93, 36], [50, 93]])}" fill="#3f7fb0" fill-opacity=".28"/>
        <polygon points="${P([[30, 36], [50, 36], [50, 93]])}" fill="#fff" fill-opacity=".25"/>
        <polygon points="${P([[30, 12], [40, 36], [7, 36]])}" fill="#fff" fill-opacity=".7"/>
        <polygon points="${P([[70, 12], [93, 36], [60, 36]])}" fill="#7fb6d8" fill-opacity=".35"/>
        <polygon points="${P([[30, 12], [70, 12], [60, 36], [40, 36]])}" fill="#fff" fill-opacity=".45"/>
        <g stroke="#8dbedc" stroke-width="1.6" fill="none" stroke-linejoin="round"><path d="M7 36H93M30 12L40 36L50 12M50 12L60 36L70 12M30 36L50 93L50 36M70 36L50 93M40 36L50 93M60 36L50 93"/></g>
        <polygon points="${P([[30, 12], [70, 12], [93, 36], [50, 93], [7, 36]])}" fill="none" stroke="${OL}" stroke-width="4.2" stroke-linejoin="round"/>
        ${sparkle(76, 22, 8)}${sparkle(26, 48, 5, 0.8)}`;
      void crown;
    },
    purple() {
      const g = id('p'), s = id('p');
      const prism = (x, y, w, h, rot, shade) => `<g transform="rotate(${rot} ${x} ${y + h})">
        <polygon points="${P([[x, y], [x + w / 2, y + w * 0.55], [x + w / 2, y + h], [x, y + h + w * 0.25], [x - w / 2, y + h], [x - w / 2, y + w * 0.55]])}" fill="url(#${g})"/>
        <polygon points="${P([[x, y], [x, y + h + w * 0.25], [x - w / 2, y + h], [x - w / 2, y + w * 0.55]])}" fill="#fff" fill-opacity="${shade}"/>
        <polygon points="${P([[x, y], [x + w / 2, y + w * 0.55], [x, y + w * 0.75]])}" fill="#fff" fill-opacity=".35"/>
        <path d="M${x} ${y}V${y + h + w * 0.25}" stroke="#f1d9ff" stroke-width="1.6" opacity=".6"/>
        <polygon points="${P([[x, y], [x + w / 2, y + w * 0.55], [x + w / 2, y + h], [x, y + h + w * 0.25], [x - w / 2, y + h], [x - w / 2, y + w * 0.55]])}" fill="none" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/></g>`;
      return `<defs>${lg(g, [[0, '#f0c6ff'], [0.45, '#a64ee8'], [1, '#5a1a9c']], 0, 0, 1, 1)}${rg(s, [[0, '#6a3a2a'], [1, '#3a1d12']])}</defs>
        <ellipse cx="50" cy="86" rx="34" ry="9" fill="url(#${s})" stroke="${OL}" stroke-width="3.5"/>
        ${prism(27, 34, 22, 40, -24, 0.18)}${prism(73, 36, 22, 38, 22, 0.18)}${prism(50, 6, 30, 66, 0, 0.22)}
        ${sparkle(58, 24, 7)}`;
    },
    gold() {
      const g = id('o');
      const d = 'M20 40C16 26 30 14 44 18C52 8 70 10 76 22C90 24 96 42 88 54C94 68 82 84 66 82C58 92 38 92 30 82C14 82 6 66 14 56C8 50 12 42 20 40Z';
      return `<defs>${rg(g, [[0, '#fff3b0'], [0.35, '#ffd23a'], [0.75, '#e09a12'], [1, '#a5620a']], 0.38, 0.32, 0.8)}</defs>
        <path d="${d}" fill="url(#${g})" stroke="${OL}" stroke-width="4.2" stroke-linejoin="round"/>
        <g fill="#b8740c" opacity=".55"><ellipse cx="62" cy="62" rx="6" ry="4"/><ellipse cx="34" cy="66" rx="4" ry="3"/><ellipse cx="72" cy="40" rx="3.5" ry="2.5"/><ellipse cx="48" cy="76" rx="3" ry="2"/></g>
        <path d="M28 40C30 30 38 26 46 28" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".85"/>
        <path d="M60 24C66 24 70 28 71 32" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none" opacity=".7"/>
        ${sparkle(70, 30, 7)}`;
    },
    coin() {
      const g = id('c'), r = id('c');
      return `<defs>${lg(g, [[0, '#fff1a6'], [0.5, '#ffc928'], [1, '#d48a08']], 0, 0, 1, 1)}${lg(r, [[0, '#ffe066'], [1, '#b8700a']], 0, 0, 0, 1)}</defs>
        <circle cx="50" cy="54" r="42" fill="#9c5a06" stroke="${OL}" stroke-width="4"/>
        <circle cx="50" cy="48" r="42" fill="url(#${g})" stroke="${OL}" stroke-width="4.2"/>
        <circle cx="50" cy="48" r="31" fill="none" stroke="url(#${r})" stroke-width="5"/>
        <circle cx="50" cy="48" r="31" fill="none" stroke="#a8670a" stroke-width="1.6" opacity=".6"/>
        <path d="M50 28L55.5 41.5L70 42.5L59 52L62.5 66L50 58.5L37.5 66L41 52L30 42.5L44.5 41.5Z" fill="#e5a00e" stroke="#a8670a" stroke-width="2" stroke-linejoin="round"/>
        <path d="M50 30L54 41L50 56Z" fill="#fff3b8" opacity=".7"/>
        <path d="M20 36A32 32 0 0 1 40 14" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/>
        ${sparkle(74, 24, 7)}`;
    },
    rock() {
      const g = id('r');
      return `<defs>${rg(g, [[0, '#eef1f5'], [0.45, '#b6bcc6'], [1, '#6a717c']], 0.36, 0.3, 0.85)}</defs>
        <path d="M14 58C8 40 20 20 40 16C56 10 78 16 88 34C96 50 90 72 74 82C58 92 30 90 18 76C14 70 14 64 14 58Z" fill="url(#${g})" stroke="${OL}" stroke-width="4.2" stroke-linejoin="round"/>
        <path d="M22 70C34 80 60 84 80 70" stroke="#5a606a" stroke-width="3" fill="none" opacity=".35" stroke-linecap="round"/>
        <path d="M56 40L62 52L56 60M62 52L72 54" stroke="#5a606a" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>
        <path d="M28 34C34 26 44 22 52 23" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".75"/>
        <g fill="#7a818c" opacity=".5"><circle cx="34" cy="60" r="3"/><circle cx="74" cy="38" r="2"/><circle cx="44" cy="74" r="2"/></g>`;
    },
    boot() {
      const g = id('b');
      return `<defs>${lg(g, [[0, '#b77a46'], [1, '#6e4020']], 0, 0, 0.6, 1)}</defs>
        <g transform="rotate(-12 50 50)">
        <path d="M30 10H60V54C72 56 88 60 92 72V80H14V64C22 58 28 52 30 46Z" fill="url(#${g})" stroke="${OL}" stroke-width="4.2" stroke-linejoin="round"/>
        <rect x="10" y="78" width="86" height="11" rx="4" fill="#3d2414" stroke="${OL}" stroke-width="4"/>
        <path d="M26 10H64" stroke="${OL}" stroke-width="4.2" stroke-linecap="round"/>
        <path d="M32 14V40" stroke="#e8c08a" stroke-width="3" opacity=".6" stroke-linecap="round"/>
        <g stroke="#f4e2c2" stroke-width="3" stroke-linecap="round"><path d="M44 22L56 28M44 30L56 36M44 38L56 44"/></g>
        <path d="M60 60C66 62 70 64 72 70" stroke="#4a2a14" stroke-width="3" fill="none" opacity=".6"/>
        <rect x="68" y="64" width="12" height="9" rx="2" fill="#8a5a2e" stroke="#4a2a14" stroke-width="2" transform="rotate(10 74 68)"/>
        <circle cx="86" cy="76" r="3" fill="#2b1608"/></g>`;
    },
    bone() {
      return `<g transform="rotate(-35 50 50)">
        <path d="M24 40C14 30 26 18 34 28C38 20 52 22 46 36H54C48 22 62 20 66 28C74 18 86 30 76 40C86 50 74 62 66 52C62 60 48 58 54 44H46C52 58 38 60 34 52C26 62 14 50 24 40Z" transform="translate(0 10)" fill="#f6efdc" stroke="${OL}" stroke-width="4.2" stroke-linejoin="round"/>
        <path d="M30 42C34 40 40 40 44 44" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".9" fill="none"/>
        <path d="M58 56C62 58 68 58 72 54" stroke="#c9b48a" stroke-width="3" stroke-linecap="round" fill="none"/></g>`;
    },
    can() {
      const g = id('n');
      return `<defs>${lg(g, [[0, '#8a96a3'], [0.3, '#e6ebf0'], [0.55, '#a9b3bd'], [1, '#5c6672']], 0, 0, 1, 0)}</defs>
        <g transform="rotate(18 50 50)">
        <path d="M26 20V80A24 8 0 0 0 74 80V20Z" fill="url(#${g})" stroke="${OL}" stroke-width="4.2" stroke-linejoin="round"/>
        <path d="M26 36H74V64H26Z" fill="#d6453c"/><path d="M26 36H74V42H26Z" fill="#f5c044"/>
        <path d="M38 50L46 46L54 54L62 48" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>
        <path d="M26 20V80A24 8 0 0 0 74 80V20" fill="none" stroke="${OL}" stroke-width="4.2"/>
        <ellipse cx="50" cy="20" rx="24" ry="8" fill="#c8d0d8" stroke="${OL}" stroke-width="4"/>
        <ellipse cx="50" cy="20" rx="16" ry="4.5" fill="#8a96a3"/>
        <path d="M64 62L70 58L72 66" stroke="#4a525c" stroke-width="2.5" fill="none" opacity=".7"/>
        <path d="M32 26V74" stroke="#fff" stroke-width="3" opacity=".55" stroke-linecap="round"/></g>`;
    },
    bomb() {
      const g = id('k');
      return `<defs>${rg(g, [[0, '#7c8494'], [0.35, '#3a3f4a'], [1, '#121419']], 0.35, 0.32, 0.8)}</defs>
        <path d="M66 18C72 8 82 6 88 10" stroke="#c49a5a" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M66 18C72 8 82 6 88 10" stroke="${OL}" stroke-width="1.5" fill="none" stroke-dasharray="3 3"/>
        <circle cx="46" cy="56" r="36" fill="url(#${g})" stroke="${OL}" stroke-width="4.2"/>
        <rect x="54" y="14" width="18" height="16" rx="3" transform="rotate(40 63 22)" fill="#8a919e" stroke="${OL}" stroke-width="4"/>
        <path d="M24 46C26 36 34 28 44 26" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".55"/>
        <circle cx="28" cy="58" r="3" fill="#fff" opacity=".35"/>
        <g fill="#ff5a3c" stroke="${OL}" stroke-width="2"><path d="M34 64L40 58L46 64L52 58L58 64" fill="none" stroke="#ff5a3c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    },
  };

  /** Pip the bunny. mood: 'worried' | 'happy' */
  function bunny(mood) {
    const b = id('u'), e = id('u');
    const eyes = mood === 'happy'
      ? `<path d="M34 50Q40 43 46 50M54 50Q60 43 66 50" stroke="${OL}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`
      : `<ellipse cx="40" cy="50" rx="6" ry="7.5" fill="${OL}"/><ellipse cx="60" cy="50" rx="6" ry="7.5" fill="${OL}"/><circle cx="42" cy="47" r="2.4" fill="#fff"/><circle cx="62" cy="47" r="2.4" fill="#fff"/><circle cx="38.5" cy="53" r="1.2" fill="#fff"/><circle cx="58.5" cy="53" r="1.2" fill="#fff"/>
         <path d="M32 39L44 42M68 39L56 42" stroke="${OL}" stroke-width="2.6" stroke-linecap="round"/>`;
    const mouth = mood === 'happy'
      ? `<path d="M43 61Q50 71 57 61Z" fill="#c2304a" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/><path d="M46 65Q50 68 54 65" fill="#ff8aa0"/>`
      : `<ellipse cx="50" cy="64" rx="3" ry="3.6" fill="#7a2030" stroke="${OL}" stroke-width="2"/>`;
    const tear = mood === 'happy' ? '' : `<path d="M31 56C29 60 29 63 31.5 63.5C34 63.5 34 60 31 56Z" fill="#7fd3ff" stroke="#3a8fd0" stroke-width="1"/>`;
    return `<defs>${rg(b, [[0, '#ffffff'], [0.6, '#f6eef0'], [1, '#d9c8cc']], 0.4, 0.3, 0.8)}${rg(e, [[0, '#ffc8d6'], [1, '#ff8fb0']])}</defs>
      <g transform="rotate(-12 38 26)"><ellipse cx="38" cy="18" rx="8.5" ry="21" fill="url(#${b})" stroke="${OL}" stroke-width="3.6"/><ellipse cx="38" cy="20" rx="4" ry="14" fill="url(#${e})"/></g>
      <g transform="rotate(${mood === 'happy' ? 14 : 34} 62 28)"><ellipse cx="62" cy="18" rx="8.5" ry="21" fill="url(#${b})" stroke="${OL}" stroke-width="3.6"/><ellipse cx="62" cy="20" rx="4" ry="14" fill="url(#${e})"/></g>
      <ellipse cx="50" cy="80" rx="30" ry="18" fill="url(#${b})" stroke="${OL}" stroke-width="3.6"/>
      <ellipse cx="34" cy="92" rx="10" ry="6" fill="#fff" stroke="${OL}" stroke-width="3.2"/><ellipse cx="66" cy="92" rx="10" ry="6" fill="#fff" stroke="${OL}" stroke-width="3.2"/>
      <circle cx="50" cy="54" r="25" fill="url(#${b})" stroke="${OL}" stroke-width="3.6"/>
      <ellipse cx="33" cy="60" rx="5" ry="3" fill="#ff9ab4" opacity=".7"/><ellipse cx="67" cy="60" rx="5" ry="3" fill="#ff9ab4" opacity=".7"/>
      ${eyes}
      <path d="M47 57.5Q50 55 53 57.5Q50 61 47 57.5Z" fill="#ff6f93" stroke="${OL}" stroke-width="1.6"/>
      ${mouth}${tear}
      <ellipse cx="42" cy="82" rx="7" ry="5" fill="#fff" stroke="${OL}" stroke-width="2.6"/><ellipse cx="58" cy="82" rx="7" ry="5" fill="#fff" stroke="${OL}" stroke-width="2.6"/>`;
  }

  /** Rocco the raccoon. viewBox 0 0 120 160, feet at y≈158, rope held at (60,104).
      pose: 'idle' | 'blink' | 'pull' | 'happy' | 'sad' */
  function raccoon(pose) {
    const fur = id('f'), hat = id('h'), tail = id('t');
    const happy = pose === 'happy', sad = pose === 'sad', pull = pose === 'pull';
    const earL = sad ? 'rotate(-28 36 34)' : 'rotate(-8 36 34)';
    const earR = sad ? 'rotate(28 84 34)' : 'rotate(8 84 34)';
    let eyes;
    if (pose === 'blink') eyes = `<path d="M40 57Q47 61 54 57M66 57Q73 61 80 57" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
    else if (pull) eyes = `<path d="M40 52L52 57L40 62M80 52L68 57L80 62" stroke="#fff" stroke-width="3.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    else if (happy) eyes = `<path d="M40 60Q47 50 54 60M66 60Q73 50 80 60" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    else eyes = `<circle cx="47" cy="57" r="8.5" fill="#fff"/><circle cx="73" cy="57" r="8.5" fill="#fff"/>
      <circle cx="${sad ? 47 : 48.5}" cy="${sad ? 60 : 57.5}" r="5" fill="#1a1416"/><circle cx="${sad ? 73 : 74.5}" cy="${sad ? 60 : 57.5}" r="5" fill="#1a1416"/>
      <circle cx="${sad ? 48.6 : 50.3}" cy="${sad ? 58 : 55.6}" r="1.9" fill="#fff"/><circle cx="${sad ? 74.6 : 76.3}" cy="${sad ? 58 : 55.6}" r="1.9" fill="#fff"/>
      ${sad ? `<path d="M38 50L54 52M82 50L66 52" stroke="#1a1416" stroke-width="3.5" stroke-linecap="round"/>` : ''}`;
    let mouth;
    if (pull) mouth = `<rect x="51" y="75" width="18" height="8" rx="3" fill="#fff" stroke="${OL}" stroke-width="2.4"/><path d="M57 75V83M63 75V83" stroke="${OL}" stroke-width="1.6"/>`;
    else if (happy) mouth = `<path d="M49 74Q60 90 71 74Z" fill="#8a1c2a" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/><path d="M54 80Q60 86 66 80Q60 78 54 80Z" fill="#ff7a8a"/>`;
    else if (sad) mouth = `<path d="M52 81Q60 74 68 81" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    else mouth = `<path d="M52 75Q56 80 60 75Q64 80 68 75" stroke="${OL}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
    // arms: shoulder points (40,98) and (80,98)
    let arms;
    const arm = (sx, sy, hx, hy) => `<path d="M${sx} ${sy}Q${(sx + hx) / 2 + (sx < 60 ? -6 : 6)} ${(sy + hy) / 2 + 4} ${hx} ${hy}" stroke="${OL}" stroke-width="13" stroke-linecap="round" fill="none"/><path d="M${sx} ${sy}Q${(sx + hx) / 2 + (sx < 60 ? -6 : 6)} ${(sy + hy) / 2 + 4} ${hx} ${hy}" stroke="#8d929e" stroke-width="7.5" stroke-linecap="round" fill="none"/><circle cx="${hx}" cy="${hy}" r="7" fill="#3c3c46" stroke="${OL}" stroke-width="2.6"/>`;
    if (happy) arms = arm(40, 98, 22, 64) + arm(80, 98, 98, 64);
    else if (sad) arms = arm(40, 98, 34, 128) + arm(80, 98, 86, 128);
    else if (pull) arms = arm(40, 98, 55, 116) + arm(80, 98, 65, 110);
    else arms = arm(40, 98, 55, 106) + arm(80, 98, 65, 102);
    const legs = happy
      ? `<path d="M50 132L46 150M70 132L74 150" stroke="${OL}" stroke-width="13" stroke-linecap="round"/><path d="M50 132L46 150M70 132L74 150" stroke="#4a4a55" stroke-width="8" stroke-linecap="round"/><ellipse cx="44" cy="152" rx="10" ry="5" fill="#2f2f38" stroke="${OL}" stroke-width="2.6"/><ellipse cx="76" cy="152" rx="10" ry="5" fill="#2f2f38" stroke="${OL}" stroke-width="2.6"/>`
      : `<path d="M50 132V152M70 132V152" stroke="${OL}" stroke-width="13" stroke-linecap="round"/><path d="M50 132V152M70 132V152" stroke="#4a4a55" stroke-width="8" stroke-linecap="round"/><ellipse cx="47" cy="155" rx="10" ry="5" fill="#2f2f38" stroke="${OL}" stroke-width="2.6"/><ellipse cx="73" cy="155" rx="10" ry="5" fill="#2f2f38" stroke="${OL}" stroke-width="2.6"/>`;
    return `<defs>${rg(fur, [[0, '#d2d6de'], [0.55, '#9da2ae'], [1, '#6c7180']], 0.38, 0.28, 0.85)}${lg(hat, [[0, '#f6dc94'], [1, '#c99a45']], 0, 0, 0, 1)}${lg(tail, [[0, '#a7acb8'], [1, '#6c7180']])}</defs>
      <g transform="rotate(${happy ? 30 : 22} 82 120)">
        <ellipse cx="96" cy="104" rx="13" ry="30" fill="url(#${tail})" stroke="${OL}" stroke-width="3.6"/>
        <g fill="#2b2b33"><path d="M84 92Q96 98 108 92L108 100Q96 106 84 100Z"/><path d="M84 112Q96 118 108 112L107 119Q96 125 85 119Z"/><path d="M89 76Q96 80 103 76L106 84Q96 89 86 84Z"/></g>
        <ellipse cx="96" cy="104" rx="13" ry="30" fill="none" stroke="${OL}" stroke-width="3.6"/>
      </g>
      ${legs}
      <ellipse cx="60" cy="112" rx="27" ry="28" fill="url(#${fur})" stroke="${OL}" stroke-width="3.6"/>
      <ellipse cx="60" cy="118" rx="16" ry="19" fill="#efe9df"/>
      <path d="M36 98C40 116 42 128 48 136L40 134C34 124 32 110 36 98Z" fill="#c9a35a" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M84 98C80 116 78 128 72 136L80 134C86 124 88 110 84 98Z" fill="#c9a35a" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M40 92Q60 104 80 92L78 100Q60 110 42 100Z" fill="#e04a3a" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/>
      <g transform="${earL}"><path d="M24 40L30 14L48 30Z" fill="url(#${fur})" stroke="${OL}" stroke-width="3.6" stroke-linejoin="round"/><path d="M29 34L32 21L41 30Z" fill="#3a3038"/></g>
      <g transform="${earR}"><path d="M96 40L90 14L72 30Z" fill="url(#${fur})" stroke="${OL}" stroke-width="3.6" stroke-linejoin="round"/><path d="M91 34L88 21L79 30Z" fill="#3a3038"/></g>
      <ellipse cx="60" cy="60" rx="34" ry="30" fill="url(#${fur})" stroke="${OL}" stroke-width="3.6"/>
      <path d="M44 44Q60 38 76 44Q68 48 60 48Q52 48 44 44Z" fill="#eef0f4"/>
      <path d="M28 58C30 46 42 46 50 50Q60 54 70 50C78 46 90 46 92 58C90 66 80 68 72 64Q60 60 48 64C40 68 30 66 28 58Z" fill="#26222a"/>
      <ellipse cx="60" cy="74" rx="17" ry="12" fill="#f4f0ea"/>
      ${eyes}
      <ellipse cx="60" cy="69" rx="5.5" ry="4" fill="#1d1a20"/><ellipse cx="58.5" cy="67.6" rx="1.8" ry="1.1" fill="#fff" opacity=".8"/>
      ${mouth}
      ${sad ? `<path d="M38 66C36 71 36 74 38.5 74.5C41 74.5 41 71 38 66Z" fill="#7fd3ff" stroke="#3a8fd0" stroke-width="1"/>` : ''}
      ${happy ? `<ellipse cx="36" cy="72" rx="5" ry="3" fill="#ff8a9a" opacity=".6"/><ellipse cx="84" cy="72" rx="5" ry="3" fill="#ff8a9a" opacity=".6"/>` : ''}
      <ellipse cx="60" cy="33" rx="40" ry="8" fill="#c99a45" stroke="${OL}" stroke-width="3.4"/>
      <path d="M30 33C30 14 44 6 60 6C76 6 90 14 90 33Z" fill="url(#${hat})" stroke="${OL}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M31 27Q60 33 89 27L90 33Q60 38 30 33Z" fill="#7a4a22"/>
      <path d="M42 16Q48 11 56 10" stroke="#fff6d6" stroke-width="3.5" stroke-linecap="round" fill="none"/>
      ${arms}`;
  }

  function thorn() {
    const g = id('t');
    let spikes = '';
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + 0.1, a1 = a - 0.16, a2 = a + 0.16;
      spikes += `<path d="M${50 + Math.cos(a1) * 30} ${50 + Math.sin(a1) * 30}L${50 + Math.cos(a) * 48} ${50 + Math.sin(a) * 48}L${50 + Math.cos(a2) * 30} ${50 + Math.sin(a2) * 30}Z"/>`;
    }
    let leaves = '';
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.5, x = 50 + Math.cos(a) * 18, y = 50 + Math.sin(a) * 18;
      leaves += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="11" ry="6" transform="rotate(${(a * 57.3 + 90).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#6cc04a" stroke="#1f4a14" stroke-width="2"/>`;
    }
    return `<defs>${rg(g, [[0, '#5fae3e'], [1, '#22561a']], 0.4, 0.35, 0.8)}</defs>
      <g fill="#c8a070" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round">${spikes}</g>
      <circle cx="50" cy="50" r="32" fill="url(#${g})" stroke="${OL}" stroke-width="3.6"/>
      ${leaves}
      <circle cx="40" cy="42" r="4" fill="#e0405a" stroke="${OL}" stroke-width="1.6"/><circle cx="60" cy="58" r="4" fill="#e0405a" stroke="${OL}" stroke-width="1.6"/><circle cx="56" cy="36" r="3" fill="#e0405a" stroke="${OL}" stroke-width="1.4"/>`;
  }

  function saw() {
    const g = id('s');
    let teeth = 'M';
    const n = 16;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, b = ((i + 0.55) / n) * Math.PI * 2;
      teeth += `${(50 + Math.cos(a) * 36).toFixed(1)} ${(50 + Math.sin(a) * 36).toFixed(1)}L${(50 + Math.cos(b) * 48).toFixed(1)} ${(50 + Math.sin(b) * 48).toFixed(1)}L`;
    }
    teeth = teeth.slice(0, -1) + 'Z';
    return `<defs>${rg(g, [[0, '#ffffff'], [0.5, '#c9d2dc'], [1, '#6a7684']], 0.35, 0.3, 0.85)}</defs>
      <path d="${teeth}" fill="url(#${g})" stroke="${OL}" stroke-width="3.2" stroke-linejoin="round"/>
      <circle cx="50" cy="50" r="30" fill="none" stroke="#8592a0" stroke-width="2"/>
      <path d="M30 40A22 22 0 0 1 46 28" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/>
      <circle cx="50" cy="50" r="11" fill="#e2453a" stroke="${OL}" stroke-width="3.2"/>
      <circle cx="50" cy="50" r="3.5" fill="#fff" opacity=".85"/>
      <g fill="#3a4450"><circle cx="50" cy="30" r="2.4"/><circle cx="67" cy="60" r="2.4"/><circle cx="33" cy="60" r="2.4"/></g>`;
  }

  const SVGS = {};
  for (const k of Object.keys(ITEMS)) SVGS[k] = wrap(ITEMS[k]());
  SVGS.bunny = wrap(bunny('worried'));
  SVGS.bunnyHappy = wrap(bunny('happy'));
  SVGS.thorn = wrap(thorn());
  SVGS.saw = wrap(saw());
  for (const p of ['idle', 'blink', 'pull', 'happy', 'sad']) SVGS['rac_' + p] = wrap(raccoon(p), '0 0 120 160');

  const url = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  const IMG = {};
  let pending = 0;
  const waiters = [];
  for (const [k, s] of Object.entries(SVGS)) {
    const im = new Image();
    pending++;
    im.onload = im.onerror = () => { if (--pending === 0) waiters.splice(0).forEach((f) => f()); };
    im.src = url(s);
    IMG[k] = im;
  }

  window.LassoArt = {
    IMG,
    url: (k) => url(SVGS[k]),
    ready: (fn) => (pending === 0 ? fn() : waiters.push(fn)),
    /** Aspect of a sprite: raccoon art is 120x160, everything else is square. */
    aspect: (k) => (k.startsWith('rac_') ? 160 / 120 : 1),
  };
})();
