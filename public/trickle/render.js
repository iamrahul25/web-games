// Draws the sand, stones, marbles and loose grains with WebGL2.
// The finished sand is kept as a picture. Digging repaints only the patch that changed, so a still box costs almost nothing.
import { W, H, SAND_H, GW, GH, SOFT } from './engine.js';
import { MARBLES, rgbOf } from './themes.js';

const VERT = `#version 300 es
in vec2 q; out vec2 p; uniform vec2 uShake; void main(){ p=(q*.5+.5)*vec2(${W}.,${H}.); p.y=${H}.-p.y; gl_Position=vec4(q+uShake,0,1); }`;

const COMMON = `#version 300 es
precision highp float; precision highp sampler2D;
uniform sampler2D uSand,uRock,uNoise; uniform float uT; uniform vec2 uPx;
float sandD(vec2 p){ return min((texture(uSand,p/vec2(${W}.,${SAND_H}.)).r-.5)*${2 * SOFT}., ${SAND_H}.-p.y); }
float blur(vec2 p,float l){ return textureLod(uSand,p/vec2(${W}.,${SAND_H}.),l).r*step(p.y,${SAND_H}.); }
vec4 rockT(vec2 p){ vec4 r=texture(uRock,p/vec2(${W}.,${SAND_H}.)); if(p.y>${SAND_H}.) r.r=0.; return r; }`;

const SAND = taps => COMMON + `
#define TAPS ${taps}
in vec2 p; out vec4 o;
uniform vec3 uBand[4],uDeep[2],uGlint,uRockC; uniform vec4 uJar[5]; uniform vec3 uJarC[5]; uniform int uJars; uniform float uDark,uSeed;
const vec3 L=normalize(vec3(-.45,-.75,.62));
void main(){
  vec4 nA=texture(uNoise,p/230.), nB=texture(uNoise,p/97.+.37), nC=texture(uNoise,p/vec2(1500.,950.)+uSeed);
  float px=uPx.x;                                             // world units per pixel
  float d=sandD(p)+(nA.g-.5)*1.7+(nB.r-.5)*1.1;               // ragged, grainy edge
  vec4 rk=rockT(p); float rd=(rk.r-.5)*${2 * SOFT}.+(nA.g-.5)*.8;
  vec3 col; float spark=0.;
  // the wall behind
  float depth=p.y/${H}.;
  vec3 deep=mix(uDeep[0],uDeep[1],smoothstep(0.,1.,depth*.9+length(p-vec2(200.,250.))/900.));
  deep*=.93+.14*nA.r*nB.r+.10*(nC.b-.5);
  float sh=0.; for(int i=1;i<=TAPS;i++){ float k=float(i)*(18.2/float(TAPS)); vec2 s=p+vec2(-.52,-.85)*k; float occ=max(smoothstep(-1.5,1.5,sandD(s)),smoothstep(-1.5,1.5,(rockT(s).r-.5)*${2 * SOFT}.)); sh=max(sh,occ*(1.-k/22.1)); }
  float ao=blur(p,3.6);
  deep*=1.-.52*sh; deep*=1.-.34*ao;
  // light that slips in from the lower right rim
  deep+=uDeep[0]*.35*smoothstep(-3.6,-.2,d)*(1.-sh);
  col=deep;
  if(p.y>${SAND_H}.-6.){                                      // the shelf with the jars
    float f=smoothstep(${H - 9}.,${H - 7}.,p.y); col=mix(col,uDeep[1]*.55,f); col+=f*.05*(1.-smoothstep(0.,7.,p.y-${H - 8}.));
    for(int i=0;i<uJars;i++){ vec4 j=uJar[i]; float t=clamp((p.y-553.)/78.,0.,1.); float hw=j.y*.5-5.*t; float in_=smoothstep(.8,-.8,abs(p.x-j.x)-hw)*smoothstep(552.,554.,p.y)*smoothstep(632.,630.,p.y);
      float e=(p.x-j.x)/hw; vec3 g=mix(uJarC[i],vec3(1.),.35); col=mix(col,g,in_*(.13+.16*pow(abs(e),4.)+.09*t)); }
  }
  float a=smoothstep(-px,px,d);
  if(a>0.){
    // coloured layers, blended grain by grain
    float y=p.y+uSeed*400.+(nC.b-.5)*150.+12.*sin(p.x*.016+uSeed*31.), wide=1.+.35*sin(y*.021+uSeed*9.), b=y/50.+wide*.4+(nB.r-.5)*.10+(nA.a-.5)*.16; float i=floor(b), f=smoothstep(.80,1.,fract(b)); int k=int(mod(i,4.)), m=int(mod(i+1.,4.));
    vec3 s=mix(uBand[k],uBand[m],f);
    // grains
    float g1=nA.r, g2=texture(uNoise,p/121.+vec2(.7,.2)).r; s*=.88+.17*g1+.09*g2; s=mix(s,s*s*1.15,.22*smoothstep(.55,.95,nB.a)); s=mix(s,uBand[2],.30*step(.93,g2)); s*=1.-.30*step(.975,nB.r); s*=1.+.03*sin(y*.55);
    // shape: rounded lip, soft ripples, grain bumps
    float e=1.6; vec2 gr=vec2(sandD(p+vec2(e,0))-sandD(p-vec2(e,0)),sandD(p+vec2(0,e))-sandD(p-vec2(0,e)))/(2.*e);
    float lip=1.-smoothstep(0.,4.,d);
    float rip=cos((p.y+(nC.b-.5)*110.)*.34+p.x*.03);
    vec3 n=normalize(vec3(-gr*lip*1.25+vec2(nA.g-.5,nB.g-.5)*.62+vec2(.01,.065)*rip,1.));
    float dif=max(0.,dot(n,L)); s*=.52+.70*dif;
    s*=1.-.30*smoothstep(1.8,0.,d)*smoothstep(-.1,.7,-gr.y);  // shaded underside of every overhang
    s+=uBand[2]*.24*smoothstep(2.4,.2,d)*smoothstep(.15,.9,gr.y); // lit crest
    s*=.86+.20*smoothstep(.55,1.,blur(p,4.));
    // sparkle
    float sp=step(.982,nA.a)*step(.35,nB.r)*(uDark>.5?1.1:.8); s+=uGlint*sp*(.25+.3*step(.8,fract(nB.b*37.))); spark=sp*a;
    // contact shade next to stones
    s*=1.-.35*smoothstep(-3.8,-.2,(rk.r-.5)*${2 * SOFT}.);
    col=mix(col,s,a);
  }
  float ra=smoothstep(-px,px,rd);
  if(ra>0.){
    float e=2.; float h=rk.g*22.; vec2 gr=vec2(rockT(p+vec2(e,0)).g-rockT(p-vec2(e,0)).g,rockT(p+vec2(0,e)).g-rockT(p-vec2(0,e)).g)*22./(2.*e);
    float dome=1.-smoothstep(0.,9.,h);
    vec4 nD=texture(uNoise,p/330.+.6);
    vec2 facet=(vec2(texture(uNoise,p/420.+.2).b,texture(uNoise,p/420.+.7).b)-.5)*1.5;
    vec3 n=normalize(vec3(-gr*dome*1.35+facet*.7+vec2(nD.g-.5,nB.g-.5)*.7,1.)); float dif=max(0.,dot(n,L));
    vec3 s=uRockC*(.86+.22*nD.g+.16*(nC.b-.5))*(.30+1.0*dif); s*=.93+.12*nA.r; s+=.12*pow(max(0.,dot(n,normalize(L+vec3(0,0,1)))),24.);
    s*=.72+.28*smoothstep(0.,2.2,rd);
    if(rk.b>.4){ float w=abs(texture(uNoise,p/260.+.5).b-.5+ (nB.g-.5)*.05), w2=abs(texture(uNoise,p/190.+vec2(.1,.8)).b-.5+(nB.r-.5)*.05); float cr=min(w,w2); s=mix(s,s*vec3(1.16,.98,.84),.6); s=mix(vec3(.06,.03,.03),s,smoothstep(.006,.022,cr)); s+=vec3(.9,.45,.15)*.16*(1.-smoothstep(.0,.05,cr)); }
    col=mix(col,s,ra); spark*=1.-ra;
  }
  col*=1.-.16*smoothstep(140.,330.,length((p-vec2(200.,300.))*vec2(1.15,.8)));
  col+=(nA.r-.5)*.012;
  o=vec4(col,min(1.,spark));
}`;
// Puts the kept picture on the screen. The best setting also makes the sand glint.
const SHOW = glint => `#version 300 es
precision highp float; in vec2 p; out vec4 o; uniform sampler2D uBase,uNoise; uniform vec3 uGlint; uniform float uT;
void main(){ vec4 c=texture(uBase,vec2(p.x/${W}.,1.-p.y/${H}.));${glint ? ' if(c.a>.02) c.rgb+=uGlint*c.a*.7*pow(.5+.5*sin(uT*1.6+texture(uNoise,p/97.+.37).b*60.+p.x*.05+p.y*.03),6.);' : ''} o=vec4(c.rgb,1.); }`;

const BVERT = `#version 300 es
in vec2 q; in vec4 a; in vec4 b; uniform vec2 uShake; uniform float uShadow; out vec2 u; out vec4 vb; out vec2 wp; flat out float ang;
void main(){ float k=uShadow>.5?1.7:1.08; u=q*k; vec2 p=a.xy+q*a.z*k+(uShadow>.5?vec2(a.z*.42,a.z*.62):vec2(0)); wp=p; ang=a.w; vb=b; gl_Position=vec4(p.x/${W / 2}.-1.+uShake.x,1.-p.y/${H / 2}.+uShake.y,0,1); }`;
const BALL = COMMON + `
in vec2 u; in vec4 vb; in vec2 wp; flat in float ang; out vec4 o; uniform float uShadow,uSymbols; uniform vec3 uMarble[6],uDeep[2],uRockC;
float sym(vec2 p,int k){ // small shapes so the colours can be told apart without colour
  if(k==0) return length(p)-.30; if(k==1) return max(abs(p.x),abs(p.y))-.27;
  if(k==2) return max(abs(p.x)*.87+p.y*.5,-p.y)-.20; if(k==3) return min(max(abs(p.x)-.10,abs(p.y)-.36),max(abs(p.y)-.10,abs(p.x)-.36));
  if(k==4) return abs(p.x)+abs(p.y)-.38; return abs(length(p)-.27)-.09; }
void main(){
  float r2=dot(u,u);
  if(uShadow>.5){ float a=smoothstep(1.55,.35,length(u))*.46; float d=max(sandD(wp),(rockT(wp).r-.5)*8.); a*=smoothstep(1.,-1.,d)*step(0.,wp.y); if(a<.01) discard; o=vec4(uDeep[1]*.25,a); return; }
  float ed=1.-smoothstep(1.-.12,1.,sqrt(r2)); if(r2>1.) discard;
  float z=sqrt(1.-r2); vec3 n=vec3(u,z); float c=cos(ang),s=sin(ang); vec2 q=mat2(c,-s,s,c)*u;
  const vec3 L=normalize(vec3(-.45,-.72,.6)); float dif=max(0.,dot(n,L)); int k=int(vb.x+.5); vec3 col;
  float shade=1.-.38*smoothstep(.2,.95,blur(wp-vec2(0.,9.),2.4));
  if(k==7){ // boulder
    vec4 t=texture(uNoise,q*.16+vb.w), t2=texture(uNoise,q*.05+vb.w); vec3 m=normalize(n+vec3((mat2(c,s,-s,c)*(t.gr-.5)),0.)*1.1+vec3(t2.b-.5,t2.g-.5,0.)*1.2);
    col=uRockC*(.80+.35*t.g)*(.26+1.05*max(0.,dot(m,L))); col*=.7+.3*z; col*=shade;
  } else if(k==9){ // coal
    vec4 t=texture(uNoise,q*.11+vb.w); vec3 m=normalize(n+vec3(t.g-.5,t.r-.5,0.)*1.6); col=vec3(.13,.115,.125)*(.45+1.3*max(0.,dot(m,L))); float cr=smoothstep(.05,.0,abs(texture(uNoise,q*.06+vb.w).b-.5)); col+=vec3(1.,.32,.06)*cr*(.45+.3*sin(uT*2.4+vb.w*20.)); col+=.35*pow(max(0.,dot(m,normalize(L+vec3(0,0,1)))),18.);
  } else {
    vec3 base; float core;
    vec2 g=q*(1.-.32*z); // glass bends the picture inside
    if(k==8){ base=vec3(.93,.90,.95); float ir=.5+.5*sin(q.x*3.+n.x*4.+vb.w*6.); col=base*(.50+.62*dif); col=mix(col,col*mix(vec3(1.,.86,.95),vec3(.84,.97,1.),ir),.55); }
    else {
      base=uMarble[k]; float w=g.y+.26*sin(g.x*3.6+vb.w*6.3); core=smoothstep(.24,.05,abs(w))*smoothstep(.95,.5,abs(g.x))*(1.-uSymbols); float side=smoothstep(.14,.0,abs(abs(w)-.36))*(1.-uSymbols);
      col=base*(.36+.55*dif); col=mix(col,mix(base,vec3(1.),.62),core*.72); col=mix(col,base*.42,side*.35);
      col+=base*.75*pow(max(0.,dot(normalize(vec3(u,.35)),normalize(vec3(.5,.75,.25)))),3.)*smoothstep(.25,.95,sqrt(r2)); // light gathers on the far side
    }
    float fr=pow(1.-z,3.); col=mix(col,col*.35,fr*.75);
    if(uSymbols>.5&&k<6){ float e=sym(u,k); col=mix(col,vec3(1.),smoothstep(.05,-.03,e)*.95); col=mix(col,vec3(.08),smoothstep(.05,.0,abs(e)-.02)*.5); }
    col*=shade;
    float sp=pow(max(0.,dot(n,normalize(L+vec3(0,0,1)))),70.); col+=vec3(1.)*sp*1.1*(1.-.8*uSymbols); col+=.55*(1.-.85*uSymbols)*smoothstep(.17,.05,length((u-vec2(-.36,-.50))*vec2(1.,1.35)));
  }
  col=mix(col,vec3(1.),clamp(vb.y,0.,1.)*.75);
  o=vec4(col,ed*vb.z);
}`;

const GVERT = `#version 300 es
in vec4 a; in vec4 c; uniform vec2 uShake; uniform float uScale; out vec4 vc; flat out float soft; void main(){ vc=c; soft=a.w; gl_PointSize=max(1.,a.z*uScale); gl_Position=vec4(a.x/${W / 2}.-1.+uShake.x,1.-a.y/${H / 2}.+uShake.y,0,1); }`;
const GFRAG = `#version 300 es
precision mediump float; in vec4 vc; flat in float soft; out vec4 o; void main(){ vec2 u=gl_PointCoord*2.-1.; float r=length(u); float a=soft>.5?smoothstep(1.,0.,r)*vc.a:smoothstep(1.,.6,r)*vc.a; if(a<.01) discard; o=vec4(vc.rgb*(soft>.5?1.:1.12-.35*(u.y*.5+.5)),a); }`;

function makeNoise() { // R fine grain, G medium, B smooth clouds, A fine grain again. Tiles.
  const N = 512, d = new Uint8Array(N * N * 4); let s = 7; const R = () => (s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296);
  const layer = n => { const g = Float32Array.from({ length: n * n }, R); return (x, y) => { x *= n / N; y *= n / N; const i = x | 0, j = y | 0; let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = i % n, b = (i + 1) % n, c = (j % n) * n, e = ((j + 1) % n) * n; return (g[c + a] * (1 - u) + g[c + b] * u) * (1 - v) + (g[e + a] * (1 - u) + g[e + b] * u) * v; }; };
  const m1 = layer(256), m2 = layer(128), c = [8, 16, 32, 64].map(layer);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = (y * N + x) * 4; d[k] = R() * 255; d[k + 1] = (m1(x, y) * .6 + m2(x, y) * .4) * 255; d[k + 2] = Math.min(1, Math.max(0, (c[0](x, y) * .5 + c[1](x, y) * .28 + c[2](x, y) * .14 + c[3](x, y) * .08 - .5) * 1.5 + .5)) * 255; d[k + 3] = R() * 255; }
  return [N, d];
}

export class Renderer {
  constructor(canvas) {
    this.cv = canvas; const gl = this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('webgl2');
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; });
    canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.setup(); if (this.theme) this.setTheme(this.theme); this.fresh = true; });
    this.setup();
  }
  prog(v, f, attrs) {
    const gl = this.gl, p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    attrs.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const w = gl.getActiveUniform(p, i).name; u[w.replace('[0]', '')] = gl.getUniformLocation(p, w); }
    return { p, u };
  }
  setup() {
    const gl = this.gl; gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    this.sands = {}; this.shows = {}; this.pic = null; this.setQuality(this.quality || { taps: 3, glint: false }); this.pb = this.prog(BVERT, BALL, ['q', 'a', 'b']); this.pg = this.prog(GVERT, GFRAG, ['a', 'c']);
    this.quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    this.inst = gl.createBuffer(); this.pts = gl.createBuffer(); this.ballData = new Float32Array(8 * 260);
    const tex = (w, h, i, f, data, mip, wrap) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, gl.UNSIGNED_BYTE, data); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); for (const a of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, a, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE); return t; };
    this.sandB = new Uint8Array(GW * GH); this.rockB = new Uint8Array(GW * GH * 4);
    this.tSand = tex(GW, GH, gl.R8, gl.RED, this.sandB, true); this.tRock = tex(GW, GH, gl.RGBA8, gl.RGBA, this.rockB);
    const [N, d] = makeNoise(); this.tNoise = tex(N, N, gl.RGBA8, gl.RGBA, d, false, true);
    gl.disable(gl.DEPTH_TEST);
  }
  setTheme(t) { this.theme = t; this.stale = true; }
  setQuality(q) {
    this.quality = q; this.ps = this.sands[q.taps] ||= this.prog(VERT, SAND(q.taps), ['q']); this.show = this.shows[q.glint] ||= this.prog(VERT, SHOW(q.glint), ['q']); this.stale = true;
  }
  // The picture the sand is kept in, as large as the canvas.
  keep() {
    const gl = this.gl, w = this.cv.width, h = this.cv.height; if (this.pic?.w === w && this.pic.h === h) return;
    if (this.pic) { gl.deleteTexture(this.pic.t); gl.deleteFramebuffer(this.pic.f); }
    const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); this.pic = { t, f, w, h }; this.stale = true;
  }
  resize(w, h, dpr) { const cw = Math.max(1, Math.round(w * dpr)), ch = Math.max(1, Math.round(h * dpr)); if (this.cv.width !== cw || this.cv.height !== ch) { this.cv.width = cw; this.cv.height = ch; } }

  // Sends changed cells to the graphics card. Returns the changed area in world units, or null.
  upload(sim) {
    const gl = this.gl; let area = null;
    if (this.fresh || this.from !== sim) { sim.dirty = [0, 0, GW, GH]; sim.rockDirty = true; this.fresh = false; this.from = sim; }
    if (sim.dirty) {
      const [x0, y0, x1, y1] = sim.dirty, b = this.sandB, s = sim.sand; sim.dirty = null; area = [x0 * 2, y0 * 2, x1 * 2, y1 * 2];
      for (let j = y0; j < y1; j++) for (let i = 0; i < GW; i++) if (i >= x0 && i < x1) b[j * GW + i] = (s[j * GW + i] / SOFT * .5 + .5) * 255;
      gl.bindTexture(gl.TEXTURE_2D, this.tSand); if (y1 > y0) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y0, GW, y1 - y0, gl.RED, gl.UNSIGNED_BYTE, b.subarray(y0 * GW, y1 * GW)); gl.generateMipmap(gl.TEXTURE_2D);
    }
    if (sim.rockDirty) { area = [0, 0, W, H];
      sim.rockDirty = false; const b = this.rockB, r = sim.rock, far = new Float32Array(GW * GH);
      // How deep inside the stone each cell is, for rounded shading.
      const D = 1, E = 1.414, at = (i, j) => i < 0 || j < 0 || i >= GW || j >= GH ? 40 : far[j * GW + i];
      for (let k = 0; k < r.length; k++) far[k] = r[k] > 0 ? 99 : 0;
      for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const k = j * GW + i; if (far[k]) far[k] = Math.min(far[k], at(i - 1, j) + D, at(i, j - 1) + D, at(i - 1, j - 1) + E, at(i + 1, j - 1) + E); }
      for (let j = GH - 1; j >= 0; j--) for (let i = GW - 1; i >= 0; i--) { const k = j * GW + i; if (far[k]) far[k] = Math.min(far[k], at(i + 1, j) + D, at(i, j + 1) + D, at(i + 1, j + 1) + E, at(i - 1, j + 1) + E); }
      for (let k = 0; k < r.length; k++) { b[k * 4] = (r[k] / SOFT * .5 + .5) * 255; b[k * 4 + 1] = Math.min(255, far[k] * 2 / 22 * 255); b[k * 4 + 2] = sim.crack[k] ? 255 : 0; b[k * 4 + 3] = 255; }
      gl.bindTexture(gl.TEXTURE_2D, this.tRock); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, GW, GH, gl.RGBA, gl.UNSIGNED_BYTE, b);
    }
    return area;
  }

  draw(sim, grains, { seed = 0, t = 0, shake = [0, 0], symbols = false } = {}) {
    if (this.lost) return;
    const gl = this.gl, th = this.theme.gl, bind = p => { gl.useProgram(p.p); const u = p.u; [this.tSand, this.tRock, this.tNoise].forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); }); gl.uniform1i(u.uSand, 0); gl.uniform1i(u.uRock, 1); gl.uniform1i(u.uNoise, 2); gl.uniform1f(u.uT, t); if (u.uShake) gl.uniform2f(u.uShake, shake[0] / W * 2, -shake[1] / H * 2); return u; };
    gl.activeTexture(gl.TEXTURE0); this.keep(); let area = this.upload(sim); const w = this.cv.width, h = this.cv.height;
    if (this.stale || this.seed !== seed) { area = [0, 0, W, H]; this.stale = false; this.seed = seed; }
    const point = (loc, n, stride, off, div) => { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, stride, off); gl.vertexAttribDivisor(loc, div); };
    gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); point(0, 2, 0, 0, 0); gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); let u;
    if (area) { // shadows and soft shade reach about 50 units past the change
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.pic.f); u = bind(this.ps); const px = W / w; gl.uniform2f(u.uPx, px, px); if (u.uShake) gl.uniform2f(u.uShake, 0, 0);
      gl.uniform3fv(u.uBand, th.bands.flat()); gl.uniform3fv(u.uDeep, th.deep.flat()); gl.uniform3fv(u.uGlint, th.glint); gl.uniform3fv(u.uRockC, th.rock); gl.uniform1f(u.uDark, this.theme.dark ? 1 : 0); gl.uniform1f(u.uSeed, seed);
      const jr = new Float32Array(20), jc = new Float32Array(15); sim.jars.forEach((j, i) => { jr.set([j.x, j.w, 0, 0], i * 4); jc.set(rgbOf(MARBLES[j.c]), i * 3); });
      gl.uniform4fv(u.uJar, jr); gl.uniform3fv(u.uJarC, jc); gl.uniform1i(u.uJars, sim.jars.length);
      const x0 = Math.max(0, Math.floor((area[0] - 50) / px)), x1 = Math.min(w, Math.ceil((area[2] + 50) / px)), y0 = Math.max(0, Math.floor((H - area[3] - 50) / px)), y1 = Math.min(h, Math.ceil((H - area[1] + 50) / px));
      gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, y0, x1 - x0, y1 - y0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); this.painted = (x1 - x0) * (y1 - y0) / (w * h);
    } else this.painted = 0;
    u = bind(this.show); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.pic.t); gl.uniform1i(u.uBase, 3); gl.uniform3fv(u.uGlint, th.glint); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    const D = this.ballData; let n = 0; const marbles = this.marbles ||= MARBLES.map(rgbOf).flat();
    for (const b of sim.balls) { if (b.state === 'gone' || n >= 260) continue; const k = n++ * 8; D[k] = b.x; D[k + 1] = b.y; D[k + 2] = b.r; D[k + 3] = b.a; D[k + 4] = b.boulder ? 7 : b.c; D[k + 5] = b.flash; D[k + 6] = 1; D[k + 7] = b.seed; }
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    if (n) {
      u = bind(this.pb); gl.uniform3fv(u.uMarble, marbles); gl.uniform3fv(u.uDeep, th.deep.flat()); gl.uniform3fv(u.uRockC, th.rock); gl.uniform1f(u.uSymbols, symbols ? 1 : 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); point(0, 2, 0, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, this.inst); gl.bufferData(gl.ARRAY_BUFFER, D.subarray(0, n * 8), gl.DYNAMIC_DRAW); point(1, 4, 32, 0, 1); point(2, 4, 32, 16, 1);
      for (const s of [1, 0]) { gl.uniform1f(u.uShadow, s); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); }
    }
    if (grains && grains.n) {
      gl.useProgram(this.pg.p); gl.uniform2f(this.pg.u.uShake, shake[0] / W * 2, -shake[1] / H * 2); gl.uniform1f(this.pg.u.uScale, this.cv.width / W);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.pts); gl.bufferData(gl.ARRAY_BUFFER, grains.pack(), gl.DYNAMIC_DRAW); gl.disableVertexAttribArray(2); point(0, 4, 32, 0, 0); point(1, 4, 32, 16, 0); gl.drawArrays(gl.POINTS, 0, grains.n);
    }
  }
}
