/**
 * Bundles a game written in many modules, games-src/<slug>/src/main.js, into public/<slug>/game.js, game.css and fonts/. Each game has
 * its own command, such as npm run build:dead-on-delivery. index.html is written by hand in public/<slug>/.
 */
import { readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const bundle = (slug, write) => build({
  absWorkingDir: fileURLToPath(new URL("..", import.meta.url)),
  entryPoints: { game: `games-src/${slug}/src/main.js` },
  outdir: `public/${slug}`,
  bundle: true,
  minify: true,
  format: "esm",
  target: "es2022",
  loader: { ".woff2": "file", ".woff": "file" },
  assetNames: "fonts/[name]",
  legalComments: "none",
  banner: { js: `/* Made from games-src/${slug} by npm run build:${slug}: change it there. Contains three.js (MIT, threejs.org/license). */` },
  write,
});

/** Whether public/<slug> was built from the source as it is now. For the games' own checks. */
export async function isBuilt(slug) {
  const { outputFiles } = await bundle(slug, false);
  return outputFiles.filter((f) => /game\.(js|css)$/.test(f.path)).every((f) => readFileSync(f.path, "utf8").replaceAll("\r\n", "\n") === f.text);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const slug = process.argv[2];
  await bundle(slug, true);
  for (const f of ["game.js", "game.css"]) console.log(`public/${slug}/${f}  ${Math.round(statSync(`public/${slug}/${f}`).size / 1024)} KB`);
}
