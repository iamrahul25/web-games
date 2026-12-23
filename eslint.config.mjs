import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Games with a build of their own (npm run check:<slug> checks them), and what it makes:
    "games-src/**",
    "public/fuseline/game.js",
    "public/orbital-pinball/game.js",
  ]),
]);

export default eslintConfig;
