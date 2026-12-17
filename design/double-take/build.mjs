// Double Take scenes: measures every change, checks it and bundles one page.
//   node build.mjs                 measure all scenes, write ../double-take.html and the live game's public/double-take/art.js
//   node build.mjs card            render the home page card's pictures
//   node build.mjs shot park out   render a scene to out-a.png (as drawn) and out-b.png (everything changed)
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const dir = path.dirname(fileURLToPath(import.meta.url)), read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
const ORDER = ['park', 'kitchen', 'candy', 'beach', 'space', 'farm', 'picnic', 'sea', 'bedroom', 'street', 'desk', 'station', 'toyshop', 'market'].filter((id) => fs.existsSync(path.join(dir, 'scenes', id + '.js')));
const code = [read('kit.js'), ...ORDER.map((id) => read(`scenes/${id}.js`))].join('\n');
const { SCENES, paint } = vm.runInNewContext(code + '\n({ SCENES, paint })');
// browsers reject a path whose numbers do not fill its commands; librsvg quietly draws it, so check here
const ARGS = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 }, badPaths = new Set();
function pathOk(d) {
  let cmd = null, k = 0;
  const done = () => !cmd || (cmd === 'Z' ? !k : k && !(k % ARGS[cmd]));
  for (const t of d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) || []) {
    if (/[a-z]/i.test(t)) { if (!done() || !(t.toUpperCase() in ARGS)) return false; cmd = t.toUpperCase(); k = 0; } else k++;
  }
  return done();
}
const svg = (sc, o) => {
  const art = paint(sc, o);
  for (const m of art.matchAll(/ d="([^"]*)"/g)) if (!pathOk(m[1]) && !badPaths.has(m[1])) { badPaths.add(m[1]); console.log(`!! ${sc.id}: broken path "${m[1].slice(0, 60)}"`); }
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">${art}</svg>`);
};
const pixels = (sc, o) => sharp(svg(sc, o)).removeAlpha().raw().toBuffer();

if (process.argv[2] === 'shot') {
  const sc = SCENES[process.argv[3]], out = process.argv[4], crop = process.argv[5]?.split(',').map(Number);
  const save = (o, f) => { let i = sharp(svg(sc, o), crop ? { density: 72 * 2 } : {}); if (crop) i = i.extract({ left: crop[0] * 2, top: crop[1] * 2, width: crop[2] * 2, height: crop[3] * 2 }); return i.png().toFile(f); };
  await save({}, out + '-a.png');
  // colours, switches and swaps together; hidden things stay so their colour change shows
  if (!crop) await save(Object.assign({}, ...sc.changes.map((c) => c[1])), out + '-b.png');
  process.exit();
}

// the home page card: a strip of Spring Park as drawn, and the same strip with two changes
if (process.argv[2] === 'card') {
  const sc = SCENES.park, out = path.join(dir, '..', '..', 'public', 'double-take');
  const strip = (o, f) => sharp(svg(sc, o), { density: 144 }).extract({ left: 0, top: 220, width: 1600, height: 590 }).resize(560).webp({ quality: 80 }).toFile(path.join(out, f));
  await strip({}, 'card-a.webp');
  await strip(Object.assign({}, ...sc.changes.filter((c) => ['cat', 'gazebo'].includes(c[0])).map((c) => c[1])), 'card-b.webp');
  console.log('wrote public/double-take/card-a.webp and card-b.webp');
  process.exit();
}

const zones = {}; let bad = 0;
for (const id of ORDER) {
  const sc = SCENES[id], base = await pixels(sc, {}); zones[id] = {};
  for (const [name, set, zone] of sc.changes) {
    for (const k of Object.keys(set)) if (!(k in sc.defaults)) { console.log(`!! ${id} / ${name}: no default for ${k}`); bad++; }
    const now = await pixels(sc, set), xs = [], ys = [];
    for (let i = 0; i < base.length; i += 3) if (Math.abs(base[i] - now[i]) + Math.abs(base[i + 1] - now[i + 1]) + Math.abs(base[i + 2] - now[i + 2]) > 45) { xs.push(i / 3 % 800); ys.push(Math.floor(i / 2400)); }
    if (xs.length < 150) { console.log(`!! ${id} / ${name}: only ${xs.length} pixels change`); bad++; if (!xs.length) continue; }
    xs.sort((a, b) => a - b); ys.sort((a, b) => a - b);
    // ignore the faintest edges, such as a glow or a shadow
    const q = (a, t) => a[Math.min(a.length - 1, Math.floor(a.length * t))], x0 = q(xs, 0.006), x1 = q(xs, 0.994), y0 = q(ys, 0.006), y1 = q(ys, 0.994);
    zones[id][name] = zone || [Math.round((x0 + x1) / 2), Math.round((y0 + y1) / 2), Math.max(26, Math.round((x1 - x0) / 2 * 1.12 + 7)), Math.max(26, Math.round((y1 - y0) / 2 * 1.12 + 7))];
    const z = zones[id][name]; if (z[2] > 190 || z[3] > 190) { console.log(`?? ${id} / ${name}: wide zone ${z}`); }
  }
  for (const f of sc.first) if (!zones[id][f]) { console.log(`!! ${id}: first round names "${f}"`); bad++; }
  if (sc.first.length !== sc.count) { console.log(`!! ${id}: first round has ${sc.first.length}, not ${sc.count}`); bad++; }
  // how many changes fit in one picture without touching each other
  let best = 0; for (let t = 0; t < 400; t++) { const got = []; for (const z of Object.values(zones[id]).sort(() => Math.random() - 0.5)) if (!got.some((w) => Math.abs(w[0] - z[0]) < w[2] + z[2] && Math.abs(w[1] - z[1]) < w[3] + z[3])) got.push(z); best = Math.max(best, got.length); }
  console.log(`${id}: ${sc.changes.length} changes, up to ${best} at once`);
}
const z = `Object.assign(ZONES, ${JSON.stringify(zones).replaceAll('},"', '},\n"')});\n`;
fs.writeFileSync(path.join(dir, 'zones.js'), '// Written by build.mjs: where each change is and how big, as [x, y, rx, ry].\n' + z);
if (fs.existsSync(path.join(dir, 'page.html'))) {
  fs.writeFileSync(path.join(dir, '..', 'double-take.html'), read('page.html').replace('/*STYLE*/', () => read('style.css').trim()).replace('/*SCRIPT*/', () => (code + '\n' + z + read('game.js')).trim()));
  console.log('wrote design/double-take.html');
}
// the live game loads the same scenes as one self-contained script
const live = path.join(dir, '..', '..', 'public', 'double-take', 'art.js');
if (fs.existsSync(path.dirname(live))) {
  fs.writeFileSync(live, `/* Double Take scenes. Built by design/double-take/build.mjs from kit.js and scenes/*.js: edit those, not this file. */\n(() => {\n${code}\n${z}window.DT_SCENES = { SCENES, ZONES, paint };\n})();\n`);
  console.log('wrote public/double-take/art.js');
}
process.exitCode = bad ? 1 : 0;
