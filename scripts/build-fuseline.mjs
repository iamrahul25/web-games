/** Bundles Fuseline (games-src/fuseline, TypeScript and three.js) into public/fuseline: npm run build:fuseline */
import { statSync } from "node:fs";
import { build } from "esbuild";

await build({
  entryPoints: { game: "games-src/fuseline/src/main.ts" },
  outdir: "public/fuseline",
  bundle: true,
  minify: true,
  format: "esm",
  target: "es2022",
  loader: { ".woff2": "file" },
  assetNames: "fonts/[name]",
  legalComments: "none",
  banner: { js: "/* Fuseline. Made from games-src/fuseline by npm run build:fuseline: change it there. Contains three.js (MIT, threejs.org/license). */" },
});
for (const f of ["game.js", "game.css"]) console.log(`public/fuseline/${f}  ${Math.round(statSync(`public/fuseline/${f}`).size / 1024)} KB`);
