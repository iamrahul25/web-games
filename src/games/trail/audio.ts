"use client";

/** Small synthesized sound set for Trail. No audio files. */
class TrailSfx {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private lastStep = 0;
  muted = false;

  private ensure(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.45;
      this.master.connect(this.ctx.destination);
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

  private tone(freq: number, dur: number, type: OscillatorType, vol: number, delay = 0) {
    const ctx = this.ensure();
    if (!ctx || !this.master || this.muted) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  /** Soft tick whose pitch rises as the board fills. */
  step(progress: number) {
    const now = performance.now();
    if (now - this.lastStep < 35) return;
    this.lastStep = now;
    this.tone(420 + progress * 520, 0.06, "sine", 0.09);
  }

  checkpoint() {
    this.tone(880, 0.12, "sine", 0.16);
    this.tone(1320, 0.18, "sine", 0.1, 0.06);
  }

  reject() {
    this.tone(180, 0.14, "triangle", 0.12);
  }

  click() {
    this.tone(660, 0.05, "sine", 0.08);
  }

  win() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.32, "sine", 0.16, i * 0.09));
    this.tone(1567.98, 0.5, "sine", 0.06, 0.38);
  }
}

export const sfx = new TrailSfx();
