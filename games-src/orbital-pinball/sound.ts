// Short filtered transients and inharmonic modes for the mechanical parts.
// Music runs on the audio clock so a slower frame rate never changes tempo.
export class Sound {
  ctx?: AudioContext;
  noise?: AudioBuffer;
  beat = 0;
  next = 0;
  music = true;
  effects = true;
  playing = false;
  init() {
    if (!window.AudioContext) return;
    if (!this.ctx) {
      const c = (this.ctx = new AudioContext());
      this.noise = c.createBuffer(1, c.sampleRate * 0.3, c.sampleRate);
      const a = this.noise.getChannelData(0);
      for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
      setInterval(() => this.sequence(), 45);
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
  }
  tone(hz: number, end: number, duration: number, volume: number, type: OscillatorType | "click" = "sine", delay = 0) {
    const c = this.ctx!;
    const g = c.createGain(),
      t = c.currentTime + delay;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(volume, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    g.connect(c.destination);
    if (type === "click") {
      const src = c.createBufferSource(),
        f = c.createBiquadFilter();
      f.type = "bandpass";
      f.frequency.value = hz;
      f.Q.value = 0.85;
      src.buffer = this.noise!;
      src.connect(f);
      f.connect(g);
      src.start(t);
      src.stop(t + duration);
    } else {
      const src = c.createOscillator();
      src.type = type;
      src.frequency.setValueAtTime(hz, t);
      src.frequency.exponentialRampToValueAtTime(end, t + duration);
      src.connect(g);
      src.start(t);
      src.stop(t + duration);
    }
  }
  sequence() {
    if (!this.ctx || !this.playing || !this.music) return;
    const now = this.ctx.currentTime;
    if (this.next < now) this.next = now;
    while (this.next < now + 0.14) {
      const j = this.beat % 128,
        f = [110, 87.31, 130.81, 98, 110, 87.31, 146.83, 98][j >> 4];
      const d = this.next - now;
      if (j % 4 === 0) this.tone(104, 36, 0.28, 0.056, "sine", d);
      if (j % 4 === 2) this.tone(6900, 4000, 0.085, 0.027, "click", d);
      if (j % 2 === 0) this.tone(f / 2, f / 2, 0.37, 0.051, "triangle", d);
      const a = f * [2, 3, 4, 6, 4, 3, 8, 6][j % 8];
      this.tone(a, a, 0.37, 0.019, "sine", d);
      if (j % 8 === 0) for (const k of [1, 1.5, 2]) this.tone(f * k, f * k * 1.006, 1.42, 0.017, "triangle", d);
      this.next += 0.137;
      this.beat++;
    }
  }
  play(kind: string, id = 0) {
    if (!this.effects || !this.ctx) return;
    const hit = (f: number, amp: number) => {
      this.tone(f * 7, 300, 0.064, amp, "click");
      this.tone(f, f * 0.42, 0.085, amp * 0.48, "triangle");
      this.tone(f * 5.37, f * 5.25, 0.12, amp * 0.09);
    };
    switch (kind) {
      case "up":
        hit(240, 0.4);
        this.tone(4500, 500, 0.037, 0.2, "click", 0.035);
        break;
      case "down":
        hit(152, 0.23);
        break;
      case "wall":
        hit(470, 0.11);
        break;
      case "bat":
        hit(520, 0.25);
        break;
      case "launch":
        hit(215, 0.44);
        for (let j = 0; j < 7; j++) this.tone(920 - j * 61, 462, 0.17, 0.055, "triangle", j * 0.019);
        break;
      case "special":
      case "orbit":
        [440, 554, 659, 880, 1108, 1320].forEach((f, i) => this.tone(f, f, 0.42, 0.11, "triangle", i * 0.065));
        break;
      case "lost":
      case "over":
        this.tone(270, 55, 0.85, 0.18, "triangle");
        this.tone(415, 82, 1, 0.11, "sine", 0.09);
        break;
      case "bumper":
        hit(164, 0.37);
        this.tone(800 + id * 154, 350, 0.21, 0.16);
        this.tone(1600 + id * 308, 1597 + id * 308, 0.28, 0.045);
        break;
      case "spin":
        for (let i = 0; i < 6; i++) this.tone(1700, 400, 0.058, 0.18, "click", i * i * 0.012);
        break;
      default:
        hit(316, 0.23);
        this.tone(kind === "sling" ? 480 : 940, 274, 0.14, 0.12);
    }
  }
}
