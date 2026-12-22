import * as THREE from 'three';
import type { Mat } from '../sim/map';
import type { Tier } from './quality';

export const SKY_LIGHT = new THREE.Color(0.66, 0.8, 1.05).multiplyScalar(2.65), LAMP_LIGHT = new THREE.Color(1, 0.74, 0.45).multiplyScalar(3.4), SUN_COLOR = new THREE.Color(1, 0.86, 0.66), SUN_POWER = 6.2;
const chunk = THREE.ShaderChunk as Record<string, string>;
const begin = chunk.lights_fragment_begin.replace(/getDirectionalLightInfo\( directionalLight, directLight \);/g, (m) => m + ' directLight.color *= gLit.x;').replace('vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );', 'vec3 irradiance = gLit.y * uSkyC + gLit.z * uLampC;');
const mapsChunk = chunk.lights_fragment_maps.replace('irradiance += getIBLIrradiance( geometryNormal );', '').replace('radiance += iblRadiance;', 'radiance += iblRadiance * min( 1.0, gLit.y * 0.9 + gLit.z * 0.12 );');

/** Replaces three.js ambient light with baked light (map) or a light sample at the object (characters, weapons). */
export function lit<M extends THREE.Material>(m: M, light: THREE.Texture | { value: THREE.Vector3 }, extra?: { id: string; pars: string; color: string; uniforms?: Record<string, THREE.IUniform>; vpars?: string; vert?: string; rough?: string; bump?: boolean }): M {
  const baked = light instanceof THREE.Texture;
  m.onBeforeCompile = (s) => {
    s.uniforms.uSkyC = { value: SKY_LIGHT }; s.uniforms.uLampC = { value: LAMP_LIGHT }; if (baked) s.uniforms.uBake = { value: light }; else s.uniforms.uLit = light; if (extra?.uniforms) Object.assign(s.uniforms, extra.uniforms);
    if (baked) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 lm; varying vec2 vLm; varying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLm = lm; vWp = position;');
    if (extra?.vert) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + extra.vpars).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + extra.vert);
    if (extra?.rough) s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + extra.rough);
    // Surface relief worked out from a height value (gBump, in metres) that the colour step leaves behind
    if (extra?.bump) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ vec3 sx = dFdx( - vViewPosition ), sy = dFdy( - vViewPosition ), r1 = cross( sy, normal ), r2 = cross( normal, sx ); float dt = dot( sx, r1 ) * faceDirection; vec3 gr = sign( dt ) * ( dFdx( gBump ) * r1 + dFdy( gBump ) * r2 ); normal = normalize( abs( dt ) * normal - gr ); }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec3 uSkyC, uLampC; ${baked ? 'uniform sampler2D uBake; varying vec2 vLm; varying vec3 vWp;' : 'uniform vec3 uLit;'} vec3 gLit; ${extra?.pars ?? ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${baked ? 'vec3 bk = texture2D( uBake, vLm ).rgb; gLit = vec3( bk.b, bk.r * bk.r * 1.3, bk.g * bk.g * 2.0 );' : 'gLit = uLit;'}\n${extra?.color ?? ''}`)
      .replace('#include <lights_fragment_begin>', begin).replace('#include <lights_fragment_maps>', mapsChunk);
  };
  m.customProgramCacheKey = () => (baked ? 'baked' : 'probe') + (extra?.id ?? ''); return m;
}

const loader = new THREE.TextureLoader(), cache = new Map<string, Promise<THREE.Texture>>();
export function tex(file: string, srgb: boolean, aniso: number): Promise<THREE.Texture> {
  let p = cache.get(file); if (!p) { p = loader.loadAsync(`./assets/${file}`).then((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }); cache.set(file, p); } return p.then((t) => { if (t.anisotropy !== aniso) { t.anisotropy = aniso; t.needsUpdate = true; } return t; });
}
export const TILE: Record<Mat, number> = { concrete: 3.6, plaster: 4, asphalt: 4, pavers: 2.6, metal: 1.4, container: 2.5, brick: 2.2, wood: 1.5, glass: 1, glow: 1, plain: 1 };
const FLAT: Mat[] = ['glass', 'glow', 'plain'];

// Two cheap tricks against visible tiling: broad colour variation and grime near the ground.
const variety = { id: 'v', pars: '', color: 'float br = texture2D( map, vMapUv * 0.137 ).g; diffuseColor.rgb *= 0.78 + 0.5 * br; diffuseColor.rgb *= mix( 0.8, 1.0, smoothstep( 0.0, 1.3, vWp.y + ( br - 0.4 ) * 1.2 ) + step( vWp.y, 0.02 ) );' };
export async function mapMaterial(mat: Mat, q: Tier, light: THREE.Texture): Promise<THREE.Material> {
  if (mat === 'glow') return new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(2.4, 2.4, 2.4) });
  const flat = FLAT.includes(mat), [d, n, r] = await Promise.all([flat ? null : tex(`${mat}_d_${q.tex}.webp`, true, q.aniso), q.normal && !flat ? tex(`${mat}_n_${q.tex}.webp`, false, q.aniso) : null, q.std && !flat ? tex(`${mat}_r_${q.tex}.webp`, false, q.aniso) : null]);
  if (!q.std) return lit(new THREE.MeshLambertMaterial({ map: d, vertexColors: true }), light, d ? { ...variety, id: 'vl' } : undefined);
  const m = new THREE.MeshStandardMaterial({ map: d, normalMap: n, roughnessMap: r, vertexColors: true, roughness: mat === 'glass' ? 0.08 : mat === 'metal' || mat === 'container' ? 0.8 : 1, metalness: mat === 'glass' ? 0.6 : mat === 'metal' ? 0.35 : 0, envMapIntensity: mat === 'glass' ? 1.3 : 0.5 });
  if (n) m.normalScale.setScalar(mat === 'plaster' ? 0.6 : 1); return lit(m, light, d ? variety : undefined);
}
