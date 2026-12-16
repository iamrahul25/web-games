/* Hill Hopper: the bike, the monster truck and the racer. Each is three painters in the chassis' frame: `links` (what joins the wheels
   to it), `back` (behind the driver) and `front` (in front). o: { V, hubs, paint, stop, gas, over, dead, t }. */
(function () {
  'use strict';
  const { sin, PI } = Math, TAU = PI * 2, { ART, paints, kit } = Car, { path, skin, line, box, coil, body, INK } = kit, { dot } = Scene;
  const glow = (g, x, y, r, a) => { g.globalAlpha = a; g.drawImage(Scene.puffs.glow, x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };
  const lamp = (g, x, y, r, over) => { dot(g, x, y, r * 1.35, INK); dot(g, x, y, r, over ? '#d8cfae' : '#fff4b5'); if (!over) glow(g, x, y, r * 4, .5); };
  const bar = (g, a, b, c, w) => { line(g, INK, w + .055, a, b); line(g, c, w, a, b); };

  // ------------------------------------------------------------------ Grasshopper, a dirt bike
  ART.bike = {
    wheel: 'dirt', paints: paints('#b8e35f', '#6db33a', '#3d7d29', '#fff3d6'), hand: [.32, .52], foot: [-.12, -.43],
    links(g, { hubs: [r, f] }) {
      // swing arm, its shock, and the fork that slides with the front wheel
      bar(g, [-.12, -.2], r, '#9aa3ab', .075); coil(g, -.22, .26, r[0] + .3, r[1] + .1);
      bar(g, [.5, .52], [.68, .02], '#59626a', .1); bar(g, [.66, .08], f, '#d7dde2', .06);
    },
    back(g, { paint, gas, t }) {
      // pipe, engine and frame
      line(g, INK, .16, [.2, -.2], [.34, -.42, .05, -.4], [-.5, -.16], [-.9, .12]); line(g, '#a9b1b8', .09, [.2, -.2], [.34, -.42, .05, -.4], [-.5, -.16]); line(g, '#d7dde2', .12, [-.55, -.13], [-.9, .12]); if (gas && sin(t * 41) > .2) { dot(g, -1, .17, .09, '#ffb03a'); dot(g, -.97, .16, .05, '#fff0b8'); }
      path(g, [[-.2, -.36], [-.24, .02], [.02, .12], [.26, .04], [.28, -.3], [.12, -.4]]); skin(g, '#59626a', .05); for (let i = 0; i < 4; i++) line(g, '#8b959c', .03, [-.02, -.06 + i * .045], [.22, -.1 + i * .045]); dot(g, -.02, -.22, .12, INK); dot(g, -.02, -.22, .09, '#9aa3ab');
      bar(g, [.48, .5], [.24, -.34], paint[2], .06); bar(g, [.48, .5], [-.2, .2], paint[2], .06); bar(g, [-.2, .2], [-.14, -.3], paint[2], .06); bar(g, [.24, -.34], [-.14, -.34], paint[2], .06); bar(g, [-.2, .2], [-.82, .36], paint[2], .05);
    },
    front(g, { V, hubs: [, f], paint, over, stop }) {
      // seat, tail, tank and the plate with the paw
      path(g, [[-.98, .4], [-.96, .5, -.8, .49], [-.1, .45], [.04, .44, .02, .34], [-.5, .33]]); skin(g, '#3a3036', .045);
      path(g, [[-.5, .33], [-1.12, .46], [-1.16, .37], [-.6, .16], [-.3, .16], [-.24, .3]]); skin(g, body(g, paint, .46, .1), .045); box(g, -1.16, .36, .07, .09, .03, stop ? '#ff3b2f' : '#a3221c'); if (stop) glow(g, -1.13, .4, .26, .7);
      path(g, [[-.08, .3], [-.02, .5, .16, .54], [.4, .54, .5, .42], [.4, .12], [.2, .06, .1, .1]]); skin(g, body(g, paint, .56, .06), .05); line(g, 'rgba(255,255,255,.5)', .03, [.06, .46], [.22, .5, .38, .44]); path(g, [[.12, .14], [.3, .4], [.44, .36], [.34, .14]]); g.fillStyle = paint[3]; g.fill();
      bar(g, [.46, .66], [.56, .4], '#59626a', .06); line(g, INK, .1, [.44, .74], [.54, .68]); dot(g, .45, .745, .065, INK); path(g, [[.52, .72], [.72, .62], [.78, .34], [.64, .3], [.54, .42]]); skin(g, paint[3], .045); dot(g, .66, .52, .05, '#2f8f8b'); for (const [x, y] of [[.6, .58], [.645, .605], [.69, .6], [.725, .565]]) dot(g, x, y, .02, '#2f8f8b'); lamp(g, .76, .4, .055, over);
      // the mudguard rides on the fork, the peg under the boot
      const y = Math.max(f[1] + V.wheel.r + .07, .1); path(g, [[.36, y + .06], [.6, y + .19, .86, y + .12], [1.12, y + .06, 1.3, y - .1], [1.08, y - .02, .84, y + .02], [.6, y + .06, .36, y + .06]]); skin(g, body(g, paint, y + .2, y - .1), .04); bar(g, [-.3, -.22], [-.1, -.22], '#9aa3ab', .05);
    },
  };

  // ------------------------------------------------------------------ Big Tilly, a monster truck
  ART.truck = {
    wheel: 'giant', paints: paints('#b98cff', '#8347d6', '#4f2796', '#ffd24a'),
    links(g, { V, hubs }) {
      for (const [i, h] of hubs.entries()) { const s = i ? -1 : 1; bar(g, [V.mounts[i].x + s * 1.1, -.34], h, '#e8452e', .09); bar(g, [V.mounts[i].x + s * 1, -.06], [h[0], h[1] + .16], '#e8452e', .07); }
      box(g, -1.5, -.42, 3, .2, .06, INK); box(g, -1.46, -.385, 2.92, .12, .04, '#59626a');
    },
    back(g, { V, hubs, t, gas }) {
      V.mounts.forEach((m, i) => { for (const o of [-.17, .17]) coil(g, m.x + o + (i ? -.04 : .04), .3, hubs[i][0] + o * .6, hubs[i][1] + .05); });
      for (const x of [-.98, -.8]) { line(g, INK, .16, [x, .5], [x, 1.3]); line(g, '#c9d1d6', .1, [x, .5], [x, 1.3]); line(g, '#fff', .025, [x + .02, .6], [x + .02, 1.25]); if (gas && sin(t * 43 + x * 9) > 0) { g.fillStyle = '#ff9a2e'; g.beginPath(); g.ellipse(x - .04, 1.46, .07, .16 + .05 * sin(t * 60), .2, 0, TAU); g.fill(); g.fillStyle = '#fff0b8'; g.beginPath(); g.ellipse(x - .02, 1.4, .035, .08, .2, 0, TAU); g.fill(); } }
      path(g, [[-.72, .4], [-.78, 1.02], [-.76, 1.13, -.64, 1.11], [-.52, 1.09, -.52, 1], [-.46, .42]]); skin(g, '#3a3036');
    },
    front(g, { paint, over, stop }) {
      path(g, [[.62, .62], [.44, 1.12], [.5, 1.14], [.7, .64]]); g.fillStyle = 'rgba(205,240,250,.5)'; g.fill(); bar(g, [.65, .62], [.46, 1.14], paint[3], .045);
      // a short pickup body, high over the wheels
      path(g, [[-1.96, .02], [-2, .56], [-2, .64, -1.9, .64], [-.84, .64], [-.76, .64, -.74, .56], [-.7, .36, -.56, .34], [.3, .34], [.44, .36, .48, .5], [.54, .68, .7, .68], [1.4, .66], [1.94, .62, 2.02, .48], [2.08, .3, 2.04, .06], [1.96, -.02], [1.94, .3, 1.35, .3], [.78, .3, .74, -.16], [.7, -.28, .6, -.28], [-.6, -.28], [-.7, -.28, -.74, -.16], [-.78, .3, -1.35, .3], [-1.92, .3, -1.96, .02]]); skin(g, body(g, paint, .68, -.28), .06);
      g.save(); g.clip();
      // flames lick back from the front wheel
      path(g, [[2.1, .4], [1.5, .56, .9, .6], [1.1, .5], [.7, .5, .3, .34], [.62, .38], [.4, .2, -.1, .16], [.3, .16], [.1, -.04, -.5, -.06], [.3, -.12, .7, .06], [.8, .34, 1.35, .34], [1.9, .34, 2, .1]]); g.fillStyle = paint[3]; g.fill(); path(g, [[2.1, .34], [1.5, .48, 1.1, .5], [.8, .42, .62, .3], [.5, .14, .2, .08], [.6, .1, .74, .16], [.9, .36, 1.35, .37], [1.9, .36, 2.1, .2]]); g.fillStyle = '#ff7a3a'; g.fill();
      line(g, 'rgba(255,255,255,.45)', .035, [-1.9, .59], [-.88, .59]); line(g, 'rgba(255,255,255,.45)', .035, [.7, .63], [1.4, .61]); g.restore();
      line(g, 'rgba(40,15,60,.6)', .025, [-.5, .3], [-.5, -.26]); line(g, 'rgba(40,15,60,.6)', .025, [.36, .34], [.36, -.26]); line(g, INK, .045, [.16, .16], [.27, .16]);
      dot(g, -.1, .06, .2, INK); dot(g, -.1, .06, .17, '#fff3d6'); dot(g, -.1, .015, .065, '#2f8f8b'); for (const [x, y] of [[-.09, .09], [-.034, .135], [.034, .135], [.09, .09]]) dot(g, -.1 + x, y, .03, '#2f8f8b');
      for (const s of [-1.35, 1.35]) { const f = [[s - .84, -.04], [s - .72, .42, s - .25, .42], [s + .25, .42], [s + .72, .42, s + .84, -.02]]; line(g, INK, .15, ...f); line(g, '#4a4250', .07, ...f); }
      box(g, 1.94, -.12, .26, .2, .05, INK); box(g, 1.98, -.085, .18, .1, .03, '#c9d1d6'); box(g, -2.14, -.06, .22, .16, .05, INK); lamp(g, 1.98, .36, .09, over); box(g, -2.01, .34, .08, .18, .03, stop ? '#ff3b2f' : '#a3221c'); if (stop) glow(g, -1.97, .43, .36, .7);
      // a rack of lamps on the hoop behind the seat
      bar(g, [-1.1, .62], [-1, 1.02], '#59626a', .06); bar(g, [-1.1, 1.02], [-.96, 1.02], '#59626a', .06);
    },
  };

  // ------------------------------------------------------------------ Silver Comet, an old-school racer
  ART.racer = {
    wheel: 'slick', paints: paints('#ffffff', '#d3dbe2', '#8c98a5', '#e8452e'), hand: [.2, .5],
    links(g, { V, hubs }) { hubs.forEach((h, i) => { const s = i ? -1 : 1; bar(g, [V.mounts[i].x + s * .6, -.16], h, '#9aa3ab', .055); bar(g, [V.mounts[i].x + s * .55, .06], [h[0], h[1] + .12], '#9aa3ab', .045); }); },
    back(g, { paint, gas, t }) {
      for (const y of [-.02, .08]) { line(g, INK, .13, [.1, y - .16], [-1.5, y - .13], [-1.95, y - .06]); line(g, '#c9a15a', .075, [.1, y - .16], [-1.5, y - .13], [-1.95, y - .06]); if (gas && sin(t * 47 + y * 30) > .3) { dot(g, -2.06, y - .05, .07, '#ffb03a'); dot(g, -2.03, y - .05, .04, '#fff0b8'); } }
      // the fin behind the driver's head
      path(g, [[-1.8, .2], [-1.5, .52], [-1, .72, -.74, .66], [-.62, .6, -.62, .3]]); skin(g, body(g, paint, .7, .1), .05); path(g, [[-1.52, .36], [-1.2, .56, -.9, .58], [-1, .42], [-1.3, .34]]); g.fillStyle = paint[3]; g.fill();
    },
    front(g, { V, hubs, paint, over, stop }) {
      path(g, [[.4, .34], [.28, .62], [.36, .64, .42, .58], [.56, .38]]); g.fillStyle = 'rgba(205,240,250,.6)'; g.fill(); line(g, INK, .07, [.42, .34], [.29, .63]); line(g, '#d7dde2', .03, [.42, .34], [.29, .63]);
      // a long cigar of a body, nose to the right
      path(g, [[-1.86, .1], [-1.84, .3, -1.6, .32], [-.8, .36], [-.7, .36, -.64, .28], [-.52, .14, -.34, .14], [.04, .14], [.22, .16, .3, .28], [.36, .37, .52, .37], [1.3, .33], [1.9, .27, 2.04, .02], [2.06, -.08, 1.9, -.12], [.9, -.27], [-.8, -.28], [-1.7, -.2, -1.86, .1]]); skin(g, body(g, paint, .37, -.28), .055);
      g.save(); g.clip(); path(g, [[-1.9, .06], [-.6, -.02], [.5, .06], [2.1, -.02], [2.1, -.1], [.5, -.05], [-.6, -.12], [-1.9, -.04]]); g.fillStyle = paint[3]; g.fill(); g.fillStyle = paint[3]; g.fillRect(1.62, -.3, .5, .7); line(g, 'rgba(255,255,255,.7)', .035, [.52, .33], [1.3, .29], [1.7, .25, 1.9, .1]); g.restore();
      for (let i = 0; i < 6; i++) line(g, 'rgba(40,45,55,.6)', .028, [.66 + i * .09, .2], [.7 + i * .09, .1]); line(g, 'rgba(40,45,55,.5)', .022, [.5, .36], [.5, -.25]); line(g, INK, .05, [.95, .4], [1.25, .38]); line(g, '#7a4a33', .028, [1.04, .39], [1.04, -.2]);
      dot(g, -.16, -.04, .19, INK); dot(g, -.16, -.04, .162, '#fff3d6'); g.save(); g.translate(-.16, -.055); g.scale(.0065, -.0065); g.font = '42px "Lilita One", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText('7', 0, 0); g.restore();
      lamp(g, 1.98, .04, .05, over); box(g, -1.88, .1, .07, .13, .03, stop ? '#ff3b2f' : '#a3221c'); if (stop) glow(g, -1.85, .17, .3, .7);
      V.mounts.forEach((m, i) => coil(g, m.x + (i ? -.3 : .3), .22, hubs[i][0] + (i ? -.02 : .02), hubs[i][1] + .02));
    },
    // cycle wings sit over the wheels
    over(g, { V, hubs, paint }) { hubs.forEach(([x, y]) => { const r = V.wheel.r + .07; g.lineWidth = .12; g.strokeStyle = INK; g.beginPath(); g.arc(x, y, r, .5, 2.75); g.stroke(); g.lineWidth = .065; g.strokeStyle = paint[1]; g.beginPath(); g.arc(x, y, r, .5, 2.75); g.stroke(); g.lineWidth = .02; g.strokeStyle = paint[0]; g.beginPath(); g.arc(x, y, r + .012, .7, 1.8); g.stroke(); }); },
  };
})();
