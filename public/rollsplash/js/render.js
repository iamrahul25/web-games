// WebGL2 drawing. One Renderer, any number of views (the board, the shop demo, thumbnails).
import { QUAD_VS, STATIC_FS, FRAME_FS, SWATCH_FS, SPRITE_VS, SPRITE_FS, BALL_VS, BALL_FS, only } from './shaders.js';
import { drawAtlas, TILE } from './atlas.js';

const WALL_RES = 24, PAINT_RES = 14, BALL_R = .52;

// Distance field from antialiased coverage (Felzenszwalb and Huttenlocher).
const INF = 1e20;
let F = new Float64Array(0), Z, V;
function edt1(grid, off, stride, n) {
  V[0] = 0; Z[0] = -INF; Z[1] = INF; F[0] = grid[off];
  for (let q = 1, k = 0, s = 0; q < n; q++) {
    F[q] = grid[off + q * stride];
    do { const r = V[k]; s = (F[q] - F[r] + q * q - r * r) / (q - r) / 2; } while (s <= Z[k] && --k > -1);
    k++; V[k] = q; Z[k] = s; Z[k + 1] = INF;
  }
  for (let q = 0, k = 0; q < n; q++) { while (Z[k + 1] < q) k++; const r = V[k]; grid[off + q * stride] = F[r] + (q - r) * (q - r); }
}
function edt(d, w, h) {
  const n = Math.max(w, h);
  if (F.length < n) { F = new Float64Array(n); Z = new Float64Array(n + 1); V = new Uint16Array(n); }
  for (let x = 0; x < w; x++) edt1(d, x, w, h);
  for (let y = 0; y < h; y++) edt1(d, y * w, 1, w);
}
// Signed distance in cells: positive inside the filled shape.
function sdf(g, w, h, res) {
  const px = g.getImageData(0, 0, w, h).data, a = new Float64Array(w * h), b = new Float64Array(w * h), out = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const v = px[i * 4 + 3] / 255;
    a[i] = v === 1 ? 0 : v === 0 ? INF : Math.max(0, .5 - v) ** 2;
    b[i] = v === 1 ? INF : v === 0 ? 0 : Math.max(0, v - .5) ** 2;
  }
  edt(a, w, h); edt(b, w, h);
  for (let i = 0; i < w * h; i++) out[i] = Math.max(-3, Math.min(3, (Math.sqrt(b[i]) - Math.sqrt(a[i])) / res));
  return out;
}
const canvas2d = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d', { willReadFrequently: true }); };

// Fills cells so that outer corners are round and inner corners get a fillet.
function blobs(g, x0, y0, x1, y1, on, r, fr) {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const me = on(x, y);
    if (me) {
      const c = (dx, dy) => (!on(x + dx, y) && !on(x, y + dy) && !on(x + dx, y + dy) ? r : 0);
      const a = c(-1, -1), b = c(1, -1), d = c(1, 1), e = c(-1, 1), o = .006;
      g.beginPath();
      g.moveTo(x + a - (a ? 0 : o), y - (a || b ? 0 : o));
      g.lineTo(x + 1 - b, y); if (b) g.arc(x + 1 - b, y + b, b, -Math.PI / 2, 0); else g.lineTo(x + 1, y);
      g.lineTo(x + 1, y + 1 - d); if (d) g.arc(x + 1 - d, y + 1 - d, d, 0, Math.PI / 2); else g.lineTo(x + 1, y + 1);
      g.lineTo(x + e, y + 1); if (e) g.arc(x + e, y + 1 - e, e, Math.PI / 2, Math.PI); else g.lineTo(x, y + 1);
      g.lineTo(x, y + a); if (a) g.arc(x + a, y + a, a, Math.PI, Math.PI * 1.5);
      g.fill();
      // Close hairline seams between neighbors.
      if (on(x + 1, y)) g.fillRect(x + .9, y + Math.max(b, d), .2, 1 - Math.max(b, d) * 2);
      if (on(x, y + 1)) g.fillRect(x + Math.max(d, e), y + .9, 1 - Math.max(d, e) * 2, .2);
      if (on(x + 1, y) && !b && !d) g.fillRect(x + .9, y, .2, 1);
      if (on(x, y + 1) && !d && !e) g.fillRect(x, y + .9, 1, .2);
    } else {
      for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        if (!on(x + dx, y) || !on(x, y + dy)) continue;
        const cx = dx < 0 ? x : x + 1, cy = dy < 0 ? y : y + 1;
        g.beginPath(); g.moveTo(cx + dx * .02, cy + dy * .02); g.lineTo(cx - dx * fr, cy + dy * .02); g.lineTo(cx - dx * fr, cy);
        g.arcTo(cx, cy, cx, cy - dy * fr, fr); g.lineTo(cx + dx * .02, cy - dy * fr); g.closePath(); g.fill();
      }
    }
  }
}

export class Renderer {
  constructor(canvas) {
    const gl = this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 is not available');
    this.canvas = canvas;
    this.halfFloat = !!gl.getExtension('EXT_color_buffer_float');
    this.sprite = this.program(SPRITE_VS, SPRITE_FS);
    this.progs = new Map();
    this.empty = gl.createVertexArray();
    this.max = 1400;
    this.buf = new Float32Array(this.max * 11);
    this.vao = gl.createVertexArray(); this.vbo = gl.createBuffer();
    gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.buf.byteLength, gl.DYNAMIC_DRAW);
    [[4, 0], [4, 16], [3, 32]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 44, o); gl.vertexAttribDivisor(i, 1); });
    gl.bindVertexArray(null);
    this.atlas = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.atlas);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawAtlas());
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    this.main = this.view();
  }
  /** The program for one look, compiled when it is first needed. */
  look(kind, k) {
    const id = kind + k, [vs, fs, name] = { stat: [QUAD_VS, STATIC_FS, 'uTop'], frame: [QUAD_VS, FRAME_FS, 'uKind'], swatch: [QUAD_VS, SWATCH_FS, 'uKind'], ball: [BALL_VS, BALL_FS, 'uPat'] }[kind];
    if (!this.progs.has(id)) this.progs.set(id, this.program(vs, only(fs, name, k)));
    return this.progs.get(id);
  }
  program(vs, fs) {
    const gl = this.gl, p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); gl.attachShader(p, sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(sh));
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i), k = a.name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  }
  tex(filter) {
    const gl = this.gl, t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  }
  view() {
    const gl = this.gl;
    return { w: 0, h: 0, org: [0, 0], cell: 10, wall: this.tex(gl.LINEAR), paint: this.tex(gl.LINEAR), heat: this.tex(gl.LINEAR), stat: this.tex(gl.NEAREST), fbo: gl.createFramebuffer(), out: null, board: null, theme: null, paintV: -1, dirty: true };
  }
  place(v, w, h, org, cell) {
    if (v.w === w && v.h === h && v.org[0] === org[0] && v.org[1] === org[1] && v.cell === cell) return;
    Object.assign(v, { w, h, org, cell, dirty: true });
  }
  float(t, w, h, data) { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, h, 0, gl.RED, gl.FLOAT, data); }
  buildWall(v, L) {
    const w = (L.w + 4) * WALL_RES, h = (L.h + 4) * WALL_RES, g = canvas2d(w, h);
    g.setTransform(WALL_RES, 0, 0, WALL_RES, 2 * WALL_RES, 2 * WALL_RES);
    const on = (x, y) => x < 0 || y < 0 || x >= L.w || y >= L.h || !!L.wall[y * L.w + x];
    blobs(g, -2, -2, L.w + 2, L.h + 2, on, .5, .42);
    const d = sdf(g, w, h, WALL_RES);
    for (let i = 0; i < d.length; i++) d[i] = -d[i]; // positive on the floor
    this.float(v.wall, w, h, d);
  }
  buildPaint(v, s) {
    const L = s.L, w = (L.w + 2) * PAINT_RES, h = (L.h + 2) * PAINT_RES;
    if (!v.pg || v.pg.canvas.width !== w || v.pg.canvas.height !== h) v.pg = canvas2d(w, h);
    const g = v.pg;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
    g.setTransform(PAINT_RES, 0, 0, PAINT_RES, PAINT_RES, PAINT_RES);
    const wall = (x, y) => x < 0 || y < 0 || x >= L.w || y >= L.h || !!L.wall[y * L.w + x];
    const inb = (x, y) => x >= 0 && y >= 0 && x < L.w && y < L.h;
    const on = (x, y) => inb(x, y) && !!s.painted[y * L.w + x];
    // Paint runs under the walls next to it, so no gap shows at their round corners.
    const wet = (x, y) => on(x, y) || (wall(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)));
    for (let y = -1; y <= L.h; y++) for (let x = -1; x <= L.w; x++) {
      if (!on(x, y)) continue;
      const l = wall(x - 1, y) ? .5 : 0, r = wall(x + 1, y) ? .5 : 0, t = wall(x, y - 1) ? .5 : 0, b = wall(x, y + 1) ? .5 : 0;
      const c = (dx, dy) => (wet(x + dx, y) || wet(x, y + dy) || wall(x + dx, y) || wall(x, y + dy) || wet(x + dx, y + dy) ? 0 : .3);
      const rr = [c(-1, -1), c(1, -1), c(1, 1), c(-1, 1)];
      const X = x - l - (on(x - 1, y) ? .05 : 0), Y = y - t - (on(x, y - 1) ? .05 : 0), X2 = x + 1 + r + (on(x + 1, y) ? .05 : 0), Y2 = y + 1 + b + (on(x, y + 1) ? .05 : 0);
      g.beginPath(); g.moveTo(X + rr[0], Y); g.arcTo(X2, Y, X2, Y2, rr[1]); g.arcTo(X2, Y2, X, Y2, rr[2]); g.arcTo(X, Y2, X, Y, rr[3]); g.arcTo(X, Y, X2, Y, rr[0]); g.closePath(); g.fill();
      if ((l || r) && (t || b)) g.fillRect(X, Y, X2 - X, Y2 - Y);
    }
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
      if (on(x, y) || wall(x, y)) continue;
      for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        if (!on(x + dx, y) || !on(x, y + dy)) continue;
        const cx = dx < 0 ? x : x + 1, cy = dy < 0 ? y : y + 1, f = .3;
        g.beginPath(); g.moveTo(cx + dx * .1, cy + dy * .1); g.lineTo(cx - dx * f, cy + dy * .1); g.lineTo(cx - dx * f, cy); g.arcTo(cx, cy, cx, cy - dy * f, f); g.lineTo(cx + dx * .1, cy - dy * f); g.closePath(); g.fill();
      }
    }
    this.float(v.paint, w, h, sdf(g, w, h, PAINT_RES));
  }
  bindTex(unit, t, loc) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, unit); }
  common(P, v) { const gl = this.gl; gl.useProgram(P.p); gl.uniform2f(P.u.uRes, v.w, v.h); gl.uniform2f(P.u.uOrg, v.org[0], v.org[1]); gl.uniform1f(P.u.uCell, v.cell); }
  liquid(P, q, t) {
    const gl = this.gl, u = P.u;
    gl.uniform1f(u.uT, t % 1000); gl.uniform1f(u.uExtra, q.extra || 0);
    gl.uniform3fv(u.uC1, q.c1); gl.uniform3fv(u.uC2, q.c2); gl.uniform3fv(u.uC3, q.c3); if (u.uGlow) gl.uniform3fv(u.uGlow, q.glow);
  }
  target(v) { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, v.out); gl.viewport(0, 0, v.w, v.h); }
  drawStatic(v, s) {
    const gl = this.gl, t = s.look.theme, P = this.look('stat', t.wall);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, v.stat);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, v.w, v.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, v.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, v.stat, 0);
    gl.viewport(0, 0, v.w, v.h); gl.disable(gl.BLEND);
    this.common(P, v); this.bindTex(0, v.wall, P.u.uWall);
    gl.uniform2f(P.u.uGrid, s.L.w, s.L.h); gl.uniform1i(P.u.uFloor, t.floor); gl.uniform1f(P.u.uLight, t.light || 0);
    for (const [k, c] of [['uA', t.a], ['uB', t.b], ['uSide', t.side], ['uF1', t.f1], ['uF2', t.f2]]) gl.uniform3fv(P.u[k], c);
    gl.bindVertexArray(this.empty); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  sprites(v, list) {
    const n = Math.min(list.length, this.max); if (!n) return;
    const gl = this.gl, P = this.sprite, b = this.buf;
    for (let i = 0, o = 0; i < n; i++) { const s = list[i]; for (let k = 0; k < 11; k++) b[o++] = s[k]; }
    this.common(P, v); this.bindTex(0, this.atlas, P.u.uAtlas);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, b, 0, n * 11);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
  }
  ball(v, item, x, y, rx, ry, rot, t) {
    const gl = this.gl, P = this.look('ball', item.kind); this.common(P, v);
    gl.uniform2f(P.u.uPos, x, y); gl.uniform2f(P.u.uSize, rx, ry); gl.uniformMatrix3fv(P.u.uRot, false, rot);
    gl.uniform3fv(P.u.uK1, item.c1); gl.uniform3fv(P.u.uK2, item.c2); gl.uniform3fv(P.u.uK3, item.c3); gl.uniform1f(P.u.uT, t % 1000);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(this.empty); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  render(v, s) {
    const gl = this.gl, L = s.L;
    if (!v.w || !v.h) return;
    if (v.board !== L) { this.buildWall(v, L); v.board = L; v.dirty = true; v.paintV = -1; }
    if (v.theme !== s.look.theme) { v.theme = s.look.theme; v.dirty = true; }
    if (v.dirty) { this.drawStatic(v, s); v.dirty = false; }
    if (v.paintV !== s.paintV) { this.buildPaint(v, s); v.paintV = s.paintV; }
    gl.bindTexture(gl.TEXTURE_2D, v.heat); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, L.w, L.h, 0, gl.RED, gl.UNSIGNED_BYTE, s.heatBytes());
    this.target(v); gl.disable(gl.BLEND);
    const P = this.look('frame', s.look.liquid.kind); this.common(P, v);
    this.bindTex(0, v.stat, P.u.uStatic); this.bindTex(1, v.paint, P.u.uPaint); this.bindTex(2, v.heat, P.u.uHeat);
    gl.uniform2f(P.u.uGrid, L.w, L.h); gl.uniform2f(P.u.uBall, s.bx, s.by); gl.uniform1f(P.u.uHot, s.hot); gl.uniform4fv(P.u.uRip, s.ripples);
    this.liquid(P, s.look.liquid, s.t);
    gl.bindVertexArray(this.empty); gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.sprites(v, s.under());
    const b = s.ballShape(BALL_R); this.ball(v, s.look.ball, b.x, b.y, b.rx, b.ry, s.rot, s.t);
    this.sprites(v, s.over());
  }
  // Draws into an off-screen image and hands back ImageData, for the shop.
  grab(w, h, draw, v) {
    const gl = this.gl;
    if (!v.gt || v.gw !== w || v.gh !== h) {
      v.gt ||= this.tex(gl.LINEAR); v.out ||= gl.createFramebuffer(); v.gw = w; v.gh = h;
      gl.bindTexture(gl.TEXTURE_2D, v.gt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, v.out); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, v.gt, 0);
    }
    this.target(Object.assign(v, { w, h })); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    draw(v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, v.out);
    const px = new Uint8Array(w * h * 4), im = new ImageData(w, h);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = ((h - 1 - y) * w + x) * 4, o = (y * w + x) * 4, a = px[i + 3];
      for (let k = 0; k < 3; k++) im.data[o + k] = a ? px[i + k] * 255 / a : 0;
      im.data[o + 3] = a;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return im;
  }
  ballThumb(item, size, t = 1.4) {
    const v = this.tv ||= this.view(), a = item.face ? 0 : .5, b = item.face ? 0 : -.42;
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    const rot = new Float32Array([ca, sa * sb, -sa * cb, 0, cb, sb, sa, -ca * sb, ca * cb]);
    return this.grab(size, size, () => { v.org = [size / 2, size / 2]; v.cell = size / 2; this.ball(v, item, 0, 0, .94, .94, rot, t); }, v);
  }
  liquidThumb(item, size, t = 3) {
    const gl = this.gl, v = this.tv ||= this.view(), P = this.look('swatch', item.kind);
    return this.grab(size, size, () => { gl.disable(gl.BLEND); gl.useProgram(P.p); gl.uniform2f(P.u.uRes, size, size); this.liquid(P, item, t); gl.bindVertexArray(this.empty); gl.drawArrays(gl.TRIANGLES, 0, 3); }, v);
  }
  sceneShot(v, s, w, h, cell) {
    return this.grab(w, h, () => { this.place(v, w, h, [Math.round((w - s.L.w * cell) / 2), Math.round((h - s.L.h * cell) / 2)], cell); v.dirty ||= v.sw !== w || v.sc !== cell; v.sw = w; v.sc = cell; this.render(v, s); }, v);
  }
}
export { TILE };
