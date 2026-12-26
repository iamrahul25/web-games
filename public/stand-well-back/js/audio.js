// All sound, made live. Hits are tuned to whatever chord the band is on, so playing well sounds good.
import { TUNES, MARCH, beats, step } from './tunes.js';

const hz = (m) => 440 * 2 ** ((m - 69) / 12), rnd = (a, b) => a + Math.random() * (b - a);

export class Sound {
  constructor(opt) { this.opt = opt; this.level = 1; this.chord = MARCH.chords[0]; this.last = {}; this.playing = false; this.hot = false; }

  // Browsers only allow sound after a tap or key press.
  wake() {
    if (this.c) { if (this.c.state === 'suspended') this.c.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const c = this.c = new C({ latencyHint: 'interactive' });
    this.out = c.createGain(); const lim = c.createDynamicsCompressor(); lim.threshold.value = -12; lim.ratio.value = 8; lim.attack.value = 0.003; lim.release.value = 0.18; this.out.connect(lim).connect(c.destination);
    this.sfx = c.createGain(); this.music = c.createGain(); this.folk = c.createGain(); this.wet = c.createGain(); this.wet.gain.value = 0.5;
    const rev = c.createConvolver(); rev.buffer = this.#echo(2.4); this.wet.connect(rev).connect(this.out);
    this.sfx.connect(this.out); this.folk.connect(this.out); this.folk.connect(this.wet); this.music.connect(this.out);
    this.noise = this.#make(2, () => Math.random() * 2 - 1); this.claps = this.#clapping();
    // The ball rolling: quiet noise whose loudness and brightness follow its speed
    const r = c.createBufferSource(); r.buffer = this.noise; r.loop = true; this.rollF = c.createBiquadFilter(); this.rollF.type = 'bandpass'; this.rollF.frequency.value = 300; this.rollF.Q.value = 0.8; this.rollG = c.createGain(); this.rollG.gain.value = 0; r.connect(this.rollF).connect(this.rollG).connect(this.sfx); r.start();
    this.apply();
  }
  apply() { if (!this.c) return; const o = this.opt, t = this.c.currentTime, set = (g, v) => g.gain.setTargetAtTime(v, t, 0.03); set(this.out, o.mute ? 0 : 0.9); set(this.sfx, o.sfx); set(this.folk, o.sfx * 0.9); set(this.music, o.music * 0.55); }
  #make(sec, f, rate = this.c.sampleRate) { const b = this.c.createBuffer(1, sec * rate, rate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = f(i / rate, i); return b; }
  #echo(sec) { const c = this.c, b = c.createBuffer(2, sec * c.sampleRate, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let lp = 0; for (let i = 0; i < d.length; i++) { const t = i / c.sampleRate, slap = [0.11, 0.19, 0.31, 0.47].reduce((a, s, k) => a + (Math.abs(t - s - ch * 0.013) < 0.012 ? 2.2 / (k + 1) : 0), 0); lp += (Math.random() * 2 - 1 - lp) * 0.35; d[i] = lp * (Math.exp(-t * 3.1) + slap * 0.5) * 0.5; } } return b; }
  #clapping() { const r = 22050, b = this.c.createBuffer(1, 3 * r, r), d = b.getChannelData(0); for (let k = 0; k < 900; k++) { const at = Math.floor(Math.random() * d.length), n = 90 + Math.random() * 120, g = 0.05 + Math.random() * 0.14; for (let i = 0; i < n; i++) d[(at + i) % d.length] += (Math.random() * 2 - 1) * g * Math.exp((-i / n) * 5); } return b; }

  // ---- building blocks -----------------------------------------------------------------------
  tone(f, { t = 0, len = 0.3, g = 0.2, type = 'sine', to, at = 0.003, out = this.sfx, wet = 0, detune = 0, lp } = {}) {
    const c = this.c, s = c.currentTime + t, o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + len); o.detune.value = detune;
    a.gain.setValueAtTime(0, s); a.gain.linearRampToValueAtTime(g, s + at); a.gain.exponentialRampToValueAtTime(0.0004, s + len);
    let e = o; if (lp) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.setValueAtTime(lp, s); q.frequency.exponentialRampToValueAtTime(Math.max(120, lp * 0.35), s + len); o.connect(q); e = q; }
    e.connect(a).connect(out); if (wet) { const w = c.createGain(); w.gain.value = wet; a.connect(w).connect(this.wet); } o.start(s); o.stop(s + len + 0.03); return o;
  }
  hiss({ t = 0, len = 0.1, g = 0.2, type = 'bandpass', f = 1000, to, q = 1, at = 0.002, out = this.sfx, wet = 0 } = {}) {
    const c = this.c, s = c.currentTime + t, n = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); n.buffer = this.noise; n.loop = true; b.type = type; b.frequency.setValueAtTime(f, s); if (to) b.frequency.exponentialRampToValueAtTime(to, s + len); b.Q.value = q;
    a.gain.setValueAtTime(0, s); a.gain.linearRampToValueAtTime(g, s + at); a.gain.exponentialRampToValueAtTime(0.0004, s + len); n.connect(b).connect(a).connect(out); if (wet) { const w = c.createGain(); w.gain.value = wet; a.connect(w).connect(this.wet); } n.start(s, Math.random()); n.stop(s + len + 0.03);
  }
  bell(m, { t = 0, g = 0.14, len = 0.9, wet = 0.25 } = {}) { const f = hz(m); this.tone(f, { t, g, len, wet }); this.tone(f * 2.76, { t, g: g * 0.38, len: len * 0.4 }); this.tone(f * 5.4, { t, g: g * 0.16, len: len * 0.16 }); }
  // Chord tones counted upwards: 0 is the root in the octave above middle C.
  note(i) { const c = this.chord[1].map((x) => 72 + ((x - 60) % 12 + 12) % 12).sort((a, b) => a - b); return c[i % 3] + 12 * Math.floor(i / 3); }
  often(k, gap) { const t = this.c.currentTime; if (t - (this.last[k] || -9) < gap) return false; this.last[k] = t; return true; }

  // ---- the table -----------------------------------------------------------------------------
  play(name, o = {}) { if (this.c && !this.opt.mute && this.c.state === 'running') this[`$${name}`]?.(o); }
  $flip() { this.hiss({ len: 0.035, g: 0.32, type: 'lowpass', f: 1500 }); this.tone(120, { len: 0.06, g: 0.28, to: 62 }); }
  $unflip() { this.hiss({ len: 0.025, g: 0.1, type: 'lowpass', f: 900 }); }
  $bumper({ id = 0 }) { this.tone([172, 208, 236][id], { len: 0.16, g: 0.5, to: 58 }); this.hiss({ len: 0.05, g: 0.35, f: 2600, q: 0.6 }); this.bell(this.note(id + 1), { g: 0.075, len: 0.35 }); }
  $sling() { if (!this.often('sling', 0.03)) return; this.hiss({ len: 0.09, g: 0.4, type: 'highpass', f: 1500 }); this.tone(210, { len: 0.07, g: 0.25, to: 110, type: 'triangle' }); }
  $knock({ kind, v }) { if (!this.often('knock', 0.035)) return; const g = Math.min(0.4, v * 0.0068); if (kind === 'wire' || kind === 'gate') { this.tone(rnd(2300, 2700), { len: 0.07, g: g * 0.35 }); this.tone(rnd(3700, 4100), { len: 0.05, g: g * 0.25 }); } else if (kind === 'rubber') this.tone(150, { len: 0.06, g: g * 1.1, to: 90 }); else { this.hiss({ len: 0.03, g, f: rnd(700, 1000), q: 1.6 }); this.tone(rnd(300, 340), { len: 0.04, g: g * 0.6, to: 200, type: 'triangle' }); } }
  $click({ v }) { const g = Math.min(0.22, v * 0.005); this.tone(3100, { len: 0.03, g }); this.tone(4700, { len: 0.02, g: g * 0.6 }); }
  $star({ n = 1 }) { this.bell(this.note(n - 1), { g: 0.2, len: 1.1 }); this.bell(this.note(n - 1) + 12, { t: 0.045, g: 0.07, len: 0.5 }); this.hiss({ len: 0.05, g: 0.16, f: 1900 }); if (n === 5) [0, 1, 2, 3, 4].forEach((i) => this.bell(this.note(i), { t: 0.09 + i * 0.055, g: 0.1 })); }
  $pushed() { this.tone(hz(this.note(0)), { len: 0.2, g: 0.07, to: hz(this.note(0) - 7), type: 'triangle' }); }
  $spin({ w = 20 }) { if (this.often('spin', 0.028)) { this.hiss({ len: 0.018, g: 0.4, f: 1800 + Math.min(40, Math.abs(w)) * 70, q: 4 }); this.tone(hz(this.note(Math.floor(Math.abs(w) / 9)) + 12), { len: 0.06, g: 0.06 }); } }
  $lane() { this.bell(this.note(2) + 12, { g: 0.08, len: 0.4 }); }
  $lanes() { [0, 2, 4, 6].forEach((i, k) => this.bell(this.note(i), { t: k * 0.06, g: 0.13 })); }
  $ramp({ n = 1 }) { for (let i = 0; i < 7; i++) this.bell(this.note(i + Math.min(4, n - 1)), { t: i * 0.05, g: 0.06 + n * 0.012, len: 0.5 }); this.hiss({ len: 0.5, g: 0.1, f: 700, to: 3200, q: 2 }); }
  $rail() { this.hiss({ len: 0.12, g: 0.07, f: 3800, q: 5 }); }
  $effect() { [2, 4, 3, 5].forEach((i, k) => this.bell(this.note(i) + 12, { t: k * 0.07, g: 0.07, len: 0.6 })); }
  $bank() { [0, 1, 2, 3].forEach((i, k) => this.bell(this.note(i), { t: k * 0.045, g: 0.14 })); this.tone(90, { len: 0.2, g: 0.3, to: 45 }); }
  $calibre({ inch }) { this.tone(hz(48 + inch), { len: 0.2, g: 0.16, type: 'triangle', to: hz(55 + inch) }); }
  $skill() { [0, 2, 3, 4, 5, 6].forEach((i, k) => this.bell(this.note(i), { t: k * 0.06, g: 0.15 })); this.cheer(0.5); }
  $plunge({ power }) { this.hiss({ len: 0.2, g: 0.35, type: 'lowpass', f: 700 + power * 900 }); this.tone(80, { len: 0.18, g: 0.4, to: 170 }); }
  $ball() { this.hiss({ len: 0.05, g: 0.2, f: 500 }); this.tone(230, { len: 0.09, g: 0.12, to: 180, type: 'triangle' }); }
  $saved() { [0, 1, 3].forEach((i, k) => this.tone(hz(this.note(i)), { t: k * 0.07, len: 0.16, g: 0.12, type: 'triangle' })); }
  $kick() { this.tone(110, { len: 0.22, g: 0.5, to: 48 }); this.hiss({ len: 0.16, g: 0.3, type: 'lowpass', f: 900 }); }
  $loaded() { [0, 3].forEach((i, k) => this.bell(this.note(i), { t: k * 0.08, g: 0.16 })); }
  $nudge() { this.hiss({ len: 0.1, g: 0.35, type: 'lowpass', f: 280 }); this.tone(65, { len: 0.12, g: 0.35 }); }
  $tilt() { this.tone(98, { len: 1, g: 0.25, type: 'sawtooth', lp: 700 }); this.tone(92, { len: 1, g: 0.25, type: 'sawtooth', lp: 700 }); }
  $ui() { this.bell(79, { g: 0.07, len: 0.25, wet: 0 }); }
  $pick() { [0, 2, 4].forEach((i, k) => this.bell(this.note(i), { t: k * 0.05, g: 0.1 })); }
  $stamp() { this.tone(130, { len: 0.12, g: 0.4, to: 60 }); this.bell(86, { t: 0.03, g: 0.1 }); }
  $lost({ spoiled }) {   // a damp squib, then the tuba shakes its head
    if (spoiled) { this.hiss({ len: 0.7, g: 0.16, type: 'highpass', f: 5000, to: 1800 }); }
    [50, 49, 48, 41].forEach((m, i) => this.tone(hz(m), { t: 0.12 + i * 0.19, len: i === 3 ? 0.7 : 0.2, g: 0.24, type: 'sawtooth', lp: 620, at: 0.02 })); this.crowdVoice(-1, 0.3);
  }

  // ---- fireworks -----------------------------------------------------------------------------
  $launch({ T = 1.25, quick }) { const g = quick ? 0.6 : 1; this.hiss({ len: 0.2, g: 0.5 * g, type: 'lowpass', f: 800, wet: 0.4 }); this.tone(95, { len: 0.3, g: 0.75 * g, to: 38, wet: 0.3 }); this.#whistle(T - 0.08, 0.055 * g, rnd(700, 950)); }
  #whistle(T, g, f) { const c = this.c, s = c.currentTime + 0.06, o = c.createOscillator(), v = c.createOscillator(), vg = c.createGain(), a = c.createGain(); o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(f * 2.5, s + T); v.frequency.value = 23; vg.gain.value = 26; v.connect(vg).connect(o.frequency); a.gain.setValueAtTime(0, s); a.gain.linearRampToValueAtTime(g, s + 0.12); a.gain.setValueAtTime(g, s + T * 0.7); a.gain.linearRampToValueAtTime(0, s + T); o.connect(a).connect(this.sfx); a.connect(this.wet); o.start(s); v.start(s); o.stop(s + T); v.stop(s + T); this.hiss({ t: 0.06, len: T, g: g * 0.9, type: 'highpass', f: 5200 }); }
  $burst({ cal = 4, fx = [], g = 1, t = 0.07 }) {
    const k = (cal - 3) / 9, G = g * (0.62 + k * 0.38);
    this.tone(104 - k * 34, { t, len: 0.75 + k * 0.7, g: 0.95 * G, to: 27, wet: 0.55 }); this.tone(190, { t, len: 0.14, g: 0.4 * G, to: 60, type: 'triangle' });
    this.hiss({ t, len: 0.5 + k * 0.8, g: 0.75 * G, type: 'lowpass', f: 1500 + k * 700, to: 130, q: 0.4, wet: 0.7 }); this.hiss({ t, len: 0.06, g: 0.4 * G, type: 'highpass', f: 2200 });
    this.hiss({ t: t + 0.12, len: 1.2, g: 0.05 * G, type: 'highpass', f: 6500 });
    if (fx.includes('willow')) this.hiss({ t: t + 0.3, len: 2.6, g: 0.08 * G, type: 'highpass', f: 4200, at: 0.5 });
    if (fx.includes('crackle')) for (let i = 0; i < 26; i++) this.hiss({ t: t + 1.05 + Math.random() * 1.35, len: 0.025, g: rnd(0.08, 0.3) * G, f: rnd(1700, 4200), q: 1.5, wet: 0.2 });
    if (fx.includes('split')) this.hiss({ t: t + 0.55, len: 0.12, g: 0.25 * G, f: 2400, wet: 0.4 });
  }
  $pop({ g = 0.5 }) { if (this.often('pop', 0.05)) this.$burst({ cal: 3, g, t: 0 }); }

  // ---- the crowd -----------------------------------------------------------------------------
  // shape 1: a rising "ooh" that opens to "aah"; -1: a falling "aww". size 0..1.
  crowdVoice(shape, size) {
    if (!this.c || this.opt.mute) return; const c = this.c, s = c.currentTime + 0.1, len = shape > 0 ? 1.15 + size * 0.7 : 0.9, n = 5 + Math.round(size * 7), bus = c.createGain(); bus.gain.setValueAtTime(0, s); const loud = 0.38 + size * 0.55; bus.gain.linearRampToValueAtTime(loud, s + 0.22); bus.gain.setValueAtTime(loud, s + len * 0.55); bus.gain.linearRampToValueAtTime(0, s + len);
    const oo = [330, 760], ah = [740, 1180], [from, to] = shape > 0 ? [oo, ah] : [ah, oo];
    [0, 1].forEach((i) => { const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 5; f.frequency.setValueAtTime(from[i], s); f.frequency.linearRampToValueAtTime(shape > 0 && size < 0.45 ? from[i] * 1.12 : to[i], s + len * 0.75); bus.connect(f).connect(this.folk); });
    for (let i = 0; i < n; i++) { const o = c.createOscillator(), a = c.createGain(), b = rnd(125, 320) * (i % 3 ? 1 : 1.5), d = rnd(0, 0.16); o.type = 'sawtooth'; o.frequency.setValueAtTime(b, s + d); o.frequency.linearRampToValueAtTime(b * (shape > 0 ? 1.32 : 1.05), s + len * 0.35); o.frequency.linearRampToValueAtTime(b * (shape > 0 ? 1.1 : 0.72), s + len); a.gain.value = 0.5 / Math.sqrt(n); o.connect(a).connect(bus); o.start(s + d); o.stop(s + len + 0.05); }
  }
  cheer(size, len = 1.8 + size * 1.6) {
    if (!this.c || this.opt.mute) return; const c = this.c, s = c.currentTime + 0.25, n = c.createBufferSource(), a = c.createGain(), f = c.createBiquadFilter(); n.buffer = this.claps; n.loop = true; n.playbackRate.value = rnd(0.9, 1.1); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 0.5; const g = 1.3 + size * 3.2; a.gain.setValueAtTime(0, s); a.gain.linearRampToValueAtTime(g, s + 0.3); a.gain.setValueAtTime(g, s + len * 0.4); a.gain.exponentialRampToValueAtTime(0.001, s + len); n.connect(f).connect(a).connect(this.folk); n.start(s, Math.random() * 2); n.stop(s + len);
    if (size > 0.45) for (let i = 0; i < 2 + size * 4; i++) { const t = rnd(0.2, len * 0.5), b = rnd(500, 900); this.tone(b, { t: 0.2 + t, len: 0.45, g: 0.045, to: b * 1.7, type: 'triangle', out: this.folk }); }
  }

  roll(speed, rail) { if (!this.c) return; const t = this.c.currentTime; this.rollG.gain.setTargetAtTime(this.opt.mute ? 0 : Math.min(0.1, speed * 0.0011) * (rail ? 0.8 : 1), t, 0.04); this.rollF.frequency.setTargetAtTime(rail ? 2300 : 170 + speed * 5, t, 0.04); }

  // ---- the band ------------------------------------------------------------------------------
  brass(m, t, len, g, out) { const c = this.c, s = c.currentTime + t, a = c.createGain(), f = c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(500, s); f.frequency.linearRampToValueAtTime(2300 + g * 5000, s + 0.06); f.frequency.linearRampToValueAtTime(1300, s + len); a.gain.setValueAtTime(0, s); a.gain.linearRampToValueAtTime(g, s + 0.035); a.gain.setValueAtTime(g * 0.85, s + Math.max(0.05, len - 0.07)); a.gain.linearRampToValueAtTime(0, s + len); for (const d of [-7, 6]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = d; o.connect(f); o.start(s); o.stop(s + len + 0.02); } f.connect(a).connect(out); a.connect(this.wetMusic || (this.wetMusic = (() => { const w = c.createGain(); w.gain.value = 0.22; w.connect(this.wet); return w; })())); }
  tuba(m, t, len, g, out) { this.tone(hz(m), { t, len, g, type: 'triangle', at: 0.015, out }); this.tone(hz(m), { t, len: len * 0.8, g: g * 0.35, type: 'sawtooth', lp: 420, at: 0.015, out }); }
  snare(t, g, out) { this.hiss({ t, len: 0.11, g, type: 'highpass', f: 1900, out }); this.tone(190, { t, len: 0.06, g: g * 0.6, to: 130, out }); }

  start() { if (!this.c || this.playing) return; this.playing = true; this.slot = 0; this.next = this.c.currentTime + 0.08; clearInterval(this.timer); this.timer = setInterval(() => this.#march(), 60); }
  stop() { this.playing = false; clearInterval(this.timer); }
  #march() {   // keeps a quarter second of notes queued
    if (!this.playing || this.c.state !== 'running') return; const c = this.c; if (this.next < c.currentTime - 0.3) this.next = c.currentTime + 0.05;
    while (this.next < c.currentTime + 0.25) {
      const len = 60 / (MARCH.bpm * (this.hot ? 1.28 : 1)) / 2, i = this.slot % 128, bar = Math.floor(i / 8), q = i % 8, t = this.next - c.currentTime, [bass, tri] = MARCH.chords[bar], L = this.level, o = this.music;
      if (q === 0) this.chord = MARCH.chords[bar];
      if (this.opt.music > 0 && !this.opt.mute && !this.hush) {
        if (q === 0 || q === 4) this.tuba(q ? bass - 5 : bass, t, len * 1.5, 0.27, o);
        if (q % 4 === 2) for (const m of tri) this.tone(hz(m), { t, len: len * 0.8, g: 0.055, type: 'square', lp: 1300, out: o });
        if (L >= 2 && (q % 2 === 0 || (this.hot && q % 2))) this.hiss({ t, len: 0.035, g: q % 4 === 2 ? 0.1 : 0.045, type: 'highpass', f: 6500, out: o });
        if (L >= 4 || this.hot) { if (q % 4 === 2) this.snare(t, 0.13, o); if (bar % 4 === 3 && q > 4) this.snare(t, 0.09, o); }
        const m = MARCH.tune[i]; if (m && (L >= 3 || this.hot)) this.tone(hz(m + 12), { t, len: len * 1.7, g: 0.13, type: 'triangle', out: o, wet: 0.12 });
        if (m && L >= 6) this.brass(m, t, len * 0.95, 0.1, o); if (this.hot && q % 2 === 0) this.tone(60, { t, len: 0.12, g: 0.3, to: 40, out: o });
        if (L >= 8 && q % 2 === 0 && m) this.bell(m + 24, { t, g: 0.05, len: 0.3 });
      }
      this.slot++; this.next += len;
    }
  }

  // The whole band plays the closing tune. Returns when each beat falls, in seconds from now, for the fireworks to follow.
  finale(name, long) {
    const T = TUNES[name] || TUNES.ode, b = 60 / T.bpm, notes = long ? [...T.lead, ...T.more] : T.lead, chords = (T.chords + (long ? ' ' + T.moreChords : '')).split(' '), lead = 0.5, first = lead + T.pick * b, total = beats(notes) * b;
    const on = this.c && this.c.state === 'running' && !this.opt.mute; this.stop();
    if (on) {
      const out = this.fin = this.c.createGain(); out.gain.value = Math.max(0.35, this.opt.music) * 1.25; out.connect(this.out); let t = lead;
      for (const [n, d] of notes) { if (n) { const m = T.key + step(n), L = d * b * 0.94; this.brass(m, t, L, 0.15, out); this.brass(m - 12, t, L, 0.09, out); if (long) this.tone(hz(m + 12), { t, len: L, g: 0.05, type: 'triangle', out }); } t += d * b; }
      const tri = { I: [0, 4, 7], IV: [0, 5, 9], V: [-1, 2, 7], VI: [0, 4, 7] };
      chords.forEach((ch, i) => { const at = first + i * 4 * b, root = T.key - 24 + { I: 0, IV: 5, V: 7, VI: 0 }[ch]; for (let q = 0; q < 4; q++) { this.tuba(q % 2 ? root + 7 - (ch === 'V' ? 12 : 0) : root, at + q * b, b * 0.8, 0.3, out); if (q % 2) for (const n of tri[ch]) this.tone(hz(T.key - 12 + n + 12), { t: at + q * b, len: b * 0.5, g: 0.05, type: 'square', lp: 1500, out }); this.snare(at + q * b, q % 2 ? 0.16 : 0.08, out); this.tone(62, { t: at + q * b, len: 0.2, g: q % 2 ? 0.12 : 0.4, to: 38, out }); } if (i % 4 === 0) this.hiss({ t: at, len: 1.6, g: 0.16, type: 'highpass', f: 4800, out }); if (i % 4 === 3) for (let k = 0; k < 8; k++) this.snare(at + 2 * b + k * b * 0.25, 0.05 + k * 0.014, out); });
      const end = first + chords.length * 4 * b; for (const n of [0, 4, 7, 12, 16]) this.brass(T.key + n, end, 2.6, 0.1, out); this.tuba(T.key - 24, end, 2.4, 0.42, out); this.hiss({ t: end, len: 3, g: 0.3, type: 'highpass', f: 4200, out });
    }
    return { beat: b, first, bars: chords.length, end: first + chords.length * 4 * b, total };
  }
  endFinale(fade = 0.4) { if (this.fin) { const g = this.fin; this.fin = null; g.gain.setTargetAtTime(0, this.c.currentTime, fade / 3); setTimeout(() => g.disconnect(), fade * 1000 + 3000); } }
}
