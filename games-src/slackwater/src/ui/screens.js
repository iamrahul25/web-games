// Every screen that is not the board. They only draw and report clicks; main.js decides.
import { h, icon, gem } from './dom.js';
import { data, starsOf } from './save.js';
import { LOG } from './log.js';
import { OUTFITS } from './outfits.js';

const show = (e, on) => e.classList.toggle('off', !on);
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const NUM = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Last'];

export function screens(ui, W, on) {
  const bottles = W.reduce((a, w) => a + w.boards.filter((b) => b.find !== undefined).length, 0);
  // ---- on the board
  const name = h('div', { class: 'name' }), count = h('b'), par = h('small'), pips = h('div', { class: 'pips off' });
  const use = h('button', { class: 'act off', onclick: () => on.use() }), thr = h('button', { class: 'act off', onclick: () => on.throwIt() });
  const undo = gem('undo', 'Take back a move', () => on.undo()), hint = gem('hint', 'Hint', () => on.hint()), again = gem('restart', 'Start this board again', () => on.restart());
  const hud = h('div', { class: 'hud off' }, h('div', { class: 'tl' }, gem('menu', 'Pause', () => on.pause()), name), h('div', { class: 'tr' }, count, par), pips, h('div', { class: 'bl' }, use, thr), h('div', { class: 'br' }, undo, again, hint));
  const keys = h('div', { class: 'keys', 'aria-hidden': 'true' });
  const cap = h('div', { class: 'cap say off', role: 'status', 'aria-live': 'polite' }), toast = h('div', { class: 'toast say off', role: 'status' });
  // ---- black screen with words
  const dark = h('div', { class: 'dark off', onclick: () => on.skip() });
  // ---- title
  const go = h('button', { class: 'lit', onclick: () => on.begin() });
  const title = h('div', { class: 'title off' }, h('h1', {}, 'Slackwater'), h('nav', {}, go, h('s'), h('button', { onclick: () => on.map() }, 'Boards'), h('s'), h('button', { onclick: () => on.bottles() }, 'Bottles'), h('s'), h('button', { onclick: () => on.settings() }, 'Settings')));
  // ---- map
  const mapHead = h('h2'), six = h('div', { class: 'six' }), path = h('div', { class: 'path' }), info = h('div'), play = h('button', { class: 'act', onclick: () => on.play() }, 'Play');
  const map = h('section', { class: 'sheet off', 'aria-label': 'Boards' }, h('header', {}, mapHead, six, gem('close', 'Back', () => on.back())), path, h('footer', {}, info, play));
  // ---- bottles, settings
  const list = h('div', { class: 'scroll' }), found = h('section', { class: 'sheet off', 'aria-label': 'Bottles' }, h('header', {}, h('h2', {}, 'Bottles'), gem('close', 'Back', () => on.back())), list);
  const opts = h('div', { class: 'scroll' }), settings = h('section', { class: 'sheet off', 'aria-label': 'Settings' }, h('header', {}, h('h2', {}, 'Settings'), gem('close', 'Back', () => on.back())), opts);
  // ---- pause
  const pName = h('h2'), pNote = h('p', { class: 'say' });
  const item = (ic, text, f, cls) => h('button', { class: cls, onclick: f }, h('span', { html: icon(ic) }), text);
  const pause = h('div', { class: 'pause off', onclick: (e) => { if (e.target === pause) on.resume(); } }, h('nav', {}, pName, pNote, item('play', 'Go on', () => on.resume(), 'lit'), item('restart', 'Start again', () => { on.resume(); on.restart(); }), item('walk', 'Show me the way', () => { on.resume(); on.walk(); }), item('map', 'Boards', () => on.map()), item('gear', 'Settings', () => on.settings())));
  ui.append(keys, hud, cap, toast, title, map, found, settings, pause, dark);
  const sheets = { title, map, found, settings, pause, hud };

  let toastT, capT;
  const api = {
    only(...names) { for (const [k, e] of Object.entries(sheets)) show(e, names.includes(k)); if (!names.includes('hud')) { api.cap(null); api.keys([]); show(toast, false); } },
    isOpen: (k) => !sheets[k].classList.contains('off'),
    title() { go.textContent = data.last && Object.keys(data.stars).length ? `Go on: ${data.last}` : 'Begin'; },
    hud(b) { name.replaceChildren(b.name, h('small', {}, `${b.id} ${W[b.w].title}`)); par.textContent = data.best[b.id] ? `best ${data.best[b.id]}, shortest ${b.par}` : `shortest ${b.par}`; },
    moves(n) { count.textContent = n; undo.disabled = n === 0; again.disabled = n === 0; },
    pips(left, of, text) { show(pips, of > 0); ui.classList.toggle('tide', of > 0); if (of > 0) pips.replaceChildren(text, ...Array.from({ length: of }, (_, i) => h('i', { class: i < left ? 'on' : '' }))); },
    act(useText, throwText) { show(use, !!useText); if (useText) use.replaceChildren(useText, h('kbd', {}, 'Space')); show(thr, !!throwText); if (throwText) thr.replaceChildren(throwText, h('kbd', {}, 'F')); },
    cap(text, buttons = [], ms = 0) { clearTimeout(capT); show(cap, !!text); if (!text) return; cap.replaceChildren(text, ...(buttons.length ? [h('div', { class: 'row' }, buttons.map(([t, f, lit]) => h('button', { class: 'pill' + (lit ? ' lit' : ''), onclick: f }, t)))] : [])); if (ms) capT = setTimeout(() => show(cap, false), ms); },
    toast(text, small, ms = 5200) { clearTimeout(toastT); toast.replaceChildren(text, small ? h('small', {}, small) : ''); show(toast, true); toastT = setTimeout(() => show(toast, false), ms); },
    keys(list) { keys.replaceChildren(...list.map(([x, y, t]) => h('b', { style: `transform:translate(${Math.round(x)}px,${Math.round(y)}px)` }, t))); },
    dark(content, cls = '') { dark.className = 'dark ' + cls + (content ? '' : ' off'); if (content) dark.replaceChildren(...content); },
    between(b, was) { const seg = 'M0 9h34l12-7 22 14 12-7h64'; api.dark([was ? h('div', { class: 'was' }, was) : '', h('h2', {}, b.name), h('div', { class: 'line', html: `<svg viewBox="0 0 144 18" preserveAspectRatio="none"><path d="${seg}"/></svg>` }), h('p', { class: 'say' }, b.note)]); },
    tale(lines, head, touch) { api.dark([h('div', { class: 'was' }, head), ...lines.map((t) => h('p', { class: 'say' }, t)), h('div', { class: 'go' }, touch ? 'Tap to go on' : 'Press any key to go on')], 'tale'); },
    pause(b) { pName.textContent = b.name; pNote.textContent = b.note; show(pause, true); pause.querySelector('.lit').focus({ preventScroll: true }); },
    hidePause() { show(pause, false); },

    // the boards of one world, laid out like a board
    map(w, sel, state) {
      const world = W[w], open = (k) => state(k) !== 'shut';
      mapHead.replaceChildren(h('small', {}, `${NUM[w]} of six`), world.title);
      six.replaceChildren(...W.map((q, i) => h('button', { class: i === w ? 'on' : '', 'aria-label': q.title, title: q.title, onclick: () => on.world(i) })));
      const at = world.boards.map((_, i) => { const r = Math.floor(i / 5), c = r % 2 ? 4 - (i % 5) : i % 5; return [232 + (c - r) * 56, 34 + (c + r) * 31]; });
      const line = (a, b, cls) => `<path class="${cls}" d="M${at[a]}L${at[b]}"/>`;
      const pt = (x, y, r) => `M${x} ${y - r * 0.6}L${x + r} ${y}L${x} ${y + r * 0.6}L${x - r} ${y}Z`;
      let s = '';
      world.boards.forEach((b, i) => { if (i) s += line(i - 1, i, state(b.id) !== 'shut' ? 'done' : 'way'); });
      world.boards.forEach((b, i) => { const st = state(b.id), [x, y] = at[i], got = data.finds.includes(b.id); s += `<g data-id="${b.id}" role="button" tabindex="${open(b.id) ? 0 : -1}" aria-disabled="${!open(b.id)}" aria-label="${b.id} ${open(b.id) ? b.name : 'not open yet'}" class="${st === 'best' ? 'ok best' : st}${b.id === sel ? ' sel' : ''}"><path class="halo" fill="none" d="${pt(x, y, 34)}"/><path d="${pt(x, y, 38)}" fill="transparent" stroke="none"/><path class="n" d="${pt(x, y, 26)}"/><text x="${x}" y="${y + 5}">${i + 1}</text>${b.find !== undefined && (got || st === 'ok' || st === 'best') ? `<path class="dot${got ? '' : ' no'}" d="${pt(x + 23, y - 14, 8)}"/>` : ''}</g>`; });
      path.innerHTML = `<svg viewBox="24 8 474 268" role="group">${s}</svg>`;
      for (const g of path.querySelectorAll('g')) { const pick = () => { if (g.getAttribute('aria-disabled') !== 'true') on.pick(g.dataset.id); }; g.addEventListener('click', pick); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); pick(); } }); }
      const b = world.boards.find((q) => q.id === sel);
      if (b) { const best = data.best[b.id], n = starsOf(b.id); info.replaceChildren(h('b', {}, b.name), h('small', {}, !n ? 'Not finished yet' : n === 3 ? `Finished in ${b.par}, the shortest there is` : n === 1 ? 'Finished with help' : best ? `Finished in ${best}, shortest ${b.par}` : `Finished, shortest ${b.par}`)); play.disabled = false; } else { info.replaceChildren(h('b', {}, 'Not open yet'), h('small', {}, `Finish ${W[w - 1]?.title || ''} first`)); play.disabled = true; }
    },
    bottles() {
      const n = data.finds.length, coat = (o) => `<svg viewBox="0 0 60 68"><path fill="${hex(o.coat)}" d="M18 22 30 17 42 22 47 52 30 58 13 52z"/><path fill="${hex(o.coat2)}" d="M30 17 42 22 47 52 30 58z"/><path fill="${hex(o.scarf)}" d="M20 18 30 23 40 18 41 24 30 29 19 24zM20 25 11 36 15 40 25 29z"/><path fill="${hex(o.hair)}" d="M22 5 30 1 38 5 39 15 30 19 21 15z"/><path fill="${hex(o.boots)}" d="M19 54 27 57 27 67 19 65zM33 57 41 54 41 65 33 67z"/></svg>`;
      list.replaceChildren(h('h3', {}, 'Coats ', h('small', {}, n >= bottles ? 'every bottle found' : `${n} of ${bottles} bottles found`)), h('div', { class: 'coats' }, OUTFITS.map((o) => h('button', { class: data.outfit === o.id ? 'on' : '', disabled: n < o.need, 'aria-pressed': String(data.outfit === o.id), onclick: () => on.coat(o.id) }, h('span', { html: coat(o) }), o.name, h('small', {}, n < o.need ? `${o.need} bottles` : data.outfit === o.id ? 'wearing' : 'wear it')))),
        ...W.flatMap((w, i) => [h('h3', {}, LOG[w.key].by, ' ', h('small', {}, w.title)), h('ol', {}, LOG[w.key].lines.map((t, k) => { const b = w.boards.find((q) => q.find === k), got = data.finds.includes(b?.id); return h('li', { class: got ? 'got say' : '' }, got ? t : b && starsOf(b.id) ? `Still hidden on ${b.id}` : '\u2014'); }))]));
    },
    settings() {
      const S = data.set, seg = (val, items, f) => h('div', { class: 'seg' }, items.map(([v, t]) => h('button', { class: v === val ? 'on' : '', 'aria-pressed': String(v === val), onclick: () => f(v) }, t)));
      const range = (k, t) => [h('label', { for: 's-' + k }, t), h('input', { id: 's-' + k, type: 'range', min: 0, max: 1, step: 0.05, value: S[k], oninput: (e) => on.volume(k, +e.target.value) })];
      opts.replaceChildren(h('div', { class: 'set' }, ...range('sound', 'Sound'), ...range('music', 'Music'),
        h('span', {}, 'Pace'), seg(S.fast, [[false, 'Normal'], [true, 'Quick']], (v) => on.set('fast', v)),
        h('span', {}, 'Picture'), seg(S.gfx, [[null, 'Automatic'], [0, 'Light'], [1, 'Medium'], [2, 'Full']], (v) => on.set('gfx', v))));
    },
    wait, bottles_total: bottles,
  };
  return api;
}
