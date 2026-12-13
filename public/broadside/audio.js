/* Broadside sound: every effect is synthesised with the Web Audio API, so the game ships no audio files.
   Effects go through a small room reverb; the ambience is a slow ocean swell under a low drone that tightens
   when a fleet is nearly gone. */
(function () {
  'use strict';
  let ctx = null, master, sfxBus, ambBus, verb, verbSend, noiseBuf, ambNodes = null;
  const state = { sfx: true, amb: true, tension: 0 };

  function init() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
    master = ctx.createGain(); master.gain.value = 0.9;
    master.connect(comp); comp.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.gain.value = state.sfx ? 1 : 0; sfxBus.connect(master);
    ambBus = ctx.createGain(); ambBus.gain.value = 0; ambBus.connect(master);

    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    // short dark room: decaying filtered noise as an impulse response
    verb = ctx.createConvolver();
    const len = Math.floor(ctx.sampleRate * 2.4);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const ch = ir.getChannelData(c);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        lp += (Math.random() * 2 - 1 - lp) * 0.22;
        ch[i] = lp * Math.pow(1 - i / len, 3.2);
      }
    }
    verb.buffer = ir;
    verbSend = ctx.createGain(); verbSend.gain.value = 0.55;
    verbSend.connect(verb); verb.connect(sfxBus);
    return true;
  }

  function unlock() {
    if (!init()) return;
    if (ctx.state === 'suspended') ctx.resume();
    if (state.amb && !ambNodes) startAmbience();
  }

  const now = () => ctx.currentTime;
  const ready = () => ctx && state.sfx && ctx.state === 'running';

  function out(node, wet) {
    node.connect(sfxBus);
    if (wet) {
      const g = ctx.createGain(); g.gain.value = wet;
      node.connect(g); g.connect(verbSend);
    }
  }
  function env(g, t, a, peak, d, end) {
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0001, end || 0.0001), t + a + d);
  }
  function noise(t, dur, { type = 'lowpass', f0 = 1000, f1 = f0, q = 0.7, peak = 0.5, a = 0.005, wet = 0, rate = 1 } = {}) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf; src.playbackRate.value = rate;
    const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = ctx.createGain();
    env(g, t, a, peak, dur);
    src.connect(f); f.connect(g); out(g, wet);
    src.start(t, Math.random() * 1.2); src.stop(t + a + dur + 0.05);
    return g;
  }
  function tone(t, dur, { type = 'sine', f0 = 440, f1 = f0, peak = 0.2, a = 0.005, wet = 0, lp = 0, detune = 0, curve = 'exp' } = {}) {
    const o = ctx.createOscillator(); o.type = type; o.detune.value = detune;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) {
      if (curve === 'lin') o.frequency.linearRampToValueAtTime(f1, t + dur);
      else o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    }
    const g = ctx.createGain();
    env(g, t, a, peak, dur);
    let node = o;
    if (lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; o.connect(f); node = f; }
    node.connect(g); out(g, wet);
    o.start(t); o.stop(t + a + dur + 0.05);
    return o;
  }

  // ------------------------------------------------------------------ effects
  const S = {
    click() {
      if (!ready()) return; const t = now();
      tone(t, 0.04, { type: 'square', f0: 2100, f1: 1300, peak: 0.035, lp: 4000 });
      noise(t, 0.03, { type: 'highpass', f0: 3000, peak: 0.05 });
    },
    tick() {
      if (!ready()) return; const t = now();
      tone(t, 0.025, { type: 'sine', f0: 2600, f1: 2400, peak: 0.018 });
    },
    pick() {
      if (!ready()) return; const t = now();
      tone(t, 0.09, { f0: 180, f1: 90, peak: 0.25 });
      noise(t, 0.05, { type: 'bandpass', f0: 1800, q: 2, peak: 0.12 });
    },
    drop() {
      if (!ready()) return; const t = now();
      tone(t, 0.18, { f0: 120, f1: 48, peak: 0.4 });
      noise(t, 0.16, { type: 'bandpass', f0: 600, f1: 250, q: 1.2, peak: 0.25, wet: 0.2 });
      noise(t + 0.02, 0.08, { type: 'highpass', f0: 2500, peak: 0.05 });
    },
    rotate() {
      if (!ready()) return; const t = now();
      const o = tone(t, 0.16, { type: 'sawtooth', f0: 260, f1: 520, peak: 0.05, lp: 1400, curve: 'lin' });
      o.frequency.linearRampToValueAtTime(380, t + 0.16);
      noise(t, 0.14, { type: 'bandpass', f0: 1200, f1: 2200, q: 6, peak: 0.04 });
    },
    invalid() {
      if (!ready()) return; const t = now();
      tone(t, 0.08, { type: 'square', f0: 120, peak: 0.07, lp: 900 });
      tone(t + 0.1, 0.1, { type: 'square', f0: 100, peak: 0.07, lp: 900 });
    },
    horn() {
      if (!ready()) return; const t = now();
      for (const [f, dt] of [[98, 0], [146.8, 4], [196, -3]]) {
        const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt;
        o.frequency.setValueAtTime(f, t + 0.9); o.frequency.exponentialRampToValueAtTime(f * 0.94, t + 1.25);
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(300, t); lp.frequency.linearRampToValueAtTime(1100, t + 0.15);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.12);
        g.gain.setValueAtTime(0.09, t + 0.9); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
        o.connect(lp); lp.connect(g); out(g, 0.5);
        o.start(t); o.stop(t + 1.35);
      }
    },
    /** Cannon: a low thump, a cracking transient and a rolling tail. */
    fire() {
      if (!ready()) return; const t = now();
      tone(t, 0.4, { f0: 95, f1: 32, peak: 0.75 });
      noise(t, 0.05, { type: 'highpass', f0: 1800, peak: 0.35 });
      noise(t, 0.7, { type: 'lowpass', f0: 2400, f1: 180, peak: 0.6, wet: 0.5 });
    },
    /** Falling shell. dur in seconds. */
    whistle(dur) {
      if (!ready()) return; const t = now();
      const o = ctx.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(1900, t); o.frequency.exponentialRampToValueAtTime(620, t + dur);
      const lfo = ctx.createOscillator(); lfo.frequency.value = 9;
      const lg = ctx.createGain(); lg.gain.value = 18; lfo.connect(lg); lg.connect(o.frequency);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.035, t + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); out(g, 0.15);
      o.start(t); lfo.start(t); o.stop(t + dur + 0.02); lfo.stop(t + dur + 0.02);
    },
    splash() {
      if (!ready()) return; const t = now();
      noise(t, 0.7, { type: 'bandpass', f0: 1400, f1: 380, q: 0.8, peak: 0.45, a: 0.01, wet: 0.35 });
      tone(t, 0.22, { f0: 260, f1: 110, peak: 0.25 });
      for (let i = 0; i < 6; i++) noise(t + 0.08 + Math.random() * 0.5, 0.05, { type: 'highpass', f0: 3500 + Math.random() * 2500, peak: 0.06 });
    },
    explosion(big) {
      if (!ready()) return; const t = now();
      const k = big ? 1.5 : 1;
      tone(t, 0.6 * k, { f0: 80, f1: 26, peak: 0.95 });
      noise(t, 0.06, { type: 'highpass', f0: 1200, peak: 0.5 });
      noise(t, 1.3 * k, { type: 'lowpass', f0: 3200, f1: 140, peak: 0.85, a: 0.004, wet: 0.7, rate: 0.7 });
      for (let i = 0; i < (big ? 14 : 8); i++) noise(t + 0.1 + Math.random() * 0.8 * k, 0.03, { type: 'bandpass', f0: 1500 + Math.random() * 3000, q: 3, peak: 0.12 });
    },
    /** Hull giving way: a groaning metal tone and rising bubbles. */
    sink() {
      if (!ready()) return; const t = now() + 0.35;
      const o = ctx.createOscillator(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(72, t);
      for (let i = 1; i <= 6; i++) o.frequency.linearRampToValueAtTime(60 + Math.random() * 30, t + i * 0.22);
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 9; bp.frequency.setValueAtTime(520, t); bp.frequency.linearRampToValueAtTime(300, t + 1.4);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
      o.connect(bp); bp.connect(g); out(g, 0.6);
      o.start(t); o.stop(t + 1.55);
      for (let i = 0; i < 14; i++) {
        const tt = t + 0.3 + Math.random() * 1.4, f = 280 + Math.random() * 500;
        tone(tt, 0.06, { f0: f, f1: f * 2.2, peak: 0.05 });
      }
    },
    sonar() {
      if (!ready()) return; const t = now();
      const delay = ctx.createDelay(1); delay.delayTime.value = 0.3;
      const fb = ctx.createGain(); fb.gain.value = 0.38;
      delay.connect(fb); fb.connect(delay);
      const g = ctx.createGain(); env(g, t, 0.004, 0.16, 1.1);
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(1180, t); o.frequency.exponentialRampToValueAtTime(1140, t + 1);
      o.connect(g); g.connect(delay); out(g, 0.6); out(delay, 0.4);
      o.start(t); o.stop(t + 1.2);
      setTimeout(() => { try { fb.disconnect(); } catch (e) { /* gone */ } }, 3000);
    },
    torpedo(dur) {
      if (!ready()) return; const t = now();
      noise(t, 0.35, { type: 'bandpass', f0: 600, f1: 2400, q: 1.4, peak: 0.25 });
      tone(t, 0.25, { f0: 140, f1: 60, peak: 0.3 });
      noise(t + 0.2, dur, { type: 'bandpass', f0: 900, f1: 500, q: 3, peak: 0.08 });
      for (let i = 0; i < Math.floor(dur * 14); i++) {
        const tt = t + 0.2 + Math.random() * dur, f = 400 + Math.random() * 600;
        tone(tt, 0.04, { f0: f, f1: f * 1.8, peak: 0.03 });
      }
    },
    turn(mine) {
      if (!ready()) return; const t = now();
      noise(t, 0.05, { type: 'bandpass', f0: 2000, q: 1, peak: 0.04 });
      if (mine) {
        tone(t + 0.02, 0.07, { type: 'triangle', f0: 880, peak: 0.08 });
        tone(t + 0.11, 0.1, { type: 'triangle', f0: 1320, peak: 0.08 });
      } else {
        tone(t + 0.02, 0.12, { type: 'square', f0: 330, peak: 0.035, lp: 1500 });
        tone(t + 0.16, 0.16, { type: 'square', f0: 247, peak: 0.035, lp: 1500 });
      }
    },
    charge() {
      if (!ready()) return; const t = now();
      [660, 990, 1320].forEach((f, i) => tone(t + i * 0.06, 0.3, { type: 'triangle', f0: f, peak: 0.05, wet: 0.4 }));
    },
    arm() {
      if (!ready()) return; const t = now();
      tone(t, 0.08, { type: 'square', f0: 520, f1: 780, peak: 0.04, lp: 2500 });
      noise(t, 0.06, { type: 'bandpass', f0: 2600, q: 4, peak: 0.05 });
    },
    victory() {
      if (!ready()) return; const t = now() + 0.1;
      const brass = (tt, f, dur, peak = 0.07) => {
        for (const dt of [-6, 6]) {
          const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt;
          const lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
          lp.frequency.setValueAtTime(400, tt); lp.frequency.exponentialRampToValueAtTime(2600, tt + 0.08); lp.frequency.exponentialRampToValueAtTime(1200, tt + dur);
          const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(peak, tt + 0.04);
          g.gain.setValueAtTime(peak, tt + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, tt + dur);
          o.connect(lp); lp.connect(g); out(g, 0.45);
          o.start(tt); o.stop(tt + dur + 0.02);
        }
      };
      const seq = [[0, 392, 0.16], [0.18, 392, 0.12], [0.32, 523.3, 0.5], [0.86, 392, 0.16], [1.04, 523.3, 0.16], [1.22, 659.3, 1.2]];
      seq.forEach(([dt, f, d]) => brass(t + dt, f, d));
      [261.6, 329.6, 392].forEach((f) => brass(t + 1.22, f, 1.2, 0.045));
      tone(t + 1.22, 1.2, { f0: 65.4, peak: 0.3 });
    },
    defeat() {
      if (!ready()) return; const t = now() + 0.1;
      [[110, 0], [130.8, 0], [164.8, 0]].forEach(([f]) => {
        const o = ctx.createOscillator(); o.type = 'sawtooth';
        o.frequency.setValueAtTime(f, t); o.frequency.setValueAtTime(f, t + 1); o.frequency.exponentialRampToValueAtTime(f * 0.84, t + 2.2);
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700;
        const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
        o.connect(lp); lp.connect(g); out(g, 0.6);
        o.start(t); o.stop(t + 2.5);
      });
    },
  };

  // ------------------------------------------------------------------ ambience
  function startAmbience() {
    if (!ctx || ambNodes) return;
    const t = now();
    const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
    const swell = ctx.createGain(); swell.gain.value = 0.12;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
    const lfoG = ctx.createGain(); lfoG.gain.value = 0.08; lfo.connect(lfoG); lfoG.connect(swell.gain);
    const lfo2 = ctx.createOscillator(); lfo2.frequency.value = 0.053;
    const lfo2G = ctx.createGain(); lfo2G.gain.value = 160; lfo2.connect(lfo2G); lfo2G.connect(lp.frequency);
    src.connect(lp); lp.connect(swell); swell.connect(ambBus);

    // drone: a low fifth through a slowly breathing filter
    const dlp = ctx.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 220; dlp.Q.value = 2;
    const dg = ctx.createGain(); dg.gain.value = 0.05;
    const oscs = [[55, -5], [55, 5], [82.4, 0], [110, 3]].map(([f, dt]) => {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt;
      o.connect(dlp); o.start(t); return o;
    });
    const dl = ctx.createOscillator(); dl.frequency.value = 0.07;
    const dlg = ctx.createGain(); dlg.gain.value = 90; dl.connect(dlg); dlg.connect(dlp.frequency);
    dlp.connect(dg); dg.connect(ambBus);

    // tension pulse, silent until a fleet is down to its last ship
    const pulse = ctx.createOscillator(); pulse.type = 'sine'; pulse.frequency.value = 49;
    const pg = ctx.createGain(); pg.gain.value = 0;
    const pAmp = ctx.createGain(); pAmp.gain.value = 0;
    const plfo = ctx.createOscillator(); plfo.type = 'square'; plfo.frequency.value = 1.6;
    const plg = ctx.createGain(); plg.gain.value = 0.5; plfo.connect(plg); plg.connect(pg.gain);
    pulse.connect(pg); pg.connect(pAmp); pAmp.connect(ambBus);

    [src, lfo, lfo2, dl, pulse, plfo].forEach((n) => n.start(t));
    ambNodes = { stop: [src, lfo, lfo2, dl, pulse, plfo, ...oscs], pAmp };
    ambBus.gain.cancelScheduledValues(t);
    ambBus.gain.setValueAtTime(0.0001, t);
    ambBus.gain.exponentialRampToValueAtTime(0.55, t + 2.5);
    setTension(state.tension);
  }
  function stopAmbience() {
    if (!ambNodes) return;
    const t = now(), nodes = ambNodes;
    ambNodes = null;
    ambBus.gain.cancelScheduledValues(t);
    ambBus.gain.setValueAtTime(ambBus.gain.value, t);
    ambBus.gain.linearRampToValueAtTime(0, t + 0.6);
    setTimeout(() => nodes.stop.forEach((n) => { try { n.stop(); } catch (e) { /* stopped */ } }), 700);
  }
  function setTension(v) {
    state.tension = v;
    if (!ambNodes) return;
    const t = now();
    ambNodes.pAmp.gain.cancelScheduledValues(t);
    ambNodes.pAmp.gain.linearRampToValueAtTime(v ? 0.14 : 0, t + 1.5);
  }

  window.BSA = {
    unlock,
    play(name, ...args) { try { if (S[name]) S[name](...args); } catch (e) { /* sound never breaks the game */ } },
    setSfx(on) { state.sfx = on; if (ctx) sfxBus.gain.setTargetAtTime(on ? 1 : 0, now(), 0.02); },
    setAmbience(on) { state.amb = on; if (!ctx) return; if (on) startAmbience(); else stopAmbience(); },
    setTension,
    get state() { return state; },
  };
})();
