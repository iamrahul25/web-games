/* Dockfall: containers, skies, the port and the ships */
const Art = (() => {
  'use strict';
  const COLORS = { I: '#e6dcc4', O: '#ec7430', T: '#1fa79c', S: '#d4487c', Z: '#74ab3c', J: '#f2b62b', L: '#4687dc' };
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const mix = (a, b, k) => { const p = (s) => [1, 3, 5].map((i) => parseInt(s.substr(i, 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };

  // A mark for each piece, so it can be told apart without its colour
  function mark(g, t, x, y, r) {
    g.beginPath();
    if (t === 'O') { g.arc(x, y, r * 0.75, 0, 7); }
    else if (t === 'T') { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.42 : r; g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } g.closePath(); g.fill(); return; }
    else if (t === 'I') { for (const d of [-0.5, 0.5]) { g.moveTo(x + d * r, y + r * 0.8); g.lineTo(x + d * r, y - r * 0.7); g.moveTo(x + (d - 0.35) * r, y - r * 0.2); g.lineTo(x + d * r, y - r * 0.75); g.lineTo(x + (d + 0.35) * r, y - r * 0.2); } }
    else if (t === 'S') { for (const d of [-0.4, 0.4]) { g.moveTo(x - r, y + d * r); g.quadraticCurveTo(x - r * 0.5, y + (d - 0.7) * r, x, y + d * r); g.quadraticCurveTo(x + r * 0.5, y + (d + 0.7) * r, x + r, y + d * r); } }
    else if (t === 'Z') { g.moveTo(x, y - r); g.lineTo(x + r * 0.8, y); g.lineTo(x, y + r); g.lineTo(x - r * 0.8, y); g.closePath(); }
    else if (t === 'J') { g.moveTo(x, y - r * 0.5); g.lineTo(x, y + r * 0.9); g.moveTo(x - r * 0.8, y + r * 0.2); g.quadraticCurveTo(x - r * 0.6, y + r * 0.9, x, y + r * 0.9); g.quadraticCurveTo(x + r * 0.6, y + r * 0.9, x + r * 0.8, y + r * 0.2); g.moveTo(x - r * 0.45, y - r * 0.1); g.lineTo(x + r * 0.45, y - r * 0.1); g.moveTo(x + r * 0.25, y - r * 0.75); g.arc(x, y - r * 0.75, r * 0.25, 0, 7); }
    else { g.moveTo(x - r * 0.9, y + r * 0.75); g.lineTo(x, y - r * 0.85); g.lineTo(x + r * 0.9, y + r * 0.75); g.closePath(); }
    g.stroke();
  }

  // One cell of a container: ribs, a rail where it is open above and below, posts at its ends
  function cell(g, color, m, g1, x, y, s, t) {
    const u = !(m & 1), r = !(m & 2), d = !(m & 4), l = !(m & 8), e = Math.max(1, Math.round(s * 0.035)), dark = mix(color, '#0a1016', 0.42), lite = mix(color, '#ffffff', 0.45);
    const x0 = x + (l ? e : 0), x1 = x + s - (r ? e : 0), y0 = y + (u ? e : 0), y1 = y + s - (d ? e : 0);
    g.fillStyle = color; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    g.fillStyle = mix(color, '#0a1016', 0.2); for (let i = 0; i < 4; i++) g.fillRect(x + s * (i / 4 + 0.03), y0, s * 0.1, y1 - y0);
    g.fillStyle = mix(color, '#ffffff', 0.16); for (let i = 0; i < 4; i++) g.fillRect(x + s * (i / 4 + 0.15), y0, s * 0.045, y1 - y0);
    const rail = s * 0.13;
    if (l) { g.fillStyle = mix(color, '#ffffff', 0.12); g.fillRect(x0, y0, rail * 0.8, y1 - y0); }
    if (r) { g.fillStyle = mix(color, '#0a1016', 0.24); g.fillRect(x1 - rail * 0.8, y0, rail * 0.8, y1 - y0); }
    if (u) { g.fillStyle = lite; g.fillRect(x0, y0, x1 - x0, rail); }
    if (d) { g.fillStyle = dark; g.fillRect(x0, y1 - rail, x1 - x0, rail); }
    g.fillStyle = mix(color, '#0a1016', 0.62); const k = rail * 1.05;
    if (u && l) g.fillRect(x0, y0, k, k); if (u && r) g.fillRect(x1 - k, y0, k, k); if (d && l) g.fillRect(x0, y1 - k, k, k); if (d && r) g.fillRect(x1 - k, y1 - k, k, k);
    if (g1) {
      const q = s * 0.31, cx = x + s / 2, cy = y + s / 2; g.fillStyle = color; g.beginPath(); g.arc(cx, cy, q * 1.12, 0, 7); g.fill();
      g.strokeStyle = g.fillStyle = t === 'I' || t === 'J' ? '#3a2f22' : '#fff8ea'; g.lineWidth = Math.max(1.2, s * 0.06); g.lineCap = g.lineJoin = 'round'; mark(g, t, cx, cy, q * 0.78);
    }
  }
  const box = (g, color, x, y, w, h) => {                                   // a whole container seen from the side, for the deck and the crane
    g.fillStyle = color; g.fillRect(x, y, w, h); const n = Math.max(4, Math.round(w / 6));
    g.fillStyle = 'rgba(10,16,22,.2)'; for (let i = 0; i < n; i++) g.fillRect(x + (i + 0.2) * w / n, y, w / n * 0.42, h);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x, y, w, Math.max(1, h * 0.11)); g.fillStyle = 'rgba(10,16,22,.45)'; g.fillRect(x, y + h * 0.89, w, h * 0.11); g.fillRect(x, y, 1, h); g.fillRect(x + w - 1, y, 1, h);
  };

  const SKIES = [
    { top: '#5a8ea8', mid: '#f0b898', low: '#ffe3bd', sun: ['#fff2d4', 0.74, 0.8, 0.07], hill: ['#8ea2ad', '#5d7b89'], sea: ['#7ba6ad', '#2c5b6c'], cloud: '#fbd6bb' },
    { top: '#3592c8', mid: '#86c8e2', low: '#e2f3ee', sun: ['#fffbe6', 0.2, 0.28, 0.06], hill: ['#86b6c1', '#4a8794'], sea: ['#4aa0b6', '#185772'], cloud: '#f5fbfa' },
    { top: '#c4643e', mid: '#efa053', low: '#ffdc92', sun: ['#fff0b8', 0.24, 0.84, 0.12], hill: ['#b06a4a', '#713f38'], sea: ['#cf7d4b', '#58302f'], cloud: '#f9bd75' },
    { top: '#362d60', mid: '#a44e79', low: '#f79c70', sun: ['#ffcf9a', 0.8, 0.94, 0.09], hill: ['#6d4470', '#3d2c4f'], sea: ['#86496b', '#261f40'], cloud: '#cf6d7f', lamps: 1 },
    { top: '#091129', mid: '#182a52', low: '#34507c', sun: ['#eef1dc', 0.22, 0.24, 0.045], hill: ['#1b2c55', '#0f1a37'], sea: ['#1d3560', '#0a1228'], cloud: '#24396a', stars: 1, lamps: 1 },
    { top: '#46606a', mid: '#7b9498', low: '#bccac2', hill: ['#7f9699', '#566f75'], sea: ['#5d7e81', '#233c45'], cloud: '#5f7a80', rain: 1, lamps: 1 },
    { top: '#aebcbe', mid: '#d0d7d2', low: '#eceade', sun: ['#fffdf2', 0.7, 0.45, 0.07], hill: ['#bcc8c6', '#93a4a5'], sea: ['#9db0b0', '#54707a'], cloud: '#e3e6e0', fog: 1 },
    { top: '#061627', mid: '#0e3a46', low: '#2b6c66', hill: ['#154049', '#0a2430'], sea: ['#1c524f', '#071a26'], cloud: '#0f3441', stars: 1, lamps: 1, aurora: 1 },
  ];
  function crane(g, x, y, s, col, lamps) {
    g.strokeStyle = col; g.lineWidth = s * 0.055; g.lineJoin = 'miter'; g.beginPath();
    g.moveTo(x, y); g.lineTo(x, y - s * 0.62); g.moveTo(x + s * 0.3, y); g.lineTo(x + s * 0.3, y - s * 0.62); g.moveTo(x, y - s * 0.3); g.lineTo(x + s * 0.3, y - s * 0.3);
    g.moveTo(x - s * 0.75, y - s * 0.62); g.lineTo(x + s * 0.62, y - s * 0.62); g.moveTo(x - s * 0.7, y - s * 0.62); g.lineTo(x + s * 0.06, y - s); g.lineTo(x + s * 0.55, y - s * 0.62); g.moveTo(x, y - s * 0.62); g.lineTo(x + s * 0.06, y - s); g.lineTo(x + s * 0.3, y - s * 0.62);
    g.moveTo(x - s * 0.4, y - s * 0.62); g.lineTo(x - s * 0.4, y - s * 0.42); g.stroke(); g.fillStyle = col; g.fillRect(x - s * 0.52, y - s * 0.43, s * 0.24, s * 0.07); g.fillRect(x + s * 0.3, y - s * 0.72, s * 0.2, s * 0.1);
    if (lamps) { g.fillStyle = '#ffd98a'; for (const [a, b] of [[-0.75, 0.62], [0.06, 1], [0.3, 0.3]]) { g.beginPath(); g.arc(x + a * s, y - b * s, Math.max(1.2, s * 0.022), 0, 7); g.fill(); } }
  }
  function sky(i, w, h, hz, seed = 7) {
    const S = SKIES[i], c = canvas(w, h), g = c.getContext('2d'); let r = seed + i * 77; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; rnd(); const u = Math.min(w, h * 1.4);
    let k = g.createLinearGradient(0, 0, 0, hz); k.addColorStop(0, S.top); k.addColorStop(0.62, S.mid); k.addColorStop(1, S.low); g.fillStyle = k; g.fillRect(0, 0, w, hz + 1);
    if (S.stars) for (let n = 0; n < 130; n++) { g.fillStyle = `rgba(255,255,240,${0.25 + rnd() * 0.65})`; const z = rnd() < 0.1 ? 2.2 : 1.2; g.fillRect(rnd() * w, rnd() * hz * 0.85, z, z); }
    if (S.aurora) for (let n = 0; n < 3; n++) { const y0 = hz * (0.2 + n * 0.17), ph = rnd() * 6; for (let x = 0; x < w; x += 5) { const y = y0 + Math.sin(x / w * 7 + ph) * hz * 0.07 + Math.sin(x / w * 17 + ph) * hz * 0.02, l = hz * (0.2 + 0.08 * Math.sin(x / w * 23 + ph)); const q = g.createLinearGradient(0, y - l, 0, y); q.addColorStop(0, 'rgba(120,240,190,0)'); q.addColorStop(0.85, n === 1 ? 'rgba(190,150,255,.26)' : 'rgba(120,240,190,.3)'); q.addColorStop(1, 'rgba(120,240,190,0)'); g.fillStyle = q; g.fillRect(x, y - l, 5, l); } }
    if (S.sun) { const [col, sx, sy, sr] = S.sun, x = w * sx, y = hz * sy, R = u * sr; g.fillStyle = col; g.globalAlpha = 0.14; g.beginPath(); g.arc(x, y, R * 1.9, 0, 7); g.fill(); g.globalAlpha = 0.2; g.beginPath(); g.arc(x, y, R * 1.4, 0, 7); g.fill(); g.globalAlpha = 1; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); }
    g.fillStyle = S.cloud; for (let n = 0; n < (S.rain ? 14 : 7); n++) { const x = rnd() * w * 1.1 - w * 0.05, y = hz * (0.08 + rnd() * 0.58), L = u * (0.1 + rnd() * 0.2), t = u * 0.013 * (1 + rnd()); g.globalAlpha = 0.5 + rnd() * 0.35; for (const [a, b, q] of [[0, 0, 1], [0.22, -0.9, 0.6], [-0.2, 0.9, 0.7]]) { g.beginPath(); g.roundRect(x - L * q / 2 + a * L, y + b * t * 2, L * q, t * 2, t); g.fill(); } } g.globalAlpha = 1;
    const ridge = (col, amp, base, f) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, hz + 2); const a = rnd() * 9, b = rnd() * 9; for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, hz - base - amp * (0.5 + 0.5 * Math.sin(x / u * f + a)) * (0.6 + 0.4 * Math.sin(x / u * f * 2.3 + b))); g.lineTo(w + 8, hz + 2); g.fill(); };
    ridge(S.hill[0], hz * 0.15, hz * 0.03, 5); const far = mix(S.hill[1], S.hill[0], 0.35);
    for (let x = u * 0.05; x < w; x += u * (0.15 + rnd() * 0.16)) crane(g, x, hz, Math.min(hz * 0.34, u * 0.16) * (0.8 + rnd() * 0.45), far, S.lamps);
    g.fillStyle = S.hill[1]; g.fillRect(0, hz - hz * 0.018, w, hz * 0.018 + 2);
    for (let x = 0; x < w;) { const bw = u * (0.015 + rnd() * 0.035), bh = hz * (0.02 + rnd() * 0.05); if (rnd() < 0.72) { g.fillStyle = S.hill[1]; g.fillRect(x, hz - bh, bw, bh); if (S.lamps && rnd() < 0.6) { g.fillStyle = '#ffd98a'; g.fillRect(x + bw * 0.3, hz - bh * 0.7, 2, 2); } } x += bw + 1; }
    k = g.createLinearGradient(0, hz, 0, h); k.addColorStop(0, S.sea[0]); k.addColorStop(1, S.sea[1]); g.fillStyle = k; g.fillRect(0, hz, w, h - hz);
    if (S.sun) { g.fillStyle = S.sun[0]; for (let n = 0; n < 26; n++) { const y = hz + 3 + (h - hz) * (n / 26) ** 1.3, q = u * S.sun[3] * (0.5 + rnd() * 1.5); g.globalAlpha = 0.34 * (1 - n / 30); g.fillRect(w * S.sun[1] - q / 2 + (rnd() - 0.5) * u * 0.05, y, q, 1.5 + n * 0.1); } g.globalAlpha = 1; }
    if (S.fog) for (let n = 0; n < 5; n++) { const y = hz * (0.78 + n * 0.1), q = g.createLinearGradient(0, y - hz * 0.09, 0, y + hz * 0.09); q.addColorStop(0, 'rgba(236,236,226,0)'); q.addColorStop(0.5, 'rgba(236,236,226,.42)'); q.addColorStop(1, 'rgba(236,236,226,0)'); g.fillStyle = q; g.fillRect(0, y - hz * 0.09, w, hz * 0.18); }
    return c;
  }

  const HULLS = ['#8c2f27', '#234a63', '#2f5d43', '#5a3a63', '#9a5a1c', '#28384a'];
  const SHIPS = ['Marigold', 'Old Comet', 'Brisk Anna', 'Saltwind', 'Little Giant', 'Pelican', 'Copper Tide', 'Nightjar', 'Good Return', 'Juniper', 'Long Letter', 'Cinnamon'];
  // The ship, bow to the right. u is the height of its hull above the water.
  function ship(g, n, x, y, len, u, night) {
    const col = HULLS[n % HULLS.length], t = y - u;
    g.fillStyle = col; g.beginPath(); g.moveTo(x, t); g.lineTo(x + len * 0.93, t); g.lineTo(x + len, t - u * 0.36); g.quadraticCurveTo(x + len - u * 0.7, t + u * 0.5, x + len - u * 0.9, y); g.lineTo(x + u * 0.35, y); g.quadraticCurveTo(x + u * 0.05, y - u * 0.2, x, t); g.fill();
    g.save(); g.clip(); g.fillStyle = 'rgba(10,16,22,.28)'; g.fillRect(x, y - u * 0.2, len, u * 0.2); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(x, t + u * 0.1, len, u * 0.06); g.restore();
    g.fillStyle = 'rgba(255,248,234,.92)'; g.font = `400 ${u * 0.36}px "Saira Stencil One", sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'right'; g.fillText(SHIPS[n % SHIPS.length].toUpperCase(), x + len - u * 1.15, t + u * 0.5); g.textAlign = 'left';
    const bw = Math.max(u * 1.15, 18), bx = x + u * 0.35, bh = u * 2.3;                             // bridge and funnel, at the stern
    g.fillStyle = mix(col, '#0a1016', 0.2); g.fillRect(bx - u * 0.12, t - u * 1.55, u * 0.42, u * 1.55); g.fillStyle = '#f0b429'; g.fillRect(bx - u * 0.12, t - u * 1.4, u * 0.42, u * 0.2);
    g.fillStyle = night ? '#b9bfc0' : '#f1ebdd'; g.fillRect(bx + u * 0.3, t - bh * 0.8, bw - u * 0.3, bh * 0.8); g.fillRect(bx + u * 0.15, t - bh, bw - u * 0.05, bh * 0.22);
    g.fillStyle = night ? '#ffd672' : '#38505f'; g.fillRect(bx + u * 0.28, t - bh * 0.94, bw - u * 0.3, bh * 0.09); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) g.fillRect(bx + u * 0.45 + j * (bw - u * 0.45) * 0.5, t - bh * (0.68 - i * 0.2), u * 0.14, u * 0.14);
    return { deck: t, from: bx + bw + u * 0.15 };
  }
  return { COLORS, SKIES, SHIPS, cell, box, sky, ship, mix, canvas };
})();
