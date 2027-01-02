import * as THREE from 'three';
import { HeightField, MOBILITY } from './height.js';
import { PIGMENTS, W, SLOTS, BANDS } from './pigments.js';

const VERT = `in vec3 position; out vec2 uv; void main(){ uv = position.xy*.5+.5; gl_Position = vec4(position.xy,0.,1.); }`;
const HEAD = `precision highp float; precision highp sampler2D; in vec2 uv;\n`;

// Smooth height and slope from the coarse grid, plus the dent and bow wave around the paddle.
const SURFACE = HEAD + `
uniform sampler2D tH; uniform float uN; uniform vec4 uStick; uniform float uStir; out vec4 o;
vec4 w4(float f){ float g=1.-f; return vec4(g*g*g, 3.*f*f*f-6.*f*f+4., 3.*g*g*g-6.*g*g+4., f*f*f)/6.; }
vec4 d4(float f){ float g=1.-f; return vec4(-g*g*.5, 1.5*f*f-2.*f, -1.5*g*g+2.*g, f*f*.5); }
float bump(vec2 p){
  vec2 r=p-uStick.xy; float d=dot(r,r), s=length(uStick.zw); vec2 u=s>1e-4?uStick.zw/s:vec2(0.);
  float amp=min(s*.018,.05);
  return uStir*amp*(dot(u,r)*13.*exp(-d*38.) - .4*exp(-d*60.));
}
void main(){
  vec2 q=uv*uN-.5, b=floor(q), f=q-b; ivec2 i=ivec2(b); int m=int(uN)-1;
  vec4 wx=w4(f.x), wy=w4(f.y), dx=d4(f.x), dy=d4(f.y); vec3 s=vec3(0.);
  for(int y=0;y<4;y++) for(int x=0;x<4;x++){
    float h=texelFetch(tH, clamp(i+ivec2(x-1,y-1),ivec2(0),ivec2(m)),0).r;
    s+=h*vec3(wx[x]*wy[y], dx[x]*wy[y], wx[x]*dy[y]);
  }
  s.yz*=uN*.5;
  vec2 p=uv*2.-1.; float e=.004, k=smoothstep(.0,.05,s.x);
  float c=bump(p); vec2 g=vec2(bump(p+vec2(e,0.))-bump(p-vec2(e,0.)), bump(p+vec2(0.,e))-bump(p-vec2(0.,e)))/(2.*e);
  o=vec4(max(s.x+c*k,0.), s.yz+g*k, s.x);
}`;

// Carries pigment along with the paint. No mixing happens here beyond what stretching does:
// streaks fold thinner and thinner exactly as they do under a real paddle.
const ADVECT = `#define NS 4\n` + HEAD + `
uniform sampler2D tC0,tC1,tS; uniform float uDt,uK,uPx,uStir,uOmega,uRelax,uBlend,uFade,uTime;
uniform vec4 uStick, uSrc[NS]; uniform int uSlot[NS]; uniform vec4 uMean0,uMean1;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
float psi(vec2 p){
  vec2 r=p-uStick.xy; float d=dot(r,r), R=dot(p,p), wall=max(0.,1.-R); wall=1.-pow(1.-min(1.,wall*1.6),2.);
  float s=(uStick.z*r.y-uStick.w*r.x)*(.34*exp(-d*70.)+.62*exp(-d*13.));
  return s*wall - uOmega*.25*(1.-(1.-R)*(1.-R));
}
vec2 stirV(vec2 p){ float e=.004; return vec2(psi(p+vec2(0.,e))-psi(p-vec2(0.,e)), psi(p-vec2(e,0.))-psi(p+vec2(e,0.)))/(2.*e); }
vec2 vel(vec2 p){
  // near the wall, read the flow a little further in: the grid's staircase edge must not show
  float R=length(p); vec2 in_=p*min(1.,.93/max(R,1e-4)); vec4 s=texture(tS,in_*.5+.5); vec2 g=s.yz; float l=length(g); g*=min(1.,1.6/max(l,1e-4));
  vec2 v=-1.5*uK*s.w*g; float m=length(v); v*=min(1.,2.5/max(m,1e-4));
  v-=p/max(R,1e-4)*max(dot(v,p)/max(R,1e-4),0.)*smoothstep(.93,1.,R);
  if(uStir>0.) v+=stirV(p)*uStir;
  return v;
}
void cubic(vec2 p, out vec4 a, out vec4 b){
  vec2 q=p/uPx, c=floor(q-.5)+.5, f=q-c;
  vec2 w0=f*(-.5+f*(1.-.5*f)), w1=1.+f*f*(-2.5+1.5*f), w2=f*(.5+f*(2.-1.5*f)), w3=f*f*(-.5+.5*f), w12=w1+w2;
  vec2 t0=(c-1.)*uPx, t3=(c+2.)*uPx, t12=(c+w2/w12)*uPx;
  a=vec4(0.); b=vec4(0.);
  #define T(u,v,w) { vec2 t=vec2(u,v); float k=w; a+=texture(tC0,t)*k; b+=texture(tC1,t)*k; }
  T(t12.x,t12.y,w12.x*w12.y) T(t0.x,t12.y,w0.x*w12.y) T(t3.x,t12.y,w3.x*w12.y) T(t12.x,t0.y,w12.x*w0.y) T(t12.x,t3.y,w12.x*w3.y)
  float n=1.-(1.-w12.x)*(1.-w12.y); a/=n; b/=n;
}
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y); }
void main(){
  vec2 p=uv*2.-1.; vec4 a,b; float h=texture(tS,uv).w;
  if(h<.003){
    // Bare metal: keep a margin of the nearest wet color so edges never pick up stale paint.
    a=vec4(0.); b=vec4(0.); float n=0.;
    for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 t=uv+vec2(x,y)*uPx*1.5;
      float w=max(texture(tS,t).w,0.)+1e-5; a+=texture(tC0,t)*w; b+=texture(tC1,t)*w; n+=w; }
    a/=n; b/=n; b.a*=.8;
  } else {
    vec2 v=vel(p), q=p-v*uDt*.5; v=vel(q); vec2 d=v*uDt;
    if(length(d)<uPx*.02){ a=texture(tC0,uv); b=texture(tC1,uv); }
    else cubic((p-d)*.5+.5,a,b);
    if(uBlend>0.){ // pigment creeping between neighbouring streaks once they are thin
      vec4 m=vec4(0.), n=vec4(0.); vec2 c=(p-d)*.5+.5;
      for(int i=0;i<6;i++){ float t=float(i)*1.0472+uTime*3.; vec2 q2=c+vec2(cos(t),sin(t))*uPx*2.6; m+=texture(tC0,q2); n+=texture(tC1,q2); }
      a=mix(a,m/6.,uBlend); b.rgb=mix(b.rgb,n.rgb/6.,uBlend);
    }
  }
  float relief=b.a*uFade; b.a=0.; a=max(a,0.); b=max(b,0.);
  float sum=dot(a+b,vec4(1.)); if(sum>.02){ a/=sum; b/=sum; }
  for(int i=0;i<NS;i++) if(uSrc[i].w>0.){
    vec2 r=p-uSrc[i].xy; float an=atan(r.y,r.x), rad=uSrc[i].z*(1.+.08*sin(an*3.+uTime*2.)+.05*sin(an*5.-uTime*3.));
    float k=(1.-smoothstep(rad*.72,rad,length(r)))*uSrc[i].w; vec4 s0=vec4(0.), s1=vec4(0.);
    if(uSlot[i]<4) s0[uSlot[i]]=1.; else s1[uSlot[i]-4]=1.;
    a=mix(a,s0,k); b=mix(b,s1,k);
  }
  a=mix(a,uMean0,uRelax); b=mix(b,uMean1,uRelax);
  if(uStir>0.){ vec2 r=p-uStick.xy; float s=min(length(uStick.zw)*.4,1.);
    vec2 u=uStick.zw/max(length(uStick.zw),1e-3); float side=dot(r,vec2(-u.y,u.x)); relief=mix(relief,(.0035*cos(side*75.)+.002*(noise(vec2(uTime*7.,side*30.))-.5))*s, exp(-dot(r,r)*130.)*uStir*.3); }
  o0=a; o1=vec4(b.rgb,relief);
}`;

const COLOR = HEAD + `
uniform sampler2D tC0,tC1; uniform vec4 uKs[${SLOTS * 4}], uSs[${SLOTS * 4}], uW[12]; out vec4 o;
void main(){
  vec4 a=texture(tC0,uv), b=texture(tC1,uv);
  float c[7]=float[7](a.x,a.y,a.z,a.w,b.x,b.y,b.z); vec3 rgb=vec3(0.);
  if(dot(a,vec4(1.))+dot(b.xyz,vec3(1.))<.01){ o=vec4(.6,.6,.6,0.); return; }
  for(int j=0;j<4;j++){ vec4 k=vec4(0.), s=vec4(1e-6);
    for(int p=0;p<7;p++){ k+=c[p]*uKs[p*4+j]; s+=c[p]*uSs[p*4+j]; }
    vec4 q=k/s, r=1.+q-sqrt(q*q+2.*q);
    rgb+=vec3(dot(r,uW[j]),dot(r,uW[4+j]),dot(r,uW[8+j])); }
  o=vec4(clamp(rgb,0.,1.),b.a);
}`;

const COPY = HEAD + `uniform sampler2D tC0,tC1; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
void main(){ o0=texture(tC0,uv); o1=texture(tC1,uv); }`;

const FILL = HEAD + `uniform vec4 uMean0,uMean1; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
void main(){ o0=uMean0; o1=uMean1; }`;

export class Paint {
  constructor(renderer, size) {
    this.r = renderer; this.size = size;
    this.field = new HeightField();
    const n = this.field.n;
    this.hTex = new THREE.DataTexture(this.field.out, n, n, THREE.RedFormat, THREE.FloatType);
    this.hTex.internalFormat = 'R32F';
    const opt = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    this.opt = opt;
    this.c = [0, 1].map(() => new THREE.WebGLRenderTarget(size, size, { ...opt, count: 2 }));
    this.s = new THREE.WebGLRenderTarget(256, 256, opt);
    this.col = new THREE.WebGLRenderTarget(size, size, { ...opt, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true });
    this.scene = new THREE.Scene(); this.cam = new THREE.Camera();
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.quad = new THREE.Mesh(g); this.quad.frustumCulled = false; this.scene.add(this.quad);

    const vec = () => new THREE.Vector4();
    this.stick = vec(); this.mean0 = vec(); this.mean1 = vec();
    const src = [vec(), vec(), vec(), vec()];
    const mat = (fragmentShader, uniforms) => new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader, depthTest: false, depthWrite: false,
      uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])),
    });
    const four = (list) => list.flatMap((c) => Array.from({ length: BANDS / 4 }, (_, i) => new THREE.Vector4(...c.slice(i * 4, i * 4 + 4))));
    this.mSurface = mat(SURFACE, { tH: this.hTex, uN: n, uStick: this.stick, uStir: 0 });
    this.mAdvect = mat(ADVECT, { tC0: null, tC1: null, tS: this.s.texture, uDt: 0, uK: MOBILITY, uPx: 1 / size, uStir: 0, uOmega: 0, uRelax: 0, uBlend: 0, uFade: 1, uTime: 0, uStick: this.stick, uSrc: src, uSlot: [0, 0, 0, 0], uMean0: this.mean0, uMean1: this.mean1 });
    this.mColor = mat(COLOR, { tC0: null, tC1: null, uKs: four(PIGMENTS.map((p) => p.K)), uSs: four(PIGMENTS.map((p) => p.S)), uW: four(W) });
    this.mCopy = mat(COPY, { tC0: null, tC1: null });
    this.mFill = mat(FILL, { uMean0: this.mean0, uMean1: this.mean1 });
    this.shots = [];
    this.dirty = true;
  }

  pass(material, target) {
    this.quad.material = material;
    this.r.setRenderTarget(target); this.r.render(this.scene, this.cam); this.r.setRenderTarget(null);
  }
  bind(m, t) { m.uniforms.tC0.value = t.textures[0]; m.uniforms.tC1.value = t.textures[1]; }

  setMean(vol) {
    const t = vol.reduce((a, b) => a + b, 0) || 1, v = vol.map((x) => x / t);
    this.mean0.set(v[0], v[1], v[2], v[3]); this.mean1.set(v[4], v[5], v[6], 0);
  }
  // Level tin of one uniform color (or empty).
  reset(vol) {
    const ml = vol.reduce((a, b) => a + b, 0);
    this.field.clear();
    if (ml > 0) { this.setMean(vol); this.field.fill(ml); } else { this.mean0.set(0, 0, 0, 0); this.mean1.set(0, 0, 0, 0); }
    this.pass(this.mFill, this.c[0]);
    this.shots.forEach((s) => this.pool(s)); this.shots = [];
    this.refresh();
  }

  pool(s) { (this.free ||= []).push(s.t); }
  snapshot() {
    if (this.shots.length > 5) this.pool(this.shots.shift());
    const t = this.free?.pop() || new THREE.WebGLRenderTarget(this.size, this.size, { ...this.opt, count: 2 });
    this.bind(this.mCopy, this.c[0]); this.pass(this.mCopy, t);
    this.shots.push({ t, h: this.field.h.slice() });
  }
  undo() {
    const s = this.shots.pop(); if (!s) return false;
    this.bind(this.mCopy, s.t); this.pass(this.mCopy, this.c[0]);
    this.field.h.set(s.h); this.pool(s); this.refresh();
    return true;
  }

  // The paint is only in the graphics memory, which a phone may take back while another app is open. So it is read out
  // when the player leaves, with the tins that undo needs, and painted back if it was wiped.
  keep() {
    const gl = this.r.getContext(), n = this.size; this.kept = null; if (gl.isContextLost()) return;
    while (gl.getError()); // errors from before
    const read = (t) => {
      this.r.setRenderTarget(t);
      const out = [0, 1].map((i) => { const d = new Float32Array(n * n * 4); gl.readBuffer(gl.COLOR_ATTACHMENT0 + i); gl.readPixels(0, 0, n, n, gl.RGBA, gl.FLOAT, d); return d; });
      gl.readBuffer(gl.COLOR_ATTACHMENT0); return out;
    };
    const tin = read(this.c[0]), shots = this.shots.map((s) => read(s.t)); this.r.setRenderTarget(null);
    if (!gl.getError()) this.kept = { tin, shots };
  }
  restored(vol) {
    const n = this.size, put = (data, target) => {
      const t = data.map((d) => { const x = new THREE.DataTexture(d, n, n, THREE.RGBAFormat, THREE.FloatType); x.needsUpdate = true; return x; });
      this.bind(this.mCopy, { textures: t }); this.pass(this.mCopy, target); t.forEach((x) => x.dispose());
    };
    this.setMean(vol);
    if (this.kept) { put(this.kept.tin, this.c[0]); this.shots.forEach((s, i) => put(this.kept.shots[i], s.t)); }
    else for (const t of [this.c[0], ...this.shots.map((s) => s.t)]) this.pass(this.mFill, t); // not read in time: evenly mixed
    this.refresh();
  }

  surface() { this.field.texture(); this.hTex.needsUpdate = true; this.pass(this.mSurface, this.s); }
  color() { this.bind(this.mColor, this.c[0]); this.pass(this.mColor, this.col); }
  refresh() { this.surface(); this.color(); }

  // sources: [{x, z, radius, ml, slot}], stir: null or {omega, relax, amount}
  step(dt, sources, stir, time) {
    this.kept = null;
    const a = this.mAdvect.uniforms, mobility = MOBILITY * (stir ? 6 : 1);
    for (const s of sources) this.field.add(s.x, s.z, s.radius, s.ml);
    this.field.step(dt, mobility);
    this.mSurface.uniforms.uStir.value = stir ? stir.amount : 0;
    this.surface();
    for (let i = 0; i < 4; i++) {
      const s = sources[i];
      if (s) { a.uSrc.value[i].set(s.x, s.z, s.radius * 1.15, 1 - Math.exp(-s.ml * 26)); a.uSlot.value[i] = s.slot; } else a.uSrc.value[i].w = 0;
    }
    a.uDt.value = dt; a.uK.value = Math.min(mobility, MOBILITY * 2); a.uTime.value = time;
    a.uStir.value = stir ? stir.amount : 0; a.uOmega.value = stir ? stir.omega : 0;
    a.uRelax.value = stir ? 1 - Math.exp(-stir.relax * dt) : 0;
    a.uBlend.value = stir ? stir.blend * stir.amount : 0;
    a.uFade.value = Math.exp(-dt * (stir ? .8 : 2.2));
    this.bind(this.mAdvect, this.c[0]);
    this.pass(this.mAdvect, this.c[1]);
    this.c.reverse();
  }
}
