// Renderer, cel shading, ink-outline post pass, sky, lights and grass.
import * as THREE from 'three';
import { clamp } from './util.js';

export const INK = 0x14162b;
export let renderer, scene, camera, sun, hemi, flashLight;
let target, postScene, postCam, post, skyMesh, ratio = 1, maxRatio = 1.5, W = 1, H = 1;
export const timeU = { value: 0 };
const sunDir = new THREE.Vector3(0.5, 0.9, 0.3).normalize();

const gradientMap = (() => {
  const t = new THREE.DataTexture(new Uint8Array([88, 88, 104, 226, 255, 255]), 6, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true;
  return t;
})();

/** Cel material. world: adds painted variation and darkening near the floor. rim: soft edge light for characters. */
export function toon({ map = null, color = 0xffffff, vertexColors = !map, world = false, rim = 0, side = THREE.FrontSide, emissive = 0, transparent = false, opacity = 1 } = {}) {
  const m = new THREE.MeshToonMaterial({ map, color, vertexColors, gradientMap, side, transparent, opacity });
  if (emissive) m.emissive.set(emissive);
  if (world || rim) {
    m.onBeforeCompile = (s) => {
      if (world) {
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vWP;
float hh(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
          .replace('#include <color_fragment>', `#include <color_fragment>
float pn = vn(vWP * vec3(.55,.9,.55)) * .65 + vn(vWP * vec3(2.3,1.1,2.3)) * .35;
diffuseColor.rgb *= .9 + .2 * smoothstep(.3, .7, pn);
diffuseColor.rgb *= .84 + .16 * smoothstep(0., 1.1, vWP.y + (abs(vWP.y) < .06 ? 2. : 0.));`);
      }
      if (rim) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
float rimF = 1. - max(dot(normalize(vViewPosition), normal), 0.);
outgoingLight += diffuseColor.rgb * smoothstep(.62, .72, rimF) * ${rim.toFixed(2)};
#include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => `t${world ? 1 : 0}${rim}`;
  }
  return m;
}

export function initRender(canvas) {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance', stencil: false });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.info.autoReset = false;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(62, 1, 0.2, 320);
  sun = new THREE.DirectionalLight(0xffffff, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const c = sun.shadow.camera; c.left = c.bottom = -30; c.right = c.top = 30; c.near = 1; c.far = 120;
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05;
  hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1.6);
  flashLight = new THREE.PointLight(0xffd070, 0, 11, 1.4);
  scene.add(sun, sun.target, hemi, flashLight);
  scene.fog = new THREE.Fog(0xffffff, 40, 160);
  makeSky(); makePost();
  resize();
  window.addEventListener('resize', resize);
}

function makePost() {
  target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
  post = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: {
      tC: { value: null }, tD: { value: null }, px: { value: new THREE.Vector2() }, near: { value: 0.2 }, far: { value: 320 },
      ink: { value: new THREE.Color(INK) }, fog: { value: new THREE.Color() }, wid: { value: 1 }, pixA: { value: 0.0017 },
      hurt: { value: 0 }, rush: { value: 0 }, white: { value: 0 }, grey: { value: 0 }, time: timeU, alphaOut: { value: 0 }, aspect: { value: 1 }, fogD: { value: new THREE.Vector2(40, 160) }, sat: { value: 1.12 },
    },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `
varying vec2 vUv;
uniform sampler2D tC, tD; uniform vec2 px, fogD; uniform float near, far, wid, pixA, hurt, rush, white, grey, time, alphaOut, aspect, sat; uniform vec3 ink, fog;
float iz(vec2 uv){ float z = texture2D(tD, uv).r * 2. - 1.; return ((far + near) - z * (far - near)) / (2. * near * far); }
float h1(float n){ return fract(sin(n) * 43758.5453); }
void main(){
  vec4 col = texture2D(tC, vUv);
  vec3 c = min(col.rgb, vec3(1.));
  vec2 o = px * wid;
  float z0 = iz(vUv), l = iz(vUv - vec2(o.x, 0.)), r = iz(vUv + vec2(o.x, 0.)), u = iz(vUv + vec2(0., o.y)), d = iz(vUv - vec2(0., o.y));
  float mx = max(z0, max(max(l, r), max(u, d)));
  float e = max(abs(l + r - 2. * z0), abs(u + d - 2. * z0)) / mx;
  float dist = 1. / mx, k = pixA * wid;
  float crease = smoothstep(k * .55, k * 1.15, e) * (1. - smoothstep(16., 34., dist)) * .8;
  float sil = smoothstep(.05, .12, e) * (1. - .75 * smoothstep(30., 110., dist));
  float line = max(crease, sil) * smoothstep(.0, .9, col.a);
  float ff = smoothstep(fogD.x, fogD.y, dist);
  c = mix(c, mix(ink, fog, ff * .8), line * .93);
  float g = dot(c, vec3(.3, .59, .11));
  c = max(mix(vec3(g), c, sat), 0.);
  vec2 q = vUv - .5; q.x *= mix(1., aspect, .35);
  float rr = length(q);
  if (alphaOut < .5) {
    c *= mix(1., .62, smoothstep(.42, .95, rr));
    c = mix(c, vec3(.86, .04, .1), hurt * smoothstep(.18, .75, rr));
    if (rush > 0.) {
      float a = atan(q.y, q.x) * 26.; float s = h1(floor(a) + floor(time * 14.) * 7.);
      float sp = step(.72, s) * smoothstep(.36, .62, rr + (s - .72) * .3) * (1. - abs(fract(a) - .5) * 1.6);
      c = mix(c, vec3(1., .72, .2), rush * (smoothstep(.4, .95, rr) * .26 + max(sp, 0.) * .4));
    }
    c = mix(c, vec3(g), grey); c = mix(c, vec3(1.), white);
  }
  gl_FragColor = vec4(c, alphaOut > .5 ? max(step(.01, col.a) * col.a, line) : 1.);
  #include <colorspace_fragment>
}`,
  });
  post.uniforms.tC.value = target.texture; post.uniforms.tD.value = target.depthTexture;
  postScene = new THREE.Scene(); postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post); q.frustumCulled = false; postScene.add(q);
}
export const postU = () => post.uniforms;

export function setQuality(q) {
  maxRatio = q === 'high' ? 2 : q === 'low' ? 0.75 : 1.25;
  const s = q === 'low' ? 0 : 4;
  if (target.samples !== s) { target.samples = s; target.dispose(); }
  const m = q === 'low' ? 1024 : q === 'high' ? 3072 : 2048;
  if (sun.shadow.mapSize.x !== m) { sun.shadow.mapSize.set(m, m); sun.shadow.map?.dispose(); sun.shadow.map = null; }
  ratio = Math.min(devicePixelRatio, maxRatio); resize();
}
export function resize() {
  W = Math.max(2, innerWidth); H = Math.max(2, innerHeight);
  renderer.setPixelRatio(Math.min(ratio, maxRatio)); renderer.setSize(W, H, false);
  const w = Math.max(2, Math.floor(W * renderer.getPixelRatio())), h = Math.max(2, Math.floor(H * renderer.getPixelRatio()));
  target.setSize(w, h);
  camera.aspect = W / H; camera.updateProjectionMatrix();
  setPostSize(w, h);
}
function setPostSize(w, h) {
  const u = post.uniforms;
  u.px.value.set(1 / w, 1 / h); u.wid.value = Math.max(1, h / 720); u.aspect.value = w / h;
}
/** Drops resolution when frames run long, raises it again when there is headroom. */
let slow = 0, fast = 0;
export function adapt(ms) {
  if (ms > 22) { slow++; fast = 0; } else if (ms < 13) { fast++; slow = Math.max(0, slow - 1); } else slow = Math.max(0, slow - 1);
  if (slow > 50 && ratio > 0.6) { ratio = Math.max(0.6, ratio * 0.86); slow = 0; resize(); }
  if (fast > 900 && ratio < Math.min(devicePixelRatio, maxRatio)) { ratio = Math.min(maxRatio, devicePixelRatio, ratio * 1.1); fast = 0; resize(); }
}

const overlays = [];
/** Meshes drawn after the ink pass, so text and bars stay clean. */
export function addOverlay(m) { overlays.push(m); overlayScene.add(m); }
const overlayScene = new THREE.Scene();

export function render() {
  const u = post.uniforms;
  u.near.value = camera.near; u.far.value = camera.far;
  u.pixA.value = 2 * Math.tan(camera.fov * Math.PI / 360) / target.height;
  u.fog.value.copy(scene.fog.color); u.fogD.value.set(scene.fog.near, scene.fog.far); u.alphaOut.value = 0;
  skyMesh.position.copy(camera.position);
  renderer.info.reset();
  renderer.setRenderTarget(target); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, camera);
  renderer.setRenderTarget(null); renderer.render(postScene, postCam);
  renderer.autoClear = false; renderer.render(overlayScene, camera); renderer.autoClear = true;
}

export function followSun(x, z) {
  // snap to texels so shadow edges do not crawl
  const s = 60 / sun.shadow.mapSize.x * 8; x = Math.round(x / s) * s; z = Math.round(z / s) * s;
  sun.target.position.set(x, 0, z); sun.position.copy(sunDir).multiplyScalar(60).add(sun.target.position);
}

function makeSky() {
  skyMesh = new THREE.Mesh(new THREE.SphereGeometry(250, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, cloud: { value: new THREE.Color() }, shade: { value: new THREE.Color() }, sunC: { value: new THREE.Color() }, sd: { value: sunDir }, cover: { value: 0.5 }, stars: { value: 0 }, time: timeU },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `
varying vec3 vD; uniform vec3 top, mid, cloud, shade, sunC, sd; uniform float cover, stars, time;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fb(vec2 p){ return n(p)*.55 + n(p*2.1+3.)*.28 + n(p*4.3+7.)*.17; }
void main(){
  vec3 d = normalize(vD); float y = max(d.y, 0.);
  vec3 c = mix(mid, top, smoothstep(0., .55, y));
  float s = max(dot(d, normalize(sd)), 0.);
  c = mix(c, sunC, smoothstep(.9955, .9965, s) + pow(s, 40.) * .35);
  if (stars > 0.) { vec2 g = d.xz / (abs(d.y) + .25) * 38.; vec2 i = floor(g); float r = h(i); c += stars * step(.965, r) * smoothstep(.22, .1, length(fract(g) - .5)) * (.6 + .4 * sin(time * 2. + r * 90.)) * step(.02, d.y); }
  vec2 p = d.xz / (y + .22) * 1.5 + time * .006;
  float f = fb(p), m = smoothstep(cover, cover + .015, f) * smoothstep(.02, .1, d.y);
  float lit = smoothstep(cover + .06, cover + .075, fb(p + vec2(.05, .07)));
  c = mix(c, mix(cloud, shade, lit), m * .95);
  gl_FragColor = vec4(c, 1.);
}` }));
  skyMesh.renderOrder = -100; skyMesh.frustumCulled = false; scene.add(skyMesh);
}

/** Applies a scene's light and air. */
export function setMood(m) {
  const u = skyMesh.material.uniforms;
  u.top.value.set(m.top); u.mid.value.set(m.mid); u.cloud.value.set(m.cloud ?? 0xffffff); u.shade.value.set(m.cloudShade ?? 0xd5e2f5);
  u.sunC.value.set(m.sunDisc ?? 0xfff6d8); u.cover.value = m.cover ?? 0.52; u.stars.value = m.stars ?? 0;
  skyMesh.visible = !m.indoor;
  sun.color.set(m.sun ?? 0xfff2d8); sun.intensity = m.sunI ?? 3;
  hemi.color.set(m.hemi ?? 0xcfe2ff); hemi.groundColor.set(m.bounce ?? 0x8a94a8); hemi.intensity = m.hemiI ?? 1.7;
  scene.fog.color.set(m.fog ?? m.mid); scene.fog.near = m.fogNear ?? 45; scene.fog.far = m.fogFar ?? 170;
  sunDir.set(...(m.dir ?? [0.5, 0.9, 0.35])).normalize();
}

/** Wind-blown tufts. They write alpha 0, which tells the ink pass to skip them. */
export const pushU = { value: new THREE.Vector4(0, 0, 0, 1.2) };
export function makeGrass(points, base, tip, size = 1) {
  const g = new THREE.InstancedBufferGeometry(), P = [], I = [];
  for (let b = 0; b < 4; b++) {
    const a = b * 1.7 + 0.4, x = Math.cos(a) * 0.09 * (b % 3), z = Math.sin(a) * 0.09 * (b % 3), w = 0.045, hh = 0.2 + (b % 3) * 0.07;
    const dx = Math.cos(a * 2.1) * w, dz = Math.sin(a * 2.1) * w, n = P.length / 3;
    P.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x + Math.cos(a) * 0.07, hh, z + Math.sin(a) * 0.07); I.push(n, n + 1, n + 2);
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
  g.setAttribute('off', new THREE.InstancedBufferAttribute(new Float32Array(points), 4));
  g.instanceCount = points.length / 4;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    side: THREE.DoubleSide, depthWrite: false, blending: THREE.NoBlending,
    uniforms: { a: { value: new THREE.Color(base) }, b: { value: new THREE.Color(tip) }, time: timeU, push: pushU, fog: { value: scene.fog.color }, sz: { value: size } },
    vertexShader: `attribute vec4 off; uniform float time, sz; uniform vec4 push; varying float vH, vV, vF;
void main(){ float c = cos(off.w * 6.28), s = sin(off.w * 6.28); vec3 p = position * off.z * sz; p.xz = mat2(c, -s, s, c) * p.xz;
 vec3 w = p + vec3(off.x, 0., off.y); float k = position.y * 3.4;
 w.xz += (vec2(sin(time * 1.9 + off.x * .5 + off.y * .3), cos(time * 1.5 + off.y * .6)) * .05) * k;
 vec2 dl = w.xz - push.xy; float l = length(dl); if (l < push.w && push.z < .6) { w.xz += dl / (l + .01) * (push.w - l) * .45 * k; w.y *= .45 + .55 * l / push.w; }
 vH = k; vV = fract(off.w * 7.3); vec4 mv = viewMatrix * vec4(w, 1.); vF = smoothstep(20., 60., -mv.z); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: 'uniform vec3 a, b, fog; varying float vH, vV, vF; void main(){ gl_FragColor = vec4(mix(mix(a, b, vH * (.55 + .45 * vV)), a, vF * .6), 0.); }',
  }));
  m.frustumCulled = false; m.renderOrder = 5;
  return m;
}

/** Renders an object alone to a transparent PNG data URL (menu thumbnails). */
export function snapshot(obj, w, h, { dir = [0, 0.15, 1], pad = 1.08, fov = 24 } = {}) {
  const s = new THREE.Scene(), box = new THREE.Box3().setFromObject(obj), c = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
  const cam = new THREE.PerspectiveCamera(fov, w / h, 0.05, 100);
  const d = new THREE.Vector3(...dir).normalize();
  // fit all eight corners
  const right = new THREE.Vector3(0, 1, 0).cross(d).normalize(), up = d.clone().cross(right);
  let mw = 0, mh = 0;
  for (let i = 0; i < 8; i++) { const v = new THREE.Vector3(i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1).multiply(size).multiplyScalar(0.5); mw = Math.max(mw, Math.abs(v.dot(right))); mh = Math.max(mh, Math.abs(v.dot(up))); }
  const t = Math.tan(fov * Math.PI / 360), dist = Math.max(mh, mw / (w / h)) / t * pad + size.length() * 0.3;
  cam.position.copy(c).addScaledVector(d, dist); cam.lookAt(c); cam.near = dist * 0.3; cam.far = dist * 3; cam.updateProjectionMatrix();
  const L = new THREE.DirectionalLight(0xffffff, 3.2); L.position.set(2, 4, 3); s.add(L, new THREE.HemisphereLight(0xffffff, 0x9aa2c0, 2), obj);
  const S = 2, rt = new THREE.WebGLRenderTarget(w * S, h * S, { type: THREE.UnsignedByteType });
  const old = [target.width, target.height], u = post.uniforms;
  target.setSize(w * S, h * S); setPostSize(w * S, h * S); u.wid.value = Math.max(1, h * S / 130);
  u.near.value = cam.near; u.far.value = cam.far; u.pixA.value = 2 * t / (h * S); u.fogD.value.set(1e4, 2e4); u.alphaOut.value = 1;
  const sh = renderer.shadowMap.enabled; renderer.shadowMap.autoUpdate = false;
  renderer.setRenderTarget(target); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(s, cam);
  renderer.setRenderTarget(rt); renderer.render(postScene, postCam);
  const buf = new Uint8Array(w * S * h * S * 4); renderer.readRenderTargetPixels(rt, 0, 0, w * S, h * S, buf);
  renderer.setRenderTarget(null); renderer.shadowMap.autoUpdate = true; renderer.shadowMap.enabled = sh;
  rt.dispose(); target.setSize(...old); setPostSize(...old);
  const cv = document.createElement('canvas'); cv.width = w * S; cv.height = h * S;
  const cx = cv.getContext('2d'), im = cx.createImageData(w * S, h * S), row = w * S * 4;
  for (let y = 0; y < h * S; y++) for (let x = 0; x < row; x++) {
    const v = buf[(h * S - 1 - y) * row + x];
    im.data[y * row + x] = v;
  }
  // render-target output is linear: encode to sRGB here
  for (let i = 0; i < im.data.length; i += 4) for (let j = 0; j < 3; j++) { const v = im.data[i + j] / 255; im.data[i + j] = 255 * clamp(v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055, 0, 1); }
  cx.putImageData(im, 0, 0);
  s.remove(obj);
  return cv.toDataURL();
}
