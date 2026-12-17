/* Mind Meter: nine quick brain tests (reaction, aim, sequence, digit span, visual memory, word memory, chimp test,
   Stroop and Tap Storm), each scored against typical human results and against everyone who played here.
   Views are plain DOM, built from template strings; the neural background and confetti are canvas 2D; every sound is
   synthesised. Scores are kept in this browser and posted to /api/bench (backend/src/routes/bench.js), which names each
   player on the boards: a signed-in player's site name, else "Guest" and a short id. */
(() => {
  'use strict';

  /* ================================================================================================================
     helpers
     ================================================================================================================ */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (n) => Math.floor(Math.random() * n);
  const pick = (a) => a[rnd(a.length)];
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const nf = (v) => Number(v).toLocaleString('en-US');
  const app = $('#app');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ================================================================================================================
     saved state
     ================================================================================================================ */
  const KEY = 'mind-meter-v1';

  let S = { v: 1, sound: true, best: {}, hist: {}, plays: 0, ms: 0, tapMode: 'tap10', seen: false };
  try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* storage blocked */ }
  delete S.nick; // older versions picked a random nickname; the server names players now
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } };
  save();

  /* ================================================================================================================
     light / dark
     Follows the site: its choice is saved as "oolo:theme" (same origin), and the site's game frame also writes
     <html data-theme>. index.html applies it before first paint; the toggle here saves it back, so the site and every
     other open page switch with it.
     ================================================================================================================ */
  const THEME_KEY = 'oolo:theme', root = document.documentElement;
  let light = root.dataset.theme === 'light';
  const savedTheme = () => { try { const t = localStorage.getItem(THEME_KEY); return t === 'light' || t === 'dark' ? t : null; } catch (e) { return null; } };
  function syncTheme() {
    light = root.dataset.theme === 'light';
    const meta = document.querySelector('meta[name=theme-color]');
    if (meta) meta.content = light ? '#f3f1ff' : '#0b0d26';
    $$('[data-act="theme"]').forEach((b) => { b.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode'); b.title = b.getAttribute('aria-label'); });
  }
  function setTheme(t) {
    root.classList.add('theming'); root.dataset.theme = t;
    try { localStorage.setItem(THEME_KEY, t); } catch (e) { /* storage blocked */ }
    clearTimeout(setTheme.h); setTheme.h = setTimeout(() => root.classList.remove('theming'), 450);
  }
  new MutationObserver(syncTheme).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', (e) => { if (!savedTheme()) root.dataset.theme = e.matches ? 'light' : 'dark'; });
  addEventListener('storage', (e) => { if (e.key === THEME_KEY && (e.newValue === 'light' || e.newValue === 'dark')) root.dataset.theme = e.newValue; });

  /* ================================================================================================================
     sound (all synthesised) and haptics
     ================================================================================================================ */
  let ac = null, master = null;
  function audio() {
    if (!S.sound) return null;
    if (!ac) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        const comp = ac.createDynamicsCompressor();
        comp.connect(ac.destination);
        master = ac.createGain(); master.gain.value = 0.4; master.connect(comp);
      } catch (e) { return null; }
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(f, d, type = 'sine', v = 0.2, f2 = 0, delay = 0) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0005, t + d);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.05);
  }
  function noise(d, v = 0.15, hp = 1200, delay = 0) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + delay, len = Math.floor(a.sampleRate * d), buf = a.createBuffer(1, len, a.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = buf; f.type = 'highpass'; f.frequency.value = hp; g.gain.value = v;
    s.connect(f); f.connect(g); g.connect(master); s.start(t);
  }
  const NOTES = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784];
  const sfx = {
    click: () => tone(620, 0.05, 'triangle', 0.12),
    tick: (p = 0) => tone(900 + p * 40, 0.03, 'square', 0.04),
    pop: (p = 0) => { tone(500 + p * 25, 0.09, 'sine', 0.22, 1100 + p * 30); noise(0.05, 0.06, 3000); },
    good: (p = 0) => { tone(660 + p * 30, 0.12, 'triangle', 0.16); tone(990 + p * 45, 0.16, 'triangle', 0.12, 0, 0.07); },
    bad: () => { tone(180, 0.28, 'sawtooth', 0.13, 90); tone(140, 0.3, 'square', 0.06, 70); },
    go: () => { tone(880, 0.12, 'square', 0.1); tone(1320, 0.18, 'triangle', 0.12, 0, 0.04); },
    beep: (hi) => tone(hi ? 1046 : 523, hi ? 0.3 : 0.14, 'triangle', 0.16),
    pad: (i) => { tone(NOTES[i], 0.38, 'sine', 0.24); tone(NOTES[i] * 2, 0.25, 'triangle', 0.05); },
    level: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, 'triangle', 0.13, 0, i * 0.07)),
    best: () => [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, 0.3, 'triangle', 0.13, 0, i * 0.08)),
    whoosh: () => noise(0.35, 0.08, 600),
    flip: () => tone(380, 0.08, 'sine', 0.1, 700),
  };
  const buzz = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* ignore */ } };

  /* ================================================================================================================
     statistics
     ================================================================================================================ */
  function phi(z) { // standard normal CDF
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const d = 0.3989423 * Math.exp(-z * z / 2);
    const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return z > 0 ? 1 - p : p;
  }
  function invPhi(p) { // Acklam's inverse normal
    p = clamp(p, 1e-6, 1 - 1e-6);
    const a = [-39.6968302866538, 220.946098424521, -275.928510446969, 138.357751867269, -30.6647980661472, 2.50662827745924];
    const b = [-54.4760987982241, 161.585836858041, -155.698979859887, 66.8013118877197, -13.2806815528857];
    const c = [-0.00778489400243029, -0.322396458041136, -2.40075827716184, -2.54973253934373, 4.37466414146497, 2.93816398269878];
    const d = [0.00778469570904146, 0.32246712907004, 2.445134137143, 3.75440866190742];
    const q = p < 0.02425 ? Math.sqrt(-2 * Math.log(p)) : p > 0.97575 ? Math.sqrt(-2 * Math.log(1 - p)) : 0;
    if (p < 0.02425) return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    if (p > 0.97575) return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    const r = p - 0.5, s = r * r;
    return (((((a[0] * s + a[1]) * s + a[2]) * s + a[3]) * s + a[4]) * s + a[5]) * r / (((((b[0] * s + b[1]) * s + b[2]) * s + b[3]) * s + b[4]) * s + 1);
  }
  const zOf = (n, x) => (n[0] === 'ln' ? (Math.log(Math.max(1, x)) - Math.log(n[1])) / n[2] : (x - n[1]) / n[2]);
  /** Share of people this score beats, 0..1, from the test's typical-human curve. */
  const beatPop = (sp, x) => { const c = phi(zOf(sp.norm, x)); return sp.lower ? 1 - c : c; };
  const quantile = (sp, p) => { const z = invPhi(sp.lower ? 1 - p : p); return sp.norm[0] === 'ln' ? sp.norm[1] * Math.exp(sp.norm[2] * z) : sp.norm[1] + sp.norm[2] * z; };
  const pdf = (n, x) => {
    if (n[0] === 'ln') { if (x <= 0) return 0; const z = (Math.log(x) - Math.log(n[1])) / n[2]; return Math.exp(-z * z / 2) / (x * n[2]); }
    const z = (x - n[1]) / n[2]; return Math.exp(-z * z / 2) / n[2];
  };
  const pctText = (p) => { const v = clamp(p * 100, 0.1, 99.9); return v >= 99 || v < 1 ? v.toFixed(1) : String(Math.round(v)); };
  const verdict = (p) => p >= 0.99 ? 'Superhuman' : p >= 0.9 ? 'Elite' : p >= 0.75 ? 'Excellent' : p >= 0.55 ? 'Great' : p >= 0.35 ? 'Good' : p >= 0.15 ? 'Not bad' : 'Warming up';

  /* ================================================================================================================
     icons and art
     ================================================================================================================ */
  const ICON = {
    reaction: '<svg viewBox="0 0 48 48"><path d="M28 3 9 27h13l-4 18 21-26H26l2-16z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>',
    aim: '<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"><circle cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="8"/><circle cx="24" cy="24" r="2.5" fill="#fff"/><path d="M24 2v8M24 38v8M2 24h8M38 24h8"/></svg>',
    sequence: '<svg viewBox="0 0 48 48">' + [0, 1, 2].map((r) => [0, 1, 2].map((c) => `<rect x="${5 + c * 13.5}" y="${5 + r * 13.5}" width="11" height="11" rx="3.5" fill="#fff" opacity="${[0, 4, 8].includes(r * 3 + c) ? 1 : 0.35}"/>`).join('')).join('') + '<path d="M10 10 L24 24 L38 38" stroke="#fff" stroke-width="2" stroke-dasharray="2 3" fill="none" opacity=".7"/></svg>',
    number: '<svg viewBox="0 0 48 48"><rect x="3" y="11" width="42" height="26" rx="9" fill="rgba(255,255,255,.28)"/><text x="24" y="31" text-anchor="middle" font-size="16" font-weight="900" fill="#fff" font-family="Outfit,sans-serif" letter-spacing="1">739</text></svg>',
    visual: '<svg viewBox="0 0 48 48">' + [...Array(16)].map((_, i) => `<rect x="${4 + (i % 4) * 10.5}" y="${4 + Math.floor(i / 4) * 10.5}" width="8.5" height="8.5" rx="2.5" fill="#fff" opacity="${[1, 6, 7, 12, 14].includes(i) ? 1 : 0.3}"/>`).join('') + '</svg>',
    verbal: '<svg viewBox="0 0 48 48"><path d="M8 7h32a5 5 0 0 1 5 5v18a5 5 0 0 1-5 5H22l-9 8v-8H8a5 5 0 0 1-5-5V12a5 5 0 0 1 5-5z" fill="#fff"/><text x="24" y="28.5" text-anchor="middle" font-size="15" font-weight="900" fill="#b5179e" font-family="Outfit,sans-serif">Aa</text></svg>',
    chimp: '<svg viewBox="0 0 48 48"><circle cx="8" cy="23" r="6.5" fill="#6b3f1f"/><circle cx="40" cy="23" r="6.5" fill="#6b3f1f"/><circle cx="8" cy="23" r="3.5" fill="#f3c99a"/><circle cx="40" cy="23" r="3.5" fill="#f3c99a"/><ellipse cx="24" cy="23" rx="16" ry="17" fill="#6b3f1f"/><path d="M14 22c0-6 4-9 10-9s10 3 10 9c3 3 3 8 0 12-2 4-6 6-10 6s-8-2-10-6c-3-4-3-9 0-12z" fill="#f3c99a"/><circle cx="19" cy="21" r="2.6" fill="#2a1608"/><circle cx="29" cy="21" r="2.6" fill="#2a1608"/><circle cx="19.8" cy="20.2" r=".9" fill="#fff"/><circle cx="29.8" cy="20.2" r=".9" fill="#fff"/><path d="M21.5 28h5M18 33q6 4 12 0" stroke="#7a4a2a" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
    stroop: '<svg viewBox="0 0 48 48"><rect x="3" y="9" width="42" height="30" rx="10" fill="#fff"/><text x="24" y="30" text-anchor="middle" font-size="15" font-weight="900" fill="#ff3d6e" font-family="Outfit,sans-serif">BLUE</text><circle cx="10" cy="43" r="3" fill="#3d8bff"/><circle cx="19" cy="43" r="3" fill="#ffd166"/><circle cx="28" cy="43" r="3" fill="#2fe07a"/><circle cx="37" cy="43" r="3" fill="#ff3d6e"/></svg>',
    tap: '<svg viewBox="0 0 48 48" fill="none"><circle cx="22" cy="14" r="6" stroke="#fff" stroke-width="2.5" opacity=".9"/><circle cx="22" cy="14" r="11.5" stroke="#fff" stroke-width="2" opacity=".45"/><path d="M19 15v15l-3.5-3a3 3 0 0 0-4.3 4.2l7.5 8.8c1.7 2 4 3 6.6 3H31c4.4 0 8-3.6 8-8v-8.5a3 3 0 0 0-6 0V25v-1.5a3 3 0 0 0-6 0V25v-3a3 3 0 0 0-6 0v3V15a3 3 0 0 0-6 0z" fill="#fff" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></svg>',
  };
  const UI = {
    back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    sound: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path class="w" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/><path class="x" d="m16 9 6 6m0-6-6 6"/></svg>',
    theme: '<svg viewBox="0 0 24 24"><g class="sun"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></g><path class="moon" d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>',
    trophy: '<svg viewBox="0 0 24 24"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.5a3.5 3.5 0 0 0 3.8 4M16 6h3.5a3.5 3.5 0 0 1-3.8 4M12 13v4M8 20h8M9.5 17h5"/></svg>',
    retry: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4"/></svg>',
    share: '<svg viewBox="0 0 24 24"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    grid: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg>',
    bulb: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>',
    chart: '<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    users: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 4 6"/></svg>',
    dice: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/></svg>',
    ladder: '<svg viewBox="0 0 24 24"><path d="M7 3v18M17 3v18M7 7h10M7 12h10M7 17h10"/></svg>',
  };

  const MASCOT = `<svg class="mascot" viewBox="0 0 200 190" aria-hidden="true">
    <defs><radialGradient id="mmBrain" cx="38%" cy="28%" r="85%"><stop offset="0" stop-color="#ffd3f0"/><stop offset=".55" stop-color="#ff83cf"/><stop offset="1" stop-color="#c13f90"/></radialGradient></defs>
    <path class="syn" d="M18 60 C 2 90, 10 130, 34 150" stroke="#5ce1ff" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path class="syn" d="M182 70 C 198 100, 190 135, 166 152" stroke="#ffd166" stroke-width="3" fill="none" stroke-linecap="round" style="animation-delay:-1.2s"/>
    <g fill="url(#mmBrain)">
      <circle cx="62" cy="68" r="38"/><circle cx="100" cy="48" r="40"/><circle cx="140" cy="66" r="38"/>
      <circle cx="160" cy="104" r="30"/><circle cx="40" cy="106" r="30"/><circle cx="72" cy="126" r="36"/><circle cx="128" cy="126" r="36"/><circle cx="100" cy="100" r="44"/>
    </g>
    <g stroke="#b13684" stroke-width="4" fill="none" stroke-linecap="round" opacity=".55">
      <path d="M100 14 C 92 40, 108 58, 98 78"/><path d="M50 50 q 14 4 16 18"/><path d="M146 46 q -14 6 -12 20"/>
      <path d="M30 98 q 14 -2 20 10"/><path d="M170 96 q -14 -2 -20 10"/><path d="M62 142 q 6 -12 20 -10"/><path d="M138 142 q -6 -12 -20 -10"/>
    </g>
    <ellipse cx="66" cy="120" rx="10" ry="6" fill="#ff4fa3" opacity=".45"/><ellipse cx="134" cy="120" rx="10" ry="6" fill="#ff4fa3" opacity=".45"/>
    <g><ellipse cx="82" cy="98" rx="14" ry="16" fill="#fff"/><circle cx="85" cy="101" r="7.5" fill="#1b1340"/><circle cx="88" cy="97" r="2.6" fill="#fff"/><ellipse class="lid" cx="82" cy="98" rx="15" ry="17" fill="#ff8fd0"/></g>
    <g><ellipse cx="118" cy="98" rx="14" ry="16" fill="#fff"/><circle cx="121" cy="101" r="7.5" fill="#1b1340"/><circle cx="124" cy="97" r="2.6" fill="#fff"/><ellipse class="lid" cx="118" cy="98" rx="15" ry="17" fill="#ff8fd0"/></g>
    <path d="M88 126 Q100 138 112 126" stroke="#5a1745" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <path class="spark" d="M24 30 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="#ffd166"/>
    <path class="spark" d="M176 26 l2.4 6 6 2.4 -6 2.4 -2.4 6 -2.4 -6 -6 -2.4 6 -2.4z" fill="#5ce1ff"/>
    <path class="spark" d="M184 160 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#c9a6ff"/>
  </svg>`;

  /* animated how-to-play pictures (SMIL) */
  const win = (a, b, dur, lo = 0.2, hi = 1, attr = 'opacity') => `<animate attributeName="${attr}" values="${lo};${lo};${hi};${hi};${lo};${lo}" keyTimes="0;${a.toFixed(3)};${(a + 0.01).toFixed(3)};${b.toFixed(3)};${(b + 0.01).toFixed(3)};1" dur="${dur}s" repeatCount="indefinite"/>`;
  const DEMO = {
    reaction: () => `<svg viewBox="0 0 300 260"><rect x="40" y="26" width="220" height="170" rx="26" fill="#5a1a3a"><animate attributeName="fill" values="#5a1a3a;#5a1a3a;#22d488;#22d488;#5a1a3a" keyTimes="0;.5;.51;.85;1" dur="3.2s" repeatCount="indefinite"/></rect>
      <g opacity="1">${win(0.5, 0.85, 3.2, 1, 0)}<text x="150" y="118" text-anchor="middle" fill="#ffb3cf" font-size="22" font-weight="800" font-family="Outfit">Wait for green…</text></g>
      <g opacity="0">${win(0.5, 0.85, 3.2, 0, 1)}<path d="M160 52 124 112h22l-7 40 38-58h-23l6-42z" fill="#fff"/><text x="150" y="182" text-anchor="middle" fill="#063a20" font-size="22" font-weight="900" font-family="Outfit">TAP!</text></g>
      <g><animateTransform attributeName="transform" type="translate" values="0 30;0 30;0 0;0 30" keyTimes="0;.52;.58;1" dur="3.2s" repeatCount="indefinite"/><circle cx="214" cy="200" r="14" fill="#fff" opacity=".25"/><path d="M206 206v-24a6 6 0 0 1 12 0v14l14 4c4 1 6 5 5 9l-3 13h-24z" fill="#ffe0c2" stroke="#7a4a2a" stroke-width="2.5" stroke-linejoin="round"/></g></svg>`,
    aim: () => {
      const P = [[80, 70], [220, 90], [120, 190], [230, 200]];
      const n = P.length, dur = 3.6;
      return `<svg viewBox="0 0 300 260"><rect x="14" y="14" width="272" height="232" rx="26" fill="currentColor" fill-opacity=".04" stroke="currentColor" stroke-opacity=".14"/>
        ${P.map(([x, y], i) => `<g opacity="0">${win(i / n, (i + 0.95) / n - 0.01, dur, 0, 1)}<circle cx="${x}" cy="${y}" r="26" fill="#ff4d6d"/><circle cx="${x}" cy="${y}" r="18" fill="#fff"/><circle cx="${x}" cy="${y}" r="10" fill="#ff4d6d"/><circle cx="${x}" cy="${y}" r="4" fill="#fff"/></g>`).join('')}
        <g><animateMotion dur="${dur}s" repeatCount="indefinite" path="M150 130 L${P[0].join(' ')} L${P[1].join(' ')} L${P[2].join(' ')} L${P[3].join(' ')}" keyPoints="0;.2;.25;.45;.5;.7;.75;.95;1" keyTimes="0;.18;.25;.43;.5;.68;.75;.93;1" calcMode="linear"/><path d="M0 -14v10M0 4v10M-14 0h10M4 0h10" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle r="3" fill="currentColor"/></g></svg>`;
    },
    sequence: () => {
      const C = ['#ff5c8a', '#ffb627', '#3dffa8', '#3dd8ff', '#8b6cff', '#ff7a3d', '#c77dff', '#2fe0d0', '#ffd166'];
      const order = [4, 0, 8, 2], dur = 4.4, slot = 0.12;
      return `<svg viewBox="0 0 300 260">${C.map((c, i) => {
        const x = 63 + (i % 3) * 60, y = 43 + Math.floor(i / 3) * 60;
        const k = order.indexOf(i);
        return `<g><rect x="${x}" y="${y}" width="52" height="52" rx="13" fill="${c}" opacity=".28">${k < 0 ? '' : win(0.05 + k * slot, 0.05 + k * slot + 0.08, dur, 0.28, 1)}</rect>${k < 0 ? '' : `<rect x="${x}" y="${y}" width="52" height="52" rx="13" fill="none" stroke="currentColor" stroke-width="3" opacity="0">${win(0.55 + k * 0.09, 0.55 + k * 0.09 + 0.05, dur, 0, 1)}</rect>`}</g>`;
      }).join('')}<text x="150" y="245" text-anchor="middle" class="dl" fill="#a3a7d6" font-size="14" font-weight="700" font-family="Outfit">Watch… then repeat</text></svg>`;
    },
    number: () => `<svg viewBox="0 0 300 260"><g>${win(0.02, 0.45, 4, 0, 1)}<text x="150" y="120" text-anchor="middle" fill="currentColor" font-size="54" font-weight="900" font-family="Outfit" letter-spacing="8">48159</text>
      <rect x="60" y="150" width="180" height="8" rx="4" fill="currentColor" fill-opacity=".12"/><rect x="60" y="150" width="180" height="8" rx="4" fill="#2ee6a6"><animate attributeName="width" values="180;180;0;0" keyTimes="0;.02;.45;1" dur="4s" repeatCount="indefinite"/></rect></g>
      <g opacity="0">${win(0.47, 0.97, 4, 0, 1)}<rect x="40" y="80" width="220" height="64" rx="18" class="sk" fill="rgba(0,0,0,.3)" stroke="#2ee6a6" stroke-width="2"/>
      ${'48159'.split('').map((d, i) => `<text x="${86 + i * 32}" y="124" text-anchor="middle" fill="currentColor" font-size="34" font-weight="900" font-family="Outfit" opacity="0">${win(0.52 + i * 0.07, 0.97, 4, 0, 1)}${d}</text>`).join('')}
      <text x="150" y="190" text-anchor="middle" class="ok" fill="#3dffa8" font-size="20" font-weight="800" font-family="Outfit" opacity="0">${win(0.9, 0.97, 4, 0, 1)}Correct! +1 digit</text></g></svg>`,
    visual: () => {
      const lit = [1, 6, 7, 12, 14], dur = 4.2;
      return `<svg viewBox="0 0 300 260">${[...Array(16)].map((_, i) => {
        const x = 70 + (i % 4) * 42, y = 40 + Math.floor(i / 4) * 42, k = lit.indexOf(i);
        return `<rect x="${x}" y="${y}" width="36" height="36" rx="8" fill="currentColor" fill-opacity=".1" stroke="currentColor" stroke-opacity=".16"/>${k < 0 ? '' : `<rect x="${x}" y="${y}" width="36" height="36" rx="8" fill="#5cd8ff" opacity="0">${win(0.04, 0.3, dur, 0, 1)}</rect><rect x="${x}" y="${y}" width="36" height="36" rx="8" class="vk" fill="#fff" opacity="0">${win(0.45 + k * 0.08, 0.96, dur, 0, 1)}</rect>`}`;
      }).join('')}<text x="150" y="232" text-anchor="middle" class="dl" fill="#a3a7d6" font-size="14" font-weight="700" font-family="Outfit">Remember the glowing tiles</text></svg>`;
    },
    verbal: () => `<svg viewBox="0 0 300 260"><rect x="60" y="40" width="180" height="96" rx="22" fill="currentColor" fill-opacity=".08" stroke="currentColor" stroke-opacity=".18"/>
      ${[['comet', 0], ['maple', 1], ['comet', 2]].map(([w, i]) => `<text x="150" y="102" text-anchor="middle" fill="currentColor" font-size="36" font-weight="900" font-family="Outfit" opacity="0">${win(i / 3 + 0.01, (i + 1) / 3 - 0.02, 4.5, 0, 1)}${w}</text>`).join('')}
      <rect x="56" y="160" width="86" height="46" rx="14" fill="#8b6cff"/><text x="99" y="189" text-anchor="middle" fill="#fff" font-size="16" font-weight="800" font-family="Outfit">SEEN</text>
      <rect x="158" y="160" width="86" height="46" rx="14" fill="#00d2a8"/><text x="201" y="189" text-anchor="middle" fill="#062026" font-size="16" font-weight="800" font-family="Outfit">NEW</text>
      <rect x="156" y="158" width="90" height="50" rx="16" fill="none" stroke="currentColor" stroke-width="3" opacity="0">${win(0.2, 0.3, 4.5, 0, 1)}</rect>
      <rect x="156" y="158" width="90" height="50" rx="16" fill="none" stroke="currentColor" stroke-width="3" opacity="0">${win(0.53, 0.63, 4.5, 0, 1)}</rect>
      <rect x="54" y="158" width="90" height="50" rx="16" fill="none" stroke="currentColor" stroke-width="3" opacity="0">${win(0.86, 0.96, 4.5, 0, 1)}</rect></svg>`,
    chimp: () => {
      const cells = [[0, 1], [3, 0], [5, 2], [2, 3], [4, 1]], dur = 4.6;
      return `<svg viewBox="0 0 300 260">${cells.map(([c, r], i) => {
        const x = 30 + c * 42, y = 40 + r * 42;
        return `<g opacity="1">${win(0.42 + i * 0.1, 0.99, dur, 1, 0)}<rect x="${x}" y="${y}" width="36" height="36" rx="9" fill="currentColor" fill-opacity=".08" stroke="currentColor" stroke-width="2"/><text x="${x + 18}" y="${y + 25}" text-anchor="middle" fill="currentColor" font-size="20" font-weight="900" font-family="Outfit">${i + 1}</text>
          <rect x="${x}" y="${y}" width="36" height="36" rx="9" fill="#ffae42" opacity="0">${win(0.34, 0.99, dur, 0, 1)}</rect></g>`;
      }).join('')}<text x="150" y="232" text-anchor="middle" class="dl" fill="#a3a7d6" font-size="14" font-weight="700" font-family="Outfit">Tap 1, 2, 3… from memory</text></svg>`;
    },
    stroop: () => {
      const W = [['BLUE', '#ff3d6e', 3], ['GREEN', '#ffd166', 1], ['RED', '#3d8bff', 0]];
      const K = ['#3d8bff', '#ffd166', '#2fe07a', '#ff3d6e'];
      return `<svg viewBox="0 0 300 260">${W.map(([w, c], i) => `<text x="150" y="112" text-anchor="middle" fill="${c}" font-size="56" font-weight="900" font-family="Outfit" opacity="0">${win(i / 3 + 0.01, (i + 1) / 3 - 0.02, 4.5, 0, 1)}${w}</text>`).join('')}
        ${K.map((c, i) => `<rect x="${28 + i * 64}" y="160" width="52" height="52" rx="14" fill="${c}"/>`).join('')}
        ${W.map(([, , k], i) => `<rect x="${24 + k * 64}" y="156" width="60" height="60" rx="17" fill="none" stroke="currentColor" stroke-width="3.5" opacity="0">${win(i / 3 + 0.18, (i + 1) / 3 - 0.04, 4.5, 0, 1)}</rect>`).join('')}
        <text x="150" y="244" text-anchor="middle" class="dl" fill="#a3a7d6" font-size="14" font-weight="700" font-family="Outfit">Tap the INK colour, not the word</text></svg>`;
    },
    tap: () => `<svg viewBox="0 0 300 260"><defs><linearGradient id="tg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f857a6"/><stop offset="1" stop-color="#ff5858"/></linearGradient></defs>
      ${[0, 0.33, 0.66].map((d) => `<circle cx="150" cy="122" r="70" fill="none" stroke="#ff8fb8" stroke-width="4"><animate attributeName="r" values="70;112" dur="1s" begin="${d}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".8;0" dur="1s" begin="${d}s" repeatCount="indefinite"/></circle>`).join('')}
      <g><animateTransform attributeName="transform" type="scale" values="1;.94;1" dur=".33s" repeatCount="indefinite" additive="sum"/><circle cx="150" cy="122" r="70" fill="url(#tg)"/></g>
      <text x="150" y="138" text-anchor="middle" fill="#fff" font-size="44" font-weight="900" font-family="Outfit">TAP</text>
      <text x="150" y="232" text-anchor="middle" class="dl" fill="#a3a7d6" font-size="14" font-weight="700" font-family="Outfit">As many taps as you can</text></svg>`,
  };

  /* ================================================================================================================
     the tests
     ================================================================================================================ */
  const TESTS = [
    {
      id: 'reaction', name: 'Lightning Reflex', axis: 'Reflex', cat: 'Speed', time: '30 sec', c1: '#ffb627', c2: '#ff6a3d',
      short: 'Tap the instant the screen flashes green.',
      lead: 'Wait for the flash. Strike like lightning. Five rounds tell us how quick your eyes, brain and finger really are.',
      steps: ['Tap to start. The screen turns dark red.', 'The moment it flashes <b>green</b>, tap anywhere.', 'Five rounds. Your score is the average time.'],
      measures: '<b>Processing speed</b>: the time from seeing a signal to moving a muscle.',
      facts: [
        'A light signal needs only about <b>20 to 40 ms</b> to reach your brain from your eye; most of your reaction time is the brain deciding to act.',
        'People usually react faster to sound than to light: about <b>150 to 170 ms</b> for a beep against <b>190 to 250 ms</b> for a flash in lab tests.',
        'In sprinting, any move within <b>100 ms</b> of the gun is a false start: that is treated as a guess, not a reaction.',
        'Sleep, warm-up and focus matter. Tiredness can add <b>tens of milliseconds</b> to your reaction time.',
      ],
    },
    {
      id: 'aim', name: 'Target Rush', axis: 'Aim', cat: 'Precision', time: '30 sec', c1: '#ff4d6d', c2: '#ff9a8b',
      short: 'Hit 25 targets as fast as you can.',
      lead: 'Targets pop up all over the arena. Snap to each one. Speed and accuracy both count.',
      steps: ['Tap the first target to start the clock.', 'A new target appears somewhere else: hit it fast.', '25 targets. Your score is the average time per target.'],
      measures: '<b>Hand–eye coordination</b>: finding a target, moving to it and stopping on it.',
      facts: [
        '<b>Fitts’s law</b> (1954): the time to hit a target grows with its distance and shrinks with its size. Designers still use it to size buttons.',
        'Your eyes jump to each target in a <b>saccade</b>, among the fastest movements the body makes.',
        'Good aimers move in one fast sweep and a tiny correction, instead of many small steps.',
      ],
    },
    {
      id: 'sequence', name: 'Echo Pads', axis: 'Sequence', cat: 'Memory', time: '1–3 min', c1: '#8b6cff', c2: '#c77dff',
      short: 'Watch the pads light up, then play them back.',
      lead: 'Nine glowing pads, each with its own note. The sequence grows by one every round. How long can you echo it?',
      steps: ['Watch the pads light up and listen to the notes.', 'Repeat the whole sequence in order.', 'Each round adds one step. One mistake ends the run.'],
      measures: '<b>Visual–spatial working memory</b>: holding an order of places in mind.',
      facts: [
        'This is a cousin of the <b>Corsi block-tapping test</b>, used by psychologists since the 1970s to measure spatial memory.',
        'Turning the sequence into a <b>shape or a tune</b> is the trick: the notes on each pad are there to help you.',
        'Most adults can hold about <b>5 to 7</b> spatial steps without a strategy.',
      ],
    },
    {
      id: 'number', name: 'Digit Span', axis: 'Digits', cat: 'Memory', time: '1–2 min', c1: '#2ee6a6', c2: '#00b4d8',
      short: 'Remember the number. It grows every round.',
      lead: 'A number flashes for a moment. Type it back. Every success adds a digit. Where does your memory run out?',
      steps: ['Read the number before the bar runs out.', 'Type it back with the keypad or keyboard.', 'Each success adds a digit. Two misses end the run.'],
      measures: '<b>Verbal working memory</b>: the brain’s scratchpad for sounds and numbers.',
      facts: [
        'In 1956, psychologist George Miller described the <b>"magical number seven, plus or minus two"</b>: about how many items we can hold at once.',
        'Grouping digits like a phone number (<b>415 · 902 · 7731</b>) makes them much easier to hold. That is called chunking.',
        'Memory athletes turn digits into <b>vivid pictures</b> and can recall hundreds of them in order.',
      ],
    },
    {
      id: 'visual', name: 'Flash Grid', axis: 'Visual', cat: 'Memory', time: '1–3 min', c1: '#00c2ff', c2: '#4facfe',
      short: 'Tiles glow for a second. Find them all again.',
      lead: 'A pattern of tiles lights up, then hides. Tap every one. The grid grows and the pattern gets busier.',
      steps: ['Some tiles flip and glow for a moment.', 'Tap every tile that glowed.', 'Three wrong taps cost a life. You have three lives.'],
      measures: '<b>Visual memory</b>: keeping a picture of a pattern in your mind’s eye.',
      facts: [
        'Visual working memory holds only about <b>three or four objects</b> at once (Luck & Vogel, 1997). Patterns beat that limit.',
        'See the lit tiles as <b>one shape</b>, like a letter or a constellation, instead of separate squares.',
        'Visual memory fades within a few seconds unless you rehearse it, a store psychologists call the <b>visuospatial sketchpad</b>.',
      ],
    },
    {
      id: 'verbal', name: 'Word Vault', axis: 'Words', cat: 'Memory', time: '2–4 min', c1: '#f72585', c2: '#b5179e',
      short: 'Seen it before, or brand new? Keep the streak.',
      lead: 'Words appear one at a time. Is this word new, or have you already seen it in this run? Three slips and you are out.',
      steps: ['A word appears on the card.', 'Tap <b>SEEN</b> if it came up before in this run, <b>NEW</b> if not.', 'Three mistakes end the run. Score one point per right answer.'],
      measures: '<b>Recognition memory</b>: telling the familiar from the new.',
      facts: [
        'Recognising is far easier than recalling: that is why <b>multiple choice</b> feels easier than a blank line.',
        'An adult native speaker knows <b>tens of thousands</b> of words, and recognises even more than they use.',
        'Picturing each word (a comet streaking, a maple leaf) makes it <b>stick much better</b> than reading it.',
      ],
    },
    {
      id: 'chimp', name: 'Chimp Challenge', axis: 'Chimp', cat: 'Working memory', time: '1–3 min', c1: '#ff9f1c', c2: '#ffbf69',
      short: 'Can you beat a chimpanzee at numbers?',
      lead: 'Numbers are scattered on the board. Tap 1 and the rest hide. Now tap them all in order, from memory.',
      steps: ['Memorise where each number sits.', 'Tap <b>1</b>: every other number hides.', 'Tap the hidden tiles in order. Each round adds a number. Three strikes and you are out.'],
      measures: '<b>Working memory for positions</b>: a snapshot of where things are.',
      facts: [
        'In 2007, Kyoto University researchers showed a young chimpanzee called <b>Ayumu</b> remembering flashed numbers better than university students.',
        'Ayumu seemed to take a <b>snapshot</b> of the screen, rather than counting or naming each number.',
        'Most people manage about <b>7 to 9</b> numbers when they have time to study the board.',
      ],
    },
    {
      id: 'stroop', name: 'Color Clash', axis: 'Focus', cat: 'Focus', time: '30 sec', c1: '#43e97b', c2: '#38f9d7',
      short: 'Name the ink, not the word. Your brain will fight you.',
      lead: 'The word says one colour, the ink shows another. Tap the ink colour as fast as you can for 30 seconds.',
      steps: ['A colour word appears in coloured ink.', 'Tap the button that matches the <b>ink</b>, ignore the word.', '30 seconds. Every right answer scores. Wrong answers freeze you for a moment.'],
      measures: '<b>Cognitive control</b>: ignoring the automatic answer to give the right one.',
      facts: [
        'This is the <b>Stroop effect</b>, published by John Ridley Stroop in 1935, one of the most repeated findings in psychology.',
        'Reading is so automatic for adults that your brain <b>reads the word</b> even while you try to look only at the colour.',
        'The Stroop test is used to study <b>attention and focus</b>, and it gets a little easier with practice.',
      ],
    },
    {
      id: 'tap', name: 'Tap Storm', axis: 'Tap speed', cat: 'Speed', time: '10 s – 10 min', c1: '#f857a6', c2: '#ff5858',
      short: 'How many taps can you fire? 10 seconds to 10 minutes.',
      lead: 'Pure finger speed. Pick a storm, tap the big button as fast as you can and see your taps per second.',
      steps: ['Pick a length: 10 s sprint up to a 10 minute marathon.', 'The clock starts on your first tap.', 'Mouse, touch or keyboard all count. Each length has its own leaderboard.'],
      measures: '<b>Motor speed and stamina</b>: how fast your finger can fire, and for how long.',
      facts: [
        'Neurologists use a <b>finger-tapping test</b> to measure motor speed, for instance after a head injury.',
        'Most people manage about <b>6 to 7 taps a second</b> in a short burst.',
        'Two fingers taking turns usually beat one finger. Over long runs, <b>pacing</b> beats sprinting.',
        'Your forearm muscles tire fast: most people tap <b>noticeably slower</b> after the first minute.',
      ],
      modes: [
        { id: 'tap10', secs: 10, label: '10s', sub: 'Sprint' },
        { id: 'tap30', secs: 30, label: '30s', sub: 'Classic' },
        { id: 'tap60', secs: 60, label: '1 min', sub: 'Endurance' },
        { id: 'tap600', secs: 600, label: '10 min', sub: 'Marathon' },
      ],
    },
  ];
  const T = Object.fromEntries(TESTS.map((t) => [t.id, t]));

  /** Every scored board: the test, how a score reads and the typical-human curve it is compared with. */
  const SPEC = {
    reaction: { test: 'reaction', lower: true, norm: ['ln', 272, 0.19], lo: 100, hi: 700, step: 20, unit: 'ms', what: 'average reaction time', dp: 0 },
    aim: { test: 'aim', lower: true, norm: ['ln', 580, 0.24], lo: 200, hi: 1400, step: 40, unit: 'ms', what: 'per target', dp: 0 },
    sequence: { test: 'sequence', lower: false, norm: ['n', 8.5, 2.9], lo: 0, hi: 30, step: 1, unit: 'steps', what: 'longest sequence', dp: 0 },
    number: { test: 'number', lower: false, norm: ['n', 7.6, 1.8], lo: 0, hi: 25, step: 1, unit: 'digits', what: 'longest number', dp: 0 },
    visual: { test: 'visual', lower: false, norm: ['n', 7.5, 2.6], lo: 0, hi: 25, step: 1, unit: 'levels', what: 'levels cleared', dp: 0 },
    verbal: { test: 'verbal', lower: false, norm: ['ln', 38, 0.55], lo: 0, hi: 200, step: 5, unit: 'words', what: 'right answers', dp: 0 },
    chimp: { test: 'chimp', lower: false, norm: ['n', 8.5, 2.6], lo: 0, hi: 40, step: 1, unit: 'numbers', what: 'numbers remembered', dp: 0 },
    stroop: { test: 'stroop', lower: false, norm: ['n', 30, 7], lo: 0, hi: 80, step: 2, unit: 'correct', what: 'in 30 seconds', dp: 0 },
    tap10: { test: 'tap', mode: 10, lower: false, norm: ['n', 64, 14], lo: 0, hi: 200, step: 5, unit: 'taps', what: 'taps in 10 seconds', dp: 0 },
    tap30: { test: 'tap', mode: 30, lower: false, norm: ['n', 180, 39], lo: 0, hi: 450, step: 10, unit: 'taps', what: 'taps in 30 seconds', dp: 0 },
    tap60: { test: 'tap', mode: 60, lower: false, norm: ['n', 336, 75], lo: 0, hi: 900, step: 20, unit: 'taps', what: 'taps in 1 minute', dp: 0 },
    tap600: { test: 'tap', mode: 600, lower: false, norm: ['n', 2580, 660], lo: 0, hi: 6000, step: 100, unit: 'taps', what: 'taps in 10 minutes', dp: 0 },
  };
  const BOARD_IDS = Object.keys(SPEC);
  const boardName = (id) => (SPEC[id].test === 'tap' ? `Tap Storm ${T.tap.modes.find((m) => m.id === id).label}` : T[id].name);
  const better = (sp, a, b) => (sp.lower ? a < b : a > b);
  /** The best a test card shows: for Tap Storm, the mode with the highest standing. */
  function cardBest(t) {
    const ids = t.modes ? t.modes.map((m) => m.id) : [t.id];
    let out = null;
    for (const id of ids) {
      if (S.best[id] === undefined) continue;
      const p = beatPop(SPEC[id], S.best[id]);
      if (!out || p > out.p) out = { id, v: S.best[id], p };
    }
    return out;
  }
  const brain = () => {
    const done = TESTS.map(cardBest).filter(Boolean);
    const avg = done.length ? done.reduce((s, d) => s + d.p, 0) / done.length : 0;
    return { done: done.length, avg, score: Math.round(avg * 1000) };
  };
  const brainTitle = (avg, n) => !n ? ['Unmeasured', 'Take any test to start your brain profile.'] :
    avg >= 0.88 ? ['Mastermind', 'Rare air. Your results sit among the very best.'] :
    avg >= 0.75 ? ['Brainiac', 'Well above the crowd on most tests.'] :
    avg >= 0.6 ? ['Quick Wit', 'Sharper than most people out there.'] :
    avg >= 0.45 ? ['Sharp Thinker', 'Right around the middle, with room to climb.'] :
    avg >= 0.25 ? ['Steady Mind', 'Practice helps: most scores improve quickly.'] :
    ['Warming Up', 'Everyone starts somewhere. Try again after a short break.'];

  /* ================================================================================================================
     online scores — backend/src/routes/bench.js
     ================================================================================================================ */
  const API = '/api/bench';
  const isLocalHost = (h) => {
    h = String(h).toLowerCase().replace(/^\[|\]$/g, '');
    return h === 'localhost' || h === '::1' || h === '0.0.0.0' || h.endsWith('.localhost') || h.endsWith('.local') || /^127\./.test(h) || /^10\./.test(h) || /^192\.168\./.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h);
  };
  const LOCAL = isLocalHost(location.hostname) || location.protocol === 'file:';
  const anonId = (() => {
    try {
      const saved = JSON.parse(localStorage.getItem('oolo.anon.v1') || 'null');
      if (saved && typeof saved.id === 'string') return saved.id;
      const id = crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = rnd(16); return (c === 'x' ? r : (r & 3) | 8).toString(16); });
      localStorage.setItem('oolo.anon.v1', JSON.stringify({ id, since: Date.now() }));
      return id;
    } catch (e) { return null; }
  })();
  let stats = null; // { tests: { id: { n, lo, step, lower, counts, top, you } }, me: { name, signedIn } }
  /** The name this player shows under on the boards, as the server last said (it knows who is signed in). */
  const guestName = anonId ? `Guest ${anonId.replace(/-/g, '').slice(0, 6).toLowerCase()}` : 'Guest';
  const me = () => (stats && stats.me) || { name: guestName, signedIn: false };
  let statsState = 'loading'; // loading | online | offline
  async function fetchStats() {
    try {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 7000);
      const r = await fetch(`${API}?anonId=${encodeURIComponent(anonId || '')}`, { signal: ctl.signal, credentials: 'same-origin' });
      clearTimeout(to);
      if (!r.ok) throw new Error(String(r.status));
      const j = await r.json();
      if (!j || !j.tests) throw new Error('bad');
      stats = j; statsState = 'online';
    } catch (e) { statsState = stats ? 'online' : 'offline'; }
    onStats();
  }
  async function postScore(id, score) {
    if (LOCAL || !anonId) return;
    try {
      await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ anonId, test: id, score }), credentials: 'same-origin' });
    } catch (e) { /* offline: the score is still saved here */ }
    fetchStats();
  }
  let onStats = () => {};
  /** Where a score stands among everyone here: { n, beat (0..1), rank }, or null when there is no data yet. */
  function playerStanding(id, score) {
    const b = stats && stats.tests && stats.tests[id];
    if (!b || !b.n) return null;
    const sp = SPEC[id], bins = b.counts.length;
    const bin = clamp(Math.floor((score - b.lo) / b.step), 0, bins - 1);
    let worse = 0, same = b.counts[bin], better_ = 0;
    for (let i = 0; i < bins; i++) { if (i === bin) continue; const worseBin = sp.lower ? i > bin : i < bin; if (worseBin) worse += b.counts[i]; else better_ += b.counts[i]; }
    const mine = b.you && b.you.best === score;
    const n = b.n + (b.you ? 0 : 1);
    const rank = mine ? b.you.rank : better_ + Math.round(same / 2) + 1;
    return { n, beat: clamp((worse + same / 2) / Math.max(1, n - 1), 0, 1), rank };
  }

  /* ================================================================================================================
     background: a slowly drifting neural net
     ================================================================================================================ */
  const neural = (() => {
    const cv = $('#neural'), g = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, nodes = [], pulses = [], raf = 0, paused = false, last = 0;
    const COLS = ['#8b6cff', '#3dd8ff', '#ff7ad9', '#ffd166'];
    function size() {
      dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = clamp(Math.round((W * H) / 22000), 18, 70);
      nodes = [...Array(n)].map(() => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.18, vy: (Math.random() - 0.5) * 0.18, r: 1.2 + Math.random() * 2.2, c: pick(COLS) }));
    }
    function frame(t) {
      raf = requestAnimationFrame(frame);
      if (paused || document.hidden) return;
      const dt = Math.min(50, t - (last || t)); last = t;
      g.clearRect(0, 0, W, H);
      const D = 150;
      for (const n of nodes) {
        n.x += n.vx * dt * 0.06; n.y += n.vy * dt * 0.06;
        if (n.x < -20) n.x = W + 20; if (n.x > W + 20) n.x = -20; if (n.y < -20) n.y = H + 20; if (n.y > H + 20) n.y = -20;
      }
      g.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 > D * D) continue;
        g.strokeStyle = light ? `rgba(105,85,230,${(1 - Math.sqrt(d2) / D) * 0.32})` : `rgba(150,140,255,${(1 - Math.sqrt(d2) / D) * 0.28})`;
        g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
        if (!reduced && Math.random() < 0.0006) pulses.push({ a, b, t: 0, c: a.c });
      }
      for (const n of nodes) { g.fillStyle = n.c; g.globalAlpha = 0.75; g.beginPath(); g.arc(n.x, n.y, n.r, 0, Math.PI * 2); g.fill(); }
      g.globalAlpha = 1;
      pulses = pulses.filter((p) => (p.t += dt / 900) < 1);
      for (const p of pulses) {
        const x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
        const gr = g.createRadialGradient(x, y, 0, x, y, 10); gr.addColorStop(0, p.c); gr.addColorStop(1, 'transparent');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, 10, 0, Math.PI * 2); g.fill();
      }
    }
    addEventListener('resize', size); size();
    if (!reduced) raf = requestAnimationFrame(frame); else frame(0);
    return { pause(v) { paused = v; } };
  })();

  /* confetti and sparks */
  const fx = (() => {
    const cv = $('#fx'), g = cv.getContext('2d');
    let parts = [], raf = 0, W = 0, H = 0;
    const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
    addEventListener('resize', size); size();
    function loop() {
      g.clearRect(0, 0, W, H);
      parts = parts.filter((p) => (p.life -= 1) > 0 && p.y < H + 30);
      for (const p of parts) {
        p.vy += p.g; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.globalAlpha = Math.min(1, p.life / 30); g.fillStyle = p.c;
        if (p.round) { g.beginPath(); g.arc(0, 0, p.s / 2, 0, Math.PI * 2); g.fill(); } else g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        g.restore();
      }
      raf = parts.length ? requestAnimationFrame(loop) : 0;
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    return {
      confetti(n = 140) {
        if (reduced) return;
        const C = ['#ffd166', '#ff7ad9', '#8b6cff', '#3dd8ff', '#3dffa8', '#ff6a3d'];
        for (let i = 0; i < n; i++) parts.push({ x: W / 2 + (Math.random() - 0.5) * W * 0.3, y: H * 0.35, vx: (Math.random() - 0.5) * 16, vy: -6 - Math.random() * 12, g: 0.32, s: 6 + Math.random() * 8, c: pick(C), rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, life: 160 + rnd(60), round: Math.random() < 0.3 });
        kick();
      },
      burst(x, y, c, n = 14) {
        if (reduced) return;
        for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 5; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 0.12, s: 4 + Math.random() * 5, c, rot: 0, vr: 0.2, life: 30 + rnd(20), round: true }); }
        kick();
      },
    };
  })();

  let toastTimer = 0;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2400); }

  /* ================================================================================================================
     routing
     ================================================================================================================ */
  let current = { view: 'hub' };
  let cleanup = null;
  function go(view, opts = {}) {
    if (cleanup) { try { cleanup(); } catch (e) { /* ignore */ } cleanup = null; }
    document.body.classList.toggle('playing', view === 'play');
    neural.pause(view === 'play');
    current = { view, ...opts };
    onStats = () => {};
    app.innerHTML = '';
    if (view === 'hub') renderHub();
    else if (view === 'intro') renderIntro(opts.test);
    else if (view === 'play') { GS.level(1); renderPlay(opts.test, opts.board); }
    else if (view === 'result') renderResult(opts);
    else if (view === 'boards') renderBoards(opts.board);
    if (view !== 'play') window.scrollTo(0, 0);
  }
  const accent = (t) => `--c1:${t.c1};--c2:${t.c2}`;
  const topbar = (backTo) => `<header class="top">
      ${backTo ? `<button class="ib" data-act="back" aria-label="Back">${UI.back}</button>` : ''}
      <div class="logo">${backTo ? '' : `<svg viewBox="0 0 200 190">${MASCOT.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`}<span>Mind <b>Meter</b></span></div>
      <div class="grow"></div>
      <button class="pill" data-act="boards">${UI.trophy}<span>Leaderboards</span></button>
      <button class="ib theme" data-act="theme" aria-label="${light ? 'Switch to dark mode' : 'Switch to light mode'}" title="${light ? 'Switch to dark mode' : 'Switch to light mode'}">${UI.theme}</button>
      <button class="ib" data-act="sound" aria-label="Sound" aria-pressed="${S.sound}">${UI.sound}</button>
    </header>`;
  function wireTop(root, back) {
    root.querySelector('[data-act="boards"]')?.addEventListener('click', () => { sfx.click(); go('boards'); });
    root.querySelector('[data-act="back"]')?.addEventListener('click', () => { sfx.click(); back(); });
    root.querySelector('[data-act="theme"]')?.addEventListener('click', () => { sfx.click(); setTheme(light ? 'dark' : 'light'); });
    const snd = root.querySelector('[data-act="sound"]');
    snd?.addEventListener('click', () => { S.sound = !S.sound; save(); snd.setAttribute('aria-pressed', S.sound); if (S.sound) sfx.good(); });
  }

  /* ================================================================================================================
     hub
     ================================================================================================================ */
  function radarSvg() {
    const cx = 150, cy = 140, R = 100, n = TESTS.length;
    const pt = (i, r) => { const a = -Math.PI / 2 + (i / n) * Math.PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
    const vals = TESTS.map((t) => { const b = cardBest(t); return b ? Math.max(0.04, b.p) : 0; });
    const rings = [0.25, 0.5, 0.75, 1].map((k) => `<polygon points="${TESTS.map((_, i) => pt(i, R * k).join(',')).join(' ')}" fill="none" class="${k === 1 ? 'gl2' : 'gl'}" stroke="rgba(255,255,255,${k === 1 ? 0.18 : 0.08})"/>`).join('');
    const spokes = TESTS.map((_, i) => `<line x1="${cx}" y1="${cy}" x2="${pt(i, R)[0]}" y2="${pt(i, R)[1]}" class="gl" stroke="rgba(255,255,255,.08)"/>`).join('');
    const labels = TESTS.map((t, i) => { const [x, y] = pt(i, R + 20); return `<text x="${x}" y="${y + 3}" text-anchor="middle">${t.axis}</text>`; }).join('');
    const shape = vals.some((v) => v > 0) ? `<g class="shape"><polygon points="${vals.map((v, i) => pt(i, R * v).join(',')).join(' ')}" fill="url(#rg)" stroke="#ff8ad8" stroke-width="2.5" stroke-linejoin="round"/>${vals.map((v, i) => v ? `<circle cx="${pt(i, R * v)[0]}" cy="${pt(i, R * v)[1]}" r="4.5" fill="${TESTS[i].c2}" stroke="#fff" stroke-width="1.5"/>` : '').join('')}</g>` : `<text x="${cx}" y="${cy + 4}" text-anchor="middle" style="font-size:12px">Your brain map appears here</text>`;
    return `<svg class="radar" viewBox="0 0 300 280"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7ad9" stop-opacity=".55"/><stop offset="1" stop-color="#3dd8ff" stop-opacity=".35"/></linearGradient></defs>${rings}${spokes}${shape}${labels}</svg>`;
  }
  function ringSvg(frac, c1 = '#ff7ad9', c2 = '#3dd8ff') {
    const r = 58, L = 2 * Math.PI * r;
    return `<svg viewBox="0 0 136 136"><defs><linearGradient id="ringg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><circle class="trk" cx="68" cy="68" r="${r}" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="11"/><circle class="arc" cx="68" cy="68" r="${r}" fill="none" stroke="url(#ringg)" stroke-width="11" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L}" data-to="${L * (1 - frac)}" style="transition:stroke-dashoffset 1.4s cubic-bezier(.2,.9,.3,1)"/></svg>`;
  }
  function countUp(node, to, ms = 1100, dp = 0) {
    if (!node) return;
    if (reduced) { node.textContent = to.toFixed(dp); return; }
    const t0 = performance.now();
    const step = (t) => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); node.textContent = (to * e).toFixed(dp); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function fmtScore(id, v) {
    const sp = SPEC[id];
    if (id === 'sequence' || id === 'visual') return `Lv ${v}`;
    return `${nf(v)}${sp.unit === 'ms' ? ' ms' : ''}`;
  }
  function renderHub() {
    const B = brain(), [title, sub] = brainTitle(B.avg, B.done);
    const fact = pick(TESTS.flatMap((t) => t.facts));
    const strongest = TESTS.map((t) => ({ t, b: cardBest(t) })).filter((x) => x.b).sort((a, b) => b.b.p - a.b.p)[0];
    const v = el(`<div class="view">
      ${topbar(false)}
      <section class="hero">
        <div class="panel hero-main">
          ${MASCOT}
          <div>
            <h1>How sharp is <em>your brain</em> today?</h1>
            <p>Nine quick tests of speed, memory and focus. See exactly where you stand against everyone else.</p>
            <div class="chips">
              <span class="chip">⚡ <b>9</b> tests</span>
              <span class="chip">🧠 <b>${B.done}</b> / 9 done</span>
              <span class="chip">🎯 <b>${nf(S.plays)}</b> runs</span>
            </div>
          </div>
        </div>
        <div class="panel">
          <div class="score-side">
            <div class="ring">${ringSvg(B.avg)}<div class="val"><b data-count="${B.score}">0</b><small>Brain score</small></div></div>
            <div>
              <p class="rank-title">${title}</p>
              <p class="rank-sub">${sub}${B.done ? `<br>On average you beat <b style="color:var(--ink)">${pctText(B.avg)}%</b> of people.` : ''}</p>
            </div>
          </div>
          ${radarSvg()}
        </div>
      </section>
      <div class="sec-h"><h2>Pick a test</h2><span>Tap a card to see how it works</span></div>
      <div class="cards">${TESTS.map((t, i) => {
        const b = cardBest(t);
        return `<button class="tcard" style="${accent(t)};animation-delay:${i * 45}ms" data-test="${t.id}">
          <span class="art">${ICON[t.id]}</span>
          ${b ? `<span class="best"><small>Best</small><b>${fmtScore(b.id, b.v)}</b><span class="pct">Top ${pctText(1 - b.p)}%</span></span>` : '<span class="new">New</span>'}
          <h3>${t.name}</h3><p>${t.short}</p>
          <span class="meta"><span class="cat">${t.cat}</span><span>⏱ ${t.time}</span></span>
        </button>`;
      }).join('')}</div>
      ${B.done ? `<div class="insights">
        <div class="stat"><small>Strongest</small><b>${strongest.t.name}</b><span>Top ${pctText(1 - strongest.b.p)}% of people</span></div>
        <div class="stat"><small>Time training</small><b>${Math.max(1, Math.round(S.ms / 60000))} min</b><span>${nf(S.plays)} runs so far</span></div>
        <div class="stat"><small>Next goal</small><b>${B.done < 9 ? `${9 - B.done} test${9 - B.done > 1 ? 's' : ''} left` : brainTitle(Math.min(0.99, B.avg + 0.15), 1)[0]}</b><span>${B.done < 9 ? 'Complete your brain map' : 'Beat your weakest score'}</span></div>
      </div>` : ''}
      <div class="panel facts-strip"><svg class="bulb" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="rgba(255,209,102,.15)"/><path d="M18 34h12M20 39h8M24 9a11 11 0 0 0-6.4 20c1.1.9 1.8 2.2 1.8 3.6h9.2c0-1.4.7-2.7 1.8-3.6A11 11 0 0 0 24 9z" fill="#ffd166"/></svg><p><b>Did you know?</b> ${fact}</p></div>
    </div>`);
    app.append(v);
    wireTop(v);
    $$('.tcard', v).forEach((c) => c.addEventListener('click', () => { sfx.click(); go('intro', { test: c.dataset.test }); }));
    requestAnimationFrame(() => { const a = $('.arc', v); if (a) a.style.strokeDashoffset = a.dataset.to; countUp($('[data-count]', v), B.score, 1400); });
  }

  /* ================================================================================================================
     intro
     ================================================================================================================ */
  function renderIntro(id) {
    const t = T[id];
    const b = cardBest(t);
    const v = el(`<div class="view" style="${accent(t)}">
      ${topbar(true)}
      <section class="intro">
        <div class="demo">${DEMO[id]()}</div>
        <div>
          <span class="kicker">${ICON[id].replace('<svg', '<svg width="18" height="18"')} ${t.cat} test</span>
          <h1>${t.name}</h1>
          <p class="lead">${t.lead}</p>
          <ol class="steps">${t.steps.map((s, i) => `<li><i>${i + 1}</i><span>${s}</span></li>`).join('')}</ol>
          ${t.modes ? `<div class="modes" role="group" aria-label="Length">${t.modes.map((m) => `<button class="mode" data-mode="${m.id}" aria-pressed="${S.tapMode === m.id}"><b>${m.label}</b><small>${S.best[m.id] !== undefined ? `Best ${nf(S.best[m.id])}` : m.sub}</small></button>`).join('')}</div>` : ''}
          <p class="measures">Measures ${t.measures}${b ? `<br>Your best: <b>${fmtScore(b.id, b.v)}</b> · beats ${pctText(b.p)}% of people` : ''}</p>
          <div class="btns" style="justify-content:flex-start"><button class="btn go" data-act="start">${UI.play} Start test</button></div>
        </div>
      </section>
    </div>`);
    app.append(v);
    wireTop(v, () => go('hub'));
    $$('.mode', v).forEach((m) => m.addEventListener('click', () => { sfx.click(); S.tapMode = m.dataset.mode; save(); $$('.mode', v).forEach((x) => x.setAttribute('aria-pressed', x === m)); }));
    $('[data-act="start"]', v).addEventListener('click', () => { audio(); sfx.go(); go('play', { test: id, board: t.modes ? S.tapMode : id }); });
  }

  /* ================================================================================================================
     play shell
     ================================================================================================================ */
  function renderPlay(id, board) {
    const t = T[id];
    const v = el(`<div class="play" style="${accent(t)}">
      <div class="phud">
        <button class="ib" data-act="quit" aria-label="Quit test">${UI.close}</button>
        <div class="name"><i>${ICON[id]}</i><span>${t.name}${t.modes ? ` · ${t.modes.find((m) => m.id === board).label}` : ''}</span></div>
        <div class="hstats"></div>
      </div>
      <div class="arena"></div>
    </div>`);
    app.append(v);
    const arena = $('.arena', v), hstats = $('.hstats', v);
    const timers = new Set(), keys = [];
    let alive = true;
    const started = performance.now();
    const ctx = {
      t, board, arena,
      later(fn, ms) { const h = setTimeout(() => { timers.delete(h); if (alive) fn(); }, ms); timers.add(h); return h; },
      cancel(h) { clearTimeout(h); timers.delete(h); },
      onKey(fn) { keys.push(fn); },
      alive: () => alive,
      stats(list) { hstats.innerHTML = list.map(([k, label]) => `<div class="hs" data-k="${k}"><small>${label}</small><b></b></div>`).join(''); },
      set(k, val, bump) { const s = $(`[data-k="${k}"]`, hstats); if (!s) return; $('b', s).innerHTML = val; if (bump) { s.classList.remove('bump'); void s.offsetWidth; s.classList.add('bump'); } },
      hearts(n, max) { return `<span class="hearts">${[...Array(max)].map((_, i) => `<i class="${i < n ? '' : 'off'}"></i>`).join('')}</span>`; },
      shake() { arena.classList.remove('shake'); void arena.offsetWidth; arena.classList.add('shake'); buzz(60); },
      end(score, extra = {}) {
        if (!alive) return;
        alive = false;
        S.ms += performance.now() - started; save();
        finish(board, score, extra);
      },
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { quit(); return; }
      for (const fn of keys) fn(e);
    };
    addEventListener('keydown', onKey);
    const stopRun = run[id](ctx);
    const quit = () => { sfx.click(); go('intro', { test: id }); };
    $('[data-act="quit"]', v).addEventListener('click', quit);
    cleanup = () => {
      if (alive) S.ms += performance.now() - started;
      alive = false;
      for (const h of timers) clearTimeout(h);
      removeEventListener('keydown', onKey);
      if (typeof stopRun === 'function') stopRun();
      save();
    };
  }
  /** 3, 2, 1 in the middle of the arena, then go. */
  function countdown(ctx, then) {
    let n = 3;
    const tick = () => {
      if (n === 0) { sfx.beep(true); then(); return; }
      ctx.arena.innerHTML = `<div class="count3">${n}</div>`; sfx.beep(false); n--; ctx.later(tick, 750);
    };
    tick();
  }
  const center = (big, sub, extra = '') => `<div class="center"><div class="big">${big}</div>${sub ? `<div class="sub">${sub}</div>` : ''}${extra}</div>`;

  /* ================================================================================================================
     test runners: each gets the play context and returns an optional cleanup
     ================================================================================================================ */
  const run = {};

  /* ---------- Lightning Reflex ---------- */
  run.reaction = (c) => {
    const ROUNDS = 5, times = [];
    let state = 'idle', t0 = 0, timer = 0;
    const box = el('<div class="rx idle" role="button" tabindex="0"></div>');
    c.arena.append(box);
    c.stats([['round', 'Round'], ['avg', 'Average']]);
    c.set('round', `1/${ROUNDS}`); c.set('avg', '—');
    const bolt = '<svg class="bolt" viewBox="0 0 48 48"><path d="M28 3 9 27h13l-4 18 21-26H26l2-16z" fill="#fff"/></svg>';
    const roundsHtml = () => `<div class="rounds">${[...Array(ROUNDS)].map((_, i) => `<span class="${i === times.length ? 'on' : ''}">${times[i] ? times[i] + ' ms' : '—'}</span>`).join('')}</div>`;
    const show = (cls, html) => { box.className = `rx ${cls}`; box.innerHTML = html; };
    show('idle', center(bolt, 'Tap anywhere to start', '<div class="sub" style="font-size:.95rem">When the screen turns <b style="color:var(--good)">green</b>, tap as fast as you can.</div>'));
    const wait = () => {
      state = 'wait'; t0 = 0;
      show('wait', center('<div class="dots3"><i></i><i></i><i></i></div>', 'Wait for green…'));
      timer = c.later(() => {
        state = 'go';
        show('go', center(bolt, '<b style="color:#04220f;font-size:1.6em">TAP!</b>'));
        requestAnimationFrame((ts) => { if (state === 'go' && !t0) t0 = ts; });
      }, 1300 + Math.random() * 3200);
    };
    const press = (stamp) => {
      if (state === 'idle' || state === 'early' || state === 'shown') { if (state !== 'idle') sfx.click(); wait(); return; }
      if (state === 'wait') {
        c.cancel(timer); state = 'early'; sfx.bad(); c.shake();
        show('early', center('Too soon!', 'Wait for the green. Tap to try again.'));
        return;
      }
      if (state === 'go') {
        const now = stamp && stamp > 0 ? stamp : performance.now();
        const ms = Math.round(now - (t0 || now));
        if (ms < 100) { // faster than a nerve can carry it: that was a guess
          state = 'early'; sfx.bad(); c.shake();
          show('early', center('Too soon!', 'Under 100 ms is a guess, not a reaction. Tap to try again.'));
          return;
        }
        times.push(ms); state = 'shown';
        sfx.good(Math.max(0, (400 - ms) / 30));
        const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
        c.set('round', `${Math.min(ROUNDS, times.length + 1)}/${ROUNDS}`, true); c.set('avg', `${avg} ms`, true);
        const p = beatPop(SPEC.reaction, ms);
        show('shown', center(`${ms}<small style="font-size:.35em;color:var(--mute)"> ms</small>`, `${verdict(p)}! Faster than ${pctText(p)}% of people.`, roundsHtml() + `<div class="sub" style="font-size:.9rem">${times.length < ROUNDS ? 'Tap to keep going' : 'Calculating…'}</div>`));
        if (times.length >= ROUNDS) { state = 'done'; c.later(() => c.end(avg, { times }), 1100); }
      }
    };
    const onDown = (e) => { if (e.button > 0) return; e.preventDefault(); press(e.timeStamp); };
    box.addEventListener('pointerdown', onDown);
    c.onKey((e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(e.timeStamp); } });
  };

  /* ---------- Target Rush ---------- */
  run.aim = (c) => {
    const N = 25;
    let hits = 0, misses = 0, last = 0, total = 0, prev = null, tgt = null;
    c.stats([['left', 'Targets'], ['miss', 'Misses']]);
    c.set('left', N); c.set('miss', 0);
    const status = el('<div class="status">Tap the target to begin</div>');
    c.arena.append(status);
    const size = () => clamp(Math.min(c.arena.clientWidth, c.arena.clientHeight) * 0.14, 56, 92);
    const place = (first) => {
      const W = c.arena.clientWidth, H = c.arena.clientHeight, s = size(), m = s / 2 + 12;
      let x = W / 2, y = H / 2;
      if (!first) {
        for (let i = 0; i < 30; i++) {
          x = m + Math.random() * (W - 2 * m); y = m + 40 + Math.random() * (H - 2 * m - 40);
          if (!prev || Math.hypot(x - prev[0], y - prev[1]) > Math.min(W, H) * 0.3) break;
        }
      }
      prev = [x, y];
      tgt = el(`<div class="target" style="left:${x}px;top:${y}px;--ts:${s}px"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#ff4d6d"/><circle cx="50" cy="50" r="36" fill="#fff"/><circle cx="50" cy="50" r="24" fill="#ff4d6d"/><circle cx="50" cy="50" r="11" fill="#fff"/></svg></div>`);
      tgt.addEventListener('pointerdown', hit);
      c.arena.append(tgt);
    };
    function hit(e) {
      e.stopPropagation(); e.preventDefault();
      const now = e.timeStamp || performance.now();
      const r = c.arena.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const rip = el(`<div class="ripple" style="left:${x}px;top:${y}px"></div>`); c.arena.append(rip); c.later(() => rip.remove(), 600);
      fx.burst(e.clientX, e.clientY, '#ff4d6d', 10);
      tgt.remove();
      if (!last) { last = now; status.textContent = 'Go go go!'; sfx.go(); place(false); return; }
      total += now - last; last = now; hits++;
      sfx.pop(hits);
      c.set('left', N - hits, true);
      status.innerHTML = `<b>${Math.round(total / hits)} ms</b> per target`;
      if (hits >= N) { c.end(Math.round(total / hits), { acc: hits / (hits + misses) }); return; }
      place(false);
    }
    c.arena.addEventListener('pointerdown', (e) => {
      if (!last) return;
      misses++; c.set('miss', misses, true); tone(220, 0.08, 'square', 0.05);
      const r = c.arena.getBoundingClientRect();
      const d = el(`<div class="miss-dot" style="left:${e.clientX - r.left}px;top:${e.clientY - r.top}px"></div>`); c.arena.append(d); c.later(() => d.remove(), 800);
    });
    requestAnimationFrame(() => place(true));
  };

  /* ---------- Echo Pads ---------- */
  run.sequence = (c) => {
    const COLORS = ['#ff5c8a', '#ffb627', '#3dffa8', '#3dd8ff', '#8b6cff', '#ff7a3d', '#c77dff', '#2fe0d0', '#ffd166'];
    const seq = [];
    let idx = 0, input = false;
    c.stats([['lvl', 'Level']]); c.set('lvl', 1);
    const status = el('<div class="status">Get ready…</div>');
    const pads = el(`<div class="pads">${COLORS.map((col, i) => `<button class="pad" style="--pc:${col}" data-i="${i}" aria-label="Pad ${i + 1}" disabled></button>`).join('')}</div>`);
    c.arena.append(status, pads);
    const P = $$('.pad', pads);
    const flash = (i, ms) => { P[i].classList.add('lit'); sfx.pad(i); c.later(() => P[i].classList.remove('lit'), ms); };
    const setInput = (on) => { input = on; P.forEach((p) => (p.disabled = !on)); };
    const round = () => {
      seq.push(rnd(9)); idx = 0; setInput(false);
      c.set('lvl', seq.length, true);
      status.innerHTML = `Watch… <b>${seq.length}</b> step${seq.length > 1 ? 's' : ''}`;
      const gap = Math.max(300, 560 - seq.length * 18);
      seq.forEach((p, k) => c.later(() => flash(p, gap * 0.62), 650 + k * gap));
      c.later(() => { status.innerHTML = '<b>Your turn!</b> Repeat it'; setInput(true); }, 650 + seq.length * gap);
    };
    const press = (i) => {
      if (!input) return;
      flash(i, 200);
      if (seq[idx] !== i) {
        setInput(false); P[i].classList.add('wrong'); sfx.bad(); c.shake();
        status.innerHTML = `Oops! The pad was <b>${seq[idx] + 1}</b>`;
        P[seq[idx]].classList.add('lit');
        c.later(() => c.end(seq.length - 1), 1300);
        return;
      }
      idx++;
      if (idx === seq.length) { setInput(false); status.innerHTML = '<b>Perfect!</b> One more step…'; c.later(() => sfx.level(), 180); c.later(round, 1000); }
    };
    P.forEach((p, i) => p.addEventListener('pointerdown', (e) => { e.preventDefault(); press(i); }));
    c.onKey((e) => { const n = Number(e.key); if (n >= 1 && n <= 9 && !e.repeat) press(n - 1); });
    c.later(round, 600);
  };

  /* ---------- Digit Span ---------- */
  run.number = (c) => {
    let len = 3, lives = 2, best = 0, typed = '', target = '', mode = 'show';
    c.stats([['len', 'Digits'], ['lives', 'Lives']]);
    const hud = () => { c.set('len', len, true); c.set('lives', c.hearts(lives, 2)); };
    const show = () => {
      mode = 'show'; hud();
      target = String(1 + rnd(9)) + [...Array(len - 1)].map(() => rnd(10)).join('');
      const ms = 900 + len * 600;
      c.arena.innerHTML = `<div class="center"><div class="sub">Remember this number</div><div class="digits">${target.split('').map((d, i) => `<span style="animation-delay:${i * 40}ms">${d}</span>`).join('')}</div><div class="timebar"><i></i></div></div>`;
      sfx.whoosh();
      const bar = $('.timebar i', c.arena);
      bar.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: ms, easing: 'linear', fill: 'forwards' });
      c.later(ask, ms);
    };
    const keypad = `<div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<button data-k="${d}">${d}</button>`).join('')}<button data-k="del" aria-label="Delete">⌫</button><button data-k="0">0</button><button data-k="ok" class="ok" aria-label="Submit">✓</button></div>`;
    const draw = () => { const e = $('.entry', c.arena); if (e) e.innerHTML = `${esc(typed)}<span class="caret"></span>`; };
    const ask = () => {
      mode = 'ask'; typed = '';
      c.arena.innerHTML = `<div class="center"><div class="sub">What was the number?</div><div class="entry"></div>${keypad}</div>`;
      draw();
      $$('.keypad button', c.arena).forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); key(b.dataset.k); }));
    };
    const key = (k) => {
      if (mode !== 'ask') return;
      if (k === 'ok') { if (typed) submit(); return; }
      if (k === 'del') typed = typed.slice(0, -1);
      else if (typed.length < 60) typed += k;
      sfx.tick(typed.length); draw();
    };
    const submit = () => {
      mode = 'wait';
      if (typed === target) {
        best = len; sfx.level(); fx.burst(innerWidth / 2, innerHeight / 2, '#2ee6a6', 20);
        c.arena.innerHTML = center('<span style="color:var(--good)">Correct!</span>', `${len} digits. Next: <b>${len + 1}</b>`);
        len++; c.later(show, 1100);
        return;
      }
      lives--; sfx.bad(); c.shake(); hud();
      const diff = target.split('').map((d, i) => `<span class="${typed[i] === d ? 'y' : 'x'}">${d}</span>`).join('');
      const yours = typed.split('').map((d, i) => `<span class="${target[i] === d ? 'y' : 'x'}">${esc(d)}</span>`).join('');
      c.arena.innerHTML = `<div class="center"><div class="big" style="color:var(--bad);font-size:2.4rem">Not quite</div><div class="cmp"><small>Number</small><div>${diff}</div><small>You typed</small><div>${yours || '—'}</div></div>
        <div class="btns"><button class="btn go" data-act="cont">${lives ? 'Try another' : 'See my result'}</button></div></div>`;
      const cont = () => (lives ? show() : c.end(best));
      $('[data-act="cont"]', c.arena).addEventListener('click', cont);
      mode = 'fail'; c.cont = cont;
    };
    c.onKey((e) => {
      if (mode === 'fail' && e.key === 'Enter') { c.cont(); return; }
      if (mode !== 'ask') return;
      if (/^[0-9]$/.test(e.key)) key(e.key);
      else if (e.key === 'Backspace') key('del');
      else if (e.key === 'Enter') key('ok');
    });
    show();
  };

  /* ---------- Flash Grid ---------- */
  run.visual = (c) => {
    let level = 1, lives = 3;
    c.stats([['lvl', 'Level'], ['lives', 'Lives']]);
    const sizeFor = (l) => (l <= 2 ? 3 : l <= 4 ? 4 : l <= 7 ? 5 : l <= 10 ? 6 : 7);
    const round = () => {
      c.set('lvl', level, true); c.set('lives', c.hearts(lives, 3));
      const n = sizeFor(level), count = Math.min(n * n - 2, level + 2);
      const chosen = new Set(shuffle([...Array(n * n).keys()]).slice(0, count));
      let found = 0, wrong = 0, input = false;
      c.arena.innerHTML = '';
      const status = el(`<div class="status">Level <b>${level}</b> · remember <b>${count}</b> tiles</div>`);
      const grid = el(`<div class="vgrid" style="grid-template-columns:repeat(${n},1fr)">${[...Array(n * n)].map((_, i) => `<div class="tile" data-i="${i}"><div class="f"></div><div class="b"></div></div>`).join('')}</div>`);
      c.arena.append(status, grid);
      const tiles = $$('.tile', grid);
      c.later(() => { chosen.forEach((i) => tiles[i].classList.add('up')); sfx.flip(); }, 600);
      c.later(() => { chosen.forEach((i) => tiles[i].classList.remove('up')); input = true; status.innerHTML = `Find the <b>${count}</b> tiles`; }, 600 + 1000 + level * 70);
      tiles.forEach((tile, i) => tile.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!input || tile.classList.contains('up')) return;
        tile.classList.add('up');
        if (chosen.has(i)) {
          found++; sfx.pad(found % 9);
          if (found === count) { input = false; sfx.level(); status.innerHTML = '<b>Level clear!</b>'; level++; c.later(round, 900); }
          return;
        }
        tile.classList.add('bad'); wrong++; sfx.bad(); c.shake();
        if (wrong >= 3) {
          input = false; lives--; c.set('lives', c.hearts(lives, 3));
          chosen.forEach((k) => tiles[k].classList.add('up'));
          status.innerHTML = lives ? 'Three misses: <b>-1 life</b>' : '<b>Out of lives</b>';
          c.later(() => (lives ? round() : c.end(level - 1)), 1500);
        }
      }));
    };
    round();
  };

  /* ---------- Word Vault ---------- */
  run.verbal = (c) => {
    const WORDS = shuffle([...(window.MM_WORDS || ['apple', 'river', 'cloud'])]);
    const seen = new Set(), seenList = [];
    let score = 0, lives = 3, word = '', busy = false, prevWord = '';
    c.stats([['score', 'Score'], ['lives', 'Lives']]);
    c.set('score', 0); c.set('lives', c.hearts(3, 3));
    c.arena.innerHTML = `<div class="center"><div class="sub">Have you seen this word in this run?</div><div class="wordcard"></div><div class="choice"><button class="btn seen" data-a="seen">SEEN <kbd>S</kbd></button><button class="btn newb" data-a="new">NEW <kbd>N</kbd></button></div></div>`;
    const card = $('.wordcard', c.arena);
    const next = () => {
      const fresh = WORDS.filter((w) => !seen.has(w));
      const useSeen = seenList.length > 2 && (Math.random() < 0.42 || !fresh.length);
      do { word = useSeen ? pick(seenList) : fresh.length ? fresh[rnd(Math.min(fresh.length, 40))] : pick(seenList); } while (word === prevWord && seenList.length > 1);
      prevWord = word;
      card.className = 'wordcard'; void card.offsetWidth; card.textContent = word; card.style.animation = 'none'; void card.offsetWidth; card.style.animation = '';
      busy = false;
    };
    const answer = (saidSeen) => {
      if (busy) return; busy = true;
      const ok = seen.has(word) === saidSeen;
      if (!seen.has(word)) { seen.add(word); seenList.push(word); }
      card.classList.add(ok ? 'ok' : 'no');
      if (ok) { score++; sfx.good(Math.min(10, score / 5)); c.set('score', score, true); }
      else { lives--; sfx.bad(); c.shake(); c.set('lives', c.hearts(lives, 3)); }
      if (!lives) { c.later(() => c.end(score), 700); return; }
      c.later(next, ok ? 260 : 520);
    };
    $$('[data-a]', c.arena).forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); answer(b.dataset.a === 'seen'); }));
    c.onKey((e) => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === 's' || k === 'arrowleft') answer(true);
      if (k === 'n' || k === 'arrowright') answer(false);
    });
    next();
  };

  /* ---------- Chimp Challenge ---------- */
  run.chimp = (c) => {
    let n = 4, strikes = 3, best = 0;
    c.stats([['num', 'Numbers'], ['lives', 'Strikes']]);
    const round = () => {
      c.set('num', n, true); c.set('lives', c.hearts(strikes, 3));
      const W = c.arena.clientWidth, H = c.arena.clientHeight;
      const portrait = H > W * 1.1;
      const cols = portrait ? 5 : 8, rows = portrait ? 8 : 5;
      const cells = shuffle([...Array(cols * rows).keys()]).slice(0, n);
      let nextN = 1, input = true;
      const cell = Math.min((W - 40) / cols, (H - 60) / rows);
      c.arena.innerHTML = `<div class="status" style="top:10px">Tap <b>1</b> to begin. The others will hide!</div>`;
      const grid = el(`<div class="cgrid" style="grid-template-columns:repeat(${cols},1fr);width:${cell * cols}px">${[...Array(cols * rows)].map((_, i) => { const k = cells.indexOf(i); return `<div class="cell">${k < 0 ? '' : `<button class="num" data-n="${k + 1}" style="animation-delay:${k * 30}ms">${k + 1}</button>`}</div>`; }).join('')}</div>`);
      c.arena.append(grid);
      const nums = $$('.num', grid);
      nums.forEach((b) => b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!input || b.classList.contains('done')) return;
        const k = Number(b.dataset.n);
        if (k === nextN) {
          if (k === 1) { nums.forEach((x) => x.classList.add('hid')); $('.status', c.arena).innerHTML = 'Now tap them <b>in order</b>'; }
          b.classList.add('done'); sfx.pad((k - 1) % 9); nextN++;
          if (nextN > n) { input = false; best = n; sfx.level(); fx.burst(innerWidth / 2, innerHeight / 2, '#ff9f1c', 22); $('.status', c.arena).innerHTML = `<b>${n} numbers!</b> Next round adds one`; n = Math.min(40, n + 1); c.later(round, 1000); }
          return;
        }
        input = false; strikes--; sfx.bad(); c.shake(); c.set('lives', c.hearts(strikes, 3));
        b.classList.add('bad');
        nums.forEach((x) => x.classList.remove('hid'));
        $('.status', c.arena).innerHTML = strikes ? `That was <b>${k}</b>, not ${nextN}. Strike!` : '<b>Three strikes</b>';
        c.later(() => (strikes ? round() : c.end(best)), 1600);
      }));
    };
    requestAnimationFrame(round);
  };

  /* ---------- Color Clash ---------- */
  run.stroop = (c) => {
    const K = [
      { n: 'red', c: '#ff3d6e', key: 'r' }, { n: 'blue', c: '#3d8bff', key: 'b' },
      { n: 'green', c: '#2fe07a', key: 'g' }, { n: 'yellow', c: '#ffd166', key: 'y' },
    ];
    const DUR = 30000;
    let score = 0, wrong = 0, combo = 0, ink = 0, locked = true, endAt = 0, raf = 0;
    c.stats([['score', 'Correct'], ['wrong', 'Wrong']]);
    c.set('score', 0); c.set('wrong', 0);
    const L = 2 * Math.PI * 27;
    const start = () => {
      c.arena.innerHTML = `<div class="clock"><svg viewBox="0 0 62 62"><circle class="trk" cx="31" cy="31" r="27" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="6"/><circle class="arc" cx="31" cy="31" r="27" fill="none" stroke="var(--c2)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${L}"/></svg><b>30</b></div>
        <div class="center"><div class="sub">Tap the <b style="color:var(--ink)">INK</b> colour</div><div class="stroop-word"></div><div class="combo"></div><div class="inks">${K.map((k, i) => `<button class="ink" style="--k:${k.c}" data-i="${i}">${k.n}</button>`).join('')}</div></div>`;
      $$('.ink', c.arena).forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); answer(Number(b.dataset.i)); }));
      endAt = performance.now() + DUR; locked = false; next();
      const arc = $('.arc', c.arena), num = $('.clock b', c.arena);
      let lastSec = 30;
      const tick = () => {
        if (!c.alive()) return;
        const left = Math.max(0, endAt - performance.now());
        arc.style.strokeDashoffset = L * (1 - left / DUR);
        const s = Math.ceil(left / 1000);
        if (s !== lastSec) { lastSec = s; num.textContent = s; if (s <= 5 && s > 0) sfx.beep(false); }
        if (left <= 0) { locked = true; c.end(score, { wrong }); return; }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const next = () => {
      ink = rnd(4);
      const word = Math.random() < 0.25 ? ink : (ink + 1 + rnd(3)) % 4;
      const w = $('.stroop-word', c.arena);
      w.textContent = K[word].n.toUpperCase(); w.style.color = K[ink].c;
      w.style.animation = 'none'; void w.offsetWidth; w.style.animation = '';
    };
    const answer = (i) => {
      if (locked) return;
      if (i === ink) {
        score++; combo++; sfx.good(Math.min(12, combo)); c.set('score', score, true);
        $('.combo', c.arena).textContent = combo >= 3 ? `🔥 ${combo} in a row` : '';
        next();
      } else {
        wrong++; combo = 0; sfx.bad(); c.shake(); c.set('wrong', wrong, true);
        $('.combo', c.arena).textContent = 'Read the ink, not the word!';
        locked = true; c.later(() => { locked = false; next(); }, 450);
      }
    };
    c.onKey((e) => {
      if (e.repeat) return;
      const n = Number(e.key);
      if (n >= 1 && n <= 4) answer(n - 1);
      const k = K.findIndex((x) => x.key === e.key.toLowerCase());
      if (k >= 0) answer(k);
    });
    countdown(c, start);
    return () => cancelAnimationFrame(raf);
  };

  /* ---------- Tap Storm ---------- */
  run.tap = (c) => {
    const mode = T.tap.modes.find((m) => m.id === c.board);
    const DUR = mode.secs * 1000;
    let count = 0, t0 = 0, raf = 0, lastRing = 0, over = false;
    const stamps = [], gaps = [];
    c.stats([['taps', 'Taps'], ['time', 'Time']]);
    const fmtT = (ms) => { const s = Math.ceil(ms / 1000); return s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `${s}s`; };
    c.set('taps', 0); c.set('time', fmtT(DUR));
    c.arena.innerHTML = `<div class="tapzone"><div class="tapbtn"><b>TAP</b><small>to start</small></div><div class="cps"><div class="bar"><i></i></div><p><b>0.0</b> taps / second</p></div></div>`;
    const zone = $('.tapzone', c.arena), btn = $('.tapbtn', c.arena), label = $('.tapbtn b', c.arena), small = $('.tapbtn small', c.arena), bar = $('.cps .bar i', c.arena), cpsT = $('.cps p b', c.arena);
    const tick = () => {
      if (!c.alive()) return;
      const now = performance.now(), left = Math.max(0, DUR - (now - t0));
      c.set('time', fmtT(left));
      while (stamps.length && now - stamps[0] > 1000) stamps.shift();
      const cps = stamps.length;
      bar.style.width = `${clamp(cps / 14, 0, 1) * 100}%`; cpsT.textContent = cps.toFixed(1);
      if (mode.secs >= 600) {
        const minDone = Math.floor((now - t0) / 60000);
        if (minDone > (tick.min || 0)) { tick.min = minDone; toast(`${minDone} minute${minDone > 1 ? 's' : ''} down, ${10 - minDone} to go! 💪`); sfx.level(); }
      }
      if (left <= 0) { finishRun(); return; }
      raf = requestAnimationFrame(tick);
    };
    const finishRun = () => {
      over = true; small.textContent = 'time!'; sfx.best();
      // A machine taps with near-perfect rhythm, or faster than 20 a second.
      const n = gaps.length, mean = n ? gaps.reduce((a, b) => a + b, 0) / n : 0;
      const sd = n ? Math.sqrt(gaps.reduce((a, b) => a + (b - mean) ** 2, 0) / n) : 99;
      const flag = count / mode.secs > 20 || (n > 40 && sd < 2.5);
      c.later(() => c.end(count, { cps: count / mode.secs, flag }), 700);
    };
    const tap = (x, y) => {
      if (over) return;
      const now = performance.now();
      if (!t0) { t0 = now; small.textContent = 'go go go'; raf = requestAnimationFrame(tick); }
      if (stamps.length) gaps.push(now - stamps[stamps.length - 1]);
      count++; stamps.push(now);
      label.textContent = count; c.set('taps', count);
      btn.classList.add('hit'); c.later(() => btn.classList.remove('hit'), 50);
      if (now - lastRing > 45) {
        lastRing = now;
        const ring = el('<div class="tapring"></div>'); zone.append(ring); c.later(() => ring.remove(), 520);
        sfx.tick(Math.min(20, stamps.length));
      }
      if (count % 50 === 0 && x !== undefined) {
        const r = c.arena.getBoundingClientRect();
        const f = el(`<div class="floater" style="left:${x - r.left - 20}px;top:${y - r.top - 30}px">${count}!</div>`); zone.append(f); c.later(() => f.remove(), 720);
        fx.burst(x, y, '#ffd166', 12);
      }
    };
    zone.addEventListener('pointerdown', (e) => { e.preventDefault(); tap(e.clientX, e.clientY); });
    zone.addEventListener('contextmenu', (e) => e.preventDefault());
    c.onKey((e) => { if (e.repeat || e.key === 'Escape' || e.key === 'Tab') return; e.preventDefault(); const r = btn.getBoundingClientRect(); tap(r.left + r.width / 2, r.top + r.height / 2); });
    const onHide = () => {
      if (!document.hidden || !t0 || over) return;
      over = true; cancelAnimationFrame(raf);
      c.arena.innerHTML = center('Run stopped', 'You left the page, so the clock could not be trusted.', '<div class="btns"><button class="btn go" data-act="again">Try again</button></div>');
      $('[data-act="again"]', c.arena).addEventListener('click', () => go('play', { test: 'tap', board: c.board }));
    };
    document.addEventListener('visibilitychange', onHide);
    return () => { cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', onHide); };
  };

  /* ================================================================================================================
     finishing a run
     ================================================================================================================ */
  function finish(board, score, extra) {
    const sp = SPEC[board];
    score = Math.round(score);
    const prev = S.best[board];
    const valid = !extra.flag;
    const isBest = valid && (prev === undefined || better(sp, score, prev));
    if (valid) {
      if (isBest) S.best[board] = score;
      (S.hist[board] = S.hist[board] || []).push({ s: score, t: Date.now() });
      if (S.hist[board].length > 30) S.hist[board].splice(0, S.hist[board].length - 30);
      S.plays++;
      // The site's profile and leaderboard keep one number for this game: the Brain Score (0-1000).
      S.brainBest = Math.max(S.brainBest || 0, brain().score);
    }
    save();
    if (valid) GS.score(brain().score); else GS.fail('flagged');
    if (valid && score >= 0) postScore(board, score);
    go('result', { board, score, prev, isBest, extra });
  }

  /* ================================================================================================================
     charts
     ================================================================================================================ */
  /** The typical-human curve with this site's players as bars, the share you beat shaded and a "You" flag. */
  function bellSvg(board, score, opts = {}) {
    const sp = SPEC[board], W = 600, H = 230, top = 34, base = 190;
    const xr = (v) => { const k = (clamp(v, sp.lo, sp.hi) - sp.lo) / (sp.hi - sp.lo); return 20 + (sp.lower ? 1 - k : k) * (W - 40); };
    const N = 120, xs = [...Array(N + 1)].map((_, i) => sp.lo + ((sp.hi - sp.lo) * i) / N);
    const ys = xs.map((x) => pdf(sp.norm, Math.max(sp.lo === 0 ? 0.0001 : sp.lo, x)));
    const ymax = Math.max(...ys) || 1;
    const pts = xs.map((x, i) => [xr(x), base - (ys[i] / ymax) * (base - top)]).sort((a, b) => a[0] - b[0]);
    const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
    const area = `${line} L${pts[pts.length - 1][0]} ${base} L${pts[0][0]} ${base} Z`;
    const yx = xr(score);
    let bars = '';
    const b = stats && stats.tests && stats.tests[board];
    if (b && b.n >= 3) {
      const mx = Math.max(...b.counts) || 1;
      bars = b.counts.map((n, i) => {
        if (!n) return '';
        const x1 = xr(b.lo + i * b.step), x2 = xr(b.lo + (i + 1) * b.step), h = (n / mx) * (base - top) * 0.85;
        return `<rect x="${Math.min(x1, x2) + 0.5}" y="${base - h}" width="${Math.max(1, Math.abs(x2 - x1) - 1)}" height="${h}" rx="2" fill="#ffd166" opacity=".35"/>`;
      }).join('');
    }
    const ticks = [...Array(5)].map((_, i) => { const v = sp.lo + ((sp.hi - sp.lo) * i) / 4; return `<text x="${xr(v)}" y="${base + 20}" text-anchor="middle" class="tk" fill="#6f74a8" font-size="12">${nf(Math.round(v))}</text>`; }).join('');
    const id = 'b' + Math.random().toString(36).slice(2, 7);
    return `<svg class="bell" viewBox="0 0 ${W} ${H + 10}">
      <defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c2)" stop-opacity=".75"/><stop offset="1" stop-color="var(--c1)" stop-opacity=".12"/></linearGradient>
      <clipPath id="${id}c"><rect x="0" y="0" width="${yx}" height="${H}"/></clipPath></defs>
      <line class="gl2" x1="20" y1="${base}" x2="${W - 20}" y2="${base}" stroke="rgba(255,255,255,.15)"/>
      ${bars}
      <path class="ar" d="${area}" fill="rgba(255,255,255,.05)"/>
      <g clip-path="url(#${id}c)"><path class="fill" d="${area}" fill="url(#${id}g)"/></g>
      <path class="ln" d="${line}" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="2.5"/>
      ${ticks}
      <text x="20" y="${H + 6}" class="tk" fill="#6f74a8" font-size="11">${sp.lower ? 'slower' : 'lower'}</text><text x="${W - 20}" y="${H + 6}" text-anchor="end" class="tk" fill="#6f74a8" font-size="11">${sp.lower ? 'faster →' : 'higher →'}</text>
      <g class="you"><line x1="${yx}" y1="${top - 6}" x2="${yx}" y2="${base}" class="ym" stroke="#fff" stroke-width="2.5" stroke-dasharray="4 4"/>
        <rect x="${clamp(yx - 44, 2, W - 90)}" y="2" width="88" height="28" rx="14" class="ym" fill="#fff"/><text x="${clamp(yx, 46, W - 46)}" y="21" text-anchor="middle" class="yt" fill="#0a0b1e" font-size="14">${opts.label || 'You'}</text>
        <circle cx="${yx}" cy="${base}" r="6" class="ym" fill="#fff"/></g>
    </svg>`;
  }
  function sparkSvg(board) {
    const h = (S.hist[board] || []).slice(-14);
    if (h.length < 2) return '';
    const sp = SPEC[board], W = 300, H = 70, vals = h.map((x) => x.s);
    const mn = Math.min(...vals), mx = Math.max(...vals), span = mx - mn || 1;
    const pts = vals.map((v, i) => [10 + (i / (vals.length - 1)) * (W - 20), 10 + (sp.lower ? (v - mn) / span : 1 - (v - mn) / span) * (H - 20)]);
    const bestV = sp.lower ? mn : mx;
    return `<svg class="spark" viewBox="0 0 ${W} ${H}"><path d="${pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')}" fill="none" stroke="var(--c2)" stroke-width="2.5" stroke-linejoin="round"/>
      ${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${vals[i] === bestV ? 5 : 3}" fill="${vals[i] === bestV ? '#ffd166' : i === pts.length - 1 ? 'var(--fg)' : 'var(--c1)'}"/>`).join('')}</svg>`;
  }
  const avatarColor = (name) => { let h = 0; for (const ch of String(name)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return `hsl(${h % 360} 85% 68%)`; };
  const initials = (name) => String(name).split(' ').slice(0, 2).map((w) => w[0]).join('');

  /* ================================================================================================================
     result
     ================================================================================================================ */
  function renderResult({ board, score, prev, isBest, extra }) {
    const sp = SPEC[board], t = T[sp.test];
    const p = beatPop(sp, score);
    const flagged = extra.flag;
    const mode = t.modes && t.modes.find((m) => m.id === board);
    const idx = TESTS.indexOf(t), nextT = TESTS[(idx + 1) % TESTS.length];
    const unit = sp.unit === 'ms' ? 'ms' : sp.unit;
    const bigLabel = board === 'sequence' || board === 'visual' ? 'level' : unit;
    // ladder rungs: typical people at set percentiles, plus you
    const rungs = [[0.5, 'Average person'], [0.75, 'Top 25%'], [0.9, 'Top 10%'], [0.99, 'Top 1%']].map(([q, label]) => ({ p: q, label, v: Math.max(0, Math.round(quantile(sp, q))) }));
    rungs.push({ p, label: 'You', v: score, me: true });
    rungs.sort((a, b) => b.p - a.p);
    const extraLine = board === 'aim' && extra.acc !== undefined ? ` · ${Math.round(extra.acc * 100)}% accuracy`
      : board.startsWith('tap') ? ` · ${(extra.cps || score / mode.secs).toFixed(2)} taps/s`
      : board === 'stroop' && extra.wrong !== undefined ? ` · ${extra.wrong} wrong`
      : board === 'reaction' && extra.times ? ` · fastest ${Math.min(...extra.times)} ms` : '';
    const v = el(`<div class="view" style="${accent(t)}">
      ${topbar(true)}
      <section class="res">
        <div class="panel res-head">
          <div class="badge">${ICON[t.id]}</div>
          <div class="verdict">${flagged ? 'Not counted' : verdict(p)}</div>
          <div class="score"><span data-count>0</span><small>${bigLabel}</small></div>
          <div class="what">${t.name}${mode ? ` · ${mode.label}` : ''} · ${sp.what}${extraLine}</div>
          ${flagged ? '<div class="offline" style="margin:14px auto 0;max-width:460px">That rhythm looks like an auto-clicker, so this run is not saved or ranked.</div>'
            : isBest ? `<div class="pb new">🏆 ${prev === undefined ? 'First score on the board!' : `New personal best! (was ${nf(prev)})`}</div>`
            : `<div class="pb">Personal best: ${nf(S.best[board])} ${unit}</div>`}
          <p class="beat">You ${sp.lower ? 'were faster than' : 'beat'} <b>${pctText(p)}%</b><br>of people who take this test</p>
          ${bellSvg(board, score)}
          <div class="legend"><span><i style="background:linear-gradient(90deg,var(--c1),var(--c2))"></i>People you beat</span><span><i style="background:var(--curve)"></i>Typical human results</span><span class="pl" hidden><i style="background:#ffd16699"></i>Mind Meter players</span></div>
          <div class="btns res-actions">
            <button class="btn go" data-act="again">${UI.retry} Try again</button>
            <button class="btn" data-act="share">${UI.share} Share</button>
            <button class="btn" data-act="next">Next: ${nextT.name} ${UI.next}</button>
          </div>
        </div>
        <div class="side">
          <div class="panel"><h3 class="h">${UI.users} Among Mind Meter players</h3><div class="global" data-global></div></div>
          <div class="panel"><h3 class="h">${UI.ladder} How you stack up</h3>
            <div class="ladder">${rungs.map((r, i) => `<div class="rung${r.me ? ' me' : ''}" style="--w:${(r.p * 100).toFixed(1)}%;animation-delay:${i * 70}ms"><span>${r.me ? '⭐ You' : r.label}</span><b>${nf(r.v)} ${unit}</b></div>`).join('')}</div>
          </div>
          ${sparkSvg(board) ? `<div class="panel"><h3 class="h">${UI.chart} Your last runs</h3>${sparkSvg(board)}</div>` : ''}
          <div class="panel"><h3 class="h">${UI.bulb} Brain fact</h3><div class="fact"><p>${pick(t.facts)}</p></div></div>
        </div>
      </section>
    </div>`);
    app.append(v);
    wireTop(v, () => go('hub'));
    countUp($('[data-count]', v), score, 1000);
    if (!flagged && (isBest && prev !== undefined || p >= 0.9)) { fx.confetti(p >= 0.99 ? 260 : 150); sfx.best(); }
    else sfx.level();
    $('[data-act="again"]', v).addEventListener('click', () => { sfx.go(); go('play', { test: t.id, board }); });
    $('[data-act="next"]', v).addEventListener('click', () => { sfx.click(); go('intro', { test: nextT.id }); });
    $('[data-act="share"]', v).addEventListener('click', async () => {
      const url = `${location.origin}/game/mind-meter`;
      const text = `🧠 I scored ${nf(score)} ${bigLabel} on ${t.name}${mode ? ` (${mode.label})` : ''} in Mind Meter: better than ${pctText(p)}% of people. Can you beat me?`;
      try {
        if (navigator.share) await navigator.share({ title: 'Mind Meter', text, url });
        else { await navigator.clipboard.writeText(`${text} ${url}`); toast('Copied! Paste it anywhere to challenge a friend.'); }
      } catch (e) { /* cancelled */ }
    });
    const drawGlobal = () => {
      const g = $('[data-global]', v);
      const st = playerStanding(board, score);
      const b = stats && stats.tests && stats.tests[board];
      if (st) {
        const mine = b && b.you;
        g.innerHTML = `<div class="medal">#${nf(mine ? mine.rank : st.rank)}</div><p>${mine && mine.best !== score ? `Your best ranks <b>#${nf(mine.rank)}</b>` : `This score ranks <b>#${nf(st.rank)}</b>`} of <b>${nf(st.n)}</b> players. That beats <b>${pctText(st.beat)}%</b> of everyone who played here.${LOCAL ? '<br><small>Testing on this computer: scores are not sent.</small>' : ''}</p>`;
        $('.pl', v).hidden = !(b && b.n >= 3);
        $('.bell', v).outerHTML = bellSvg(board, score);
      } else if (statsState === 'loading') {
        g.innerHTML = '<div class="medal">…</div><p>Comparing with other players…</p>';
      } else if (statsState === 'online') {
        g.innerHTML = `<div class="medal">#1</div><p>You are the <b>first</b> player on this board. Everyone after you has to beat <b>${nf(score)}</b>.</p>`;
      } else {
        g.innerHTML = '<div class="medal">🌐</div><p>The live player board is <b>offline</b> right now. Your score is saved here and compared with typical human results.</p>';
      }
    };
    onStats = drawGlobal;
    drawGlobal();
  }

  /* ================================================================================================================
     leaderboards
     ================================================================================================================ */
  function renderBoards(board) {
    board = board || BOARD_IDS.find((id) => S.best[id] !== undefined) || 'reaction';
    const sp = SPEC[board], t = T[sp.test];
    const v = el(`<div class="view" style="${accent(t)}">
      ${topbar(true)}
      <div class="sec-h"><h2>🏆 Leaderboards</h2><span>Best score per player, per test</span></div>
      <div class="tabs">${BOARD_IDS.map((id) => { const tt = T[SPEC[id].test]; return `<button class="tab" style="${accent(tt)}" data-b="${id}" aria-pressed="${id === board}"><i>${ICON[tt.id]}</i>${boardName(id)}</button>`; }).join('')}</div>
      <div class="offline" data-off hidden>🌐 The live leaderboard is offline right now. Your own bests are saved on this device.</div>
      <div class="boardgrid">
        <div class="panel"><h3 class="h">${UI.trophy} Top players · ${boardName(board)}</h3><div data-top><p class="empty">Loading…</p></div></div>
        <div class="side">
          <div class="panel"><h3 class="h">${UI.chart} Where everyone lands</h3><div data-dist></div></div>
          <div class="panel"><h3 class="h">${UI.users} You on the boards</h3>
            <div class="nick" data-me></div>
          </div>
        </div>
      </div>
    </div>`);
    app.append(v);
    wireTop(v, () => go('hub'));
    $$('.tab', v).forEach((b) => b.addEventListener('click', () => { sfx.click(); go('boards', { board: b.dataset.b }); }));
    requestAnimationFrame(() => $('.tab[aria-pressed="true"]', v)?.scrollIntoView({ inline: 'center', block: 'nearest' }));
    const draw = () => {
      const who = me();
      $('[data-me]', v).innerHTML = `<span class="av" style="background:${avatarColor(who.name)}">${esc(initials(who.name))}</span><div><b>${esc(who.name)}</b><small>${who.signedIn ? 'Your name from your oolo account' : 'Playing as a guest'}</small></div>${who.signedIn ? '' : '<div class="grow"></div><a class="pill" href="/profile" target="_top">' + UI.users + '<span>Sign in</span></a>'}`;
      const b = stats && stats.tests && stats.tests[board];
      const mine = S.best[board];
      $('[data-off]', v).hidden = statsState !== 'offline';
      const top = $('[data-top]', v), dist = $('[data-dist]', v);
      if (!b) {
        top.innerHTML = statsState === 'loading' ? '<p class="empty">Loading…</p>' : `<p class="empty">No live board right now.${mine !== undefined ? `<br>Your best: <b>${fmtScore(board, mine)}</b>` : ''}</p>`;
      } else if (!b.top.length) {
        top.innerHTML = `<p class="empty">Nobody is on this board yet.<br>Be the first!</p><div class="btns"><button class="btn go" data-act="play">${UI.play} Play ${boardName(board)}</button></div>`;
      } else {
        const rows = b.top.map((r, i) => ({ rank: i + 1, ...r }));
        rows.forEach((r, i) => { if (i && r.best === rows[i - 1].best) r.rank = rows[i - 1].rank; });
        const isMe = (r) => r.name === who.name && b.you && r.best === b.you.best;
        const meIn = rows.some(isMe);
        top.innerHTML = `<ol class="lb">${rows.map((r, i) => `<li class="r${r.rank}${isMe(r) ? ' me' : ''}" style="animation-delay:${i * 40}ms"><span class="rk">${r.rank}</span><span class="nm"><span class="av" style="background:${avatarColor(r.name)}">${esc(initials(r.name))}</span>${esc(r.name)}</span><span class="sc">${fmtScore(board, r.best)}</span></li>`).join('')}
          ${b.you && !meIn ? `<li class="me"><span class="rk">${b.you.rank}</span><span class="nm"><span class="av" style="background:${avatarColor(who.name)}">${esc(initials(who.name))}</span>You</span><span class="sc">${fmtScore(board, b.you.best)}</span></li>` : ''}</ol>
          <p class="empty" style="padding:12px 0 0">${nf(b.n)} player${b.n === 1 ? '' : 's'} on this board</p>`;
      }
      $('[data-act="play"]', v)?.addEventListener('click', () => go('intro', { test: t.id }));
      if (mine !== undefined) {
        const st = playerStanding(board, mine);
        const p = beatPop(sp, mine);
        dist.innerHTML = `${bellSvg(board, mine, { label: 'Your best' })}<p class="empty" style="padding:8px 0 0">Your best <b style="color:var(--ink)">${fmtScore(board, mine)}</b> beats <b style="color:var(--ink)">${pctText(p)}%</b> of people${st ? ` and <b style="color:var(--ink)">${pctText(st.beat)}%</b> of Mind Meter players` : ''}.</p>`;
      } else {
        dist.innerHTML = `${bellSvg(board, quantile(sp, 0.5), { label: 'Average' })}<p class="empty" style="padding:8px 0 0">Play <b style="color:var(--ink)">${boardName(board)}</b> to see where you land.</p><div class="btns"><button class="btn go" data-act="play2">${UI.play} Play now</button></div>`;
        $('[data-act="play2"]', v).addEventListener('click', () => go('intro', { test: t.id }));
      }
    };
    onStats = draw;
    draw();
  }

  /* ================================================================================================================
     start
     ================================================================================================================ */
  // Unlock audio on the first touch anywhere (browsers keep it muted until then).
  addEventListener('pointerdown', () => audio(), { once: true, capture: true });
  // Brain Score from play before it was saved, so the site's profile can pick it up.
  if (brain().score > (S.brainBest || 0)) { S.brainBest = brain().score; save(); }
  go('hub');
  fetchStats();
  // Keep the live numbers fresh while the hub or a board is open.
  setInterval(() => { if (!document.hidden && current.view !== 'play') fetchStats(); }, 90000);
})();
