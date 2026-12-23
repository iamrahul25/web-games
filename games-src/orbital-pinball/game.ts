// World units, x across the table, z downhill and h above the playfield.
export const DT = 1 / 240,
  R = 0.29,
  PIVOT = 2.62,
  LENGTH = 2.1,
  Z = 17.3;
export const sides = [-1, 1];
export type Point = [number, number];
export const bumpers: Point[] = [
  [-1.55, 4.7],
  [1.55, 4.7],
  [0, 6.89],
];
export const pegs: Point[] = [
  [-1.8, 2.45],
  [-0.6, 2.45],
  [0.6, 2.45],
  [1.8, 2.45],
  [-2.34, 8.03],
  [2.34, 8.03],
];
type Kind = "wall" | "post" | "sling" | "bumper" | "target" | "gate" | "flipper";
export type Wall = { a: Point; b: Point; r: number; kind: Kind; id: number };
export const walls: Wall[] = [];
function chain(points: Point[], r = 0.08, kind: Kind = "wall", id = 0) {
  for (let i = 1; i < points.length; i++) walls.push({ a: points[i - 1], b: points[i], r, kind, id });
}
chain([
  [-5, 16],
  [-5, 4],
  [-4.85, 2.4],
  [-4.2, 1.4],
  [-3, 0.85],
  [-1, 0.65],
  [2, 0.65],
  [3.6, 0.82],
  [4.8, 1.28],
  [5.65, 2.12],
  [6.06, 3.35],
  [6.06, 20],
]);
chain([
  [5, 20],
  [5, 3.52],
  [4.7, 2.8],
  [4.12, 2.36],
  [3.65, 2.22],
]);
chain(
  [
    [3.65, 2.22],
    [3.92, 1],
  ],
  0.05,
  "gate",
);
export const sling: Point[] = [
  [3.08, 13.23],
  [1.92, 15.55],
  [3.06, 14.92],
  [3.08, 13.23],
];
for (const s of sides) {
  const line = (p: Point[], r: number, k: Kind = "wall", id = s) =>
    chain(
      p.map(([x, z]) => [s * x, z]),
      r,
      k,
      id,
    );
  line(
    [
      [5, 15.09],
      [4.84, 15.68],
      [4.38, 16.29],
      [PIVOT, Z],
    ],
    0.09,
  );
  line(
    [
      [4.12, 13.2],
      [4.12, 14.67],
      [3.9, 15.28],
      [3.55, 15.69],
    ],
    0.08,
  );
  line(sling.slice(0, 2), 0.15, "sling");
  line(sling.slice(1), 0.13);
  line(
    [
      [4.99, 11.82],
      [4.58, 11.44],
      [4.16, 10.87],
      [4, 10.35],
    ],
    0.105,
    "target",
  );
  line(
    [
      [4, 10.35],
      [4.66, 9.86],
      [5, 9.9],
    ],
    0.1,
  );
  line(
    [
      [3.04, 9.33],
      [2.76, 8.92],
      [2.63, 8.46],
      [2.34, 8.03],
    ],
    0.12,
  );
}
bumpers.forEach((p, i) => chain([p, p], 0.82, "bumper", i));
pegs.forEach((p, i) => chain([p, p], 0.145, "post", i));

// Parametric guides shared with the raised wireform and the covered return.
export function track(side: number, t: number): [number, number, number] {
  const u = t * Math.PI;
  return [side * (3.72 * Math.cos(u) + 0.63 * Math.sin(2 * u)), 9.55 - 7.22 * Math.sin(u), 1.38 * Math.sin(u) ** 1.35];
}
export const missions = [
  ["First Contact", "Hit the bumpers", "bumper", 5],
  ["Slingshot Run", "Trigger the slingshots", "sling", 4],
  ["Warp Drive", "Ride either orbit", "orbit", 2],
  ["Solar Flare", "Strike the side targets", "target", 3],
  ["Supernova", "Spin the center gate", "spin", 3],
] as const;
export const ranks = ["Cadet", "Pilot", "Ace", "Commander", "Admiral"];
export const rank = (n: number) => [10000, 40000, 100000, 250000].filter((x) => n >= x).length;
export const badges = [
  ["Ignition", "Launch a ball"],
  ["Hot streak", "Chain six hits"],
  ["Fleet command", "Start multiball"],
  ["Second chance", "Earn an extra ball"],
  ["Dark matter", "Find the secret orbit sequence"],
  ["Admiral", "Score 250,000"],
];
export class Ball {
  x = 5.53;
  z = 16.9;
  h = 0;
  vx = 0;
  vz = 0;
  rail = 0;
  path = 0;
  speed = 0;
  idle = 0;
  cooldown = 0;
  spin = 0;
  lane = 0;
  constructor(x = 5.53, z = 16.9, vx = 0, vz = 0) {
    Object.assign(this, { x, z, vx, vz });
  }
}
export type FX = (kind: string, x?: number, z?: number, id?: number, label?: string) => void;
export class Game {
  balls = [new Ball()];
  state: "ready" | "active" | "over" = "ready";
  score = 0;
  combo = 0;
  comboTime = 0;
  maxCombo = 0;
  multi = 1;
  stock = 3;
  extra = 0;
  saver = 0;
  mission = 0;
  progress = 0;
  lanes = 0;
  secret = 0;
  orbitCount = 0;
  hits = 0;
  bonus = 0;
  comboPts = 0;
  charge = 0;
  charging = false;
  pressed = [false, false];
  angles = [0.45, 0.45];
  lift = [0, 0];
  badges = new Set<number>();
  constructor(public fx: FX = () => {}) {}
  get goal() {
    return missions[this.mission % missions.length];
  }
  get required() {
    return this.goal[3] + Math.min(4, Math.floor(this.mission / missions.length));
  }
  award(id: number) {
    if (!this.badges.has(id)) {
      this.badges.add(id);
      this.fx("badge", 0, 0, id);
    }
  }
  launch() {
    if (this.state !== "ready") return;
    this.state = "active";
    this.balls[0].vz = -(26 + this.charge * 9.4);
    this.charge = 0;
    this.charging = false;
    this.saver = 6;
    this.fx("launch");
    this.award(0);
  }
  points(n: number, category: "base" | "bonus" | "comboPts" = "base") {
    const v = n * this.multi;
    this.score += v;
    if (category !== "base") this[category] += v;
    if (this.score >= 250000) this.award(5);
    if (this.extra < 2 && this.score >= [30000, 125000][this.extra]) {
      this.extra++;
      this.stock++;
      this.award(3);
      this.fx("special", 0, 0, 0, "Extra ball");
    }
  }
  hit(kind: string, b: Ball, id = 0) {
    const base = (
      { bumper: 500, sling: 250, spin: 750, orbit: 2000, post: 100, target: 400, lane: 350 } as Record<string, number>
    )[kind];
    if (!base) return;
    this.hits++;
    this.combo++;
    this.comboTime = 2.1;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    if (this.combo >= 6) this.award(1);
    const pts = Math.min(10, this.combo - 1) * 50;
    this.fx(kind, b.x, b.z, id, "+" + (base + pts) * this.multi);
    this.points(base);
    this.points(pts, "comboPts");
    if (kind === "orbit") {
      this.orbitCount++;
      this.secret = id === (this.secret % 2 ? 1 : -1) ? this.secret + 1 : id === -1 ? 1 : 0;
      if (this.secret === 3) {
        this.secret = 0;
        this.award(4);
        this.points(15000, "bonus");
        this.fx("special", 0, 0, 0, "Dark matter jackpot");
      }
    }
    if (kind === "lane") {
      this.lanes |= 1 << id;
      if (this.lanes === 7) {
        this.lanes = 0;
        this.multi = Math.min(8, this.multi + 1);
        this.points(2500, "bonus");
        this.fx("special", 0, 0, 0, "Lane bonus  ×" + this.multi);
      }
    }
    if (kind === this.goal[2] && ++this.progress >= this.required) {
      this.progress = 0;
      this.mission++;
      this.points(4000, "bonus");
      this.multi = Math.min(8, this.multi + 1);
      const start = this.mission % 2 === 1 && this.balls.length === 1;
      if (start) {
        for (const s of sides) this.balls.push(new Ball(s * 3.6, 6.4, -s * 4, 8));
        this.award(2);
      }
      this.fx("special", 0, 0, 0, start ? "Multiball  ×" + this.multi : "Mission clear  ×" + this.multi);
    }
  }
  step() {
    if (this.state === "over") return;
    for (let i = 0; i < 2; i++) {
      const delta = Math.max(-DT * 17, Math.min(DT * 10, (this.pressed[i] ? -0.53 : 0.45) - this.angles[i]));
      this.angles[i] += delta;
      this.lift[i] = delta / DT;
    }
    if (this.state === "ready") {
      if (this.charging) this.charge = Math.min(1, this.charge + DT * 0.93);
      this.balls[0].z = 16.9 + this.charge * 1.26;
      return;
    }
    this.saver = Math.max(0, this.saver - DT);
    if ((this.comboTime -= DT) <= 0) this.combo = 0;
    for (let i = this.balls.length - 1; i >= 0; i--) {
      const b = this.balls[i];
      this.move(b);
      if (b.z > 19.58 || Math.abs(b.x) > 6.5 || b.z < 0) {
        this.balls.splice(i, 1);
        if (!this.balls.length) {
          this.combo = 0;
          if (this.saver > 0) {
            this.saver = 0;
            this.balls = [new Ball(5.53, 16.9, 0, -30)];
            this.fx("special", 0, 0, 0, "Ball saved");
          } else {
            this.multi = 1;
            this.stock--;
            this.state = this.stock ? "ready" : "over";
            if (this.stock) this.balls.push(new Ball());
            this.fx(this.stock ? "lost" : "over");
          }
        }
        continue;
      }
      if (b.rail) continue;
      for (let j = i + 1; j < this.balls.length; j++) {
        const other = this.balls[j];
        if (other.rail) continue;
        const dx = b.x - other.x,
          dz = b.z - other.z,
          d = Math.hypot(dx, dz);
        if (d >= 2 * R || !d) continue;
        const nx = dx / d,
          nz = dz / d,
          overlap = R - d / 2;
        b.x += nx * overlap;
        b.z += nz * overlap;
        other.x -= nx * overlap;
        other.z -= nz * overlap;
        const f = Math.min(0, ((b.vx - other.vx) * nx + (b.vz - other.vz) * nz) * 0.96);
        b.vx -= f * nx;
        b.vz -= f * nz;
        other.vx += f * nx;
        other.vz += f * nz;
      }
    }
  }
  private move(b: Ball) {
    if (b.rail) {
      const [x, z, h] = track(b.rail, Math.min(1, b.path + 0.001));
      const ds = Math.hypot(x - b.x, z - b.z, h - b.h);
      b.speed = Math.sqrt(
        Math.max(90, b.speed * b.speed - (2 * (13 * (z - b.z) + 28 * (h - b.h)) * DT * b.speed) / (ds || 1)),
      );
      b.path = Math.min(1, b.path + (DT * b.speed * 0.001) / Math.max(0.001, ds));
      [b.x, b.z, b.h] = track(b.rail, b.path);
      if (b.path >= 1) {
        b.vx = b.rail * 6;
        b.vz = b.speed * 0.72;
        b.rail = 0;
      }
      return;
    }
    b.cooldown -= DT;
    b.spin -= DT;
    b.lane -= DT;
    b.vz += (12.8 + Math.min(3, this.score / 50000)) * DT;
    const drag = Math.min(0.99965, 36 / Math.hypot(b.vx, b.vz));
    b.vz *= drag;
    b.vx *= drag;
    const old = b.z;
    this.sweep(b);
    for (let i = 0; i < 2; i++) this.flip(b, i);
    if (old >= 9.55 && b.z < 9.55 && Math.abs(b.x) > 3.2 && Math.abs(b.x) < 4.46 && b.vz < -6) {
      b.rail = Math.sign(b.x);
      b.speed = Math.max(16, -b.vz);
      b.path = 0;
      [b.x, b.z, b.h] = track(b.rail, 0);
      this.hit("orbit", b, b.rail);
    }
    if ((old - 8.56) * (b.z - 8.56) <= 0 && Math.abs(b.x) < 0.93 && b.spin <= 0) {
      this.hit("spin", b);
      b.spin = 0.55;
      b.vz *= 0.94;
    }
    if (old < 2.8 && b.z >= 2.8 && Math.abs(b.x) < 1.8 && b.lane <= 0) {
      this.hit("lane", b, Math.floor((b.x + 1.8) / 1.2));
      b.lane = 0.5;
    }
    // Shake loose a ball balanced on a post. A deliberate flipper cradle is stable.
    b.idle = Math.hypot(b.vx, b.vz) < 1.1 ? b.idle + DT : 0;
    if (b.idle > 1.25 && !(b.z > 16 && this.pressed[b.x < 0 ? 0 : 1])) {
      b.idle = 0;
      b.vx = b.x > 0 ? -3 : 3;
      b.vz = -6;
    }
  }
  private flip(b: Ball, i: number) {
    const s = sides[i],
      a = this.angles[i],
      ux = -s * Math.cos(a),
      uz = Math.sin(a);
    const x = b.x - s * PIVOT,
      z = b.z - Z,
      t = Math.max(0, Math.min(LENGTH, x * ux + z * uz));
    const dx = x - ux * t,
      dz = z - uz * t,
      d = Math.hypot(dx, dz) || 0.001;
    const overlap = R + 0.28 - 0.052 * t - d;
    if (overlap <= 0) return;
    const nx = dx / d,
      nz = dz / d;
    b.x += nx * overlap;
    b.z += nz * overlap;
    const surface = (nx * s * uz + nz * Math.cos(a)) * this.lift[i] * t;
    const v = b.vx * nx + b.vz * nz;
    if (v < surface) {
      const impulse = Math.min(40, (surface - v) * 0.66 - v * 0.78 + surface * 0.43);
      b.vx += nx * impulse;
      b.vz += nz * impulse;
      if (surface > 1 && nz < 0) {
        b.vz -= 4;
        b.vx += s * (t - 1.35) * 4;
        this.fx("bat", b.x, b.z);
      }
    }
  }
  // Exact time of impact against both the straight side and round ends of
  // each capsule. Keep the unused part of the tick for subsequent impacts.
  private sweep(b: Ball) {
    let remaining = DT;
    for (let pass = 0; pass < 5 && remaining > 1e-8; pass++) {
      let first = remaining,
        nx = 0,
        nz = 0,
        depth = 0,
        hit: Wall | undefined;
      const vv = b.vx * b.vx + b.vz * b.vz;
      for (const w of walls) {
        if (w.kind === "gate" && b.vx < 0) continue;
        const [ax, az] = w.a,
          [bx, bz] = w.b,
          r = w.r + R;
        if (
          b.x < Math.min(ax, bx) - r - 0.16 ||
          b.x > Math.max(ax, bx) + r + 0.16 ||
          b.z < Math.min(az, bz) - r - 0.16 ||
          b.z > Math.max(az, bz) + r + 0.16
        )
          continue;
        const x = b.x - ax,
          z = b.z - az,
          dx = bx - ax,
          dz = bz - az,
          len = Math.hypot(dx, dz),
          ux = dx / (len || 1),
          uz = dz / (len || 1);
        const along = x * ux + z * uz,
          t = Math.min(len, Math.max(0, along));
        const px = x - t * ux,
          pz = z - t * uz,
          dist = Math.hypot(px, pz);
        if (dist < r - 0.00001) {
          hit = w;
          first = 0;
          nx = px / (dist || 1);
          nz = pz / (dist || 1);
          depth = r - dist;
          break;
        }
        if (len) {
          const edge = z * ux - x * uz,
            sign = Math.sign(edge),
            vn = (b.vz * ux - b.vx * uz) * sign;
          if (vn < 0) {
            const time = (r - Math.abs(edge)) / vn,
              at = along + time * (b.vx * ux + b.vz * uz);
            if (time >= -1e-6 && time <= first && at >= 0 && at <= len) {
              hit = w;
              first = Math.max(0, time);
              nx = -sign * uz;
              nz = sign * ux;
            }
          }
        }
        for (let end = 0; end <= (len ? 1 : 0); end++) {
          const ex = x - end * dx,
            ez = z - end * dz,
            dot = ex * b.vx + ez * b.vz;
          if (dot >= 0) continue;
          const det = dot * dot - vv * (ex * ex + ez * ez - r * r);
          if (det < 0) continue;
          const time = (-dot - Math.sqrt(det)) / vv;
          if (time >= -1e-6 && time <= first) {
            hit = w;
            first = Math.max(0, time);
            nx = (ex + time * b.vx) / r;
            nz = (ez + time * b.vz) / r;
          }
        }
      }
      b.x += first * b.vx;
      b.z += first * b.vz;
      remaining -= first;
      if (!hit) break;
      b.x += nx * (depth + 0.0001);
      b.z += nz * (depth + 0.0001);
      const vn = b.vx * nx + b.vz * nz;
      if (vn >= 0) continue;
      const { kind, id } = hit;
      const kick = kind === "bumper" ? 15 : kind === "sling" ? 12 : kind === "target" ? 8 : 0;
      const impulse = -vn + Math.max(kick, -vn * (kind === "wall" ? 0.68 : 0.83));
      b.vx = 0.986 * b.vx + nx * impulse;
      b.vz = 0.986 * b.vz + nz * impulse;
      if (kind === "sling") b.vz -= 3;
      if (kind === "gate") {
        b.vx = -Math.abs(b.vx) - 1;
      }
      if (b.cooldown <= 0 && (-vn > 1.8 || kick)) {
        if (kind === "wall" || kind === "gate") {
          if (vn < -4) this.fx("wall", b.x, b.z);
        } else this.hit(kind, b, id);
        b.cooldown = 0.044;
      }
    }
  }
}
