/*
 * Marble Mosaic: roll a marble until it hits a wall and paint every tile it crosses. The boards live in levels.js.
 */
(function () {
'use strict';
const GS = window.GS;
const DEV_ALL = (() => { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } })();
/** The site's shared mute switch. */
const siteMuted = () => { try { return localStorage.getItem('oolo.sound.muted') === '1'; } catch (e) { return false; } };
const saveSiteMuted = (m) => { try { localStorage.setItem('oolo.sound.muted', m ? '1' : '0'); } catch (e) {} };
const LEVELS = MARBLE_LEVELS;
const PER = 10;
const WORLDS = [
  {name:'Peach Grove', bg:'#ff9e7a', bg2:'#ff8664', fg:'#3a1d1d', chip:'rgba(255,255,255,.5)', chipfg:'#3a1d1d', btn:'#3a1d1d', btnfg:'#fff', card:'#fff8f3', cardfg:'#3a1d1d',
   slab:'#ffe7da', side:'#e0715a', tile:'#fffaf6', lip:'#f3d7c8', ink:['#ff2e63','#ff7b39','#ffc93c'], glass:'#fff3ec', pat:'diag'},
  {name:'Lagoon', bg:'#16b1a2', bg2:'#119a8d', fg:'#ffffff', chip:'rgba(255,255,255,.22)', chipfg:'#fff', btn:'#073b37', btnfg:'#fff', card:'#f1fffc', cardfg:'#073b37',
   slab:'#c8f1ea', side:'#0a7067', tile:'#f4fffd', lip:'#b4e3db', ink:['#ff4e6a','#ff9b42','#ffe04a'], glass:'#effffc', pat:'radial'},
  {name:'Lemonade', bg:'#ffd23f', bg2:'#ffc314', fg:'#2b2100', chip:'rgba(255,255,255,.55)', chipfg:'#2b2100', btn:'#2b2100', btnfg:'#fff', card:'#fffdf2', cardfg:'#2b2100',
   slab:'#fff1bd', side:'#d39b00', tile:'#fffef7', lip:'#efe0a8', ink:['#1c6dff','#15b0e0','#1fd19c'], glass:'#fffbea', pat:'rows'},
  {name:'Raspberry', bg:'#e2457d', bg2:'#cc3169', fg:'#ffffff', chip:'rgba(255,255,255,.2)', chipfg:'#fff', btn:'#4a0a22', btnfg:'#fff', card:'#fff4f8', cardfg:'#4a0a22',
   slab:'#ffd3e3', side:'#97184a', tile:'#fff7fa', lip:'#f2c3d4', ink:['#ffcf33','#86e07a','#22c3b2'], glass:'#fff2f7', pat:'rings'},
  {name:'Glacier', bg:'#4b9be0', bg2:'#3a87d3', fg:'#ffffff', chip:'rgba(255,255,255,.22)', chipfg:'#fff', btn:'#0d2c55', btnfg:'#fff', card:'#f4f9ff', cardfg:'#0d2c55',
   slab:'#d7ebff', side:'#225aa0', tile:'#f8fcff', lip:'#c6dbf2', ink:['#ffb02e','#ff6a3d','#ff2f6d'], glass:'#eef6ff', pat:'cols'},
  {name:'Night Garden', bg:'#143b31', bg2:'#0e2c24', fg:'#eafff6', chip:'rgba(255,255,255,.12)', chipfg:'#eafff6', btn:'#9cf6e0', btnfg:'#0b241d', card:'#eafff6', cardfg:'#0b241d',
   slab:'#245a4a', side:'#081a15', tile:'#2f6b5a', lip:'#1c4a3e', ink:['#ffe66d','#ff9fb2','#8ef3dc'], glass:'#e8fff7', pat:'spiral', night:true},
];
const DIRS = [[0,-1],[1,0],[0,1],[-1,0]];
const $ = s => document.querySelector(s);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- storage ----------
 * In here levels count from 0. They are stored in the site's format: { stars, unlocked, last }, counted from 1. */
const KEY = 'marble-mosaic-v1';
let store = {stars:[], muted:false, last:0};
try {
  const s = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (s && typeof s === 'object') {
    store.muted = !!s.muted;
    if (s.last >= 1 && s.last <= LEVELS.length) store.last = s.last - 1;
    for (const n in s.stars || {}) if (LEVELS[n - 1] && s.stars[n] > 0) store.stars[n - 1] = s.stars[n];
  }
} catch(e) {}
if (siteMuted()) store.muted = true;
const save = () => {
  const stars = {};
  store.stars.forEach((s, i) => { if (s > 0) stars[i+1] = s; });
  const open = LEVELS.reduce((n, _, i) => unlocked(i) ? i+1 : n, 1);
  try { localStorage.setItem(KEY, JSON.stringify({muted: store.muted, stars, unlocked: open, last: store.last+1})); } catch(e) {}
};
const done = i => (store.stars[i]||0) > 0;
const unlocked = i => { if (DEV_ALL || i < 3) return true; for (let k = i-3; k < LEVELS.length; k++) if (done(k)) return true; return false; };
const totalStars = () => store.stars.reduce((a,b)=>a+(b||0),0);

/* ---------- sound (Web Audio, synthesized) ---------- */
const Snd = (() => {
  let ac = null, master = null, nb = null;
  const init = () => {
    if (ac) return;
    try {
      ac = new (window.AudioContext||window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = store.muted ? 0 : .8;
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6;
      master.connect(comp); comp.connect(ac.destination);
      nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random()*2-1;
    } catch(e) { ac = null; }
  };
  const ok = () => ac && !store.muted && ac.state === 'running';
  const tone = (f, t, dur, type='sine', vol=.2, f2=0, att=.005) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t+dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t+att); g.gain.exponentialRampToValueAtTime(.0008, t+dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t+dur+.02);
  };
  const noise = (t, dur, vol, f, q=1, type='bandpass', f2=0) => {
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = nb; fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t+dur); fl.Q.value = q;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t+.01); g.gain.exponentialRampToValueAtTime(.0008, t+dur);
    s.connect(fl); fl.connect(g); g.connect(master); s.start(t, Math.random()*.5); s.stop(t+dur+.02);
  };
  const SCALE = [0,2,4,7,9];
  const note = n => 440*Math.pow(2,(n-69)/12);
  return {
    resume(){ init(); if (ac && ac.state === 'suspended') ac.resume().catch(()=>{}); },
    setMuted(m){ store.muted = m; save(); saveSiteMuted(m); if (master) master.gain.setTargetAtTime(m?0:.8, ac.currentTime, .02); },
    tick(step){ if(!ok())return; const t = ac.currentTime; const deg = SCALE[step%5], oct = Math.floor(step/5);
      const f = note(67 + oct*12 + deg); tone(f, t, .16, 'triangle', .13); tone(f*2, t, .08, 'sine', .04); },
    roll(dur){ if(!ok())return; const t = ac.currentTime; noise(t, dur+.05, .09, 380, .7, 'lowpass', 900); tone(70, t, dur, 'sine', .05, 95, .03); },
    bump(power){ if(!ok())return; const t = ac.currentTime; const v = .18+.22*power;
      tone(150, t, .22, 'sine', v, 55); noise(t, .09, .1+.1*power, 1800, 1.2, 'bandpass', 500); tone(320, t, .05, 'square', .02*power, 120); },
    nudge(){ if(!ok())return; const t = ac.currentTime; tone(110, t, .1, 'sine', .14, 70); },
    undo(){ if(!ok())return; const t = ac.currentTime; tone(700, t, .18, 'sine', .08, 300); noise(t, .14, .05, 2500, 1, 'bandpass', 900); },
    click(){ if(!ok())return; const t = ac.currentTime; tone(880, t, .06, 'sine', .08, 1200); },
    hint(){ if(!ok())return; const t = ac.currentTime; [0,4,7].forEach((d,i)=>tone(note(79+d), t+i*.06, .3, 'sine', .07)); },
    win(){ if(!ok())return; const t = ac.currentTime;
      [0,4,7,12,16,19,24].forEach((d,i)=>{ tone(note(67+d), t+i*.07, .5, 'triangle', .12); tone(note(79+d), t+i*.07+.02, .3, 'sine', .04); });
      [0,4,7].forEach(d=>tone(note(55+d), t+.5, 1.2, 'sine', .07, 0, .04));
      for (let i = 0; i < 8; i++) tone(note(91+SCALE[i%5]+12*Math.floor(i/5)), t+.55+i*.05, .2, 'sine', .03); },
    star(i){ if(!ok())return; const t = ac.currentTime; const f = note(79+[0,4,7][i]); tone(f, t, .35, 'triangle', .14); tone(f*1.5, t+.04, .3, 'sine', .05); noise(t, .2, .03, 6000, 1, 'highpass'); },
  };
})();

/* ---------- colors ---------- */
const hex = h => [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)];
const rgb = (c,a=1) => `rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const mix = (a,b,t) => [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t];
const shade = (c,k) => k > 0 ? mix(c,[255,255,255],k) : mix(c,[0,0,0],-k);
const grad = (stops, t) => { t = Math.max(0, Math.min(1, t)); const s = t*(stops.length-1), i = Math.min(stops.length-2, Math.floor(s)); return mix(stops[i], stops[i+1], s-i); };
const hash = (x,y) => { let h = x*374761393 + y*668265263; h = (h^(h>>>13))*1274126177; return ((h^(h>>>16))>>>0)/4294967296; };

function patternT(pat, x, y, C, R) {
  const cx = (C-1)/2, cy = (R-1)/2, dx = x-cx, dy = y-cy;
  switch (pat) {
    case 'diag': return (x+y)/Math.max(1, C+R-2);
    case 'radial': return Math.hypot(dx,dy)/Math.max(1, Math.hypot(cx,cy));
    case 'rows': return y/Math.max(1,R-1)*.85 + .15*(.5+.5*Math.sin(x*1.3));
    case 'rings': { const m = Math.max(1, Math.max(cx,cy)); return Math.max(Math.abs(dx),Math.abs(dy))/m; }
    case 'cols': return x/Math.max(1,C-1)*.85 + .15*(.5+.5*Math.sin(y*1.1));
    case 'spiral': { const a = (Math.atan2(dy,dx)/(Math.PI*2)+.5 + Math.hypot(dx,dy)*.12) % 1; return Math.abs(a*2-1); }
  }
  return 0;
}

/* ---------- canvas ---------- */
const cv = $('#cv'), ctx = cv.getContext('2d');
let VW = 0, VH = 0, DPR = 1;
function resize() {
  DPR = Math.min(2.5, window.devicePixelRatio || 1);
  VW = window.innerWidth; VH = window.innerHeight;
  cv.width = Math.round(VW*DPR); cv.height = Math.round(VH*DPR);
  layout();
}

/* ---------- state ---------- */
let screen = 'title';
let G = null;           // current board
let parts = [];         // particles
let confetti = [];
let now = 0;
let hintT = -9, hintDir = -1;
let demo = null;        // title-screen autoplay

function theme(wi) {
  const w = WORLDS[wi], r = document.documentElement.style;
  r.setProperty('--bg', w.bg); r.setProperty('--bg2', w.bg2); r.setProperty('--fg', w.fg);
  r.setProperty('--chip', w.chip); r.setProperty('--chipfg', w.chipfg); r.setProperty('--btn', w.btn); r.setProperty('--btnfg', w.btnfg);
  r.setProperty('--card', w.card); r.setProperty('--cardfg', w.cardfg);
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = w.bg;
}

function makeBoard(li) {
  const [map, par] = LEVELS[li];
  const rows = map.split('/'), R = rows.length, C = rows[0].length;
  const wi = Math.min(WORLDS.length-1, Math.floor(li/PER)), w = WORLDS[wi];
  const floor = new Uint8Array(C*R), col = [], ids = new Int16Array(C*R).fill(-1);
  let sx = 0, sy = 0, n = 0;
  const ink = w.ink.map(hex);
  for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) {
    const ch = rows[y][x]; const k = y*C+x;
    if (ch !== '#') { floor[k] = 1; ids[k] = n++; if (ch === 'S') { sx = x; sy = y; } }
    const t = patternT(w.pat, x, y, C, R);
    col[k] = shade(grad(ink, t), (hash(x+li*7,y)-.5)*.16);
  }
  const b = {li, wi, w, C, R, floor, ids, col, N:n, par, painted:new Uint8Array(C*R), paintT:new Float32Array(C*R).fill(-9), count:0,
    bx:sx, by:sy, px:sx, py:sy, anim:null, queue:-1, moves:0, hist:[], won:false, winT:0, shake:[0,0], sq:0, sqv:0, sqDir:1,
    pts:makeMarble(), stuck:false, slab:null, cs:0, ox:0, oy:0, hop:0};
  paint(b, sx, sy, false);
  return b;
}

function paint(b, x, y, fx) {
  const k = y*b.C+x; if (b.painted[k]) return false;
  b.painted[k] = 1; b.paintT[k] = now; b.count++;
  if (fx) {
    const step = Math.floor((b.count-1)/(Math.max(1,b.N-1))*14);
    if (b === G) Snd.tick(step);
    const [cxp, cyp] = cellCenter(b, x, y);
    const c = b.col[k];
    for (let i = 0; i < 5; i++) { const a = Math.random()*Math.PI*2, s = (40+Math.random()*90)*b.cs/60;
      parts.push({x:cxp, y:cyp, vx:Math.cos(a)*s, vy:Math.sin(a)*s, life:0, max:.35+Math.random()*.25, r:b.cs*(.04+Math.random()*.05), c:rgb(c), g:0}); }
  }
  return true;
}

/* ---------- layout ---------- */
function layout() {
  const b = screen === 'title' ? (demo && demo.b) : G;
  if (!b) return;
  const el = screen === 'title' ? $('#tarea') : $('#area');
  const r = el.getBoundingClientRect();
  let aw = r.width - 8, ah = r.height - 8;
  if (aw < 60 || ah < 60) { aw = VW*.9; ah = VH*.5; }
  const cs = Math.floor(Math.min(aw/(b.C+.6), ah/(b.R+.9), screen === 'title' ? 54 : 88));
  b.cs = Math.max(18, cs);
  b.ox = Math.round(r.left + (r.width - b.C*b.cs)/2);
  b.oy = Math.round(r.top + (r.height - b.R*b.cs)/2 - b.cs*.1);
  b.slab = null;
}
const cellCenter = (b, x, y) => [b.ox + (x+.5)*b.cs, b.oy + (y+.5)*b.cs];

/* static slab + empty tiles, cached */
function rr(c, x, y, w, h, r) {
  const R = Array.isArray(r) ? r : [r,r,r,r];
  c.beginPath(); c.moveTo(x+R[0], y); c.lineTo(x+w-R[1], y); c.quadraticCurveTo(x+w, y, x+w, y+R[1]);
  c.lineTo(x+w, y+h-R[2]); c.quadraticCurveTo(x+w, y+h, x+w-R[2], y+h); c.lineTo(x+R[3], y+h);
  c.quadraticCurveTo(x, y+h, x, y+h-R[3]); c.lineTo(x, y+R[0]); c.quadraticCurveTo(x, y, x+R[0], y); c.closePath();
}
function buildSlab(b) {
  const cs = b.cs, pad = Math.round(cs*.8), depth = Math.round(cs*.16);
  const w = b.C*cs + pad*2, h = b.R*cs + pad*2 + depth;
  const oc = document.createElement('canvas'); oc.width = Math.ceil(w*DPR); oc.height = Math.ceil(h*DPR);
  const c = oc.getContext('2d'); c.scale(DPR, DPR);
  const f = (x,y) => x >= 0 && y >= 0 && x < b.C && y < b.R && b.floor[y*b.C+x];
  const e = cs*.16, rad = cs*.34, W = b.w;
  // corner radii: round only convex corners
  const radii = (x,y) => [
    !f(x-1,y)&&!f(x,y-1)&&!f(x-1,y-1) ? rad : 0, !f(x+1,y)&&!f(x,y-1)&&!f(x+1,y-1) ? rad : 0,
    !f(x+1,y)&&!f(x,y+1)&&!f(x+1,y+1) ? rad : 0, !f(x-1,y)&&!f(x,y+1)&&!f(x-1,y+1) ? rad : 0];
  const each = fn => { for (let y = 0; y < b.R; y++) for (let x = 0; x < b.C; x++) if (f(x,y)) fn(x,y); };
  const span = (x,y) => { // cell rect extended by e on sides that face empty space, merged otherwise
    const x0 = pad + x*cs - (f(x-1,y) ? 0 : e), x1 = pad + (x+1)*cs + (f(x+1,y) ? 0 : e);
    const y0 = pad + y*cs - (f(x,y-1) ? 0 : e), y1 = pad + (y+1)*cs + (f(x,y+1) ? 0 : e);
    return [x0, y0, x1-x0, y1-y0]; };
  // diagonal gap fillers so extended edges meet at concave corners
  const fill = (dy, color) => { c.fillStyle = color; each((x,y) => { const s = span(x,y); rr(c, s[0], s[1]+dy, s[2], s[3], radii(x,y)); c.fill();
    // extend into concave corners
    [[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([sx,sy]) => { if (f(x+sx,y) && f(x,y+sy) && !f(x+sx,y+sy)) {
      const px = pad + (sx>0 ? (x+1)*cs : x*cs - e), py = pad + (sy>0 ? (y+1)*cs : y*cs - e) + dy; c.fillRect(px, py, e, e); } }); }); };
  // soft drop shadow from a silhouette layer
  { const sc = document.createElement('canvas'); sc.width = oc.width; sc.height = oc.height; const s2 = sc.getContext('2d'); s2.scale(DPR, DPR);
    const keep = c; const cc = s2; const f2 = (dy, color) => { cc.fillStyle = color; each((x,y) => { const s = span(x,y); rr(cc, s[0], s[1]+dy, s[2], s[3], radii(x,y)); cc.fill(); }); };
    f2(depth, '#000');
    keep.save(); keep.globalAlpha = W.night ? .5 : .2; keep.filter = `blur(${Math.round(cs*.18)}px)`; keep.drawImage(sc, 0, cs*.2*DPR/DPR, w, h); keep.restore(); }
  fill(depth, rgb(hex(W.side)));
  fill(0, rgb(hex(W.slab)));
  // empty tiles
  const g = cs*.07, tr = cs*.22, td = cs*.06;
  each((x,y) => {
    const X = pad + x*cs + g, Y = pad + y*cs + g, S = cs - g*2;
    c.fillStyle = rgb(hex(W.lip)); rr(c, X, Y+td, S, S-td, tr); c.fill();
    const gr = c.createLinearGradient(0, Y, 0, Y+S); gr.addColorStop(0, rgb(shade(hex(W.tile), W.night ? .06 : .4))); gr.addColorStop(1, rgb(hex(W.tile)));
    c.fillStyle = gr; rr(c, X, Y, S, S-td, tr); c.fill();
  });
  b.slab = {oc, pad, w, h};
}

/* ---------- marble (3D points rotated as it rolls) ---------- */
function makeMarble() {
  const pts = [];
  const ring = (ax, ay, az, ci, n=36) => { // great circle around axis
    const a = [ax,ay,az], l = Math.hypot(...a); a[0]/=l; a[1]/=l; a[2]/=l;
    let u = Math.abs(a[0]) < .9 ? [1,0,0] : [0,1,0];
    const v = [a[1]*u[2]-a[2]*u[1], a[2]*u[0]-a[0]*u[2], a[0]*u[1]-a[1]*u[0]]; const vl = Math.hypot(...v); v[0]/=vl; v[1]/=vl; v[2]/=vl;
    u = [v[1]*a[2]-v[2]*a[1], v[2]*a[0]-v[0]*a[2], v[0]*a[1]-v[1]*a[0]];
    const seg = [];
    for (let i = 0; i <= n; i++) { const t = i/n*Math.PI*2, w = Math.sin(t*3)*.18; // wavy ribbon
      const p = [u[0]*Math.cos(t)+v[0]*Math.sin(t)+a[0]*w, u[1]*Math.cos(t)+v[1]*Math.sin(t)+a[1]*w, u[2]*Math.cos(t)+v[2]*Math.sin(t)+a[2]*w];
      const pl = Math.hypot(...p); seg.push([p[0]/pl, p[1]/pl, p[2]/pl]); }
    pts.push({ci, seg});
  };
  ring(1,.3,.2,0); ring(-.2,1,.5,1); ring(.4,-.3,1,2,30);
  return pts;
}
function rollMarble(b, dx, dy, dist) {
  // rotate around axis (-dy, dx, 0) by dist/R
  const ang = dist/.41, ax = -dy, ay = dx, cs = Math.cos(ang), sn = Math.sin(ang);
  for (const r of b.pts) for (const p of r.seg) {
    const [x,y,z] = p, dot = ax*x+ay*y;
    // Rodrigues with axis (ax,ay,0)
    const cx_ = ay*z, cy_ = -ax*z, cz_ = ax*y-ay*x;
    p[0] = x*cs + cx_*sn + ax*dot*(1-cs);
    p[1] = y*cs + cy_*sn + ay*dot*(1-cs);
    p[2] = z*cs + cz_*sn;
  }
}
function drawMarble(c, b, X, Y, R, alpha=1) {
  const W = b.w, ink = W.ink.map(hex);
  // shadow
  c.save(); c.globalAlpha = .28*alpha; c.fillStyle = '#000';
  c.beginPath(); c.ellipse(X + R*.18, Y + R*.78 + b.hop*.3, R*.86, R*.36, 0, 0, Math.PI*2); c.fill(); c.restore();
  c.save(); c.globalAlpha = alpha;
  c.translate(X, Y - b.hop);
  // squash & stretch along last direction
  const ang = b.sqDir === 0 || b.sqDir === 2 ? Math.PI/2 : 0;
  c.rotate(ang); c.scale(1 - b.sq, 1 + b.sq*.75); c.rotate(-ang);
  // glass body
  const g = c.createRadialGradient(-R*.35, -R*.4, R*.1, 0, 0, R);
  g.addColorStop(0, '#ffffff'); g.addColorStop(.5, W.glass); g.addColorStop(1, rgb(shade(hex(W.glass), -.32)));
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, Math.PI*2); c.fill();
  // ribbons inside
  c.save(); c.beginPath(); c.arc(0, 0, R*.97, 0, Math.PI*2); c.clip(); c.lineCap = 'round';
  for (const r of b.pts) {
    const col = ink[r.ci];
    for (let i = 0; i < r.seg.length-1; i++) {
      const p = r.seg[i], q = r.seg[i+1], z = (p[2]+q[2])/2;
      if (z < -.15) continue;
      const k = Math.max(0, z);
      c.strokeStyle = rgb(shade(col, -.2 + k*.15), .3 + .7*Math.min(1, (z+.15)*1.4));
      c.lineWidth = R*(.16 + .26*k);
      c.beginPath(); c.moveTo(p[0]*R*.86, p[1]*R*.86); c.lineTo(q[0]*R*.86, q[1]*R*.86); c.stroke();
    }
  }
  c.restore();
  // glass shading & rim
  const g2 = c.createRadialGradient(-R*.2, -R*.25, R*.5, 0, 0, R*1.02);
  g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(.8, 'rgba(255,255,255,.08)'); g2.addColorStop(1, 'rgba(0,20,40,.35)');
  c.fillStyle = g2; c.beginPath(); c.arc(0, 0, R, 0, Math.PI*2); c.fill();
  c.lineWidth = R*.06; c.strokeStyle = 'rgba(0,0,0,.18)'; c.stroke();
  // speculars
  c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.ellipse(-R*.36, -R*.44, R*.28, R*.16, -.6, 0, Math.PI*2); c.fill();
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(R*.42, R*.4, R*.09, 0, Math.PI*2); c.fill();
  c.restore();
}

/* ---------- moves ---------- */
function pathFrom(b, x, y, d) {
  const [dx, dy] = DIRS[d], out = [];
  for (;;) { const nx = x+dx, ny = y+dy; if (nx < 0 || ny < 0 || nx >= b.C || ny >= b.R || !b.floor[ny*b.C+nx]) break; x = nx; y = ny; out.push([x,y]); }
  return out;
}
function tryMove(d, b = G) {
  if (!b || b.won) return;
  if (b.anim) { b.queue = d; return; }
  const path = pathFrom(b, b.bx, b.by, d);
  hintT = -9;
  if (!path.length) { // nudge against wall
    b.sqDir = d; b.sqv -= 2.2; const [dx,dy] = DIRS[d]; b.shake[0] += dx*2; b.shake[1] += dy*2;
    if (b === G) Snd.nudge();
    return;
  }
  if (b === G) {
    b.hist.push({x:b.bx, y:b.by, painted:b.painted.slice(), count:b.count, moves:b.moves});
    b.moves++; b.stuck = false; setPulse(false);
    if (b.li === 0) $('#tip').style.opacity = 0;
  }
  const dur = .085 + .052*path.length;
  b.anim = {d, fx:b.bx, fy:b.by, path, t:0, dur, done:0};
  b.sqDir = d;
  if (b === G) { Snd.roll(dur); updHUD(); }
}
function finishMove(b) {
  const a = b.anim, last = a.path[a.path.length-1];
  b.bx = last[0]; b.by = last[1]; b.px = b.bx; b.py = b.by; b.anim = null;
  const power = Math.min(1, a.path.length/6);
  b.sqv += (3 + 5*power);
  const [dx,dy] = DIRS[a.d];
  if (!RM) { b.shake[0] += dx*(1.5 + 5*power); b.shake[1] += dy*(1.5 + 5*power); }
  const [X,Y] = cellCenter(b, b.bx, b.by);
  for (let i = 0; i < 9; i++) { const sp = (dx||dy) ? Math.random()-.5 : 0; const s = 60+Math.random()*120;
    parts.push({x:X+dx*b.cs*.38, y:Y+dy*b.cs*.38, vx:-dx*s*.6 + (dy?1:0)*sp*s*2, vy:-dy*s*.6 + (dx?1:0)*sp*s*2, life:0, max:.35+Math.random()*.2, r:b.cs*(.03+Math.random()*.035), c:'rgba(255,255,255,.85)', g:0}); }
  if (b === G) { Snd.bump(power); try { navigator.vibrate && navigator.vibrate(power > .5 ? 14 : 7); } catch(e) {} }
  if (b.count === b.N) { win(b); return; }
  if (b === G) { updHUD(); checkStuck(); }
  if (b.queue >= 0) { const q = b.queue; b.queue = -1; tryMove(q, b); }
}

/* ---------- solver (BFS over ball cell + painted mask, 2x30-bit ints) ---------- */
function solveFrom(b, x0, y0, painted, cap) {
  const ids = b.ids, C = b.C, N = b.N;
  const cells = []; for (let k = 0; k < C*b.R; k++) if (b.floor[k]) cells[ids[k]] = k;
  const fullLo = N >= 30 ? 0x3fffffff : (1<<N)-1, fullHi = N > 30 ? (2**(N-30))-1 : 0;
  const memo = new Map();
  const step = (c, d) => { const key = c*4+d; if (memo.has(key)) return memo.get(key);
    const k = cells[c], p = pathFrom(b, k%C, (k/C)|0, d); let r = null;
    if (p.length) { let lo = 0, hi = 0; for (const [x,y] of p) { const id = ids[y*C+x]; if (id < 30) lo |= 1<<id; else hi += 2**(id-30); }
      const e = p[p.length-1]; r = [ids[e[1]*C+e[0]], lo, hi]; }
    memo.set(key, r); return r; };
  let lo = 0, hi = 0;
  for (let k = 0; k < C*b.R; k++) if (painted[k]) { const id = ids[k]; if (id < 30) lo |= 1<<id; else hi += 2**(id-30); }
  const ORh = (a, c) => { // OR for hi part (up to 24 bits) with numbers
    return (a | c) >>> 0; };
  const s0 = ids[y0*C+x0];
  if (lo === fullLo && hi === fullHi) return {first:-1, depth:0};
  const seen = new Set([s0+','+lo+','+hi]);
  let fr = [[s0, lo, hi, -1]], depth = 0, cnt = 0;
  while (fr.length) {
    depth++; const nx = [];
    for (const [c, l, h, f] of fr) for (let d = 0; d < 4; d++) {
      const r = step(c, d); if (!r) continue;
      const nl = (l | r[1]) >>> 0 & 0x3fffffff, nh = ORh(h, r[2]);
      const first = f < 0 ? d : f;
      if (nl === fullLo && nh === fullHi) return {first, depth};
      const key = r[0]+','+nl+','+nh; if (seen.has(key)) continue; seen.add(key);
      if (++cnt > cap) return null;
      nx.push([r[0], nl, nh, first]);
    }
    fr = nx;
  }
  return {first:-1, depth:-1}; // unreachable
}
function checkStuck() {
  const b = G; if (!b || b.won) return;
  setTimeout(() => {
    if (G !== b || b.anim || b.won) return;
    const r = solveFrom(b, b.bx, b.by, b.painted, 40000);
    if (r && r.depth < 0) { b.stuck = true; setPulse(true); toast('No way to finish from here. Try Undo'); }
  }, 60);
}
function setPulse(on) { $('#tundo').classList.toggle('pulse', on); }
function showHint() {
  const b = G; if (!b || b.won || b.anim) return;
  Snd.resume();
  const r = solveFrom(b, b.bx, b.by, b.painted, 400000);
  if (!r) { toast('Hmm, this one is tricky. Try a few moves first'); return; }
  if (r.depth < 0) { toast('Stuck here. Undo a move'); setPulse(true); return; }
  hintDir = r.first; hintT = now; Snd.hint(); GS.hint();
}

/* ---------- win ---------- */
const starsFor = (b) => b.moves <= b.par ? 3 : b.moves <= b.par + Math.max(2, Math.ceil(b.par*.35)) ? 2 : 1;
function win(b) {
  b.won = true; b.winT = now;
  if (b !== G) return;
  const s = starsFor(b);
  const prev = store.stars[b.li]||0;
  store.stars[b.li] = Math.max(prev, s); store.last = Math.min(LEVELS.length-1, b.li+1); save();
  Snd.win(); updHUD(); GS.win(s, {moves: b.moves});
  try { navigator.vibrate && navigator.vibrate([12,40,12]); } catch(e) {}
  burst(b);
  setTimeout(() => { if (G === b && screen === 'play') openWin(b, s, s > prev && prev > 0); }, RM ? 300 : 1250);
}
function burst(b) {
  if (RM) return;
  const ink = b.w.ink.concat(['#ffffff']);
  const [X,Y] = cellCenter(b, b.bx, b.by);
  for (let i = 0; i < 140; i++) {
    const a = -Math.PI/2 + (Math.random()-.5)*Math.PI*1.3, s = 300 + Math.random()*700;
    confetti.push({x:X, y:Y, vx:Math.cos(a)*s, vy:Math.sin(a)*s, rot:Math.random()*6, vr:(Math.random()-.5)*14, w:6+Math.random()*8, h:4+Math.random()*6, c:ink[i%ink.length], life:0, max:2.2+Math.random()*1.2, shape:i%3});
  }
}
function starSvg(fill, stroke) {
  return `<svg viewBox="0 0 24 24"><path d="M12 2.6l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
}
function openWin(b, s, better) {
  const W = b.w, last = b.li === LEVELS.length-1;
  $('#wtitle').textContent = last ? 'Every mosaic done' : ['Nice roll','Great roll','Perfect roll'][s-1];
  const gold = '#ffc62e', empty = 'rgba(0,0,0,.12)';
  $('#wstars').innerHTML = [0,1,2].map(i => starSvg(i < s ? gold : empty, i < s ? '#e59a00' : 'rgba(0,0,0,.08)')).join('');
  $('#wmsg').textContent = s === 3 ? `${b.moves} ${b.moves === 1 ? "move" : "moves"}, the best possible.` : `${b.moves} moves. It can be done in ${b.par}.`;
  $('#wnext').classList.toggle('hide', last);
  winOpen = true; clearTimeout(closeWin.h); show('#win'); requestAnimationFrame(() => $('#win').classList.add('on'));
  const svgs = $('#wstars').children;
  for (let i = 0; i < 3; i++) setTimeout(() => { svgs[i].classList.add('on'); if (i < s) Snd.star(i); }, 250 + i*230);
  setTimeout(() => (last ? $('#wlevels') : $('#wnext')).focus({preventScroll:true}), 400);
}
let winOpen = false;
function closeWin() { const w = $('#win'); if (!winOpen) return; winOpen = false; w.classList.remove('on'); clearTimeout(closeWin.h); closeWin.h = setTimeout(() => { if (!winOpen) w.classList.add('hide'); }, 300); }

/* ---------- HUD ---------- */
function updHUD() {
  const b = G; if (!b) return;
  const mv = $('#mv'); if (mv.textContent !== String(b.moves)) { mv.textContent = b.moves; mv.classList.remove('pop'); void mv.offsetWidth; if (b.moves) mv.classList.add('pop'); }
  $('#par').textContent = b.par;
  $('#bar i').style.width = (b.count/b.N*100).toFixed(1) + '%';
  const s = starsFor(b);
  [...$('#lstars').children].forEach((el, i) => el.classList.toggle('off', i >= s));
}
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2200); }
function sndIcon() {
  $('#bsnd').innerHTML = store.muted
    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>'
    : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  $('#bsnd').setAttribute('aria-label', store.muted ? 'Turn sound on' : 'Mute sound');
}

/* ---------- screens ---------- */
function show(sel) { $(sel).classList.remove('hide'); }
function hide(sel) { $(sel).classList.add('hide'); }
function startLevel(li) {
  li = Math.max(0, Math.min(LEVELS.length-1, li));
  G = makeBoard(li); parts = []; confetti = []; hintT = -9;
  screen = 'play'; store.last = li; save();
  theme(G.wi);
  hide('#title'); hide('#levels'); closeWin(); show('#hud');
  $('#wname').textContent = `World ${G.wi+1} · ${G.w.name}`;
  $('#lname').textContent = `Level ${li+1}`;
  $('#lstars').innerHTML = [0,1,2].map(() => starSvg('#ffc62e','rgba(0,0,0,.25)')).join('');
  $('#tip').style.opacity = li === 0 ? .85 : 0;
  setPulse(false);
  if (li === 0) setTimeout(() => { if (G && G.li === 0 && !G.moves) { hintDir = 1; hintT = now; } }, 900);
  else if (li % PER === 0) setTimeout(() => toast(`World ${G.wi+1}: ${G.w.name}`), 350);
  // entrance
  G.enter = now;
  layout(); updHUD(); GS.level(li+1);
}
function restart() {
  const b = G; if (!b || b.anim) return;
  if (!b.hist.length && !b.won) return;
  Snd.undo(); startLevelKeep(b);
}
function startLevelKeep(b) { const li = b.li; G = makeBoard(li); G.enter = now - .25; layout(); updHUD(); closeWin(); setPulse(false); GS.level(li+1); }
function undo() {
  const b = G; if (!b || b.anim || !b.hist.length) return;
  if (b.won) closeWin();
  const h = b.hist.pop();
  const [X,Y] = cellCenter(b, b.bx, b.by);
  for (let i = 0; i < 8; i++) { const a = Math.random()*Math.PI*2; parts.push({x:X, y:Y, vx:Math.cos(a)*90, vy:Math.sin(a)*90, life:0, max:.3, r:b.cs*.05, c:'rgba(255,255,255,.8)', g:0}); }
  b.bx = h.x; b.by = h.y; b.px = h.x; b.py = h.y; b.painted = h.painted; b.count = h.count; b.moves = h.moves; b.won = false; b.stuck = false;
  b.sqv -= 3; b.queue = -1; setPulse(false); hintT = -9;
  Snd.undo(); updHUD();
}
function openLevels() {
  Snd.click();
  const cur = G ? G.li : store.last;
  $('#tot').innerHTML = starSvg('currentColor','none') + `${totalStars()} / ${LEVELS.length*3}`;
  $('#wlist').innerHTML = WORLDS.map((w, wi) => {
    const got = store.stars.slice(wi*PER, wi*PER+PER).reduce((a,b)=>a+(b||0),0);
    const lv = []; for (let i = wi*PER; i < Math.min(LEVELS.length, wi*PER+PER); i++) {
      const s = store.stars[i]||0, u = unlocked(i);
      lv.push(`<button class="lv${i===cur?' cur':''}" data-l="${i}" ${u?'':'disabled'} aria-label="Level ${i+1}${s?`, ${s} stars`:''}${u?'':', locked'}">${u ? `${i+1}<span class="st">${[0,1,2].map(k=>starSvg(k<s?'#ffc62e':'rgba(0,0,0,.14)','none')).join('')}</span>` : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="3" fill="currentColor" stroke="none"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'}</button>`);
    }
    return `<div class="world" style="background:${w.bg2};--wfg:${w.fg};--wt:${w.tile};--wtf:${w.night?'#eafff6':'#2a1f1f'};--ws:${w.lip}"><header><h3>${w.name}</h3><span>${starSvg('currentColor','none')}${got} / ${PER*3}</span></header><div class="lg">${lv.join('')}</div></div>`;
  }).join('');
  hide('#title'); hide('#hud'); closeWin(); show('#levels'); screen = 'levels';
  const c = $('#wlist .cur'); if (c) setTimeout(() => c.scrollIntoView({block:'center'}), 30);
}
function goTitle() {
  screen = 'title'; hide('#hud'); hide('#levels'); closeWin(); show('#title');
  theme(Math.min(WORLDS.length-1, Math.floor((store.last||0)/PER)));
  $('#playtxt').innerHTML = store.last > 0 ? `Continue <small>Level ${store.last+1}</small>` : 'Play';
  startDemo();
}

/* ---------- title demo (autoplay) ---------- */
function startDemo() {
  const wi = Math.min(WORLDS.length-1, Math.floor((store.last||0)/PER));
  const li = wi*PER + 3;
  const b = makeBoard(Math.min(LEVELS.length-1, li));
  demo = {b, next: now + 1.2};
  layout();
}
function stepDemo() {
  if (!demo || screen !== 'title') return;
  const b = demo.b;
  if (b.anim) return;
  if (now < demo.next) return;
  if (b.won) { if (now - b.winT > 1.8) { const li = b.li; demo.b = makeBoard(li); layout(); demo.next = now + .8; } return; }
  const r = solveFrom(b, b.bx, b.by, b.painted, 50000);
  if (!r || r.first < 0) { demo.b = makeBoard(b.li); layout(); return; }
  tryMove(r.first, b); demo.next = now + .55;
}

/* ---------- render ---------- */
const easeOutBack = t => { const c1 = 1.9, c3 = c1+1; return 1 + c3*Math.pow(t-1,3) + c1*Math.pow(t-1,2); };
function update(dt) {
  const b = screen === 'title' ? demo && demo.b : G;
  if (b) {
    if (b.anim) {
      const a = b.anim; a.t += dt;
      const p = Math.min(1, a.t/a.dur), e = Math.pow(p, 1.45);
      const L = a.path.length, dist = e*L, [dx,dy] = DIRS[a.d];
      const prevPos = (b.px - a.fx)*dx + (b.py - a.fy)*dy;
      b.px = a.fx + dx*dist; b.py = a.fy + dy*dist;
      rollMarble(b, dx, dy, dist - prevPos);
      while (a.done < L && dist >= a.done + .5) { const c = a.path[a.done]; paint(b, c[0], c[1], true); a.done++; }
      // trail
      if (Math.random() < .9) { const [X,Y] = cellCenter(b, b.px, b.py); parts.push({x:X - dx*b.cs*.2 + (Math.random()-.5)*b.cs*.3, y:Y - dy*b.cs*.2 + (Math.random()-.5)*b.cs*.3, vx:-dx*30, vy:-dy*30, life:0, max:.3, r:b.cs*.06, c:rgb(b.col[Math.round(b.py)*b.C+Math.round(b.px)], .7), g:0}); }
      b.sq += ((-.12) - b.sq)*Math.min(1, dt*20);
      if (p >= 1) { while (a.done < L) { const c = a.path[a.done]; paint(b, c[0], c[1], true); a.done++; } finishMove(b); }
    } else {
      // spring squash
      const k = 260, d = 13; b.sqv += (-k*b.sq - d*b.sqv)*dt; b.sq += b.sqv*dt;
      b.sq = Math.max(-.3, Math.min(.35, b.sq));
    }
    b.shake[0] *= Math.pow(.0005, dt); b.shake[1] *= Math.pow(.0005, dt);
    if (b.won) { const t = now - b.winT; b.hop = t < 1.2 ? Math.abs(Math.sin(t*Math.PI*2.5))*b.cs*.32*Math.max(0, 1-t/1.2) : 0; } else b.hop = 0;
  }
  for (const p of parts) { p.life += dt; p.x += p.vx*dt; p.y += p.vy*dt; p.vx *= Math.pow(.02, dt); p.vy *= Math.pow(.02, dt); }
  parts = parts.filter(p => p.life < p.max);
  for (const p of confetti) { p.life += dt; p.vy += 900*dt; p.vx *= Math.pow(.3, dt); p.vy *= Math.pow(.5, dt); p.x += p.vx*dt; p.y += p.vy*dt; p.rot += p.vr*dt; }
  confetti = confetti.filter(p => p.life < p.max && p.y < VH + 40);
}
function drawBoard(b) {
  if (!b.cs) return;
  if (!b.slab) buildSlab(b);
  const cs = b.cs, S = b.slab;
  const ent = b.enter != null ? Math.min(1, (now - b.enter)/.5) : 1;
  ctx.save();
  ctx.translate(b.shake[0], b.shake[1]);
  if (ent < 1) { const e = easeOutBack(ent); ctx.globalAlpha = Math.min(1, ent*2.5); ctx.translate(b.ox + b.C*cs/2, b.oy + b.R*cs/2); ctx.scale(.85 + .15*e, .85 + .15*e); ctx.translate(-(b.ox + b.C*cs/2), -(b.oy + b.R*cs/2) + (1-e)*30); }
  ctx.drawImage(S.oc, b.ox - S.pad, b.oy - S.pad, S.w, S.h);
  // painted tiles
  const g = cs*.07, tr = cs*.22, td = cs*.06;
  for (let y = 0; y < b.R; y++) for (let x = 0; x < b.C; x++) {
    const k = y*b.C+x; if (!b.painted[k]) continue;
    const t = now - b.paintT[k];
    let sc = t < .28 ? .55 + .45*easeOutBack(Math.min(1, t/.28)) : 1;
    if (b.won) { const [bx,by] = [b.bx, b.by], d = Math.hypot(x-bx, y-by), wt = now - b.winT - d*.055; if (wt > 0 && wt < .45) sc *= 1 + .16*Math.sin(wt/.45*Math.PI); }
    const S2 = (cs - g*2)*sc, X = b.ox + x*cs + cs/2 - S2/2, Y = b.oy + y*cs + cs/2 - S2/2;
    const c = b.col[k];
    ctx.fillStyle = rgb(shade(c, -.25)); rr(ctx, X, Y + td*sc, S2, S2 - td*sc, tr*sc); ctx.fill();
    const gr = ctx.createLinearGradient(0, Y, 0, Y + S2);
    gr.addColorStop(0, rgb(shade(c, .18))); gr.addColorStop(1, rgb(c));
    ctx.fillStyle = gr; rr(ctx, X, Y, S2, S2 - td*sc, tr*sc); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.32)'; rr(ctx, X + S2*.14, Y + S2*.1, S2*.72, S2*.16, S2*.08); ctx.fill();
    if (t < .3) { ctx.fillStyle = `rgba(255,255,255,${.7*(1-t/.3)})`; rr(ctx, X, Y, S2, S2 - td*sc, tr*sc); ctx.fill(); }
    if (b.won) { const wt = now - b.winT - Math.hypot(x-b.bx, y-b.by)*.055; if (wt > 0 && wt < .5) { ctx.fillStyle = `rgba(255,255,255,${.45*Math.sin(wt/.5*Math.PI)})`; rr(ctx, X, Y, S2, S2 - td*sc, tr*sc); ctx.fill(); } }
  }
  // particles
  for (const p of parts) { const k = 1 - p.life/p.max; ctx.globalAlpha = k; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(.5, p.r*(.4+.6*k)), 0, Math.PI*2); ctx.fill(); }
  ctx.globalAlpha = 1;
  // hint arrow
  if (b === G && now - hintT < 3 && hintDir >= 0 && !b.anim) {
    const [X,Y] = cellCenter(b, b.bx, b.by), [dx,dy] = DIRS[hintDir], pulse = (now - hintT)*2.4 % 1;
    ctx.save(); ctx.translate(X, Y); ctx.rotate(Math.atan2(dy, dx));
    for (let i = 0; i < 3; i++) {
      const off = cs*(.62 + i*.36 + pulse*.25), a = Math.max(0, 1 - i*.28 - pulse*.3) * Math.min(1, (3 - (now-hintT))*2);
      ctx.globalAlpha = a; ctx.lineWidth = cs*.11; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.moveTo(off - cs*.14, -cs*.2 + 3); ctx.lineTo(off + cs*.06, 3); ctx.lineTo(off - cs*.14, cs*.2 + 3); ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.moveTo(off - cs*.14, -cs*.2); ctx.lineTo(off + cs*.06, 0); ctx.lineTo(off - cs*.14, cs*.2); ctx.stroke();
    }
    ctx.restore();
  }
  // ball
  const [X,Y] = cellCenter(b, b.px, b.py);
  drawMarble(ctx, b, X, Y, cs*.41);
  ctx.restore();
}
function drawConfetti() {
  for (const p of confetti) {
    const k = Math.min(1, (p.max - p.life)*2);
    ctx.save(); ctx.globalAlpha = k; ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.cos(p.rot*1.7));
    ctx.fillStyle = p.c;
    if (p.shape === 0) ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
    else if (p.shape === 1) { ctx.beginPath(); ctx.arc(0, 0, p.h*.7, 0, Math.PI*2); ctx.fill(); }
    else { rr(ctx, -p.w/2, -p.h/2, p.w, p.h, 2); ctx.fill(); }
    ctx.restore();
  }
}
let lastT = 0;
function frame(t) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, lastT ? (t - lastT)/1000 : .016); lastT = t; now += dt;
  stepDemo();
  update(dt);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, VW, VH);
  const b = screen === 'title' ? demo && demo.b : screen === 'play' ? G : null;
  if (b) drawBoard(b);
  drawConfetti();
}

/* ---------- input ---------- */
const KEYS = {ArrowUp:0, KeyW:0, ArrowRight:1, KeyD:1, ArrowDown:2, KeyS:2, ArrowLeft:3, KeyA:3};
addEventListener('keydown', e => {
  Snd.resume();
  if (screen === 'play') {
    if (winOpen) {
      if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); if (G && G.li < LEVELS.length-1) startLevel(G.li+1); }
      if (e.code === 'KeyZ' || e.code === 'Backspace') undo();
      if (e.code === 'KeyR') restart();
      return;
    }
    if (e.code in KEYS) { e.preventDefault(); tryMove(KEYS[e.code]); }
    else if (e.code === 'KeyZ' || e.code === 'Backspace' || ((e.ctrlKey||e.metaKey) && e.code === 'KeyZ')) { e.preventDefault(); undo(); }
    else if (e.code === 'KeyR') restart();
    else if (e.code === 'KeyH') showHint();
    else if (e.code === 'Escape') openLevels();
  } else if (screen === 'levels' && e.code === 'Escape') { G ? backToGame() : goTitle(); }
  else if (screen === 'title' && (e.code === 'Enter' || e.code === 'Space') && document.activeElement === document.body) { e.preventDefault(); startLevel(store.last||0); }
});
let sw = null;
cv.addEventListener('pointerdown', e => { Snd.resume(); sw = {x:e.clientX, y:e.clientY, id:e.pointerId, fired:false}; });
const swipe = (e, end) => {
  if (!sw || sw.id !== e.pointerId || sw.fired || screen !== 'play') return;
  const dx = e.clientX - sw.x, dy = e.clientY - sw.y, d = Math.hypot(dx, dy);
  if (d < (end ? 18 : 30)) return;
  sw.fired = true;
  tryMove(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
};
cv.addEventListener('pointermove', e => swipe(e, false));
cv.addEventListener('pointerup', e => { swipe(e, true); sw = null; });
cv.addEventListener('pointercancel', () => { sw = null; });
// swipes that start on HUD empty space also count
document.addEventListener('touchmove', e => { if (screen !== 'levels') e.preventDefault(); }, {passive:false});

function backToGame() { hide('#levels'); show('#hud'); screen = 'play'; theme(G.wi); layout(); }
const on = (id, fn) => $(id).addEventListener('click', e => { Snd.resume(); fn(e); });
on('#bplay', () => { Snd.click(); startLevel(store.last||0); });
on('#blevels', openLevels);
on('#bmenu', openLevels);
on('#bback', () => { Snd.click(); G ? backToGame() : goTitle(); });
on('#bsnd', () => { Snd.setMuted(!store.muted); sndIcon(); Snd.click(); });
on('#bundo', undo);
on('#brestart', restart);
on('#bhint', showHint);
on('#wnext', () => { Snd.click(); startLevel(G.li+1); });
on('#wreplay', () => { startLevelKeep(G); Snd.undo(); });
on('#wlevels', openLevels);
$('#wlist').addEventListener('click', e => { const t = e.target.closest('.lv'); if (!t || t.disabled) return; Snd.resume(); Snd.click(); startLevel(+t.dataset.l); });

const ro = new ResizeObserver(() => resize()); ro.observe(document.body);
addEventListener('resize', resize);
sndIcon();
resize(); goTitle();
requestAnimationFrame(frame);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => layout());
})();
