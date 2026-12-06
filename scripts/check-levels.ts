/**
 * Plays every level's built-in solution headlessly and checks it wins.
 *   npx tsx scripts/check-levels.ts            # all levels
 *   npx tsx scripts/check-levels.ts 5 --png out # level 5, write PNG snapshots to ./out (needs ffmpeg)
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { BALL_COLORS, BALL_R, CELL, Cell, GRID_H, GRID_W, STEP } from "../src/games/dig-drop/engine/constants";
import { Game } from "../src/games/dig-drop/engine/game";
import { LEVELS } from "../src/games/dig-drop/engine/levels";

const args = process.argv.slice(2);
const pngDir = args.includes("--png") ? args[args.indexOf("--png") + 1] : null;
const only = args.filter((a, i) => /^\d+$/.test(a) && args[i - 1] !== "--png").map(Number);
const seeds = args.includes("--jitter") ? Number(process.env.SEEDS ?? 6) : 1;

function hex(c: string): [number, number, number] {
  return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
}

function snapshot(game: Game, file: string) {
  if (!pngDir) return;
  const S = 2;
  const w = GRID_W * CELL * S;
  const h = GRID_H * CELL * S;
  const px = Buffer.alloc(w * h * 3);
  const colors: Record<number, [number, number, number]> = {
    [Cell.Empty]: [58, 36, 23],
    [Cell.Sand]: [230, 204, 156],
    [Cell.Rock]: [120, 120, 130],
    [Cell.Bedrock]: [40, 28, 20],
  };
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const c = colors[game.terrain.get(Math.floor(x / S / CELL), Math.floor(y / S / CELL))];
      px.set(c, (y * w + x) * 3);
    }
  for (const b of game.balls) {
    const c = hex(BALL_COLORS[b.color].base);
    const bx = b.jar >= 0 ? game.jars[b.jar].x + ((b.slot % 5) - 2) * 11 : b.x;
    const by = b.jar >= 0 ? 630 - Math.floor(b.slot / 5) * 11 : b.y;
    for (let y = Math.floor((by - BALL_R) * S); y <= (by + BALL_R) * S; y++)
      for (let x = Math.floor((bx - BALL_R) * S); x <= (bx + BALL_R) * S; x++)
        if (x >= 0 && y >= 0 && x < w && y < h && (x / S - bx) ** 2 + (y / S - by) ** 2 <= BALL_R * BALL_R) px.set(c, (y * w + x) * 3);
  }
  mkdirSync(pngDir, { recursive: true });
  const ppm = join(pngDir, file + ".ppm");
  writeFileSync(ppm, Buffer.concat([Buffer.from(`P6 ${w} ${h} 255\n`), px]));
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", ppm, join(pngDir, file + ".png")]);
}

function settle(game: Game, maxSeconds: number) {
  let still = 0;
  for (let t = 0; t < maxSeconds && game.status === "playing"; t += STEP) {
    game.step();
    const moving = game.balls.some((b) => b.jar < 0 && Math.hypot(b.vx, b.vy) > 4);
    still = moving ? 0 : still + STEP;
    if (still > 0.6) break;
  }
}

let failed = 0;
for (const level of LEVELS) {
  if (only.length && !only.includes(level.id)) continue;
  for (let seed = 0; seed < seeds; seed++) {
    const game = new Game(level);
    const jitter = seed === 0 ? 0 : 2.5;
    let rnd = seed * 9301 + 49297;
    const rand = () => ((rnd = (rnd * 9301 + 49297) % 233280) / 233280 - 0.5) * 2 * jitter;
    settle(game, 3);
    level.solution.forEach((stroke, si) => {
      // Drag like a player: ~500 units/s, letting physics run meanwhile.
      let [px, py] = stroke[0];
      game.dig(px, py, px, py);
      for (let i = 1; i < stroke.length; i++) {
        const [tx, ty] = [stroke[i][0] + rand(), stroke[i][1] + rand()];
        const n = Math.ceil(Math.hypot(tx - px, ty - py) / (500 * STEP));
        for (let k = 1; k <= n; k++) {
          const nx = px + ((tx - px) * k) / n;
          const ny = py + ((ty - py) * k) / n;
          game.dig(px + ((tx - px) * (k - 1)) / n, py + ((ty - py) * (k - 1)) / n, nx, ny);
          game.step();
        }
        [px, py] = [tx, ty];
      }
      settle(game, 12);
      if (seed === 0 || args.includes("--all-snaps")) snapshot(game, `L${level.id}-seed${seed}-s${si + 1}`);
    });
    settle(game, 15);
    for (let t = 0; t < 2 && game.status === "playing"; t += STEP) game.step();
    const ok = game.status === "won";
    if (!ok) {
      snapshot(game, `L${level.id}-fail-seed${seed}`);
      failed++;
      if (args.includes("--debug"))
        for (const b of game.balls.filter((x) => x.jar < 0)) {
          console.log(`  stuck ${b.color} at ${b.x.toFixed(1)},${b.y.toFixed(1)} v=${b.vx.toFixed(2)},${b.vy.toFixed(2)}`);
          const gx0 = Math.floor(b.x / CELL) - 6;
          const gy0 = Math.floor(b.y / CELL) - 6;
          for (let y = 0; y < 13; y++) {
            let s = "  ";
            for (let x = 0; x < 13; x++) s += game.terrain.get(gx0 + x, gy0 + y);
            console.log(s);
          }
          const others = game.balls.filter((o) => o !== b && o.jar < 0 && Math.hypot(o.x - b.x, o.y - b.y) < 14);
          console.log("  near free balls:", others.length);
          const before = { ...b };
          (game as unknown as { collideTerrain(b: unknown): void }).collideTerrain(b);
          console.log("  terrain-only:", before.y.toFixed(3), "->", b.y.toFixed(3), before.vy.toFixed(2), "->", b.vy.toFixed(2));
          const gp = game as unknown as Record<string, (...a: unknown[]) => void>;
          for (const name of ["collideBalls", "collideTerrain", "checkCapture"]) {
            const orig = gp[name].bind(game);
            gp[name] = (...a: unknown[]) => {
              const vy = b.vy;
              orig(...a);
              if (vy !== b.vy) console.log(`  ${name} changed vy ${vy.toFixed(2)} -> ${b.vy.toFixed(2)}`);
            };
          }
          for (let i = 0; i < 4; i++) {
            game.step();
            console.log(`  step ${b.x.toFixed(3)},${b.y.toFixed(3)} v=${b.vx.toFixed(2)},${b.vy.toFixed(2)}`);
          }
        }
    }
    const jars = game.jars.map((j) => `${j.color}:${j.balls.length}/${j.expected}${j.wrong ? "!" : ""}`).join(" ");
    console.log(
      `${ok ? "PASS" : "FAIL"} L${level.id} ${level.name.padEnd(14)} seed${seed} ${game.status.padEnd(7)} dig ${game.used}/${game.budget} (opt ${game.optimal}) free=${game.freeBalls} ${jars}`,
    );
  }
}
process.exit(failed ? 1 : 0);
