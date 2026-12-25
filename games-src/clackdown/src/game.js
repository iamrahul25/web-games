// Rules of a run: typing, combo, score, coins, the press. No DOM, no 3D.
export const MILESTONES = [10, 25, 50, 75, 100, 150, 200, 300, 400, 500];
export const heatOf = (combo) => 4 * (1 - Math.exp(-combo / 26));
export const letterPoints = (combo) => 10 + Math.min(combo, 60);

export class Run {
  // next(): word supply. total: words to clear. time: seconds on the clock. press: {wpm, ramp} for a falling press.
  constructor({ next, total = Infinity, time = 0, press = null, gold = 0.09, rng = Math.random, relaxed = false }) {
    Object.assign(this, { next, total, limit: time, press, goldRate: gold, rng, relaxed });
    this.gap = 1; this.pressWpm = press ? press.wpm : 0;
    this.time = 0; this.started = false; this.over = null; // 'clear' | 'time' | 'crushed'
    this.combo = 0; this.bestCombo = 0; this.score = 0; this.coins = 0;
    this.words = 0; this.clean = 0; this.golden = 0; this.hits = 0; this.misses = 0;
    this.keys = {}; this.dealt = 0; this.queue = [];
    this.word = this.deal(); this.i = 0; this.dirty = false; this.wordStart = 0;
    this.fill();
  }
  deal() {
    if (this.dealt >= this.total) return null;
    this.dealt++;
    return { text: this.next().toUpperCase(), gold: !this.relaxed && this.dealt > 2 && this.rng() < this.goldRate };
  }
  fill() { while (this.queue.length < 2) { const w = this.deal(); if (!w) break; this.queue.push(w); } }
  get wpm() { return this.time < 1 ? 0 : (this.hits / 5) / (this.time / 60); }
  get accuracy() { const n = this.hits + this.misses; return n ? this.hits / n : 1; }
  get heat() { return heatOf(this.combo); }
  get left() { return this.limit ? Math.max(0, this.limit - this.time) : 0; }

  type(ch) {
    if (this.over || !this.word) return null;
    ch = ch.toUpperCase();
    const want = this.word.text[this.i];
    const k = (this.keys[want] ||= [0, 0]);
    if (!this.started) { this.started = true; this.wordStart = 0; }
    if (ch !== want) {
      this.misses++; k[1]++; this.dirty = true;
      const lost = this.combo; this.combo = Math.floor(this.combo / 2);
      if (this.press) this.gap = Math.max(0.02, this.gap - 0.012);
      return { type: 'miss', want, ch, lost: lost - this.combo };
    }
    k[0]++; this.hits++; this.combo++;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    let points = letterPoints(this.combo);
    if (this.press) this.gap = Math.min(1, this.gap + 0.02);
    const e = { type: 'hit', ch, index: this.i, word: this.word, combo: this.combo, milestone: MILESTONES.includes(this.combo) ? this.combo : 0 };
    this.i++;
    if (this.i === this.word.text.length) {
      const n = this.word.text.length, secs = this.time - this.wordStart;
      e.done = true; e.clean = !this.dirty;
      const speed = secs > 0 ? (n / 5) / (secs / 60) : 0;
      points += n * 15 + (e.clean ? n * 10 : 0) + Math.round(Math.min(speed, 160) / 2);
      e.coins = this.relaxed ? 0 : 1 + Math.min(5, Math.floor(this.combo / 20)) + (this.word.gold ? 12 : 0);
      this.coins += e.coins; this.words++;
      if (e.clean) this.clean++;
      if (this.word.gold) this.golden++;
      if (this.press?.ramp) this.pressWpm += this.press.ramp;
      this.word = this.queue.shift() || null; this.i = 0; this.dirty = false; this.wordStart = this.time;
      this.fill();
      if (!this.word) { this.over = 'clear'; e.over = 'clear'; }
    }
    this.score += points; e.points = points;
    return e;
  }
  // Returns 'time' or 'crushed' on the tick that ends the run.
  tick(dt) {
    if (this.over || !this.started) return null;
    this.time += dt;
    if (this.press) {
      this.gap -= (this.pressWpm / 12) * 0.02 * dt; // holds level when you type exactly pressWpm
      if (this.gap <= 0) { this.gap = 0; return (this.over = 'crushed'); }
    }
    if (this.limit && this.time >= this.limit) { this.time = this.limit; return (this.over = 'time'); }
    return null;
  }
  summary() {
    return { over: this.over, score: this.score, coins: this.coins, words: this.words, clean: this.clean, golden: this.golden, hits: this.hits,
      misses: this.misses, combo: this.bestCombo, wpm: Math.round(this.wpm), acc: this.accuracy, keys: this.keys, time: this.time };
  }
}
export function starsFor(level, s, pace = 1) {
  if (s.over !== 'clear') return 0;
  const goal = level.wpm * pace;
  if (s.acc >= 0.96 && s.wpm >= goal) return 3;
  if (s.acc >= 0.9 && s.wpm >= goal * 0.7) return 2;
  return 1;
}
