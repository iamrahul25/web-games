/* Sunpane's pictures, all painted by code: the glass tiles and the seven skies behind the window. */
(function () {
  /** Each glass: [light, body, deep]. The cut of the glass differs too, so colour is never the only clue. */
  const GLASS = [
    null,
    ['#ff9db0', '#ee3f66', '#a31443'], // rose, cut as a diamond
    ['#ffc489', '#fb7f25', '#b8440a'], // amber, a round sun
    ['#fff0a0', '#fbc81f', '#c98a00'], // gold, four corners
    ['#a5f0b2', '#2eb964', '#0c7446'], // leaf
    ['#b4f4f7', '#25bcd3', '#087a96'], // aqua, waves
    ['#a9c8ff', '#3b74ee', '#1a3cab'], // blue, a cross cut
    ['#dcbcff', '#9a55ea', '#5a1fa6'], // violet, petals
  ];

  const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  function seeded(a) {
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** The facets of each cut, on a unit square: [shade, path]. Shade above 0 is lighter, below 0 darker. */
  const poly = (...p) => (g) => { p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  const disc = (x, y, r) => (g) => g.arc(x, y, r, 0, 7);
  const petal = (a) => (g) => {
    const c = Math.cos(a), s = Math.sin(a), at = (x, y) => [0.5 + x * c - y * s, 0.5 + x * s + y * c];
    g.moveTo(0.5, 0.5);
    g.quadraticCurveTo(...at(0.22, -0.24), ...at(0.5, 0));
    g.quadraticCurveTo(...at(0.22, 0.24), 0.5, 0.5);
  };
  const CUTS = [
    null,
    [[0.2, poly([0, 0], [0.5, 0], [0, 0.5])], [-0.22, poly([1, 1], [0.5, 1], [1, 0.5])], [-0.06, poly([1, 0], [1, 0.5], [0.5, 0])], [0.16, poly([0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5])]],
    [[0.1, poly([0, 0], [1, 0], [0.5, 0.5])], [-0.2, poly([0, 1], [1, 1], [0.5, 0.5])], [0.26, disc(0.5, 0.5, 0.26)]],
    [[0.22, poly([0, 0], [0.5, 0], [0.5, 0.5], [0, 0.5])], [-0.16, poly([0.5, 0.5], [1, 0.5], [1, 1], [0.5, 1])], [0.14, poly([0.5, 0.26], [0.74, 0.5], [0.5, 0.74], [0.26, 0.5])]],
    [[0.2, (g) => { g.moveTo(0, 1); g.quadraticCurveTo(0.02, 0.02, 1, 0); g.lineTo(0, 1); }], [-0.14, (g) => { g.moveTo(0, 1); g.quadraticCurveTo(0.98, 0.98, 1, 0); g.lineTo(0, 1); }]],
    [[0.2, (g) => { g.moveTo(0, 0); g.lineTo(1, 0); g.lineTo(1, 0.3); g.bezierCurveTo(0.7, 0.5, 0.35, 0.08, 0, 0.36); g.closePath(); }], [-0.18, (g) => { g.moveTo(0, 1); g.lineTo(1, 1); g.lineTo(1, 0.64); g.bezierCurveTo(0.65, 0.9, 0.3, 0.44, 0, 0.72); g.closePath(); }]],
    [[0.2, poly([0, 0], [1, 0], [0.5, 0.5])], [0.06, poly([0, 0], [0, 1], [0.5, 0.5])], [-0.2, poly([0, 1], [1, 1], [0.5, 0.5])]],
    [[0.2, petal(-Math.PI / 4)], [0.12, petal((-3 * Math.PI) / 4)], [0.02, petal(Math.PI / 4)], [0.08, petal((3 * Math.PI) / 4)]],
  ];

  /** One glass tile, s device pixels wide, with its lead. */
  function tile(c, s) {
    const cv = canvas(s), g = cv.getContext('2d'), rnd = seeded(c * 97);
    const [light, body, deep] = GLASS[c];
    s = cv.width;
    const m = s * 0.025, w = s - m * 2, r = s * 0.15;
    g.translate(m, m);
    const shape = (inset = 0) => { g.beginPath(); g.roundRect(inset, inset, w - inset * 2, w - inset * 2, Math.max(1, r - inset)); };

    // the lead under and around the glass
    shape();
    g.fillStyle = '#17122a';
    g.fill();
    const lead = s * 0.045;
    g.save();
    shape(lead);
    g.clip();
    const fill = g.createRadialGradient(w * 0.34, w * 0.26, 0, w * 0.5, w * 0.5, w * 0.82);
    fill.addColorStop(0, light);
    fill.addColorStop(0.45, body);
    fill.addColorStop(1, deep);
    g.fillStyle = fill;
    g.fillRect(0, 0, w, w);

    g.save();
    g.scale(w, w);
    for (const [shade, path] of CUTS[c]) {
      g.beginPath();
      path(g);
      g.fillStyle = shade > 0 ? `rgba(255,255,255,${shade})` : `rgba(16,4,40,${-shade})`;
      g.fill();
      g.strokeStyle = 'rgba(20,8,40,.42)';
      g.lineWidth = 0.028;
      g.stroke();
    }
    g.restore();

    // hand-made glass: soft streaks and a few seeds of air
    g.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const y = w * (0.1 + rnd() * 0.8);
      g.beginPath();
      g.moveTo(-w * 0.1, y);
      g.bezierCurveTo(w * 0.3, y - w * 0.22 * rnd(), w * 0.6, y + w * 0.22 * rnd(), w * 1.1, y - w * 0.1);
      g.strokeStyle = `rgba(255,255,255,${0.05 + rnd() * 0.07})`;
      g.lineWidth = w * (0.03 + rnd() * 0.06);
      g.stroke();
    }
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.arc(w * (0.2 + rnd() * 0.6), w * (0.25 + rnd() * 0.55), w * (0.012 + rnd() * 0.016), 0, 7);
      g.fillStyle = 'rgba(255,255,255,.45)';
      g.fill();
    }
    // thickness: light on the upper rim, shade on the lower one
    const rim = g.createLinearGradient(0, 0, w * 0.4, w);
    rim.addColorStop(0, 'rgba(255,255,255,.85)');
    rim.addColorStop(0.45, 'rgba(255,255,255,.06)');
    rim.addColorStop(1, 'rgba(15,0,40,.5)');
    shape(lead + s * 0.018);
    g.strokeStyle = rim;
    g.lineWidth = s * 0.045;
    g.stroke();
    const shine = g.createLinearGradient(0, w * 0.05, 0, w * 0.42);
    shine.addColorStop(0, 'rgba(255,255,255,.5)');
    shine.addColorStop(1, 'rgba(255,255,255,0)');
    g.beginPath();
    g.roundRect(w * 0.12, w * 0.1, w * 0.76, w * 0.3, w * 0.11);
    g.fillStyle = shine;
    g.fill();
    g.restore();

    // a thread of light along the top of the lead
    shape(s * 0.014);
    const metal = g.createLinearGradient(0, 0, 0, w);
    metal.addColorStop(0, 'rgba(214,204,246,.5)');
    metal.addColorStop(0.35, 'rgba(214,204,246,0)');
    g.strokeStyle = metal;
    g.lineWidth = s * 0.016;
    g.stroke();
    return cv;
  }

  /** The same tile shape in plain white, for flashes. */
  function blank(s) {
    const cv = canvas(s), g = cv.getContext('2d');
    s = cv.width;
    g.beginPath();
    g.roundRect(s * 0.025, s * 0.025, s * 0.95, s * 0.95, s * 0.15);
    g.fillStyle = '#fffaf0';
    g.fill();
    return cv;
  }

  // ---------- skies ----------
  const SKIES = [
    { name: 'First light', sky: ['#2a3274', '#a9578f', '#ff9d7a', '#ffd49a'], at: [0, 0.4, 0.68, 1], sun: [0.3, 0.7, 0.075, '#fff0cf', '#ffb070'], hills: ['#8a4f86', '#59356f', '#2f1f4d'], tint: '#ff9d7a', stars: 18 },
    { name: 'Morning', sky: ['#2f7fd0', '#86c9ee', '#d8f0ea', '#fff0c4'], at: [0, 0.45, 0.75, 1], sun: [0.24, 0.36, 0.07, '#fffbe6', '#ffe596'], hills: ['#7fb7b0', '#4c8f83', '#26615f'], tint: '#7cc7f2', clouds: 5 },
    { name: 'High noon', sky: ['#0f5cc0', '#379fe6', '#9ce0f5', '#e0f8ee'], at: [0, 0.45, 0.8, 1], sun: [0.55, 0.17, 0.075, '#ffffff', '#fff3b0'], hills: ['#5fae86', '#358a64', '#17604c'], tint: '#4fb2f0', clouds: 4 },
    { name: 'Golden hour', sky: ['#b5485a', '#f08440', '#ffbf57', '#fff0a6'], at: [0, 0.4, 0.7, 1], sun: [0.7, 0.5, 0.095, '#fffbdc', '#ffd257'], hills: ['#c2643a', '#8c3f35', '#51242f'], tint: '#ffb347', clouds: 3 },
    { name: 'Dusk', sky: ['#1c1a52', '#6a2f86', '#d64a7c', '#ff9a62'], at: [0, 0.4, 0.72, 1], sun: [0.78, 0.76, 0.085, '#ffe2b0', '#ff7a5c'], hills: ['#6b2c68', '#3f1d55', '#20123a'], tint: '#d9558c', stars: 30 },
    { name: 'Moonrise', sky: ['#070d2e', '#16245c', '#33498f', '#7185bd'], at: [0, 0.45, 0.78, 1], sun: [0.66, 0.27, 0.08, '#fbf8ea', '#a9bdf5'], moon: true, hills: ['#26366f', '#162250', '#0a1233'], tint: '#6f8be8', stars: 90 },
    { name: 'Northern lights', sky: ['#030a1c', '#082743', '#0e4a55', '#2a7d6f'], at: [0, 0.45, 0.8, 1], aurora: true, hills: ['#0e3a45', '#08262f', '#03131c'], tint: '#3fe0ae', stars: 110 },
  ];

  function sky(k, s) {
    const d = SKIES[k], cv = canvas(s), g = cv.getContext('2d'), rnd = seeded(k * 31 + 7);
    s = cv.width;
    const down = g.createLinearGradient(0, 0, 0, s * 0.86);
    d.sky.forEach((c, i) => down.addColorStop(d.at[i], c));
    g.fillStyle = down;
    g.fillRect(0, 0, s, s);

    for (let i = 0; i < (d.stars || 0); i++) {
      const y = Math.pow(rnd(), 1.5) * 0.62;
      g.globalAlpha = (0.35 + rnd() * 0.65) * (1 - y);
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(rnd() * s, y * s, s * (0.0012 + rnd() * 0.0026), 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;

    if (d.aurora) {
      g.save();
      g.globalCompositeOperation = 'screen';
      [['#35f0a6', 0.5, 0.06, 2.1, 0.4], ['#2fc6e8', 0.4, 0.05, 3.3, 2.2], ['#a56cf5', 0.31, 0.05, 2.7, 4]].forEach(([col, y0, amp, wave, off]) => {
        for (let i = 0; i < 120; i++) {
          const x = i / 120, y = y0 + Math.sin(x * wave * 3 + off) * amp + Math.sin(x * 13 + off) * 0.014;
          const tall = 0.2 + 0.13 * Math.sin(x * 9 + off * 2) + rnd() * 0.04;
          const ray = g.createLinearGradient(0, (y - tall) * s, 0, (y + 0.04) * s);
          ray.addColorStop(0, col + '00');
          ray.addColorStop(0.8, col + '4d');
          ray.addColorStop(1, col + '00');
          g.fillStyle = ray;
          g.fillRect(x * s, (y - tall) * s, s / 90, (tall + 0.04) * s);
        }
      });
      g.restore();
    }

    if (d.sun) {
      const [x, y, r, c, halo] = d.sun;
      const glow = g.createRadialGradient(x * s, y * s, 0, x * s, y * s, s * r * 7);
      glow.addColorStop(0, halo + 'dd');
      glow.addColorStop(0.25, halo + '66');
      glow.addColorStop(1, halo + '00');
      g.fillStyle = glow;
      g.fillRect(0, 0, s, s);
      g.fillStyle = c;
      g.beginPath();
      g.arc(x * s, y * s, r * s, 0, 7);
      g.fill();
      if (d.moon) {
        g.fillStyle = 'rgba(150,160,200,.3)';
        [[-0.3, -0.2, 0.22], [0.25, 0.3, 0.28], [0.3, -0.35, 0.14]].forEach(([dx, dy, q]) => { g.beginPath(); g.arc((x + dx * r) * s, (y + dy * r) * s, q * r * s, 0, 7); g.fill(); });
      }
    }

    for (let i = 0; i < (d.clouds || 0); i++) {
      const x = rnd() * s, y = (0.14 + rnd() * 0.42) * s, w = (0.1 + rnd() * 0.12) * s;
      g.fillStyle = k === 3 ? 'rgba(255,226,180,.35)' : 'rgba(255,255,255,.5)';
      g.beginPath();
      g.roundRect(x - w, y, w * 2, w * 0.24, w * 0.12);
      g.roundRect(x - w * 0.5, y - w * 0.16, w * 1.1, w * 0.3, w * 0.15);
      g.fill();
    }

    d.hills.forEach((c, i) => {
      const base = 0.72 + i * 0.1, a = rnd() * 6, b = rnd() * 6;
      g.beginPath();
      g.moveTo(0, s);
      for (let x = 0; x <= 60; x++) {
        const u = x / 60;
        g.lineTo(u * s, (base + Math.sin(u * (4 + i) + a) * 0.05 + Math.sin(u * 11 + b) * 0.014) * s);
      }
      g.lineTo(s, s);
      g.fillStyle = c;
      g.fill();
    });
    return cv;
  }

  window.SunpaneArt = { GLASS, SKIES, canvas, tile, blank, sky };
})();
