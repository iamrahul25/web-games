import { BALL_COLORS, BALL_R, DIG_R, FLOOR_Y, JAR_BODY_H, JAR_MOUTH_HALF, WORLD_H, WORLD_W, type BallColor } from "./engine/constants";
import type { Game } from "./engine/game";
import type { Ball, Point, RockShape } from "./engine/types";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  color: string;
  gravity: number;
  spin?: number;
  rot?: number;
  rect?: boolean;
}

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function layer(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

const HOLE_DARK = "#2b180e";
const HOLE_LIGHT = "#4a2d1b";
const RIM = "rgba(120, 82, 45, 0.55)";

export class Renderer {
  private ctx: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private s = 1;
  private sand: HTMLCanvasElement | null = null;
  private rocks: HTMLCanvasElement | null = null;
  private shelf: HTMLCanvasElement | null = null;
  private rim: HTMLCanvasElement | null = null;
  private dark: HTMLCanvasElement | null = null;
  private light: HTMLCanvasElement | null = null;
  private holes: HTMLCanvasElement | null = null;
  private sprites = new Map<BallColor, HTMLCanvasElement>();
  private drawnSegments = 0;
  private holesDirty = true;
  private game: Game | null = null;
  private particles: Particle[] = [];

  constructor(private canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("2D canvas unavailable");
    this.ctx = ctx;
  }

  resize(cssW: number, cssH: number, dpr: number) {
    const w = Math.max(1, Math.round(cssW * dpr));
    const h = Math.max(1, Math.round(cssH * dpr));
    if (w === this.w && h === this.h) return;
    this.w = w;
    this.h = h;
    this.canvas.width = w;
    this.canvas.height = h;
    this.s = w / WORLD_W;
    if (this.game) this.build(this.game);
  }

  /** Screen (CSS px relative to canvas) → world units. */
  toWorld(cx: number, cy: number, cssW: number): Point {
    const k = WORLD_W / cssW;
    return [cx * k, cy * k];
  }

  setGame(game: Game) {
    this.game = game;
    this.particles = [];
    if (this.w) this.build(game);
  }

  /** A phone took back the graphics memory while the browser was in the background: every layer came back empty. */
  rebuild() {
    if (this.game && this.w) this.build(this.game);
  }

  private build(game: Game) {
    const { w, h } = this;
    this.sand = this.buildSand(game.level.id);
    this.rocks = this.buildRocks(game.level.rocks ?? []);
    this.shelf = this.buildShelf(game);
    this.rim = layer(w, h);
    this.dark = layer(w, h);
    this.light = layer(w, h);
    this.holes = layer(w, h);
    this.drawnSegments = 0;
    this.holesDirty = true;
    this.sprites.clear();
    for (const c of Object.keys(BALL_COLORS) as BallColor[]) this.sprites.set(c, this.buildBall(c));
  }

  private buildSand(seed: number) {
    const c = layer(this.w, this.h);
    const g = c.getContext("2d")!;
    const s = this.s;
    const grad = g.createLinearGradient(0, 0, 0, FLOOR_Y * s);
    grad.addColorStop(0, "#f3dcaa");
    grad.addColorStop(0.5, "#e9c98f");
    grad.addColorStop(1, "#d9b274");
    g.fillStyle = grad;
    g.fillRect(0, 0, this.w, FLOOR_Y * s);
    const r = rng(seed * 7919 + 13);
    // gentle dune strata
    g.globalAlpha = 0.18;
    for (let i = 0; i < 9; i++) {
      const y0 = (40 + i * 58 + r() * 20) * s;
      g.strokeStyle = r() > 0.5 ? "#fff3d1" : "#c49a5c";
      g.lineWidth = (2 + r() * 4) * s;
      g.beginPath();
      g.moveTo(0, y0);
      for (let x = 0; x <= WORLD_W; x += 20) g.lineTo(x * s, y0 + Math.sin(x / 47 + i) * 6 * s);
      g.stroke();
    }
    g.globalAlpha = 1;
    // grains
    const n = Math.floor((this.w * this.h) / 90);
    for (let i = 0; i < n; i++) {
      const x = r() * this.w;
      const y = r() * FLOOR_Y * s;
      const v = r();
      g.fillStyle = v < 0.5 ? `rgba(120,80,40,${0.06 + r() * 0.12})` : `rgba(255,248,225,${0.1 + r() * 0.25})`;
      const sz = Math.max(1, s * (0.4 + r() * 0.8));
      g.fillRect(x, y, sz, sz);
    }
    // a few pebbles
    for (let i = 0; i < 26; i++) {
      const x = r() * WORLD_W * s;
      const y = r() * (FLOOR_Y - 10) * s;
      g.fillStyle = `rgba(150,110,70,${0.25 + r() * 0.2})`;
      g.beginPath();
      g.ellipse(x, y, (1 + r() * 2) * s, (0.8 + r() * 1.4) * s, r() * 3, 0, Math.PI * 2);
      g.fill();
    }
    return c;
  }

  private rockPath(g: CanvasRenderingContext2D, rock: RockShape, s: number) {
    g.beginPath();
    if (rock.kind === "circle") g.arc(rock.x * s, rock.y * s, rock.r * s, 0, Math.PI * 2);
    else {
      rock.points.forEach(([x, y], i) => (i ? g.lineTo(x * s, y * s) : g.moveTo(x * s, y * s)));
      g.closePath();
    }
  }

  private buildRocks(rocks: RockShape[]) {
    const c = layer(this.w, this.h);
    const g = c.getContext("2d")!;
    const s = this.s;
    const r = rng(99);
    for (const rock of rocks) {
      g.save();
      this.rockPath(g, rock, s);
      g.shadowColor = "rgba(40,25,10,0.45)";
      g.shadowBlur = 8 * s;
      g.shadowOffsetY = 3 * s;
      const grad = g.createLinearGradient(0, (rock.kind === "circle" ? rock.y - rock.r : Math.min(...rock.points.map((p) => p[1]))) * s, 0, (rock.kind === "circle" ? rock.y + rock.r : Math.max(...rock.points.map((p) => p[1]))) * s);
      grad.addColorStop(0, "#9aa1ad");
      grad.addColorStop(1, "#5d6370");
      g.fillStyle = grad;
      g.fill();
      g.restore();
      g.save();
      this.rockPath(g, rock, s);
      g.clip();
      for (let i = 0; i < 160; i++) {
        g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.10)" : "rgba(20,20,30,0.14)";
        const x = r() * WORLD_W * s;
        const y = r() * FLOOR_Y * s;
        g.beginPath();
        g.ellipse(x, y, (1 + r() * 4) * s, (1 + r() * 2.5) * s, r() * 3, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
      g.save();
      this.rockPath(g, rock, s);
      g.lineWidth = 2 * s;
      g.strokeStyle = "rgba(40,44,54,0.6)";
      g.stroke();
      g.restore();
    }
    return c;
  }

  private jarPath(g: CanvasRenderingContext2D, x: number, s: number) {
    const top = (FLOOR_Y + 4) * s;
    const neck = JAR_MOUTH_HALF * s;
    const body = (JAR_MOUTH_HALF + 9) * s;
    const bottom = (FLOOR_Y + JAR_BODY_H) * s;
    const cx = x * s;
    g.beginPath();
    g.moveTo(cx - neck, top);
    g.lineTo(cx - neck, top + 8 * s);
    g.bezierCurveTo(cx - body - 4 * s, top + 16 * s, cx - body, top + 26 * s, cx - body, top + 40 * s);
    g.lineTo(cx - body, bottom - 14 * s);
    g.quadraticCurveTo(cx - body, bottom, cx - body + 14 * s, bottom);
    g.lineTo(cx + body - 14 * s, bottom);
    g.quadraticCurveTo(cx + body, bottom, cx + body, bottom - 14 * s);
    g.lineTo(cx + body, top + 40 * s);
    g.bezierCurveTo(cx + body, top + 26 * s, cx + body + 4 * s, top + 16 * s, cx + neck, top + 8 * s);
    g.lineTo(cx + neck, top);
  }

  private buildShelf(game: Game) {
    const c = layer(this.w, this.h);
    const g = c.getContext("2d")!;
    const s = this.s;
    const grad = g.createLinearGradient(0, FLOOR_Y * s, 0, WORLD_H * s);
    grad.addColorStop(0, "#3b2416");
    grad.addColorStop(1, "#1f120a");
    g.fillStyle = grad;
    g.fillRect(0, FLOOR_Y * s, this.w, (WORLD_H - FLOOR_Y) * s);
    // side walls and top edge, so the sand sits in a frame on all four sides
    g.fillStyle = "#3b2416";
    g.fillRect(0, 0, 4 * s, FLOOR_Y * s);
    g.fillRect(this.w - 4 * s, 0, 4 * s, FLOOR_Y * s);
    g.fillRect(0, 0, this.w, 4 * s);
    // shelf lip
    g.fillStyle = "rgba(255,220,170,0.12)";
    g.fillRect(0, FLOOR_Y * s, this.w, 2 * s);
    for (const jar of game.jars) {
      // jar back glass
      g.save();
      this.jarPath(g, jar.x, s);
      g.closePath();
      const jg = g.createLinearGradient((jar.x - 40) * s, 0, (jar.x + 40) * s, 0);
      jg.addColorStop(0, "rgba(255,255,255,0.10)");
      jg.addColorStop(0.5, "rgba(255,255,255,0.04)");
      jg.addColorStop(1, "rgba(255,255,255,0.12)");
      g.fillStyle = jg;
      g.fill();
      g.restore();
    }
    return c;
  }

  private buildBall(color: BallColor) {
    const s = this.s;
    const size = Math.ceil((BALL_R * 2 + 2) * s);
    const c = layer(size, size);
    const g = c.getContext("2d")!;
    const r = BALL_R * s;
    const cx = size / 2;
    const col = BALL_COLORS[color];
    const grad = g.createRadialGradient(cx - r * 0.35, cx - r * 0.4, r * 0.1, cx, cx, r);
    grad.addColorStop(0, col.light);
    grad.addColorStop(0.45, col.base);
    grad.addColorStop(1, col.dark);
    g.fillStyle = grad;
    g.beginPath();
    g.arc(cx, cx, r, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(255,255,255,0.85)";
    g.beginPath();
    g.ellipse(cx - r * 0.35, cx - r * 0.42, r * 0.28, r * 0.18, -0.6, 0, Math.PI * 2);
    g.fill();
    // tiny friendly face
    g.fillStyle = "rgba(30,20,20,0.55)";
    g.beginPath();
    g.arc(cx - r * 0.28, cx + r * 0.05, r * 0.1, 0, Math.PI * 2);
    g.arc(cx + r * 0.28, cx + r * 0.05, r * 0.1, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "rgba(30,20,20,0.5)";
    g.lineWidth = Math.max(1, r * 0.1);
    g.beginPath();
    g.arc(cx, cx + r * 0.2, r * 0.25, 0.2 * Math.PI, 0.8 * Math.PI);
    g.stroke();
    return c;
  }

  private syncHoles(game: Game) {
    if (!this.rim || !this.dark || !this.light || !this.holes) return;
    const s = this.s;
    const segs = game.segments;
    if (this.drawnSegments < segs.length) {
      const draw = (c: HTMLCanvasElement, color: string, extra: number, dy: number) => {
        const g = c.getContext("2d")!;
        g.strokeStyle = color;
        g.fillStyle = color;
        g.lineCap = "round";
        for (let i = this.drawnSegments; i < segs.length; i++) {
          const sg = segs[i];
          const rr = (sg.r + extra) * s;
          if (sg.x0 === sg.x1 && sg.y0 === sg.y1) {
            g.beginPath();
            g.arc(sg.x0 * s, (sg.y0 + dy) * s, rr, 0, Math.PI * 2);
            g.fill();
          } else {
            g.lineWidth = rr * 2;
            g.beginPath();
            g.moveTo(sg.x0 * s, (sg.y0 + dy) * s);
            g.lineTo(sg.x1 * s, (sg.y1 + dy) * s);
            g.stroke();
          }
        }
      };
      draw(this.rim, RIM, 2.2, 0.8);
      draw(this.dark, HOLE_DARK, 0, 0);
      draw(this.light, HOLE_LIGHT, -0.5, 3.2);
      this.drawnSegments = segs.length;
      this.holesDirty = true;
    }
    if (this.holesDirty) {
      const g = this.holes.getContext("2d")!;
      g.globalCompositeOperation = "source-over";
      g.clearRect(0, 0, this.w, this.h);
      g.drawImage(this.light, 0, 0);
      g.globalCompositeOperation = "destination-in";
      g.drawImage(this.dark, 0, 0);
      g.globalCompositeOperation = "destination-over";
      g.drawImage(this.dark, 0, 0);
      g.globalCompositeOperation = "source-over";
      this.holesDirty = false;
    }
  }

  burst(x: number, y: number, color: string, n: number, speed = 80, gravity = 300) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.4 + Math.random() * 0.8);
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - speed * 0.3,
        life: 0,
        max: 0.4 + Math.random() * 0.4,
        size: 1 + Math.random() * 1.8,
        color,
        gravity,
      });
    }
  }

  dust(x: number, y: number) {
    for (let i = 0; i < 3; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * DIG_R * 1.6,
        y: y + (Math.random() - 0.5) * DIG_R * 1.6,
        vx: (Math.random() - 0.5) * 60,
        vy: -20 - Math.random() * 50,
        life: 0,
        max: 0.35 + Math.random() * 0.35,
        size: 1 + Math.random() * 1.6,
        color: Math.random() > 0.5 ? "#f6e2b5" : "#c9a06a",
        gravity: 260,
      });
    }
  }

  confetti() {
    const colors = ["#f43f5e", "#facc15", "#22c55e", "#3b82f6", "#a855f7", "#fb923c", "#ffffff"];
    for (let i = 0; i < 140; i++) {
      this.particles.push({
        x: WORLD_W / 2 + (Math.random() - 0.5) * 120,
        y: WORLD_H * 0.45,
        vx: (Math.random() - 0.5) * 420,
        vy: -250 - Math.random() * 380,
        life: 0,
        max: 2 + Math.random() * 1.2,
        size: 2.5 + Math.random() * 3,
        color: colors[i % colors.length],
        gravity: 420,
        spin: (Math.random() - 0.5) * 14,
        rot: Math.random() * 6,
        rect: true,
      });
    }
  }

  private jarBallPos(jarX: number, slot: number): Point {
    const perRow = 5;
    const row = Math.floor(slot / perRow);
    const col = slot % perRow;
    const x = jarX + (col - 2) * (BALL_R * 2 + 0.5) + (row % 2 ? 2.5 : -1.5);
    const y = FLOOR_Y + JAR_BODY_H - BALL_R - 3 - row * (BALL_R * 1.8);
    return [x, y];
  }

  draw(game: Game, dt: number, opts: { hint?: { strokes: Point[][]; t: number } | null; pointer?: Point | null; digging?: boolean }) {
    const { ctx: g, s } = this;
    if (!this.sand || !this.rocks || !this.shelf || !this.holes) return;
    this.syncHoles(game);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, this.w, this.h);
    g.drawImage(this.sand, 0, 0);
    g.drawImage(this.rim!, 0, 0);
    g.drawImage(this.holes, 0, 0);
    g.drawImage(this.rocks, 0, 0);
    g.drawImage(this.shelf, 0, 0);

    const time = game.time;
    // jar contents + glass
    game.jars.forEach((jar) => {
      const since = time - jar.hitAt;
      const wob = since < 0.6 ? Math.sin(since * 30) * Math.exp(-since * 7) * 0.06 : 0;
      g.save();
      g.translate(jar.x * s, (FLOOR_Y + JAR_BODY_H) * s);
      g.scale(1 + wob, 1 - wob);
      g.translate(-jar.x * s, -(FLOOR_Y + JAR_BODY_H) * s);
      for (const b of jar.balls) {
        const [tx, ty] = this.jarBallPos(jar.x, b.slot);
        const e = easeOutBack(b.t);
        const x = b.fromX + (tx - b.fromX) * e;
        const y = b.fromY + (ty - b.fromY) * Math.min(1, b.t * 1.2);
        this.drawBall(b.color, x, y);
      }
      // glass outline + highlight
      this.jarPath(g, jar.x, s);
      const full = jar.balls.length >= jar.expected && jar.expected > 0 && !jar.wrong;
      g.lineWidth = 2.2 * s;
      g.strokeStyle = jar.wrong ? "rgba(248,113,113,0.95)" : full ? "rgba(134,239,172,0.95)" : "rgba(255,255,255,0.55)";
      if (full) {
        g.shadowColor = "rgba(134,239,172,0.8)";
        g.shadowBlur = 12 * s;
      }
      g.stroke();
      g.shadowBlur = 0;
      g.strokeStyle = "rgba(255,255,255,0.35)";
      g.lineWidth = 2.5 * s;
      g.beginPath();
      g.moveTo((jar.x - JAR_MOUTH_HALF - 3) * s, (FLOOR_Y + 30) * s);
      g.lineTo((jar.x - JAR_MOUTH_HALF - 3) * s, (FLOOR_Y + 62) * s);
      g.stroke();
      // lid ring in jar colour
      const col = BALL_COLORS[jar.color];
      g.fillStyle = col.base;
      roundRect(g, (jar.x - JAR_MOUTH_HALF - 3) * s, (FLOOR_Y - 1) * s, (JAR_MOUTH_HALF * 2 + 6) * s, 6 * s, 3 * s);
      g.fill();
      g.fillStyle = "rgba(255,255,255,0.45)";
      roundRect(g, (jar.x - JAR_MOUTH_HALF) * s, FLOOR_Y * s, (JAR_MOUTH_HALF * 2) * s, 1.6 * s, 1 * s);
      g.fill();
      g.restore();
      // counter pill
      const label = jar.expected ? `${Math.min(jar.balls.length, 99)}/${jar.expected}` : "—";
      g.font = `700 ${9 * s}px ui-rounded, system-ui, sans-serif`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      const py = (FLOOR_Y + 22) * s;
      g.fillStyle = jar.wrong ? "rgba(220,38,38,0.9)" : full ? "rgba(22,163,74,0.9)" : "rgba(0,0,0,0.35)";
      roundRect(g, (jar.x - 15) * s, py - 7 * s, 30 * s, 14 * s, 7 * s);
      g.fill();
      g.fillStyle = "#fff";
      g.fillText(full ? "✓" : jar.wrong ? "✕" : label, jar.x * s, py + 0.5 * s);
    });

    for (const b of game.balls) if (b.jar < 0) this.drawBall(b.color, b.x, b.y);

    // hint ghost
    if (opts.hint) this.drawHint(opts.hint.strokes, opts.hint.t);

    // dig cursor
    if (opts.pointer) {
      const [px, py] = opts.pointer;
      g.strokeStyle = opts.digging ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.45)";
      g.lineWidth = 2 * s;
      g.setLineDash([4 * s, 4 * s]);
      g.lineDashOffset = -time * 30 * s;
      g.beginPath();
      g.arc(px * s, py * s, DIG_R * s, 0, Math.PI * 2);
      g.stroke();
      g.setLineDash([]);
    }

    // particles
    const next: Particle[] = [];
    for (const p of this.particles) {
      p.life += dt;
      if (p.life >= p.max) continue;
      p.vy += p.gravity * dt;
      p.vx *= 0.99;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const a = 1 - p.life / p.max;
      g.globalAlpha = Math.min(1, a * 1.5);
      g.fillStyle = p.color;
      if (p.rect) {
        p.rot! += p.spin! * dt;
        g.save();
        g.translate(p.x * s, p.y * s);
        g.rotate(p.rot!);
        g.fillRect(-p.size * s * 0.5, -p.size * s * 0.3, p.size * s, p.size * s * 0.6);
        g.restore();
      } else {
        g.beginPath();
        g.arc(p.x * s, p.y * s, p.size * s * 0.5, 0, Math.PI * 2);
        g.fill();
      }
      next.push(p);
    }
    g.globalAlpha = 1;
    this.particles = next;
  }

  private drawBall(color: BallColor, x: number, y: number) {
    const sp = this.sprites.get(color);
    if (!sp) return;
    this.ctx.drawImage(sp, x * this.s - sp.width / 2, y * this.s - sp.height / 2);
  }

  private drawHint(strokes: Point[][], t: number) {
    const { ctx: g, s } = this;
    const per = 1.1;
    g.save();
    g.lineCap = "round";
    g.lineJoin = "round";
    strokes.forEach((stroke, i) => {
      const local = Math.min(1, Math.max(0, (t - i * per * 0.75) / per));
      if (local <= 0) return;
      // total length
      let total = 0;
      for (let k = 1; k < stroke.length; k++) total += Math.hypot(stroke[k][0] - stroke[k - 1][0], stroke[k][1] - stroke[k - 1][1]);
      let left = total * easeInOut(local);
      g.beginPath();
      g.moveTo(stroke[0][0] * s, stroke[0][1] * s);
      let head: Point = stroke[0];
      for (let k = 1; k < stroke.length && left > 0; k++) {
        const [ax, ay] = stroke[k - 1];
        const [bx, by] = stroke[k];
        const seg = Math.hypot(bx - ax, by - ay);
        const f = Math.min(1, left / seg);
        head = [ax + (bx - ax) * f, ay + (by - ay) * f];
        g.lineTo(head[0] * s, head[1] * s);
        left -= seg;
      }
      g.strokeStyle = "rgba(255,255,255,0.18)";
      g.lineWidth = DIG_R * 2 * s;
      g.stroke();
      g.setLineDash([6 * s, 6 * s]);
      g.lineDashOffset = -t * 40 * s;
      g.strokeStyle = "rgba(255,255,255,0.95)";
      g.lineWidth = 2.5 * s;
      g.stroke();
      g.setLineDash([]);
      // step badge
      const [sx, sy] = stroke[0];
      g.fillStyle = "#fde047";
      g.beginPath();
      g.arc(sx * s, sy * s, 8 * s, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#1c1917";
      g.font = `800 ${10 * s}px ui-rounded, system-ui, sans-serif`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(String(i + 1), sx * s, sy * s + 0.5 * s);
      // finger dot at the head while drawing
      if (local < 1) {
        g.fillStyle = "rgba(255,255,255,0.9)";
        g.beginPath();
        g.arc(head[0] * s, head[1] * s, 5 * s, 0, Math.PI * 2);
        g.fill();
      }
    });
    g.restore();
  }
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function easeOutBack(t: number) {
  const c1 = 1.4;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export type { Ball };
