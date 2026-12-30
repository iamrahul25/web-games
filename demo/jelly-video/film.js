// Runs inside the game's own page (stage.mjs puts it there): plays a scene of cut.mjs step by step and paints each picture, 1080x1920.
(() => {
  const PW = 1080, PH = 1920, FPS = 60, cv = document.createElement("canvas"); cv.width = PW; cv.height = PH; const g = cv.getContext("2d", { alpha: false });
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), prog = (t, a, d) => clamp((t - a) / d), mix = (a, b, k) => a + (b - a) * k, io = (p) => p * p * p * (10 - 15 * p + 6 * p * p), out3 = (p) => 1 - (1 - p) ** 3;
  // the game drawn large: 100 pixels a cell, the jar in the middle of a room of 1500x2667
  const lay = () => { U = 100; DPR = 1; OX = 300; OY = 640; glc.width = 900; glc.height = 1800; fr.width = 1090; fr.height = 2055; fx.width = st.width = 1500; fx.height = st.height = 2667; drawStage(); };
  window.resize = lay; const mini0 = mini; mini = (...a) => { const s = LUCK.get(); mini0(...a); LUCK.set(s); };
  let log = null, now = 0; for (const k of ["move", "turn", "thud", "join", "charge", "burst", "shake", "ready", "up", "over", "warn"]) Snd[k] = (...a) => { log?.push([+now.toFixed(4), k, ...a]); }; Snd.init = Snd.tick = Snd.set = Snd.level = () => {};
  const key = (list, t) => { let a = list[0]; for (const b of list) { if (b[0] > t) { const p = io((t - a[0]) / (b[0] - a[0])); return a.map((v, i) => mix(v, b[i], p)); } a = b; } return a; };

  // words: every word drops in and wobbles like the jelly
  function say(text, t, from, to, { y = 236, size = 104, color = "#fff", hot = "#ffd23e", rot = -.02, step = .06 } = {}) {
    if (t < from || t > to) return; const leave = prog(t, to - .1, .1); g.save(); g.translate(540, y); g.rotate(rot); g.globalAlpha = 1 - leave; g.font = `400 ${size}px "Bagel Fat One"`; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.lineJoin = "round"; let n = 0;
    text.split("\n").forEach((line, row) => { const words = line.split(" "), gap = size * .25, ws = words.map((w) => g.measureText(w.replaceAll("*", "")).width), all = ws.reduce((a, b) => a + b) + gap * (words.length - 1), fit = Math.min(1, 960 / all); let x = -all / 2; g.save(); g.scale(fit, fit);
      let on = false; words.forEach((w, i) => { if (w.startsWith("*")) on = true; const lit = on; if (w.endsWith("*")) on = false; const p = t - from + .07 - n++ * step; if (p > 0) { const e = Math.min(1, p / .11), wob = Math.exp(-p * 6.5) * Math.sin(p * 30) * .28, word = w.replaceAll("*", ""); g.save(); g.translate(x + ws[i] / 2, row * size * 1.02 / fit); g.scale(e * (1 + wob), e * (1 - wob));
          g.shadowColor = "rgba(20,0,12,.55)"; g.shadowBlur = 22; g.shadowOffsetY = 10; g.lineWidth = size * .2; g.strokeStyle = "#5a0a2c"; g.strokeText(word, 0, 0); g.shadowColor = "transparent"; g.fillStyle = lit ? hot : color; g.fillText(word, 0, 0); g.restore(); } x += ws[i] + gap; }); g.restore(); });
    g.restore();
  }
  const shade = (y0, y1, a) => { const G = g.createLinearGradient(0, y0, 0, y1); G.addColorStop(0, `rgba(24,3,14,${a})`); G.addColorStop(1, "rgba(24,3,14,0)"); g.fillStyle = G; g.fillRect(0, Math.min(y0, y1), PW, Math.abs(y1 - y0)); };

  let S, me, T;
  /** A new run that owes nothing to the one before it, so a seed plays the same every time. */
  function fresh(seed, big, player) { LUCK.set(seed); start(); LUCK.set(seed); reset(); slow = 1; time = 0; uid = 1; quake = happy = warnT = 0; sinceLock = 9; P.mu = .2; sub = 9; touch.fill(0); me = window.__me ??= (0, eval)(player); me.reset(seed); me.o.big = big; me.o.auto = true; }
  /** Plays the run up to the scene's start. */
  function begin(scene) {
    S = scene; lit = null; showFaces = !!S.faces; log = null; lay(); fresh(S.seed, S.big, S.player);
    for (let i = 0; i < Math.round(S.from * 60); i++) { me.tick(1 / 60); step(1 / 60); } log = []; T = 0; now = 0;
  }
  function advance() {
    const k = Math.max(1, Math.round(key(S.speed, T)[1] * 9)), dt = k / 540; now = T; sub = k;
    for (const a of S.acts ?? []) if (!a.done && T >= a[0]) { a.done = 1; if (a[1] === "shake") { me.o.auto = false; shakeJar(); } if (a[1] === "auto") me.o.auto = true; if (a[1] === "hands off") me.o.auto = false; }
    me.tick(dt); step(dt); T += 1 / FPS;
  }
  function world(t) {
    show(); const [, z, cx, cy] = key(S.cam, t), q = quake > .02 ? quake : 0; let x = OX + cx * 100, y = OY + cy * 100; const hw = 540 / z, up = 1000 / z, dn = 920 / z; x = clamp(x, hw, Math.max(hw, 1500 - hw)); y = clamp(y, up, Math.max(up, 2667 - dn));
    g.setTransform(z, 0, 0, z, 540 - x * z, 1000 - y * z); g.drawImage(st, 0, 0); const jx = Math.sin(time * 71) * q * 13, jy = Math.cos(time * 83) * q * 16; g.translate(jx, jy); g.drawImage(glc, OX, OY); g.drawImage(fr, OX - MX * 100, OY - MT * 100); g.drawImage(fx, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0);
  }
  /** Paints picture i of the scene (the game must be there). */
  function paintAt(i) {
    const t = i / FPS; g.globalAlpha = 1; g.imageSmoothingQuality = "high"; world(t); shade(0, 560, .62); if (S.mark) mark(t);
    for (const [text, a, b, o] of S.words) say(text, t, a, b, o);
    if (S.id === "title") title(t); if (t < .1 && !S.soft) { g.fillStyle = `rgba(255,240,230,${.32 * (1 - t / .1)})`; g.fillRect(0, 0, PW, PH); }
  }
  // wall to wall: an arrow that opens across the jar while the mass lights up
  let lit = null;
  function mark(t) {
    if (charge && !lit) lit = { t, y: Math.min(...charge.list.flatMap((b) => Array.from(Y.subarray(b.start, b.start + b.n)))) }; if (!lit) return;
    const p = out3(prog(t, lit.t, .28)), a = 1 - prog(t, lit.t + .95, .2); if (a <= 0 || p < .15) return; const [, z, cx, cy] = key(S.cam, t), y = 1000 + (OY + (lit.y - 1.1) * 100 - (OY + cy * 100)) * z, w = 4.5 * 100 * z * p - 8;
    g.save(); g.globalAlpha = a; g.translate(540, y); g.lineCap = g.lineJoin = "round"; for (const [c, l] of [["#5a0a2c", 34], ["#ffd23e", 16]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(-w, 0); g.lineTo(w, 0); for (const s of [-1, 1]) { g.moveTo(s * (w - 38), -36); g.lineTo(s * w, 0); g.lineTo(s * (w - 38), 36); } g.stroke(); } g.restore();
  }
  // the game's name: jelly letters that drop in one after another, wobble, and burst into beads at the end
  const NAME = ["JELLY", "STACK"], PAL = [0, 1, 2, 3, 0, 2, 3, 0, 1, 2], POP = 1.86, glyphs = [];
  function glyph(ch, c) {
    const o = new OffscreenCanvas(420, 460), q = o.getContext("2d"), col = COL[c], F1 = '400 330px "Bagel Fat One"'; q.font = F1; q.textAlign = "center"; q.lineJoin = "round"; const x = 210, y = 345;
    q.shadowColor = "rgba(0,0,0,.5)"; q.shadowBlur = 26; q.shadowOffsetY = 16; q.strokeStyle = `color-mix(in srgb,${col},#1a0010 62%)`; q.lineWidth = 34; q.strokeText(ch, x, y); q.shadowColor = "transparent";
    const m = new OffscreenCanvas(420, 460), k = m.getContext("2d"); k.font = F1; k.textAlign = "center"; k.lineJoin = "round"; k.lineWidth = 8; k.fillStyle = k.strokeStyle = "#fff"; k.fillText(ch, x, y); k.strokeText(ch, x, y); k.globalCompositeOperation = "source-atop";
    const G = k.createLinearGradient(0, 90, 0, 350); G.addColorStop(0, `color-mix(in srgb,${col},#fff 38%)`); G.addColorStop(.4, col); G.addColorStop(1, `color-mix(in srgb,${col},#300010 34%)`); k.fillStyle = G; k.fillRect(0, 0, 420, 460);
    // light through the lower edge, and the bright rim along the top left
    k.save(); k.filter = "blur(7px)"; k.lineWidth = 14; k.strokeStyle = `color-mix(in srgb,${col},#fff 55%)`; k.strokeText(ch, x - 5, y - 9); k.restore(); k.save(); k.filter = "blur(2px)"; k.globalAlpha = .9; k.beginPath(); k.rect(0, 0, 420, 215); k.clip(); k.lineWidth = 7; k.strokeStyle = "#fff"; k.strokeText(ch, x + 13, y + 17); k.restore();
    k.save(); k.filter = "blur(9px)"; k.lineWidth = 16; k.strokeStyle = `color-mix(in srgb,${col},#200010 55%)`; k.strokeText(ch, x + 4, y + 9); k.restore(); q.drawImage(m, 0, 0); return o;
  }
  function title(t) {
    g.fillStyle = `rgba(28,3,16,${.72 * prog(t, 0, .2)})`; g.fillRect(0, 0, PW, PH); if (!glyphs.length) [...NAME.join("")].forEach((c, i) => glyphs.push(glyph(c, PAL[i])));
    g.font = '400 330px "Bagel Fat One"'; let n = 0; NAME.forEach((word, row) => { const ws = [...word].map((c) => g.measureText(c).width + 10), all = ws.reduce((a, b) => a + b), fit = Math.min(1.02, 985 / all); let x = 540 - all * fit / 2; for (let i = 0; i < word.length; i++, n++) {
      const land = .16 + n * .07, y1 = 830 + row * 330, p = prog(t, land - .16, .16), cx = x + ws[i] * fit / 2; x += ws[i] * fit; if (p <= 0) continue;
      if (t < POP) { const y = mix(-300, y1, p * p), u = t - land, wob = u > 0 ? Math.exp(-u * 5) * Math.sin(u * 27) * .3 : -.12, breathe = u > .6 ? .018 * Math.sin(t * 9 + n) : 0, grow = 1 + .16 * prog(t, POP - .2, .2) ** 2; g.save(); g.translate(cx, y); g.scale(fit * grow * (1 + wob + breathe), fit * grow * (1 - wob - breathe)); g.drawImage(glyphs[n], -210, -345); g.restore(); }
      else { const u = t - POP; for (let k = 0; k < 16; k++) { const a = k * 2.399 + n, v = 260 + (k * 137 + n * 71) % 900, r = 14 + (k * 7 + n * 3) % 26, px = cx + Math.cos(a) * v * u * 2.2 + (cx - 540) * u * 1.6, py = y1 - 120 + Math.sin(a) * v * u * 2 - 260 * u + 1500 * u * u; g.drawImage(bead[PAL[n]], px - r, py - r, r * 2, r * 2); } } } });
    if (t > .95 && t < POP) { const p = prog(t, .95, .2), s = 1 + Math.exp(-(t - .95) * 7) * Math.sin((t - .95) * 28) * .25; g.save(); g.globalAlpha = p; g.translate(540, 1330); g.scale(p * s, p * (2 - s)); g.font = "700 62px Fredoka"; g.textAlign = "center"; g.textBaseline = "middle"; const q = "Free jelly block puzzle", w = g.measureText(q).width / 2 + 48; g.fillStyle = "#ffd23e"; g.beginPath(); g.roundRect(-w, -58, w * 2, 116, 58); g.fill(); g.fillStyle = "#4a1200"; g.fillText(q, 0, 4); g.restore(); }
    if (t > POP) { g.fillStyle = `rgba(255,255,255,${.85 * prog(t, POP + .08, .16)})`; g.fillRect(0, 0, PW, PH); }
  }
  window.__film = {
    /** Plays a run without painting and tells its bursts: [second, pieces, combo, free rows on top, level, longest time overfull before it]. shake: also try the shake when a color almost reaches both walls. */
    async scout(seed, big, secs, player, shake) {
      showFaces = false; fresh(seed, big, player); const out = []; let was = 0, d = 0, i = 0, at = 0, skip = 0, full = 0;
      for (; i < secs * 60 && mode === "play"; i++) { const n = charge?.list.length, sky = skyline(); me.tick(1 / 60); step(1 / 60); const t = +(i / 60).toFixed(2); d = Math.max(d, danger); if (juice >= 1 && !full) full = t;
        if (shake && juice >= 1 && !charge && !at && A && A.y > .8 && i > skip && cl.some((c) => c.list.length > 4 && c.x1 - c.x0 > 7.2 && c.x1 - c.x0 < 8.75)) { at = t; out.push("shake " + t + " rows free " + sky.toFixed(1)); me.o.auto = false; shakeJar(); }
        if (at && t > at + 2.2) { me.o.auto = true; at = 0; skip = i + 60; }
        if (pops_ !== was) { was = pops_; out.push([t, n, combo, +sky.toFixed(1), level, +d.toFixed(1), ...(at ? ["BY SHAKE"] : [])]); d = 0; } }
      return { seed, big, t: +(i / 60).toFixed(1), score, full, over: mode !== "play", out };
    },
    /** dir: where the pictures go; only: just these seconds, small, for a look. */
    async shoot(scene, dir, only) {
      begin(scene); const N = Math.round(S.len * FPS), want = only?.map((s) => Math.round(s * FPS)), sent = [], bursts = []; let was = pops_;
      const small = only && new OffscreenCanvas(270, 480), sg = small?.getContext("2d");
      for (let i = 0; i < N; i++) { advance(); if (pops_ !== was) { was = pops_; bursts.push([+(i / FPS).toFixed(2), combo]); } if (want && !want.includes(i)) continue; paintAt(i); let body; if (small) { sg.imageSmoothingQuality = "high"; sg.drawImage(cv, 0, 0, 270, 480); body = await small.convertToBlob({ type: "image/jpeg", quality: .9 }); } else body = await new Promise((r) => cv.toBlob(r, "image/jpeg", .95));
        sent.push(fetch(`/${dir}/${String(i).padStart(4, "0")}.jpg`, { method: "POST", body })); if (sent.length > 6) await sent.shift(); }
      await Promise.all(sent); return { log, bursts, mode, level, danger, score };
    },
  };
  lay(); Promise.all([document.fonts.load('400 90px "Bagel Fat One"'), document.fonts.load("700 40px Fredoka")]).then(() => { lay(); window.ready = true; });
})();
