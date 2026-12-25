import { UPGRADES, MAX_LEVEL, upgradeCost, MONSTERS, JAWS, MUTATIONS, ARENAS, DIFFICULTIES, COLORS, SIZE_AT, MAX_SIZE, monsterById, jawsById, skillPay } from './data.js';
import { save, store, levelOf } from './save.js';
import { icon } from './icons.js';
import { THEMES, ground, manhole } from './scene.js';
import { dummy, portrait } from './art.js';
import { play as sfx, levels } from './audio.js';

const $ = id => document.getElementById(id), fmt = n => Math.round(n).toLocaleString('en');
const TABS = [['match', 'Match', 'flag'], ['ups', 'Upgrades', 'up'], ['monsters', 'Monsters', 'monster'], ['teeth', 'Teeth', 'tooth']];
let tab = 'match', acts = {};

export const statsOf = () => { const m = monsterById(save.monster), u = save.upgrades, by = id => 1 + UPGRADES.find(x => x.id === id).per * u[id]; return { hp: Math.round(m.hp * by('hide')), dmg: Math.round(m.dmg * by('strength')), speed: Math.round(m.speed * by('legs')) }; };
const statRow = s => `<div class="stats"><span>${icon('heart')}<span class="num" aria-label="Health ${s.hp}">${s.hp}</span></span><span>${icon('fist')}<span class="num" aria-label="Bite ${s.dmg}">${s.dmg}</span></span><span>${icon('speed')}<span class="num" aria-label="Speed ${s.speed}">${s.speed}</span></span></div>`;
export const affordable = () => UPGRADES.filter(u => save.upgrades[u.id] < MAX_LEVEL && upgradeCost(save.upgrades[u.id]) <= save.bones).length;

export function initUI(hooks) {
  acts = hooks;
  document.querySelector('[data-do=help]').innerHTML = icon('help'); document.querySelector('[data-do=settings]').innerHTML = icon('gear'); $('pauseBtn').innerHTML = icon('pause'); $('biteIcon').innerHTML = icon('tooth');
  $('pauseBtn').onclick = hooks.pause;
  document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) act(b.dataset.do, b.dataset.id, b); });
  $('tabs').addEventListener('keydown', e => { const i = TABS.findIndex(t => t[0] === tab), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { act('tab', TABS[(i + d + 4) % 4][0]); $('tabs').querySelector('[aria-selected=true]').focus(); } });
  drawMenu();
}
function act(what, id, el) {
  if (what !== 'buy' && what !== 'own' && what !== 'play') sfx('click');
  switch (what) {
    case 'play': return acts.start();
    case 'tab': tab = id; drawMenu(); $('body').scrollTop = 0; return;
    case 'level': save.difficulty = id; break;
    case 'arena': save.arena = id; break;
    case 'color': save.color = id; break;
    case 'buy': { const cost = upgradeCost(save.upgrades[id]); if (save.upgrades[id] >= MAX_LEVEL) return; if (cost > save.bones) return sfx('no'); save.bones -= cost; save.upgrades[id]++; sfx('buy'); store(); drawMenu(); $('body').querySelector(`[data-id=${id}]`)?.focus({ preventScroll: true }); $('body').querySelector(`[data-row=${id}]`)?.classList.add('pop'); return; }
    case 'own': { const [list, key, wear] = el.dataset.kind === 'jaw' ? [JAWS, 'jaws', 'teeth'] : [MONSTERS, 'monsters', 'monster'], it = list.find(x => x.id === id);
      if (!save[key].includes(id)) { if (it.price > save.genes) return sfx('no'); save.genes -= it.price; save[key].push(id); sfx('buy'); } else sfx('click'); save[wear] = id; break; }
    case 'help': return help();
    case 'settings': return settings();
    case 'close': return closeVeil();
    case 'resume': return acts.pause();
    case 'menu': closeVeil(); return acts.menu();
    case 'again': closeVeil(); return acts.start();
    case 'spend': closeVeil(); tab = 'ups'; return acts.menu();
    case 'pick': return acts.pick(+id);
    case 'set': save[id] = !save[id]; store(); levels({ sound: save.sound, music: save.music }); acts.settings(); el.setAttribute('aria-checked', save[id]); return;
  }
  store(); drawMenu();
}

/* ---------- Menu ---------- */
export function drawMenu() {
  const m = monsterById(save.monster), d = DIFFICULTIES.find(x => x.id === save.difficulty), a = ARENAS.find(x => x.id === save.arena);
  $('wallet').innerHTML = [['bones', 'bone', 'Bones'], ['genes', 'gene', 'Genes'], ['crowns', 'crown', 'Crowns']].map(([k, i, l]) => `<div class="coin c-${k}" title="${l}" aria-label="${l}: ${save[k]}">${icon(i)}${fmt(save[k])}</div>`).join('');
  $('who').innerHTML = `<h2>${m.name}</h2><p>${m.trait}. ${jawsById(save.teeth).name}.</p>${statRow(statsOf())}`;
  $('swatches').innerHTML = COLORS.map((c, i) => `<button data-do="color" data-id="${c}" aria-pressed="${c === save.color}" aria-label="Color ${i + 1}"><i style="--c:${c}"></i></button>`).join('');
  $('play').innerHTML = `<b>Play</b><span>${a.name}, ${d.name.toLowerCase()}</span>`;
  const news = { ups: affordable() > 0, monsters: MONSTERS.some(x => !save.monsters.includes(x.id) && x.price <= save.genes), teeth: JAWS.some(x => !save.jaws.includes(x.id) && x.price <= save.genes) };
  $('tabs').innerHTML = TABS.map(([id, name, i]) => `<button role="tab" data-do="tab" data-id="${id}" aria-selected="${id === tab}" tabindex="${id === tab ? 0 : -1}">${icon(i)}${name}${news[id] ? '<em title="You can afford something"></em>' : ''}</button>`).join('');
  const top = $('body').scrollTop; $('body').innerHTML = VIEWS[tab](); $('body').scrollTop = top;
  requestAnimationFrame(paint);
}
const starRow = n => `<span class="stars" role="img" aria-label="${n} of 3 stars">${'★'.repeat(n)}${'☆'.repeat(3 - n)}</span>`;
const VIEWS = {
  match() {
    const d = DIFFICULTIES.find(x => x.id === save.difficulty);
    return `<h3>Difficulty</h3><div class="levels">${DIFFICULTIES.map(x => `<button data-do="level" data-id="${x.id}" aria-pressed="${x.id === save.difficulty}">${x.name}${starRow(save.stars[levelOf({ difficulty: x.id })] || 0)}</button>`).join('')}</div>
      ${d.skill == null ? `<div class="say">${d.text} <b>Pays ×${skillPay(save.rating).toFixed(2)} now</b></div><div class="form" role="img" aria-label="Current level ${Math.round(save.rating * 100)} out of 100"><i style="left:${save.rating * 100}%"></i><span>Easy</span><span>Elite</span></div>` : `<div class="say">${d.text} <b>Pays ×${d.pay}</b></div>`}
      <p class="hint goal">Reach the last 15 for one star, the last 5 for two, or win for three.</p>
      <h3 style="margin-top:14px">Arena</h3><div class="arenas">${ARENAS.map(a => { const shut = a.crowns > save.crowns; return `<button class="arena" data-do="arena" data-id="${a.id}" aria-pressed="${a.id === save.arena}" ${shut ? 'disabled' : ''}><canvas data-arena="${a.id}"></canvas>${shut ? `<span class="need">${icon('crown')}${a.crowns} ${a.crowns === 1 ? 'win' : 'wins'}</span>` : ''}<div><b>${a.name}</b><small>${a.text} Pays ×${a.pay}</small></div></button>`; }).join('')}</div>`;
  },
  ups: () => `<p class="hint">Kept for every match, on every monster. Paid for in bones.</p><div class="ups">${UPGRADES.map(u => {
    const l = save.upgrades[u.id], full = l >= MAX_LEVEL, cost = upgradeCost(l), poor = cost > save.bones;
    return `<div class="up" data-row="${u.id}"><div class="dia"><span>${icon(u.icon)}</span></div><div><b>${u.name}${l ? `<em>${u.show(u.per * l)}</em>` : ''}</b><small>${u.what}</small><div class="pips" role="img" aria-label="Level ${l} of ${MAX_LEVEL}">${Array.from({ length: MAX_LEVEL }, (_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</div></div>
      ${full ? '<span class="buy done">Full</span>' : `<button class="buy" data-do="buy" data-id="${u.id}" aria-disabled="${poor}" aria-label="Upgrade ${u.name} for ${cost} bones">${icon('bone')}${fmt(cost)}</button>`}</div>`; }).join('')}</div>`,
  monsters: () => `<p class="hint">Genes come from fallen rivals, glowing zombies, lab fridges and good finishes.</p><div class="cards">${MONSTERS.map(m => card(m, 'monster', save.monsters.includes(m.id), save.monster === m.id, `<strong>${m.trait}.</strong> ${m.text}`, statRow(m))).join('')}</div>`,
  teeth: () => `<p class="hint">Any monster can wear any teeth.</p><div class="cards">${JAWS.map(j => card(j, 'jaw', save.jaws.includes(j.id), save.teeth === j.id, j.text, '')).join('')}</div>`,
};
const card = (x, kind, own, on, text, extra) => `<div class="card ${on ? 'on' : ''} ${own ? '' : 'no'}"><canvas data-${kind}="${x.id}"></canvas><b>${x.name}</b><small>${text}</small>${extra}
  ${on ? '<span class="buy done">In use</span>' : `<button class="buy ${own ? 'on' : ''}" data-do="own" data-kind="${kind}" data-id="${x.id}" aria-disabled="${!own && x.price > save.genes}" aria-label="${own ? 'Use' : `Unlock for ${x.price} genes:`} ${x.name}">${own ? 'Use' : icon('gene') + x.price}</button>`}</div>`;
function paint() {
  const g = save.upgrades;
  for (const cv of document.querySelectorAll('[data-monster]')) portrait(cv, dummy(monsterById(cv.dataset.monster), jawsById(save.teeth), save.monsters.includes(cv.dataset.monster) ? save.color : '#6d8f86', g), 116);
  for (const cv of document.querySelectorAll('[data-jaw]')) portrait(cv, dummy(monsterById(save.monster), jawsById(cv.dataset.jaw), save.jaws.includes(cv.dataset.jaw) ? save.color : '#6d8f86', { ...g, teeth: 10 }, { load: 0.1 }), 116);
  for (const cv of document.querySelectorAll('[data-arena]')) {
    const w = cv.clientWidth || 200, h = cv.clientHeight || 76, k = Math.min(devicePixelRatio || 1, 2), s = 0.24, c = cv.getContext('2d'), T = THEMES[cv.dataset.arena]; cv.width = w * k; cv.height = h * k;
    c.setTransform(k * s, 0, 0, k * s, (w * 0.36 - 1500 * s) * k, (h / 2 - 1500 * s) * k); ground(c, T, 1500 - w / s, 1500 - h / s, 1500 + w / s, 1500 + h / s, 0.5, { parks: [{ x: 1650, y: 1290, w: 420, h: 110 }], lots: [] });
    manhole(c, 1760, 1680, 44, T); c.fillStyle = T.side; c.fillRect(1866, 1644, 180, 90); c.fillStyle = T.wall; c.fillRect(1866, 1636, 180, 84); c.fillStyle = T.floors[0]; c.fillRect(1880, 1650, 152, 56);
  }
}

/* ---------- Dialogs ---------- */
export function closeVeil() { $('veil').hidden = true; $('veil').innerHTML = ''; }
export const veilOpen = () => !$('veil').hidden;
function show(html, cls = '') { $('veil').innerHTML = `<div class="sign ${cls}" role="dialog" aria-modal="true"><div>${html}</div></div>`; $('veil').hidden = false; $('veil').querySelector('.btn.go, .btn')?.focus({ preventScroll: true }); }
const toggles = () => [['sound', 'Sound'], ['music', 'Music'], ['shake', 'Screen shake']].map(([k, n]) => `<button class="toggle" role="switch" data-do="set" data-id="${k}" aria-checked="${save[k]}">${n}<i></i></button>`).join('');
function settings() { show(`<h2>Settings</h2>${toggles()}<div class="acts"><button class="btn go" data-do="close">Done</button></div>`); }
export function pauseSign() { show(`<h2>Paused</h2>${toggles()}<div class="acts"><button class="btn go" data-do="resume">Keep playing</button><button class="btn" data-do="menu">Leave match</button></div>`); }
export function help(first) {
  const t = document.body.classList.contains('touch'), li = (i, b, s) => `<li><div class="dia"><span>${icon(i)}</span></div><div><b>${b}</b>${s}</div></li>`;
  show(`<h2>How to play</h2><ul class="how">${li('speed', 'Move', t ? 'Drag anywhere on the left.' : 'Point the mouse where you want to go, or use WASD.')}${li('tooth', 'Bite', `${t ? 'Tap the bite button' : 'Click, or press Space,'} to lunge. Your jaws are ready when they turn red. Biting from behind hurts more.`)}${li('zombie', 'Eat and grow', 'Get close to zombies and your tongues do the rest. Every few sizes you pick a mutation.')}${li('wall', 'Smash', 'A green edge means you are big enough to break it. Red means grow first.')}${li('timer', 'Stay in the light', 'The dark closes in slowly and hurts. The last monster alive wins.')}</ul><div class="acts"><button class="btn go" data-do="${first ? 'again' : 'close'}">${first ? 'Start eating' : 'Got it'}</button></div>`);
}
export function results(p, pay, info) {
  const won = p.place === 1, n = affordable(), row = (l, v, i = '', c = '') => `<li class="${c}">${l}<b>${v}${i ? icon(i) : ''}</b></li>`;
  const why = won ? 'The whole city is yours.' : p.killer ? `${p.killer.name} got you.` : 'The dark got you.';
  show(`<div class="place"><b>${ord(p.place)}</b><span>${won ? 'Last one standing' : 'of 50'}</span>${info.stars ? starRow(info.stars) : ''}</div><p>${why}${info.best ? ' Your best finish yet.' : ''}</p>
    <ul class="rows">${row('Rivals eaten', p.kills)}${row('Zombies eaten', p.zombies)}${row('Things smashed', p.wrecked)}${row('Biggest size', p.size)}${row('Bones found', fmt(pay.found))}${row(`Finishing ${ord(p.place)}`, '+' + fmt(pay.placing))}${pay.genes + pay.geneBonus ? row('Genes', '+' + (pay.genes + pay.geneBonus), 'gene') : ''}${pay.crown ? row('Win', '+1', 'crown') : ''}${row('Bones earned', fmt(pay.bones), 'bone', 'sum')}</ul>
    ${info.opened ? `<p><b>${info.opened} is now open.</b></p>` : ''}<div class="acts"><button class="btn go" data-do="again">Play again</button>${n ? `<button class="btn alt" data-do="spend">Spend bones</button>` : ''}<button class="btn alt" data-do="menu">Menu</button></div>`, won ? 'win' : '');
}
export const ord = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

/* ---------- In the match ---------- */
const shown = {}; const put = (id, key, html) => { if (shown[id] !== key) { shown[id] = key; $(id).innerHTML = html ?? key; } };
const BUFF = { rage: ['rage', 'Rage', '#c81e2b'], rush: ['rush', 'Rush', '#b86a00'], shell: ['shell', 'Iron hide', '#2f62a8'] };
export function resetHud() { for (const k in shown) delete shown[k]; $('feed').innerHTML = ''; $('offer').hidden = true; }
export function hud(m, match, warn) {
  put('tally', `${Math.round(m.bones)}|${match.alive}|${m.kills}|${m.genes}`, `<span class="c-bones" aria-label="Bones">${icon('bone')}${fmt(m.bones)}</span><span aria-label="Monsters left">${icon('monster')}${match.alive}</span><span aria-label="Your kills">${icon('skull')}${m.kills}</span>${m.genes ? `<span class="c-genes" aria-label="Genes">${icon('gene')}${m.genes}</span>` : ''}`);
  put('notice', warn.text); $('notice').classList.toggle('bad', !!warn.bad);
  put('sizeNum', m.size, `<span>${m.size}</span>`); const a = SIZE_AT[m.size], b = SIZE_AT[m.size + 1] || a;
  const f = m.size >= MAX_SIZE ? 1 : (m.mass - a) / (b - a), q = Math.round(f * 100); if (shown.bar !== q) { shown.bar = q; $('sizeBar').style.transform = `scaleX(${f})`; }
  put('sizeText', m.size >= MAX_SIZE ? 'Full size' : `${Math.ceil(b - m.mass)} meat to size ${m.size + 1}`);
  const bs = Object.keys(BUFF).filter(k => m.buffs[k] > 0); put('buffs', bs.map(k => k + Math.ceil(m.buffs[k])).join(), bs.map(k => `<span style="--b:${BUFF[k][2]}">${icon(BUFF[k][0])}${BUFF[k][1]} ${Math.ceil(m.buffs[k])}</span>`).join(''));
  const l = Math.round(m.load * 25); if (shown.load !== l) { shown.load = l; $('biteRing').style.strokeDasharray = `${l * 4} 100`; $('bite').classList.toggle('ready', m.load >= 1); }
  const o = m.alive && m.offers[0], key = o ? o.join() + m.offers.length : ''; if (shown.offer !== key) { shown.offer = key; $('offer').hidden = !o; if (o) $('offer').innerHTML = o.map((id, i) => { const u = MUTATIONS.find(x => x.id === id); return `<button data-do="pick" data-id="${i}">${icon(u.icon)}<span><b>${u.name}</b><small>${u.text}</small></span><kbd>${i + 1}</kbd></button>`; }).join(''); }
}
export function feed(html, me) { const li = document.createElement('li'); li.textContent = html; if (me) li.className = 'me'; $('feed').prepend(li); while ($('feed').children.length > 3) $('feed').lastChild.remove(); setTimeout(() => li.remove(), 4200); }
