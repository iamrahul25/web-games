const oni = new Image();
oni.src = 'oni.webp';
const TAU = 2 * Math.PI;

function circle(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
}
function glow(c, x, y, r, color) {
  const gradient = c.createRadialGradient(x, y, 0, x, y, r);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, color.slice(0, 7) + '00');
  circle(c, x, y, r, gradient);
}
function comet(c, x, y, angle, t, color, radius) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  glow(c, 0, 0, radius * 2.7, color);
  c.scale(radius / 30, radius / 30);
  for (let i = 0; i < 8; i++) {
    const a = i * 1.7 + t * 17;
    c.fillStyle = i % 2 ? color : '#ffce50';
    c.beginPath();
    c.moveTo(0, Math.sin(a) * 26);
    c.quadraticCurveTo(59, Math.sin(a + 3) * 26, 94 + Math.cos(a) * 28, Math.cos(a) * 28);
    c.lineTo(15, Math.sin(a) * 24 - 10);
    c.fill();
    circle(c, 82 + i * 7, Math.sin(i + t * 8) * 27, 2 + (i % 3), color);
  }
  circle(c, 0, 0, 30, color);
  circle(c, -3, 0, 24, '#ffbb2b');
  circle(c, -6, 0, 18, '#fff9b3');
  circle(c, -9, -4, 10, 'white');
  c.restore();
}

export function combat(c, r, W, Y, X) {
  const boss = r.boss;
  if (!boss) return;
  const since = r.time - boss.lastHit;
  const enter = Math.min(1, ((r.x - boss.arrival) / r.speed) * 2.1);
  const fade = boss.complete ? Math.max(0, 1 - (since - 0.32) * 2) : 1;
  if (fade <= 0) return;
  const size = Math.min(264, W * 0.265);
  const x =
    W * 0.692 +
    (1 - enter) ** 2 * W * 0.5 +
    Math.sin(r.time * 2.7) * 13 +
    Math.max(0, 1 - Math.abs(since - 0.34) * 9) * 34;
  const y = Y - 238 + Math.cos(r.time * 3) * 12;
  c.save();
  c.globalAlpha = Math.min(1, fade);
  glow(c, x + 46, y - 30, size * 0.94, '#c7260e9f');
  for (let i = 0; i < 24; i++) {
    const progress = (i / 24 + r.time * 0.72) % 1;
    circle(
      c,
      x + progress * size * 1.35,
      y + Math.sin(i * 17 + progress * 3) * size * 0.4 - progress * 46,
      4 * (1 - progress),
      i % 3 === 0 ? '#f45d23' : '#231415',
    );
  }
  c.save();
  c.translate(x + size * 0.21, y - size * 0.21);
  c.rotate(0.04 * Math.sin(r.time * 4));
  if (oni.naturalWidth) c.drawImage(oni, -size * 0.5, -size * 0.5, size, size);
  c.restore();
  if (since < 0.6) glow(c, x, y, 132 * Math.max(0, 1 - Math.abs(0.33 - since) * 4), '#fff0ae');
  if (since < 0.32) {
    const f = since / 0.32;
    comet(c, X + (x - X) * f, Y - 44 - (Y - y - 44) * f * f, Math.PI - f * 0.6, r.time, '#00cced', 25);
  }
  if (boss.complete && since > 0.3) {
    for (let i = 0; i < 52; i++) {
      const f = (since - 0.3) * 460;
      circle(c, x + Math.cos(i * 4) * f, y + Math.sin(i * 4) * f, (i % 6) + 1, i % 2 ? '#fff3a4' : '#ed411b');
    }
  }
  c.restore();
  if (boss.complete) return;
  for (const shot of r.objects) {
    if (shot.duel !== boss || shot.broken) continue;
    const eta = (shot.x - r.x) / shot.speed;
    if (eta > 1.22 || eta < -0.5) continue;
    const ice = shot.kind === 'wave';
    const color = ice ? '#0089e7' : '#e3270c';
    const f = Math.min(1, Math.max(0, eta / 1.03));
    // Hit time is expressed in distance to allow slow motion and dashes mid-flight.
    const length = Math.min(x - X, shot.speed * 1.23);
    const sx = X + (x - X - length) * f * f + length * Math.min(1, eta / 1.03);
    const base = Y - (ice ? 84 : 39);
    const sy = base + (y - base) * f * f;
    if (eta > 1.03) {
      glow(c, x, y, 60, color);
      circle(c, x, y, 15, color);
      continue;
    }
    if (ice) {
      c.save();
      c.translate(sx, sy);
      glow(c, 0, 0, 74, '#45efff');
      for (let i = 0; i < 3; i++) {
        c.rotate(TAU / 3);
        c.fillStyle = '#0a4677';
        c.strokeStyle = '#00eaff';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(-12, 0);
        c.lineTo(-6, -38);
        c.lineTo(10, -39);
        c.lineTo(5, 2);
        c.fill();
        c.stroke();
      }
      circle(c, 0, 0, 20, '#1283df');
      circle(c, 0, 0, 12, '#dcffff');
      c.restore();
    } else comet(c, sx, sy, -f * 0.55, r.time, color, 31);
    if (eta < 0.86 && eta > 0) {
      circle(c, sx, sy - 65, 18, color);
      c.strokeStyle = 'white';
      c.lineWidth = 3;
      c.beginPath();
      if (ice) {
        c.moveTo(sx - 9, sy - 69);
        c.lineTo(sx, sy - 60);
        c.lineTo(sx + 9, sy - 69);
      } else
        for (const a of [-8, 0]) {
          c.moveTo(sx + a, sy - 72);
          c.lineTo(sx + a + 7, sy - 65);
          c.lineTo(sx + a, sy - 58);
        }
      c.stroke();
    }
  }
}

export function gems(c, r, camera, Y) {
  for (const g of r.jewels) {
    if (g.taken) continue;
    const x = g.x - camera,
      y = Y - g.y + Math.sin(4 * r.time + g.x) * 5;
    c.save();
    c.translate(x, y);
    glow(c, 0, 0, 45, '#00edff');
    for (let i = 0; i < 3; i++) {
      c.fillStyle = ['#063e64', '#00dcfc', '#fffbe1'][i];
      c.beginPath();
      c.moveTo(0, -26);
      c.lineTo(17, 0);
      c.lineTo(0, 26);
      c.lineTo(-17, 0);
      c.fill();
      c.scale(0.68, 0.68);
    }
    c.restore();
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6 + r.time * 2;
      circle(c, x + Math.cos(a) * 30, y + Math.sin(a) * 30, 2.3, '#fffce8');
    }
  }
}

export function atmosphere(c, w, h, r, reduced) {
  if (!reduced && r.zone !== 2) {
    const winter = r.zone === 1,
      t = r.time;
    for (let i = 0; i < (winter ? 90 : 32); i++) {
      const a = t * 0.85 + i * 1.3;
      const x = ((i * 317 + t * 45 + Math.sin(a) * 24) % (w + 50)) - 25;
      const y = ((i * 113 + t * (28 + (i % 7) * 8)) % (h + 40)) - 20;
      c.fillStyle = winter ? '#ffffffc0' : '#ff99a9bb';
      c.beginPath();
      c.ellipse(x, y, winter ? (i % 3) + 1 : 6, winter ? (i % 3) + 1 : 3, a, 0, TAU);
      c.fill();
    }
  }
  if (r.slow > 0) {
    const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.6);
    g.addColorStop(0.35, '#00c7ff00');
    g.addColorStop(1, '#00c7ffab');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }
}
