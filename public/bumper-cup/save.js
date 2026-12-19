/* Bumper Cup: the twelve rivals, what each level unlocks, and the save. Signed in on oolo.live, levels, unlocks and picks follow the
   player through GS.sync (public/shared/gshell.js); cup stars travel with the site's own level progress. window.Club */
(() => {
  'use strict';
  const KEY = 'bumper-cup-v1';

  const RIVALS = [
    { name: 'Toffee', arena: 'pier', body: 'bean', paint: 'mustard', sk: .05, line: 'I learned to steer this morning!' },
    { name: 'Old Bolt', arena: 'pier', body: 'dodgem', paint: 'teal', sk: .16, line: 'I was bumping before you had wheels.' },
    { name: 'Candy Vex', arena: 'pier', body: 'wedge', paint: 'gum', sk: .27, line: 'Sweet car. Shame about the driver.' },
    { name: 'Dusty Lou', arena: 'canyon', body: 'truck', paint: 'lime', sk: .36, line: 'Everything rolls downhill to me.' },
    { name: 'Rattler', arena: 'canyon', body: 'rod', paint: 'night', sk: .44, line: 'You will hear me before you see me.' },
    { name: 'Mama Boom', arena: 'canyon', body: 'truck', paint: 'grape', sk: .52, line: 'Mind the bumper, dear.' },
    { name: 'Slush', arena: 'frost', body: 'bean', paint: 'sky', sk: .59, line: 'Brakes? On ice? Adorable.' },
    { name: 'Prof. Flurry', arena: 'frost', body: 'rocket', paint: 'ice', sk: .66, line: 'I have calculated your defeat twice.' },
    { name: 'Yeti Dan', arena: 'frost', body: 'truck', paint: 'teal', sk: .74, line: 'Dan smash ball. Ball go home.' },
    { name: 'Comet Kit', arena: 'moon', body: 'rocket', paint: 'gum', sk: .82, line: 'Blink and you will miss all five.' },
    { name: 'Dr. Umbra', arena: 'moon', body: 'wedge', paint: 'night', sk: .91, line: 'The dark side has excellent grip.' },
    { name: 'The Ringmaster', arena: 'moon', body: 'dodgem', paint: 'gold', sk: 1, line: 'Roll up, roll up, and lose!' },
  ];
  const TRAILS = { flame: 'Flame', bubbles: 'Bubbles', floss: 'Candyfloss', frost: 'Frost', stars: 'Stars', volt: 'Volt', rainbow: 'Rainbow' };
  const BOOMS = { confetti: 'Confetti', fireworks: 'Fireworks', popcorn: 'Popcorn', ducks: 'Rubber ducks', volt: 'Lightning', hole: 'Black hole' };
  const FREE = ['body:dodgem', 'paint:tomato', 'paint:sky', 'paint:mustard', 'trail:flame', 'boom:confetti'];
  const UNLOCK = { 2: ['body:bean'], 3: ['paint:teal'], 4: ['trail:bubbles'], 5: ['boom:fireworks'], 6: ['paint:grape'], 7: ['body:wedge'], 8: ['trail:floss', 'paint:gum'], 9: ['boom:popcorn'], 10: ['body:truck'], 11: ['trail:frost', 'paint:lime'], 12: ['boom:ducks'], 13: ['body:rod'], 14: ['trail:stars'], 15: ['boom:volt', 'paint:ice'], 16: ['trail:volt'], 17: ['body:rocket'], 18: ['trail:rainbow'], 19: ['boom:hole', 'paint:night'], 20: ['paint:gold'] };
  const PER = 220, MAX = 20;

  const blank = () => ({ stars: {}, unlocked: 1, xp: 0, pick: { body: 'dodgem', paint: 'tomato', trail: 'flame', boom: 'confetti' }, pickAt: 0, quick: { arena: 'pier', bot: 'medium', team: 1, first: 5 }, adapt: .3, rec: { w: 0, l: 0, g: 0 }, seen: 0 });
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const raw = read(), save = Object.assign(blank(), raw); for (const k of ['pick', 'quick', 'rec']) save[k] = Object.assign(blank()[k], raw[k]);
  const level = (xp = save.xp) => Math.min(MAX, 1 + Math.floor(xp / PER)), into = (xp = save.xp) => level(xp) >= MAX ? 1 : xp % PER / PER;
  const needs = (id) => { if (FREE.includes(id)) return 1; for (const [l, ids] of Object.entries(UNLOCK)) if (ids.includes(id)) return +l; return 99; };
  const has = (id) => needs(id) <= level();
  const nameOf = (id) => { const [k, v] = id.split(':'); return k === 'body' ? Art.BODIES[v].name : k === 'paint' ? Art.PAINTS[v].name + ' paint' : k === 'trail' ? TRAILS[v] + ' boost' : BOOMS[v] + ' goals'; };

  const SYNC = window.GS?.sync ? GS.sync('bumper-cup') : null, subs = [];
  const form = () => ({ max: { xp: save.xp, w: save.rec.w, l: save.rec.l, g: save.rec.g }, ...(save.pickAt ? { pick: { at: save.pickAt, v: save.pick } } : {}) });
  function take(f) {
    if (!f) return; const m = f.max || {}; save.xp = Math.max(save.xp, m.xp || 0); for (const k of ['w', 'l', 'g']) save.rec[k] = Math.max(save.rec[k], m[k] || 0);
    if (f.pick && f.pick.at > save.pickAt) { save.pickAt = f.pick.at; Object.assign(save.pick, f.pick.v); }
  }
  // picks that are unknown or not earned here fall back to the first of their kind
  const tidy = () => { const ok = { body: Art.BODIES, paint: Art.PAINTS, trail: TRAILS, boom: BOOMS }; for (const k in ok) if (!ok[k][save.pick[k]] || !has(`${k}:${save.pick[k]}`)) save.pick[k] = blank().pick[k]; };
  const store = () => {
    // the site may have added stars from the account since this page opened
    const now = read(); for (const [k, v] of Object.entries(now.stars || {})) save.stars[k] = Math.max(save.stars[k] || 0, v); save.unlocked = Math.max(save.unlocked, now.unlocked || 1);
    try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private mode */ }
  };
  const keep = () => { store(); SYNC?.put(form()); };
  take(SYNC?.get()); tidy(); SYNC?.on((f) => { take(f); tidy(); store(); subs.forEach((fn) => fn()); });

  window.Club = {
    save, keep, RIVALS, TRAILS, BOOMS, UNLOCK, MAX, PER, level, into, needs, has, nameOf, on: (fn) => subs.push(fn),
    choose(k, v) { save.pick[k] = v; save.pickAt = Date.now(); keep(); },
    /** Adds a match's points. Returns the items it unlocked. */
    earn(n) { const was = level(); save.xp += n; const out = []; for (let l = was + 1; l <= level(); l++) out.push(...(UNLOCK[l] || [])); return out; },
  };
})();
