/* Hill Hopper: the garage, the scene list and what things cost. Prices and parts are in engine.js, the save and the parked car in
   game.js, which hands itself over in `init`. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id), { SCENES, VEHICLES, PARTS, LEVELS, cost } = Hill, RIDES = Object.keys(VEHICLES), PAINT_GEMS = 3;
  const num = (n) => Math.floor(n).toLocaleString('en-US');
  const ICON = {
    engine: '<path d="M4 10v6M4 13h3M7 9h3l1.500-2H16l1.500 2.500H20V17h-2.500L16 19H10l-3-2.500zM11 4.500h5M13.500 4.500V7"/>',
    susp: '<path d="M6 4h12M6 20h12M8 7l8 2.500L8 12l8 2.500L8 17M12 4v2M12 18v2"/>',
    tyres: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="3.500"/><path d="M12 3.500v3M12 17.500v3M3.500 12h3M17.500 12h3M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2"/>',
    tank: '<path d="M6 8.500h12V20H6zM9 8.500V5h5l2 3.500M9 12l6 5M15 12l-6 5"/>',
  };
  let G, S;
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  const pic = (kind, size = 44) => { const c = Scene.canvas(size, size), g = c.getContext('2d'); if (kind === 'coin') { g.setTransform(1, 0, 0, -1, size / 2, size / 2); Scene.paintCoin(g, 100, size * .46); } else { g.setTransform(size * 1.25, 0, 0, -size * 1.25, size / 2, size / 2); Scene.paintGem(g); } return c; };
  const level = (id, part) => S.up[id]?.[part] || 0;

  /** Take the price from the purse, or shake it when there is not enough. */
  function pay(coins, gems = 0) {
    if (S.coins < coins || S.gems < gems) { Snd.play('no'); const p = $(S.coins < coins ? 'walletCoins' : 'walletGems').parentNode; p.classList.remove('poor'); void p.offsetWidth; p.classList.add('poor'); return false; }
    G.spend(coins, gems); Snd.play('buy'); return true;
  }

  /** What the player is saving for: the cheapest scene or vehicle still locked. */
  function goal() {
    const open = [...Object.entries(SCENES).filter(([k]) => !S.scenes.includes(k)), ...Object.entries(VEHICLES).filter(([k]) => !S.rides.includes(k))].map(([, v]) => v).sort((a, b) => a.price - b.price)[0];
    return !open ? '' : S.coins >= open.price ? `You can afford ${open.name}.` : `${num(open.price - S.coins)} more coins for ${open.name}.`;
  }
  const canUpgrade = () => Object.keys(PARTS).some((p) => level(S.ride, p) < LEVELS && cost(S.ride, p, level(S.ride, p)) <= S.coins);

  function snap(c, id) {
    // the parked vehicle, side on
    const g = c.getContext('2d'), w = new Hill.World({ scene: 'meadow', vehicle: G.vehicle(id) }), V = w.veh, k = c.width / (id === 'truck' ? 5.2 : id === 'bike' ? 4.4 : 4.6); for (const b of [w.car, ...w.wheels]) { b.dx = b.x; b.dy = b.y; b.da = 0; } w.parked = true;
    g.setTransform(1, 0, 0, 1, 0, 0); const q = g.createLinearGradient(0, 0, 0, c.height); q.addColorStop(0, '#8ccbe8'); q.addColorStop(1, '#d8f0ec'); g.fillStyle = q; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#74bd3d'; g.fillRect(0, c.height * .84, c.width, c.height); g.fillStyle = '#4a9734'; g.fillRect(0, c.height * .93, c.width, c.height);
    g.setTransform(k, 0, 0, -k, c.width * .5, c.height * .88); Car.setup(V); Car.draw(g, w, { x: w.car.x, y: w.car.y, a: 0 }, Car.newDriver(), 1, G.coat(id)); Car.setup(G.vehicle(G.shown));
  }
  /** Everything on the title and the purse. */
  function refresh() {
    $('walletCoins').textContent = num(S.coins); $('walletGems').textContent = num(S.gems); $('placeName').textContent = SCENES[S.scene].name; const b = S.best[S.scene]; $('placeBest').textContent = b > 1 ? `Best ${num(b)} m` : 'Not driven yet';
    $('garageNote').textContent = canUpgrade() ? 'You can afford an upgrade' : VEHICLES[S.ride].name; $('garageBtn').classList.toggle('new', canUpgrade());
    Scene.postcard($('sceneThumb'), S.scene); snap($('rideThumb'), S.ride);
  }

  // ------------------------------------------------------------------ garage
  function garage() { G.open('garage'); G.park(S.ride); shop(); }
  function turn(by) { const i = RIDES.indexOf(G.shown); Snd.play('click'); pick(RIDES[(i + by + RIDES.length) % RIDES.length]); }
  function pick(id) { if (S.rides.includes(id)) { S.ride = id; G.keep(true); } G.park(id); shop(); $('garage').querySelector('.scroll').scrollTop = 0; }
  function shop() {
    const id = G.shown, V = VEHICLES[id], mine = S.rides.includes(id); $('walletCoins').textContent = num(S.coins); $('walletGems').textContent = num(S.gems);
    $('rideTitle').textContent = V.name; $('rideNote').textContent = V.note; $('owned').hidden = !mine; $('shopDrive').classList.toggle('dear', !mine); $('shopDrive').disabled = !mine;
    // a locked vehicle shows what it is good at, and its price
    const T = G.vehicle(id), top = [['Speed', (T.engine.top - 12) / 20], ['Pull', T.engine.torque / T.wheel.r / T.mass / 15], ['Grip', (T.tyre.mu - .95) / 1.1], ['Agility', T.air / T.inertia / 9], ['Travel', (T.susp.bump + T.susp.droop) / 1.05]];
    $('traits').replaceChildren(...top.map(([n, v]) => { const t = el('div', 'trait', `<span>${n}</span><i></i>`); t.lastChild.style.setProperty('--v', Math.round(Math.max(.08, Math.min(1, v)) * 100) + '%'); return t; }));
    const buy = $('buyRide'); buy.hidden = mine; buy.classList.toggle('dear', S.coins < V.price); buy.replaceChildren('Buy', pic('coin'), num(V.price)); if (!mine) return;
    $('partList').replaceChildren(...Object.entries(PARTS).map(([p, P]) => {
      const n = level(id, p), full = n >= LEVELS, c = cost(id, p, n), row = el('div', 'part', `<svg viewBox="0 0 24 24">${ICON[p]}</svg><b>${P.name}<small>${full ? 'Maxed out' : 'Level ' + n}</small></b>`), pips = el('div', 'pips', Array.from({ length: LEVELS }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')), btn = el('button', 'price' + (full ? ' full' : S.coins < c ? ' dear' : ''));
      if (full) btn.textContent = 'Full'; else btn.append(pic('coin'), num(c)); btn.setAttribute('aria-label', full ? `${P.name} is at its highest level` : `${P.name}, ${P.note.toLowerCase()}: ${c} coins`); btn.title = P.note;
      btn.onclick = () => { if (full || !pay(c)) return; (S.up[id] ||= {})[p] = n + 1; G.keep(); G.refit(); shop(); }; row.append(btn, pips); return row;
    }));
    $('setHeight').value = S.set[id]?.height || 0; $('setStiff').value = S.set[id]?.stiff || 0;
    const own = S.paints[id] || [0]; $('coats').replaceChildren(...Car.ART[id].paints.map(([a, b, c, stripe], i) => {
      const has = own.includes(i), on = (S.paint[id] || 0) === i, q = el('button', 'coat' + (on ? ' on' : '')); q.style.background = `linear-gradient(135deg,${a} 0 18%,${b} 18% 52%,${stripe} 52% 66%,${c} 66%)`; q.setAttribute('aria-label', `Paint ${i + 1}` + (has ? '' : `, ${PAINT_GEMS} gems`)); if (!has) { const t = el('span'); t.append(PAINT_GEMS, pic('gem', 28)); q.append(t); }
      q.onclick = () => { if (!has) { if (!pay(0, PAINT_GEMS)) return; S.paints[id] = [...own, i]; } else Snd.play('click'); S.paint[id] = i; G.keep(true); shop(); }; return q;
    }));
  }

  // ------------------------------------------------------------------ scenes
  function scenes() {
    G.open('scenes');
    $('sceneList').replaceChildren(...Object.entries(SCENES).map(([id, s]) => {
      const mine = S.scenes.includes(id), b = S.best[id], q = el('button', 'scene' + (mine ? '' : ' locked') + (id === S.scene ? ' here' : '')), c = Scene.canvas(340, 216), t = el('span', '', `<b>${s.name}</b><p>${s.note}</p>`), e = el('em'); c.className = 'card'; Scene.postcard(c, id, id === 'meadow' ? 150 : 170);
      if (mine) e.textContent = b > 1 ? `Best ${num(b)} m` : 'Not driven yet'; else e.append(pic('coin'), num(s.price)); t.append(e); q.append(c, t);
      q.onclick = () => { if (!mine) { if (!pay(s.price)) return; S.scenes.push(id); } else Snd.play('click'); G.travel(id); }; return q;
    }));
  }

  window.Menu = {
    init(game) {
      G = game; S = game.save; $('prevRide').onclick = () => turn(-1); $('nextRide').onclick = () => turn(1);
      $('buyRide').onclick = () => { const id = G.shown; if (S.rides.includes(id) || !pay(VEHICLES[id].price)) return; S.rides.push(id); S.ride = id; G.keep(true); G.park(id); shop(); };
      for (const [id, k] of [['setHeight', 'height'], ['setStiff', 'stiff']]) $(id).oninput = (e) => { (S.set[G.shown] ||= {})[k] = +e.target.value; G.keep(true); G.refit(); };
    },
    refresh, garage, scenes, goal,
  };
})();
