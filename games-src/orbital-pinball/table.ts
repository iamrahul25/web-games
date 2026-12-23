import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { print, reflection, surface, halo } from "./art";
import { Game, Ball, R, PIVOT, Z, LENGTH, sides, walls, bumpers, pegs, sling, track, Point } from "./game";
const v = (x: number, z: number, h: number) => new T.Vector3(x, h, z);
const pi = Math.PI;
type Mat = T.Material;
function texture(canvas: HTMLCanvasElement) {
  const t = new T.CanvasTexture(canvas);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const flat = (color: number) => new T.MeshBasicMaterial({ color });
export function table(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(31, 1, 0.1, 100);
  const env = texture(reflection());
  env.mapping = T.EquirectangularReflectionMapping;
  const metal = (color: number, shine = 0.6) =>
    new T.MeshPhongMaterial({
      color,
      envMap: env,
      reflectivity: shine,
      combine: T.MixOperation,
      shininess: 75,
      specular: shine > 0.5 ? 0x8496a1 : 0x17213a,
    });
  const chrome = metal(0x8691b8, 0.78),
    steel = metal(0x314679, 0.34),
    dark = metal(0x050b1f, 0.09),
    black = flat(0x030619);
  const pink = flat(0xff2471),
    cyan = flat(0x19dcff),
    white = flat(0xf5feff),
    ice = flat(0xaaffff),
    gold = flat(0xffc23b);
  const rubber = metal(0xe6083d, 0.12),
    blue = metal(0x0740af, 0.22),
    purple = metal(0x701093, 0.2);
  const light = new T.DirectionalLight(0xeeffff, 2.25);
  light.position.set(-3, 12, -5);
  const fill = new T.DirectionalLight(0x738dff, 1.25);
  fill.position.set(5, 4, 6);
  scene.add(light, fill, new T.HemisphereLight(0xe2eeff, 0x254592, 1.45));
  const fixed = new T.Group();
  scene.add(fixed);
  function mesh(geometry: T.BufferGeometry, material: Mat, x = 0, z = 0, h = 0, parent: T.Object3D = fixed) {
    const m = new T.Mesh(geometry, material);
    m.position.set(x, h, z);
    parent.add(m);
    return m;
  }
  function box(x: number, z: number, h: number, w: number, d: number, y: number, m: Mat, r = 0, p: T.Object3D = fixed) {
    return mesh(r ? new RoundedBoxGeometry(w, y, d, 2, r) : new T.BoxGeometry(w, y, d), m, x, z, h, p);
  }
  function disk(x: number, z: number, h: number, r: number, height: number, m: Mat, top = 1, p: T.Object3D = fixed) {
    return mesh(new T.CylinderGeometry(r * top, r, height, r > 0.35 ? 48 : 16), m, x, z, h, p);
  }
  function ring(x: number, z: number, h: number, r: number, t: number, m: Mat, p: T.Object3D = fixed) {
    const o = mesh(new T.TorusGeometry(r, t, 8, 48), m, x, z, h, p);
    o.rotation.x = pi / 2;
    return o;
  }
  function tube(points: T.Vector3[], r: number, m: Mat, n = points.length * 2, p: T.Object3D = fixed) {
    const curve = points.length === 2 ? new T.LineCurve3(points[0], points[1]) : new T.CatmullRomCurve3(points);
    return mesh(new T.TubeGeometry(curve, n, r, 8, false), m, 0, 0, 0, p);
  }
  function slab(pts: Point[], h: number, y: number, m: Mat, bevel = 0.025, p: T.Object3D = fixed) {
    const shape = new T.Shape(pts.map(([x, z]) => new T.Vector2(x, -z)));
    const g = new T.ExtrudeGeometry(shape, { depth: y, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3 });
    g.rotateX(-pi / 2);
    return mesh(g, m, 0, 0, h, p);
  }
  const glows = new Map<string, T.MeshBasicMaterial>();
  const soft = surface(128);
  halo(soft, 64, 64, 64, "#ffffff");
  const spot = texture(soft.canvas);
  function glow(x: number, z: number, h: number, size: number, color: number, opacity = 0.65, p: T.Object3D = fixed) {
    const key = color + "/" + opacity;
    const m =
      (p === fixed && glows.get(key)) ||
      new T.MeshBasicMaterial({
        map: spot,
        color,
        blending: T.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        opacity,
      });
    if (p === fixed) glows.set(key, m);
    const o = mesh(new T.PlaneGeometry(size, size), m, x, z, h, p);
    o.rotation.x = -pi / 2;
    return o;
  }
  const shade = new T.MeshBasicMaterial({
    map: spot,
    color: 0x000008,
    transparent: true,
    depthWrite: false,
    opacity: 0.97,
  });
  function shadow(x: number, z: number, w: number, d = w, p: T.Object3D = fixed) {
    const o = mesh(new T.PlaneGeometry(w, d), shade, x, z, 0.016, p);
    o.rotation.x = -pi / 2;
    return o;
  }
  function sign(x: number, z: number, h: number, w: number, d: number, text: string, color: string, size = 58) {
    const c = surface(640, 120);
    c.textAlign = "center";
    c.font = "900 " + size + "px Orbitron";
    c.shadowBlur = 15;
    c.shadowColor = color;
    c.fillStyle = color;
    c.fillText(text, 320, 60 + size * 0.36, 618);
    const o = mesh(
      new T.PlaneGeometry(w, d),
      new T.MeshBasicMaterial({ map: texture(c.canvas), transparent: true }),
      x,
      z,
      h,
    );
    o.rotation.x = -pi * 0.5;
    return o;
  }
  // Cast cabinet and laminated artwork
  box(0.53, 10.19, -0.46, 12.26, 21.6, 0.85, dark, 0.28);
  box(0.53, 10.2, -0.15, 12.14, 21.5, 0.24, steel, 0.11);
  const floor = mesh(new T.PlaneGeometry(11, 20.5), new T.MeshBasicMaterial({ map: texture(print()) }), 0.5, 10.25);
  floor.rotation.x = -pi / 2;
  for (const s of sides) {
    const x = s < 0 ? -5.26 : 6.31;
    box(x, 10.16, 0.21, 0.55, 21.12, 0.64, dark, 0.105);
    box(x, 10.16, 0.53, 0.48, 21, 0.13, steel, 0.06);
    box(x + s * 0.18, 10.16, 0.59, 0.064, 20.93, 0.08, chrome, 0.025);
    box(x - s * 0.17, 10.16, 0.59, 0.066, 20.89, 0.075, cyan);
    box(x, 10.16, 0.609, 0.126, 20.9, 0.02, black);
    for (let j = 0; j < 48; j++) {
      const z = 0.12 + j * 0.424;
      if (j % 6 !== 0) box(x, z, 0.633, 0.08, 0.26, 0.025, j % 12 < 6 ? cyan : pink);
      else disk(x, z, 0.65, 0.078, 0.034, chrome);
      if (j % 3 === 1) glow(x, z, 0.66, 0.89, j % 12 < 6 ? 0x00beff : 0xff0060, 0.42);
    }
    for (const z of [1.45, 8.5, 16.3, 19.95]) {
      box(x + s * 0.1, z, 0.34, 0.68, 1.03, 0.71, steel, 0.13);
      box(x + s * 0.1, z, 0.706, 0.5, 0.83, 0.04, dark, 0.02);
      for (let j = -1; j <= 1; j++)
        box(x + 0.08 * s, z + 0.2 * j, 0.738, 0.32, 0.076, 0.022, j ? cyan : ice).rotation.y = -s * 0.36;
    }
    box(x + s * 0.29, 10, 0.08, 0.055, 19, 0.09, cyan);
    for (let j = 0; j < 4; j++) {
      box(0.52 + s * (3.31 + j * 0.46), -0.14, 0.84, 0.27, 0.61, 0.16, blue, 0.04).rotation.y = s * 0.4;
      box(0.52 + s * (3.31 + j * 0.46), -0.14, 0.935, 0.16, 0.53, 0.03, j % 2 ? ice : cyan).rotation.y = s * 0.4;
    }
  }
  box(0.52, -0.15, 0.32, 11.96, 0.96, 1, dark, 0.18);
  box(0.52, -0.5, 0.78, 11.8, 0.1, 0.11, chrome);
  box(0.52, -0.38, 0.84, 11.4, 0.06, 0.055, cyan);
  box(0.52, -0.11, 0.86, 5.82, 1.02, 0.3, steel, 0.13);
  box(0.52, -0.11, 1.03, 5.61, 0.92, 0.1, black, 0.04);
  sign(0.52, -0.09, 1.1, 5.32, 0.9, "★   S T A R   B A S E   ★", "#7effff", 62);
  // Rails and rubber facings
  for (const w of walls) {
    if (w.kind !== "wall" && w.kind !== "target" && w.kind !== "gate") continue;
    const [x, z] = w.a,
      [x2, z2] = w.b;
    const a = Math.atan2(z2 - z, x2 - x);
    const length = Math.hypot(x2 - x, z2 - z),
      gate = w.kind === "gate",
      target = w.kind === "target";
    box((x + x2) / 2, (z + z2) / 2, 0.25, w.r * 2 + 0.04, length + 0.05, 0.48, gate ? gold : dark).rotation.y = pi / 2 - a;
    tube([v(x, z, 0.49), v(x2, z2, 0.49)], w.r * 0.92, chrome);
    tube([v(x, z, 0.58), v(x2, z2, 0.58)], 0.03, target ? gold : gate ? pink : cyan);
    disk(x, z, 0.475, w.r, 0.11, chrome);
    if (target) {
      const bx = (x + x2) / 2,
        bz = (z + z2) / 2;
      box(bx, bz, 0.42, 0.23, length * 0.82, 0.44, rubber, 0.055).rotation.y = pi / 2 - a;
      box(bx, bz, 0.66, 0.16, length * 0.68, 0.035, gold).rotation.y = pi / 2 - a;
      glow(bx, bz, 0.7, 0.96, 0xff5700);
    }
  }
  function stud(x: number, z: number, r = 0.17) {
    shadow(x, z + 0.1, r * 6);
    disk(x, z, 0.25, r, 0.45, dark);
    disk(x, z, 0.3, r * 1.16, 0.13, rubber);
    disk(x, z, 0.49, r * 1.14, 0.08, chrome);
    disk(x, z, 0.55, r * 0.78, 0.08, cyan, 0.8);
    disk(x, z, 0.6, r * 0.55, 0.04, white);
  }
  pegs.forEach(([x, z]) => stud(x, z));
  const lanes = [-1.2, 0, 1.2].map((x, i) => {
    ring(x, 2.6, 0.03, 0.324, 0.045, chrome);
    disk(x, 2.6, 0.028, 0.29, 0.04, blue);
    sign(x, 2.6, 0.06, 0.93, 0.65, "ABC"[i], "#ffffff", 97);
    return glow(x, 2.6, 0.1, 1.35, 0xffb020, 0.1, scene);
  });
  const pops = bumpers.map(([x, z]) => {
    shadow(x, z + 0.2, 3.65);
    glow(x, z, 0.06, 3.95, 0xff0060);
    disk(x, z, 0.15, 0.98, 0.28, chrome, 0.91);
    ring(x, z, 0.29, 0.82, 0.084, pink);
    disk(x, z, 0.39, 0.68, 0.24, dark);
    disk(x, z, 0.51, 0.72, 0.14, white);
    const p = new T.Group();
    scene.add(p);
    p.position.set(x, 0, z);
    disk(0, 0, 0.64, 0.93, 0.16, rubber, 1, p);
    ring(0, 0, 0.73, 0.88, 0.055, chrome, p);
    disk(0, 0, 0.78, 0.86, 0.13, pink, 0.88, p);
    ring(0, 0, 0.84, 0.74, 0.053, white, p);
    disk(0, 0, 0.87, 0.68, 0.11, rubber, 0.86, p);
    ring(0, 0, 0.925, 0.52, 0.039, gold, p);
    disk(0, 0, 0.932, 0.435, 0.04, pink, 1, p);
    const star: Point[] = Array.from({ length: 10 }, (_, j) => [
      Math.sin((j * pi) / 5) * (j % 2 ? 0.165 : 0.385),
      -Math.cos((j * pi) / 5) * (j % 2 ? 0.165 : 0.385),
    ]);
    slab(star, 0.956, 0.01, white, 0.008, p);
    const flash = glow(0, 0, 1, 2.9, 0xff164f, 0.42, p);
    return { p, flash, time: 0 };
  });
  // Bidirectional elevated orbit with chrome rails, ribs and a tinted tunnel.
  for (const s of sides) {
    const path = Array.from({ length: 49 }, (_, j) => {
      const [x, z, h] = track(s, j / 96);
      return v(x, z, h + 0.065);
    });
    function offset(j: number, w: number, y: number) {
      const dir = path[Math.min(j + 1, 48)]
        .clone()
        .sub(path[Math.max(j - 1, 0)])
        .normalize();
      return path[j].clone().add(v(dir.z * w, -dir.x * w, y));
    }
    const neon = s === -1 ? cyan : pink;
    for (const side of sides) {
      const rail = (w: number, h: number, start: number, end: number, m: Mat, r: number) =>
        tube(path.map((_, j) => offset(j, side * w, h)).slice(start, end), r, m);
      rail(0.225, 0, 0, path.length, chrome, 0.047);
      rail(0.435, 0.24, 0, path.length, chrome, 0.06);
      rail(0.432, 0.32, 0, path.length, neon, 0.037);
      rail(0.425, 0.41, 0, path.length, chrome, 0.037);
    }
    for (let j = 0; j <= 48; j += 4) {
      tube(
        [offset(j, -0.438, 0.28), offset(j, -0.29, -0.015), offset(j, 0.29, -0.015), offset(j, 0.438, 0.28)],
        0.035,
        steel,
        12,
      );
      const p = path[j];
      shadow(p.x, p.z + 0.18, 1.9);
      if (j % 12 === 0 && j > 0 && j < 47) disk(p.x, p.z, p.y / 2 - 0.08, 0.09, p.y - 0.07, steel);
      if (j % 8 === 0) glow(p.x, p.z, p.y + 0.38, 2.25, s < 0 ? 0x009aff : 0xff0a70, 0.7);
    }
    if (s > 0) {
      const cover = new T.MeshPhongMaterial({
        color: 0x6616ae,
        transparent: true,
        opacity: 0.43,
        side: T.DoubleSide,
        depthWrite: false,
        shininess: 120,
      });
      const ribs: T.Vector3[][] = [];
      for (let j = 1; j <= 21; j++) {
        const rib = Array.from({ length: 17 }, (_, k) =>
          offset(j, 0.49 * Math.cos((k * pi) / 16), 0.24 + 0.54 * Math.sin((k * pi) / 16)),
        );
        ribs.push(rib);
        if (j % 4 === 1) {
          tube(rib, 0.055, chrome);
          tube(
            rib.map((pt) => pt.clone().addScalar(0.012)),
            0.046,
            pink,
          );
        }
      }
      const verts: number[] = [];
      for (let j = 1; j < ribs.length; j++)
        for (let k = 1; k < 17; k++) {
          for (const [a, b] of [
            [0, 0],
            [0, 1],
            [1, 1],
            [0, 0],
            [1, 1],
            [1, 0],
          ])
            verts.push(...ribs[j - a][k - b].toArray());
        }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
      g.computeVertexNormals();
      mesh(g, cover);
    }
    for (let k = 0; k < 2; k++) stud(s * (3.72 + (k ? 1 : -1) * 0.53), 9.55, 0.117);
  }
  const spinner = new T.Group();
  scene.add(spinner);
  spinner.position.set(0, 0.48, 8.56);
  for (const s of sides) disk(s * 0.98, 8.56, 0.32, 0.075, 0.64, chrome);
  box(0, 0, 0, 2, 0.09, 0.1, chrome, 0, spinner);
  box(0, 0, 0, 1.55, 0.28, 0.57, purple, 0.055, spinner);
  for (let j = -2; j < 3; j++) box(j * 0.28, 0, 0, 0.14, 0.305, 0.59, j % 2 ? gold : ice, 0.026, spinner).rotation.z = 0.35;
  const bats: T.Group[] = [],
    slings: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>[] = [];
  for (const s of sides) {
    const pts = sling.slice(0, 3).map(([x, z]): Point => [s * x, z]);
    const scale = (k: number) => pts.map(([x, z]): Point => [s * 2.86 + (x - s * 2.86) * k, 14.6 + (z - 14.6) * k]);
    shadow(s * 2.9, 14.88, 2.5, 4);
    slab(pts, 0.06, 0.37, dark, 0.13);
    slab(pts, 0.45, 0.08, chrome, 0.095);
    slab(pts, 0.55, 0.05, pink, 0.034);
    slab(scale(0.82), 0.61, 0.05, purple, 0.025);
    slab(scale(0.51), 0.673, 0.025, pink);
    slab(scale(0.22), 0.705, 0.02, white);
    tube([v(s * 3.08, 13.23, 0.31), v(s * 1.92, 15.55, 0.31)], 0.166, rubber);
    pts.forEach(([x, z]) => {
      disk(x, z, 0.65, 0.103, 0.1, chrome);
      disk(x, z, 0.71, 0.047, 0.02, black);
    });
    slings.push(glow(s * 2.85, 14.65, 0.78, 2.3, 0xff0073, 0.38, scene) as T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>);
    for (const [x, z] of [
      [4.12, 13.2],
      [3.55, 15.69],
      [4, 10.35],
      [3.04, 9.33],
    ])
      stud(s * x, z, 0.124);
    for (let j = 0; j < 3; j++) {
      disk(s * 3.6, 13.49 + j * 0.54, 0.035, 0.15, 0.04, j % 2 ? white : gold);
      glow(s * 3.6, 13.49 + j * 0.54, 0.08, 0.69, 0xff9612);
    }
    const p = new T.Group();
    bats.push(p);
    scene.add(p);
    p.position.set(s * PIVOT, 0, Z);
    const outline: Point[] = [];
    for (let i = 0; i <= 16; i++) outline.push([LENGTH + 0.14 * Math.sin((i * pi) / 16), -0.14 * Math.cos((i * pi) / 16)]);
    for (let i = 0; i <= 16; i++) outline.push([-0.245 * Math.sin((i * pi) / 16), 0.245 * Math.cos((i * pi) / 16)]);
    const blade = (size: number) => outline.map(([x, z]): Point => [-s * (0.96 + (x - 0.96) * size), z * size]);
    shadow(-s, 0, 3.8, 1.45, p).position.z = 0.115;
    slab(blade(1), 0.12, 0.29, rubber, 0.06, p);
    slab(blade(0.98), 0.415, 0.085, chrome, 0.035, p);
    slab(blade(0.93), 0.51, 0.035, white, 0.02, p);
    slab(
      [
        [-s * 0.33, -0.085],
        [-s * 1.93, 0],
        [-s * 0.33, 0.085],
      ],
      0.55,
      0.007,
      blue,
      0.006,
      p,
    );
    disk(0, 0, 0.57, 0.146, 0.04, chrome, 1, p);
    disk(0, 0, 0.6, 0.085, 0.04, dark, 1, p);
    disk(0, 0, 0.63, 0.042, 0.02, cyan, 1, p);
    // Lower apron
    slab(
      [
        [s * 4.93, 15.98],
        [s * 2.8, 17.48],
        [s * 0.87, 19.14],
        [s * 0.87, 20.46],
        [s * 4.93, 20.46],
      ],
      0.02,
      0.14,
      steel,
      0.05,
    );
    slab(
      [
        [s * 4.83, 16.26],
        [s * 2.85, 17.65],
        [s * 1.04, 19.24],
        [s * 1.04, 20.39],
        [s * 4.83, 20.39],
      ],
      0.19,
      0.025,
      dark,
    );
    tube([v(s * 4.83, 16.38, 0.28), v(s * 3.45, 17.35, 0.28), v(s * 0.99, 19.41, 0.28)], 0.044, cyan);
    for (let j = 0; j < 5; j++) {
      box(
        s * (4.47 - 0.41 * j),
        18.54 + 0.209 * j,
        0.266,
        0.212,
        0.96 - j * 0.09,
        0.062,
        j === 4 ? ice : j === 3 ? cyan : blue,
        0.025,
      ).rotation.y = s * 0.4;
    }
    sign(s * 3.52, 19.97, 0.31, 2.14, 0.415, s < 0 ? "O P  /  0 1" : "★  ★  ★", "#6ca7d5", 65);
  }
  box(0.5, 20.58, 0.04, 11.94, 0.48, 0.65, dark, 0.1);
  box(0.5, 20.49, 0.38, 11.73, 0.077, 0.036, chrome);
  box(0.5, 20.71, 0.315, 11.52, 0.06, 0.06, cyan);
  box(0, 19.93, 0.21, 2.33, 0.75, 0.29, black, 0.09);
  sign(0, 19.96, 0.38, 2.28, 0.59, "▼   ▼   ▼", "#ff568c");
  const lamps = [2, 3, 4, 6, 8].map((n, j) => ({
    n,
    bulb: glow(0.76 * (j - 2), 15.03 + Math.abs(j - 2) * 0.13, 0.07, 1.23, 0x0addff, 0.1, scene),
  }));
  const save = glow(0, 16.51, 0.04, 2, 0x16cfff, 0.1, scene);
  const spring = new T.Group();
  scene.add(spring);
  tube(
    Array.from({ length: 145 }, (_, i) =>
      v(5.53 + Math.cos((i * pi) / 6) * 0.235, 17.37 + i / 48, 0.26 + 0.19 * Math.sin((i * pi) / 6)),
    ),
    0.046,
    chrome,
    220,
    spring,
  );
  box(5.53, 17.29, 0.29, 0.81, 0.18, 0.51, rubber, 0.078, spring);
  box(5.53, 17.47, 0.29, 0.78, 0.15, 0.45, chrome, 0.05, spring);
  // Batch static parts by material to keep draw calls independent of the number of rivets and lights.
  const batches = new Map<Mat, T.BufferGeometry[]>();
  for (const obj of fixed.children) {
    const o = obj as T.Mesh;
    o.updateMatrix();
    const key = o.material as Mat;
    const group = batches.get(key) || [];
    batches.set(key, group);
    const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
    geo.applyMatrix4(o.matrix);
    group.push(geo);
  }
  fixed.clear();
  for (const [material, list] of batches) {
    mesh(list.length > 1 ? mergeGeometries(list) : list[0], material);
  }
  const ballMat = metal(0xf9ffff, 0.91);
  const rim = surface(128);
  rim.strokeStyle = "#ccfcff";
  rim.shadowColor = "#08deff";
  rim.shadowBlur = 14;
  rim.lineWidth = 4;
  rim.beginPath();
  rim.arc(64, 64, 45, 0, pi * 2);
  rim.stroke();
  rim.fillStyle = "#ffffff";
  rim.beginPath();
  rim.ellipse(48, 34, 10, 6, -0.55, 0, pi * 2);
  rim.fill();
  const glint = new T.SpriteMaterial({ map: texture(rim.canvas), transparent: true, depthTest: false, depthWrite: false });
  const trailMat = new T.SpriteMaterial({
    map: spot,
    depthWrite: false,
    blending: T.AdditiveBlending,
    color: 0x42efff,
    transparent: true,
  });
  function sprite(material: T.SpriteMaterial, size: number) {
    const o = new T.Sprite(material);
    o.scale.setScalar(size);
    o.renderOrder = 5;
    scene.add(o);
    return o;
  }
  const orbs = Array.from({ length: 3 }, () => ({
    rim: sprite(glint, 0.84),
    trail: Array.from({ length: 7 }, () => sprite(trailMat, 0.5)),
    ball: mesh(new T.SphereGeometry(R, 32, 22), ballMat, 0, 0, 0, scene),
    shade: shadow(0, 0, 1.28, 1.18, scene),
    shine: glow(0, 0, 0, 1.22, 0x5abbff, 0.48, scene),
  }));
  const bits = Array.from({ length: 85 }, () => ({
    o: mesh(new T.OctahedronGeometry(0.051), gold, 0, 0, 0, scene),
    vx: 0,
    vz: 0,
    vy: 0,
    t: 0,
  }));
  let index = 0,
    spin = 0,
    ratio = 1;
  function effect(kind: string, x: number, z: number, id: number) {
    if (kind === "bumper") pops[id].time = 0.21;
    if (kind === "sling") slings[id < 0 ? 0 : 1].material.opacity = 2;
    if (kind === "spin") spin = 36;
    for (let i = 0; i < (kind === "bumper" ? 17 : 9); i++) {
      const b = bits[index++ % bits.length];
      b.o.position.set(x, 0.52, z);
      b.o.material = [white, gold, cyan, pink][i % 4];
      b.vx = Math.random() * 9 - 4.5;
      b.vz = Math.random() * 9 - 4.5;
      b.vy = Math.random() * 6;
      b.t = 0.18 + Math.random() * 0.22;
    }
    const pt = v(x, z, 1.2).project(cam);
    return [(pt.x + 1) * 0.5, (1 - pt.y) * 0.5];
  }
  function resize(limit = 2) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    ratio = Math.min(devicePixelRatio * 1.2, limit, Math.sqrt(2350000 / (w * h)));
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.position.set(0.53, 29, 30.2);
    cam.lookAt(0.53, 0, 10);
    cam.updateMatrixWorld();
    cam.clearViewOffset();
    cam.fov = 31;
    cam.updateProjectionMatrix();
    const top = v(0.53, -0.63, 1.08).project(cam).y,
      bot = v(0.53, 21.03, -0.48).project(cam).y;
    const half = v(6.82, 21, 0.65).project(cam).x;
    const fit = Math.max((top - bot) / 1.94, half / 0.984);
    cam.fov = (2 * Math.atan(Math.tan((31 * pi) / 360) * fit) * 180) / pi;
    cam.setViewOffset(w, h, 0, (-(top + bot) * h) / (4 * fit), w, h);
  }
  function draw(game: Game, dt: number, time: number) {
    for (let i = 0; i < 2; i++) {
      bats[i].rotation.y = sides[i] * game.angles[i];
      slings[i].material.opacity = Math.max(0.35, slings[i].material.opacity - dt * 7);
    }
    lanes.forEach((o, i) => (o.material.opacity = game.lanes & (1 << i) ? 1.8 : 0.18));
    pops.forEach(({ p, flash, time: t }, i) => {
      pops[i].time = Math.max(0, t - dt);
      p.position.y = -0.215 * Math.sin((pi * t) / 0.21);
      flash.material.opacity = 0.43 + 0.16 * Math.sin(time * 4 + i * 2) + t * 11;
    });
    spin *= Math.exp(-dt * 3);
    spinner.rotation.x += spin * dt;
    for (const { n, bulb } of lamps) bulb.material.opacity = game.multi >= n ? 1.36 + 0.24 * Math.sin(time * 6) : 0.08;
    save.material.opacity = game.saver > 0 ? 1 + 0.6 * Math.sin(time * 12) : 0.1;
    spring.scale.z = 1 - game.charge * 0.42;
    spring.position.z = 20.3 * (1 - spring.scale.z);
    orbs.forEach(({ ball, shade, shine, rim, trail }, i) => {
      const b: Ball = game.balls[i];
      rim.visible = ball.visible = shade.visible = shine.visible = !!b;
      for (const o of trail) o.visible = !!b && game.state === "active";
      if (!b) return;
      ball.position.set(b.x, b.h + R + 0.028, b.z);
      rim.position.copy(ball.position);
      let last = ball.position;
      for (let j = 0; j < trail.length; j++) {
        const t = trail[j],
          d = last.distanceTo(t.position);
        if (d > 2) t.position.copy(last);
        else t.position.lerp(last, 1 - Math.exp(-dt * 74));
        t.scale.setScalar(Math.min(0.68, d * 3.1) * (1 - j * 0.115));
        last = t.position;
      }
      shade.position.set(b.x + 0.045, 0.019, b.z + 0.11);
      shine.position.set(b.x, b.h + R * 0.63, b.z);
    });
    for (const b of bits) {
      b.t -= dt;
      b.o.visible = b.t > 0;
      if (b.t <= 0) continue;
      b.vy -= 18 * dt;
      b.o.position.x += b.vx * dt;
      b.o.position.z += b.vz * dt;
      b.o.position.y += b.vy * dt;
      b.o.scale.setScalar(Math.min(1, b.t * 8));
    }
    renderer.render(scene, cam);
  }
  return {
    draw,
    resize,
    effect,
    get ratio() {
      return ratio;
    },
  };
}
