// Real paint does not mix like light. Each pigment is described by how much it absorbs (K)
// and scatters (S) at 16 wavelengths, 400-700 nm. Mixtures add K and S by volume and the
// Kubelka-Munk equation turns the ratio back into reflectance. Same math runs on the GPU.

export const BANDS = 16;

// CIE 1931 2-degree observer and D65, every 20 nm.
const X = [.01431,.13438,.34828,.2908,.09564,.0049,.06327,.2904,.5945,.9163,1.0622,.85445,.4479,.1649,.04677,.01136];
const Y = [.000396,.004,.023,.06,.13902,.323,.71,.954,.995,.87,.631,.381,.175,.061,.017,.0041];
const Z = [.06785,.6456,1.74706,1.6692,.81295,.272,.07825,.0203,.0039,.00165,.0008,.00019,.00002,0,0,0];
const D65 = [82.75,93.43,104.86,117.81,115.92,109.35,104.79,104.41,100,95.79,90.01,87.7,83.7,80.21,78.28,71.61];

// Per-band weights straight to linear sRGB, normalized so a perfect white is exactly 1,1,1.
export const W = (() => {
  const m = [[3.2406,-1.5372,-.4986],[-.9689,1.8758,.0415],[.0557,-.204,1.057]];
  return m.map((r) => {
    const w = D65.map((d, i) => d * (r[0]*X[i] + r[1]*Y[i] + r[2]*Z[i]));
    const s = w.reduce((a, b) => a + b, 0);
    return w.map((v) => v / s);
  });
})();

const nm = Array.from({ length: BANDS }, (_, i) => 400 + i * 20);
const step = (c, w, lo, hi) => nm.map((l) => lo + (hi - lo) / (1 + Math.exp(-(l - c) / w)));

// Masstone reflectance and scattering strength for each tube.
const TUBES = [
  { id: 'R', name: 'Red',     r: step(601, 8.5, .034, .86).map((v, i) => v + ([.02,.02,.016,.01,.004][i] || 0)), s: .42 },
  { id: 'Y', name: 'Yellow',  r: step(507, 8, .035, .9), s: .5 },
  { id: 'B', name: 'Blue',    r: [.24,.33,.42,.44,.36,.2,.09,.045,.03,.025,.023,.023,.025,.03,.045,.07], s: .34 },
  { id: 'W', name: 'White',   r: [.8,.93,.955,.96,.965,.97,.97,.97,.97,.97,.97,.97,.97,.97,.97,.97], s: 1 },
  { id: 'K', name: 'Black',   r: nm.map(() => .032), s: .13 },
  { id: 'M', name: 'Magenta', r: step(612, 9, .03, .82).map((v, i) => v + ([.24,.27,.25,.17,.08,.03,.01][i] || 0)), s: .36 },
  { id: 'G', name: 'Green',   r: [.05,.06,.09,.16,.3,.4,.36,.22,.11,.055,.034,.028,.026,.028,.035,.05], s: .34 },
];

export const PIGMENTS = TUBES.map((t, slot) => {
  const S = t.r.map((_, i) => t.s * (t.id === 'W' ? 1 : 1.12 - i * .012));
  const K = t.r.map((r, i) => S[i] * (1 - r) ** 2 / (2 * r));
  return { ...t, slot, S, K };
});
export const SLOTS = PIGMENTS.length;
export const slotOf = Object.fromEntries(PIGMENTS.map((p) => [p.id, p.slot]));

// Volumes (any unit) -> linear sRGB, clipped to what a screen can show.
export function mixLinear(v) {
  const out = [0, 0, 0];
  let total = 0;
  for (let p = 0; p < SLOTS; p++) total += v[p] || 0;
  if (total <= 0) return [1, 1, 1];
  for (let i = 0; i < BANDS; i++) {
    let k = 0, s = 0;
    for (let p = 0; p < SLOTS; p++) if (v[p]) { k += v[p] * PIGMENTS[p].K[i]; s += v[p] * PIGMENTS[p].S[i]; }
    const q = k / s, r = 1 + q - Math.sqrt(q * q + 2 * q);
    for (let c = 0; c < 3; c++) out[c] += W[c][i] * r;
  }
  return out.map((c) => Math.min(1, Math.max(0, c)));
}

const enc = (c) => (c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055);
export const toHex = (lin) => '#' + lin.map((c) => Math.round(enc(c) * 255).toString(16).padStart(2, '0')).join('');
export const mixHex = (v) => toHex(mixLinear(v));
export const luminance = (lin) => .2126 * lin[0] + .7152 * lin[1] + .0722 * lin[2];

export function toLab([r, g, b]) {
  const f = (t) => (t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((.4124*r + .3576*g + .1805*b) / .95047), y = f(.2126*r + .7152*g + .0722*b), z = f((.0193*r + .1192*g + .9505*b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

// CIEDE2000: the standard measure of how different two colors look to a person.
export function deltaE([L1, a1, b1], [L2, a2, b2]) {
  const rad = Math.PI / 180, C = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2;
  const G = .5 * (1 - Math.sqrt(C ** 7 / (C ** 7 + 25 ** 7)));
  const p1 = a1 * (1 + G), p2 = a2 * (1 + G), c1 = Math.hypot(p1, b1), c2 = Math.hypot(p2, b2);
  const hue = (b, a) => (a === 0 && b === 0 ? 0 : (Math.atan2(b, a) / rad + 360) % 360);
  const h1 = hue(b1, p1), h2 = hue(b2, p2);
  let dh = c1 * c2 === 0 ? 0 : h2 - h1;
  if (dh > 180) dh -= 360; else if (dh < -180) dh += 360;
  const dL = L2 - L1, dC = c2 - c1, dH = 2 * Math.sqrt(c1 * c2) * Math.sin(dh / 2 * rad);
  const L = (L1 + L2) / 2, Cm = (c1 + c2) / 2;
  let h = h1 + h2;
  if (c1 * c2 !== 0) h = Math.abs(h1 - h2) <= 180 ? h / 2 : h < 360 ? (h + 360) / 2 : (h - 360) / 2;
  const T = 1 - .17*Math.cos((h-30)*rad) + .24*Math.cos(2*h*rad) + .32*Math.cos((3*h+6)*rad) - .2*Math.cos((4*h-63)*rad);
  const SL = 1 + .015 * (L - 50) ** 2 / Math.sqrt(20 + (L - 50) ** 2), SC = 1 + .045 * Cm, SH = 1 + .015 * Cm * T;
  const RT = -2 * Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)) * Math.sin(60 * Math.exp(-(((h - 275) / 25) ** 2)) * rad);
  return Math.sqrt((dL/SL)**2 + (dC/SC)**2 + (dH/SH)**2 + RT * (dC/SC) * (dH/SH));
}

export const difference = (a, b) => deltaE(toLab(mixLinear(a)), toLab(mixLinear(b)));
// 100 is indistinguishable by eye; a clear but related color lands in the 60s.
export const scoreFor = (dE) => Math.round(100 * Math.exp(-((Math.max(0, dE - .4) / 22) ** 1.15)));

// Which single change would help most? Tries adding or removing each available pigment.
export function advise(vol, target, allowed, floor = []) {
  const goal = toLab(mixLinear(target)), now = deltaE(toLab(mixLinear(vol)), goal);
  const total = vol.reduce((a, b) => a + b, 0);
  let best = { gain: 0 };
  for (const p of allowed) {
    for (let i = 1; i <= 40; i++) {
      for (const dir of [1, -1]) {
        const amount = dir > 0 ? total * 1.6 * (i / 40) ** 2 : (vol[p] - (floor[p] || 0)) * i / 40;
        if (amount <= 0) continue;
        const v = vol.slice(); v[p] += dir * amount;
        if (v.reduce((a, b) => a + b, 0) <= 0) continue;
        const gain = now - deltaE(toLab(mixLinear(v)), goal) - (dir > 0 ? 0 : .3);
        if (gain > best.gain) best = { gain, slot: p, dir, amount, share: amount / total };
      }
    }
  }
  return { ...best, now };
}
