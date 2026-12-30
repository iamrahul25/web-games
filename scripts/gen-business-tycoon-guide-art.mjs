// Puts the drawings of Business Tycoon (art.js: cities, squares, faces) into one SVG file for its guide page, each as a
// <symbol> with its colours filled in: <use href="/business-tycoon/guide-art.svg#Jaipur">. Run it after changing art.js.
//   npm run gen:business-tycoon-art
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";

const dir = resolve(import.meta.dirname, "../public/business-tycoon");
const window = {};
new Function("window", readFileSync(`${dir}/art.js`, "utf8"))(window);
const A = window.TycoonArt;
const { TILES } = createRequire(import.meta.url)(`${dir}/engine.js`);

/** The colours the game's style.css gives a square (.k-…) or a player (.p…). */
const css = readFileSync(`${dir}/style.css`, "utf8");
const colours = (cls) => {
  const rule = css.match(new RegExp(`\\.${cls} \\{([^}]*)\\}`));
  if (!rule) throw new Error(`style.css has no colours for .${cls}`);
  return Object.fromEntries([...rule[1].matchAll(/--(\w+): ([^;]+);/g)].map((m) => [m[1], m[2]]));
};

const bake = (svg, id, c) => {
  const inner = svg.replace(/^<svg[^>]*>|<\/svg>$/g, "")
    // the faces only smile here
    .replace(/<g class="m (?:glad|hurt)">.*?<\/g>/g, "")
    .replace(/class="a"/g, `fill="${c.g}"`).replace(/class="b"/g, `fill="${c.gd}"`).replace(/class="l"/g, `fill="${c.gl}"`).replace(/class="w"/g, 'fill="#fffdf8"')
    .replace(/class="s"([^/]*)/g, (_, rest) => `fill="none" stroke="${c.gd}" stroke-linecap="round" stroke-linejoin="round"${/stroke-width/.test(rest) ? "" : ' stroke-width="2"'}${rest}`)
    .replace(/ class="[^"]*"/g, "")
    .replace(/var\(--(\w+)\)/g, (all, name) => c[name] ?? all);
  if (/var\(/.test(inner)) throw new Error(`${id}: a colour is missing: ${inner.match(/var\([^)]*\)/)[0]}`);
  return `<symbol id="${id.replace(/ /g, "-")}" viewBox="${svg.match(/viewBox="([^"]+)"/)[1]}">${inner}</symbol>`;
};

const done = new Set(), out = [];
for (const t of TILES) {
  if (done.has(t.name)) continue;
  done.add(t.name);
  out.push(bake(A.place(t), t.name, { ...colours(t.kind === "city" ? `k-${t.group}` : `k-${t.kind}`), tile: "#fffdf8" }));
}
A.BOTS.forEach((name, i) => out.push(bake(A.face(i), name, colours(`p${i}`))));
writeFileSync(`${dir}/guide-art.svg`, `<svg xmlns="http://www.w3.org/2000/svg">\n${out.join("\n")}\n</svg>\n`);
console.log(`${out.length} drawings in public/business-tycoon/guide-art.svg`);
