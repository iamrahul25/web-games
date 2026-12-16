/*
 * Crater Duel: everything that is drawn without being a rule. Five landscapes, the tanks, the sky and the weapon icons,
 * all made in code.
 */
(function () {
  'use strict';
  const E = window.CraterEngine, W = E.W, H = E.H;

  /** The five landscapes. sky top and bottom, far and near hills, dirt top and bottom, the grass line and its burnt colour. */
  const THEMES = {
    meadow: { name: 'Meadow', sky: ['#69bff8', '#e4f6ff'], sun: ['#fff6bd', 0.8, 0.2], far: '#a6d7cb', mid: '#78bf9d', dirt: ['#9a6540', '#52331f'], grass: '#62d65c', grassLow: '#2f9d3f', burnt: '#3a2a22', cloud: '#ffffff', dots: '#00000022' },
    desert: { name: 'Desert', sky: ['#ffae6b', '#ffeccc'], sun: ['#ffffff', 0.22, 0.24], far: '#eaaa72', mid: '#dc8e55', dirt: ['#dfa862', '#91602f'], grass: '#f0cd86', grassLow: '#c79a52', burnt: '#5b3d24', cloud: '#fff3df', dots: '#5b3d2422' },
    dusk: { name: 'Dusk', sky: ['#35276a', '#ff9d7d'], sun: ['#ffd9a8', 0.5, 0.62], far: '#6a4a9c', mid: '#4a3478', dirt: ['#6a4274', '#2b1a3a'], grass: '#c46fe4', grassLow: '#8a44ad', burnt: '#1d1226', cloud: '#ffc2b4', dots: '#ffffff14' },
    snow: { name: 'Snowfield', sky: ['#93b3e4', '#f1f6ff'], sun: ['#ffffff', 0.7, 0.18], far: '#c9d8f0', mid: '#aabfdf', dirt: ['#a7b9d2', '#5d7192'], grass: '#ffffff', grassLow: '#c5d3e8', burnt: '#55637b', cloud: '#ffffff', dots: '#ffffff33' },
    night: { name: 'Moonlight', sky: ['#070b2a', '#2d3f86'], sun: ['#f2f5ff', 0.2, 0.2], far: '#2a3a78', mid: '#1f2c5c', dirt: ['#3f4e63', '#161d29'], grass: '#4bd3a3', grassLow: '#238c70', burnt: '#10151d', cloud: '#5a6cb0', dots: '#ffffff14', stars: true },
  };
  const THEME_IDS = Object.keys(THEMES);

  /** The look of the two tanks: body colour, a lighter and a deeper tone. */
  const PAINT = [
    { body: '#27c49a', light: '#7ff0cf', deep: '#0e7e63', glass: '#cffff0' },
    { body: '#ff7f45', light: '#ffbb8f', deep: '#b9461a', glass: '#fff0d6' },
  ];

  // ---------- the sky ----------
  /** Hills far away, drawn once per round into their own canvas. */
  function makeBackdrop(theme, seed) {
    const rng = E.seeded(seed), c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d'), T = THEMES[theme];
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, T.sky[0]); sky.addColorStop(1, T.sky[1]);
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    if (T.stars) {
      for (let i = 0; i < 90; i++) {
        g.globalAlpha = 0.25 + rng() * 0.7;
        g.fillStyle = '#fff';
        g.beginPath(); g.arc(rng() * W, rng() * H * 0.6, 0.5 + rng() * 1.2, 0, 6.3); g.fill();
      }
      g.globalAlpha = 1;
    }
    const [sc, sx, sy] = T.sun, R = 46;
    const glow = g.createRadialGradient(sx * W, sy * H, 4, sx * W, sy * H, 190);
    glow.addColorStop(0, sc + 'cc'); glow.addColorStop(1, sc + '00');
    g.fillStyle = glow; g.fillRect(0, 0, W, H);
    g.fillStyle = sc; g.beginPath(); g.arc(sx * W, sy * H, R, 0, 6.3); g.fill();
    if (theme === 'night') { g.fillStyle = T.sky[0] + '55'; g.beginPath(); g.arc(sx * W + 14, sy * H - 6, R * 0.86, 0, 6.3); g.fill(); }
    const ridge = (base, amp, color, f) => {
      const p = [rng() * 6.3, rng() * 6.3, rng() * 6.3];
      g.fillStyle = color; g.beginPath(); g.moveTo(0, H);
      for (let x = 0; x <= W; x += 8) {
        const u = (x / W) * 6.283;
        g.lineTo(x, base - amp * (0.55 + 0.3 * Math.sin(u * f + p[0]) + 0.22 * Math.sin(u * f * 2.3 + p[1]) + 0.1 * Math.sin(u * f * 5 + p[2])));
      }
      g.lineTo(W, H); g.fill();
    };
    ridge(H * 0.7, 150, T.far, 1.6);
    ridge(H * 0.78, 110, T.mid, 2.4);
    return c;
  }
  /** A cloud: a few overlapping puffs. */
  function cloud(g, x, y, s, color, a) {
    g.globalAlpha = a; g.fillStyle = color;
    g.beginPath();
    for (const [dx, dy, r] of [[0, 0, 22], [24, -8, 28], [52, 0, 22], [26, 8, 24]]) { g.moveTo(x + dx * s + r * s, y + dy * s); g.arc(x + dx * s, y + dy * s, r * s, 0, 6.3); }
    g.fill();
    g.globalAlpha = 1;
  }

  // ---------- the ground ----------
  /** Draws the ground into its own canvas. scorch[x] is 0 for fresh grass and 1 for burnt earth. */
  function drawGround(g, top, scorch, theme, specks, scale) {
    const T = THEMES[theme];
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.clearRect(0, 0, W, H);
    const fill = g.createLinearGradient(0, 120, 0, H);
    fill.addColorStop(0, T.dirt[0]); fill.addColorStop(1, T.dirt[1]);
    g.fillStyle = fill;
    g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x < W; x++) g.lineTo(x + 0.5, top[x]);
    g.lineTo(W, H); g.closePath(); g.fill();
    // stones and strata, only where there is ground
    g.save(); g.globalCompositeOperation = 'source-atop';
    g.fillStyle = T.dots;
    for (const [x, y, r] of specks) { g.beginPath(); g.ellipse(x, y, r * 1.5, r, 0, 0, 6.3); g.fill(); }
    g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 2;
    for (let k = 1; k <= 4; k++) {
      g.beginPath();
      for (let x = 0; x <= W; x += 6) { const y = top[Math.min(W - 1, x)] + 26 * k + 5 * Math.sin(x * 0.03 + k); x ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
    }
    g.restore();
    // the grass line, coloured by how burnt the ground is
    g.lineCap = 'round';
    for (let x = 0; x < W - 1; x += 1) {
      const s = scorch[x];
      g.strokeStyle = s > 0.5 ? T.burnt : T.grassLow;
      g.lineWidth = 8;
      g.beginPath(); g.moveTo(x + 0.5, top[x] + 1); g.lineTo(x + 1.5, top[x + 1] + 1); g.stroke();
    }
    for (let x = 0; x < W - 1; x += 1) {
      const s = scorch[x];
      g.strokeStyle = s > 0.5 ? T.burnt : T.grass;
      g.lineWidth = 5;
      g.beginPath(); g.moveTo(x + 0.5, top[x] - 0.5); g.lineTo(x + 1.5, top[x + 1] - 0.5); g.stroke();
    }
  }

  // ---------- the tanks ----------
  /**
   * A tank standing at (x, y) on ground that tilts by `tilt` radians. t.angle is where the barrel points. opts:
   * { recoil, flash, shield, dead, ghost }.
   */
  function drawTank(g, t, i, tilt, opts = {}) {
    const P = PAINT[i], face = t.angle > 90 ? -1 : 1, dead = opts.dead;
    g.save();
    g.translate(t.x, t.y);
    // shadow
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.beginPath(); g.ellipse(0, 0.5, 21, 3.6, 0, 0, 6.3); g.fill();
    g.rotate(tilt);
    const body = dead ? '#4b4f5a' : P.body, light = dead ? '#6a6f7c' : P.light, deep = dead ? '#2d3038' : P.deep;
    // tracks
    g.fillStyle = '#1d2232';
    rr(g, -19, -9.5, 38, 10, 5); g.fill();
    g.fillStyle = '#39415a';
    for (const wx of [-13, -4.5, 4.5, 13]) { g.beginPath(); g.arc(wx, -4.5, 2.6, 0, 6.3); g.fill(); }
    g.fillStyle = '#566080';
    for (const wx of [-13, -4.5, 4.5, 13]) { g.beginPath(); g.arc(wx, -4.5, 1, 0, 6.3); g.fill(); }
    // hull
    const grad = g.createLinearGradient(0, -17, 0, -6);
    grad.addColorStop(0, light); grad.addColorStop(0.45, body); grad.addColorStop(1, deep);
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(-16, -7); g.quadraticCurveTo(-17, -10.5, -12, -11); g.lineTo(-8, -16.5); g.quadraticCurveTo(-7, -18, -5, -18);
    g.lineTo(5, -18); g.quadraticCurveTo(7, -18, 8, -16.5); g.lineTo(12, -11); g.quadraticCurveTo(17, -10.5, 16, -7); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 1; g.stroke();
    // window
    if (!dead) {
      g.fillStyle = P.glass; g.globalAlpha = 0.95;
      rr(g, face > 0 ? -1 : -9, -15.8, 10, 4.2, 2); g.fill();
      g.globalAlpha = 1;
    }
    g.restore();
    // dome and barrel, upright at the pivot
    const px = t.x, py = t.y - E.PIVOT, a = (t.angle * Math.PI) / 180, back = opts.recoil || 0;
    g.save();
    g.translate(px, py);
    g.rotate(-a);
    g.fillStyle = '#12151f';
    rr(g, -2 - back, -3.8, E.BARREL + 2, 7.6, 3.5); g.fill();
    g.fillStyle = dead ? '#70757f' : '#9aa3bd';
    rr(g, -1 - back, -2.4, E.BARREL - 2, 4.8, 2.4); g.fill();
    g.fillStyle = dead ? '#555a64' : light;
    rr(g, E.BARREL - 9 - back, -3.2, 5, 6.4, 2); g.fill();
    g.restore();
    g.save();
    g.translate(px, py);
    const dome = g.createRadialGradient(-2, -3, 1, 0, 0, 9);
    dome.addColorStop(0, light); dome.addColorStop(1, deep);
    g.fillStyle = dome; g.beginPath(); g.arc(0, 0, 8, 0, 6.3); g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 1; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.ellipse(-2.6, -3, 2.6, 1.5, -0.5, 0, 6.3); g.fill();
    g.restore();
    if (opts.flash > 0) {
      g.save(); g.globalAlpha = Math.min(0.85, opts.flash); g.fillStyle = '#fff';
      g.translate(t.x, t.y); g.rotate(tilt);
      rr(g, -19, -18, 38, 18, 6); g.fill(); g.restore();
    }
    if (opts.shield > 0) {
      g.save(); g.translate(t.x, t.y - 10);
      const k = Math.min(1, opts.shield / 40);
      g.globalAlpha = 0.28 + 0.2 * k; g.fillStyle = '#7ac4ff';
      g.beginPath(); g.arc(0, 0, 28, 0, 6.3); g.fill();
      g.globalAlpha = 0.9; g.strokeStyle = '#d6efff'; g.lineWidth = 2; g.stroke();
      g.restore();
    }
  }
  function rr(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r);
    g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
  }

  // ---------- weapon icons ----------
  const ICON_PATHS = {
    pebble: (c) => `<circle cx="16" cy="17" r="7.5" fill="${c}"/><circle cx="13.5" cy="14.5" r="2.2" fill="#fff" opacity=".6"/>`,
    boomer: (c) => `<path d="M16 3l2.4 5.6 5.8-2.6-1.4 6 6.2.6-4.8 4 4.2 4.6-6.2-.4.6 6.2-5-3.6-2.8 5.4-2.8-5.4-5 3.6.6-6.2-6.2.4 4.2-4.6-4.8-4 6.2-.6-1.4-6 5.8 2.6z" fill="${c}"/><circle cx="16" cy="16" r="5" fill="#fff" opacity=".55"/>`,
    twin: (c) => `<circle cx="9.5" cy="16" r="5.5" fill="${c}"/><circle cx="22.5" cy="16" r="5.5" fill="${c}"/><circle cx="8" cy="14" r="1.6" fill="#fff" opacity=".6"/><circle cx="21" cy="14" r="1.6" fill="#fff" opacity=".6"/>`,
    trio: (c) => `<circle cx="16" cy="8" r="4.6" fill="${c}"/><circle cx="8" cy="21" r="4.6" fill="${c}"/><circle cx="24" cy="21" r="4.6" fill="${c}"/>`,
    scatter: (c) => `<circle cx="16" cy="16" r="5.2" fill="${c}"/>${[[6, 7], [26, 7], [5, 24], [27, 24], [16, 4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${c}" opacity=".85"/>`).join('')}`,
    hopper: (c) => `<path d="M3 25q6-20 12 0t12 0" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="1 5"/><circle cx="9" cy="10" r="4.6" fill="${c}"/><path d="M3 27h26" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`,
    roller: (c) => `<path d="M3 11l26 14" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/><circle cx="16" cy="12.5" r="6.6" fill="${c}"/><path d="M12.5 10.5a4.5 4.5 0 0 1 5-1.6" stroke="#fff" stroke-width="1.6" fill="none" opacity=".7" stroke-linecap="round"/>`,
    burrow: (c) => `<path d="M16 3v17M9.5 13.5L16 21l6.5-7.5" fill="none" stroke="${c}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 24.5h26" stroke="${c}" stroke-width="3" stroke-linecap="round"/><path d="M8 28.5h16" stroke="${c}" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>`,
    mud: (c) => `<path d="M3 26q3-1 5-8 3-9 8-9t8 9q2 7 5 8z" fill="${c}"/><circle cx="12" cy="14" r="1.4" fill="#fff" opacity=".4"/><circle cx="19" cy="19" r="1.2" fill="#fff" opacity=".35"/>`,
    hill: (c) => `<path d="M2 27L12 8l5 8 4-5 9 16z" fill="${c}"/><path d="M12 8l2.5 4-2.5 1.5-2-2.8z" fill="#fff" opacity=".7"/>`,
    flame: (c) => `<path d="M16 2c1.2 5.6 8 8.4 8 15a8 8 0 0 1-16 0c0-4.2 2.8-6 4.2-9 1.2 2.2 2.2 3.6 3.8 3.8C15 8.6 14.8 5.6 16 2z" fill="${c}"/><path d="M16 15c.8 2.6 4 3.8 4 7a4 4 0 0 1-8 0c0-2.2 1.6-3 2.2-4.4.6 1 1.2 1.6 1.8 1.6-.2-1.4-.2-2.8 0-4.2z" fill="#ffe08a"/>`,
    sniper: (c) => `<path d="M4 22L19 13l8-4-3 8-14 8z" fill="${c}"/><path d="M4 22l-2 4 5-1.6z" fill="${c}" opacity=".6"/><path d="M12 19.5l9-5" stroke="#1b1f2e" stroke-width="1.2" opacity=".5"/>`,
    skyfall: (c) => `${[[8, 7], [16, 14], [24, 7]].map(([x, y]) => `<path d="M${x} ${y}c1.5 3 3.6 4.6 3.6 7.4a3.6 3.6 0 0 1-7.2 0c0-2.8 2.1-4.4 3.6-7.4z" fill="${c}"/><path d="M${x} ${y - 6}v3" stroke="${c}" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>`).join('')}<path d="M4 29h24" stroke="${c}" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>`,
    seeker: (c) => `<path d="M4 25Q6 7 23 8" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="1 4.5"/><path d="M20 3l9 6-9 6z" fill="${c}"/><circle cx="27" cy="22" r="3.2" fill="none" stroke="${c}" stroke-width="2"/><circle cx="27" cy="22" r="0.9" fill="${c}"/>`,
    colossus: (c) => `<path d="M16 1l3 6.4 6.6-3.2-1.4 7 7 .8-5.4 4.6 5 5-7-.2.8 7-6-4L16 31l-2.6-6.6-6 4 .8-7-7 .2 5-5L4.8 12l7-.8-1.4-7 6.6 3.2z" fill="${c}"/><circle cx="16" cy="16" r="6" fill="#ffe08a"/><circle cx="16" cy="16" r="2.8" fill="#fff"/>`,
    leech: (c) => `<path d="M16 3c5 7 8 11 8 16a8 8 0 0 1-16 0c0-5 3-9 8-16z" fill="${c}"/><path d="M13.4 17.6v5M10.9 20.1h5" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M20 21.5l-3 2M20 21.5l-1-3" stroke="#fff" stroke-width="0" /><circle cx="20.2" cy="14.4" r="1.4" fill="#fff" opacity=".6"/>`,
    ditch: (c) => `<path d="M2 12h28v3q-14 18-28 0z" fill="${c}" opacity=".9"/><path d="M2 10.5h28" stroke="${c}" stroke-width="3" stroke-linecap="round"/><path d="M8 17q8 8 16 0" fill="none" stroke="#fff" stroke-width="1.6" opacity=".5" stroke-linecap="round"/>`,
    jets: (c) => `<path d="M16 2l8 14h-5v6l-3 6-3-6v-6H8z" fill="${c}"/><path d="M16 22l-2.4 4.4L16 31l2.4-4.6z" fill="#ff8a3a"/>`,
    patch: (c) => `<rect x="12" y="4" width="8" height="24" rx="3" fill="${c}"/><rect x="4" y="12" width="24" height="8" rx="3" fill="${c}"/><rect x="13.6" y="6" width="2" height="9" rx="1" fill="#fff" opacity=".4"/>`,
    shield: (c) => `<path d="M16 2.5L27.5 7v9.2c0 6.4-4.8 10.4-11.5 13.3C9.3 26.6 4.5 22.6 4.5 16.2V7z" fill="${c}"/><path d="M16 7v18c4.8-2.4 7.6-5.4 7.6-9.4V9.8z" fill="#fff" opacity=".28"/>`,
  };
  /** The icon of a weapon as an SVG string. */
  function icon(id, color) {
    const f = ICON_PATHS[id] || ICON_PATHS.pebble;
    return `<svg viewBox="0 0 32 32" aria-hidden="true">${f(color || E.BY_ID[id].color)}</svg>`;
  }

  /** How a shell in flight looks: a coloured ball, with a streak for the fast ones. */
  function drawShell(g, p, vx, vy) {
    const w = p.w, c = w.color;
    g.save();
    g.translate(p.x, p.y);
    if (w.kind === 'jump') { g.restore(); return; }
    if (p.mode === 'roll' || p.mode === 'dig') {
      g.fillStyle = c; g.beginPath(); g.arc(0, 0, 6, 0, 6.3); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.2; g.stroke();
      g.restore(); return;
    }
    const ang = Math.atan2(vy, vx);
    if (w.id === 'sniper') {
      g.rotate(ang); g.fillStyle = c; rr(g, -9, -2, 16, 4, 2); g.fill(); g.fillStyle = '#ffcf5a'; g.beginPath(); g.arc(7, 0, 2.3, 0, 6.3); g.fill();
    } else if (w.kind === 'seeker') {
      g.rotate(ang); g.fillStyle = c; g.beginPath(); g.moveTo(8, 0); g.lineTo(-6, -4.5); g.lineTo(-3, 0); g.lineTo(-6, 4.5); g.closePath(); g.fill();
      g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(-6, 0, 2.4, 0, 6.3); g.fill();
    } else {
      const r = p.child || p.bomb ? 3.4 : w.blast && w.blast.r >= 50 ? 7 : w.blast && w.blast.mound ? 6 : 4.8;
      g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 6.3); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1.2; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.arc(-r * 0.3, -r * 0.35, r * 0.32, 0, 6.3); g.fill();
    }
    g.restore();
  }

  window.CraterArt = { THEMES, THEME_IDS, PAINT, makeBackdrop, cloud, drawGround, drawTank, drawShell, icon, rr };
})();
