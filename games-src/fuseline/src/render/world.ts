import * as THREE from 'three';
import { GameMap, Mat, SUN } from '../sim/map';
import { buildQuads, LM } from './mapgeo';
import { mapMaterial, SUN_COLOR, TILE } from './materials';
import type { Tier } from './quality';

export async function buildWorld(map: GameMap, q: Tier): Promise<THREE.Group> {
  const light = await new THREE.TextureLoader().loadAsync(`./assets/light_${map.id}.png`); light.flipY = false; light.generateMipmaps = false; light.minFilter = light.magFilter = THREE.LinearFilter; light.needsUpdate = true;
  const by = new Map<Mat, { p: number[]; n: number[]; uv: number[]; lm: number[]; c: number[]; i: number[] }>(), col = new THREE.Color();
  for (const Q of buildQuads(map)) {
    let g = by.get(Q.mat); if (!g) by.set(Q.mat, (g = { p: [], n: [], uv: [], lm: [], c: [], i: [] })); const base = g.p.length / 3; col.set(Q.tint).convertSRGBToLinear().convertLinearToSRGB(); const s = 1 / TILE[Q.mat], local = Q.mat === 'wood' || Q.mat === 'container' || !!Q.round;
    const put = (a: number, b: number, n: number[]) => {
      const p = [0, 1, 2].map((k) => Q.o[k] + Q.u[k] * a + Q.v[k] * b); g!.p.push(...p); g!.n.push(...n); g!.c.push(col.r, col.g, col.b);
      if (local) g!.uv.push(a * Q.ul * s, b * Q.vl * s); else if (Math.abs(Q.n[1]) > 0.5) g!.uv.push(p[0] * s, p[2] * s); else if (Math.abs(Q.n[0]) > 0.5) g!.uv.push(p[2] * s, p[1] * s); else g!.uv.push(p[0] * s, p[1] * s);
      g!.lm.push((Q.ax + 0.5 + (Q.aw - 1) * a) / LM, (Q.ay + 0.5 + (Q.ah - 1) * b) / LM);
    };
    if (Q.cap) { put(0.5, 0.5, Q.n); for (let k = 0; k <= Q.cap; k++) { const a = (k / Q.cap) * Math.PI * 2; put(0.5 + Math.cos(a) / 2, 0.5 + Math.sin(a) / 2, Q.n); if (k) g.i.push(base, base + k, base + k + 1); } continue; }
    const [na, nb] = Q.round ?? [Q.n, Q.n]; put(0, 0, na); put(1, 0, nb); put(1, 1, nb); put(0, 1, na);
    const x = Q.u[1] * Q.v[2] - Q.u[2] * Q.v[1], y = Q.u[2] * Q.v[0] - Q.u[0] * Q.v[2], z = Q.u[0] * Q.v[1] - Q.u[1] * Q.v[0], ok = x * Q.n[0] + y * Q.n[1] + z * Q.n[2] > 0; g.i.push(...(ok ? [base, base + 1, base + 2, base, base + 2, base + 3] : [base, base + 2, base + 1, base, base + 3, base + 2]));
  }
  const root = new THREE.Group();
  await Promise.all([...by].map(async ([mat, g]) => {
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); geo.setAttribute('normal', new THREE.Int8BufferAttribute(g.n.map((v) => Math.round(v * 127)), 3, true)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(g.uv, 2)); geo.setAttribute('lm', new THREE.Float32BufferAttribute(g.lm, 2)); geo.setAttribute('color', new THREE.Uint8BufferAttribute(g.c.map((v) => Math.round(Math.min(1, v) * 255)), 3, true)); geo.setIndex(g.i);
    const m = new THREE.Mesh(geo, await mapMaterial(mat, q, light)); m.name = mat; m.matrixAutoUpdate = false; m.castShadow = q.shadow > 0 && mat !== 'glow' && mat !== 'plain' && mat !== 'glass'; m.receiveShadow = q.shadow > 0; m.frustumCulled = false; root.add(m);
  }));
  return root;
}

export function buildSky(q: Tier): THREE.Mesh {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, defines: q.clouds ? { CLOUDS: 1 } : {}, uniforms: { uSun: { value: new THREE.Vector3(SUN.x, SUN.y, SUN.z) }, uCol: { value: SUN_COLOR }, uT: { value: 0 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4( mat3( modelViewMatrix ) ) * vec4( position, 1.0 ); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform vec3 uSun, uCol; uniform float uT;
      float h( vec2 p ){ p = fract( p * vec2( 0.3183, 0.3679 ) + 0.1 ); p *= 17.0; return fract( p.x * p.y * ( p.x + p.y ) ); }
      float n( vec2 p ){ vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( h( i ), h( i + vec2( 1, 0 ) ), f.x ), mix( h( i + vec2( 0, 1 ) ), h( i + vec2( 1, 1 ) ), f.x ), f.y ); }
      void main(){ vec3 d = normalize( vD ); float y = max( d.y, 0.0 ), s = max( dot( d, uSun ), 0.0 );
        vec3 c = mix( vec3( 0.93, 0.8, 0.64 ), vec3( 0.36, 0.58, 0.86 ), pow( y, 0.42 ) ); c = mix( c, vec3( 0.13, 0.31, 0.62 ), smoothstep( 0.35, 1.0, y ) );
        c += uCol * ( pow( s, 8.0 ) * 0.22 + pow( s, 90.0 ) * 0.5 );
        #ifdef CLOUDS
          vec2 p = d.xz / ( y + 0.16 ) * 1.5 + uT * 0.004; float f = n( p ) * 0.5 + n( p * 2.1 ) * 0.27 + n( p * 4.3 ) * 0.14 + n( p * 8.7 ) * 0.08; f = smoothstep( 0.46, 0.82, f ) * smoothstep( 0.02, 0.25, y ); c = mix( c, vec3( 1.0, 0.95, 0.88 ) * ( 0.95 + 0.4 * pow( s, 4.0 ) ), f * 0.85 );
        #endif
        c += uCol * smoothstep( 0.9994, 0.9998, s ) * 12.0; gl_FragColor = vec4( c * 1.25, 1.0 );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), m); s.frustumCulled = false; s.renderOrder = 10; return s;
}
