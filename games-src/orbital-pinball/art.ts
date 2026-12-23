// All artwork is rendered locally, including the planets, cabinet decals and reflection map.
export function surface(width: number, height = width) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext("2d")!;
}
function random(seed = 81) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
const rand = random(),
  table = Float32Array.from({ length: 65536 }, rand);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
function noise(x: number, y: number) {
  const a = Math.floor(x),
    b = Math.floor(y);
  const i = (a + b * 257) & 65535;
  x -= a;
  y -= b;
  x *= x * (3 - 2 * x);
  y *= y * (3 - 2 * y);
  return lerp(lerp(table[i], table[(i + 1) & 65535], x), lerp(table[(i + 257) & 65535], table[(i + 258) & 65535], x), y);
}
function clouds(x: number, y: number) {
  let sum = 0,
    w = 0.51;
  for (let i = 0; i < 7; i++) {
    sum += w * noise(x, y);
    const a = x * 1.7 - y * 1.27;
    x = y * 1.72 + x * 1.26;
    y = a;
    w *= 0.52;
  }
  return sum;
}
type C = CanvasRenderingContext2D;
function gradient(g: CanvasGradient, colors: string[]) {
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
  return g;
}
export function halo(c: C, x: number, y: number, r: number, color: string) {
  c.fillStyle = gradient(c.createRadialGradient(x, y, 0, x, y, r), [
    color + "ff",
    color + "48",
    color + "12",
    color + "00",
  ]);
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function stars(c: C, count: number, w: number, h: number) {
  const rnd = random(245);
  for (let i = 0; i < count; i++) {
    const x = rnd() * w,
      y = rnd() * h,
      s = rnd() ** 6 * 1.4 + 0.35;
    c.globalAlpha = rnd() * 0.65 + 0.3;
    c.fillStyle = ["#fff", "#82caff", "#bcb2ff", "#c7eaff"][i % 4];
    c.fillRect(x, y, s, s);
    if (i % 45 === 0) {
      const r = i % 180 ? 3 : 8;
      halo(c, x, y, r * 2, i % 90 ? "#358aff" : "#906aff");
      c.fillStyle = "#dffaff";
      c.fillRect(x - r, y - 0.38, r * 2, 0.76);
      c.fillRect(x - 0.38, y - r, 0.76, r * 2);
      c.fillRect(x - 1, y - 1, 2.3, 2.3);
    }
  }
  c.globalAlpha = 1;
}
function planet(c: C, x: number, y: number, r: number, blue: boolean) {
  c.save();
  c.translate(x, y);
  c.shadowColor = blue ? "#258aff" : "#ab4aff";
  c.shadowBlur = 35;
  c.fillStyle = blue ? "#53cbff" : "#d08aff";
  c.beginPath();
  c.arc(0, 0, r + 1.5, 0, 7);
  c.fill();
  c.shadowBlur = 0;
  const res = Math.ceil(Math.min(1100, r * 2.1)),
    p = surface(res),
    image = p.createImageData(res, res);
  for (let j = 0; j < res; j++)
    for (let i = 0; i < res; i++) {
      const u = (i / res) * 2 - 1,
        v = (j / res) * 2 - 1,
        rr = u * u + v * v;
      if (rr > 1) continue;
      const z = Math.sqrt(1 - rr),
        light = Math.max(0, (blue ? u : -u) * 0.65 - v * 0.76 - 0.66 * z);
      const f = clouds(u * 7 + z * 3, v * 10 + z * 6),
        g = clouds(u * 28 + f * 5, z * 28 + v * 9);
      const ridge = (Math.max(0, f + g * 0.48 - 0.57) * 2.3) ** 2;
      const a = (0.1 + ridge * 0.74 + g * 0.18) * light ** 1.7;
      const edge = (0.03 + 0.97 * light) * (Math.exp(-z * 14) + 0.38 * Math.exp(-z * 5));
      const k = (j * res + i) * 4;
      image.data[k] = (blue ? 2 : 10) + a * (blue ? 82 : 162) + edge * (blue ? 95 : 215);
      image.data[k + 1] = 5 + a * (blue ? 156 : 85) + edge * (blue ? 238 : 120);
      image.data[k + 2] = 19 + a * 253 + edge * 510 + light * 20;
      image.data[k + 3] = 255;
    }
  p.putImageData(image, 0, 0);
  c.fillStyle = "#020517";
  c.beginPath();
  c.arc(0, 0, r, 0, 7);
  c.fill();
  c.drawImage(p.canvas, -r, -r, 2 * r, 2 * r);
  c.restore();
}
export function sky(canvas: HTMLCanvasElement) {
  const w = (canvas.width = 2000),
    h = (canvas.height = 1200),
    c = canvas.getContext("2d")!;
  const field = surface(1000, 600),
    image = field.createImageData(1000, 600);
  for (let y = 0; y < 600; y++)
    for (let x = 0; x < 1000; x++) {
      const u = x / 1000,
        v = y / 600;
      const f = clouds(u * 5, v * 3),
        g = clouds(14 * u + f * 2, 10 * v + f * 4);
      const arm = v + u * 0.87 - 1.1 + 0.45 * (f - 0.5);
      const dust = Math.exp(-arm * arm * 19) * Math.max(0, f + g - 0.72) ** 2;
      const k = 4 * (y * 1000 + x),
        glow = Math.max(0, 1 - 3 * Math.abs(v - 0.5));
      image.data[k] = 3 + f * 3 + (0.1 + u) * dust * 136 + glow * 3;
      image.data[k + 1] = 5 + g * 6 + dust * 55 + glow * 6;
      image.data[k + 2] = 17 + f * 17 + dust * 251 + glow * 14;
      image.data[k + 3] = 255;
    }
  field.putImageData(image, 0, 0);
  c.drawImage(field.canvas, 0, 0, w, h);
  stars(c, 4200, w, h);
  planet(c, 36, 1470, 605, true);
  planet(c, 1848, 256, 84, false);
  c.globalCompositeOperation = "lighter";
  halo(c, 267, 911, 155, "#0b61ca");
  c.globalCompositeOperation = "source-over";
}
function poly(c: C, pts: number[], fill: string | CanvasGradient, line?: string, width = 2) {
  c.beginPath();
  for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (line) {
    c.lineWidth = width;
    c.strokeStyle = line;
    c.stroke();
  }
}
export function print() {
  const c = surface(1100, 2050);
  c.fillStyle = "#07112d";
  c.fillRect(0, 0, 1100, 2050);
  halo(c, 400, 850, 560, "#231c5c");
  halo(c, 740, 1120, 420, "#152c60");
  stars(c, 1400, 1100, 2050);
  c.textAlign = "center";
  function label(text: string, x: number, y: number, size: number, color: string) {
    c.font = "900 " + size + "px Orbitron";
    c.fillStyle = color;
    c.fillText(text, x, y);
  }
  c.save();
  c.translate(503, 1385);
  c.transform(1, -0.09, -0.18, 1, 0, 0);
  c.font = "900 69px Orbitron";
  c.lineWidth = 16;
  c.strokeStyle = "#08082b";
  c.strokeText("ORBITAL", 0, 0);
  c.fillStyle = gradient(c.createLinearGradient(0, -52, 0, 2), ["white", "#97efff", "#4b83ff", "#f2ffff"]);
  c.fillText("ORBITAL", 0, 0);
  label("P I N B A L L", 0, 36, 29, "#ff699e");
  c.restore();
  for (const s of [-1, 1]) {
    c.save();
    c.translate(500, 0);
    c.scale(s, 1);
    poly(c, [490, 1550, 263, 1728, 64, 1890, 68, 2040, 502, 2040], "#091631", "#547bbb", 6);
    for (let j = 0; j < 5; j++)
      poly(
        c,
        [
          478 - j * 50,
          1670 + j * 38,
          443 - j * 50,
          1696 + j * 38,
          443 - j * 50,
          1727 + j * 38,
          478 - j * 50,
          1701 + j * 38,
        ],
        j % 2 ? "#244886" : "#426ca3",
      );
    for (let j = 0; j < 3; j++) {
      const y = 1030 + j * 43;
      poly(c, [337, y, 373, y - 28, 408, y, 372, y - 11], "#fefd91", "#ff6a13", 6);
    }
    c.restore();
    label(s < 0 ? "ORBIT" : "WARP", 500 + s * 363, 1178, 24, "#ffe988");
  }
  for (let j = 0; j < 5; j++) {
    const x = 500 + 76 * (j - 2),
      y = 1514 + Math.abs(j - 2) * 13;
    c.beginPath();
    c.ellipse(x, y, 29, 31, 0, 0, Math.PI * 2);
    c.lineWidth = 5;
    c.strokeStyle = "#69bbff";
    c.stroke();
    label([2, 3, 4, 6, 8][j] + "x", x, y + 9, 24, "#c0ebff");
  }
  label("BALL SAVE", 500, 1663, 24, "#92eaff");
  c.fillStyle = "#04081f";
  c.fillRect(1000, 0, 100, 2050);
  for (let j = 0; j < 12; j++) {
    const y = 630 + j * 84;
    poly(c, [1020, y, 1053, y - 32, 1086, y, 1086, y + 23, 1053, y - 8, 1020, y + 23], j % 3 ? "#1b7faa" : "#5cf6ff");
  }
  return c.canvas;
}
export function reflection() {
  const c = surface(1024, 512);
  c.fillStyle = gradient(c.createLinearGradient(0, 0, 0, 512), [
    "#f5ffff",
    "#789ccd",
    "#101e42",
    "#081123",
    "#c0e5ff",
    "#8597b0",
    "#040b26",
    "#191b30",
    "#5274b9",
  ]);
  c.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 12; i++) {
    c.fillStyle = ["#fff", "#92eeff", "#ff4385", "#07112b"][i % 4];
    c.fillRect(i * 86, 62 + (i % 3) * 48, i % 2 ? 12 : 46, 141);
    c.fillRect(i * 86, 315, 68, 9);
  }
  return c.canvas;
}
