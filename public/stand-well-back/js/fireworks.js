// Bursts and sparks. Every star's path is worked out in the vertex shader from its launch direction, so a
// burst costs one upload and nothing after that.
import { THREE } from './kit3d.js';
import { starsFor } from './patterns.js';

const FRAG = `varying vec4 vC;void main(){vec2 p=gl_PointCoord-.5;float d=dot(p,p)*4.;if(d>1.)discard;float a=exp(-d*16.)*1.7+exp(-d*3.6)*.5*(1.-d);vec3 c=vC.rgb*a+vec3(exp(-d*42.)*.42)*max(vC.r,max(vC.g,vC.b));gl_FragColor=vec4(c*vC.a,1.);}`;
const blend = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor };

export class Fireworks {
  constructor(scene, { slots = 22, cap = 5200, dense = 1 } = {}) {
    this.scene = scene; this.cap = cap; this.dense = dense; this.px = { value: 900 }; this.gain = { value: 1 };
    const vs = `
attribute vec4 aD;attribute vec4 aC;attribute vec4 aL;attribute vec4 aS;   // direction+life, colour+size, lag delay seed twinkle, split+weight
uniform float uT,uR,uPx,uK,uGain,uIn;uniform vec3 uO;varying vec4 vC;
void main(){
 float life=aD.w,t=uT-aL.y-aL.x;vC=vec4(0.);gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;
 bool still=aS.w<0.;
 if(t<0.||t>life)return;
 float w=abs(aS.w),tt=still?uT:t,e=1.-exp(-uK*tt);
 vec3 p=aD.xyz*e;p.y-=.085*w*(tt-e/uK)*(1.+.25*tt);
 if(dot(aS.xyz,aS.xyz)>0.){float s=max(0.,t-.55);p+=aS.xyz*(1.-exp(-4.*s))*1.6;}
 vec4 mv=viewMatrix*vec4(uO+p*uR,1.);
 float f=smoothstep(life,life*.45,t)*uGain*mix(1.,smoothstep(.04,.42,t),uIn);
 float tw=aL.w>0.?mix(1.,step(.45,fract(aL.z+uT*(7.+aL.z*6.))),aL.w):1.;
 float trail=aL.x>0.?.36*exp(-aL.x*2.2):1.;
 vec3 c=mix(aC.rgb,vec3(1.),still?.6:.7*exp(-t*7.));
 if(aL.x>0.)c=mix(c,vec3(1.,.62,.25),min(.35,aL.x*.5));
 vC=vec4(c,f*tw*trail);
 gl_PointSize=aC.w*uR*uPx/max(1.,-mv.z)*(aL.x>0.?.72:1.)*(.7+.3*f);
 gl_Position=projectionMatrix*mv;}`;
    this.slots = Array.from({ length: slots }, () => {
      const g = new THREE.BufferGeometry(); for (const k of ['aD', 'aC', 'aL', 'aS']) { const a = new THREE.BufferAttribute(new Float32Array(cap * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); } g.setAttribute('position', g.attributes.aD); g.setDrawRange(0, 0);
      const m = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: FRAG, uniforms: { uT: { value: 0 }, uR: { value: 10 }, uPx: this.px, uK: { value: 2.6 }, uGain: this.gain, uIn: { value: 0 }, uO: { value: new THREE.Vector3() } }, ...blend });
      const p = new THREE.Points(g, m); p.frustumCulled = false; p.visible = false; p.renderOrder = 5; scene.add(p);
      return { p, g, u: m.uniforms, t: 1e9, end: 0 };
    });
  }

  // shell: a launch record. pos: world position. R: radius of the finished burst.
  burst(shell, pos, R, { size = 1, rand = Math.random, dense = 1, speed = 1, flash = true } = {}) {
    const s = this.slots.reduce((a, b) => (b.t - b.end > a.t - a.end ? b : a)), stars = starsFor(shell, rand, this.dense * dense), A = s.g.attributes; let n = 0, end = 0;
    const put = (q, lag) => {
      if (n >= this.cap) return; const i = n++ * 4, seed = rand();
      A.aD.array.set(q.d, i); A.aD.array[i + 3] = q.life; A.aC.array.set(q.c, i); A.aC.array[i + 3] = 0.085 * q.size * size;
      A.aL.array[i] = lag; A.aL.array[i + 1] = q.delay; A.aL.array[i + 2] = seed; A.aL.array[i + 3] = q.twinkle;
      A.aS.array[i] = q.split?.[0] || 0; A.aS.array[i + 1] = q.split?.[1] || 0; A.aS.array[i + 2] = q.split?.[2] || 0; A.aS.array[i + 3] = (q.heavy || 1) * (q.still ? -1 : 1);
      end = Math.max(end, q.delay + q.life + lag);
    };
    for (const q of stars) if (flash || !q.still) put(q, 0);
    // Trails: the same star again, a little later each time
    const tails = stars.filter((q) => q.tail > 0), steps = tails.length ? Math.min(16, Math.floor((this.cap - n) / tails.length)) : 0;
    for (const q of tails) for (let k = 1; k <= steps; k++) put(q, (k / steps) * 0.62 * q.tail);
    for (const k of ['aD', 'aC', 'aL', 'aS']) { A[k].clearUpdateRanges(); A[k].addUpdateRange(0, n * 4); A[k].needsUpdate = true; }
    s.g.setDrawRange(0, n); s.u.uO.value.copy(pos); s.u.uR.value = R; s.u.uT.value = 0; s.u.uIn.value = flash ? 0 : 0.94; s.t = 0; s.end = end; s.speed = speed; s.weight = Math.min(1.8, n / 1700); s.p.visible = true;
    return end;
  }
  // Many bursts at once would add up to plain white, so the whole sky is exposed for how busy it is.
  update(dt) { let busy = 0; for (const s of this.slots) if (s.p.visible) busy += Math.exp(-s.t * 0.7) * (s.weight || 1); const g = 1 / (1 + 0.3 * Math.max(0, busy - 0.9)); this.gain.value += (g - this.gain.value) * (1 - Math.exp(-dt * (g < this.gain.value ? 30 : 4)));
    for (const s of this.slots) if (s.p.visible) { s.t += dt * (s.speed || 1); s.u.uT.value = s.t; if (s.t > s.end) s.p.visible = false; } }
  clear() { for (const s of this.slots) { s.p.visible = false; s.t = 1e9; s.end = 0; } }
  dispose() { for (const s of this.slots) { s.p.removeFromParent(); s.g.dispose(); s.p.material.dispose(); } }
}

// Loose sparks: table hits, the ball's trail, the rising shell. A ring buffer that writes only what is new.
export class Sparks {
  constructor(scene, px, cap = 2400) {
    this.cap = cap; this.i = 0; this.time = 0; this.from = Infinity; this.to = -1;
    const g = this.g = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['aV', 4], ['aC', 4], ['aT', 3]]) { const a = new THREE.BufferAttribute(new Float32Array(cap * n), n); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); }
    g.attributes.aT.array.fill(-99);
    this.u = { uT: { value: 0 }, uPx: px };
    this.p = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: this.u, ...blend, fragmentShader: FRAG, vertexShader: `
attribute vec4 aV;attribute vec4 aC;attribute vec3 aT;uniform float uT,uPx;varying vec4 vC;
void main(){float t=uT-aT.x,life=aT.y;vC=vec4(0.);gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;if(t<0.||t>life)return;
 float k=aT.z,e=(1.-exp(-k*t))/k;vec3 p=position+aV.xyz*e;p.y-=aV.w*t*t*.5;if(position.y>-.5)p.y=max(p.y,.06);
 vec4 mv=viewMatrix*vec4(p,1.);float f=1.-t/life;vC=vec4(aC.rgb,f*f);gl_PointSize=aC.w*uPx/max(1.,-mv.z)*(.4+.6*f);gl_Position=projectionMatrix*mv;}` }));
    this.p.frustumCulled = false; this.p.renderOrder = 6; scene.add(this.p);
  }
  add(x, y, z, vx, vy, vz, c, { life = 0.5, size = 0.5, g = 30, drag = 2.5 } = {}) {
    const i = this.i, a = this.g.attributes; this.i = (i + 1) % this.cap;
    a.position.array.set([x, y, z], i * 3); a.aV.array.set([vx, vy, vz, g], i * 4); a.aC.array.set([c.r, c.g, c.b, size], i * 4); a.aT.array.set([this.time, life, drag], i * 3);
    this.from = Math.min(this.from, i); this.to = Math.max(this.to, i);
  }
  spray(p, c, n, v, o = {}) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = v * (0.35 + Math.random() * 0.65); this.add(p.x, p.y, p.z, Math.cos(a) * r, Math.random() * v * 0.9, Math.sin(a) * r, c, { ...o, life: (o.life || 0.5) * (0.6 + Math.random() * 0.7) }); } }
  update(dt) {
    this.time += dt; this.u.uT.value = this.time;
    if (this.to >= 0) { for (const k of ['position', 'aV', 'aC', 'aT']) { const a = this.g.attributes[k]; a.clearUpdateRanges(); a.addUpdateRange(this.from * a.itemSize, (this.to - this.from + 1) * a.itemSize); a.needsUpdate = true; } this.from = Infinity; this.to = -1; }
  }
  dispose() { this.p.removeFromParent(); this.g.dispose(); this.p.material.dispose(); }
}
