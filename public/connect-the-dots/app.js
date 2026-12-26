// Screens, input and sound. The rules, the board and the levels are plain scripts loaded before this one.
import { box, hintsLeft } from './save.js';

const $ = (q) => document.querySelector(q);
const root = document.documentElement;

// ---- Saved state ----
const S = box.save;
const save = box.store;
const site = window.GS; // tells the site what happens (/shared/gshell.js)

const LEVELS = PACKS.flatMap((pack) => pack.levels.map((level, i) => ({ level, pack, n: i + 1 })));
LEVELS.forEach(({ level }, i) => { level.no = i + 1; }); // the site's number for it
const find = (id) => LEVELS.find((e) => e.level.id === id);
const starsIn = (levels) => levels.reduce((sum, l) => sum + (S.stars[l.no] ?? 0), 0);
const isOpen = ({ level, pack, n }) => n === 1 || !!S.stars[pack.levels[n - 2].no] || !!S.stars[level.no];
const nextUp = () => LEVELS.find((e) => !S.stars[e.level.no] && isOpen(e)) ?? LEVELS[0];

// ---- Sound ----
const SOUNDS = ['tap', 'tick', 'retract', 'cut', 'invalid', 'button'];
const MUSIC = { mirage: 'lagoon', glacier: 'aurora', tempest: 'ember', temple: 'dawn', eclipse: 'cosmos' };
const sounds = {};
let audio, music, track;
const load = (name) => (sounds[name] ??= fetch(`audio/${name}.wav`).then((r) => r.arrayBuffer()).then((b) => audio.decodeAudioData(b)));
async function sound(name, volume = 1, rate = 1, loop = false) {
  if (!audio || !(loop || S.sfx)) return null;
  try {
    const src = new AudioBufferSourceNode(audio, { buffer: await load(name), playbackRate: rate, loop });
    const gain = new GainNode(audio, { gain: volume });
    src.connect(gain).connect(audio.destination);
    src.start();
    return { src, gain };
  } catch { return null; } // sound is a nicety, never a blocker
}
const note = (color, volume = 0.8) => sound('note_' + String(color % 12).padStart(2, '0'), volume);
async function playMusic(theme = track) {
  const same = theme === track && music;
  track = theme;
  if (!audio || (same && S.music)) return;
  const old = music;
  music = S.music ? sound('ambient_' + (MUSIC[theme] ?? theme), 0.4, 1, true) : null;
  (await old)?.src.stop();
}
async function duckMusic() {
  const gain = (await music)?.gain.gain;
  gain?.setValueAtTime(0.14, audio.currentTime);
  gain?.setValueAtTime(0.4, audio.currentTime + 2.6);
}
addEventListener('pointerup', () => { // browsers only allow sound after a tap
  if (audio) return;
  audio = new AudioContext();
  SOUNDS.forEach(load);
  playMusic();
});
document.addEventListener('visibilitychange', () => audio?.[document.hidden ? 'suspend' : 'resume']());

// ---- Small pieces of HTML ----
const still = () => S.still || matchMedia('(prefers-reduced-motion: reduce)').matches;
const icon = (name, color = '') => `<i style="color:${color && `var(--${color})`}">${String.fromCodePoint(ICONS[name])}</i>`;
const button = (label, { icon: ic, glyph, color, go, act, arg, cls = '', sub, name = label, badge, off } = {}) => {
  const inner = `${ic ? icon(ic, color) : ''}${glyph ? `<b style="color:${color ? `var(--${color})` : ''}">${glyph}</b>` : ''}` +
    `${label ? `<span>${label}${sub ? `<small>${sub}</small>` : ''}</span>` : ''}${badge !== undefined ? `<em>${badge}</em>` : ''}`;
  const attrs = `class="btn ${label ? '' : 'round'} ${cls}" aria-label="${name}"`;
  return go !== undefined ? `<a ${attrs} href="#${go}">${inner}</a>` : `<button ${attrs} data-do="${act}" data-arg="${arg ?? ''}" ${off ? 'disabled' : ''}>${inner}</button>`;
};
const stars = (n, max = 3) => `<span class="stars">${Array.from({ length: max }, (_, i) => icon(i < n ? 'star' : 'star-outline', i < n ? 'star-filled' : 'star-empty')).join('')}</span>`;
const canvas = (draw, w, h = w) => `<canvas data-draw="${draw}" data-w="${w}" data-h="${h}" style="width:${w}px;height:${h}px"></canvas>`;
const dotSvg = (i, r = 1) => `<circle r="${r}" fill="${inkOf(i)[0]}"/>${colorblind ? `<path d="${symbol(i)}" transform="scale(${r * 0.45})" fill="${T.board.colorblindSymbol}"/>` : ''}`;
const screen = ({ title, sub, back, right = '', cls = '' }, body) => `<section class="screen ${cls}">
  <header><div>${back !== undefined ? button('', { icon: 'chevron-back', go: back, name: 'Back' }) : ''}</div>
  <div class="title">${title ? `<h1>${title}</h1>` : ''}${sub ? `<p>${sub}</p>` : ''}</div><div>${right}</div></header>${body}</section>`;

/** Sets a canvas up for sharp drawing and returns its context. */
function prepare(c, w, h) {
  const dpr = Math.min(devicePixelRatio || 1, 3);
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
  const g = c.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.globalAlpha = 1;
  g.clearRect(0, 0, w, h);
  return g;
}

// ---- Theme and background ----
function applyTheme() {
  T = THEMES[S.theme] ?? THEMES.summer;
  colorblind = S.colorblind;
  for (const [group, values] of Object.entries(T)) {
    if (!Array.isArray(values)) for (const k in values) if (typeof values === 'object') root.style.setProperty(`--${group}-${k}`, values[k]);
  }
  root.classList.toggle('still', still());
  const l = T.landscape;
  const pin = (x, art) => `<svg x="${x / 4}%" overflow="visible"><g transform="scale(.96) translate(${-x})">${art}</g></svg>`;
  const tree = (x, foot, top, cy, rx, ry, leaf, trunk, veins = '') => pin(x, `<path d="M${x} ${foot}V${top}" stroke="${trunk}" stroke-width="2"/>
    <ellipse cx="${x}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${leaf}"/><path d="${veins}" stroke="${trunk}" stroke-width="1.2"/>`);
  $('#land').innerHTML = pin(230, `<circle cx="230" cy="80" r="32" fill="${l.sun}" opacity=".65"/>`) +
    `<svg viewBox="0 0 400 100" preserveAspectRatio="none" width="100%" height="100%">
      <path d="M-20 100C60 75 140 85 230 70C310 58 370 76 420 85V100Z" fill="${l.hillFar}" opacity=".65"/>
      <path d="M-10 100C80 65 180 88 270 78C340 70 390 85 420 95V100Z" fill="${l.hillMid}" opacity=".85"/>
      <path d="M-10 100C50 82 120 78 200 92C280 105 340 85 410 70V100Z" fill="${l.hillNear}"/></svg>` +
    tree(50, 88, 68, 62, 7, 13, l.leafDark, l.trunk, 'M50 54V70M47 62L50 65M53 59L50 62') + tree(76, 93, 78, 74, 5.5, 9, l.leaf, l.trunk) +
    tree(305, 92, 74, 69, 6.5, 11, l.leaf, l.trunk) + tree(350, 94, 56, 50, 9, 17, l.leafDeep, l.trunkDark, 'M350 40V60M346 51L350 54M354 47L350 50');
}

// ---- Screens ----
const LOGO = [[0, [[1, 0], [0, 0], [0, 1], [0, 2]]], [1, [[2, 0], [3, 0], [3, 1], [3, 2], [3, 3]]], [2, [[1, 1], [2, 1], [2, 2], [2, 3]]], [3, [[1, 2], [1, 3], [0, 3]]]];
const logo = () => `<svg id="logo" viewBox="-6 -6 140 140">${Array.from({ length: 16 }, (_, i) =>
  `<rect x="${(i % 4) * 32 + 2}" y="${(i >> 2) * 32 + 2}" width="28" height="28" rx="${32 * T.board.cellRadius}" fill="${T.board.cellEmpty}"/>`).join('')}
  <g fill="none" stroke-width="10.24" stroke-linecap="round" stroke-linejoin="round" opacity="${T.board.lineOpacity}">${LOGO.map(([c, p]) =>
    `<path pathLength="1" d="M${p.map(([x, y]) => `${x * 32 + 16},${y * 32 + 16}`).join('L')}" stroke="${inkOf(c)[1]}"/>`).join('')}</g>
  ${LOGO.flatMap(([c, p]) => [p[0], p.at(-1)].map(([x, y]) => `<g transform="translate(${x * 32 + 16} ${y * 32 + 16})">${dotSvg(c, 10.9)}</g>`)).join('')}</svg>`;

const SUITES = { single: ['Single', 'Single Obstacle', 'One obstacle type per pack'], multi: ['Multiple', 'Multiple Obstacles', 'Obstacles mixed together'] };
const PACK_ICONS = { lagoon: 'water', eclipse: 'moon', ember: 'flame', aurora: 'sparkles', cosmos: 'planet', mirage: 'aperture', glacier: 'snow', tempest: 'thunderstorm', temple: 'key', dawn: 'partly-sunny' };
let suite = 'single';

const THEME_INFO = { autumn: ['leaf', 'Warm & cozy'], winter: ['snow', 'Cool & crisp'], spring: ['flower', 'Fresh & floral'], summer: ['sunny', 'Bright & sunny'], night: ['moon', 'Dark & calm'] };
const TOGGLES = [
  ['music', 'musical-notes', 'Music', 'Ambient soundtrack per pack'],
  ['sfx', 'volume-high', 'Sound effects', 'Notes, chimes and pops'],
  ['colorblind', 'eye', 'Colorblind mode', 'Accessible palette + symbols on dots'],
  ['still', 'pause-circle', 'Reduce motion', 'Calmer animations and effects'],
];

const screens = {
  home() {
    playMusic('dawn');
    const next = nextUp();
    return screen({ cls: 'home', right: button('', { glyph: '?', act: 'help', name: 'How to play' }) + button('', { icon: 'settings-sharp', go: 'options', name: 'Settings' }) }, `
      <div class="body"><div class="col">
        <div class="hero">${logo()}<h1>Connect the Dots</h1><p>Link the colors · fill every cell</p></div>
        <div class="chips"><span>${icon('star', 'icon-star')}<b>${starsIn(LEVELS.map((e) => e.level))}<small> / ${LEVELS.length * 3}</small></b></span><span>${icon('bulb', 'icon-hint')}<b>${hintsLeft(S)}</b></span></div>
        ${button('Play', { icon: 'play', cls: 'lg primary', go: 'play-' + next.level.id, sub: `${next.pack.name} · Level ${next.n}` })}
        ${button('Level Packs', { icon: 'albums', cls: 'lg outlined', go: 'packs' })}
      </div></div>`);
  },

  packs() {
    playMusic('dawn');
    const packs = PACKS.filter((p) => p.suite === suite);
    const card = (p, i) => {
      const accent = PACK_ACCENT[p.theme];
      const total = p.levels.length;
      const solved = p.levels.filter((l) => S.stars[l.no]).length;
      const [a, b] = [p.levels[0], p.levels.at(-1)].map((l) => `${l.w}×${l.h}`);
      const size = 56 * scale;
      return `<a class="pack" href="#pack-${p.id}" style="--accent:${accent}">
        <div class="top"><h3>PACK ${i + 1}</h3><span>${stars(1, 1)} ${starsIn(p.levels)}/${total * 3}</span></div>
        <div class="main"><div class="art">${p.obstacles.length === 1 ? canvas('glyph:' + p.obstacles[0], size) : icon(p.id === 'none' ? 'ban-outline' : PACK_ICONS[p.theme], 'accent')}</div>
        <div class="info">${suite === 'multi' ? `<div class="tags">${p.obstacles.map((o) => `<span>${canvas('glyph:' + o, 16 * scale)}${OBSTACLES[o].name}</span>`).join('')}</div>` : `<h2>${p.name}</h2>`}
          <p>${a} – ${b} · ${total} levels</p>
          <div class="progress"><div><div style="width:${(solved / total) * 100}%"></div></div>${solved}/${total}</div></div></div></a>`;
    };
    return screen({ title: 'Level Packs', sub: `${starsIn(LEVELS.map((e) => e.level))} ★ collected`, back: 'home' }, `
      <div class="body"><div class="col">
        <div class="tabs" role="tablist">${Object.entries(SUITES).map(([id, [label]]) => `<button role="tab" aria-selected="${id === suite}" data-do="suite" data-arg="${id}">${label}</button>`).join('')}</div>
        <p class="blurb">${SUITES[suite][1]} · ${SUITES[suite][2]}</p>
        ${packs.map(card).join('')}
        <p class="count">${packs.length} packs</p>
      </div></div>`);
  },

  pack(id) {
    const pack = PACKS.find((p) => p.id === id);
    if (!pack) return screens.packs();
    playMusic(pack.theme);
    const gap = 12 * scale;
    const width = Math.min(innerWidth - gutter * 2, 600 * scale);
    const cols = Math.min(tablet ? 6 : 4, Math.max(3, Math.floor((width + gap) / (76 * scale + gap))));
    const tile = Math.floor((width - (cols - 1) * gap) / cols);
    const mini = tile - 26 * scale;
    return screen({ title: pack.name, sub: `${SUITES[pack.suite][1]} · ${starsIn(pack.levels)} / ${pack.levels.length * 3} ★`, back: 'packs' }, `
      <div class="body"><div class="levels" style="--cols:${cols};--tile:${tile}px">${pack.levels.map((level, i) => {
        const done = S.stars[level.no];
        if (done) return `<a href="#play-${level.id}" aria-label="Level ${i + 1}, ${done} ${done === 1 ? 'star' : 'stars'}">${canvas('mini:' + level.id, mini)}<footer>${stars(done)}</footer></a>`;
        if (!isOpen({ level, pack, n: i + 1 })) return `<div class="locked" aria-label="Level ${i + 1}, locked">${icon('lock-closed', 'icon-locked')}<footer>${i + 1}</footer></div>`;
        return `<a class="current" href="#play-${level.id}" aria-label="Level ${i + 1}"><div><b>${i + 1}</b><span>${level.w}×${level.h}</span>${S.boards[level.no] ? '<u></u>' : ''}</div><footer></footer></a>`;
      }).join('')}</div></div>`);
  },

  play(id) {
    const entry = find(id);
    if (!entry || !isOpen(entry)) return screens.packs();
    const { level, pack, n } = entry;
    playMusic(pack.theme);
    const game = new Game(level);
    const kept = S.boards[level.no];
    if (kept?.paths.length === level.paths.length) Object.assign(game, structuredClone(kept));
    play = { ...entry, game, geom: null, fx: [], angles: {}, introAt: performance.now(), introMs: 950, won: false, since: Date.now() };
    site?.level(level.no);
    for (const c in game.turned) play.angles[c] = game.turned[c] * 90;
    const hud = (key, ic, color, label, extra = '') => `<div>${icon(ic, color)}<p>${label}<b id="${key}"></b></p>${extra}</div>`;
    return screen({ cls: 'play', title: `Level ${n}`, sub: `<span>${pack.name} · ${level.w}×${level.h}</span>`, back: 'pack-' + pack.id, right: button('', { icon: 'refresh', act: 'restart', name: 'Restart level' }) }, `
      <div class="stage">
        <div class="hud">${hud('moves', 'footsteps', 'icon-streak', 'Moves')}${hud('flows', 'link', 'icon-hint', 'Flows')}${hud('fill', 'color-fill', 'icon-success', 'Fill', '<div class="bar"><div></div></div>')}</div>
        <canvas id="board"></canvas>
        <div class="controls">${button('Undo', { icon: 'arrow-undo', act: 'undo' })}${button('Hint', { icon: 'bulb', cls: 'primary', act: 'askHint', badge: hintsLeft(S) })}
        ${button('', { glyph: '?', color: 'icon-info', act: 'info', name: 'Rules and obstacles', cls: 'md' })}</div>
      </div>`);
  },

  options() {
    playMusic('dawn');
    const swatches = Array.from({ length: 12 }, (_, i) => `<svg viewBox="-1 -1 2 2">${dotSvg(i)}</svg>`).join('');
    return screen({ title: 'Settings', back: 'home' }, `
      <div class="body"><div class="col settings">
        <h2>Theme</h2>
        <div class="themes">${Object.entries(THEMES).map(([id, t]) => {
          const l = t.landscape;
          const on = id === S.theme;
          return `<button aria-pressed="${on}" data-do="theme" data-arg="${id}" style="background:${t.box.surface};color:${t.text.primary};--line:${on ? T.accent.color : t.box.border}">
            <div class="scene" style="background:${t.background.color};--trunk:${l.trunk}">
              <s style="background:${l.sun}"></s><s style="background:${l.hillFar}"></s><s style="background:${l.hillMid}"></s><s style="background:${l.hillNear}"></s>
              <u style="background:${l.leafDark}"></u><u style="background:${l.leaf}"></u>
              <span style="background:${t.accent.color};color:${t.accent.onColor}">${icon(THEME_INFO[id][0])}</span>${on ? `<span class="check">${icon('checkmark')}</span>` : ''}</div>
            <b>${t.name}</b><small style="color:${t.text.secondary}">${on ? 'Active' : THEME_INFO[id][1]}</small></button>`;
        }).join('')}</div>
        <h2>Preferences</h2>
        <div class="group">${TOGGLES.map(([key, ic, label, sub]) => `<button role="switch" aria-checked="${S[key]}" data-do="toggle" data-arg="${key}">${icon(ic, 'icon-default')}<span>${label}<small>${sub}</small></span><u></u></button>`).join('')}</div>
        <h2>Palette preview</h2>
        <div class="group palette">${swatches}</div>
      </div></div>`);
  },
};

let scale = 1, gutter = 16, tablet = false; // sizes follow the original: a 390×844 phone is 1
function measure() {
  tablet = Math.min(innerWidth, innerHeight) >= 600;
  gutter = tablet ? 32 : 16;
  scale = Math.round(Math.min(1.5, Math.max(0.85, Math.min(innerWidth / 390, innerHeight / 844))) * 20) / 20;
  root.style.fontSize = 10 * scale + 'px';
  root.style.setProperty('--gutter', gutter + 'px');
}

// The screen that shows. Not kept in the address: every step would be one more press of the browser's Back button.
let route = 'home';
const goTo = (to) => { route = to; render(); };

function render() {
  const [name, ...id] = route.split('-');
  play = null;
  closeModal();
  measure();
  $('#app').innerHTML = (screens[name] ?? screens.home)(id.join('-'));
  paint();
  if (play) { layout(); updateHud(); }
  if (!still()) $('#logo')?.querySelectorAll('path[pathLength]').forEach((p, i) => {
    const from = { strokeDasharray: '1 2', strokeDashoffset: 1 };
    const to = { strokeDasharray: '1 2', strokeDashoffset: 0 };
    p.animate([{ ...from, offset: 0 }, { ...from, offset: i * 0.16 }, { ...to, offset: i * 0.16 + 0.2 }, { ...to, opacity: 1, offset: 0.88 }, { ...to, opacity: 0, offset: 1 }], { duration: 6400, iterations: Infinity });
  });
}

/** Draws the still canvases on the page: thumbnails and obstacle icons. */
function paint() {
  document.querySelectorAll('canvas[data-draw]').forEach((c) => {
    const [kind, arg] = c.dataset.draw.split(':');
    const g = kind !== 'demo' && prepare(c, +c.dataset.w, +c.dataset.h);
    if (kind === 'mini') drawMini(g, find(arg).level, +c.dataset.w);
    if (kind === 'glyph') drawGlyph(g, arg, +c.dataset.w);
  });
}

// ---- Pop-ups ----
let toastTimer;
function toast(text) {
  $('#toast').textContent = text;
  $('#toast').className = 'show';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($('#toast').className = ''), 2000);
}
function closeModal() { $('#modal').innerHTML = ''; }
function modal(html, cls = '', dismiss = 'close') {
  $('#modal').innerHTML = `<div class="shade" data-do="${dismiss}"></div><div class="card ${cls}" role="dialog" aria-modal="true">${html}</div>`;
  paint();
  $('#modal .btn')?.focus({ preventScroll: true });
}
const confirmBox = (ic, title, text, yes, act, danger = '') => modal(`<div class="badge ${danger}">${icon(ic)}</div><h2>${title}</h2><p>${text}</p>
  <div class="row">${button('Cancel', { act: 'close' })}${button(yes, { act, cls: `primary ${danger}` })}</div>`, 'confirm');

// ---- Help. Each demo is a tiny level played on a loop: run = [start ms, length ms, pair, draw 1 / pull back 0]. ----
const OBSTACLES = {
  walls: { name: 'Walls', looks: 'Dark tiles with diagonal stripes.', rule: 'Flows can’t pass through them, so route around. Walls don’t need filling.',
    demo: { level: { w: 3, h: 3, walls: [4], colors: [0], paths: [[3, 0, 1, 2, 5]] }, ms: 4000, run: [[300, 1400, 0, 1]] } },
  bridges: { name: 'Bridges', looks: 'Raised tiles with a bold outline and side rails.', rule: 'Two flows cross here: one straight across, one straight over. No turning on a bridge, and both lanes must be filled.',
    demo: { level: { w: 3, h: 3, bridges: [4], colors: [1, 2], paths: [[3, 4, 5], [1, 4, 7]] }, ms: 4400, run: [[300, 800, 0, 1], [1400, 800, 1, 1]] } },
  warps: { name: 'Warps', looks: 'Glowing gates with arrows at both ends of a tinted row or column.', rule: 'Drag a flow off one bar and it re-enters from the matching bar on the other side.',
    demo: { level: { w: 4, h: 1, warps: ['r0'], colors: [3], paths: [[0, 3, 2]] }, ms: 4000, run: [[300, 1500, 0, 1]] } },
  teleporters: { name: 'Teleporters', looks: 'Pairs of swirling portals in matching colors.', rule: 'Enter one ring and the flow jumps to its twin, then keeps going from there. Works both ways.',
    demo: { level: { w: 5, h: 1, teleporters: [[1, 3]], colors: [4], paths: [[0, 1, 3, 4]] }, ms: 4000, run: [[300, 1500, 0, 1]] } },
  tunnels: { name: 'Tunnels', looks: 'A raised piece with a straight groove and a small turn arrow.', rule: 'Flows only pass along the groove. Tap it to turn it a quarter; turning it cuts any flow inside.',
    demo: { level: { w: 3, h: 3, tunnels: [[4, 0]], colors: [5, 1], paths: [[3, 4, 5], [1, 4, 7]] }, ms: 4600, run: [[400, 800, 0, 1], [1900, 300, 0, 0], [2400, 800, 1, 1], [3900, 300, 1, 0]], taps: [1900, 3900] } },
  rotators: { name: 'Rotators', looks: 'A round dial with an L-shaped groove and a small turn arrow.', rule: 'Flows turn the corner along the groove. Tap it to rotate it clockwise; rotating cuts any flow inside.',
    demo: { level: { w: 3, h: 3, rotators: [[4, 0]], colors: [6, 2], paths: [[7, 4, 5], [3, 4, 1]] }, ms: 5600, run: [[800, 700, 0, 1], [2300, 300, 0, 0], [3300, 700, 1, 1], [4800, 300, 1, 0]], taps: [400, 2300, 2900, 4800] } },
  locks: { name: 'Keys & Doors', looks: 'A key on a glowing badge and a padlocked door tile in the same color.', rule: 'Connect a flow through the key to open its door. The door must then be filled; breaking that flow locks it again.',
    demo: { level: { w: 3, h: 2, locks: [[1, 4]], colors: [7, 4], paths: [[0, 1, 2], [3, 4, 5]] }, ms: 5400, run: [[400, 900, 0, 1], [1900, 900, 1, 1], [3500, 400, 0, 0], [3900, 300, 1, 0]] } },
};
const BASICS = { level: { w: 3, h: 3, colors: [0, 1], paths: [[0, 1, 2], [3, 4, 5, 8, 7, 6]] }, ms: 5200, run: [[300, 800, 0, 1], [1400, 1400, 1, 1]] };
const demoOf = (key) => OBSTACLES[key]?.demo ?? BASICS;
const demo = (key) => { const { w, h } = demoOf(key).level; return canvas('demo:' + key, w * 28 + 24, h * 28 + 24); };

function drawDemo(c, t) {
  const d = demoOf(c.dataset.draw.slice(5));
  const { w, h, colors, paths } = d.level;
  const game = (c.game ??= new Game(d.level));
  c.t0 ??= t;
  const now = still() ? d.run[0][0] + d.run[0][1] : (t - c.t0) % d.ms;
  const geom = { w, h, pad: 12, cell: 28, width: w * 28 + 24, height: h * 28 + 24 };
  const lead = [];
  const head = [];
  paths.forEach((cells, i) => {
    let drawn = 0, busy = false;
    for (const [start, ms, pair, to] of d.run) if (pair === i && now >= start) {
      const k = Math.min(1, (now - start) / ms);
      drawn = to ? k : 1 - k;
      busy = to && k < 1;
    }
    const nodes = game.nodesFor(cells);
    const at = Math.floor(drawn * (nodes.length - 1));
    game.paths[i] = drawn ? nodes.slice(0, at + 1) : [];
    const segments = segmentsOf(game, geom, nodes.slice(at, at + 2));
    const pos = (drawn * (nodes.length - 1) - at) * segments.length;
    lead[i] = drawn ? segments.slice(0, Math.ceil(pos)).map(([a, b], k) => {
      const f = Math.min(1, pos - k);
      return [a, [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]];
    }) : [];
    const [x, y] = lead[i].at(-1)?.[1] ?? centerOf(geom, cells[at]);
    if (busy) head.push({ x, y, color: inkOf(colors[i])[1] });
  });
  const turns = (d.taps ?? []).reduce((sum, at) => sum + easeOut(Math.min(1, Math.max(0, (now - at) / 220))), 0);
  const angles = Object.fromEntries(Object.keys(game.turned).map((k) => [k, turns * 90]));
  drawBoard(prepare(c, geom.width, geom.height), game, geom, { t, lead, head, angles, plain: true });
}

const rule = (ic, color, text) => `<div class="rule"><span style="background:color-mix(in srgb, var(--${color}) 18%, transparent)">${icon(ic, color)}</span><p>${text}</p></div>`;
const obstacleRow = (key, count) => { const o = OBSTACLES[key]; return `<div class="box obstacle">${demo(key)}<div><h4>${o.name}${count ? ` <small>×${count}</small>` : ''}</h4><strong>${o.looks}</strong><p>${o.rule}</p></div></div>`; };
const sheet = (title, sub, body, extra = '') => modal(`<h2>${title}</h2><p>${sub}</p><div class="scroll" tabindex="0">${body}</div><div class="row">${extra}${button('Got it', { act: 'close' })}</div>`, 'sheet');
const obstaclesIn = (level) => Object.keys(OBSTACLES).filter((k) => level[k]?.length);

// ---- Playing ----
let play = null;

function layout() {
  const px = (q) => $(q).offsetHeight;
  const stage = $('.stage');
  const { game, level } = play;
  play.geom = fitBoard(level, Math.min(stage.clientWidth, 640 * scale), stage.clientHeight - px('.hud') - px('.controls') - 32 * scale);
  const { cell, width, height } = play.geom;
  Object.assign($('#board').style, { width: width + 'px', height: height + 'px' });
  const frame = level.w * cell - gapOf(cell) * 2 + (FRAME + T.board.borderWidth) * 2;
  stage.style.setProperty('--w', frame + 'px');
  stage.classList.toggle('compact', (frame - 20 * scale) / 3 < 100 * scale);
  bindBoard($('#board'), game);
}

function updateHud() {
  const { game } = play;
  const fill = Math.round(game.fill() * 100) + '%';
  $('#moves').textContent = game.moves;
  $('#flows').textContent = `${game.connected()}/${game.paths.length}`;
  $('#fill').textContent = fill;
  $('.bar div').style.width = fill;
  $('[data-do=undo]').disabled = !game.undoState;
  $('.controls em').textContent = hintsLeft(S);
}

const effect = (kind, ms, options) => play.fx.push({ kind, ms, t0: performance.now(), ...options });
const ringAt = (cell, color, r0, r1, ms = 500) => {
  const [x, y] = centerOf(play.geom, cell);
  effect('ring', ms, { x, y, color, r0: r0 * play.geom.cell, r1: r1 * play.geom.cell });
};
const colorOf = (pair) => inkOf(play.level.colors[pair])[1];
const wave = (pair, ms, size) => {
  const points = play.game.view[pair].map((n) => centerOf(play.geom, cellOf(n)));
  effect('wave', ms, { points, color: colorOf(pair), size: play.geom.cell * size });
};

const reactions = {
  start({ pair }) { sound('tap', 0.45); ringAt(cellOf(play.game.view[pair].at(-1)), colorOf(pair), 0.3, 0.8, 450); },
  extend({ length }) { sound('tick', 0.3, 1 + Math.min(0.6, length * 0.025)); },
  retract() { sound('retract', 0.25); },
  cut() { sound('cut', 0.5); },
  invalid() {
    sound('invalid', 0.55);
    if (!still()) $('#board').animate([0, -6, 6, -3, 0].map((x) => ({ transform: `translateX(${x}px)` })), 190);
  },
  warp({ cells }) { sound('warp', 0.6); cells.forEach((c) => ringAt(c, T.board.warp, 0.2, 0.9)); },
  teleport({ pair, cells }) { sound('warp', 0.6); cells.forEach((c) => ringAt(c, colorOf(pair), 0.15, 0.9, 550)); },
  rotate({ cell }) { sound('tap', 0.5); ringAt(cell, T.board.bridgeBorder, 0.3, 0.6, 350); },
  door({ lock, open }) {
    sound(open ? 'hint' : 'cut', open ? 0.6 : 0.4);
    if (open) ringAt(play.game.level.locks[lock][1], LOCK_COLORS[lock % 3], 0.3, 1.1, 650);
  },
  connect({ pair }) {
    note(play.level.colors[pair]);
    const path = play.game.view[pair];
    const [x, y] = centerOf(play.geom, cellOf(path.at(-1)));
    if (!still()) effect('burst', 650, { x, y, color: colorOf(pair), radius: play.geom.cell * 1.3, seed: pair * 7 + path.length });
    for (const n of [path[0], path.at(-1)]) ringAt(cellOf(n), colorOf(pair), 0.35, 1.1, 600);
    wave(pair, Math.min(900, 180 + path.length * 45), 0.32);
  },
  win() {
    const { level, pack, n, game, geom } = play;
    const here = play;
    play.won = true;
    sound('level_complete');
    duckMusic();
    effect('sweep', 1300, { geom });
    effect('flash', 900, { x: 4, y: 4, w: geom.width - 8, h: geom.height - 8, r: 24 });
    if (!still()) effect('confetti', 2600, { colors: level.colors.map((c) => inkOf(c)[0]), w: geom.width, h: geom.height, seed: Date.now() % 1000 });

    const perfect = level.paths.length;
    const earned = Math.min(game.hinted ? 2 : 3, game.moves <= perfect ? 3 : game.moves <= level.two ? 2 : 1);
    const hints = hintsLeft(S);
    const wasDone = pack.levels.every((l) => S.stars[l.no]);
    const best = Math.min(S.best[level.no] ?? Infinity, game.moves);
    S.best[level.no] = best;
    delete S.boards[level.no];
    box.star(level.no, earned);
    save();
    site?.win(earned, { moves: game.moves, ms: Date.now() - play.since });
    const bonus = hintsLeft(S) > hints;
    const packDone = !wasDone && pack.levels.every((l) => S.stars[l.no]);
    const next = LEVELS[LEVELS.findIndex((e) => e.level === level) + 1];
    setTimeout(() => {
      if (play !== here) return;
      const stat = (label, value) => `<div><b>${value}</b>${label}</div>`;
      modal(`<h2>${['', 'Solved!', 'Brilliant!', 'Perfect!'][earned]}</h2>
        <div class="won">${[0, 1, 2].map((i) => icon(i < earned ? 'star' : 'star-outline', i < earned ? 'star-filled' : 'star-empty')).join('')}</div>
        <div class="stats">${stat('Moves', game.moves)}${stat('Perfect', perfect)}${stat('Best', best)}</div>
        ${game.hinted ? '<p>Hint used · replay without hints for ★★★</p>' : ''}${bonus ? `<p>${icon('bulb', 'icon-hint')} One more hint for you</p>` : ''}${packDone ? '<h4>Pack complete! 🎉</h4>' : ''}
        ${button(!next ? 'Level Packs' : n < pack.levels.length ? 'Next' : next.pack.name, { icon: 'play', cls: 'lg primary', go: next ? 'play-' + next.level.id : 'packs' })}
        <div class="row">${button('Replay', { icon: 'refresh', act: 'restart' })}${button('Levels', { icon: 'grid', go: 'pack-' + pack.id })}</div>`, 'result', '');
      if (packDone) sound('pack_unlock');
      for (let i = 0; i < earned; i++) setTimeout(() => play === here && sound(`star_${i + 1}`, 0.8), 380 + i * 170);
    }, still() ? 300 : 1150);
  },
};

function react(events) {
  events.forEach((e) => reactions[e.type](e));
  updateHud();
}
function keep() {
  if (!play.won) S.boards[play.level.no] = play.game.save();
  save();
}

/** Turns pointer positions into moves: fast swipes walk cell by cell, warps wrap and teleports carry the pointer along. */
function bindBoard(board, game) {
  const { geom, level: { w, h } } = play;
  const { pad, cell } = geom;
  const warps = game.level.warps;
  const [spanX, spanY] = [w * cell, h * cell];
  const colAt = (x) => Math.floor((x - pad) / cell);
  const rowAt = (y) => Math.floor((y - pad) / cell);
  const inside = (x, y) => colAt(x) >= 0 && colAt(x) < w && rowAt(y) >= 0 && rowAt(y) < h;
  const cellAt = (x, y) => Math.max(0, Math.min(h - 1, rowAt(y))) * w + Math.max(0, Math.min(w - 1, colAt(x)));
  const headCell = () => cellOf(game.drag.path.at(-1));
  const position = (e) => { const r = board.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  let last, shift, kept, tapped = null; // last cell reached, offset after warps, path length before this drag, piece pressed

  const begin = (c) => {
    const events = game.begin(c);
    if (game.drag) kept = game.drag.path.length;
    react(events);
  };

  function move(x, y) {
    // After a teleport the head is at the exit while the finger is still at the entry, so add up every jump of this drag
    const path = game.drag.path;
    kept = Math.min(kept, path.length);
    let entry = -1, jump = [0, 0], before = jump; // last teleport used, the offset with it and without it
    for (let i = Math.max(1, kept); i < path.length; i++) {
      if (game.twin[cellOf(path[i - 1])] !== cellOf(path[i])) continue;
      const [a, b] = [centerOf(geom, cellOf(path[i - 1])), centerOf(geom, cellOf(path[i]))];
      before = jump;
      jump = [jump[0] + b[0] - a[0], jump[1] + b[1] - a[1]];
      entry = i - 1;
    }
    let [px, py] = [x + shift[0] + jump[0], y + shift[1] + jump[1]]; // where the finger means to be

    // Pulled well past a warp edge (or back over it after an earlier warp): come in from the other side
    const head = headCell();
    const [r, c] = [Math.floor(head / w), head % w];
    const warped = shift[0] || shift[1];
    const m = warped && inside(x, y) ? 0 : cell * 0.35;
    const row = warps.includes('r' + r);
    const col = warps.includes('c' + c);
    const wrap = row && c === 0 && px < pad - m ? [r * w + w - 1, spanX, 0]
      : row && c === w - 1 && px >= pad + spanX + m ? [r * w, -spanX, 0]
      : col && r === 0 && py < pad - m ? [(h - 1) * w + c, 0, spanY]
      : col && r === h - 1 && py >= pad + spanY + m ? [c, 0, -spanY] : null;
    if (wrap) {
      if (last === wrap[0]) return [];
      last = wrap[0];
      const events = game.moveTo(last);
      if (events.length && events[0].type !== 'invalid') shift = [shift[0] + wrap[1], shift[1] + wrap[2]];
      return events;
    }
    if (warped && inside(x, y) && !inside(px, py)) { shift = [0, 0]; [px, py] = [x + jump[0], y + jump[1]]; }

    const target = cellAt(px, py);
    if (target === last) return [];
    const onPath = path.some((n) => cellOf(n) === target);
    const complete = game.complete(game.drag.pair);
    if (complete && onPath) { // a shaky release must not undo a finished path
      const [cx, cy] = centerOf(geom, target);
      if (Math.max(Math.abs(px - cx), Math.abs(py - cy)) > cell * 0.3) return [];
    }
    last = target;
    if (onPath) return game.moveTo(target);
    if (complete) return [];

    const events = [];
    const bad = (ev) => !ev.length || ev[0].type === 'invalid';
    for (let i = 0; i < 64 && headCell() !== target; i++) {
      const now = headCell();
      const dr = Math.floor(target / w) - Math.floor(now / w);
      const dc = (target % w) - (now % w);
      const steps = [now + Math.sign(dr) * w, now + Math.sign(dc)];
      if (Math.abs(dr) < Math.abs(dc)) steps.reverse();
      let ev = game.moveTo(steps[0]);
      if (bad(ev) && dr && dc) {
        const other = game.moveTo(steps[1], true);
        if (!bad(other)) ev = other;
      }
      events.push(...ev);
      if (bad(ev) || ev.some((e) => e.type === 'connect' || e.type === 'teleport')) break;
    }
    if (bad(events) && entry >= 0) { // stuck at a teleport exit: the finger may be backing out of the entry
      const back = path.findIndex((n) => cellOf(n) === cellAt(x + shift[0] + before[0], y + shift[1] + before[1]));
      if (back >= 0 && back < entry) return game.moveTo(cellOf(path[back]));
    }
    return events;
  }

  // Without this, the browser reads a quick swipe as a fling and swallows the next tap on a button
  board.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  board.onpointerdown = (e) => {
    const [x, y] = position(e);
    if (play?.won || game.drag || !inside(x, y)) return;
    try { board.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    last = cellAt(x, y);
    shift = [0, 0];
    if (last in game.turned) tapped = last;
    else begin(last);
  };
  board.onpointermove = (e) => {
    const [x, y] = position(e);
    if (tapped !== null && !(inside(x, y) && cellAt(x, y) === tapped)) {
      const from = tapped;
      tapped = null;
      begin(from);
    }
    if (!game.drag) return;
    const events = move(x, y);
    if (events.length) react(events);
  };
  board.onpointerup = board.onpointercancel = () => {
    if (tapped !== null) react(game.rotate(tapped));
    else if (game.drag) react(game.end());
    else return;
    tapped = null;
    keep();
    if (play.won || game.connected() < game.paths.length || game.fill() === 1) return;
    toast('Fill every cell ✨');
    const used = new Set(game.paths.flat());
    game.kind.forEach((kind, i) => {
      const lanes = kind === 'bridge' ? [0, 1] : kind === 'wall' ? [] : [game.turned[i] ?? 0];
      if (lanes.every((lane) => used.has(i * 4 + lane))) return;
      const [x, y] = centerOf(geom, i);
      effect('flash', 900, { x: x - cell / 2 + 2, y: y - cell / 2 + 2, w: cell - 4, h: cell - 4, r: cell * 0.2 });
    });
  };
}

function frame(t) {
  requestAnimationFrame(frame);
  document.querySelectorAll('canvas[data-draw^=demo]').forEach((c) => drawDemo(c, t));
  if (!play?.geom) return;
  const { game, geom, angles } = play;
  const clock = still() ? 0 : t;
  for (const c in game.turned) { // pieces ease clockwise to where they point
    const full = LANES[game.kind[c]].length * 90;
    const left = (((game.turned[c] * 90 - angles[c]) % full) + full) % full;
    angles[c] = left < 0.5 || still() ? game.turned[c] * 90 : angles[c] + left * 0.25;
  }
  if (game.drag) {
    const [x, y] = centerOf(geom, cellOf(game.drag.path.at(-1)));
    const h = (play.head ??= { x, y });
    Object.assign(h, { x: h.x + (x - h.x) * 0.4, y: h.y + (y - h.y) * 0.4, color: colorOf(game.drag.pair) });
  } else play.head = null;
  const intro = still() ? 1 : Math.min(1, (t - play.introAt) / play.introMs);
  const g = prepare($('#board'), geom.width, geom.height);
  drawBoard(g, game, geom, { t: clock, angles, head: play.head, intro: Math.max(0, intro) });
  play.fx = play.fx.filter((f) => t - f.t0 < f.ms);
  for (const f of play.fx) if (t > f.t0) EFFECTS[f.kind](g, (t - f.t0) / f.ms, f);
}

// ---- Buttons ----
const actions = {
  close: closeModal,
  suite(id) { suite = id; render(); },
  theme(id) { S.theme = id; save(); applyTheme(); render(); },
  toggle(key) { S[key] = !S[key]; save(); applyTheme(); playMusic(); const y = $('.body').scrollTop; render(); $('.body').scrollTop = y; },
  help: () => sheet('How to Play', 'Link the colors · fill every cell', `
    <h3>The basics</h3><p>Connect the matching dots and fill every box on the board.</p>
    <div class="box obstacle">${demo('basics')}<div>${rule('hand-left', 'icon-info', 'Drag from a dot to the other dot of the same color to draw a flow.')}
      ${rule('git-merge', 'icon-streak', 'Flows can’t cross or branch. Drawing over another flow cuts it back.')}${rule('color-fill', 'icon-success', 'Connect every pair and fill every cell to solve the level.')}</div></div>
    <h3>Stars & hints</h3>
    <div class="box">${rule('star', 'icon-star', 'Fewer moves earn more stars. Each time you switch to drawing a different flow counts as a move.')}
      ${rule('bulb', 'icon-hint', 'A hint draws one correct flow, but caps the level at two stars. Every fifth level you solve earns you one more.')}${rule('arrow-undo', 'icon-info', 'Undo takes back your last drag. Restart clears the whole board.')}</div>
    <h3>Obstacles</h3><p>Later levels add these. Tap the info button in a level to see the ones it uses.</p>
    ${Object.keys(OBSTACLES).map((k) => obstacleRow(k)).join('')}`),
  info() {
    const found = obstaclesIn(play.level);
    if (!found.length) return actions.help();
    sheet('Obstacles', 'Found in this level', found.map((k) => obstacleRow(k, play.level[k].length)).join(''), button('How to play', { icon: 'help-circle', act: 'help', cls: 'outlined' }));
  },
  undo() { if (!play.won && play.game.undo()) { sound('retract', 0.4); updateHud(); keep(); } },
  restart() {
    if (play.won && !$('#modal .result')) return;
    closeModal();
    play.game.restart();
    Object.assign(play, { won: false, fx: [], introAt: performance.now() - 200, introMs: 700 });
    play.since = Date.now();
    site?.level(play.level.no);
    delete S.boards[play.level.no];
    save();
    updateHud();
  },
  askHint() {
    if (play.won || play.game.hintPair() < 0) return;
    const left = hintsLeft(S);
    if (!left) return toast('No hints left. Solve five more levels to earn one');
    confirmBox('bulb', 'Use a hint?', `This uses 1 of your ${left} ${left === 1 ? 'hint' : 'hints'}. A hinted solve earns at most 2 stars.`, 'Use hint', 'hint');
  },
  hint() {
    closeModal();
    const pair = play.game.hintPair();
    S.used++;
    site?.hint();
    const events = play.game.hint(pair);
    sound('hint');
    note(play.level.colors[pair], 0.6);
    wave(pair, 700, 0.4);
    for (const n of [play.game.view[pair][0], play.game.view[pair].at(-1)]) ringAt(cellOf(n), T.text.primary, 0.3, 1.2, 700);
    keep();
    react(events);
  },
};
document.addEventListener('click', (e) => {
  const el = e.target.closest('.btn, [data-do], a');
  if (el?.matches('.btn')) sound('button', 0.6);
  if (el?.matches('a')) { e.preventDefault(); goTo(el.getAttribute('href').slice(1)); return; }
  actions[el?.dataset.do]?.(el.dataset.arg);
});
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const key = e.key.toLowerCase();
  if (key === 'escape' && $('#modal .shade[data-do=close]')) return closeModal();
  if (!play || $('#modal .card')) return;
  if (key === 'escape') return goTo('pack-' + play.pack.id);
  actions[{ z: 'undo', r: 'restart', h: 'askHint', i: 'info' }[key]]?.();
});

box.onAccount(() => { if (play) updateHud(); else { applyTheme(); render(); } });
addEventListener('resize', () => { if (play) { measure(); layout(); } else if (!$('#modal .card')) render(); });
applyTheme();
render();
document.fonts?.ready.then(() => play && layout()); // text heights change once the fonts arrive
requestAnimationFrame(frame);
if (location.hash === '#dev') window.dots = { S, LEVELS, goTo, react, get play() { return play; }, actions };
