"use client";

/** Tiny synthesized sound kit — no audio files to download. */
class Sfx {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private lastDig = 0;
  muted = false;

  private ensure(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate * 0.5;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  unlock() {
    this.ensure();
  }

  /** Switches the sound engine off when the game is left. The next sound switches it on again. */
  sleep() {
    void this.ctx?.suspend();
  }

  private tone(freq: number, dur: number, type: OscillatorType, vol: number, delay = 0, slideTo?: number) {
    const ctx = this.ensure();
    if (!ctx || !this.master || this.muted) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  dig(amount: number) {
    const ctx = this.ensure();
    if (!ctx || !this.master || !this.noise || this.muted) return;
    const now = performance.now();
    if (now - this.lastDig < 55) return;
    this.lastDig = now;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.playbackRate.value = 0.6 + Math.random() * 0.5;
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 700 + Math.random() * 500;
    f.Q.value = 0.9;
    const g = ctx.createGain();
    const t = ctx.currentTime;
    const vol = Math.min(0.35, 0.08 + amount / 250);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    src.connect(f).connect(g).connect(this.master);
    src.start(t, Math.random() * 0.3, 0.1);
  }

  /** Rising pentatonic plinks for quick successive catches. */
  plink(combo: number) {
    const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
    const semi = scale[Math.min(combo, scale.length - 1)];
    const f = 660 * Math.pow(2, semi / 12);
    this.tone(f, 0.18, "sine", 0.22);
    this.tone(f * 2, 0.08, "triangle", 0.05);
  }

  jarFull() {
    [0, 4, 7, 12].forEach((s, i) => this.tone(523 * Math.pow(2, s / 12), 0.22, "triangle", 0.16, i * 0.06));
  }

  wrong() {
    this.tone(220, 0.35, "sawtooth", 0.12, 0, 110);
    this.tone(233, 0.35, "square", 0.05, 0.02, 116);
  }

  win() {
    [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => this.tone(523 * Math.pow(2, s / 12), 0.3, "triangle", 0.16, i * 0.07));
  }

  star(i: number) {
    this.tone(880 * Math.pow(2, (i * 4) / 12), 0.25, "sine", 0.2);
    this.tone(1760 * Math.pow(2, (i * 4) / 12), 0.12, "triangle", 0.05);
  }

  click() {
    this.tone(900, 0.05, "triangle", 0.08);
  }

  lose() {
    [7, 4, 0].forEach((s, i) => this.tone(330 * Math.pow(2, s / 12), 0.25, "triangle", 0.12, i * 0.12));
  }
}

export const sfx = new Sfx();

export function buzz(pattern: number | number[]) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      /* ignore */
    }
  }
}
