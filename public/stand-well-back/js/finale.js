// The end of every show: all of tonight's shells again, on the beat of a closing tune, and one long-exposure photograph.
export class Finale {
  constructor(stage, sound, shells, { tune = 'ode', score = 0, onTick = () => {}, onEnd = () => {} } = {}) {
    Object.assign(this, { stage, sound, score, onTick, onEnd }); this.t = 0; this.i = 0; this.over = false; this.shown = 0;
    const real = shells.filter((s) => s.stars.length), list = (real.length ? real : [{ stars: ['white'], fx: [], cal: 3, type: 'squib', value: 0 }]).slice().sort((a, b) => a.value - b.value);
    const long = list.length >= 9, m = this.m = sound.finale(tune, long), q = this.q = [], n = list.length, beat = m.beat, half = m.bars / 2; let k = 0;
    const next = () => list[k++ % n], put = (t, shell, o = {}) => q.push({ t, shell, ...o });
    for (let b = 0; b < m.bars; b++) {
      const at = m.first + b * 4 * beat, side = b % 2 ? 1 : -1;
      if (b < half) { put(at, next(), { x: side * 0.35 }); if (n > 4) put(at + 2 * beat, next(), { x: -side * 0.6, lift: 0.35, k: 0.72 }); }
      else if (b < m.bars - 1) { put(at, next(), { x: side * 0.6 }); put(at + beat, next(), { x: 0, lift: 0.5, k: 0.7 }); put(at + 2 * beat, next(), { x: -side * 0.6 }); if (n > 3) put(at + 3 * beat, next(), { x: side * 0.2, lift: 0.2, k: 0.65 }); }
      else for (let i = 0; i < 8; i++) put(at + i * beat * 0.5, next(), { x: -0.85 + (i / 7) * 1.7, lift: (i % 2) * 0.5, k: 0.62 });
    }
    // The last chord: the best shell of the night, dead centre, with the rest around it
    put(m.end, list[n - 1], { x: 0, k: 1.2, best: true }); for (const x of [-0.8, 0.8, -0.45, 0.45]) put(m.end + 0.12 + Math.abs(x) * 0.2, next(), { x, lift: -0.25 + (Math.abs(x) < 0.6 ? 0.9 : 0), k: 0.75 });
    q.sort((a, b) => a.t - b.t); for (const s of q) s.spot = this.#spot(s);
    this.rises = q.map((s) => ({ ...s, t: s.t - 0.95 })).sort((a, b) => a.t - b.t); this.r = 0; this.total = q.length;
    this.photo = document.createElement('canvas'); const w = stage.w, h = stage.h, tall = w / h < 0.95; this.photo.width = tall ? 480 : 720; this.photo.height = tall ? 600 : 480; this.pg = this.photo.getContext('2d'); this.frame = 0;
  }
  #spot(s) { const p = this.stage.skySpot(s.shell.cal, s.x, s.lift || 0); p.R *= s.k || 0.95; return p; }
  update(dt) {
    if (this.over) return; this.t += dt; const { stage, sound, q, m } = this;
    while (this.r < this.rises.length && this.rises[this.r].t <= this.t) { const s = this.rises[this.r++], from = stage.table.toWorld(4 + Math.random() * 12, 20, 0); if (s.t > 0) stage.rise(from, s.spot.pos, 0.95, stage.colorOf(s.shell), 0.7); }
    while (this.i < q.length && q[this.i].t <= this.t) {
      const s = q[this.i++]; stage.burst(s.shell, s.spot, { dense: s.best ? 1 : 0.55, light: s.best ? 0.7 : 0.38, flash: false }); sound.play('burst', { cal: s.best ? 12 : s.shell.cal, fx: s.best ? s.shell.fx : [], g: s.best ? 1.1 : 0.5, t: 0 });
      if (s.best) { sound.crowdVoice(1, 1); sound.cheer(1, 5); stage.harbour.cheer(2.4); this.onTick(this.score, true); } else { this.shown = Math.round((this.score * this.i) / this.total / 10) * 10; this.onTick(this.shown, false); if (this.i % 6 === 0) { sound.crowdVoice(1, 0.5); stage.harbour.cheer(1); } }
    }
    if (this.t > m.end + 3.4) this.end();
  }
  // Called right after the frame is drawn. Keeps the brightest value each pixel has had, as an open shutter would.
  expose() {
    // The shutter closes for the white flash at the start of each burst, which would otherwise burn out the middle
    const s = this.t - this.m.end; if (this.over || s < -3 * this.m.beat || s > 1.7 || (s >= 0 && s < 0.42) || (s < 0 && this.t - (this.q[this.i - 1]?.t ?? 0) < 0.1) || this.frame++ % 3) return;
    const { photo: p, pg: g, stage } = this, c = stage.canvas, a = p.width / p.height, sw = Math.min(c.width, c.height * a), sh = sw / a; g.globalCompositeOperation = this.shot ? 'lighten' : 'source-over'; this.shot = true;
    g.drawImage(c, (c.width - sw) / 2, Math.max(0, (c.height - sh) * 0.75), sw, sh, 0, 0, p.width, p.height);
  }
  skip() { if (this.over) return; if (!this.shot || this.t < this.m.end) { this.sound.endFinale(); if (this.t < this.m.end - 0.2) { this.t = this.m.end - 0.05; this.i = this.q.findIndex((s) => s.best); this.r = this.rises.length; this.m.end = Math.min(this.m.end, this.t + 0.05); return; } } this.end(); }
  end() { if (this.over) return; this.over = true; this.sound.endFinale(1.2); this.onEnd(this.shot ? this.photo : null); }
}
