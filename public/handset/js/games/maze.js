import { THREE, C, mat, mesh, rbox, cyl, ball, paint, glow } from '../stage.js';
import { build, Marble, M } from './maze-sim.js';
import { tilt } from '../bots.js';
export const info = { id: 'maze', name: 'Tilt maze', how: 'Tilt to roll the marble home', demo: 'tray', styles: ['tray', 'thumb'], hint: 'Hold the phone flat like a tray, screen up. The board copies every tilt.', max: 4, count: true,
  options: [{ id: 'boards', label: 'Boards', values: [3, 5], names: ['Three', 'Five'], at: 0 }] };

export function create(x) {
  const { stage, opts } = x, players = [...x.players, ...x.bots], n = players.length, cols = n === 4 ? 2 : n, rows = Math.ceil(n / cols), root = stage.set({ bg: '#17766f', light: [-2.6, 7, 2.4], reach: 1.4 + cols * 1.1, sun: 2.6 }), seed = Math.floor(Math.random() * 1e6), CW = 2.1, CH = 1.62;
  mesh(new THREE.PlaneGeometry(40, 40), mat('#17766f', { roughness: .95 }), { at: [0, -.43, 0], turn: [-Math.PI / 2, 0, 0], cast: false, parent: root }); mesh(new THREE.PlaneGeometry(4 + cols * 1.6, 4 + cols * 1.6), new THREE.MeshStandardMaterial({ roughness: .95, map: paint(1024, 1024, (c, w, h) => { c.fillStyle = '#17766f'; c.fillRect(0, 0, w, h); c.translate(-w * .1, 0); [C.mustard, C.tomato, C.pink, C.ivory].forEach((k, i) => { c.strokeStyle = k; c.lineWidth = 15; c.beginPath(); c.moveTo(0, h * .3 + i * 15.5); c.lineTo(w * .52, h * .3 + i * 15.5); c.arc(w * .52, h * .52, h * .22 - i * 15.5, -Math.PI / 2, Math.PI / 2); c.lineTo(0, h * .74 - i * 15.5); c.stroke(); }); }) }), { at: [0, -.42, 0], turn: [-Math.PI / 2, 0, 0], cast: false, parent: root });
  let t = 0, over = false;
  const seats = players.map((p, i) => { const c = i % cols, r = Math.floor(i / cols), at = [(c - (cols - 1) / 2) * CW, 0, (r - (rows - 1) / 2) * CH], base = new THREE.Group(); base.position.set(...at); root.add(base); mesh(cyl(.34, .3, .44), p.color, { at: [0, -.27, 0], parent: base }); mesh(ball(.13), C.ivory, { at: [0, -.1, 0], parent: base }); return { p, base, level: 0, tx: 0, ty: 0, falls: 0, time: 0, next: 0, board: null }; });
  function load(s) {
    s.board?.removeFromParent(); const m = build(s.level, seed), k = Math.min(1.78 / m.w, 1.32 / m.h), g = new THREE.Group(); s.board = g; s.maze = m; s.k = k; s.mb = new Marble(m); s.base.add(g); const X = v => (v - m.w / 2) * k, Zz = v => (v - m.h / 2) * k;
    mesh(rbox(m.w * k + .14, .09, m.h * k + .14, .06, .02), s.p.color, { at: [0, -.055, 0], parent: g });
    const S = 1400 / m.w; mesh(new THREE.PlaneGeometry(m.w * k, m.h * k), new THREE.MeshStandardMaterial({ roughness: .55, map: paint(1400, Math.round(1400 * m.h / m.w), (c, w, h) => { c.fillStyle = '#ecb878'; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { c.strokeStyle = i % 3 ? '#c9864238' : '#fff0d040'; c.lineWidth = 2 + i % 4; c.beginPath(); const y = i / 90 * h; c.moveTo(0, y); c.bezierCurveTo(w * .3, y + 16 * Math.sin(i), w * .6, y - 16 * Math.cos(i * 2), w, y + 5); c.stroke(); }
      const [sx, sy] = [m.start.x * S, m.start.y * S]; c.strokeStyle = C.ivory; c.lineWidth = S * .04; c.beginPath(); c.arc(sx, sy, S * .3, 0, 7); c.stroke();
      for (const o of m.holes) { c.fillStyle = '#8b5424'; c.beginPath(); c.arc(o.x * S, o.y * S, M.hole * S * 1.1, 0, 7); c.fill(); const g2 = c.createRadialGradient(o.x * S - S * .05, o.y * S + S * .06, S * .02, o.x * S, o.y * S, M.hole * S); g2.addColorStop(0, '#3a1f35'); g2.addColorStop(1, '#170a1d'); c.fillStyle = g2; c.beginPath(); c.arc(o.x * S, o.y * S, M.hole * S, 0, 7); c.fill(); }
      const [ux, uy] = [m.cup.x * S, m.cup.y * S]; c.fillStyle = C.teal; c.beginPath(); c.arc(ux, uy, S * .36, 0, 7); c.fill(); c.fillStyle = C.mustard; c.beginPath(); c.arc(ux, uy, S * .28, 0, 7); c.fill(); c.fillStyle = C.teal; c.beginPath(); c.arc(ux, uy, S * .13, 0, 7); c.fill(); }) }), { at: [0, .001, 0], turn: [-Math.PI / 2, 0, 0], cast: false, parent: g });
    for (const w of m.walls) mesh(rbox((w.x1 - w.x0) * k, .1, (w.y1 - w.y0) * k, .008, .006), C.ivory, { at: [X((w.x0 + w.x1) / 2), .05, Zz((w.y0 + w.y1) / 2)], parent: g });
    s.ring = mesh(new THREE.TorusGeometry(.33 * k, .02 * k, 8, 40), glow(C.mustard), { at: [X(m.cup.x), .02, Zz(m.cup.y)], turn: [Math.PI / 2, 0, 0], cast: false, take: false, parent: g });
    s.ball = mesh(ball(M.ball * k), new THREE.MeshStandardMaterial({ color: '#e9edf0', metalness: .92, roughness: .14, envMapIntensity: 1.8 }), { parent: g }); s.X = X; s.Z = Zz;
  }
  seats.forEach(load); const place = cut => { const d = stage.fit(cols * CW + .35, rows * CH * .95 + .75, 32); stage.view([0, d * .9, d * .44], [0, 0, -.04], 32, cut); }; place(true); stage.onsize = () => place(true);
  const clock = v => `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, '0')}`, score = () => x.hud.scores(seats.map(s => ({ name: s.p.name, color: s.p.color, value: `${Math.min(s.level + 1, opts.boards)}/${opts.boards}`, note: s.falls ? `${s.falls} ${s.falls === 1 ? 'fall' : 'falls'}` : '' }))); score();
  for (const p of players) x.pad(p, { pad: 'play', kind: 'tray', title: 'Board 1', hint: 'Miss the holes. Reach the yellow cup.' });
  return {
    update(dt) {
      t += dt; if (!over) x.hud.clock(clock(t), false);
      for (const s of seats) {
        const i = s.p.input, b = s.mb; if (s.p.bot) { const a = tilt(s.mind ||= {}, b, s.maze, s.p.bot); i.x = a.x; i.y = -a.y; } s.tx += (i.x - s.tx) * Math.min(1, dt * 16); s.ty += (-i.y - s.ty) * Math.min(1, dt * 16); s.board.rotation.set(s.ty * .3, 0, -s.tx * .3);
        const from = [b.x, b.y]; if (!over && !s.next) for (const e of b.step(dt, s.tx, s.ty)) { const at = s.board.localToWorld(new THREE.Vector3(s.X(b.x), .05, s.Z(b.y))); if (e.k === 'knock') { x.sfx('marble', e.v); if (e.v > .3) x.buzz(s.p, 6 + e.v * 12); } else if (e.k === 'fall') { s.falls++; x.sfx('fall'); x.buzz(s.p, [50, 40, 160], 'fall'); x.say(s.p, 'Down the hole', 'Back to the start of this board'); x.hud.pop(at, 'Down the hole', C.ivory); score(); } else if (e.k === 'cup') { x.sfx('cup'); x.buzz(s.p, [40, 40, 40, 40, 90], 'cup'); stage.burst(at, [C.mustard, C.ivory, s.p.color], 34, 2.6, .035, .9); s.next = 1.1; if (s.level + 1 >= opts.boards) finish(s); else x.say(s.p, 'Board cleared', `Next: board ${s.level + 2}`); } }
        if (s.next && !over) { s.next -= dt; if (s.next <= 0) { s.next = 0; s.level++; load(s); score(); x.say(s.p, `Board ${s.level + 1}`, 'Miss the holes. Reach the yellow cup.'); } }
        const r = M.ball * s.k, dx = (b.x - from[0]) * s.k, dz = (b.y - from[1]) * s.k; if (Math.hypot(dx, dz) < .3) { s.ball.rotateOnWorldAxis(new THREE.Vector3(1, 0, 0), dz / r); s.ball.rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), -dx / r); } s.ball.position.set(s.X(b.x), b.into ? r - b.sink * .7 : r + .002, s.Z(b.y)); s.ball.scale.setScalar(b.into ? Math.max(.01, 1 - b.sink * 1.5) : 1); s.ring.scale.setScalar(1 + Math.sin(t * 4) * .09);
      }
    }, event() {}, seats,
  };
  function finish(w) { over = true; const r = [...seats].sort((a, b) => (b === w) - (a === w) || b.level - a.level); x.end({ title: n === 1 ? `Finished in ${clock(t)}` : `${w.p.name} wins`, happy: !w.p.bot, note: n === 1 ? (w.falls ? `${w.falls} ${w.falls === 1 ? 'fall' : 'falls'} on the way` : 'Not a single fall') : '', rows: n === 1 ? [] : r.map(s => ({ name: s.p.name, color: s.p.color, value: s === w ? clock(t) : `Board ${s.level + 1}` })), winners: [w.p], record: n === 1 ? { key: 'maze.' + opts.boards, value: Math.round(t), low: true, label: `Best for ${opts.boards} boards`, unit: 'seconds' } : null }); }
}
