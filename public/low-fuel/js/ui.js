// Menus: home, match setup, hangar, settings, how to play, pause and results.
import { WEAPONS, NADES, PAINTS, TRAILS, MODES, DIFFS, TEAM_COLORS } from './data.js';
import { MAPS } from './maps.js';
import { save, store, GOODS, owns, buy, rankOf, jobText, refreshJobs } from './save.js';
import { drawFighter, drawHead, drawGun, drawNade, nozzle } from './art.js';
import { glow } from './fx.js';
import { play, vol, setVolumes } from './audio.js';

const ui = document.getElementById('ui'); let app = null, anim = null;
export const setup = (a) => { app = a; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NUT = '<svg class="nut" viewBox="0 0 20 20" aria-label="scrap"><path fill="#ffc53d" fill-rule="evenodd" d="M5.5 1.5h9L19 10l-4.500 8.500h-9L1 10zM10 6.300a3.700 3.700 0 1 0 0 7.400 3.700 3.700 0 0 0 0-7.400z"/></svg>';
const STAR = '<svg viewBox="0 0 24 24"><path d="M12 1.500l3.200 6.700 7.300 1-5.300 5.100 1.300 7.300L12 18.100l-6.500 3.500 1.300-7.300L1.500 9.200l7.300-1z"/></svg>';
const stars = (n) => `<span class="stars" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}">${STAR}</i>`).join('')}</span>`;
const WORTH = { easy: 'A win is worth one star.', medium: 'A win is worth two stars.', hard: 'A win is worth three stars.', adaptive: 'The better they get, the more stars a win is worth.' };
const purse = () => `<div class="purse">${NUT}<span id="scrap">${save.scrap}</span></div>`;
function show(html, on = {}) {
  cancelAnimationFrame(anim); ui.innerHTML = html;
  ui.onclick = (e) => { const b = e.target.closest('[data-do]'); if (!b || b.disabled) return; const [f, a] = b.dataset.do.split(':'); play('click'); (on[f] || NAV[f])(a, b); };
  return ui;
}
const NAV = { home: () => home(), setup: () => match(), hangar: () => hangar(), settings: () => settings(), how: () => how() };
export const clear = () => { cancelAnimationFrame(anim); ui.innerHTML = ''; };
const isTouch = () => matchMedia('(pointer: coarse)').matches || document.body.classList.contains('touch');
/** The account's copy came in: show what it changed. */
export const refresh = () => { if (ui.querySelector('.home-main')) home(); else { const n = document.getElementById('scrap'); if (n) n.textContent = save.scrap; } };
export const back = () => { const b = ui.querySelector('[data-back]'); if (b) b.click(); return !!b; };

// ---------- live character preview ----------
const doll = () => ({ id: 1, x: 0, y: 0, vx: 0, vy: 0, scale: 1, face: 1, aim: 0, suit: save.eq.suit, look: save.eq, slots: [{ id: save.eq.weapon }], cur: 0, onGround: true, walk: 0, landT: 9, hurtT: 9, hidden: 0, shield: 0, recoil: 0, meleeT: 0, reloadT: 0, swapT: 0, in: {}, thrust: 0 });
function preview(cv, get, fly = true) {
  const f = doll(), puffs = []; let last = performance.now();
  const step = (now) => {
    if (!cv.isConnected) return; anim = requestAnimationFrame(step); const dt = Math.min(0.05, (now - last) / 1000), t = now / 1000; last = now;
    const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w || !h) return; if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); } if (cv.height !== Math.round(h * d)) cv.height = Math.round(h * d);
    const e = get(); f.suit = e.suit; f.look = e; f.slots[0].id = e.weapon; const c = cv.getContext('2d'), z = Math.min(w / 150, h / 145), phase = (t % 9) / 9, up = fly && phase > 0.55 && phase < 0.95 ? Math.sin(((phase - 0.55) / 0.4) * Math.PI) : 0;
    f.onGround = up < 0.03; f.y = -up * 26; f.jetting = up > 0.03 && phase < 0.8; f.vy = f.jetting ? -120 : up > 0.03 ? 120 : 0; f.aim = Math.sin(t * 0.7) * 0.16 - up * 0.2;
    c.setTransform(d * z, 0, 0, d * z, (w * d) / 2, h * d * 0.66); c.clearRect(-999, -999, 1999, 1999);
    c.fillStyle = 'rgba(0,0,0,.32)'; c.beginPath(); c.ellipse(0, 29, 30 - up * 10, 5 - up * 2, 0, 0, 7); c.fill();
    if (f.jetting) for (let i = 0; i < 2; i++) { const [x, y] = nozzle(f), T = TRAILS[e.trail]; puffs.push({ x: x + Math.random() * 4 - 2, y, vy: 90 + Math.random() * 50, l: 1, col: T.style === 'rainbow' ? ['#ff5a5a', '#ffe64d', '#5fe07a', '#5a9bff'][(t * 14 | 0) % 4] : T.cols[(Math.random() * 3) | 0] }); }
    c.globalCompositeOperation = 'lighter'; for (const p of puffs) { p.l -= dt * 2.6; p.y += p.vy * dt; const r = 3 + p.l * 7; c.globalAlpha = Math.max(0, p.l); c.drawImage(glow(p.col), p.x - r, p.y - r, r * 2, r * 2); } while (puffs.length && puffs[0].l <= 0) puffs.shift(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    drawFighter(c, f, t, { now: t });
  }; anim = requestAnimationFrame(step);
}
function icon(cv, kind, id) {
  const w = (cv.width = 150), h = (cv.height = 96), c = cv.getContext('2d'); c.translate(w / 2, h / 2);
  if (kind === 'weapon') { const s = Math.min(3, 118 / (WEAPONS[id].len + 14)); c.scale(s, s); c.translate(-WEAPONS[id].len * 0.36, 0); c.rotate(-0.1); drawGun(c, id, null); }
  if (kind === 'nade') { c.scale(3.2, 3.2); drawNade(c, id); }
  if (kind === 'helmet') { c.translate(0, 9); c.scale(2.2, 2.2); drawHead(c, { ...save.eq, helmet: id }, { t: 1, blink: false }); }
  if (kind === 'suit') { c.scale(2, 2); c.translate(3, 3); drawFighter(c, { ...doll(), suit: id, slots: null }, 0.4, { now: 9 }); }
  if (kind === 'paint') { const p = PAINTS[id]; c.lineWidth = 6; c.strokeStyle = '#161b28'; c.beginPath(); c.roundRect(-46, -30, 92, 60, 12); c.stroke(); c.fillStyle = p.a; c.fill(); c.save(); c.clip(); c.fillStyle = p.b; c.fillRect(10, -30, 40, 60); c.restore(); }
  if (kind === 'trail') { const T = TRAILS[id]; c.globalCompositeOperation = 'lighter'; const cols = T.style === 'rainbow' ? ['#ff5a5a', '#ffa63d', '#ffe64d', '#5fe07a', '#5a9bff', '#b06bff'] : T.cols; for (let i = 0; i < 12; i++) { const r = 25 - i * 1.5; c.globalAlpha = 1 - i / 14; c.drawImage(glow(cols[Math.min(cols.length - 1, Math.floor((i / 12) * cols.length))]), -48 + i * 8 - r + 6, Math.sin(i * 1.3) * 5 - r, r * 2, r * 2); } }
}

// ---------- home ----------
export function home() {
  app.shade('on'); refreshJobs(); store(); const r = rankOf(save.xp), m = MAPS[save.last.map], d = DIFFS[save.last.diff];
  show(`<div class="screen"><div class="top"><div class="rank"><b>Rank ${r.rank}</b><span class="bar"><i style="width:${(r.have / r.need) * 100}%"></i></span></div><span class="sp"></span>${purse()}</div>
  <div class="home-main"><div><div class="logo"><svg viewBox="0 0 128 104" aria-hidden="true"><path d="M22 86a42 42 0 0 1 84 0" fill="none" stroke="#f6ead0" stroke-width="12" stroke-linecap="round"/><path d="M22 86a42 42 0 0 1 11-28" fill="none" stroke="#ff6b35" stroke-width="12" stroke-linecap="round"/><g class="needle"><path d="M64 88 36 60" stroke="#ffc53d" stroke-width="8" stroke-linecap="round"/></g><circle cx="64" cy="88" r="10" fill="#ffc53d"/></svg><h1>Low<br>Fuel</h1></div>
  <div class="menu"><button class="btn main" data-do="setup">Play <small>${m.name}, ${d.name.toLowerCase()}</small></button><button class="btn" data-do="hangar">Hangar</button><button class="btn" data-do="how">Controls</button><button class="btn" data-do="settings">Settings</button></div></div>
  <div class="hero"><canvas id="doll"></canvas><div class="jobs"><h3>Contracts</h3>${save.jobs.map((j) => `<div class="job"><span>${esc(jobText(j))} (${Math.min(j.got, j.n)}/${j.n})</span><span>+${j.pay}</span></div>`).join('')}</div></div></div></div>`);
  preview(document.getElementById('doll'), () => save.eq);
}

// ---------- match setup ----------
export function match() {
  app.shade('full'); const L = save.last;
  const draw = () => {
    const M = MODES[L.mode], waves = L.mode === 'waves', [lo, hi] = M.bots || [0, 0]; L.bots = Math.min(hi || L.bots, Math.max(lo || 1, L.bots)); L.target = Math.min(L.target, Math.max(0, M.targets.length - 1));
    const seg = (k, list, cur) => `<div class="seg">${Object.entries(list).map(([id, o]) => `<button data-do="${k}:${id}" class="${id === cur ? 'on' : ''}">${o.name}</button>`).join('')}</div>`;
    const step = (k, label, v) => `<div class="opt"><h3>${label}</h3><div class="step"><button data-do="${k}:-1" aria-label="Fewer">−</button><b>${v}</b><button data-do="${k}:1" aria-label="More">+</button></div></div>`;
    const keep = ui.querySelector('.maps'), y = keep ? keep.scrollTop : 0, oy = ui.querySelector('.opts') ? ui.querySelector('.opts').scrollTop : 0;
    show(`<div class="screen" style="${keep ? 'animation:none' : ''}"><div class="top"><button class="btn quiet" data-do="home" data-back>← Back</button><h2>Set up a match</h2><span class="sp"></span>${purse()}</div><div class="setup">
    <div class="scroll"><div class="maps">${Object.values(MAPS).map((m, i) => `<button class="map ${m.id === L.map ? 'on' : ''}" data-do="map:${m.id}"><canvas data-map="${m.id}" width="300" height="153"></canvas><b>${m.name}</b>${stars(save.stars[i + 1] || 0)}</button>`).join('')}</div><p class="blurb">${MAPS[L.map].info}</p></div>
    <div style="display:flex;flex-direction:column;min-height:0"><div class="opts scroll"><div class="opt"><h3>Mode</h3>${seg('mode', MODES, L.mode)}<p>${M.info}</p></div><div class="opt"><h3>Bot difficulty</h3>${seg('diff', DIFFS, L.diff)}<p>${DIFFS[L.diff].info} ${waves ? '' : WORTH[L.diff]}</p></div>
    ${waves ? '' : `<div class="row">${step('bots', 'Bots', L.bots)}${step('target', M.word === 'flags' ? 'Flags to win' : 'Kills to win', M.targets[L.target])}${step('minutes', 'Minutes', L.minutes)}</div>`}</div>
    <div class="go"><button class="btn main" data-do="start">Start match</button></div></div></div></div>`, {
      map: (id) => { L.map = id; draw(); }, mode: (id) => { L.mode = id; if (MODES[id].bots) L.bots = MODES[id].bots[2]; L.target = 1; draw(); }, diff: (id) => { L.diff = id; draw(); }, bots: (d) => { L.bots += +d; draw(); }, target: (d) => { L.target = Math.max(0, L.target + +d); draw(); }, minutes: (d) => { L.minutes = Math.min(15, Math.max(2, L.minutes + +d)); draw(); }, start: () => { store(); app.start(); },
    });
    ui.querySelector('.maps').scrollTop = y; ui.querySelector('.opts').scrollTop = oy; ui.querySelectorAll('[data-map]').forEach((c) => app.thumb(c.dataset.map, c));
  }; draw();
}

// ---------- hangar ----------
const TABS = { suit: 'Suits', helmet: 'Helmets', paint: 'Paint', trail: 'Jets', weapon: 'Weapon', nade: 'Grenade' };
let tab = 'suit';
export function hangar() {
  app.shade('full'); let sel = save.eq[tab];
  const draw = (fresh) => {
    const list = GOODS[tab], g = list[sel], own = owns(tab, sel), on = save.eq[tab] === sel, sc = ui.querySelector('.goods'), y = sc && !fresh ? sc.scrollTop : 0, first = !ui.querySelector('.hangar');
    const stat = (n, v) => `<div class="stat"><span>${n}</span><span class="pips">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= v ? 'f' : ''}"></i>`).join('')}</span></div>`;
    const w = tab === 'weapon' ? WEAPONS[sel] : null, n = tab === 'nade' ? NADES[sel] : null;
    const stats = tab === 'suit' ? stat('Plating', g.stats[0]) + stat('Speed', g.stats[1]) + stat('Fuel', g.stats[2]) : w ? stat('Hit', Math.min(5, Math.round((w.dmg * (w.pellets || 1)) / 14) || 1)) + stat('Fire rate', Math.min(5, Math.round(0.42 / w.rate) || 1)) + stat('Reach', Math.min(5, Math.round(w.range[2] / 200))) : n ? stat('Blast', Math.min(5, Math.round(n.dmg / 19))) + stat('Area', Math.min(5, Math.round(n.radius / 42))) : '';
    show(`<div class="screen" style="${first ? '' : 'animation:none'}"><div class="top"><button class="btn quiet" data-do="home" data-back>← Back</button><h2>Hangar</h2><span class="sp"></span>${purse()}</div><div class="hangar"><div class="stand"><canvas id="doll"></canvas><div class="info"><b>${g.name}</b>${g.info ? `<p>${g.info}</p>` : ''}${stats}
    ${on ? '<button class="btn" disabled>In use</button>' : own ? '<button class="btn main" data-do="use">Use this</button>' : `<button class="btn main" data-do="buy" ${save.scrap < g.cost ? 'disabled' : ''}>${save.scrap < g.cost ? `Needs ${g.cost - save.scrap} more scrap` : `Buy for ${g.cost}`}</button>`}</div></div>
    <div style="display:flex;flex-direction:column;min-height:0"><div class="tabs">${Object.entries(TABS).map(([k, v]) => `<button data-do="tab:${k}" class="${k === tab ? 'on' : ''}">${v}</button>`).join('')}</div>
    <div class="goods scroll">${Object.entries(list).map(([id, o]) => `<button class="good ${id === save.eq[tab] ? 'on' : ''} ${id === sel ? 'sel' : ''} ${!owns(tab, id) && save.scrap >= o.cost ? 'can' : ''}" data-do="pick:${id}"><canvas data-good="${id}"></canvas><b>${o.name}</b><small>${id === save.eq[tab] ? 'In use' : owns(tab, id) ? 'Owned' : NUT + o.cost}</small></button>`).join('')}</div></div></div></div>`, {
      tab: (k) => { tab = k; sel = save.eq[k]; draw(true); }, pick: (id) => { if (sel === id && owns(tab, id)) { save.eq[tab] = id; store(); } sel = id; draw(); }, use: () => { save.eq[tab] = sel; store(); play('reload'); draw(); }, buy: () => { if (buy(tab, sel)) { save.eq[tab] = sel; store(); play('buy'); } draw(); },
    });
    ui.querySelector('.goods').scrollTop = y; ui.querySelectorAll('[data-good]').forEach((c) => icon(c, tab, c.dataset.good)); preview(document.getElementById('doll'), () => ({ ...save.eq, [tab]: sel }));
  }; draw(true);
}

// ---------- settings and help ----------
function settingRows() {
  const s = save.set, r = (k, l) => `<label for="s-${k}">${l}</label><input id="s-${k}" type="range" min="0" max="1" step="0.05" value="${s[k]}" data-set="${k}">`, t = (k, l, sub, opts) => `<label>${l}<small>${sub}</small></label><div class="seg">${opts.map(([v, n]) => `<button data-do="opt:${k}=${v}" class="${String(s[k]) === String(v) ? 'on' : ''}">${n}</button>`).join('')}</div>`, yn = [['true', 'On'], ['false', 'Off']];
  return `<div class="set">${r('sfx', 'Sound effects')}${r('music', 'Music')}${r('shake', 'Screen shake')}${t('quality', 'Graphics', 'Auto lowers detail if the game slows down', [['auto', 'Auto'], ['0', 'Low'], ['1', 'Medium'], ['2', 'High']])}${t('assist', 'Aim help on touch', 'A light pull toward visible targets', yn)}${t('edgeFire', 'Fire at stick edge', 'Aim freely, push the stick to its rim to shoot', yn)}`;
}
function wire(redraw) {
  ui.querySelectorAll('[data-set]').forEach((n) => (n.oninput = () => { save.set[n.dataset.set] = +n.value; vol.sfx = save.set.sfx; vol.music = save.set.music; setVolumes(); store(); })); ui.querySelectorAll('[data-set="sfx"]').forEach((n) => (n.onchange = () => play('take')));
  return { opt: (kv) => { const [k, v] = kv.split('='); save.set[k] = v === 'true' ? true : v === 'false' ? false : k === 'quality' && v !== 'auto' ? +v : v; store(); app.applySettings(); redraw(); } };
}
export function settings() {
  app.shade('full'); const first = !ui.querySelector('#setx');
  show(`<div class="screen" id="setx" style="${first ? '' : 'animation:none'}"><div class="sheet"><div class="top"><h2>Settings</h2><span class="sp"></span><button class="btn" data-do="home" data-back>Done</button></div><div class="scroll">${settingRows()}<label for="nm">Your name</label><input id="nm" type="text" maxlength="14" placeholder="You" value="${esc(save.name)}"></div></div></div></div>`, { opt: (kv) => wire(settings).opt(kv) });
  wire(settings); document.getElementById('nm').oninput = (e) => { save.name = e.target.value.trim(); store(); };
}
export function how() {
  app.shade('full'); const dl = (rows) => `<dl>${rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;
  const pc = `<div><h3>Keyboard and mouse</h3>${dl([['A D', 'Run'], ['W or Space', 'Jetpack'], ['S', 'Crouch, or drop faster'], ['Mouse', 'Aim, left button fires'], ['Right button', 'Hold to aim a grenade, let go to throw'], ['F', 'Punch (also returns rockets)'], ['Q or wheel', 'Switch weapon'], ['E', 'Swap for the weapon at your feet'], ['R, C, Z', 'Reload, next grenade, zoom'], ['Tab, Esc', 'Scores, pause']])}</div>`, ph = `<div><h3>Phone</h3>${dl([['Left thumb', 'Run, push up to fly, pull down to crouch'], ['Right thumb', 'Aim and fire'], ['Grenade', 'Hold, drag to aim, let go to throw'], ['Fist', 'Punch'], ['Arrows', 'Switch weapon'], ['Loop', 'Reload'], ['Lens', 'Zoom out']])}</div>`;
  show(`<div class="screen"><div class="sheet"><div class="top"><h2>Controls</h2><span class="sp"></span><button class="btn" data-do="home" data-back>Done</button></div><div class="scroll"><div class="how">${isTouch() ? ph + pc : pc + ph}</div><p style="color:var(--dim);margin-top:1em">Fuel refills while you are not thrusting, and more than twice as fast with your feet on the ground. Health comes back after a few quiet seconds. Two pistols or SMGs of the same kind can be fired together. Every arena has three stars: win a match there on Easy for one, on Medium for two, on Hard for three.</p></div></div></div>`);
}

// ---------- pause and results ----------
export function pause() {
  app.shade('full'); const first = !ui.querySelector('#pausex');
  show(`<div class="screen" id="pausex" style="${first ? '' : 'animation:none'}"><div class="sheet"><h2>Paused</h2><div class="scroll">${settingRows()}</div></div><div class="acts"><button class="btn main" data-do="resume" data-back>Resume</button><button class="btn" data-do="again">Restart</button><button class="btn" data-do="quit">Leave match</button></div></div></div>`, { resume: () => app.resume(), again: () => app.start(), quit: () => app.quit(), opt: (kv) => wire(pause).opt(kv) }); wire(pause);
}
export function table(w) {
  const flag = w.mode === 'flag', rows = w.ranking(); return `<table><tr><th>Pilot</th>${flag ? '<th>Flags</th>' : ''}<th>Kills</th><th>Deaths</th><th>Best run</th></tr>${rows.slice(0, 12).map((f) => `<tr class="${f.human ? 'me' : ''}"><td><span class="dot" style="background:${w.teams ? TEAM_COLORS[f.team] : (PAINTS[f.look.paint] || {}).a}"></span>${esc(f.name)}</td>${flag ? `<td>${f.caps}</td>` : ''}<td>${f.kills}</td><td>${f.deaths}</td><td>${f.best}</td></tr>`).join('')}</table>`;
}
export function results(w, r) {
  app.shade('full'); const k = rankOf(save.xp), acc = w.me.shotsFired ? Math.min(100, Math.round((w.me.shotsHit / w.me.shotsFired) * 100)) : 0;
  const title = w.mode === 'waves' ? `You reached wave ${w.wave.n}` : w.draw ? 'A draw' : w.won ? 'You won' : 'You lost this one', line = w.diff === 'adaptive' ? `<div><span>Bot level now</span><span>${Math.round(w.skill * 100)} of 100</span></div>` : '';
  show(`<div class="screen"><div class="sheet"><div class="top"><h2>${title}</h2>${r.stars ? stars(r.stars) : ''}<span class="sp"></span>${purse()}</div><div class="res scroll"><div>${w.mode === 'waves' ? `<div class="earn"><div><span>Kills</span><span>${w.me.kills}</span></div><div><span>Time</span><span>${Math.floor(w.clock / 60)}:${String(Math.floor(w.clock % 60)).padStart(2, '0')}</span></div><div><span>Furthest wave</span><span>${save.total.wave}</span></div></div>` : table(w)}</div>
  <div class="earn"><div><span>From the match</span><span>+${r.match}</span></div>${r.bonus ? `<div><span>${w.mode === 'waves' ? 'Waves cleared' : 'Win bonus'}</span><span>+${r.bonus}</span></div>` : ''}${r.jobs.map((j) => `<div><span>${esc(jobText(j))}</span><span>+${j.pay}</span></div>`).join('')}${r.up ? `<div><span>Reached rank ${r.up}</span><span>+${r.upPay}</span></div>` : ''}<div class="sum"><span>Scrap</span><span>+${r.total}</span></div><div><span>Accuracy</span><span>${acc}%</span></div>${line}<div class="rank"><b>Rank ${k.rank}</b><span class="bar" style="flex:1"><i style="width:${(k.have / k.need) * 100}%"></i></span></div></div></div>
  <div class="acts"><button class="btn main" data-do="again">Play again</button><button class="btn" data-do="setup">Change setup</button><button class="btn" data-do="hangar">Hangar</button><button class="btn" data-do="home" data-back>Home</button></div></div></div>`, { again: () => app.start(), setup: () => { app.quit(true); match(); }, hangar: () => { app.quit(true); hangar(); }, home: () => app.quit() });
}
