import { MODES, STEP, Run, LOOKS, ZONES } from './run.mjs';
import { Store } from './store.mjs';
import { Scene } from './scene.js';
import { Sound } from './audio.js';
import { runner } from './runner.js';

const $ = (id) => document.getElementById(id);
const scene = new Scene($('world'));
const store = new Store(() => {
  if (state === 'menu') select(save.mode);
  if ($('wardrobe').open) wardrobe();
});
const save = store.save;
const site = globalThis.GS; // reports runs to the site (/shared/gshell.js)
const sound = new Sound(save.sound);
const modes = [...$('modes').children];
const reasons = {
  fire: 'Dash into a fireball to reflect it, or jump over it.',
  wave: 'Slide under the blue blades. A dash won’t block them.',
  wall: 'Dash through the red wall just before impact.',
  gate: 'Slide under the gate when you reach the first coin.',
  blades: 'Slide below the blades or dash through them.',
  gap: 'Jump near the edge. Jump again in the air for extra distance.',
  spikes: 'Jump over the spikes or dash through them.',
  stakes: 'Follow the coin arc over the long spikes.',
  wheel: 'Jump over the wheel or dash to shatter it.',
};
let state = 'menu',
  run = null,
  carry = 0,
  last = 0,
  nextBeat = 0,
  beat = 0,
  milestone = 0;
let record = 0,
  redraw = true;
const hints = new Set();
function setState(s) {
  state = document.body.dataset.state = s;
  redraw = true;
  $('hud').hidden = state === 'menu';
  carry = 0;
  last = performance.now();
}
function select(mode) {
  save.mode = mode;
  modes.forEach((button, i) => button.setAttribute('aria-pressed', i === mode));
  $('best').textContent = save.bests[mode] + ' m';
  $('rushBest').textContent = save.rushBests[mode] ? 'Best · ' + save.rushBests[mode] + ' m' : 'Boss mode';
}
function icon(id, name, label) {
  $(id)
    .querySelector('use')
    .setAttribute('href', '#' + name);
  $(id).setAttribute('aria-label', label);
  $(id).title = label;
}
function soundIcon() {
  icon('sound', sound.enabled ? 'volume' : 'mute', sound.enabled ? 'Mute sound' : 'Enable sound');
}
function notify(text) {
  const n = $('notice');
  n.textContent = text;
  n.getAnimations().forEach((a) => a.cancel());
  n.animate([{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.73 }, { opacity: 0 }], {
    duration: 1300,
    fill: 'forwards',
  });
}
function feedback(type) {
  sound.play(type, run.coins);
  if (['save', 'hit', 'land', 'break', 'jump', 'double', 'slide', 'parry', 'gem', 'focus'].includes(type))
    scene.burst(type, run);
  if (type === 'zone') notify(ZONES[run.zone]);
  if (type === 'gem') notify('Air jump restored · +5');
  if (type === 'win') notify('Oni defeated · +15');
  if (type === 'focus') notify('Focus');
  if (type === 'parry') notify('Deflected!');
  if (type === 'save') notify('Shield broken');
  if (type === 'shield') notify('Shield ready');
  if (type === 'perfect') notify(run.chain > 1 ? 'Perfect × ' + run.chain : 'Perfect!');
}
function begin(rush = false) {
  record = (rush ? save.rushBests : save.bests)[save.mode];
  $('results').close();
  document.activeElement?.blur();
  sound.unlock();
  sound.play('start');
  site?.level(1);
  run = new Run(save.mode, feedback, Math.random, { rush, look: save.look, attempts: save.attempts });
  nextBeat = beat = milestone = 0;
  scene.particles.length = 0;
  scene.shake = 0;
  $('notice').textContent = '';
  setState('play');
  updateHud();
  if (!rush && run.jewels[0]?.x === run.objects[0].x) notify('Double jump for gems');
}

function finish() {
  const locked = LOOKS.filter((item) => save[item.stat] < item.target);
  store.bank(run);
  // Oni Rush keeps its own bests: only the distance of a normal run is the player's score on the site.
  if (run.rush) site?.fail('rush');
  else site?.score(run.meters);
  const unlocked = locked.filter((item) => save[item.stat] >= item.target);
  $('reward').textContent = unlocked.length
    ? 'Dojo unlock · ' + unlocked.map((item) => item.name).join(' + ')
    : '';
}

function showResults(paused) {
  setState(paused ? 'pause' : 'end');
  if (!paused) finish();
  else $('reward').textContent = '';
  $('level').textContent = (run.rush ? 'Oni Rush · ' : '') + MODES[save.mode];
  $('total').textContent = run.meters + ' m';
  $('high').textContent = (run.rush ? save.rushBests : save.bests)[save.mode] + ' m';
  $('coins').textContent = run.coins;
  $('combo').textContent = run.wins + ' Oni defeated · ' + run.gems + ' gems · ' + run.bestChain + ' best streak';
  $('outcome').textContent = paused ? 'Paused' : run.meters > record ? 'New best!' : 'Run over';
  $('reason').textContent = paused ? '' : reasons[run.over];
  $('again').querySelector('span').textContent = paused ? 'Resume' : 'Run again';
  $('again')
    .querySelector('use')
    .setAttribute('href', paused ? '#play' : '#retry');
  $('results').showModal();
  $('again').focus({ preventScroll: true });
}
function resume() {
  $('results').close();
  sound.unlock();
  document.activeElement?.blur();
  setState('play');
}
function menu() {
  if (state === 'pause') finish();
  $('results').close();
  run = null;
  select(save.mode);
  setState('menu');
}
function updateHud() {
  const put = (id, text) => {
    if ($(id).textContent !== text) $(id).textContent = text;
  };
  put('meters', String(run.meters));
  put('pace', MODES[save.mode] + ' · ' + Math.round(run.speed / 22) + ' m/s');
  put('gold', run.shield ? 'Shield' : run.charge + ' / 12');
  $('hud').classList.toggle('night', run.zone === 1 || run.zone === 0);
  $('focus').style.setProperty('--amount', run.slow ? run.slow / 1.6 : run.focus / 100);
  $('focus').disabled = run.slow > 0 || run.focus < 100;
  $('focus').classList.toggle('active', !!run.slow);
  const boss = run.boss;
  $('duel').hidden = !boss || boss.complete;
  if (boss && !boss.complete) {
    put('enemy', 'Oni ' + boss.number);
    put('hp', '◆ '.repeat(boss.target - boss.hits) + '◇ '.repeat(boss.hits));
    const shot = run.objects.find((o) => o.duel === boss && !o.broken && !o.passed);
    const imminent = shot && (shot.x - run.x) / shot.speed < 0.49;
    put(
      'command',
      !shot
        ? 'Escaped'
        : shot.kind === 'wave'
          ? imminent
            ? '↓ Slide now!'
            : 'Blue · Slide'
          : imminent
            ? 'Dash now!'
            : 'Dash to deflect',
    );
    $('duel').classList.toggle('urgent', !!imminent);
  }
  $('cooldown').style.transform = 'scaleX(' + Math.max(0, 1 - run.cool / 1.04) + ')';
  const next = run.objects.find((o) => !o.passed && !o.broken);
  if (
    next &&
    !next.duel &&
    !hints.has(next.action) &&
    (next.x - run.x) / run.speed < (next.action === 'double' ? 0.78 : 0.59)
  ) {
    hints.add(next.action);
    notify({ jump: 'Jump', slide: 'Slide', dash: 'Dash', double: 'Double jump' }[next.action]);
  }
  if (run.meters >= milestone + 250) {
    milestone += 250;
    if (!boss) notify(milestone + ' m');
  }
}
function again() {
  if (state === 'pause') resume();
  else begin(run.rush);
}
function choose(i) {
  sound.unlock();
  sound.play('select');
  select(i);
  store.keep(true);
}
modes.forEach((b, i) => (b.onclick = () => choose(i)));
$('start').onclick = () => begin();
$('rushStart').onclick = () => begin(true);
function wardrobe() {
  $('totals').textContent = save.coins + ' coins · ' + save.gems + ' gems · ' + save.wins + ' Oni defeated';
  $('outfits').replaceChildren(
    ...LOOKS.map((item, i) => {
      const button = document.createElement('button');
      const count = save[item.stat];
      button.disabled = count < item.target;
      button.setAttribute('aria-pressed', i === save.look);
      const label = button.disabled ? count + ' / ' + item.target : save.look === i ? 'Equipped' : 'Equip';
      button.innerHTML =
        '<canvas width="238" height="120"></canvas><span>' +
        item.name +
        '<small>' +
        item.goal +
        '</small></span><strong>' +
        label +
        '</strong>';
      runner(
        button.firstChild.getContext('2d'),
        { grounded: true, y: 0, stride: 0.4, landing: 0, time: 1, look: item },
        146,
        106,
      );
      button.onclick = () => {
        sound.unlock();
        sound.play('select');
        save.look = i;
        store.keep(true);
        wardrobe();
        $('outfits').children[i].focus();
      };
      return button;
    }),
  );
}
$('dojo').onclick = () => {
  wardrobe();
  $('wardrobe').showModal();
};
$('done').onclick = $('wardrobe').querySelector('.close').onclick = () => $('wardrobe').close();
$('again').onclick = again;
$('back').onclick = menu;
$('results').oncancel = (e) => {
  e.preventDefault();
  if (state === 'pause') resume();
  else menu();
};
$('help').onclick = () => {
  $('guide').showModal();
};
$('guide').querySelector('.close').onclick = $('got').onclick = () => $('guide').close();
$('sound').onclick = () => {
  sound.toggle();
  save.sound = sound.enabled;
  soundIcon();
  store.keep();
};
$('screen').hidden = !document.fullscreenEnabled;
$('screen').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    notify('Full screen unavailable');
  }
};
document.addEventListener('fullscreenchange', () =>
  icon(
    'screen',
    document.fullscreenElement ? 'shrink' : 'full',
    document.fullscreenElement ? 'Exit full screen' : 'Full screen',
  ),
);
$('pause').onclick = () => showResults(true);
const actions = {
  KeyF: 'focus',
  Space: 'jump',
  KeyW: 'jump',
  ArrowUp: 'jump',
  ArrowDown: 'slide',
  KeyS: 'slide',
  ArrowRight: 'dash',
  KeyD: 'dash',
  ShiftLeft: 'dash',
  ShiftRight: 'dash',
};
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || $('guide').open || $('wardrobe').open) return;
  const code = e.code;
  if (e.repeat && (actions[code] || ['Enter', 'KeyP', 'Escape'].includes(code))) {
    e.preventDefault();
    return;
  }
  if (state === 'play') {
    if (code === 'Escape' || code === 'KeyP') {
      e.preventDefault();
      showResults(true);
    } else if (actions[code]) {
      e.preventDefault();
      run.action(actions[code]);
    }
    return;
  }
  if (state === 'menu' && ['ArrowLeft', 'ArrowRight'].includes(code)) {
    e.preventDefault();
    choose(wrapMode(save.mode + (code === 'ArrowRight' ? 1 : -1)));
    return;
  }
  if (code === 'KeyP' && state === 'pause') {
    resume();
    return;
  }
  if (code === 'Enter' && e.target.closest?.('button')) return;
  if (code === 'Space' || code === 'Enter') {
    e.preventDefault();
    if (state === 'menu') begin();
    else if (state === 'pause' || state === 'end') again();
  }
});
function wrapMode(i) {
  return (i + modes.length) % modes.length;
}
addEventListener('pointerdown', (e) => {
  if (state !== 'play') return;
  const button = e.target.closest('button');
  if (button && !button.dataset.action) return;
  e.preventDefault();
  run.action(button?.dataset.action || (e.button === 2 ? 'dash' : 'jump'));
});
addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('resize', () => {
  scene.resize();
  redraw = true;
});
function autoPause() {
  if (state === 'play') showResults(true);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) autoPause();
});
addEventListener('blur', autoPause);

let endAt = 0,
  previousMenuFrame = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.max(0, Math.min(0.08, (now - last) / 1000));
  last = now;
  if (state === 'play') {
    carry += dt * run.timeScale;
    while (carry >= STEP && !run.over) {
      run.step();
      carry -= STEP;
      if (run.time > nextBeat) {
        sound.beat(beat++, !!run.boss, run.zone);
        nextBeat += 0.294 - run.speed * 0.00008;
      }
    }
    updateHud();
    if (run.over) {
      endAt = now;
      setState('hit');
      feedback('hit');
    }
  }
  if (state === 'hit' && now - endAt > 360) showResults(false);
  if ((state === 'end' || state === 'pause') && !redraw) return;
  if (state === 'menu') {
    if (now - previousMenuFrame < 32) return;
    previousMenuFrame = now;
  }
  scene.draw(run, now / 1000, state === 'pause' ? 0 : dt);
  redraw = false;
}
select(save.mode);
soundIcon();
requestAnimationFrame(frame);

// For the card's clip and for trying things out.
if (location.hash === '#test')
  window.ronin = {
    store,
    scene,
    begin,
    get run() {
      return run;
    },
    get state() {
      return state;
    },
  };
