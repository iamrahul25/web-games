// Renders an original 120 BPM electro-pop backing track with OfflineAudioContext in headless Chrome → music.wav
import { launch } from "./rec.mjs";
import { writeFileSync } from "node:fs";
const DUR = +(process.argv[2] ?? 45);
const b = await launch();
const p = await (await b.newContext()).newPage();
const b64 = await p.evaluate(async (DUR) => {
  const SR = 48000, BPM = 120, BEAT = 60 / BPM, S16 = BEAT / 4;
  const ctx = new OfflineAudioContext(2, Math.ceil(SR * DUR), SR);
  const master = ctx.createGain(); master.gain.value = 0.8;
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -10; comp.ratio.value = 3; comp.attack.value = 0.003; comp.release.value = 0.15;
  master.connect(comp).connect(ctx.destination);
  // sidechain bus: everything melodic goes through a gain that ducks on each kick
  const duck = ctx.createGain(); duck.connect(master);
  const noiseBuf = ctx.createBuffer(1, SR, SR); { const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const rev = ctx.createConvolver(); { const n = SR * 2.2, ir = ctx.createBuffer(2, n, SR); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); } rev.buffer = ir; }
  const revG = ctx.createGain(); revG.gain.value = 0.22; rev.connect(revG).connect(duck);
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  const kick = (t, v = 1) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(1.0 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.38); o.connect(g).connect(master); o.start(t); o.stop(t + 0.4);
    duck.gain.setValueAtTime(0.25, t); duck.gain.linearRampToValueAtTime(1, t + 0.22); };
  const noise = (t, dur, type, freq, v, dest = master, q = 0.8) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(f).connect(g).connect(dest); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02); return g; };
  const clap = (t, v = 0.5) => { for (const d of [0, 0.012, 0.024]) noise(t + d, 0.16, "bandpass", 1400, v, master, 1.2); noise(t, 0.3, "bandpass", 1800, v * 0.3, rev); };
  const hat = (t, open, v) => noise(t, open ? 0.18 : 0.04, "highpass", open ? 7000 : 9000, v);
  const voice = (t, m, dur, type, v, cutoff, dest = duck, detune = [-7, 7]) => { const g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.setValueAtTime(cutoff, t); f.frequency.exponentialRampToValueAtTime(cutoff * 0.35, t + dur); f.Q.value = 2;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.01); g.gain.setValueAtTime(v, t + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    for (const dt of detune) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = mtof(m); o.detune.value = dt; o.connect(f); o.start(t); o.stop(t + dur + 0.02); }
    f.connect(g); g.connect(dest); return g; };

  // A minor: Am F C G  (bars of 4 beats)
  const prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];
  const roots = [45, 41, 48, 43];
  const lead = [76, 72, 69, 72, 76, 79, 76, 72, 77, 72, 69, 72, 77, 81, 77, 72, 76, 72, 67, 72, 76, 79, 76, 72, 74, 71, 67, 71, 74, 79, 74, 71];
  const bars = Math.ceil(DUR / (BEAT * 4));
  const endFull = 34; // seconds: full section until here, then fill + drop at 36
  for (let bar = 0; bar < bars; bar++) {
    const t0 = bar * BEAT * 4, ch = bar % 4, last = t0 + BEAT * 4 > DUR - 1.5;
    const breakdown = t0 >= endFull && t0 < 36;
    for (let s = 0; s < 16; s++) {
      const t = t0 + s * S16; if (t >= DUR - 0.6) break;
      const beat = s % 4 === 0;
      if (!breakdown) {
        if (beat) kick(t, bar === 0 && s === 0 ? 1.2 : 1);
        if (s === 4 || s === 12) clap(t);
        hat(t, s % 4 === 2, s % 4 === 2 ? 0.16 : 0.05 + (s % 2) * 0.02);
        if (s % 4 === 2 || s % 4 === 3) voice(t, roots[ch] - 12 + (s % 4 === 3 ? 12 : 0), S16 * 0.9, "sawtooth", 0.16, 900);
        // pluck arpeggio
        const n = prog[ch][[0, 1, 2, 1][s % 4]] + 12 + (s >= 8 ? 12 : 0);
        voice(t, n, S16 * 1.6, "square", 0.035, 3200, duck, [0]);
        if (bar >= 2) { const m = lead[(bar % 2) * 16 + s]; if (s % 2 === 0) { const g = voice(t, m, S16 * 1.8, "sawtooth", 0.05, 4200); g.connect(rev); } }
      } else {
        // breakdown: snare roll + riser
        const k = (t - endFull) / 2; if (s % (k < 0.5 ? 2 : 1) === 0) clap(t, 0.15 + k * 0.4);
      }
    }
    if (!breakdown) for (const m of prog[ch]) voice(t0, m, BEAT * 4, "sawtooth", 0.03, 1800).connect(rev);
    if (breakdown && bar % 1 === 0) { // riser
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = "bandpass"; f.Q.value = 3;
      f.frequency.setValueAtTime(400, t0); f.frequency.exponentialRampToValueAtTime(9000, t0 + BEAT * 4); g.gain.setValueAtTime(0.02, t0); g.gain.exponentialRampToValueAtTime(0.25, t0 + BEAT * 4);
      s.connect(f).connect(g).connect(master); s.start(t0); s.stop(t0 + BEAT * 4);
    }
  }
  // impact at the drop (36s) and final hit
  for (const t of [36]) { kick(t, 1.4); noise(t, 1.8, "lowpass", 3000, 0.5, rev); for (const m of [45, 57, 64, 69]) voice(t, m, 2.5, "sawtooth", 0.05, 2400).connect(rev); }
  const fade = ctx.createGain();
  const buf = await ctx.startRendering();
  // fade out last 1.2 s, encode wav
  const L = buf.getChannelData(0), R = buf.getChannelData(1), n = L.length, fl = SR * 1.2;
  const out = new DataView(new ArrayBuffer(44 + n * 4));
  const w = (o, s) => [...s].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); out.setUint32(4, 36 + n * 4, true); w(8, "WAVEfmt "); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 2, true);
  out.setUint32(24, SR, true); out.setUint32(28, SR * 4, true); out.setUint16(32, 4, true); out.setUint16(34, 16, true); w(36, "data"); out.setUint32(40, n * 4, true);
  for (let i = 0; i < n; i++) { const f = i > n - fl ? (n - i) / fl : 1; out.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i] * f)) * 32767, true); out.setInt16(46 + i * 4, Math.max(-1, Math.min(1, R[i] * f)) * 32767, true); }
  const u = new Uint8Array(out.buffer); let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(s);
}, DUR);
writeFileSync(new URL("./music.wav", import.meta.url), Buffer.from(b64, "base64"));
await b.close();
console.log("music.wav written");
