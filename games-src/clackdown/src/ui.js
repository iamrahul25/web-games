// HTML for every screen. Returns strings; main.js owns state and events.
import { CATEGORIES, TABS, TOTAL_ITEMS, item, listOf } from './catalog.js';
import { CHAPTERS, LEVELS } from './content.js';
import { MISSIONS, TROPHIES, rankOf, totalStars, ownedCount, unlockedLevel, nextLevel, liveStreak, dayKey, weakKeys, canAfford, isOn, isOwned, missing, priceOf } from './save.js';

export const $ = (s, r = document) => r.querySelector(s);
const n = (x) => Math.round(x).toLocaleString('en-US');
export const coin = (x) => `<span class="coin">${n(x)}</span>`;
const wallet = (s) => coin(s.coins);
const starRow = (k) => `<span class="stars" aria-label="${k} of 3 stars">${[1, 2, 3].map(i => (i <= k ? '<i>★</i>' : '★')).join('')}</span>`;

export const COMMANDS = [
  ['PLAY', 'levels'], ['RUSH', 'rush'], ['CRUSH', 'crush'], ['DAILY', 'daily'], ['ZEN', 'zen'], ['TUNE', 'drill'], ['SHOP', 'shop'], ['GOALS', 'goals'], ['OPTIONS', 'options'],
];
export function menu(s) {
  const lv = LEVELS[nextLevel(s) - 1], today = s.daily.last === dayKey(), st = liveStreak(s), weak = weakKeys(s), r = rankOf(s.xp);
  const sub = {
    PLAY: `Level ${lv.id}: ${lv.name}. ${totalStars(s)} of ${LEVELS.length * 3} stars`, RUSH: s.best.rush ? `60 seconds. Your best is ${s.best.rush} words` : '60 seconds, as many words as you can', CRUSH: s.best.crush ? `Hold up the press. Your best is ${s.best.crush} words` : 'Type fast enough to hold up the press',
    DAILY: today ? `Done for today${s.best.daily ? `. Best score ${n(s.best.daily)}` : ''}` : st ? `Day ${st + 1} of your streak is waiting` : 'One set of words a day, same for everyone', ZEN: 'Slow sentences. No score, no clock', TUNE: weak.length ? `Practice ${weak.join(', ')}, your slippery keys` : 'Finds your weak keys and drills them',
    SHOP: `${ownedCount(s)} of ${TOTAL_ITEMS} collected`, GOALS: `${s.missions.length} missions, ${Object.keys(s.trophies).length} of ${TROPHIES.length} trophies`, OPTIONS: 'Sound, music, pace, motion',
  };
  return `<nav class="menu" aria-label="Main menu">${COMMANDS.map(([c]) => `<button class="cmd" data-act="cmd" data-cmd="${c}" aria-label="${c[0]}${c.slice(1).toLowerCase()}. ${sub[c]}"><b><i>${c[0]}</i>${c.slice(1)}</b><span>${sub[c]}</span></button>`).join('')}</nav>
  <div class="corner">${wallet(s)}<div>Rank ${r.n}, ${r.name}</div><div class="xp"><i style="width:${r.part * 100}%"></i></div></div>
  <p class="tip"><span class="kb">Type a word from the list to go there</span><span class="tp">Tap a word to go there</span></p>`;
}
const head = (t, s) => `<header><h2>${t}</h2>${wallet(s)}</header>`;
const back = '<button class="btn alt" data-act="menu">Back<small>Esc</small></button>';

export function levels(s, sel) {
  return `<section class="sheet" aria-label="Levels">${head('Levels', s)}<div class="scroll">${CHAPTERS.map((c, ci) => `<h3 class="chap">${ci + 1}. ${c.name}</h3>${LEVELS.filter(l => l.chapter === ci).map(l => {
    const open = unlockedLevel(s, l.id);
    return `<button class="row ${l.boss ? 'boss' : ''}" data-act="level" data-id="${l.id}" aria-selected="${l.id === sel}" ${open ? '' : 'disabled'}><strong>${l.name}</strong><p>${open ? l.blurb : 'Clear the level before it'}</p><span class="side">${starRow(s.stars[l.id] || 0)}</span></button>`;
  }).join('')}`).join('')}</div><footer><button class="btn" data-act="go">Start<small>Enter</small></button>${back}</footer></section>`;
}
const swatch = (cat, i) => cat === 'board' ? [...(i.caps || [i.cap, i.alt || i.cap]), i.body] : [i.stages[0][0], i.stages[0][2], i.accent, i.stages[4][1]];
function scene(set) { // a set in miniature: its world, its letters, its keys
  const w = item('world', set.look.world), b = item('board', set.look.board), [bg, glow, ink] = w.stages[0], keys = b.caps || [b.cap, b.cap, b.alt || b.cap, b.cap];
  return `<span class="sws scene" style="background:radial-gradient(circle at 50% 35%, ${glow}, ${bg});color:${ink};font-family:'${set.look.type}'">${set.words[0][0]}<span style="background:${b.body}">${keys.map(c => `<i style="background:${c}"></i>`).join('')}</span></span>`;
}
const parts = (s, set) => `<span class="parts">${CATEGORIES.map(c => { const own = s.owned[c.id].includes(set.look[c.id]); return `<span class="${own ? 'has' : ''}"><small>${c.one}</small>${item(c.id, set.look[c.id]).name}${own ? '<b aria-label="owned">✓</b>' : ''}</span>`; }).join('')}</span>`;
const thumb = (cat, i, n) => cat === 'set' ? scene(i) : cat === 'board' || cat === 'world' ? `<span class="sws">${swatch(cat, i).map(c => `<i style="background:${c}"></i>`).join('')}</span>` : cat === 'type' ? `<span class="sws face" style="font-family:'${i.id}'">RG</span>` : `<canvas class="sws th" width="88" height="68" data-cat="${cat}" data-id="${i.id}" data-n="${n}"></canvas>`;
export function previewStatus(s, cat, id) { return [listOf(cat).find(i => i.id === id).name, isOn(s, cat, id) ? 'In use' : isOwned(s, cat, id) ? 'Yours' : `${n(priceOf(s, cat, id))} coins`]; }
export function shop(s, cat, sel, auto = true) {
  const list = listOf(cat), set = cat === 'set', cost = priceOf(s, cat, sel), own = isOwned(s, cat, sel), on = isOn(s, cat, sel), short = canAfford(s, cost) ? 0 : cost - s.coins, left = missing(s, cat, sel).length;
  const buy = set && left < 5 ? `Buy the last ${left > 1 ? left + ' pieces' : 'piece'} for ${n(cost)}` : `Buy ${set ? 'set ' : ''}for ${n(cost)}`;
  return `<section class="sheet" aria-label="Shop">${head('Shop', s)}<div class="tabs" role="tablist">${TABS.map(c => `<button role="tab" data-act="tab" data-cat="${c.id}" aria-selected="${c.id === cat}">${c.name}</button>`).join('')}</div>
  <div class="scroll" role="listbox" aria-label="${TABS.find(c => c.id === cat).name}">${list.map((i, k) => { const o = isOwned(s, cat, i.id), p = priceOf(s, cat, i.id);
    return `<button class="row sw ${!o && !canAfford(s, p) ? 'poor' : ''}" role="option" data-act="pick" data-id="${i.id}" aria-selected="${i.id === sel}">${thumb(cat, i, k)}<strong>${i.name}</strong><p>${i.blurb}</p><span class="side">${isOn(s, cat, i.id) ? '<span class="tag">In use</span>' : o ? '<span class="tag own">Owned</span>' : coin(p)}</span>${set && i.id === sel ? parts(s, i) : ''}</button>`; }).join('')}</div>
  <footer>${on ? '<button class="btn" disabled>In use</button>' : own ? `<button class="btn" data-act="buy">Use this${set ? ' set' : ''}<small>Enter</small></button>` : short > 0 ? `<button class="btn" disabled>${n(short)} coins to go</button>` : `<button class="btn" data-act="buy">${buy}<small>Enter</small></button>`}${back}</footer></section>
  <aside class="deck" aria-label="Live preview"><div class="now"><strong>${previewStatus(s, cat, sel)[0]}</strong><span>${previewStatus(s, cat, sel)[1]}</span></div>
  <label class="heat"><span>Heat</span><input type="range" min="0" max="100" value="0" data-heat aria-label="Preview heat"><output>x0</output></label>
  <button class="btn" data-act="smash">Smash</button><button class="btn alt" data-act="auto" aria-pressed="${auto}">Auto ${auto ? 'on' : 'off'}</button>
  <i class="br"></i><p>Type or tap the keys, hit a letter, or drag to look around</p></aside>`;
}
export function goals(s) {
  const bar = (v) => `<div class="bar"><i style="width:${Math.min(100, v * 100)}%"></i></div>`;
  return `<section class="sheet" aria-label="Goals">${head('Goals', s)}<div class="scroll" tabindex="0"><h3 class="chap">Missions</h3>${s.missions.map(m => `<div class="row"><strong>${MISSIONS[m.kind].text(m.goal)}</strong><p>${n(m.have)} of ${n(m.goal)}</p><span class="side">${coin(m.reward)}</span>${bar(m.have / m.goal)}</div>`).join('')}
  <h3 class="chap">Trophies</h3>${TROPHIES.map(t => `<div class="row" ${s.trophies[t.id] ? '' : 'style="opacity:.72"'}><strong>${t.name}</strong><p>${t.text}</p><span class="side">${s.trophies[t.id] ? '<span class="tag">Won</span>' : coin(t.coins)}</span></div>`).join('')}
  <h3 class="chap">Totals</h3><div class="row"><strong>${n(s.stats.words)} words</strong><p>${n(s.stats.hits)} letters, best ${n(s.stats.bestWpm)} WPM, best combo x${n(s.stats.bestCombo)}</p></div></div><footer>${back}</footer></section>`;
}
export function options(s, resume) {
  const g = s.settings, seg = (k, vals) => `<div class="seg">${vals.map(([v, t]) => `<button data-act="set" data-k="${k}" data-v="${v}" aria-pressed="${String(g[k]) === String(v)}">${t}</button>`).join('')}</div>`;
  return `<section class="sheet" aria-label="Options"><header><h2>${resume ? 'Paused' : 'Options'}</h2></header><div class="scroll">
  <div class="set"><label for="sfx">Sound <span>${Math.round(g.sfx * 100)}</span></label><input id="sfx" type="range" min="0" max="100" value="${g.sfx * 100}" data-k="sfx"></div>
  <div class="set"><label for="music">Music <span>${Math.round(g.music * 100)}</span></label><input id="music" type="range" min="0" max="100" value="${g.music * 100}" data-k="music"></div>
  <div class="set"><div class="lab">Pace</div><p>Sets star goals and how fast the press falls.</p>${seg('pace', [['chill', 'Chill'], ['normal', 'Normal'], ['fast', 'Fast']])}</div>
  <div class="set"><div class="lab">Light up the next key</div>${seg('hints', [[true, 'On'], [false, 'Off']])}</div>
  <div class="set"><div class="lab">Calm effects</div><p>Less shaking, no flashes, no slow motion.</p>${seg('calm', [[true, 'On'], [false, 'Off']])}</div></div>
  <footer>${resume ? '<button class="btn" data-act="resume">Resume<small>Esc</small></button><button class="btn alt" data-act="retry">Restart</button><button class="btn alt" data-act="quit">Quit</button>' : back}</footer></section>`;
}
export function hud(ctx, title) {
  return `<div class="hl"><h3>${title}</h3><div class="pips"></div></div><div class="queue ${ctx.press ? 'boxed' : ''}"><div class="n2"></div><div class="n1"></div></div><div class="hr"><div class="num score">0</div><div class="coins"></div></div><button class="pausebtn" data-act="pause">Pause</button>`;
}
export function results(s, sum, out, ctx, title) {
  const head = ctx.mode === 'level' ? (sum.over === 'clear' ? (sum.misses === 0 ? 'FLAWLESS' : 'CLEARED') : 'CRUSHED') : ctx.mode === 'crush' ? 'CRUSHED' : ctx.mode === 'rush' ? 'TIME' : ctx.mode === 'zen' ? 'REST' : 'DONE';
  const worst = Object.entries(sum.keys).filter(([, v]) => v[1]).sort((a, b) => b[1][1] - a[1][1]).slice(0, 3).map(a => a[0]);
  const note = out.newBest ? 'New personal best.' : ctx.mode === 'level' && out.stars > 0 && out.stars < 3 ? (sum.acc < 0.96 ? 'Three stars need 96% accuracy.' : `Three stars need ${Math.ceil(ctx.goal)} WPM.`) : worst.length ? `Slipped on ${worst.join(', ')}. They are glowing below.` : 'Not one slip.';
  const next = ctx.mode === 'level' && out.stars > 0 && ctx.level.id < LEVELS.length;
  return `<section class="res" aria-label="Results"><div><h1>${head}</h1><p class="sub">${title}. ${note}</p>${ctx.mode === 'level' && sum.over === 'clear' ? `<div class="st" aria-label="${out.stars} of 3 stars">${[1, 2, 3].map(i => `<b class="${i <= out.stars ? 'on' : ''}" style="animation-delay:${0.15 + i * 0.22}s">★</b>`).join('')}</div>` : ''}
  <div class="trio"><div><div class="num">${sum.wpm}</div><span>words per minute</span></div><div><div class="num">${Math.round(sum.acc * 100)}%</div><span>accuracy</span></div><div><div class="num">${ctx.mode === 'rush' || ctx.mode === 'crush' ? sum.words : 'x' + sum.combo}</div><span>${ctx.mode === 'rush' || ctx.mode === 'crush' ? 'words' : 'best combo'}</span></div></div>
  <div class="acts">${next ? '<button class="btn" data-act="next">Next level<small>Enter</small></button><button class="btn alt" data-act="retry">Again<small>Tab</small></button>' : '<button class="btn" data-act="retry">Again<small>Enter</small></button>'}<button class="btn alt" data-act="quit">${ctx.mode === 'level' ? 'Levels' : 'Menu'}<small>Esc</small></button></div></div>
  <div class="pay"></div></section>`;
}
