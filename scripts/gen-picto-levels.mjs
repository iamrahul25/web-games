// Generates public/picto-sums/levels.js: 100 picture-equation puzzles.
// Each level hides one integer "unit value" per icon type. An icon drawn k times is worth k × unit.
// Definition rows are triangular (each row brings in exactly one new icon, used linearly),
// so every puzzle has exactly one solution.
import { writeFileSync } from 'node:fs';

const THEMES = [
  ['apple', 'banana', 'strawberry', 'orange'],
  ['donut', 'cupcake', 'icecream', 'lollipop'],
  ['cat', 'frog', 'chick', 'panda'],
  ['gift', 'balloon', 'crown', 'star'],
  ['mushroom', 'cactus', 'flower', 'tree'],
];

function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

/** Evaluates terms with × before + and −. val(term) gives each term's value. */
export function evaluate(terms, ops, val) {
  const vs = [val(terms[0], 0)], os = [];
  for (let i = 0; i < ops.length; i++) {
    const v = val(terms[i + 1], i + 1);
    if (ops[i] === '×') vs[vs.length - 1] *= v; else { vs.push(v); os.push(ops[i]); }
  }
  let r = vs[0];
  for (let i = 0; i < os.length; i++) r = os[i] === '+' ? r + vs[i + 1] : r - vs[i + 1];
  return r;
}
function leftToRight(terms, ops, val) {
  let r = val(terms[0], 0);
  for (let i = 0; i < ops.length; i++) { const v = val(terms[i + 1], i + 1); r = ops[i] === '+' ? r + v : ops[i] === '−' ? r - v : r * v; }
  return r;
}

function params(L) {
  return {
    n: L <= 6 ? 2 : L <= 40 ? 3 : L <= 60 ? (L % 2 ? 4 : 3) : 4,
    maxU: L <= 10 ? 9 : L <= 30 ? 12 : L <= 60 ? 15 : 20,
    defOps: L <= 40 ? ['+'] : L <= 60 ? ['+', '+', '−'] : ['+', '−', '×'],
    qMul: L > 10 && !(L >= 21 && L <= 27),
    qMinus: L > 60,
    trick: L >= 21,
    trickTypes: L < 41 ? 1 : L < 76 ? 2 : 3,
    mixedDefs: L >= 76,
    shuffleRows: L >= 41,
    qTerms: L <= 10 ? 3 : L <= 40 ? 3 + (L % 3 === 0 ? 1 : 0) : 4,
    maxTotal: L <= 20 ? 60 : L <= 60 ? 150 : 300,
  };
}

function makeLevel(L) {
  const P = params(L);
  for (let attempt = 0; attempt < 20000; attempt++) {
    const r = rng(L * 7919 + attempt * 104729 + 13);
    const pick = (a) => a[Math.floor(r() * a.length)];
    const n = P.n;
    // unit values, all different
    const u = [];
    while (u.length < n) { const v = 2 + Math.floor(r() * (P.maxU - 1)); if (!u.includes(v)) u.push(v); }
    // how many copies each type shows in the definition rows
    const c = u.map(() => (P.trick ? (r() < 0.55 ? 2 : r() < 0.5 ? 3 : 1) : 1));
    const cnt = (t) => (P.mixedDefs && r() < 0.3 ? 1 + Math.floor(r() * 3) : c[t]);
    const rows = [];
    let ok = true;
    for (let i = 0; i < n && ok; i++) {
      let row = null;
      for (let tries = 0; tries < 200 && !row; tries++) {
        let terms, ops;
        if (i === 0) { terms = [0, 0, 0].map((t) => [t, cnt(t)]); ops = ['+', '+']; }
        else {
          const types = [0, 1, 2].map(() => (r() < 0.55 ? i : Math.floor(r() * i)));
          if (!types.includes(i) || types.every((t) => t === i)) continue;
          terms = types.map((t) => [t, cnt(t)]);
          ops = [pick(P.defOps), pick(P.defOps)];
          // the new icon must appear linearly: never two new icons multiplied together
          let bad = false;
          for (let k = 0; k < ops.length; k++) if (ops[k] === '×' && terms[k][0] === i && terms[k + 1][0] === i) bad = true;
          if (bad) continue;
        }
        const at = (x) => evaluate(terms, ops, ([t, k]) => k * (t === i ? x : u[t]));
        const d1 = at(2) - at(1), d2 = at(3) - at(2);
        if (d1 !== d2 || d1 === 0) continue;
        const total = at(u[i]);
        if (total <= 0 || total > P.maxTotal) continue;
        row = { t: terms, o: ops, r: total };
      }
      if (!row) ok = false; else rows.push(row);
    }
    if (!ok) continue;
    // question row: every icon appears at least once
    const qn = Math.max(P.qTerms, n);
    const qt = Array.from({ length: n }, (_, k) => k);
    while (qt.length < qn) qt.push(Math.floor(r() * n));
    for (let k = qt.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [qt[k], qt[j]] = [qt[j], qt[k]]; }
    const qc = qt.map((t) => c[t]);
    if (P.trick) {
      // change how many copies some icons show
      const tricked = new Set();
      const order = [...qt.keys()].sort(() => r() - 0.5);
      for (const k of order) {
        if (tricked.size >= P.trickTypes) break;
        const t = qt[k]; if (tricked.has(t)) continue;
        let v; do v = 1 + Math.floor(r() * 3); while (v === c[t]);
        qc[k] = v; tricked.add(t);
      }
    }
    const terms = qt.map((t, k) => [t, qc[k]]);
    const opsPool = ['+', ...(P.qMul ? ['×', '×'] : []), ...(P.qMinus ? ['−'] : [])];
    const ops = terms.slice(1).map(() => pick(opsPool));
    if (P.qMul && !ops.includes('×')) continue;
    const val = ([t, k]) => k * u[t];
    const a = evaluate(terms, ops, val);
    if (a < 5 || a > 999) continue;
    const sig = (t) => t.map(([x, k]) => x * 10 + k).sort().join();
    if (rows.some((rw) => rw.r === a || sig(rw.t) === sig(terms))) continue;
    const ltr = leftToRight(terms, ops, val);
    const naive = evaluate(terms, ops, ([t]) => c[t] * u[t]);
    if (P.qMul && ltr === a) continue;
    if (P.trick && naive === a) continue;
    if (P.shuffleRows) for (let k = rows.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [rows[k], rows[j]] = [rows[j], rows[k]]; }
    const th = (L * 3 + Math.floor(L / 5)) % THEMES.length;
    const icons = [...THEMES[th]].sort(() => r() - 0.5).slice(0, n);
    return { th, icons, u, rows, q: { t: terms, o: ops }, a, ltr: ltr === a ? null : ltr, naive: naive === a ? null : naive };
  }
  throw new Error('could not make level ' + L);
}

const levels = [];
for (let L = 1; L <= 100; L++) levels.push(makeLevel(L));
writeFileSync(new URL('../public/picto-sums/levels.js', import.meta.url), `// Generated by scripts/gen-picto-levels.mjs\nwindow.PICTO_LEVELS = ${JSON.stringify(levels)};\n`);
console.log('ok', levels.length, levels.map((l) => l.a).join(' '));
