// Short, synthesized drum, wind and plucked-string sounds. No network requests.
export class Sound {
  constructor(enabled) {
    this.enabled = enabled;
  }
  unlock() {
    if (!this.enabled || !window.AudioContext) return;
    if (!this.ctx) {
      const c = (this.ctx = new AudioContext());
      this.output = c.createGain();
      this.output.connect(c.destination);
      this.noise = c.createBuffer(1, c.sampleRate * 0.4, c.sampleRate);
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.output.gain.value = this.enabled ? 1 : 0;
  }
  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) this.unlock();
    if (this.output) this.output.gain.value = this.enabled ? 1 : 0;
    this.play('select');
  }
  tone(hz, to, duration, level, type = 'sine', delay = 0) {
    if (!this.enabled || !this.ctx) return;
    const c = this.ctx,
      now = c.currentTime + delay,
      gain = c.createGain();
    let node;
    if (type === 'wind') {
      node = c.createBufferSource();
      node.buffer = this.noise;
      const filter = c.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = hz;
      filter.frequency.exponentialRampToValueAtTime(to, now + duration);
      node.connect(filter);
      filter.connect(gain);
    } else {
      node = c.createOscillator();
      node.type = type;
      node.frequency.setValueAtTime(hz, now);
      node.frequency.exponentialRampToValueAtTime(to, now + duration);
      node.connect(gain);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(level, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    gain.connect(this.output);
    node.start(now);
    node.stop(now + duration + 0.01);
  }
  play(name, n = 0) {
    switch (name) {
      case 'warning':
        this.tone(115, 49, 0.88, 0.2, 'triangle');
        this.tone(93, 45, 0.9, 0.14, 'triangle', 0.14);
        break;
      case 'focus':
        this.tone(2600, 60, 0.38, 0.18, 'wind');
        this.tone(880, 110, 0.9, 0.125);
        break;
      case 'parry':
        this.tone(3600, 340, 0.24, 0.21, 'wind');
        [740, 1175, 1480].forEach((f) => this.tone(f, f, 0.5, 0.067));
        break;
      case 'gem':
        this.tone(880, 1320, 0.35, 0.08);
        this.tone(1320, 1760, 0.22, 0.06, 'triangle', 0.06);
        break;
      case 'win':
        [220, 330, 440, 660, 880].forEach((f, i) => this.tone(f, f, 0.67, 0.125, 'triangle', 0.3 + i * 0.09));
        this.tone(165, 37, 0.65, 0.23, 'sine', 0.32);
        break;
      case 'select':
        this.tone(510, 300, 0.11, 0.09, 'triangle');
        break;
      case 'start':
      case 'shield':
        [293.66, 440, 587.33, 880].forEach((f, i) => this.tone(f, f, 0.52, 0.115, 'triangle', i * 0.065));
        break;
      case 'coin': {
        const f = [587, 660, 740, 880, 988][n % 5];
        this.tone(f, f * 1.005, 0.21, 0.054);
        this.tone(f * 2, f * 2, 0.09, 0.022);
        break;
      }
      case 'double':
      case 'jump':
        this.tone(500, 3000, 0.26, 0.13, 'wind');
        this.tone(190, name === 'jump' ? 360 : 530, 0.18, 0.056);
        break;
      case 'slide':
        this.tone(1800, 240, 0.35, 0.18, 'wind');
        break;
      case 'dash':
        this.tone(4200, 200, 0.32, 0.27, 'wind');
        this.tone(800, 90, 0.19, 0.088, 'triangle');
        break;
      case 'save':
      case 'break':
      case 'hit':
        this.tone(1400, 60, 0.36, 0.32, 'wind');
        this.tone(135, 36, 0.56, 0.24);
        if (name === 'hit') this.tone(185, 73, 0.64, 0.13, 'triangle', 0.15);
        break;
      case 'land':
        this.tone(127, 54, 0.16, 0.08);
        break;
    }
  }
  beat(i, boss, zone) {
    if (boss) {
      this.tone(i % 2 ? 86 : 122, 43, 0.19, 0.12);
      if (i % 4 === 3) this.tone(160, 55, 0.2, 0.09, 'triangle', 0.1);
    }
    if (i % 4 === 0 || i % 8 === 3) this.tone(110, 42, 0.34, 0.073);
    if (i % 2) this.tone(5200, 1300, 0.065, 0.036, 'wind');
    const note = [146.83, 0, 220, 293.66, 0, 0, 329.63, 0, 196, 0, 220, 0, 293.66, 0, 0, 220][i % 16];
    const pitch = note * (boss ? 0.75 : [1, 1.5, 1.125][zone]);
    if (pitch) this.tone(pitch, pitch * 0.998, 0.6, 0.034, 'triangle');
  }
}
