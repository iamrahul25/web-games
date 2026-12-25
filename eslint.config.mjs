import { readdirSync } from "node:fs";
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
    ...readdirSync(new URL("games-src", import.meta.url)).map((slug) => `public/${slug}/game.js`),
    // Copies of the games' rules, which are checked where they come from (npm run gen:games):
    "backend/src/rooms/rules/**",
    // Libraries as they were published:
    "**/*.min.js",
  ]),
  {
    // The standalone games are plain JavaScript without React: a function named use...() there is not a hook, and
    // `ok && draw()` is how they are written.
    files: ["public/**/*.js", "public/**/*.mjs"],
    rules: { "react-hooks/rules-of-hooks": "off", "@typescript-eslint/no-unused-expressions": "off" },
  },
]);

export default eslintConfig;
