import { build } from "esbuild";
await build({
  entryPoints: ["games-src/orbital-pinball/main.ts"],
  outfile: "public/orbital-pinball/game.js",
  bundle: true,
  minify: true,
  format: "esm",
  target: "es2022",
  external: ["*.woff2"],
  legalComments: "none",
  banner: { js: "/* Orbital Pinball. Source in games-src/orbital-pinball. Includes three.js (see three-LICENSE.txt). */" },
});
