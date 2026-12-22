import { CAUSES, DIFFS, DIFF_IDS, DYES, HATS, LUMOS, MISSIONS, POWERS, TRAILS, WORLDS, paceName } from './data.js';
import { buildHat, buildLumo } from './models.js';
import { thumbnails } from './game.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const svg = (d, o = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" ${o}>${d}</svg>`;
const I = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.8c0-1.5 1.6-2.4 2.9-1.6l10 6.7c1.2.8 1.2 2.6 0 3.4l-10 6.7C8.600 20.800 7 19.900 7 18.400z" fill="currentColor"/></svg>',
  style: svg('<path d="M12 7a2.200 2.200 0 1 1 2.200-2.200M12 7v2.200L3.500 15.400c-1.400 1-.7 3.100 1 3.100h15c1.700 0 2.400-2.100 1-3.100L12 9.200"/>'),
  goals: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.500"/><circle cx="12" cy="12" r=".6" fill="currentColor"/>'),
  scores: svg('<path d="M4 20v-6h5v6M9 20V5h6v15M15 20v-9h5v9M3 20h18"/>'),
  gear: svg('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.700"/><circle cx="8" cy="17" r="2.700"/>'),
  gift: svg('<rect x="4" y="11" width="16" height="9" rx="2"/><path d="M3 7.500h18V11H3zM12 7.500V20M12 7.500C9 7.500 7 6.500 7 4.800S10.500 2.500 12 7.500c1.500-5 5-4.400 5-2.700s-2 2.700-5 2.700z"/>'),
  pause: svg('<path d="M8 5.500v13M16 5.500v13"/>', 'style="stroke-width:4.500"'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>', 'style="stroke-width:3.200"'),
  home: svg('<path d="M4 11.500L12 4l8 7.500M6.500 10v9.500h11V10"/>'),
  again: svg('<path d="M20 12a8 8 0 1 1-2.500-5.800M20 3v4.500h-4.500"/>'),
  lock: svg('<rect x="5" y="11" width="14" height="9" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  check: svg('<path d="M5 12.500l4.500 4.500L19 7.500"/>', 'style="stroke-width:3.400"'),
  arrow: svg('<path d="M12 19V6M6 11.500L12 5.500l6 6"/>', 'style="stroke-width:3.400"'),
  full: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
  spark: '<svg class="spk" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.500l3.200 7.300L22.500 12l-7.300 3.200L12 22.500l-3.200-7.300L1.500 12l7.300-3.200z" fill="#ffb52e" stroke="#c9730f" stroke-width="1.600" stroke-linejoin="round"/><path d="M12 6l1.600 4.200L12 12l-4.500-.5z" fill="#fff0b0"/></svg>',
};
const TABS = { lumo: ['Lumos', LUMOS], hat: ['Hats', HATS], dye: ['Colors', DYES], trail: ['Trails', TRAILS], world: ['Worlds', null] };
const JOURNEY = { id: 'journey', name: 'Journey', line: 'Travel through every world in one run' };
const sheet = (id, title, body, foot = '') => `<section class="sheet" id="${id}" role="dialog" aria-modal="true" aria-label="${title}"><div class="card"><header><h2>${title}</h2><button class="ico" data-go="back" aria-label="Close">${I.close}</button></header><div class="body">${body}</div>${foot}</div></section>`;

export class UI {
  constructor(store, sound) {
    this.store = store; this.sound = sound; this.paused = false; this.tab = 'lumo'; this.board = store.d.diff; this.preview = {};
    $('#ui').innerHTML = `
    <div id="hud">
      <div class="score"><b id="h-score">0</b><span id="h-best"></span></div>
      <div class="mid"><div id="h-pace"><i></i><span></span></div><div id="h-pow"></div></div>
      <div class="right"><span class="purse"><b id="h-spk">0</b>${I.spark}</span><button class="ico" data-go="pause" aria-label="Pause">${I.pause}</button></div>
      <div id="banner" role="status"></div>
      <div id="tip"><b></b></div>
      <div id="pad" aria-label="Direction buttons"><button data-mv="-1,0" class="l" aria-label="Left">${I.arrow}</button><button data-mv="0,1" class="u" aria-label="Forward">${I.arrow}</button><button data-mv="0,-1" class="d" aria-label="Back">${I.arrow}</button><button data-mv="1,0" class="r" aria-label="Right">${I.arrow}</button></div>
    </div>
    <main id="home">
      <div class="bar"><span class="purse"><b data-sparks>0</b>${I.spark}</span><span class="sp"></span><button class="ico" id="giftbtn" data-go="goals" aria-label="Daily gift">${I.gift}<em></em></button><button class="ico" data-go="settings" aria-label="Settings">${I.gear}</button></div>
      <h1 aria-label="Lumo Leap"><span>Lum<i class="orb"><u></u><u></u></i></span><span>Leap</span></h1>
      <div class="dock">
        <div class="seg" id="diffs" role="radiogroup" aria-label="Difficulty"></div>
        <p id="blurb"></p>
        <button class="big" data-go="play">${I.play}<span>Play</span></button>
        <nav><button data-go="shop">${I.style}<span>Style</span></button><button data-go="goals">${I.goals}<span>Goals</span><em id="goaldot"></em></button><button data-go="scores">${I.scores}<span>Scores</span></button></nav>
      </div>
    </main>
    <section id="shop" aria-label="Style">
      <div class="bar"><button class="ico" data-go="back" aria-label="Back to home">${I.close}</button><span class="sp"></span><span class="purse"><b data-sparks>0</b>${I.spark}</span></div>
      <div class="panel"><div class="tabs" role="tablist"></div><div class="grid"></div><div class="info"><div><b></b><span></span></div><button class="act"></button></div></div>
    </section>
    ${sheet('goals', 'Goals', '<div id="gift"></div><div id="missions"></div>')}
    ${sheet('scores', 'High scores', '<div class="seg" id="boards" role="radiogroup" aria-label="Difficulty"></div><ol id="runs"></ol><dl id="stats"></dl>')}
    ${sheet('settings', 'Settings', `<div class="rows">
      <label>Music<input type="range" min="0" max="100" data-set="music"></label><label>Sound effects<input type="range" min="0" max="100" data-set="sfx"></label>
      <label>Camera distance<select data-set="zoom"><option value="0.88">Close</option><option value="1">Normal</option><option value="1.16">Far</option></select></label>
      <label>Graphics<select data-set="gfx"><option value="auto">Auto</option><option value="high">High</option><option value="mid">Balanced</option><option value="low">Battery saver</option></select></label>
      <label>On-screen buttons<input type="checkbox" class="sw" data-set="pad"></label><label>Vibration<input type="checkbox" class="sw" data-set="buzz"></label><label>Reduce motion<input type="checkbox" class="sw" data-set="calm"></label>
      <button class="line" id="fs">${I.full} Full screen</button><button class="line" id="howto">How to play</button></div>`)}
    ${sheet('help', 'How to play', `<ul class="help"><li><b>Tap</b> or press <kbd>↑</kbd> to hop forward</li><li><b>Swipe</b> or use the arrow keys (or WASD) to hop any way</li><li><b>Dodge bugs</b> on the roads, and ride the lily pads and leaf boats</li><li><b>Glowing bells</b> mean the Millipede Express is coming</li><li><b>Keep moving.</b> The Gloom creeps up from behind</li></ul><button class="big sm" data-go="back"><span>Got it</span></button>`)}
    <section class="sheet" id="pause" role="dialog" aria-modal="true" aria-label="Paused"><div class="card slim"><h2>Paused</h2><button class="big" data-go="resume">${I.play}<span>Resume</span></button><div class="two"><button class="alt" data-go="restart">${I.again}Restart</button><button class="alt" data-go="home">${I.home}Home</button></div><button class="alt" data-go="settings">${I.gear}Settings</button></div></section>
    <section class="sheet" id="over" role="dialog" aria-modal="true" aria-label="Run over"><div class="card slim"></div></section>`;
    this.bind();
  }

  hooks() {
    return {
      hud: (g) => this.hud(g), powers: (g) => this.powers(g), over: (r) => this.over(r), banner: (t) => this.banner(t),
      world: (w) => { this.banner(w.name); if (!this.store.d.worlds.includes(w.id)) { this.store.d.worlds.push(w.id); this.store.save(); } },
      resize: () => this.slot(),
      danger: (v) => { $('#danger').style.opacity = v.toFixed(2); }, pop: (t, x, y, z, c = '') => this.pop(t, x, y, z, c),
    };
  }
  attach(game) {
    this.game = game;
    const L = LUMOS.map((l) => { const m = buildLumo(l.id); return { id: 'lumo:' + l.id, geos: [[m.body, 0], [m.top, 0]], cy: 0.55, d: 3.3 }; });
    const H = HATS.filter((h) => h.id !== 'none').map((h) => ({ id: 'hat:' + h.id, geos: [[buildHat(h.id), 0]], cy: h.id === 'phones' ? -0.1 : 0.16, d: 2.5 }));
    this.thumb = thumbnails([...L, ...H]);
    this.store.onSync = () => { if (['home', 'shop', 'scores', 'goals'].includes(this.screen) && game.state === 'menu') { game.reset(); this.show(this.screen); game.dress(); } };
    this.show('home'); document.body.classList.add('ready'); setTimeout(() => $('#load')?.remove(), 600);
  }

  /* ---------- routing ---------- */
  show(s) {
    const g = this.game; this.screen = s; document.body.dataset.screen = s;
    $$('.sheet').forEach((e) => { e.inert = e.id !== s; }); $('#home').inert = s !== 'home'; $('#shop').inert = s !== 'shop'; $('#hud').inert = s !== 'play';
    if (g) { g.view = s === 'shop' ? 'shop' : 'home'; g.spin = 0; }
    if (s === 'home') { this.preview = {}; g?.dress(); this.home(); } if (s === 'shop') this.shop(); if (s === 'goals') this.goals(); if (s === 'scores') this.scores(); if (s === 'settings') this.settings();
    document.body.classList.toggle('pad', this.store.d.set.pad);
    if (s !== 'play') $(`#${s} .big, #${s} .ico`)?.focus({ preventScroll: true, focusVisible: false }); else document.activeElement?.blur();
  }
  go(a) {
    const g = this.game; this.sound.wake(); if (a !== 'resume') this.sound.play('ui');
    if (a === 'play' || a === 'restart') { this.paused = false; $('#danger').style.opacity = 0; g.begin(); this.show('play'); if (!this.store.d.seenHelp) this.tour(); return; }
    if (a === 'pause') { if (g.state !== 'play') return; this.paused = true; this.sound.mood(false, this.sound.song); return this.show('pause'); }
    if (a === 'resume') { this.paused = false; this.sound.mood(true, this.sound.song); return this.show('play'); }
    if (a === 'home') { this.paused = false; $('#danger').style.opacity = 0; g.toMenu(); return this.show('home'); }
    if (a === 'back') { if (this.screen === 'help') return this.show('settings'); if (this.paused) return this.show('pause'); if (g.state === 'dead') return this.show('over'); return this.show('home'); }
    if (a === 'scores') this.board = this.store.d.diff;
    if (a === 'shop' && g.state !== 'menu') { this.paused = false; $('#danger').style.opacity = 0; g.toMenu(); }
    this.show(a);
  }
  bind() {
    const ui = $('#ui'), set = this.store.d.set;
    ui.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.go) return this.go(b.dataset.go);
      if (b.dataset.diff) { this.store.d.diff = b.dataset.diff; this.store.save(true); this.sound.wake(); this.sound.play('ui'); this.game.reset(); return this.home(); }
      if (b.dataset.board) { this.board = b.dataset.board; this.sound.play('ui'); return this.scores(); }
      if (b.dataset.tab) { this.tab = b.dataset.tab; this.preview = {}; this.game.dress(); this.sound.play('ui'); return this.shop(); }
      if (b.dataset.item) return this.choose(b.dataset.item);
      if (b.dataset.claim) { const n = this.store.claim(+b.dataset.claim); if (n) this.sound.play('buy'); return this.goals(); }
      if (b.id === 'takegift') { this.store.takeGift(); this.sound.play('buy'); return this.goals(); }
      if (b.id === 'revive') return this.revive();
      if (b.id === 'howto') return this.show('help');
      if (b.id === 'fs') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); return; }
    });
    ui.addEventListener('input', (e) => {
      const k = e.target.dataset.set; if (!k) return; const s = this.store.d.set, v = e.target.type === 'checkbox' ? e.target.checked : k === 'gfx' ? e.target.value : +e.target.value;
      s[k] = v; this.store.save(); this.sound.wake(); this.sound.apply(); if (k === 'gfx') { this.game.fps.tier = 2; this.game.quality(); } if (k === 'sfx') this.sound.play('spark'); document.body.classList.toggle('pad', s.pad);
    });
    const KEYS = { ArrowUp: [0, 1], KeyW: [0, 1], Space: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
    addEventListener('keydown', (e) => {
      if (this.screen === 'play') {
        if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); return this.go('pause'); }
        const m = KEYS[e.code]; if (m) { e.preventDefault(); if (!e.repeat) this.step(...m); }
      } else if (e.code === 'Escape') { if (this.screen === 'pause') this.go('resume'); else if (this.screen === 'over') this.go('home'); else if (this.screen !== 'home') this.go('back'); }
      else if (this.screen === 'over' && e.code === 'KeyR') this.go('restart');
    });
    // Swipes fire as soon as the finger has clearly moved; a short press is a hop forward.
    const cv = $('#view'), touch = new Map();
    cv.addEventListener('pointerdown', (e) => { touch.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { cv.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ } });
    cv.addEventListener('pointermove', (e) => {
      const t = touch.get(e.pointerId); if (!t) return; const dx = e.clientX - t.x, dy = e.clientY - t.y;
      if (this.game?.state === 'menu') { this.game.spin = (this.game.spin || 0) + dx * 0.012; t.x = e.clientX; return; }
      if (!t.done && Math.max(Math.abs(dx), Math.abs(dy)) > 22) { t.done = true; Math.abs(dx) > Math.abs(dy) ? this.step(Math.sign(dx), 0) : this.step(0, dy < 0 ? 1 : -1); }
    });
    cv.addEventListener('pointerup', (e) => { const t = touch.get(e.pointerId); touch.delete(e.pointerId); if (t && !t.done && this.screen === 'play') this.step(0, 1); });
    cv.addEventListener('pointercancel', (e) => touch.delete(e.pointerId));
    $('#pad').addEventListener('pointerdown', (e) => { const b = e.target.closest('button'); if (b) { e.preventDefault(); this.step(...b.dataset.mv.split(',').map(Number)); } });
    $('#pad').addEventListener('click', (e) => { if (e.detail === 0) { const b = e.target.closest('button'); if (b) this.step(...b.dataset.mv.split(',').map(Number)); } });
    document.addEventListener('contextmenu', (e) => { if (e.target === cv) e.preventDefault(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.screen === 'play') this.go('pause'); this.sound.sleep(document.hidden); });
    addEventListener('pointerdown', () => this.sound.wake(), { once: true });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches && !this.store.d.stats.runs) set.calm = true;
  }
  step(dx, dr) { if (this.screen !== 'play') return; this.sound.wake(); this.game.move(dx, dr); if (this.tourAt >= 0) this.tourStep(dx, dr); }

  /* ---------- first run coaching ---------- */
  tour() { this.tourAt = 0; const touch = matchMedia('(pointer: coarse)').matches; this.tips = [touch ? 'Tap to hop forward' : 'Press ↑ or W to hop', touch ? 'Swipe sideways to dodge' : 'Use ← → to dodge', 'Keep moving. The Gloom is behind you!']; this.tip(this.tips[0]); }
  tourStep(dx) { if (this.tourAt === 0 && this.game.score >= 1) { this.tourAt = 1; this.tip(this.tips[1]); } else if (this.tourAt === 1 && dx) { this.tourAt = -1; this.tip(this.tips[2]); this.store.d.seenHelp = true; this.store.save(); setTimeout(() => this.tip(''), 3200); } }
  tip(t) { $('#tip').classList.toggle('on', !!t); if (t) $('#tip b').textContent = t; }

  /* ---------- in-run display ---------- */
  hud(g) {
    const s = $('#h-score'); if (s.textContent !== String(g.score)) { s.textContent = g.score; s.classList.remove('bump'); void s.offsetWidth; s.classList.add('bump'); }
    $('#h-best').textContent = g.best ? `Best ${Math.max(g.best, g.score)}` : DIFFS[g.diff].name; $('#h-spk').textContent = g.run.sparks + g.run.close;
    const p = $('#h-pace'); p.hidden = g.diff !== 'adaptive'; if (!p.hidden) { const l = g.level(); p.firstElementChild.style.setProperty('--v', Math.min(1, l)); p.lastElementChild.textContent = paceName(l); } this.powers(g);
  }
  powers(g) {
    let h = g.shield ? `<span style="--c:${POWERS.shield.color};--v:1">Shield</span>` : '';
    for (const k of ['magnet', 'slow']) { const left = (g.fxp[k] || 0) - g.time; if (left > 0) h += `<span style="--c:${POWERS[k].color};--v:${(left / POWERS[k].secs).toFixed(2)}">${k === 'slow' ? 'Slow' : 'Magnet'}</span>`; }
    if (h !== this.lastPow) $('#h-pow').innerHTML = this.lastPow = h;
  }
  banner(t) { const b = $('#banner'); b.textContent = t; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); }
  pop(t, x, y, z, c) { const [a, b] = this.game.screen(x, y, z), e = document.createElement('span'); e.textContent = t; e.className = c; e.style.left = Math.max(70, Math.min(innerWidth - 70, a)) + 'px'; e.style.top = b + 'px'; $('#pops').append(e); setTimeout(() => e.remove(), 900); }

  slot() { const a = $('#home h1').getBoundingClientRect(), b = $('.dock').getBoundingClientRect(); if (this.game && b.height) this.game.slot = [a.bottom, b.top]; }

  /* ---------- screens ---------- */
  sparks() { $$('[data-sparks]').forEach((e) => { e.textContent = this.store.d.sparks.toLocaleString(); }); }
  seg(id, attr, on) { $(id).innerHTML = DIFF_IDS.map((k) => `<button role="radio" aria-checked="${k === on}" data-${attr}="${k}" style="--c:${DIFFS[k].color}">${DIFFS[k].name}</button>`).join(''); }
  home() {
    const d = this.store.d, D = DIFFS[d.diff]; this.sparks(); this.seg('#diffs', 'diff', d.diff);
    $('#blurb').innerHTML = `<span>${d.diff === 'adaptive' ? `Reads your play. Now at <b>${paceName(d.skill)}</b>` : D.blurb}</span><span>${d.best[d.diff] ? `Best <b>${d.best[d.diff]}</b>` : 'No runs yet'}</span>`;
    $('#giftbtn').classList.toggle('dot', this.store.giftReady()); $('#goaldot').hidden = !d.missions.some((m) => m.prog >= m.goal); this.slot();
  }
  items() { return this.tab === 'world' ? [JOURNEY, ...WORLDS] : TABS[this.tab][1]; }
  owns(it) { return this.tab === 'world' ? it.id === 'journey' || this.store.d.worlds.includes(it.id) : this.store.d.own[this.tab].includes(it.id); }
  worn() { return this.tab === 'world' ? this.store.d.world : this.store.d.wear[this.tab]; }
  shop() {
    this.sparks(); const sel = this.preview[this.tab] || this.worn(), t = this.tab;
    $('#shop .tabs').innerHTML = Object.entries(TABS).map(([k, v]) => `<button role="tab" aria-selected="${k === t}" data-tab="${k}">${v[0]}</button>`).join('');
    const art = (it) => {
      if (t === 'lumo' || (t === 'hat' && it.id !== 'none')) return `<img src="${this.thumb[`${t}:${it.id}`]}" alt="">`;
      if (t === 'hat') return `<i class="none">${I.close}</i>`;
      if (t === 'dye') { const c = it.color || LUMOS.find((l) => l.id === (this.preview.lumo || this.store.d.wear.lumo)).main; return `<i class="blob" style="--c:${c}"></i>`; }
      if (t === 'trail') return `<i class="dots">${[0, 1, 2, 3, 4].map((i) => `<u style="background:${it.colors[i % it.colors.length]}"></u>`).join('')}</i>`;
      const w = it.id === 'journey' ? null : it; return `<i class="land" style="background:${w ? `linear-gradient(${w.sky[0]}, ${w.sky[1]} 55%, ${w.ground[0]} 56% 72%, ${w.road[0]} 73% 87%, ${w.water} 88%)` : `linear-gradient(90deg, ${WORLDS.map((x, i) => `${x.sky[0]} ${i * 25}% ${i * 25 + 25}%`).join(',')})`}"></i>`;
    };
    const grid = $('#shop .grid'), keep = grid.classList.contains(t) ? grid.scrollTop : 0; grid.className = 'grid ' + t;
    $('#shop .grid').innerHTML = this.items().map((it) => { const own = this.owns(it); return `<button data-item="${it.id}" aria-pressed="${it.id === sel}" class="${own ? '' : 'locked'}" aria-label="${it.name}">${art(it)}${it.id === this.worn() ? `<em class="worn">${I.check}</em>` : ''}${own ? '' : `<small>${t === 'world' ? I.lock : it.cost + I.spark}</small>`}</button>`; }).join('');
    grid.scrollTop = keep;
    const it = this.items().find((x) => x.id === sel), own = this.owns(it), b = $('#shop .act'), on = sel === this.worn();
    $('#shop .info b').textContent = it.name; $('#shop .info span').textContent = t === 'world' ? (own ? it.line || 'Play every run here' : 'Reach it on a Journey to unlock') : it.line || (own ? 'Yours' : 'Not yours yet');
    b.disabled = on || (!own && t === 'world'); b.className = 'act' + (own || t === 'world' ? '' : this.store.d.sparks < it.cost ? ' poor' : ' buy'); b.innerHTML = on ? 'Wearing' : own ? 'Use' : t === 'world' ? 'Locked' : `${it.cost}${I.spark}`;
    if (t === 'world' && on) b.textContent = 'Selected'; b.onclick = (e) => { e.stopPropagation(); this.take(it); };
  }
  choose(id) {
    this.preview[this.tab] = id; this.sound.play('ui'); const it = this.items().find((x) => x.id === id);
    if (this.tab === 'world') { if (this.owns(it)) { this.take(it); return; } } else if (this.owns(it)) { this.take(it, true); return; } else this.game.dress(this.preview);
    if (this.tab === 'trail') this.puff(); this.shop();
  }
  take(it, quiet) {
    const d = this.store.d, t = this.tab;
    if (t === 'world') { d.world = it.id; this.store.save(true); this.game.reset(); } else {
      const had = this.owns(it); if (!this.store.buy(t, it)) { this.sound.play('no'); $('#shop .purse').animate([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], { duration: 90, iterations: 3 }); $('#shop .info span').textContent = `You need ${it.cost - d.sparks} more sparks`; return; }
      d.wear[t] = it.id; this.store.save(true); this.game.dress(); this.game.p.squash = 1; if (!had) { this.sound.play('buy'); this.game.burst(0, 1, 0, 34, TRAILS[4].colors, { speed: 2.4, up: 4, life: 1, flat: 0.3 }); } else if (!quiet) this.sound.play('ui'); if (t === 'trail') this.puff();
    }
    this.preview = {}; this.shop();
  }
  puff() { const tr = TRAILS.find((x) => x.id === (this.preview.trail || this.store.d.wear.trail)); this.game.burst(0, 0.2, 0.2, 26, tr.colors, { speed: 1.4, up: 2.8, g: 3, life: 1, flat: tr.id === 'petal' || tr.id === 'confetti' ? 0.25 : 1 }); }
  goals() {
    const d = this.store.d, ready = this.store.giftReady(); this.sparks();
    $('#gift').innerHTML = `<div class="giftrow ${ready ? 'ready' : ''}">${I.gift}<div><b>Daily gift</b><span>${ready ? 'Come back tomorrow for a bigger one' : `Day ${d.gift.streak} collected. Next one tomorrow`}</span></div><button class="act buy" id="takegift" ${ready ? '' : 'disabled'}>${ready ? `+${this.store.giftValue()}${I.spark}` : 'Done'}</button></div>`;
    $('#missions').innerHTML = d.missions.map((m, i) => { const ok = m.prog >= m.goal; return `<div class="mission ${ok ? 'ok' : ''}"><div><b>${MISSIONS[m.type].text(m.goal)}</b><i class="track"><u style="width:${(m.prog / m.goal) * 100}%"></u></i><span>${m.prog} / ${m.goal}</span></div><button class="act buy" data-claim="${i}" ${ok ? '' : 'disabled'}>+${m.reward}${I.spark}</button></div>`; }).join('');
  }
  scores() {
    const d = this.store.d, list = d.runs[this.board]; this.seg('#boards', 'board', this.board);
    $('#runs').innerHTML = list.length ? list.map((r, i) => `<li><b>${i + 1}</b><img src="${this.thumb['lumo:' + r.l]}" alt=""><span>${LUMOS.find((l) => l.id === r.l)?.name || ''}<small>${new Date(r.t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</small></span><strong>${r.s}</strong></li>`).join('') : `<li class="empty">No ${DIFFS[this.board].name} runs yet. Play one to get on the board.</li>`;
    $('#stats').innerHTML = [['Runs', d.stats.runs], ['Rows crossed', d.stats.rows], ['Sparks found', d.stats.sparks], ['Close calls', d.stats.close]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v.toLocaleString()}</dd></div>`).join('');
  }
  settings() { const s = this.store.d.set; $$('[data-set]').forEach((e) => { const v = s[e.dataset.set]; e.type === 'checkbox' ? (e.checked = v) : (e.value = String(v)); }); $('#fs').hidden = !document.documentElement.requestFullscreen; }
  over(r) {
    this.last = r; $('#danger').style.opacity = 0; this.tip(''); const [t, line] = CAUSES[r.cause], cost = 30, can = r.canRevive, d = this.store.d, near = d.missions.filter((m) => m.prog >= m.goal).length;
    $('#over .card').innerHTML = `<h2>${r.isBest && r.score ? 'New best!' : t}</h2><p class="why">${line}</p><div class="tally ${r.isBest && r.score ? 'gold' : ''}"><b id="count">0</b><span>${r.isBest ? DIFFS[this.game.diff].name : `Best ${r.best} on ${DIFFS[this.game.diff].name}`}</span></div>
      <p class="earn"><span>+${r.earned}${I.spark}</span>${near ? `<button class="chip" data-go="goals">${near} goal${near > 1 ? 's' : ''} ready to claim</button>` : ''}</p>
      ${can ? `<button class="alt wind" id="revive" ${d.sparks >= cost ? '' : 'disabled'}>Second wind, keep going <span>${cost}${I.spark}</span></button>` : ''}
      <button class="big" data-go="restart">${I.again}<span>Play again</span></button><div class="two"><button class="alt" data-go="shop">${I.style}Style</button><button class="alt" data-go="home">${I.home}Home</button></div>`;
    this.show('over'); const el = $('#count'), t0 = performance.now(), tick = (n) => { const k = Math.min(1, (n - t0) / 550); el.textContent = Math.round(r.score * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); setTimeout(() => { el.textContent = r.score; }, 700);
  }
  revive() { if (this.store.d.sparks < 30) return; this.store.d.sparks -= 30; this.store.save(); this.game.revive(); this.show('play'); }
}
