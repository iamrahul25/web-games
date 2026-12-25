import * as THREE from 'three';
import { Stage, damp } from './stage.js';
import { Keyboard } from './keyboard.js';
import { Effects, Press } from './fx.js';
import { loadFont, letterMaterial, Word, LIFT, CAP } from './letters.js';
import { Sound } from './audio.js';
import { Run, heatOf } from './game.js';
import { LEVELS, RANDOM, EVERYTHING, deck, zenDeck, drillPool, mulberry } from './content.js';
import { item, SETS, TABS, listOf, partsOf } from './catalog.js';
import * as S from './save.js';
import * as UI from './ui.js';
import { paintThumbs } from './thumbs.js';
import './style.css';

const { $ } = UI, ui = $('#ui'), hud = $('#hud'), pops = $('#pops'), canvas = $('#stage');
const save = S.save;
if (matchMedia('(prefers-reduced-motion: reduce)').matches && !save.seen) save.settings.calm = true;
save.seen = true;
const persist = () => S.box.store(), GS = window.GS || {};

let stage, board, fx, press, glyphs, mats = [], goldMat, nextMat, look = {}, screen = 'boot';
const sound = new Sound();
let word = null;       // the 3D word being typed
let run = null, ctx = null, paused = false, ending = 0;
let demo = null;       // free typing on menus: { next, text, i, twist, bot, quiet, onDone }
let shopCat = 'set', lastSet = 'volt', shopSel = '', levelSel = 1, idle = 0, lastSpoken = '';

// ---------- look ----------
let lookJob = 0;
async function wear(set) {
  const job = ++lookJob, font = await loadFont(set.type); if (job !== lookJob) return false;
  const w = item('world', set.world), fresh = look.world !== set.world || look.type !== set.type;
  look = { ...set }; glyphs = font; glyphs.warm();
  stage.setWorld(w); fx.setWorld(w); board.setSkin(item('board', set.board), w.accent); sound.world = w;
  if (fresh || !mats.length) {
    mats = (w.tints || [null]).map(t => { const m = letterMaterial(stage.core); m.roughness = w.rough ?? 0.55; m.metalness = w.metal || 0; m.userData.tint = t ? new THREE.Color(t) : null; if (w.ice) { m.transparent = true; m.opacity = 0.86; } return m; });
    $('meta[name=theme-color]').content = w.stages[0][0];
  }
  return fresh;
}
function setWord(text, { gold = false, twist = null, instant = false, hold = false } = {}) {
  const w = new Word(glyphs, text, mats, { gold: gold ? goldMat : null, twist });
  w.arrive({ y: 5.4, s: 0.2 }, instant); w.hold = hold; w.group.visible = !hold; w.gold = gold;
  w.focus(0, nextMat); w.onStart = () => fx.part(); w.onLand = () => { fx.sweep(); fx.smoke(new THREE.Vector3(0, 0, -2.4), 4, 0.24, text.length * 0.6); stage.hit(0.05); };
  stage.scene.add(w.group); return w;
}
function dropWord() { if (word) { word.group.removeFromParent(); word = null; } }

// ---------- floating text ----------
const proj = new THREE.Vector3();
function toScreen(p) { proj.copy(p).project(stage.camera); return [(proj.x * 0.5 + 0.5) * innerWidth, (-proj.y * 0.5 + 0.5) * innerHeight]; }
function pop(text, p, cls = '', dur = 620) {
  while (pops.childElementCount > 14) pops.firstChild.remove();
  const [x, y] = toScreen(p), el = document.createElement('div'); el.className = 'pop ' + cls; el.textContent = text; pops.append(el);
  const at = (dy, s) => `translate(${x}px, ${y + dy}px) translate(-50%, -50%) scale(${s})`;
  el.animate([{ transform: at(0, 0.3), opacity: 1 }, { transform: at(-34, 1.25), offset: 0.14 }, { transform: at(-42, 1), offset: 0.3 }, { transform: at(-52, 1), opacity: 1, offset: 0.75 }, { transform: at(-70, 0.9), opacity: 0 }], { duration: dur, easing: 'ease-out' }).onfinish = () => el.remove();
}
let side = 1, lastCall = 0; const keyAt2 = new THREE.Vector3();
function callout(text, cls = '', dur = 640) {
  if (dur === 640 && performance.now() - lastCall < 700) return; lastCall = performance.now() + (dur > 640 ? 250 : 0);
  side = -side; const el = document.createElement('div'); el.className = 'call ' + cls; el.textContent = text; pops.append(el);
  const L = stage.insetNow.left, w = innerWidth - L, end = cls === 'end', r = end ? -4 : side * -4 + (Math.random() - 0.5) * 3;
  const room = (w - 32) / (el.offsetWidth * 1.12); if (room < 1) el.style.fontSize = parseFloat(getComputedStyle(el).fontSize) * room + 'px'; // long shouts shrink to fit a phone
  const roof = toScreen(keyAt2.set(0, LIFT + CAP * 1.05, 0))[1], y = end ? innerHeight * 0.36 : Math.max(el.offsetHeight * 0.6 + 6, roof - el.offsetHeight * 0.5 - el.offsetWidth * 0.05 - 14); // shouts go over the word, never on it
  let x = end ? L + w / 2 : L + w / 2 + side * w * 0.36;
  const at = (s, a) => `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${a}deg) scale(${s})`;
  if (!end) { const hw = el.offsetWidth * 0.56 + 16; x = Math.max(L + hw, Math.min(innerWidth - hw, x)); }
  el.animate([{ transform: at(2.4, r * 2), opacity: 0 }, { transform: at(0.92, r), opacity: 1, offset: 0.12 }, { transform: at(1, r), offset: 0.22 }, { transform: at(1.03, r), opacity: 1, offset: 0.8 }, { transform: at(1.12, r), opacity: 0 }], { duration: dur, easing: 'ease-out' }).onfinish = () => el.remove();
}
const CALLS = { slam: ['SLAM', 'CRACK', 'BOOM', 'CRUNCH', 'WHAM'], blast: ['KABOOM', 'BLAM', 'BOOM'], float: ['WHOA', 'UP UP', 'LIFT'], party: ['POP', 'YAY', 'TA-DA'], freeze: ['BRRR', 'SNAP', 'SHATTER'], overload: ['ZAP', 'BZZT', 'SURGE', 'KZZAP'], twister: ['WHOOSH', 'SPIN'], hole: ['GULP', 'SLURP', 'VWOOP'], fireworks: ['OOOH', 'AAAH', 'BANG'] };
const MILE = { 10: 'WARM', 25: 'HOT', 50: 'BLAZING', 75: 'MOLTEN', 100: 'UNREAL', 150: 'MELTDOWN', 200: 'INHUMAN' };
const pick = (a) => a[Math.floor(Math.random() * a.length)];

// ---------- one letter lands ----------
const keyAt = new THREE.Vector3();
function shoot(target, i, ch, { combo = 0, points = 0, last = false, quiet = false, soft = false, coins = 0, after } = {}) { // soft: only the switch is heard
  board.press(ch, { power: 1 + stage.heat * 0.2 }); board.pos(ch, keyAt); if (board.skin.arc) fx.arcs(keyAt, board.skin.pulse); if (!quiet) sound.key(look.sound, ch, combo);
  if (combo > 18 && Math.random() < 0.12 + stage.heat * 0.05) fx.popCap(board.pop(ch));
  fx.strike(look.strike, { from: keyAt.clone(), aim: () => target.center(i), glyph: glyphs.get(ch), land: (dir) => {
    if (target.dead) return; const p = fx.impact(target, i, dir); if (!quiet && !soft) sound.hit(combo, look.strike);
    if (points && !last && combo < 26) pop('+' + points, p.clone().setY(target.top() + 0.1));
    if (!last) return; target.dead = true; const c = fx.finish(look.finish, target, { gold: target.gold }); board.slam(0.7 + stage.heat * 0.15); stage.slowmo(target.gold ? 0.09 : 0.045);
    if (!quiet && !soft) sound.collapse(look.finish, stage.heat, look.sound); if (points) pop('+' + points, new THREE.Vector3(3.6 + Math.random() * 1.6, 4.1, 0), 'w', 760);
    if (coins) { pop('+' + coins, new THREE.Vector3(-4.4, 4.1, 0), target.gold ? 'g w' : 'g', 800); if (target.gold) for (let k = 0; k < 6; k++) setTimeout(() => sound.coin(k), k * 55); }
    if (!quiet || Math.random() < 0.6) callout(target.gold ? 'JACKPOT' : pick(CALLS[look.finish] || CALLS.slam)); after?.();
  } });
}
fxHooks();
function fxHooks() { Effects.prototype.onShatter = () => { if (!demo?.quietNow && !demo?.soft) sound.shatter(); }; }

// ---------- free typing on menu screens ----------
function startDemo(o) { demo = { i: 0, done: new Set(), clock: 0, combo: 0, quiet: false, ...o }; dropWord(); demoNext(true); }
function demoNext(instant) { if (word && !word.dead) dropWord(); const t = demo.next().toUpperCase(); demo.text = t; demo.i = 0; demo.done.clear(); word = setWord(t, { twist: demo.twist, instant }); board.screen('', t, '', 0); }
function demoType(ch, bot = false, at = -1) { // at: hit one chosen letter; otherwise the next one still standing
  if (!demo || !word || word.dead || demo.done.size >= demo.text.length) return false;
  const i = at >= 0 ? at : [...demo.text].findIndex((_, k) => !demo.done.has(k)); if (demo.done.has(i)) return false;
  if (!demo.any && ch !== demo.text[i]) { if (!bot) { board.press(ch, { good: false }); sound.key(look.sound, ch); word.nudge(i, 0.4); demo.combo = Math.floor(demo.combo / 2); } return false; }
  demo.done.add(i); demo.i = demo.done.size; word.focus([...demo.text].findIndex((_, k) => !demo.done.has(k)), nextMat); const last = demo.i === demo.text.length, d = demo; demo.combo = Math.min(bot ? 14 : 60, demo.combo + 1); demo.quietNow = bot && demo.quiet;
  shoot(word, i, ch, { combo: demo.combo, last, quiet: demo.quietNow, soft: demo.soft, after: () => setTimeout(() => { if (demo !== d) return; if (d.onDone) d.onDone(); else demoNext(); }, d.onDone ? 420 : d.rest || 110) });
  if (!demo.ownHeat) stage.heatGoal = Math.min(bot ? 0.9 : 4, heatOf(demo.combo)); board.screen('', demo.text, '', demo.i); return true;
}
const loop = (words) => { let i = 0; return () => words[i++ % words.length]; };

// ---------- fingers or a real keyboard ----------
let touch = false;
function setTouch(on) { if (on === touch) return; touch = on; document.body.classList.toggle('touch', on); }
setTouch(matchMedia('(pointer: coarse)').matches);
addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') setTouch(true); }, true);
for (const n of ['pointerup', 'touchend']) addEventListener(n, () => { if (screen !== 'boot') sound.unlock(); }, true); // iPhones only allow sound once the finger lifts

// ---------- screens ----------
const narrow = () => innerWidth <= innerHeight; // matches the tall-screen rules in style.css
function inset() {
  const sheet = ['levels', 'shop', 'goals', 'options', 'pause'].includes(screen);
  if (narrow()) stage.setInset(sheet ? { bottom: innerHeight * 0.52 } : screen === 'menu' ? { bottom: Math.min(330, innerHeight * 0.45), top: 30 } : screen === 'results' ? { top: innerHeight * 0.45 } : { top: innerHeight * 0.2 });
  else stage.setInset(sheet ? { left: $('.sheet', ui)?.offsetWidth || Math.min(480, innerWidth * 0.42), bottom: screen !== 'shop' ? 0 : innerHeight <= 560 || innerWidth <= 760 ? 48 : 90 } : screen === 'menu' ? { left: Math.min(400, innerWidth * 0.36) + 34 } : touch && innerHeight <= 400 ? { top: 26 } : {});
}
function show(name, html) { screen = name; ui.innerHTML = html; document.body.dataset.screen = name; inset(); idle = 0; board.hint = null; }
function calmDown() { stage.orbitGoal = { yaw: 0, pitch: 0 }; stage.heatGoal = 0; stage.darkGoal = 0; press.show(false); board.setHeatmap(null); hud.hidden = true; run = null; paused = false; ending = 0; }

let picked = null;
function goMenu() {
  calmDown(); picked = null; show('menu', UI.menu(save)); wear(save.equip).then(() => { if (screen === 'menu') startDemo({ next: () => 'CLACKDOWN', quiet: true, bot: 3.4 }); }); sound.playing = true;
}
function menuType(ch) {
  if (!picked) {
    const c = UI.COMMANDS.find(c => c[0][0] === ch); if (!c) { board.press(ch, { good: false }); sound.key(look.sound, ch); word?.nudge(Math.floor(Math.random() * 6), 0.35); return; }
    choose(c[0]);
  }
  demoType(ch); markMenu();
  if (demo.i && demo.text[demo.i] !== undefined) return;
}
function choose(cmd) { picked = cmd; startDemo({ next: () => cmd, onDone: () => goCommand(cmd) }); }
function markMenu() { for (const b of ui.querySelectorAll('.cmd')) { const c = b.dataset.cmd, on = c === picked, k = on ? demo.i : 0; b.classList.toggle('on', on); b.firstChild.innerHTML = `<i>${c[0]}</i>${k > 1 ? `<em>${c.slice(1, k)}</em>` : ''}${c.slice(Math.max(1, k))}`; } }
function unpick() { picked = null; startDemo({ next: () => 'CLACKDOWN', quiet: true, bot: 3.4 }); markMenu(); }
function autoType() { // clicking a menu word smashes it for you
  const d = demo; let k = 0; const t = setInterval(() => { if (demo !== d || demo.i >= demo.text.length || k++ > 20) return clearInterval(t); demoType(demo.text[demo.i]); markMenu(); }, 62);
}
function goCommand(cmd) {
  const to = UI.COMMANDS.find(c => c[0] === cmd)[1];
  if (to === 'levels') goLevels(); else if (to === 'shop') goShop(); else if (to === 'goals') goGoals(); else if (to === 'options') goOptions(); else begin({ mode: to });
}
function goLevels(id = S.nextLevel(save)) { calmDown(); levelSel = id; show('levels', UI.levels(save, id)); wear(save.equip).then(() => { if (screen === 'levels') previewLevel(); }); focusSel(); }
function previewLevel() { const l = LEVELS[levelSel - 1]; startDemo({ next: deck(l.pool), twist: l.twist, bot: 1.6, quiet: true }); stage.darkGoal = l.twist === 'dark' ? 0.97 : 0; }
// ---------- the shop is a playground ----------
// How each category shows itself off: words to break, gap between letters, pause after a word.
const SHOW = {
  set: { gap: 0.17, rest: 520 }, // words come from the set itself
  board: { words: ['CLICK', 'CLACK', 'THOCK'], gap: 0.15 }, world: { words: ['COLD', 'WARM', 'HOT', 'BLAZING'], gap: 0.2 }, sound: { words: ['LISTEN', 'CLOSELY', 'RHYTHM'], beat: [0.3, 0.15, 0.15, 0.3, 0.15, 0.3], soft: true },
  strike: { words: ['AIM', 'FIRE', 'DIRECT', 'HIT'], gap: 0.36 }, finish: { words: ['BAM', 'POW', 'ZAP', 'BYE'], gap: 0.09, rest: 950 }, type: { words: ['ABCDEF', 'GHIJKL', 'MNOPQR', 'STUVWXYZ'], gap: 0.24 },
};
let shown = '', shopAuto = true, heatLock = null, hoverTimer = 0, sweep = 0; const lastPtr = [0, 0];
function goShop() { calmDown(); shopSel = shopCat === 'set' ? SETS.find(x => S.isOn(save, 'set', x.id))?.id || lastSet : save.equip[shopCat]; heatLock = null; sweep = 0; shown = ''; demo = null; stage.orbitGoal = { yaw: 0, pitch: 0 }; drawShop(); tryOn(); focusSel(); }
function drawShop() { const y = $('.scroll', ui)?.scrollTop || 0, same = screen === 'shop'; show('shop', UI.shop(save, shopCat, shopSel, shopAuto)); if (same) { $('.sheet').style.animation = 'none'; $('.scroll').scrollTop = y; } }
async function tryOn(id = shopSel) { // put an item on the stage; id may just be hovered, not chosen
  const c = shopCat, tag = c + ':' + id, now = $('.deck .now', ui); if (now) [now.children[0].textContent, now.children[1].textContent] = UI.previewStatus(save, c, id);
  ui.querySelectorAll('.row.hot').forEach(r => r.classList.remove('hot')); ui.querySelector(`.row[data-id="${id}"]`)?.classList.add('hot');
  if (shown === tag) return; shown = tag; const fresh = await wear({ ...save.equip, ...partsOf(c, id) }); if (screen !== 'shop' || shown !== tag) return;
  const s = c === 'set' ? { ...SHOW.set, words: SETS.find(x => x.id === id).words } : SHOW[c]; if (c === 'set') lastSet = id; if (fresh || c === 'set' || !demo?.any || demo.cat !== c) startDemo({ next: loop(s.words), ...s, cat: c, any: true, ownHeat: true, bot: 0.25 }); else { demo.clock = 0.12; demo.bot = 0.25; }
  idle = 9; if (c === 'board') board.wave(); else if (c === 'set') { sweep = 0; board.wave(); stage.lines(0.6); fx.confetti(new THREE.Vector3(0, 2.5, -1.5), 50, 10); } else if (c === 'type') board.slam(0.8); else if (c === 'world') { sweep = 0; fx.confetti(new THREE.Vector3(0, 2.5, 0.5), 40, 10); }
}
function shopTick(dt) { // heat: the slider if someone is holding it, otherwise a slow sweep that shows a world's whole range
  const wide = shopCat === 'world' || shopCat === 'set'; sweep += dt; const goal = heatLock ?? (wide ? 2 - 2 * Math.cos(sweep * 0.75) : 0.8); stage.heatGoal = goal; if (wide && heatLock === null) stage.heat = damp(stage.heat, goal, 6, dt);
  const s = $('.deck [data-heat]', ui); if (s && heatLock === null) s.value = stage.heat * 25; const o = $('.deck output', ui), x = 'x' + Math.min(100, Math.round(-26 * Math.log(1 - Math.min(0.98, stage.heat / 4)))); if (o && o.textContent !== x) o.textContent = x;
  if (!drag && performance.now() - dragEnd > 2600) stage.orbitGoal = { yaw: Math.sin(sweep * 0.5) * (save.settings.calm ? 0 : 0.07), pitch: 0 };
  thumbT += dt; if ((thumbN = !thumbN)) paintThumbs(ui, thumbT, save.settings.calm);
}
let drag = null, dragEnd = -1e9, thumbT = 0, thumbN = false;
function smash() { if (!word || word.dead || !demo?.any) return; demo.bot = 1.8; idle = 0; const d = demo, w = word; [...demo.text].forEach((c, i) => { if (!demo.done.has(i)) setTimeout(() => { if (demo === d && word === w) demoType(c, false, i); }, i * 38); }); }
function focusSel() { ui.querySelector('.tabs [aria-selected=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const el = ui.querySelector('.row[aria-selected=true]'); if (el) { el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'nearest' }); } }
function goGoals() { calmDown(); show('goals', UI.goals(save)); startDemo({ next: loop(['GOALS', 'COINS', 'MORE']), bot: 3, quiet: true }); }
function goOptions() { calmDown(); show('options', UI.options(save)); startDemo({ next: loop(['TEST', 'SOUND', 'CHECK']), bot: 1.4 }); }

// ---------- a run ----------
const TITLES = { rush: 'Rush', crush: 'Crush', daily: 'Daily', zen: 'Zen', drill: 'Tune' };
const INTRO = { rush: '60 seconds. The clock starts on your first key.', crush: 'Every letter pushes the press back up. It gets heavier.', daily: 'Twenty-five words, the same ones for everyone today.', zen: 'No score. Leave whenever you like with Esc.', drill: '' };
const titleOf = (c) => (c.mode === 'level' ? `${c.level.id}. ${c.level.name}` : TITLES[c.mode]);
function begin(c) {
  GS.level?.(c.mode === 'level' ? c.level.id : 0);
  calmDown(); demo = null; dropWord(); fx.clear(); ctx = c; const pace = S.PACES[save.settings.pace]; c.goal = 0; c.press = false; let o;
  if (c.mode === 'level') { const l = c.level; c.goal = l.wpm * pace; c.press = !!l.boss; c.twist = l.twist; o = { next: deck(l.pool), total: l.count, press: l.boss ? { wpm: l.boss * pace } : null }; c.intro = l.blurb; }
  else if (c.mode === 'rush') o = { next: deck(RANDOM), time: 60 };
  else if (c.mode === 'crush') { c.press = true; o = { next: deck(RANDOM), press: { wpm: 14 * pace, ramp: 1.1 * pace } }; }
  else if (c.mode === 'daily') { const seed = Number(S.dayKey().replaceAll('-', '')), r = mulberry(seed); o = { next: deck(EVERYTHING, r), total: 25, rng: mulberry(seed + 7) }; }
  else if (c.mode === 'zen') o = { next: zenDeck(), relaxed: true };
  else { const weak = S.weakKeys(save); c.weak = weak.length ? weak : ['Q', 'P', 'Z']; c.intro = `Words full of ${c.weak.join(', ')}.`; o = { next: deck(drillPool(c.weak)), total: 18 }; }
  run = new Run(o); show('play', ''); document.activeElement?.blur(); hud.innerHTML = UI.hud(c, titleOf(c)); hud.hidden = false;
  if (!narrow() || innerHeight > 500) hud.insertAdjacentHTML('beforeend', `<div class="intro"><p>${c.intro || (touch && c.mode === 'zen' ? 'No score. Tap Pause whenever you want to leave.' : INTRO[c.mode])}</p></div>`);
  if (Number.isFinite(run.total)) $('.pips', hud).innerHTML = '<i></i>'.repeat(run.total);
  stage.darkGoal = c.twist === 'dark' ? 0.97 : 0; press.show(c.press); sound.playing = true;
  wear(save.equip).then(() => { if (!run || ctx !== c) return; word = setWord(run.word.text, { gold: run.word.gold, twist: c.twist }); refresh(); });
}
function refresh() {
  if (!run) return; const q = run.queue, el = (s) => $(s, hud), set = (s, v) => { const e = el(s); if (e && e.textContent !== v) e.textContent = v; };
  set('.n1', q[0]?.text || ''); set('.n2', q[1]?.text || ''); el('.n1').className = 'n1' + (q[0]?.gold ? ' g' : ''); el('.n2').className = 'n2' + (q[1]?.gold ? ' g' : ''); el('.queue').style.visibility = q.length ? '' : 'hidden';
  if (ctx.mode !== 'zen') { set('.score', run.score.toLocaleString('en-US')); const cs = String(run.coins); if (el('.coins').dataset.v !== cs) { el('.coins').dataset.v = cs; el('.coins').innerHTML = UI.coin(run.coins); } } else set('.score', '');
  [...el('.pips').children].forEach((p, i) => p.classList.toggle('f', i < run.words));
  board.hint = save.settings.hints && run.word ? run.word.text[run.i] : null; lcd();
  if (run.word && lastSpoken !== run.word) { lastSpoken = run.word; $('#live').textContent = run.word.text.toLowerCase(); }
}
function lcd() { if (!run) return; const t = run.word?.text || ''; // trick levels do not get the answer on the spacebar
  board.screen(run.combo ? 'x' + run.combo : '', ctx.twist ? t.slice(0, run.i) + '·'.repeat(t.length - run.i) : t, ctx.mode === 'zen' || run.time < 1 ? '' : Math.round(run.wpm) + '', run.i); }
function playType(ch) {
  if (!run || run.over || paused || !word) return; $('.intro', hud)?.remove(); const target = word, e = run.type(ch); if (!e) return;
  if (e.type === 'miss') {
    board.press(ch, { good: false }); sound.miss(); target.nudge(run.i, 0.5); stage.hit(0.12); stage.kick.x = 0.12;
    if (e.lost >= 5) pop('-' + e.lost + ' combo', target.center(run.i).setY(target.top() + 0.3)); stage.heatGoal = run.heat; refresh(); return;
  }
  const r = run, c = ctx, old = target;
  if (e.done && run.word) { word = setWord(run.word.text, { gold: run.word.gold, twist: c.twist, hold: true }); const w = word; setTimeout(() => { w.hold = false; w.group.visible = true; }, 260); }
  const incoming = word; old.focus(e.done ? -1 : r.i, nextMat);
  shoot(old, e.index, ch, { combo: e.combo, points: c.mode === 'zen' ? 0 : e.points, last: e.done, coins: e.coins > 1 ? e.coins : 0, after: () => { if (incoming !== old) { incoming.hold = false; incoming.group.visible = true; } if (e.over) finale(r, c); } });
  stage.heatGoal = c.mode === 'zen' ? Math.min(1.6, run.heat * 0.5) : run.heat;
  if (e.milestone && c.mode !== 'zen') { fx.bigNumber('x' + e.milestone); sound.milestone(e.milestone); stage.lines(1); setTimeout(() => callout(MILE[e.milestone] || 'UNREAL', '', 900), 120); fx.confetti(new THREE.Vector3(0, 3, -1), 40, 11); }
  refresh();
}
function finale(r, c) { // the last word just broke
  board.hint = null; word = null;
  if (c.press) { press.smash(fx); sound.boom(0.7); callout('PRESS BROKEN', 'end', 1300); stage.hit(0.9, 0.8); } else callout(r.misses ? 'CLEAR' : 'FLAWLESS', 'end', 1200);
  fx.confetti(new THREE.Vector3(-6, 0.6, 1.4), 70, 14); fx.confetti(new THREE.Vector3(6, 0.6, 1.4), 70, 14); stage.lines(1); sound.milestone(100); ending = 1.25;
}
function lose(why) {
  board.hint = null;
  if (why === 'crushed') { press.top = 0.25; press.v = -26; stage.hit(1, 0.6); sound.fail(); if (word) { word.dead = true; fx.finish('slam', word); word = null; } callout('CRUSHED', 'end', 1300); setTimeout(() => { press.top = 3.15 + LIFT; press.show(false); }, 950); }
  else { sound.milestone(50); callout('TIME', 'end', 1200); if (word) { word.dead = true; fx.finish('slam', word); word = null; } }
  ending = 1.4;
}
function finishRun() {
  const r = run, c = ctx; if (!r) return; ending = 0;
  if (r.hits < 5) { if (c.mode === 'level') GS.fail?.(r.over); if (c.mode === 'level') goLevels(c.level.id); else goMenu(); return; }
  const sum = r.summary(), out = S.applyRun(save, sum, c); persist();
  if (c.mode === 'level') { if (out.stars) GS.win?.(out.stars); else GS.fail?.(sum.over); } else if (c.mode === 'rush') GS.score?.(sum.words);
  calmDown(); dropWord(); demo = null;
  show('results', UI.results(save, sum, out, c, titleOf(c))); const worst = Math.max(1, ...Object.values(sum.keys).map(v => v[1])); board.setHeatmap(Object.fromEntries(Object.entries(sum.keys).filter(([, v]) => v[1]).map(([k, v]) => [k, 0.3 + 0.7 * v[1] / worst]))); board.screen('', out.newBest ? 'NEW BEST' : `${sum.wpm} WPM`, '', 0);
  const pay = $('.pay', ui); let total = 0; const base = 350 + (out.stars || 0) * 220; for (let i = 0; i < out.stars; i++) setTimeout(() => screen === 'results' && (sound.star(i), stage.hit(0.2)), 330 + i * 220);
  out.lines.forEach((l, i) => setTimeout(() => { if (!pay.isConnected) return; pay.querySelector('.tot')?.remove(); pay.insertAdjacentHTML('beforeend', `<div class="line"><span>${l.label}</span>${UI.coin(l.coins)}</div>`); total += l.coins; pay.insertAdjacentHTML('beforeend', `<div class="tot">${UI.coin(total)}</div>`); sound.coin(i); }, base + i * 130));
  $('.btn', ui)?.focus({ preventScroll: true });
}
function pause() { if (screen !== 'play' || ending || !run) return; paused = true; show('pause', UI.options(save, true)); hud.hidden = true; sound.playing = false; $('[data-act=resume]', ui).focus(); }
function resume() { paused = false; show('play', ''); hud.hidden = false; sound.playing = true; document.activeElement?.blur(); refresh(); }
function quit() { const c = ctx; if (screen === 'pause' && c.mode === 'zen' && run?.hits >= 5) { hud.hidden = true; finishRun(); return; } if (c.mode === 'level') goLevels(c.level.id); else goMenu(); }

// ---------- input ----------
function act(name, el) {
  sound.unlock(); if (name !== 'cmd') sound.tick();
  switch (name) {
    case 'cmd': if (picked === el.dataset.cmd) return; choose(el.dataset.cmd); autoType(); break;
    case 'menu': persist(); goMenu(); break;
    case 'level': if (Number(el.dataset.id) === levelSel && el.dataset.armed) return begin({ mode: 'level', level: LEVELS[levelSel - 1] }); selectLevel(Number(el.dataset.id)); break;
    case 'go': begin({ mode: 'level', level: LEVELS[levelSel - 1] }); break;
    case 'tab': shopCat = el.dataset.cat; goShop(); break;
    case 'pick': if (el.dataset.id === shopSel) buyOrUse(); else { shopSel = el.dataset.id; drawShop(); focusSel(); tryOn(); } break;
    case 'buy': buyOrUse(); break;
    case 'smash': smash(); break;
    case 'auto': shopAuto = !shopAuto; el.setAttribute('aria-pressed', shopAuto); el.textContent = 'Auto ' + (shopAuto ? 'on' : 'off'); if (shopAuto && demo) { demo.bot = 0.25; idle = 9; } break;
    case 'set': { const k = el.dataset.k, v = el.dataset.v; save.settings[k] = v === 'true' ? true : v === 'false' ? false : v; applySettings(); el.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === el)); break; }
    case 'pause': pause(); break; case 'resume': resume(); break; case 'retry': begin({ mode: ctx.mode, level: ctx.level }); break; case 'quit': quit(); break;
    case 'next': begin({ mode: 'level', level: LEVELS[ctx.level.id] }); break;
  }
}
function selectLevel(id) { levelSel = id; ui.querySelectorAll('.row').forEach(r => { const on = Number(r.dataset.id) === id; r.setAttribute('aria-selected', on); if (on) r.dataset.armed = 1; else delete r.dataset.armed; }); focusSel(); previewLevel(); }
function buyOrUse() {
  if (S.isOwned(save, shopCat, shopSel)) { if (!S.isOn(save, shopCat, shopSel)) { S.equip(save, shopCat, shopSel); sound.buy(); } }
  else if (S.buy(save, shopCat, shopSel)) { sound.buy(); fx.confetti(new THREE.Vector3(0, 2.5, 1), 110, 13); fx.coinBurst(new THREE.Vector3(0, 2, 1), 24); stage.hit(0.35, 0.4); board.slam(1.4); callout('YOURS', 'end', 1000); S.checkTrophies(save).forEach((t, i) => setTimeout(() => callout(t.name.toUpperCase(), '', 1500), 700 + i * 500)); }
  else { sound.deny(); return; }
  persist(); drawShop(); focusSel();
}
function applySettings() { const g = save.settings; sound.volumes(g.sfx, g.music); stage.calm = g.calm; persist(); }
function letter(ch) {
  idle = 0; sound.unlock();
  if (screen === 'shop' && demo) demo.bot = 1.8; // hands on the keys: the demo waits
  if (screen === 'play') playType(ch); else if (screen === 'menu') menuType(ch); else if (demo) demoType(ch); else if (screen === 'results') { board.press(ch); sound.key(look.sound, ch); }
}
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || screen === 'boot') return; const k = e.key; if (e.isTrusted && /^[a-zA-Z]$/.test(k)) setTouch(false); // a tablet with a keyboard attached
  if (/^[a-zA-Z]$/.test(k)) { if (!e.repeat) letter(k.toUpperCase()); return; }
  if (e.repeat && !k.startsWith('Arrow')) return; sound.unlock();
  if (k === 'Escape') { e.preventDefault(); if (screen === 'play') pause(); else if (screen === 'pause') resume(); else if (screen === 'results') quit(); else if (screen === 'menu') { if (picked) unpick(); } else { persist(); goMenu(); } return; }
  if (k === 'Tab' && ['play', 'results'].includes(screen) && !ending) { e.preventDefault(); act('retry'); return; }
  if (k === 'Backspace' && screen === 'menu' && picked) { unpick(); return; }
  if ((k === ' ' || k === ',' || k === '.') && !e.target.closest?.('button, input')) { e.preventDefault(); board.press(k); sound.key(look.sound, 'G'); return; }
  if (k === 'Enter' && !e.target.closest?.('button')) { $('.btn:not([disabled])', ui)?.click(); return; }
  if (k === 'Enter' && screen === 'levels' && e.target.matches?.('.row')) { e.preventDefault(); act('go'); return; }
  if (k.startsWith('Arrow') && !e.target.matches?.('input')) {
    const dy = k === 'ArrowDown' ? 1 : k === 'ArrowUp' ? -1 : 0, dx = k === 'ArrowRight' ? 1 : k === 'ArrowLeft' ? -1 : 0;
    if (screen === 'shop') { e.preventDefault(); if (dx) { const i = TABS.findIndex(c => c.id === shopCat); shopCat = TABS[(i + dx + TABS.length) % TABS.length].id; sound.tick(); goShop(); } else { const l = listOf(shopCat), i = l.findIndex(x => x.id === shopSel), j = Math.max(0, Math.min(l.length - 1, i + dy)); if (j !== i) { shopSel = l[j].id; sound.tick(); drawShop(); focusSel(); tryOn(); } } }
    else if (screen === 'levels' && dy) { e.preventDefault(); const id = levelSel + dy; if (id >= 1 && id <= LEVELS.length && S.unlockedLevel(save, id)) { sound.tick(); selectLevel(id); } }
    else if (['menu', 'results', 'pause'].includes(screen)) { const b = [...ui.querySelectorAll('button:not([disabled])')], i = b.indexOf(document.activeElement); b[(i + (dy || dx) + b.length) % b.length]?.focus(); }
  }
});
document.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) act(b.dataset.act, b); });
ui.addEventListener('input', (e) => { if (e.target.dataset.heat !== undefined) { heatLock = e.target.value / 25; return; } const k = e.target.dataset.k; if (!k) return; save.settings[k] = e.target.value / 100; e.target.previousElementSibling.lastElementChild.textContent = e.target.value; applySettings(); });
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
canvas.addEventListener('pointerdown', (e) => { // the 3D keyboard is a real keyboard: tap it
  if (screen === 'boot') return; sound.unlock(); ptr.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ptr, stage.camera);
  if (screen === 'shop' && word && !word.dead) { // hit a letter by clicking it
    const i = word.letters.findIndex(l => !l.hit && ray.ray.intersectsBox(new THREE.Box3().setFromObject(l.inner))); if (i >= 0) { demo.bot = 1.8; idle = 0; demoType(demo.text[i], false, i); return; }
  }
  if (screen === 'shop') { drag = { x: e.clientX, y: e.clientY, yaw: stage.orbitGoal.yaw, pitch: stage.orbitGoal.pitch }; try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } }
  const h = ray.intersectObjects(board.caps, false)[0]; let k = h?.object.userData.key;
  if (!k) { // between keys: take the nearest one, thumbs are not precise
    const p = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.7), new THREE.Vector3()); if (!p) return; let best = 0.85;
    for (const [n] of board.keys) { const q = board.pos(n), d = Math.hypot(q.x - p.x, (q.z - p.z) / board.group.scale.z); if (n !== ' ' && d < best) { best = d; k = n; } } if (!k) return;
  } if (/^[A-Z]$/.test(k)) letter(k); else { board.press(k); sound.key(look.sound, 'G'); }
});
canvas.addEventListener('pointermove', (e) => { if (!drag) return; stage.orbitGoal = { yaw: THREE.MathUtils.clamp(drag.yaw - (e.clientX - drag.x) * 0.006, -1.1, 1.1), pitch: THREE.MathUtils.clamp(drag.pitch + (e.clientY - drag.y) * 0.004, -0.32, 0.85) }; });
for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { if (drag) dragEnd = performance.now(); drag = null; });
ui.addEventListener('pointermove', (e) => { // pointing at a row is enough to try it; ignore the fake moves browsers send after a redraw
  if (screen !== 'shop' || e.pointerType !== 'mouse' || (e.clientX === lastPtr[0] && e.clientY === lastPtr[1])) return; lastPtr[0] = e.clientX; lastPtr[1] = e.clientY;
  const id = e.target.closest('.row')?.dataset.id || shopSel; clearTimeout(hoverTimer); if (shown !== shopCat + ':' + id) hoverTimer = setTimeout(() => { if (screen === 'shop') { sound.unlock(); tryOn(id); } }, 110);
});
canvas.addEventListener('pointerenter', () => { if (screen === 'shop' && shown && shown !== shopCat + ':' + shopSel) { clearTimeout(hoverTimer); tryOn(); } });
document.addEventListener('visibilitychange', () => { sound.hush(document.hidden); if (document.hidden) { pause(); persist(); } });
addEventListener('blur', () => { if (screen === 'play' && run?.started) pause(); });
addEventListener('resize', () => { if (screen !== 'boot') inset(); });

// ---------- loop ----------
let prev = 0, clockShown = -1;
function tick(now) {
  requestAnimationFrame(tick); const raw = (now - prev) / 1000; prev = now; step(Math.min(raw, 0.1), raw);
}
function step(dt, raw = 0) {
  if (!paused) {
    if (run && screen === 'play' && !ending) {
      const end = run.tick(raw ? Math.min(raw, 1) : dt); // the clock follows real time even when frames drop
       if (end) lose(end); lcd();
      if (run.limit) { const t = Math.ceil(run.left); if (t !== clockShown) { clockShown = t; const p = $('.pips', hud); p.innerHTML = `<div class="num clock ${t <= 10 ? 'low' : ''}">${t}</div>`; if (t <= 5 && t > 0 && run.started) sound.tick(); } }
    }
    if (ending && (ending -= dt) <= 0) finishRun();
    if (screen === 'shop') shopTick(dt);
    if (demo?.bot && word && !word.dead && !picked && (screen !== 'shop' || shopAuto)) {
      idle += dt; demo.clock -= dt;
      if (idle > demo.bot && demo.clock <= 0 && demo.i < demo.text.length) {
        const k = [...demo.text].findIndex((_, j) => !demo.done.has(j)); demo.clock = demo.beat ? demo.beat[k % demo.beat.length] : demo.gap || (demo.quiet ? 0.17 : 0.13); demoType(demo.text[k], true, k);
        if (demo.i === demo.text.length) demo.clock = demo.quiet ? 2.6 : 0.6;
      }
    }
    stage.deckGoal = touch && ['play', 'pause'].includes(screen) ? 1 : 0; board.stretch(stage.deep); const e = stage.update(dt); fx.update(e); if (word && !word.hold) word.place(dt);
    press.update(dt, run ? run.gap : 1, stage.time);
  } else stage.frame(dt);
  board.update(dt, stage.heat); sound.heat = screen === 'play' ? stage.heat : Math.min(1.2, stage.heat);
  for (const m of mats) { m.color.copy(m.userData.tint || stage.letterColor); m.userData.uGlow.value = (1.3 + stage.heat * 0.35) * (1 - 0.5 * stage.coreLum); }
  paintNext(dt); stage.render(raw);
}
// The next letter takes whichever of cream, accent or ink is furthest from both the other letters and the backdrop.
const CREAM = new THREE.Color('#fff6e4'), INK = new THREE.Color('#17131a');
function paintNext(dt) {
  const g = (c) => [Math.sqrt(c.r), Math.sqrt(c.g), Math.sqrt(c.b)], far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), near = [...(word?.gold ? [goldMat] : mats).map(m => g(m.color)), g(stage.room.material.uniforms.uBg.value)];
  let best = null, top = -1; for (const c of [CREAM, stage.accent, INK]) { const a = g(c), d = Math.min(...near.map(n => far(a, n))) + (c === nextPick ? 0.12 : 0); if (d > top) { top = d; best = c; } }
  nextPick = best; nextMat.color.lerp(best, 1 - Math.exp(-14 * dt)); nextMat.userData.uGlow.value = mats[0].userData.uGlow.value;
}
let nextPick = null;
async function boot() {
  try {
    stage = new Stage(canvas); fx = new Effects(stage); board = new Keyboard(stage.scene); press = new Press(stage.scene);
    goldMat = letterMaterial(new THREE.Color('#fff0b0')); goldMat.color.set('#ffc53d'); goldMat.metalness = 1; goldMat.roughness = 0.2; goldMat.emissive.set('#6a3a00');
    nextMat = letterMaterial(new THREE.Color()); nextMat.userData.uCore.value = stage.core;
    await document.fonts.load('900 expanded 60px Archivo'); await wear(save.equip); applySettings(); prev = performance.now(); goMenu(); requestAnimationFrame(tick); $('#boot').classList.add('gone'); setTimeout(() => $('#boot').remove(), 500);
  } catch (err) { console.error(err); $('#boot').innerHTML = '<small>Clackdown could not start 3D graphics here. Turn on hardware acceleration in your browser, then reload.</small>'; }
}
if (location.hash === '#dev') window.clackdown = { frames(n) { for (let i = 0; i < n; i++) step(1 / 60); },  get s() { return { stage, board, fx, press, word, run, ctx, demo, screen, look, save, sound }; }, step, begin, letter, LEVELS, wear, goShop, goMenu, persist, show(text) { word = setWord(text); refresh(); } };
S.box.onAccount(() => { if (screen === 'menu' && !picked) goMenu(); });
boot();
