/* Helix Drop: level generator. No DOM and no randomness outside the seed, so level N is always the same tower and
   scripts/check-helix-drop.mjs can check every level in Node.
   A ring is 12 slices around the pole. Slice kinds:
     gap · safe · danger (red) · fragile (breaks after one bounce) · jelly (big bounce) · pulse (spikes rise and fall)
     ghost (fades in and out) · finish
   Extras on a ring: spin (the ring turns on its own), blade (a bar sweeping below the ring), slider (a red block that
   runs round the ring), gem (above the gap), power (shield or drill, above the gap). */
(function (root) {
  'use strict';
  const SLICES = 12;
  const LEVELS = 100;

  const FEATURES = [
    { k: 'danger', at: 2, title: 'Red means danger', text: 'Never land on a red slab.' },
    { k: 'fragile', at: 5, title: 'Cracked slabs', text: 'They break after one bounce.' },
    { k: 'spin', at: 8, title: 'Spinning floors', text: 'Some floors turn on their own.' },
    { k: 'jelly', at: 11, title: 'Jelly pads', text: 'Land on one for a huge bounce.' },
    { k: 'power', at: 13, title: 'Power-ups', text: 'Shields save you once. Drills smash four floors.' },
    { k: 'pulse', at: 16, title: 'Spike traps', text: 'Spikes pop up and down. Land when they are down.' },
    { k: 'blade', at: 21, title: 'Blades', text: 'A bar sweeps under some floors. Drop past it.' },
    { k: 'ghost', at: 27, title: 'Ghost floors', text: 'They fade away. Faded floors let you through.' },
    { k: 'slider', at: 33, title: 'Sliders', text: 'A red block runs round the ring.' },
    { k: 'reverse', at: 40, title: 'Twin spins', text: 'Floors now spin both ways.' },
    { k: 'glass', at: 46, title: 'Glass floors', text: 'A whole floor that shatters after one bounce.' },
  ];
  const TIERS = [
    { name: 'Easy', from: 1, to: 25 },
    { name: 'Medium', from: 26, to: 50 },
    { name: 'Hard', from: 51, to: 75 },
    { name: 'Expert', from: 76, to: 100 },
  ];
  const tierOf = (n) => TIERS.find((t) => n >= t.from && n <= t.to) || TIERS[3];
  const featureAt = (k) => FEATURES.find((f) => f.k === k).at;

  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* one ring. d: difficulty 0..1, n: feature level (which kinds are unlocked), first: the ring the ball starts on */
  function ring(r, d, n, first, boss) {
    const has = (k) => featureAt(k) <= n;
    const s = new Array(SLICES).fill('safe');
    const out = { slices: s, spin: 0, blade: null, slider: null, gem: null, power: null, phase: r() * 6 };
    const gapLen = clamp(Math.round(3.6 - d * 1.9 + r() * 0.9), 2, 4);
    const g0 = Math.floor(r() * SLICES);
    for (let k = 0; k < gapLen; k++) s[(g0 + k) % SLICES] = 'gap';
    if (first) {
      // the ball starts above slice 3 (the front of the tower): keep it safe and put the gap away from it
      for (let k = 0; k < SLICES; k++) s[k] = 'safe';
      const a = (3 + 4 + Math.floor(r() * 4)) % SLICES;
      for (let k = 0; k < 3; k++) s[(a + k) % SLICES] = 'gap';
      return out;
    }
    const safeIdx = () => s.map((v, i) => (v === 'safe' ? i : -1)).filter((i) => i >= 0);
    const convert = (kind, count) => {
      for (let c = 0; c < count; c++) {
        const free = safeIdx();
        if (free.length <= 2) return; // always leave two plain slabs to land on
        s[pick(r, free)] = kind;
      }
    };
    if (has('glass') && r() < 0.06 + d * 0.08) {
      for (const i of safeIdx()) s[i] = 'fragile';
      out.glass = true;
    } else {
      if (has('danger')) convert('danger', Math.round(0.6 + d * 3.6 + r() * 1.4 + (boss ? 1 : 0)));
      if (has('fragile') && r() < 0.22 + d * 0.2) convert('fragile', 1 + Math.floor(r() * 3));
      if (has('jelly') && r() < 0.14) convert('jelly', 1);
      if (has('pulse') && r() < 0.16 + d * 0.22) convert('pulse', 1 + Math.floor(r() * 2));
      if (has('ghost') && r() < 0.14 + d * 0.16) convert('ghost', 2 + Math.floor(r() * 2));
    }
    if (has('spin') && r() < 0.18 + d * 0.38) {
      const dir = has('reverse') && r() < 0.5 ? -1 : 1;
      out.spin = dir * (0.45 + r() * 0.6 + d * 0.9);
    }
    if (has('blade') && r() < 0.1 + d * 0.22) out.blade = { speed: (r() < 0.5 ? -1 : 1) * (1.1 + r() * 1.2 + d * 1.2), at: r() * Math.PI * 2 };
    if (has('slider') && r() < 0.1 + d * 0.18) out.slider = { speed: (r() < 0.5 ? -1 : 1) * (0.8 + r() * 0.9 + d * 0.8), at: r() * Math.PI * 2 };
    const mid = (g0 + Math.floor(gapLen / 2)) % SLICES;
    if (has('power') && r() < 0.055) out.power = { slice: mid, kind: r() < 0.5 ? 'shield' : 'drill' };
    else if (r() < 0.42) out.gem = { slice: mid };
    return out;
  }

  /* level n (1..100) */
  function level(n) {
    const r = rng(n * 7919 + 104729);
    const d = clamp((n - 1) / (LEVELS - 1), 0, 1);
    const boss = n % 10 === 0;
    const count = Math.round(12 + d * 26 + (boss ? 6 : 0));
    const rings = [];
    for (let i = 0; i < count; i++) rings.push(ring(r, clamp(d + (boss ? 0.08 : 0), 0, 1), n, i === 0, boss));
    rings.push({ slices: new Array(SLICES).fill('finish'), finish: true, spin: 0, phase: 0 });
    const intro = FEATURES.find((f) => f.at === n) || null;
    return { n, rings, boss, tier: tierOf(n).name, theme: Math.floor((n - 1) / 10) % 10, intro };
  }

  /* endless mode: ring i of a run seeded with seed; difficulty climbs with depth */
  function endlessRing(seed, i) {
    const r = rng(seed * 31 + i * 7349 + 11);
    const d = clamp(i / 160, 0, 1);
    const n = clamp(Math.floor(i / 2) + 2, 2, LEVELS);
    return ring(r, d, n, i === 0, false);
  }

  const api = { SLICES, LEVELS, FEATURES, TIERS, tierOf, level, endlessRing };
  root.HD = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
