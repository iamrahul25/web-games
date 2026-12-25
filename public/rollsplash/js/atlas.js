// Small pictures used by particles and pickups, drawn once into a 4 x 4 sheet.
const S = 128;
export const TILE = { star: 0, heart: 1, flake: 2, leaf: 3, petal: 4, bolt: 5, key: 6, coin: 7, note: 8, flame: 9, confetti: 10, shard: 11, chevron: 12, sparkle: 13, ring: 14, clover: 15, blob: -1, drop: -1, glow: -2, disc: -3, spark: -3, bubble: -4, stud: -5, cone: -6, shadow: -7 };

const starPath = (g, n, r, inner) => {
  g.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = (i / n) * Math.PI - Math.PI / 2, k = i % 2 ? inner : r;
    g.lineTo(Math.cos(a) * k, Math.sin(a) * k);
  }
  g.closePath();
};

export function drawAtlas() {
  const cv = document.createElement('canvas');
  cv.width = cv.height = S * 4;
  const g = cv.getContext('2d');
  const at = (i, fn) => { g.save(); g.translate((i % 4 + .5) * S, ((i / 4 | 0) + .5) * S); g.fillStyle = g.strokeStyle = '#fff'; g.lineJoin = g.lineCap = 'round'; fn(); g.restore(); };
  at(0, () => { starPath(g, 5, 50, 25); g.lineWidth = 8; g.fill(); g.stroke(); });
  at(1, () => { g.beginPath(); g.moveTo(0, 46); g.bezierCurveTo(-70, 0, -48, -52, -20, -46); g.quadraticCurveTo(-4, -42, 0, -26); g.quadraticCurveTo(4, -42, 20, -46); g.bezierCurveTo(48, -52, 70, 0, 0, 46); g.fill(); });
  at(2, () => { g.lineWidth = 7; for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -50); g.moveTo(-14, -42); g.lineTo(0, -28); g.lineTo(14, -42); g.stroke(); } });
  at(3, () => { g.beginPath(); g.moveTo(0, -54); g.bezierCurveTo(44, -24, 34, 30, 0, 44); g.bezierCurveTo(-34, 30, -44, -24, 0, -54); g.fill(); g.lineWidth = 6; g.beginPath(); g.moveTo(0, 40); g.lineTo(0, 56); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -36); g.lineTo(0, 40); g.moveTo(0, 0); g.lineTo(18, -16); g.moveTo(0, 14); g.lineTo(-18, -2); g.stroke(); });
  at(4, () => { g.beginPath(); g.moveTo(0, 50); g.bezierCurveTo(-54, 12, -34, -46, -8, -46); g.lineTo(0, -34); g.lineTo(8, -46); g.bezierCurveTo(34, -46, 54, 12, 0, 50); g.fill(); });
  at(5, () => { g.beginPath(); for (const [x, y] of [[14, -56], [-30, 8], [-4, 8], [-16, 56], [32, -14], [6, -14]]) g.lineTo(x, y); g.closePath(); g.fill(); });
  at(6, () => {
    g.rotate(.45);
    const shape = () => { g.beginPath(); g.arc(0, -26, 24, 0, 7); g.moveTo(0, -4); g.lineTo(0, 50); g.moveTo(0, 48); g.lineTo(18, 48); g.moveTo(0, 28); g.lineTo(14, 28); };
    g.lineWidth = 26; g.strokeStyle = '#a65a00'; shape(); g.stroke();
    g.lineWidth = 15; g.strokeStyle = '#ffc81f'; shape(); g.stroke();
    g.lineWidth = 4; g.strokeStyle = '#fff2ae'; g.beginPath(); g.arc(0, -26, 27, 3.4, 4.9); g.stroke();
  });
  at(7, () => {
    g.fillStyle = '#d98600'; g.beginPath(); g.arc(0, 0, 54, 0, 7); g.fill();
    g.fillStyle = '#ffc928'; g.beginPath(); g.arc(-2, -2, 49, 0, 7); g.fill();
    g.fillStyle = '#f3a90a'; g.beginPath(); g.arc(0, 0, 38, 0, 7); g.fill();
    g.fillStyle = '#fff0a6'; starPath(g, 4, 27, 11); g.fill();
  });
  at(8, () => { g.lineWidth = 9; g.beginPath(); g.moveTo(-20, 30); g.lineTo(-20, -38); g.lineTo(28, -48); g.lineTo(28, 20); g.stroke(); g.lineWidth = 16; g.beginPath(); g.moveTo(-18, -30); g.lineTo(26, -40); g.stroke(); for (const [x, y] of [[-32, 32], [16, 22]]) { g.beginPath(); g.ellipse(x, y, 17, 13, -.4, 0, 7); g.fill(); } });
  at(9, () => { g.beginPath(); g.moveTo(4, -56); g.bezierCurveTo(12, -26, 40, -12, 36, 18); g.bezierCurveTo(32, 48, -32, 50, -36, 16); g.bezierCurveTo(-36, -4, -20, -8, -20, -28); g.bezierCurveTo(-6, -22, 0, -36, 4, -56); g.fill(); });
  at(10, () => g.fillRect(-22, -40, 44, 80));
  at(11, () => { g.beginPath(); for (const [x, y] of [[0, -54], [26, -8], [8, 52], [-24, 10]]) g.lineTo(x, y); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,60,110,.18)'; g.beginPath(); for (const [x, y] of [[0, -54], [26, -8], [8, 52], [2, -4]]) g.lineTo(x, y); g.fill(); });
  at(12, () => { g.lineWidth = 24; g.beginPath(); g.moveTo(-18, -36); g.lineTo(20, 0); g.lineTo(-18, 36); g.stroke(); });
  at(13, () => { starPath(g, 4, 56, 12); g.fill(); });
  at(14, () => { g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 48, 0, 7); g.stroke(); });
  at(15, () => { for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.arc(0, -26, 24, 0, 7); g.fill(); } });
  return cv;
}
