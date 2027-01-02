// Minimal WebGL1 renderer: baked static world, lit cars, one dynamic triangle batch, one point batch.
import { hex } from './util.js';

const VS_W = `attribute vec3 p;attribute vec4 c;uniform mat4 vp;uniform vec3 cam,off,tint,sun,gc;uniform float dens;varying vec3 vc,vg;varying float vf;
void main(){vec3 w=p+off;gl_Position=vp*vec4(w,1.);vc=c.rgb*mix(tint,vec3(1.),c.a);vec3 e=w-cam;float l=length(e),d=l*dens,s=max(dot(e,sun)/max(l,1.),0.);vf=(1.-exp(-d*d))*(1.-c.a*.45);s*=s;vg=gc*(s*s*.2+s*s*s*s*s*.3);}`;
const FS_W = `precision mediump float;varying vec3 vc,vg;varying float vf;uniform vec3 fog;uniform float al;void main(){gl_FragColor=vec4(mix(vc,fog+vg,vf)*al,al);}`;
const VS_C = `attribute vec3 p;attribute vec3 n;attribute vec4 c;attribute vec4 w;uniform mat4 vp,mm;uniform vec2 whl;uniform vec3 cam;uniform float dens;varying vec3 vn,vc,vp3;varying float vm,vf;
void main(){vec3 q=p,k=n;if(w.w>.5){vec3 z=w.xyz*.001,r=p-z;if(w.w<2.5){float a=whl.x,s=sin(a),o=cos(a);r=vec3(r.x,r.y*o-r.z*s,r.y*s+r.z*o);k=vec3(k.x,k.y*o-k.z*s,k.y*s+k.z*o);}if(w.w>1.5){float t=whl.y,u=sin(t),v=cos(t);r=vec3(r.x*v-r.z*u,r.y,r.x*u+r.z*v);k=vec3(k.x*v-k.z*u,k.y,k.x*u+k.z*v);}q=r+z;}
vec4 g=mm*vec4(q,1.);gl_Position=vp*g;vp3=cam-g.xyz;vn=mat3(mm[0].xyz,mm[1].xyz,mm[2].xyz)*k;vc=c.rgb;vm=c.a;float d=distance(g.xyz,cam)*dens;vf=1.-exp(-d*d);}`;
// Paint = diffuse + a reflected sky (or the garage's ceiling lights, stu = 1) + sun glint. Bare metal tints its reflections.
const FS_C = `precision mediump float;varying vec3 vn,vc,vp3;varying float vm,vf;uniform vec3 L,amb,key,sky,gnd,hor,fog;uniform float brk,alpha,stu;
void main(){vec3 n=normalize(vn),v=normalize(vp3);float nv=dot(n,v);if(nv<0.){n=-n;nv=-nv;}float d=max(dot(n,L),0.);vec3 r=reflect(-v,n);
float me=step(.52,vm)*step(vm,.58),g=vm<=.51?vm*2.:me;float f=mix(.07+.75*pow(1.-nv,3.5),.85,me);
vec3 e=mix(gnd,mix(hor,sky,smoothstep(.08,.65,r.y)),smoothstep(-.06,.05,r.y));
if(stu>.5&&r.y>.05){vec2 h=r.xz/r.y;e+=vec3(1.,.95,.88)*1.5*smoothstep(.3,.24,abs(fract(h.x*.55+.5)-.5))*smoothstep(2.6,2.2,abs(h.y))*smoothstep(2.9,2.5,abs(h.x));}
vec3 c=vc*(amb*(.74+.36*n.y)+key*d*.8)*(1.-me*.5)*mix(1.,.84+.3*nv,g);c+=e*mix(vec3(1.),vc*1.25,me)*f*g*.8;c+=key*pow(max(dot(r,L),0.),mix(40.,16.,me))*.7*g;
if(vm>.9)c=vc*1.08;else if(vm>.6)c=mix(c,vc*1.25+vec3(0.,.12,.08)*brk,.35+.65*brk);gl_FragColor=vec4(mix(c,fog,vf*(vm>.6?.5:1.))*alpha,alpha);}`;
const VS_D = `attribute vec3 p;attribute vec4 c;uniform mat4 vp;varying vec4 vc;void main(){gl_Position=vp*vec4(p,1.);vc=c;}`;
const FS_D = `precision mediump float;varying vec4 vc;void main(){gl_FragColor=vc;}`;
const VS_P = `attribute vec3 p;attribute float s;attribute vec4 c;uniform mat4 vp;uniform float k;varying vec4 vc;void main(){gl_Position=vp*vec4(p,1.);gl_PointSize=min(s*k/gl_Position.w,220.);vc=c;}`;
const FS_P = `precision mediump float;varying vec4 vc;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vc*smoothstep(1.,.25,d);}`;
const VS_S = `attribute vec2 p;uniform vec3 F,R,U;uniform vec2 o;varying vec3 r;void main(){gl_Position=vec4(p,1.,1.);r=F+R*(p.x+o.x)+U*(p.y+o.y);}`;
const FS_S = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 r;uniform vec3 top,mid,hor,sun,sc;void main(){vec3 d=normalize(r);vec3 c=mix(hor,mid,smoothstep(.0,.2,d.y));c=mix(c,top,smoothstep(.12,.62,d.y));float s=max(dot(d,sun),0.);c+=sc*(smoothstep(.9975,.9985,s)*.9+pow(s,40.)*.32+pow(s,5.)*.14);gl_FragColor=vec4(c,1.);}`;

export class GL {
  constructor(canvas) {
    this.canvas = canvas;
    const opt = { alpha: false, antialias: true, powerPreference: 'high-performance', stencil: false, desynchronized: false };
    const gl = this.gl = canvas.getContext('webgl', opt) || canvas.getContext('experimental-webgl', opt); if (!gl) throw new Error('WebGL is not available');
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; });
    this.init();
    const N = 9000; this.batch = ['solid', 'decal', 'glow', 'screen'].reduce((o, k) => { o[k] = { a: new Float32Array(N * 7), n: 0, max: N }; return o; }, {});
    this.pa = new Float32Array(1400 * 8); this.pn = 0;
    this.proj = new Float32Array(16); this.view = new Float32Array(16); this.vp = new Float32Array(16); this.vp0 = new Float32Array(16); this.id = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    this.w = this.h = 1; this.draws = 0; this.verts = 0;
  }
  /** Everything that lives on the graphics card. Also run when the phone took its memory back; the meshes are then sent again by View.restore. */
  init() {
    const gl = this.gl, P = (v, f, at) => this.prog(v, f, at); this.statics = {};
    this.W = P(VS_W, FS_W, ['p', 'c']); this.C = P(VS_C, FS_C, ['p', 'n', 'c', 'w']); this.D = P(VS_D, FS_D, ['p', 'c']); this.P = P(VS_P, FS_P, ['p', 's', 'c']); this.S = P(VS_S, FS_S, ['p']);
    this.dyn = gl.createBuffer(); this.pts = gl.createBuffer(); this.tri = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.tri); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  }
  prog(vs, fs, attrs) {
    const gl = this.gl, p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
    attrs.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm); }
    return { p, u, n: attrs.length };
  }
  use(P) { const gl = this.gl; gl.useProgram(P.p); for (let i = 0; i < 5; i++) if (i < P.n) gl.enableVertexAttribArray(i); else gl.disableVertexAttribArray(i); }
  resize(w, h) { w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h)); if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; } this.w = w; this.h = h; }
  setStatic(name, m) { const gl = this.gl, old = this.statics[name]; if (old) gl.deleteBuffer(old.b); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, m.buf, gl.STATIC_DRAW); this.statics[name] = { b, tiles: m.tiles, count: m.count }; }
  /** Packs a car mesh (14 floats a vertex) into 28 bytes a vertex. */
  mesh(a) {
    const n = a.length / 14, buf = new ArrayBuffer(n * 28), f = new Float32Array(buf), i8 = new Int8Array(buf), u8 = new Uint8Array(buf), i16 = new Int16Array(buf), by = (v) => Math.max(0, Math.min(255, Math.round(v * 255)));
    for (let i = 0, k = 0; i < n; i++, k += 14) { const o = i * 28; f[i * 7] = a[k]; f[i * 7 + 1] = a[k + 1]; f[i * 7 + 2] = a[k + 2]; for (let j = 0; j < 3; j++) i8[o + 12 + j] = Math.round(a[k + 3 + j] * 127); for (let j = 0; j < 4; j++) u8[o + 16 + j] = by(a[k + 6 + j]); for (let j = 0; j < 3; j++) i16[i * 14 + 10 + j] = Math.round(a[k + 10 + j] * 1000); i16[i * 14 + 13] = a[k + 13]; }
    const gl = this.gl, b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW); return { b, n };
  }
  free(m) { if (m) this.gl.deleteBuffer(m.b); }

  /** cam: { pos[3], at[3], roll, fov (vertical, radians), ox, oy (screen offset in half-screens) } */
  begin(cam, env) {
    const gl = this.gl, asp = this.w / this.h, t = Math.tan(cam.fov / 2), n = 0.35, f = 1500, P = this.proj, V = this.view, e = cam.pos;
    P.fill(0); P[0] = 1 / (t * asp); P[5] = 1 / t; P[8] = -(cam.ox || 0); P[9] = -(cam.oy || 0); P[10] = -(f + n) / (f - n); P[11] = -1; P[14] = (-2 * f * n) / (f - n);
    let zx = e[0] - cam.at[0], zy = e[1] - cam.at[1], zz = e[2] - cam.at[2], l = 1 / Math.hypot(zx, zy, zz); zx *= l; zy *= l; zz *= l;
    let xx = zz, xz = -zx; l = 1 / Math.hypot(xx, xz); xx *= l; xz *= l; let xy = 0; let yx = zy * xz, yy = zz * xx - zx * xz, yz = -zy * xx;
    if (cam.roll) { const c = Math.cos(cam.roll), s = Math.sin(cam.roll), ax = xx * c + yx * s, ay = xy * c + yy * s, az = xz * c + yz * s; yx = yx * c - xx * s; yy = yy * c - xy * s; yz = yz * c - xz * s; xx = ax; xy = ay; xz = az; }
    V[0] = xx; V[4] = xy; V[8] = xz; V[1] = yx; V[5] = yy; V[9] = yz; V[2] = zx; V[6] = zy; V[10] = zz; V[3] = V[7] = V[11] = 0; V[15] = 1;
    V[12] = V[13] = V[14] = 0; this.mul(this.vp0, P, V);
    V[12] = -(xx * e[0] + xy * e[1] + xz * e[2]); V[13] = -(yx * e[0] + yy * e[1] + yz * e[2]); V[14] = -(zx * e[0] + zy * e[1] + zz * e[2]); this.mul(this.vp, P, V);
    this.F = [-zx, -zy, -zz]; this.R = [xx * t * asp, xy * t * asp, xz * t * asp]; this.U = [yx * t, yy * t, yz * t]; this.right = [xx, xy, xz]; this.up = [yx, yy, yz]; this.hx = t * asp * (1 + Math.abs(cam.ox || 0));
    this.cam = cam; this.env = env; const d = env.dir, q = 1 / Math.hypot(d[0], d[1], d[2]); this.sun = [d[0] * q, d[1] * q, d[2] * q]; this.ptk = this.h * 0.5 / t; this.draws = this.verts = 0;
    for (const k in this.batch) this.batch[k].n = 0; this.pn = 0;
    gl.viewport(0, 0, this.w, this.h); gl.depthMask(true); gl.disable(gl.BLEND); gl.clearColor(env.fog[0], env.fog[1], env.fog[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  }
  mul(o, a, b) { for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[r + 4] * b[c * 4 + 1] + a[r + 8] * b[c * 4 + 2] + a[r + 12] * b[c * 4 + 3]; }

  /** Draw a baked mesh. far = 0 for "always all of it"; pinned = follows the camera without fog. */
  world(name, far, detailFar, off, sky, al = 1, mul) {
    const s = this.statics[name]; if (!s) return; const gl = this.gl, u = this.W.u, e = mul || this.env, c = this.cam.pos; this.use(this.W); gl.uniform3fv(u.sun, this.sun); gl.uniform3fv(u.gc, sky || mul || !e.haze ? [0, 0, 0] : e.haze);
    gl.uniformMatrix4fv(u.vp, false, sky ? this.vp0 : this.vp); gl.uniform3fv(u.fog, e.fog); gl.uniform1f(u.dens, sky ? 0 : e.dens); gl.uniform3fv(u.cam, sky ? [0, 0, 0] : c); gl.uniform1f(u.al, al); gl.uniform3fv(u.off, off || [0, 0, 0]); gl.uniform3fv(u.tint, sky && e.backTint ? e.backTint : e.tint);
    gl.bindBuffer(gl.ARRAY_BUFFER, s.b); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 16, 0); gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, true, 16, 12);
    if (!far) { if (al < 1) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } gl.drawArrays(gl.TRIANGLES, 0, s.count); if (al < 1) gl.disable(gl.BLEND); this.draws++; this.verts += s.count; return; }
    const F = this.F, R = this.right, hx = this.hx, slack = Math.sqrt(1 + hx * hx);
    for (const t of s.tiles) {
      const dx = t.x - c[0], dy = t.y - c[1], dz = t.z - c[2], z = dx * F[0] + dy * F[1] + dz * F[2]; if (z < -t.r || z > far + t.r) continue;
      if (Math.abs(dx * R[0] + dy * R[1] + dz * R[2]) > z * hx + t.r * slack) continue;
      const n = t.n + (z < detailFar ? t.dn : 0); gl.drawArrays(gl.TRIANGLES, t.start, n); this.draws++; this.verts += n;
    }
  }
  /** Soft layers over the scenery. Shade multiplies the picture (0.5 = no change), light adds to it. */
  soft(name, far, add) {
    const gl = this.gl, m = this.softEnv || (this.softEnv = { fog: [0, 0, 0], tint: [1, 1, 1], dens: 0 }); m.fog.fill(add ? 0 : 0.502); m.dens = Math.max(this.env.dens, 1.9 / far);
    gl.enable(gl.BLEND); if (add) gl.blendFunc(gl.ONE, gl.ONE); else gl.blendFunc(gl.DST_COLOR, gl.SRC_COLOR); gl.depthMask(false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -3); this.world(name, far, 0, null, false, 1, m); gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); gl.disable(gl.BLEND);
  }
  sky() {
    const gl = this.gl, u = this.S.u, e = this.env; this.use(this.S); gl.bindBuffer(gl.ARRAY_BUFFER, this.tri); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
    gl.uniform3fv(u.F, this.F); gl.uniform3fv(u.R, this.R); gl.uniform3fv(u.U, this.U); gl.uniform2f(u.o, -(this.cam.ox || 0), -(this.cam.oy || 0)); gl.uniform3fv(u.top, e.top); gl.uniform3fv(u.mid, e.mid); gl.uniform3fv(u.hor, e.hor); gl.uniform3fv(u.sun, this.sun); gl.uniform3fv(u.sc, e.sunCol);
    gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true); this.draws++;
  }
  cars(e = this.env) {
    const gl = this.gl, u = this.C.u; this.use(this.C); gl.uniformMatrix4fv(u.vp, false, this.vp); gl.uniform3fv(u.cam, this.cam.pos); gl.uniform3fv(u.fog, e.fog); gl.uniform1f(u.dens, e.dens);
    gl.uniform3fv(u.L, this.sun); gl.uniform3f(u.amb, e.amb[0] * 1.12, e.amb[1] * 1.12, e.amb[2] * 1.12); gl.uniform3fv(u.key, e.key); gl.uniform3fv(u.sky, e.top); gl.uniform3fv(u.hor, e.hor); gl.uniform3f(u.gnd, e.hor[0] * 0.22, e.hor[1] * 0.22, e.hor[2] * 0.24); gl.uniform1f(u.stu, e.studio ? 1 : 0);
  }
  car(mesh, mat, spin, steer, brake, alpha = 1) {
    const gl = this.gl, u = this.C.u; gl.bindBuffer(gl.ARRAY_BUFFER, mesh.b);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 28, 12); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 28, 16); gl.vertexAttribPointer(3, 4, gl.SHORT, false, 28, 20);
    gl.uniformMatrix4fv(u.mm, false, mat); gl.uniform2f(u.whl, spin, steer); gl.uniform1f(u.brk, brake); gl.uniform1f(u.alpha, alpha);
    if (alpha < 1) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } gl.drawArrays(gl.TRIANGLES, 0, mesh.n); if (alpha < 1) gl.disable(gl.BLEND); this.draws++; this.verts += mesh.n;
  }
  // colours are premultiplied; a = 0 makes the triangle purely additive (light)
  v(b, x, y, z, r, g, bl, a) { if (b.n >= b.max) return; const o = b.n++ * 7, q = b.a; q[o] = x; q[o + 1] = y; q[o + 2] = z; q[o + 3] = r; q[o + 4] = g; q[o + 5] = bl; q[o + 6] = a; }
  point(x, y, z, s, r, g, b, a) { if (this.pn >= 1400) return; const o = this.pn++ * 8, q = this.pa; q[o] = x; q[o + 1] = y; q[o + 2] = z; q[o + 3] = s; q[o + 4] = r; q[o + 5] = g; q[o + 6] = b; q[o + 7] = a; }
  flush(b, vp) {
    b.n -= b.n % 3; if (!b.n) return; const gl = this.gl; this.use(this.D); gl.uniformMatrix4fv(this.D.u.vp, false, vp); gl.bindBuffer(gl.ARRAY_BUFFER, this.dyn); gl.bufferData(gl.ARRAY_BUFFER, b.a.subarray(0, b.n * 7), gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12); gl.drawArrays(gl.TRIANGLES, 0, b.n); this.draws++; this.verts += b.n;
  }
  solid() { this.flush(this.batch.solid, this.vp); }
  end() {
    const gl = this.gl, B = this.batch; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -4); this.flush(B.decal, this.vp); gl.disable(gl.POLYGON_OFFSET_FILL); this.flush(B.glow, this.vp);
    if (this.pn) { this.use(this.P); gl.uniformMatrix4fv(this.P.u.vp, false, this.vp); gl.uniform1f(this.P.u.k, this.ptk); gl.bindBuffer(gl.ARRAY_BUFFER, this.pts); gl.bufferData(gl.ARRAY_BUFFER, this.pa.subarray(0, this.pn * 8), gl.DYNAMIC_DRAW); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 32, 12); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16); gl.drawArrays(gl.POINTS, 0, this.pn); this.draws++; }
    if (B.screen.n) { gl.disable(gl.DEPTH_TEST); this.flush(B.screen, this.id); gl.enable(gl.DEPTH_TEST); }
    gl.depthMask(true); gl.disable(gl.BLEND);
  }
}
export const rgb = (h) => hex(h);
