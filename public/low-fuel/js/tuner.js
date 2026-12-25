// Auto graphics. When frames run long it tries one cheaper setting at a time and keeps it only if frames
// really get faster. Screens capped at 30 fps (battery saver) see no gain, so full quality comes back.
const SAMPLES = 90, SLOW = 21, GAIN = 0.88;
export class Tuner {
  constructor(apply) { this.apply = apply; this.reset(1, 2); }
  reset(scale, quality) { this.scale = scale; this.quality = quality; this.ms = []; this.trial = null; this.done = false; this.skip = 20; }
  set(scale, quality) { this.scale = scale; this.quality = quality; this.skip = 12; this.apply(scale, quality); }
  frame(ms) {
    if (this.done || ms > 250) return; if (this.skip > 0) { this.skip--; return; }
    this.ms.push(ms); if (this.ms.length < SAMPLES) return;
    const mid = this.ms.sort((a, b) => a - b)[SAMPLES >> 1], t = this.trial; this.ms = [];
    if (t) {
      if (mid < t.mid * GAIN) { this.trial = null; return; }                                   // it helped, keep it
      if (t.step === 0 && t.quality > 0) { t.step = 1; this.set(t.scale, t.quality - 1); return; } // try effects instead
      this.set(t.scale, t.quality); this.trial = null; this.done = true; return;               // nothing helps, restore
    }
    if (mid <= SLOW) return;
    const lower = this.scale > 0.55; if (!lower && !this.quality) { this.done = true; return; }
    this.trial = { mid, scale: this.scale, quality: this.quality, step: lower ? 0 : 1 };
    lower ? this.set(Math.max(0.5, this.scale * 0.78), this.quality) : this.set(this.scale, this.quality - 1);
  }
}
