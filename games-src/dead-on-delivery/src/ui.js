// Menus, HUD and pop-ups. Plain DOM, styled like shipping labels.
import { WEAPONS, WMAP, TRACKS, trackCost, UPGRADES, upgradeCost, ROUTES, RARITY, PERKS, PMAP, GOALS, goalReward, dailyReward, rankXp, xpFor, cashScale, computeStats, BOSS_INFO, LOW } from './data.js';
import { OUTFITS } from './courier.js';
import { icon, barcode, logo } from './icons.js';
import { save } from './save.js';
import { play, setVolumes, muffle, initAudio } from './audio.js';
import { fmt, clamp, angDiff } from './util.js';
import { input, isTouch } from './input.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cash = (n) => `${icon('cash', 'cashic')}${fmt(n)}`;
/** Days since 1970, by the player's own clock. */
const today = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const stars = (n, cls = '') => `<span class="stars ${cls}" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map((i) => `<svg viewBox="0 0 24 24" class="${i <= n ? 'on' : ''}"><path d="m12 1.500 3.200 6.700 7.300 1-5.300 5.100 1.300 7.300-6.500-3.500-6.500 3.500 1.300-7.300L1.500 9.200l7.300-1z"/></svg>`).join('')}</span>`;

export class UI {
  constructor(sv, app) {
    this.sv = sv; this.app = app; this.tab = 'route'; this.menu = $('#menu'); this.over = $('#over'); this.hudEl = $('#hud'); this.th = { gun: {}, fit: {} }; this.last = {};
    document.addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (!b) return; initAudio(); this.act(b.dataset.do, b.dataset.v, b); });
    document.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse' && e.target.closest('button') && !e.target.closest('button').contains(e.relatedTarget)) play('hover'); });
    addEventListener('keydown', (e) => { if (this.cards && ['1', '2', '3'].includes(e.key)) this.pickCard(+e.key - 1); if (e.key === 'Enter' && !this.cards) { const b = $('[data-enter]', this.over) || (!app.game && this.tab === 'route' && $('[data-enter]', this.menu)); if (b) b.click(); } if (e.key === 'Escape' && !app.game && this.over.innerHTML) this.closeOver(); });
    this.buildHud(); $$('#touch [data-act]').forEach((b) => { b.innerHTML = icon({ fire: 'bullet', jump: 'up', dash: 'shoe', boot: 'boot', reload: 'reload', swap: 'swap', rush: 'bolt', pause: 'pause' }[b.dataset.act]); });
  }

  // ---------- menu ----------
  showMenu() { this.menu.hidden = false; this.hudEl.hidden = true; $('#touch').hidden = true; this.over.innerHTML = ''; document.body.classList.remove('playing'); this.render(); }
  hideMenu() { this.menu.hidden = true; document.body.classList.add('playing'); }
  render() {
    const s = this.sv, claim = GOALS.some((g) => this.goalReady(g)), daily = s.daily.day !== today(), nw = this.newGun(), need = rankXp(s.rank);
    this.menu.innerHTML = `
<header class="top"><button class="rank" data-do="tab" data-v="goals" aria-label="Rank ${s.rank}"><b>${s.rank}</b><span class="rbar"><i style="width:${s.rxp / need * 100}%"></i><em>${fmt(s.rxp)} / ${fmt(need)}</em></span></button><div class="pill">${cash(s.cash)}</div></header>
<div class="side">${this.tab === 'route' ? `<button class="tile ${daily ? 'hot' : ''}" data-do="daily">${icon('gift')}<span>Daily parcel</span>${daily ? '<i class="dot"></i>' : ''}</button><button class="tile" data-do="help">${icon('help')}<span>How to play</span></button>` : ''}</div>
${this.tab === 'route' ? this.routePanel() : `<section class="sheet ${this.tab}"><div class="sheethead"><h2>${icon({ guns: 'gun', courier: 'person', goals: 'trophy', set: 'gear' }[this.tab])}${{ guns: 'Weapons', courier: 'Courier', goals: 'Missions', set: 'Settings' }[this.tab]}</h2>${barcode(this.tab)}</div><div class="scroll">${{ guns: () => this.gunsTab(), courier: () => this.courierTab(), goals: () => this.goalsTab(), set: () => this.setTab() }[this.tab]()}</div></section>`}
<nav class="nav">${[['guns', 'gun', 'Weapons', nw], ['courier', 'person', 'Courier', this.canUp()], ['route', 'route', 'Routes', false], ['goals', 'trophy', 'Missions', claim], ['set', 'gear', 'Settings', false]].map(([k, i, n, d]) => `<button data-do="tab" data-v="${k}" class="${k === this.tab ? 'on' : ''} ${k === 'route' ? 'mid' : ''}">${icon(i)}<span>${n}</span>${d ? '<i class="dot"></i>' : ''}</button>`).join('')}</nav>`;
  }
  routePanel() {
    const s = this.sv, r = ROUTES[s.route], open = s.route <= s.cleared, done = s.route < s.cleared; const slot = (i) => { const g = s.slots[i]; return g ? `<button class="slot" data-do="tab" data-v="guns"><b>${i + 1}</b><img alt="" src="${this.th.gun[g] || ''}"><span>${WMAP[g].name}</span></button>` : `<button class="slot empty" data-do="tab" data-v="guns"><b>${i + 1}</b><span>Empty</span></button>`; };
    return `<section class="label"><div class="lhead">${logo()}</div>
<div class="picker"><button data-do="route" data-v="-1" ${s.route ? '' : 'disabled'} aria-label="Previous route">${icon('left')}</button><div class="rname"><small>Route ${s.route + 1} of ${ROUTES.length}</small><b>${esc(r.name)}</b>${stars(s.stars[s.route + 1] || 0)}</div><button data-do="route" data-v="1" ${s.route < ROUTES.length - 1 ? '' : 'disabled'} aria-label="Next route">${icon('right')}</button></div>
<div class="stops">${ROUTES.map((q, i) => `<button data-do="goto" data-v="${i}" class="${i === s.route ? 'on' : ''} ${i < s.cleared ? 'done' : i > s.cleared ? 'locked' : ''}" aria-label="${q.name}">${i < s.cleared ? icon('check') : i > s.cleared ? icon('lock') : i + 1}</button>`).join('')}</div>
<p class="line">${esc(r.line)}</p>
<div class="stats"><div><small>${s.over[s.route] ? 'Overtime' : 'Best wave'}</small><b>${s.over[s.route] ? `+${s.over[s.route]}` : `${s.best[s.route]}/${r.waves}`}</b></div><div><small>Boss</small><b class="bn">${done || s.best[s.route] ? BOSS_INFO[r.boss].name : '???'}</b></div><div><small>Tips</small><b>x${cashScale(s.route)}</b></div></div>
<div class="slots">${slot(0)}${slot(1)}</div>
<button class="go" ${open ? 'data-do="play" data-enter' : 'disabled'}>${open ? 'PLAY' : `${icon('lock')} Clear ${ROUTES[s.cleared]?.name ?? ''}`}</button></section>`;
  }
  canUp() { return UPGRADES.some((u) => (this.sv.upgrades[u.id] || 0) < u.max && upgradeCost(u, this.sv.upgrades[u.id] || 0) <= this.sv.cash); }
  newGun() { return WEAPONS.some((w) => !this.sv.guns[w.id] && w.tier <= this.sv.cleared && w.price <= this.sv.cash); }
  gunsTab() {
    const s = this.sv, score = (w) => (s.slots.includes(w.id) ? 0 : w.tier > s.cleared ? 300 + w.tier : (s.guns[w.id] ? 200 : 100) - w.tier); if (!this.order) this.order = [...WEAPONS].sort((a, b) => score(a) - score(b)); return `<div class="glist">${this.order.map((w) => {
      const own = s.guns[w.id], lock = !own && w.tier > s.cleared; const ups = own || {}; const val = (t) => ({ dmg: fmt(w.dmg * (1 + 0.18 * (ups.dmg || 0))), rate: `${(w.rate * (w.burst || 1) * (1 + 0.05 * (ups.rate || 0))).toFixed(1)}/s`, mag: Math.round(w.mag * (1 + 0.12 * (ups.mag || 0))), reload: `${(w.reload / (1 + 0.07 * (ups.reload || 0))).toFixed(1)}s` }[t]);
      return `<article class="gun ${own ? 'own' : ''} ${lock ? 'locked' : ''} ${s.slots.includes(w.id) ? 'eq' : ''}"><img alt="" data-gun="${w.id}" src="${this.th.gun[w.id] || ''}"><div class="ginfo"><h3>${w.name}</h3><p>${w.line}</p></div><div class="gact">${own ? [0, 1].map((i) => `<button class="mini ${s.slots[i] === w.id ? 'on' : ''}" data-do="slot" data-v="${i}:${w.id}">Slot ${i + 1}</button>`).join('') : lock ? `<span class="lk">${icon('lock')}Clear ${ROUTES[w.tier - 1].name}</span>` : `<button class="buy" data-do="buygun" data-v="${w.id}" ${w.price > s.cash ? 'data-poor' : ''}>${cash(w.price)}</button>`}</div>
<div class="gst">${TRACKS.map((t) => { const l = ups[t.id] || 0, c = trackCost(w, t, l), mx = l >= t.max; return own ? `<button class="trk" data-do="track" data-v="${w.id}:${t.id}" ${mx ? 'disabled' : c > s.cash ? 'data-poor' : ''}><span>${t.name}<b>${val(t.id)}${w.pellets > 1 && t.id === 'dmg' ? `<i>x${w.pellets}</i>` : ''}</b></span><em><i style="width:${l / t.max * 100}%"></i></em><span class="cst">${mx ? 'Maxed' : cash(c)}</span></button>` : `<div class="trk ro"><span>${t.name}<b>${val(t.id)}${w.pellets > 1 && t.id === 'dmg' ? `<i>x${w.pellets}</i>` : ''}</b></span></div>`; }).join('')}</div></article>`; }).join('')}</div>`;
  }
  courierTab() {
    const s = this.sv, st = computeStats({ upgrades: s.upgrades, outfit: OUTFITS.find((o) => o.id === s.outfit)?.mod, rank: s.rank });
    return `<div class="quick"><span>${icon('heart')}${st.hp}</span><span>${icon('fist')}${Math.round(st.dmg * 100)}%</span><span>${icon('shoe')}${Math.round(st.speed * 100)}%</span><span>${icon('eye')}${Math.round(st.crit * 100)}%</span><span>${icon('cash')}${Math.round(st.tips * 100)}%</span></div>
<h4>Training</h4><div class="ups">${UPGRADES.map((u) => { const l = s.upgrades[u.id] || 0, c = upgradeCost(u, l), mx = l >= u.max; return `<button class="up" data-do="up" data-v="${u.id}" ${mx ? 'disabled' : c > s.cash ? 'data-poor' : ''}>${icon(u.icon)}<span><b>${u.name}</b><small>${u.desc}</small><em><i style="width:${l / u.max * 100}%"></i></em></span><strong>${mx ? 'Max' : cash(c)}</strong></button>`; }).join('')}</div>
<h4>Uniforms</h4><div class="fits">${OUTFITS.map((o) => { const own = s.outfits.includes(o.id), on = s.outfit === o.id; return `<button class="fit ${on ? 'on' : ''} ${own ? 'own' : ''}" data-do="fit" data-v="${o.id}" ${!own && o.price > s.cash ? 'data-poor' : ''}><img alt="" data-fit="${o.id}" src="${this.th.fit[o.id] || ''}"><b>${o.name}</b><small>${o.bonus}</small><strong>${on ? 'Wearing' : own ? 'Wear' : cash(o.price)}</strong></button>`; }).join('')}</div>`;
  }
  goalStep(g) { return this.sv.claimed[g.id] || 0; }
  goalReady(g) { const k = this.goalStep(g); return k < g.steps.length && (this.sv.stats[g.id] || 0) >= g.steps[k]; }
  goalsTab() { const s = this.sv; return `<div class="goals">${[...GOALS].sort((a, b) => this.goalReady(b) - this.goalReady(a)).map((g) => { const k = this.goalStep(g), mx = k >= g.steps.length, n = s.stats[g.id] || 0, t = g.steps[Math.min(k, g.steps.length - 1)], rd = this.goalReady(g); return `<div class="goal ${rd ? 'ready' : ''}">${icon(g.icon)}<div><b>${g.name}<span class="pips">${g.steps.map((_, i) => `<i class="${i < k ? 'on' : ''}"></i>`).join('')}</span></b><small>${fmt(t)} ${g.unit}</small><em><i style="width:${clamp(n / t, 0, 1) * 100}%"></i><u>${fmt(Math.min(n, t))} / ${fmt(t)}</u></em></div>${mx ? '<strong>Done</strong>' : `<button class="buy" data-do="claim" data-v="${g.id}" ${rd ? '' : 'disabled'}>${cash(goalReward(k, s.cleared))}</button>`}</div>`; }).join('')}</div>`; }
  setTab() {
    const s = this.sv.set, sl = (k, n, a, b, st) => `<label class="row"><span>${n}</span><input type="range" min="${a}" max="${b}" step="${st}" value="${s[k]}" data-set="${k}"></label>`, tg = (k, n) => `<button class="row tog ${s[k] === false || s[k] === 0 ? '' : 'on'}" data-do="tog" data-v="${k}"><span>${n}</span><i></i></button>`;
    return `<div class="sets">${sl('sfx', 'Sound effects', 0, 1, 0.05)}${sl('music', 'Music', 0, 1, 0.05)}${sl('sens', 'Look sensitivity', 0.3, 2.5, 0.05)}${tg('shake', 'Screen shake')}${tg('numbers', 'Damage numbers')}${tg('invert', 'Invert look')}${isTouch() ? tg('auto', 'Auto-fire on target') : ''}<div class="row"><span>Graphics</span><div class="seg">${['low', 'med', 'high'].map((q) => `<button data-do="qual" data-v="${q}" class="${s.quality === q ? 'on' : ''}">${{ low: 'Fast', med: 'Balanced', high: 'Sharp' }[q]}</button>`).join('')}</div></div></div>`;
  }
  bindSets(root) { $$('[data-set]', root).forEach((r) => r.addEventListener('input', () => { this.sv.set[r.dataset.set] = +r.value; setVolumes(this.sv.set.sfx, this.sv.set.music); save(); })); }

  spend(n, el) { if (this.sv.cash < n) { play('nope'); el?.classList.remove('no'); void el?.offsetWidth; el?.classList.add('no'); return false; } this.sv.cash -= n; play('buy'); return true; }
  keepScroll(fn) { const y = $('.scroll', this.menu)?.scrollTop || 0; fn(); const e = $('.scroll', this.menu); if (e) e.scrollTop = y; if (this.tab === 'set') this.bindSets(this.menu); }
  act(a, v, el) {
    const s = this.sv, re = () => this.keepScroll(() => this.render());
    if (a === 'tab') { play('click'); this.tab = v; this.order = null; re(); $('.scroll', this.menu)?.scrollTo(0, 0); this.app.view(v); }
    if (a === 'route' || a === 'goto') { const n = a === 'goto' ? +v : s.route + +v; if (n === s.route || !ROUTES[n]) return; play('click'); s.route = n; this.render(); this.app.showRoute(n); save(); }
    if (a === 'play') { play('level'); this.app.play(); }
    if (a === 'buygun') { const w = WMAP[v]; if (this.spend(w.price, el)) { s.guns[v] = {}; if (!s.slots[1]) s.slots[1] = v; else s.slots[0] = v; save(); this.app.equipShow(v); this.toast(`${w.name} equipped`); re(); } }
    if (a === 'slot') { const [i, g] = v.split(':'), k = +i; play('click'); if (s.slots[k] === g) { if (k === 1 || s.slots[1]) { if (k === 0) { s.slots[0] = s.slots[1]; } s.slots[1] = null; } } else { const o = 1 - k; if (s.slots[o] === g) { s.slots[o] = s.slots[k]; } s.slots[k] = g; if (!s.slots[0]) { s.slots[0] = s.slots[1]; s.slots[1] = null; } } save(); this.app.equipShow(g); re(); }
    if (a === 'track') { const [g, t] = v.split(':'), T = TRACKS.find((q) => q.id === t), l = s.guns[g][t] || 0; if (l < T.max && this.spend(trackCost(WMAP[g], T, l), el)) { s.guns[g][t] = l + 1; save(); re(); } }
    if (a === 'up') { const u = UPGRADES.find((q) => q.id === v), l = s.upgrades[v] || 0; if (l < u.max && this.spend(upgradeCost(u, l), el)) { s.upgrades[v] = l + 1; save(); re(); } }
    if (a === 'fit') { const o = OUTFITS.find((q) => q.id === v); if (!s.outfits.includes(v)) { if (!this.spend(o.price, el)) { this.app.dress(v); this.toast(o.line); return; } s.outfits.push(v); play('rare'); } else play('click'); s.outfit = v; save(); this.app.dress(v); this.toast(o.line); re(); }
    if (a === 'claim') { const g = GOALS.find((q) => q.id === v); if (!this.goalReady(g)) return; const r = goalReward(this.goalStep(g), s.cleared); s.claimed[v] = this.goalStep(g) + 1; s.cash += r; play('buy'); save(); this.toast(`+${fmt(r)} tips`); re(); }
    if (a === 'daily') this.daily(); if (a === 'opendaily') this.openDaily(); if (a === 'help') { play('click'); this.help(); } if (a === 'close') { play('click'); this.closeOver(); }
    if (a === 'tog') { play('click'); s.set[v] = typeof s.set[v] === 'number' ? (s.set[v] ? 0 : 1) : s.set[v] === false; save(); if (this.app.game) this.pause(this.app.game); else re(); }
    if (a === 'qual') { play('click'); s.set.quality = v; save(); this.app.quality(v); if (this.app.game) this.pause(this.app.game); else re(); }
    if (a === 'resume') { play('click'); this.over.innerHTML = ''; muffle(false); this.app.game?.resume(); }
    if (a === 'quit') { play('click'); this.app.home(); } if (a === 'retry') { play('level'); this.app.play(); } if (a === 'next') { play('level'); s.route = Math.min(ROUTES.length - 1, s.route + 1); save(); this.app.play(); } if (a === 'overtime') { play('rush'); this.over.innerHTML = ''; this.app.game.goOvertime(); }
    if (a === 'card') this.pickCard(+v); if (a === 'reroll') { const g = this.app.game; if (g.rerolls > 0) { g.rerolls--; g.pendingPerks++; g.offerPerks(); } }
  }
  toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 1900); }
  closeOver() { this.over.innerHTML = ''; }
  daily() { const s = this.sv; play('click'); if (s.daily.day === today()) { this.toast('Next parcel arrives tomorrow'); return; } this.streak = s.daily.day === today() - 1 ? s.daily.streak + 1 : 1; this.over.innerHTML = `<div class="modal"><div class="dbox" data-do="opendaily" role="button" tabindex="0"><div class="lid"></div><div class="bodyb">${barcode('daily')}</div></div><h2>Daily parcel</h2><p>Day ${this.streak}${this.streak > 1 ? ' in a row' : ''}. Tap to open.</p></div>`; }
  openDaily() { const s = this.sv; if (s.daily.day === today()) return; const r = dailyReward(s.cleared, this.streak - 1); s.daily = { day: today(), streak: this.streak }; s.cash += r; save(); play('tear'); setTimeout(() => play('rare'), 260); $('.dbox', this.over).classList.add('open'); $('.modal h2', this.over).innerHTML = `+${cash(r)}`; $('.modal p', this.over).textContent = this.streak < 7 ? 'Come back tomorrow for a bigger one.' : 'Top streak. Same again tomorrow.'; $('.modal', this.over).insertAdjacentHTML('beforeend', '<button class="go small" data-do="close" data-enter>Nice</button>'); this.keepScroll(() => this.render()); }
  help() { const k = isTouch() ? [['Left thumb', 'Move'], ['Right thumb', 'Look and aim'], ['Boot', 'Kick zombies into each other'], ['Bolt', 'Express mode when full']] : [['W A S D', 'Move'], ['Mouse', 'Aim and shoot'], ['Space', 'Jump, again in mid-air'], ['Shift', 'Dash through anything'], ['Right click or F', 'Boot. Send them flying'], ['R', 'Reload. Tap again in the bright zone'], ['E', 'Express mode when the bolt is full'], ['Q or wheel', 'Swap weapon']]; this.over.innerHTML = `<div class="modal wide"><h2>How to survive a shift</h2><div class="keys">${k.map(([a, b]) => `<div><kbd>${a}</kbd><span>${b}</span></div>`).join('')}</div><ul class="tips"><li>Aim at the ground and fire a big gun to launch yourself.</li><li>Boot a zombie or a tank into the crowd.</li><li>Deliver express orders for a free parcel and a heal.</li><li>Three stars: clear a route without dropping below ${LOW[1] * 100}% health. Two stars: ${LOW[0] * 100}%.</li></ul><button class="go small" data-do="close" data-enter>Got it</button></div>`; }

  // ---------- HUD ----------
  buildHud() {
    this.hudEl.innerHTML = `<div class="hl"><div class="hp">${icon('heart')}<div class="bar"><u></u><i></i><em></em></div></div><div class="xp"><b></b><div class="bar"><i></i></div></div><div class="have"></div></div>
<div class="hc"><div class="wv"><b></b><span><i></i></span><small></small></div><div class="bossb" hidden><b></b><div><u></u><i></i></div></div></div><div class="hr"><div class="pill"></div><div class="fps" hidden></div></div>
<div class="combo" hidden><b></b><small>COMBO</small><i></i></div><div class="cross"><i></i><i></i><i></i><i></i><u></u></div><div class="hm"><i></i><i></i><i></i><i></i></div><div class="rl" hidden><s></s><i></i></div>
<div class="hb"><div class="ab dash">${icon('shoe')}<em></em><kbd>Shift</kbd></div><div class="ab bt">${icon('boot')}<em></em><kbd>F</kbd></div><div class="ab ru">${icon('bolt')}<em></em><kbd>E</kbd></div></div>
<div class="wp"><div class="alt"></div><div class="gn"><img alt=""><span></span></div><div class="am"><b></b><small></small></div></div>
<div class="ord" hidden><div class="ptr">${icon('up')}</div><b></b><small></small></div><div class="dirs"></div><div class="banner"></div><div class="call"></div><div class="tip"></div>`;
    const q = (s) => $(s, this.hudEl); this.h = { hp: q('.hp i'), hpl: q('.hp u'), hpt: q('.hp em'), xp: q('.xp i'), lv: q('.xp b'), have: q('.have'), wv: q('.wv b'), wb: q('.wv i'), wl: q('.wv small'), wvr: q('.wv'), boss: q('.bossb'), bn: q('.bossb b'), bi: q('.bossb i'), bl: q('.bossb u'), cash: q('.hr .pill'), combo: q('.combo'), cn: q('.combo b'), ct: q('.combo i'), cross: q('.cross'), hm: q('.hm'), rl: q('.rl'), rli: q('.rl i'), dash: q('.dash'), dashe: q('.dash em'), bt: q('.bt em'), ru: q('.ru'), rue: q('.ru em'), alt: q('.alt'), gi: q('.gn img'), gn: q('.gn span'), am: q('.am b'), amx: q('.am small'), wp: q('.wp'), ord: q('.ord'), op: q('.ptr'), od: q('.ord b'), ot: q('.ord small'), dirs: q('.dirs'), ban: q('.banner'), call: q('.call'), tip: q('.tip') };
  }
  startHud(G) { this.last = {}; this.bossHp = 1; this.hudEl.hidden = false; $('#touch').hidden = !input.touch && !isTouch(); this.over.innerHTML = ''; this.hudEl.classList.toggle('t', !$('#touch').hidden); this.h.boss.hidden = true; this.h.ban.innerHTML = this.h.call.innerHTML = this.h.tip.innerHTML = this.h.dirs.innerHTML = this.h.have.innerHTML = ''; this.gun(G); }
  set(k, v, fn) { if (this.last[k] !== v) { this.last[k] = v; fn(v); } }
  gun(G) { const g = G.gun, h = this.h; h.gi.src = this.th.gun[g.id] || ''; h.gn.textContent = g.w.name; const o = G.guns[1 - G.gi]; h.alt.innerHTML = o ? `<img alt="" src="${this.th.gun[o.id] || ''}"><kbd>Q</kbd>` : ''; h.wp.classList.remove('sw'); void h.wp.offsetWidth; h.wp.classList.add('sw'); }
  hud(G, dt) {
    const h = this.h, p = G.player, S = G.S, pc = (v) => `${Math.round(clamp(v, 0, 1) * 1000) / 10}%`; if (G.state === 'clear' || G.state === 'dead') return;
    this.set('hp', pc(p.hp / S.hp), (v) => { h.hp.style.width = v; h.hpl.style.width = v; }); this.set('hpt', `${Math.ceil(p.hp)} / ${S.hp}`, (v) => { h.hpt.textContent = v; }); this.set('low', p.hp < S.hp * 0.28, (v) => h.hp.parentElement.classList.toggle('low', v));
    this.set('xp', pc(G.xp / xpFor(G.level)), (v) => { h.xp.style.width = v; }); this.set('lv', G.level, (v) => { h.lv.textContent = v; });
    this.set('wv', G.overtime ? `Overtime ${G.overtime}` : `Wave ${Math.max(1, G.wave)} / ${G.finalWave}`, (v) => { h.wv.textContent = v; }); const left = G.waveOn ? G.left || 0 : 0; this.set('wb', pc(G.waveOn ? 1 - left / (G.total || 1) : 1), (v) => { h.wb.style.width = v; }); this.set('wl', G.waveOn && left ? `${left} left` : '', (v) => { h.wl.textContent = v; });
    this.set('cash', fmt(G.cash), (v) => { h.cash.innerHTML = `${icon('cash', 'cashic')}${v}`; }); const b = G.horde.bossE; if (b) { this.bossHp += (b.hp / b.max - this.bossHp) * Math.min(1, dt * 4); h.bi.style.width = pc(b.hp / b.max); h.bl.style.width = pc(this.bossHp); }
    const cb = G.combo >= 3; this.set('cb', cb, (v) => { h.combo.hidden = !v; }); if (cb) { this.set('cn', G.combo, (v) => { h.cn.textContent = `x${v}`; h.cn.style.fontSize = `${clamp(34 + v * 0.35, 34, 66)}px`; h.cn.classList.remove('p'); void h.cn.offsetWidth; h.cn.classList.add('p'); h.combo.dataset.t = v >= 50 ? 3 : v >= 25 ? 2 : v >= 10 ? 1 : 0; }); h.ct.style.width = pc(G.comboT / 2.6); }
    const g = G.gun; this.set('am', G.rushT > 0 ? '∞' : g.ammo, (v) => { h.am.textContent = v; h.wp.classList.toggle('lowa', typeof v === 'number' && v <= g.mag * 0.25); }); this.set('amx', g.mag, (v) => { h.amx.textContent = `/ ${v}`; }); this.set('bon', g.bonus > 0, (v) => h.wp.classList.toggle('bonus', v));
    this.set('rl', g.rl >= 0, (v) => { h.rl.hidden = !v; h.rl.className = 'rl'; }); if (g.rl >= 0) h.rli.style.left = pc(g.rl);
    const sp = clamp(10 + (g.w.spread || 0) * 190 + G.kick * 150 + Math.hypot(p.vx, p.vz) * 0.4 + (p.grounded ? 0 : 5), 9, 60); this.set('sp', Math.round(sp), (v) => h.cross.style.setProperty('--s', `${v}px`)); this.set('tg', G.onTarget, (v) => h.cross.classList.toggle('tg', v));
    this.set('dn', p.dashN, (v) => { h.dashe.textContent = S.dashes > 1 ? v : ''; }); this.set('dc', p.dashN > 0, (v) => h.dash.classList.toggle('rdy', v)); this.set('bc', p.bootCd <= 0, (v) => h.bt.parentElement.classList.toggle('rdy', v)); this.set('ru', G.rushT > 0 ? Math.round(G.rushT / (6.5 + S.rushTime) * 40) : Math.round(G.rush * 40), (v) => { h.ru.style.setProperty('--p', `${v / 40 * 100}%`); }); this.set('rr', G.rush >= 1 || G.rushT > 0, (v) => { h.ru.classList.toggle('rdy', v); document.body.classList.toggle('rushok', v); });
    const o = G.order; this.set('or', !!o, (v) => { h.ord.hidden = !v; }); if (o) { const c = o.s === 'carry', x = (c ? o.tx : o.x) - p.x, z = (c ? o.tz : o.z) - p.z; h.op.style.transform = `rotate(${-angDiff(p.yaw, Math.atan2(x, z))}rad)`; this.set('od', `${c ? 'Drop-off' : 'Pick up'} ${Math.round(Math.hypot(x, z))}m`, (v) => { h.od.textContent = v; }); this.set('ot', Math.ceil(o.time), (v) => { h.ot.textContent = `${v}s`; h.ord.classList.toggle('late', v < 8); }); h.ord.classList.toggle('c', c); }
    this.set('hv', JSON.stringify(G.perks), () => { h.have.innerHTML = Object.entries(G.perks).map(([k, n]) => `<span class="r${PMAP[k].r}">${icon(PMAP[k].icon)}${n > 1 ? `<b>${n}</b>` : ''}</span>`).join(''); });
  }
  boss(n) { this.bossHp = 1; this.h.boss.hidden = !n; this.h.wvr.hidden = !!n; if (n) this.h.bn.textContent = n; }
  hitmark(head, dead) { const m = this.h.hm; m.className = 'hm'; void m.offsetWidth; m.className = `hm on ${dead ? 'dead' : head ? 'head' : ''}`; }
  reloadHit(ok) { this.h.rl.className = `rl ${ok ? 'ok' : 'bad'}`; }
  cashPop() { const n = performance.now(); if (n - (this.cp || 0) < 90) return; this.cp = n; const c = this.h.cash; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
  hurtDir(a) { const d = document.createElement('i'); d.style.transform = `rotate(${-a}rad)`; this.h.dirs.append(d); setTimeout(() => d.remove(), 700); if (this.h.dirs.children.length > 5) this.h.dirs.firstChild.remove(); }
  pop(el, html, ms, cls = '') { clearTimeout(el._t); el.innerHTML = `<div class="${cls}">${html}</div>`; el._t = setTimeout(() => { el.innerHTML = ''; }, ms); }
  banner(t, c = '#fff', sub = '') { this.pop(this.h.ban, `<b style="color:${c}">${esc(t)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}`, 2300); }
  callout(t, c = '#fff') { this.pop(this.h.call, `<b style="color:${c}">${esc(t)}</b>`, 1100); }
  tip(t) { if (t) this.pop(this.h.tip, esc(t), 4200); }

  // ---------- in-run overlays ----------
  perkCards(G, list) {
    this.cards = list; this.locked = true; muffle(true); this.over.innerHTML = `<div class="perks"><h2>${G.level > 1 ? 'New parcel!' : 'Parcel!'}</h2><p>Pick one to open</p><div class="cards">${list.map((p, i) => `<button class="card r${p.r}" style="--i:${i}" data-do="card" data-v="${i}"><span class="face"><span class="rar">${RARITY[p.r]}</span><span class="cic">${icon(p.icon)}</span><b>${p.name}</b><small>${p.desc}</small><span class="cft">${barcode(p.id, 70, 14)}<em>${(G.perks[p.id] || 0) + 1} / ${p.max}</em></span></span><span class="back">${icon('box')}</span></button>`).join('')}</div>${G.rerolls > 0 ? `<button class="mini rr" data-do="reroll">${icon('reload')} Swap these (${G.rerolls})</button>` : ''}</div>`;
    list.forEach((p, i) => setTimeout(() => { if (this.cards === list) play(p.r > 1 ? 'rare' : 'card'); }, 180 + i * 110)); setTimeout(() => { this.locked = false; }, 520);
  }
  pickCard(i) { if (!this.cards?.[i] || this.locked) return; const p = this.cards[i], els = $$('.card', this.over); this.cards = null; play('tear'); els.forEach((e, j) => e.classList.add(j === i ? 'won' : 'lost')); setTimeout(() => { this.over.innerHTML = ''; muffle(false); this.app.game?.takePerk(p); }, 330); }
  pause(G) { muffle(true); this.over.innerHTML = `<div class="modal wide"><h2>Paused</h2><div class="prow">${Object.entries(G.perks).map(([k, n]) => `<span class="r${PMAP[k].r}" title="${PMAP[k].desc}">${icon(PMAP[k].icon)}${PMAP[k].name}${n > 1 ? ` x${n}` : ''}</span>`).join('') || '<span class="none">No parcels opened yet</span>'}</div>${this.setTab()}<div class="two"><button class="go small alt" data-do="quit">End shift</button><button class="go small" data-do="resume" data-enter>Resume</button></div></div>`; this.bindSets(this.over); }
  results(G, won) {
    this.h.ban.innerHTML = this.h.tip.innerHTML = this.h.call.innerHTML = ''; this.boss(null); muffle(!won); const t = Math.round(G.stat.time), sv = this.sv, nx = won && G.route < ROUTES.length - 1, guns = G.unlocked ? WEAPONS.filter((w) => w.tier === G.route + 1) : [];
    this.over.innerHTML = `<div class="modal wide res ${won ? 'won' : 'lost'}"><div class="stamp">${won ? 'DELIVERED' : 'RETURNED'}</div><h2>${won ? `${esc(G.R.name)} cleared` : G.overtime ? `Overtime: ${G.overtime - 1} ${G.overtime === 2 ? 'wave' : 'waves'} cleared` : `Shift over on wave ${G.wave}`}</h2>${won ? stars(G.stars, 'big') + (G.stars < 3 ? `<p>${G.stars + 1} stars: never drop below ${LOW[G.stars - 1] * 100}% health.</p>` : '') : ''}<div class="rst"><div><small>Zombies</small><b data-n="${G.stat.kills}">0</b></div><div><small>Headshots</small><b data-n="${G.stat.heads}">0</b></div><div><small>Best combo</small><b data-n="${G.bestCombo}">0</b></div><div><small>Orders</small><b data-n="${G.stat.orders}">0</b></div><div><small>Time</small><b>${(t / 60) | 0}:${String(t % 60).padStart(2, '0')}</b></div></div>
<div class="earn">${icon('cash', 'cashic')}<b data-n="${G.earned}">0</b><small>tips${G.bonus ? `, with ${fmt(G.bonus)} route bonus` : ''}</small></div><div class="rk"><b>Rank ${sv.rank}</b><span><i style="width:${sv.rxp / rankXp(sv.rank) * 100}%"></i></span>${G.ranks ? '<em>Rank up!</em>' : ''}</div>
${guns.length ? `<div class="unl"><small>New in the parcel room</small><div>${guns.map((w) => `<figure><img alt="" src="${this.th.gun[w.id] || ''}"><figcaption>${w.name}</figcaption></figure>`).join('')}</div></div>` : ''}
<div class="two"><button class="go small alt" data-do="quit">${this.newGun() || this.canUp() ? 'Spend tips' : 'Menu'}</button>${won ? `<button class="go small ot" data-do="overtime">Overtime</button>${nx ? '<button class="go small" data-do="next" data-enter>Next route</button>' : ''}` : '<button class="go small" data-do="retry" data-enter>Try again</button>'}</div></div>`;
    $$('[data-n]', this.over).forEach((e, i) => { const n = +e.dataset.n, t0 = performance.now() + 250 + i * 90; const f = () => { const k = clamp((performance.now() - t0) / 700, 0, 1); e.textContent = fmt(n * (1 - (1 - k) ** 3)); if (k < 1 && e.isConnected) requestAnimationFrame(f); }; f(); });
  }
  thumb(kind, id, url) { this.th[kind][id] = url; $$(`[data-${kind}="${id}"]`, this.menu).forEach((i) => { i.src = url; }); if (kind === 'gun' && this.tab === 'route' && this.sv.slots.includes(id) && !this.app.game) this.render(); }
}
