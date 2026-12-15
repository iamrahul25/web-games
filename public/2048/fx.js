/*
 * The effects layer: a canvas over the board for the ripples and motes of a merge. It only runs while something is
 * moving, and stays empty for players who ask for less motion.
 */
(function () {
  const cv = document.getElementById('fx');
  const g = cv.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  // the colour of each tile's motes, by power of two; the palest tiles borrow a stronger tint so theirs can be seen
  const TINT = ['#8fd9c6', '#8fd9c6', '#6fd0ba', '#4cc3ab', '#35b3ae', '#1c86bd', '#3566d1', '#6c60e0', '#9c57d8', '#dd5aa1', '#f46a56', '#ffb629', '#ffd16b', '#7df0d8', '#ffa3d1', '#9cc8ff', '#ffffff'];
  const SUNRISE = ['#58c7c2', '#3566d1', '#8b44c8', '#c93d8c', '#ea5743', '#ffb629', '#ffd16b'];
  const tint = (e) => TINT[Math.min(TINT.length - 1, e)];

  let bits = [], rings = [], blooms = [], raf = 0, last = 0, w = 0, h = 0;
  let left = 0, top = 0; // where the stage sits on the canvas, which covers the whole page

  function fit() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    w = cv.clientWidth;
    h = cv.clientHeight;
    ({ left, top } = cv.parentElement.getBoundingClientRect());
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const rnd = (a, b) => a + Math.random() * (b - a);
  function run() {
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }

  function frame(now) {
    const dt = Math.min(0.04, Math.max(0, (now - last) / 1000));
    last = now;
    g.clearRect(0, 0, w, h);

    blooms = blooms.filter((b) => (b.t += dt / b.life) < 1);
    for (const b of blooms) {
      const r = b.r * (0.35 + 0.65 * (1 - Math.pow(1 - b.t, 3)));
      const glow = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, r);
      glow.addColorStop(0, b.c + 'aa');
      glow.addColorStop(0.5, b.c + '40');
      glow.addColorStop(1, b.c + '00');
      g.globalAlpha = b.a * Math.pow(1 - b.t, 1.5);
      g.fillStyle = glow;
      g.fillRect(b.x - r, b.y - r, r * 2, r * 2);
    }

    // ripples keep the rounded shape of the tile they leave
    rings = rings.filter((r) => (r.t += dt / r.life) < 1);
    for (const r of rings) {
      if (r.t < 0) continue;
      const k = 1 - Math.pow(1 - r.t, 3);
      const s = r.s + r.grow * k;
      g.globalAlpha = r.a * (1 - r.t);
      g.strokeStyle = r.c;
      g.lineWidth = Math.max(0.5, r.lw * (1 - r.t));
      g.beginPath();
      g.roundRect(r.x - s / 2, r.y - s / 2, s, s, r.s * 0.15 + (s - r.s) * 0.4);
      g.stroke();
    }

    bits = bits.filter((b) => (b.t += dt / b.life) < 1);
    for (const b of bits) {
      if (b.t < 0) continue;
      const slow = Math.exp(-b.drag * dt);
      b.vx *= slow;
      b.vy = b.vy * slow + b.pull * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.turn += b.spin * dt;
      const size = b.size * (1 - b.t * b.t);
      g.globalAlpha = Math.min(1, (1 - b.t) * 1.8);
      g.fillStyle = b.c;
      g.save();
      g.translate(b.x, b.y);
      g.rotate(b.turn);
      if (b.flat) g.scale(1, Math.cos(b.turn * 2.3));
      g.beginPath();
      g.roundRect(-size / 2, -size / 2, size, size, size * b.round);
      g.fill();
      g.restore();
    }
    g.globalAlpha = 1;
    raf = bits.length || rings.length || blooms.length ? requestAnimationFrame(frame) : 0;
  }

  window.Fx2048 = {
    fit,
    get calm() { return calm.matches; },

    /** Two tiles joined: x, y is the middle of the tile on the stage, c its side, e the new power of two. */
    merge(x, y, c, e) {
      if (calm.matches) return;
      x += left;
      y += top;
      const col = tint(e);
      const big = Math.min(1, (e - 2) / 9); // 0 for a 4, 1 from 2048 up
      rings.push({ x, y, s: c, grow: c * (0.35 + big * 0.6), c: col, a: 0.8, lw: c * 0.07, t: 0, life: 0.5 + big * 0.25 });
      if (e >= 7) rings.push({ x, y, s: c, grow: c * (0.7 + big), c: col, a: 0.5, lw: c * 0.04, t: -0.18, life: 0.75 + big * 0.3 });
      if (e >= 5) blooms.push({ x, y, r: c * (0.9 + big * 1.3), c: col, a: 0.35 + big * 0.5, t: 0, life: 0.6 + big * 0.5 });
      // motes leave from the rim of the tile, then hang and drift up
      const n = Math.round(7 + big * 22);
      for (let i = 0; i < n; i++) {
        const a = ((i + Math.random() * 0.8) / n) * Math.PI * 2;
        const v = c * rnd(1.1, 2.4 + big * 2.2);
        bits.push({
          x: x + Math.cos(a) * c * 0.46, y: y + Math.sin(a) * c * 0.46,
          vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 4.6, pull: -c * 0.45,
          size: c * rnd(0.045, 0.1 + big * 0.03), round: 0.5, turn: 0, spin: 0,
          c: i % 4 === 3 ? '#ffffff' : col, t: 0, life: rnd(0.45, 0.8 + big * 0.5),
        });
      }
      run();
    },

    /** 2048: the colours of every tile so far drift over the board. */
    sunrise(x, y, c) {
      if (calm.matches) return;
      x += left;
      y += top;
      blooms.push({ x, y, r: Math.max(w, h) * 0.8, c: '#ffb629', a: 0.9, t: 0, life: 1.8 });
      for (let i = 0; i < 4; i++) rings.push({ x, y, s: c, grow: c * (2 + i), c: SUNRISE[6 - i], a: 0.7, lw: c * 0.06, t: -0.12 * i, life: 1.3 });
      for (let i = 0; i < 110; i++) {
        const a = Math.random() * Math.PI * 2, v = c * rnd(2, 10);
        bits.push({
          x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - c * 2.5, drag: 2.3, pull: c * 1.6,
          size: c * rnd(0.07, 0.14), round: 0.25, flat: true, turn: rnd(0, 6), spin: rnd(-4, 4),
          c: SUNRISE[i % SUNRISE.length], t: -rnd(0, 0.06), life: rnd(1.6, 3),
        });
      }
      run();
    },

    clear() {
      bits = [];
      rings = [];
      blooms = [];
      run();
    },
  };
})();
