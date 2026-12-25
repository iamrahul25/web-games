// Every sound is synthesised: filtered noise for paint, sine plinks for drops and scores.
let ctx, out, pourGain, pourBand, stirGain, stirBand;
export const audio = {
  on: true,
  unlock() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); out = ctx.createGain(); out.gain.value = this.on ? .8 : 0; out.connect(ctx.destination);
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = buf.getChannelData(0); let b = 0;
    for (let i = 0; i < d.length; i++) { b = b * .96 + (Math.random() * 2 - 1) * .2; d[i] = b; }
    const loop = (freq, q) => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; const g = ctx.createGain(); g.gain.value = 0; s.connect(f).connect(g).connect(out); s.start(); return [f, g]; };
    [pourBand, pourGain] = loop(420, 2.2); [stirBand, stirGain] = loop(260, 1.1);
  },
  set(on) { this.on = on; if (out) out.gain.setTargetAtTime(on ? .8 : 0, ctx.currentTime, .03); },
  pour(rate) { if (!ctx) return; const t = ctx.currentTime; pourGain.gain.setTargetAtTime(rate ? .1 + rate * .012 : 0, t, .06); pourBand.frequency.setTargetAtTime(330 + rate * 26 + Math.random() * 90, t, .05); },
  stir(speed) { if (!ctx) return; const t = ctx.currentTime; stirGain.gain.setTargetAtTime(Math.min(speed, 4) * .075, t, .08); stirBand.frequency.setTargetAtTime(180 + speed * 70, t, .08); },
  tone(f, len = .12, vol = .12, slide = 1, delay = 0) {
    if (!ctx) return; const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .02);
  },
  drop() { this.tone(300 + Math.random() * 60, .13, .16, 1.9, .3); },
  click() { this.tone(900, .04, .04, .7); },
  tick(k) { this.tone(420 + k * 5, .035, .035); },
  win(n) { [523, 659, 784, 1047].slice(0, n + 1).forEach((f, i) => this.tone(f, .5, .1, 1, i * .11)); },
};
