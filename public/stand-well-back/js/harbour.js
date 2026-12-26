// What surrounds the table: sky, water that mirrors the town and the bursts, the far shore, and the boats of the crowd.
import { THREE, merge, tex } from './kit3d.js';
import { town } from './art.js';

const LIGHTS = 6, SEA = -7;
const noise = `
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}`;

export class Harbour {
  constructor(scene, glowTex) {
    this.group = new THREE.Group(); scene.add(this.group);
    this.lights = Array.from({ length: LIGHTS }, () => ({ pos: new THREE.Vector3(0, 40, -150), col: new THREE.Color(0, 0, 0), k: 0, fade: 1 }));
    const shared = { uTime: { value: 0 }, uZen: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uL: { value: this.lights.map((l) => l.pos) }, uC: { value: Array.from({ length: LIGHTS }, () => new THREE.Vector3()) } };
    this.u = { ...shared, uWater: { value: new THREE.Color() }, uTown: { value: null } };
    const skyFn = `
uniform vec3 uZen,uMid,uHor;uniform vec3 uL[${LIGHTS}];uniform vec3 uC[${LIGHTS}];
vec3 sky(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uMid,smoothstep(0.,.16,h));return mix(c,uZen,smoothstep(.1,.6,h));}`;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: this.u,
      vertexShader: 'varying vec3 vD;varying vec3 vP;void main(){vD=normalize(position);vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 vD;varying vec3 vP;uniform float uTime;${skyFn}${noise}
void main(){vec3 d=normalize(vD);vec3 c=sky(d);
 vec2 g=vec2(atan(d.x,-d.z)*60.,d.y*70.);vec2 i=floor(g);float s=hash(i);if(s>.93&&d.y>.05){vec2 f=fract(g)-.5-(vec2(hash(i+3.),hash(i+7.))-.5)*.6;float tw=.6+.4*sin(uTime*(1.+s*3.)+s*90.);c+=vec3(1.,.95,.85)*smoothstep(.09,.0,length(f))*(s-.93)*12.*tw*smoothstep(.05,.3,d.y);}
 for(int k=0;k<${LIGHTS};k++){vec3 l=normalize(uL[k]-cameraPosition);float a=max(dot(d,l),0.);c+=uC[k]*(.16*pow(a,14.)+.04*pow(a,3.));}
 gl_FragColor=vec4(c,1.);}`,
    }));
    this.sky.renderOrder = -10; this.group.add(this.sky);
    this.townMesh = new THREE.Mesh(new THREE.PlaneGeometry(700, 175), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false }));
    this.townMesh.position.set(0, SEA + 84, -300); this.townMesh.renderOrder = -9; this.group.add(this.townMesh);
    this.water = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1000).rotateX(-Math.PI / 2).translate(0, SEA, -180), new THREE.ShaderMaterial({
      uniforms: this.u,
      vertexShader: 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 vP;uniform float uTime;uniform vec3 uWater;uniform sampler2D uTown;${skyFn}${noise}
void main(){vec3 V=normalize(vP-cameraPosition);float dist=length(vP-cameraPosition);vec2 p=vP.xz;float t=uTime;
 vec2 q=p*vec2(.16,.3);float e=.35;
 #define H(a) (vn(a+vec2(t*.35,t*.5))+.55*vn(a*2.3-vec2(t*.6,-t*.3))+.25*vn(a*5.1+vec2(t*.9,t*.2)))
 float h=H(q);vec2 g=vec2(H(q+vec2(e,0.))-h,H(q+vec2(0.,e))-h)/e;
 float calm=1./(1.+dist*.006);vec3 N=normalize(vec3(-g.x*.17*calm,1.,-g.y*.3*calm));
 vec3 R=reflect(V,N);R.y=abs(R.y);
 float F=.06+.94*pow(1.-max(dot(-V,N),0.),4.);
 vec3 c=uWater*(.55+.45*h)+uMid*.05;
 vec3 r=sky(R);
 if(R.z<-.01){float k=(-300.-vP.z)/R.z;vec3 hit=vP+R*k;vec2 uv=vec2(hit.x/700.+.5,(hit.y-(${(SEA + 84 - 87.5).toFixed(1)}))/175.);if(uv.x>0.&&uv.x<1.&&uv.y<1.&&k>0.){vec4 w=texture2D(uTown,vec2(uv.x,max(uv.y,.012)));r=mix(r,sqrt(w.rgb)*w.rgb*1.7,w.a);}}
 c=mix(c,r,F);
 for(int k=0;k<${LIGHTS};k++){vec3 l=uL[k]-vP;float dl=length(l);l/=dl;float a=max(dot(R,l),0.);c+=uC[k]*(pow(a,60.)*1.5+pow(a,9.)*.22)*(.25+F);}
 float foam=smoothstep(1.28,1.5,h)*calm;c+=(uHor*.25+uMid*.3)*foam*.35;
 gl_FragColor=vec4(pow(c,vec3(.92)),1.);}`,
    }));
    this.water.renderOrder = -8; this.group.add(this.water);
    this.#boats(glowTex);
  }

  setVenue(id, P) {
    const u = this.u; // sky colours are written straight to the screen, so they stay in display space
    const set = (c, h) => c.set(h).convertLinearToSRGB();
    set(u.uZen.value, P.sky[0]); set(u.uMid.value, P.sky[1]); set(u.uHor.value, P.sky[2]); set(u.uWater.value, P.water);
    u.uTown.value?.dispose(); const t = tex(town(id, P), { aniso: 4 }); u.uTown.value = t; this.townMesh.material.map = t; this.townMesh.material.needsUpdate = true;
    this.lantern = new THREE.Color(P.window);
  }

  // Small rowing boats with a lantern and three people each. More of them arrive as the crowd grows.
  #boats(glowTex) {
    const N = 20; this.boats = []; this.boatN = N;
    const rib = (s, w, y) => { const pts = []; for (const [x, yy] of [[-w, 0.95], [-w * 0.8, 0.2], [0, -0.1], [w * 0.8, 0.2], [w, 0.95]]) pts.push([x, yy + y, s]); return pts; };
    const secs = [[-3.6, 0.55, 0.12], [-2.6, 1.15, 0], [0, 1.45, 0], [2.2, 1.05, 0.06], [3.9, 0.06, 0.5]].map(([s, w, y]) => rib(s, w, y)), pos = [];
    for (let i = 0; i < secs.length - 1; i++) for (let k = 0; k < 4; k++) { const a = secs[i][k], b = secs[i][k + 1], c = secs[i + 1][k], d = secs[i + 1][k + 1]; pos.push(...a, ...c, ...b, ...b, ...c, ...d); }
    for (const [z, w] of [[-1.6, 1.15], [0.6, 1.2]]) pos.push(-w, 0.7, z - 0.3, -w, 0.7, z + 0.3, w, 0.7, z - 0.3, w, 0.7, z - 0.3, -w, 0.7, z + 0.3, w, 0.7, z + 0.3);
    const hull = new THREE.BufferGeometry(); hull.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hull.computeVertexNormals();
    this.hulls = new THREE.InstancedMesh(hull, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, color: '#ffffff' }), N);
    const body = merge([new THREE.CapsuleGeometry(0.42, 0.75, 3, 8).translate(0, 1.25, 0), new THREE.SphereGeometry(0.36, 10, 8).translate(0, 2.35, 0)]);
    this.folk = new THREE.InstancedMesh(body, new THREE.MeshLambertMaterial({ color: '#ffffff' }), N * 3);
    const paint = ['#c94a36', '#e8b04a', '#3f7f86', '#e9dcc0', '#4d62a8', '#7a9a55'], c = new THREE.Color();
    const spots = [[-22, 6], [23, 2], [-24, -9], [25, -14], [-19, -27], [20, -30], [-32, 14], [33, 12], [-35, -4], [36, -6], [-7, -36], [9, -38], [-31, -22], [33, -26], [-20, 19], [22, 18], [-45, 4], [46, 2], [-16, -48], [18, -50]];
    for (let i = 0; i < N; i++) {
      const [x, z] = spots[i]; this.boats.push({ x, z, at: 0, want: 0, yaw: Math.atan2(-x, -(z + 6)) + (i % 3 - 1) * 0.35, ph: i * 1.7, hop: 0 });
      this.hulls.setColorAt(i, c.set(paint[i % 6])); for (let k = 0; k < 3; k++) this.folk.setColorAt(i * 3 + k, c.set(paint[(i * 2 + k * 5 + 1) % 6]));
    }
    this.hulls.frustumCulled = this.folk.frustumCulled = false; this.group.add(this.hulls, this.folk);
    // Lantern light, and the smear of it on the water
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    this.lamps = new THREE.Points(g, new THREE.PointsMaterial({ map: glowTex, size: 7, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ffc36b' })); this.lamps.frustumCulled = false; this.group.add(this.lamps);
    this.smear = new THREE.InstancedMesh(new THREE.PlaneGeometry(3.4, 13).rotateX(-Math.PI / 2).translate(0, 0.05, 6), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#8a5a24' }), N); this.smear.frustumCulled = false; this.group.add(this.smear);
    this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.p = new THREE.Vector3(); this.s = new THREE.Vector3(1, 1, 1);
  }
  crowd(level) { const n = Math.min(this.boatN, level * 2); this.boats.forEach((b, i) => { b.want = i < n ? 1 : 0; }); }
  cheer(k = 1) { for (const b of this.boats) b.hop = Math.max(b.hop, k); }

  // Give the water and sky a light for a burst: position, colour, strength, seconds to fade.
  burst(pos, color, k, fade) { const l = this.lights.reduce((a, b) => (b.k < a.k ? b : a)); l.pos.copy(pos); l.col.copy(color); l.k = k; l.fade = fade; }

  update(dt, time) {
    this.u.uTime.value = time;
    this.lights.forEach((l, i) => { l.k *= Math.exp(-dt / l.fade); if (l.k < 0.004) l.k = 0; this.u.uC.value[i].set(l.col.r * l.k, l.col.g * l.k, l.col.b * l.k); });
    const { m, q, e, p, s } = this, lp = this.lamps.geometry.attributes.position;
    this.boats.forEach((b, i) => {
      b.at += (b.want - b.at) * (1 - Math.exp(-dt * 0.9)); if (b.hop > 0) b.hop = Math.max(0, b.hop - dt * 0.45);
      const far = 1 + (1 - b.at) * 2.6, x = b.x * far, z = b.z + (1 - b.at) * -70, y = SEA + Math.sin(time * 1.1 + b.ph) * 0.18, roll = Math.sin(time * 0.9 + b.ph) * 0.05;
      s.setScalar(b.at < 0.02 ? 0 : 1.15); e.set(roll * 0.5, b.yaw, roll); q.setFromEuler(e); m.compose(p.set(x, y, z), q, s); this.hulls.setMatrixAt(i, m);
      const c = Math.cos(b.yaw), sn = Math.sin(b.yaw);
      for (let k = 0; k < 3; k++) { const lz = [-1.7, 0.2, 1.7][k], lx = [0.3, -0.45, 0.3][k], hop = b.hop > 0 ? Math.abs(Math.sin(time * 9 + b.ph + k * 1.3)) * b.hop * 0.7 : 0; p.set(x + lx * c + lz * sn, y + hop, z - lx * sn + lz * c); s.setScalar(b.at < 0.02 ? 0 : 0.92 + ((i + k) % 3) * 0.08); m.compose(p, q, s); this.folk.setMatrixAt(i * 3 + k, m); }
      const on = b.at > 0.02, lz = 3.4; lp.setXYZ(i, x + lz * sn, on ? y + 2.6 : -500, z + lz * c);
      s.setScalar(on ? 1 : 0); m.compose(p.set(x + lz * sn, SEA + 0.1, z + lz * c), q.identity(), s); this.smear.setMatrixAt(i, m);
    });
    lp.needsUpdate = this.hulls.instanceMatrix.needsUpdate = this.folk.instanceMatrix.needsUpdate = this.smear.instanceMatrix.needsUpdate = true;
  }
}
export { SEA };
