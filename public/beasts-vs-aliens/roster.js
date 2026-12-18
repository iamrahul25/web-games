/* Field guide: every beast and alien, animated, with what each one does. */
(() => {
'use strict';
const { INK, ell, BEASTS, ALIENS } = window.BVA;
const $ = id => document.getElementById(id);
const grid = $('grid'), big = $('big'), bctx = big.getContext('2d');

// how much to shrink each character so it fits a card (most are about 110 units tall)
const FIT = { hen: 0.95, glowbug: 1.1, mole: 1.05, tortoise: 0.98, porcupine: 0.9, skunk: 0.9, hive: 0.92, llama: 0.76, bear: 0.7, rooster: 0.9, cow: 0.86, goat: 0.98, owl: 1.08,
  blorp: 0.78, domehead: 0.82, zipper: 1.05, splitter: 0.95, shield: 0.82, hopper: 0.98, blinker: 0.8, cloaker: 0.95, gobbler: 0.62, saucer: 1.1, grabbler: 0.92, medic: 0.86, brood: 0.76, mothership: 0.6 };
const LIFT = { saucer: 18, mothership: 52 };   // flyers sit lower in the frame so they stay in view

let side = 'beasts', sel = null, pose = 'idle';
const cards = [];

function eggIcon(canvas) {
  const c = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
  c.save(); c.translate(w / 2, h / 2); c.scale(w / 34, w / 34);
  const g = c.createLinearGradient(-14, -18, 14, 18); g.addColorStop(0, '#fff5a8'); g.addColorStop(0.5, '#ffc93c'); g.addColorStop(1, '#f09a1a');
  c.beginPath(); c.moveTo(0, -19); c.bezierCurveTo(12, -19, 16, 2, 15, 7); c.bezierCurveTo(14, 16, 7, 18, 0, 18); c.bezierCurveTo(-7, 18, -14, 16, -15, 7); c.bezierCurveTo(-16, 2, -12, -19, 0, -19); c.closePath();
  c.fillStyle = g; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
  ell(c, -5, -6, 3, 5.5, 'rgba(255,255,255,.85)', 0, 0.3);
  c.restore();
}

// the options a pose hands to a draw function
function poseOpts(def, kind, t) {
  const alien = ALIENS.includes(def);
  const o = { walk: alien ? t * 0.8 : undefined };
  if (kind === 'act') { o.act = def.id === 'mole' ? 1 : Math.pow(Math.max(0, Math.sin(t * 2.2)), 0.6); o.chompT = t; }
  if (kind === 'hurt') { o.hurt = true; o.hp = 2; o.max = 10; o.hit = (t % 1.6) < 0.12 ? 1 : 0; }
  return o;
}

function paint(c, def, w, h, s, kind, t, base = 0.92) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h);
  c.save(); c.translate(w / 2, h * base - (LIFT[def.id] || 0) * s); c.scale(s, s);
  def.draw(c, t, poseOpts(def, kind, t));
  c.restore();
}

function build() {
  const list = side === 'beasts' ? BEASTS : ALIENS;
  document.body.dataset.side = side;
  grid.className = side;
  $('detail').className = side;
  document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.side === side));
  grid.textContent = ''; cards.length = 0;
  list.forEach((def, i) => {
    const b = document.createElement('button');
    b.className = 'gcard'; b.style.animationDelay = i * 0.03 + 's';
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = `<div class="pic"><canvas width="320" height="300"></canvas>${def.ready ? '<span class="badge">In game</span>' : ''}${def.cost ? `<span class="chip"><canvas width="30" height="36"></canvas>${def.cost}</span>` : def.boss ? '<span class="chip boss">Boss</span>' : ''}</div><div class="meta"><b>${def.name}</b><i>${def.role}</i></div>`;
    b.setAttribute('aria-label', `${def.name}, ${def.role}`);
    const chip = b.querySelector('.chip canvas'); if (chip) eggIcon(chip);
    b.addEventListener('click', () => select(def));
    b.addEventListener('pointerenter', () => { card.hover = true; });
    b.addEventListener('pointerleave', () => { card.hover = false; });
    const card = { def, el: b, c: b.querySelector('canvas').getContext('2d'), hover: false };
    cards.push(card); grid.append(b);
  });
  select(list[0], true);
}

function select(def, quiet) {
  sel = def;
  cards.forEach(cd => cd.el.setAttribute('aria-pressed', cd.def === def));
  $('dName').textContent = def.name;
  $('dRole').textContent = def.role;
  $('dReady').hidden = !def.ready;
  $('dBlurb').textContent = def.blurb;
  $('dAbility').textContent = def.ability;
  const cost = $('dCost');
  cost.textContent = '';
  if (def.cost) { const cv = document.createElement('canvas'); cv.width = 40; cv.height = 48; eggIcon(cv); cost.append(cv, def.cost); }
  $('dStats').innerHTML = Object.entries(def.stats).map(([k, v]) => `<div><dt>${k}</dt><dd aria-label="${v} of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= v ? 'on' : ''}"></i>`).join('')}</dd></div>`).join('');
  if (!quiet) document.body.classList.add('open');
}

document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => { if (side !== b.dataset.side) { side = b.dataset.side; build(); } }));
document.querySelectorAll('.poses button').forEach(b => b.addEventListener('click', () => {
  pose = b.dataset.pose;
  document.querySelectorAll('.poses button').forEach(x => x.setAttribute('aria-checked', x === b));
}));
$('closeBtn').addEventListener('click', () => document.body.classList.remove('open'));
addEventListener('keydown', e => { if (e.key === 'Escape') document.body.classList.remove('open'); });
$('nBeasts').textContent = BEASTS.length; $('nAliens').textContent = ALIENS.length;

function frame(now) {
  const t = now / 1000;
  for (const cd of cards) paint(cd.c, cd.def, 320, 300, 2 * (FIT[cd.def.id] || 0.8), cd.hover ? 'act' : 'idle', t + cd.def.name.length);
  if (sel) {
    paint(bctx, sel, 560, 420, 2.5 * (FIT[sel.id] || 0.8), pose, t, 0.8);
  }
  requestAnimationFrame(frame);
}
build();
requestAnimationFrame(frame);
})();
