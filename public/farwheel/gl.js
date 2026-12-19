/* Farwheel: WebGL 2 helpers, the shared noise texture and every shader. Everything is drawn relative to the camera, so the world can
   go on for ever without the picture shaking. FW.GL */
(() => {
  'use strict';
  const FW = globalThis.FW;

  // ---------- shared shader code ----------
  const FRAME = /* glsl */`
  layout(std140) uniform Frame {
    mat4 uVP, uIVP, uSh0, uSh1;
    vec4 uCam;    // camera x and z wrapped to 2048 m, height above the sea, time
    vec4 uSun;    // direction to the light, how much is daylight
    vec4 uSunCol; // light colour, stars
    vec4 uZen;    // sky overhead, fog density
    vec4 uHor;    // sky at the horizon, cloud cover
    vec4 uGlow;   // glow around the sun, view distance
    vec4 uAmbS;   // light from above, wetness
    vec4 uAmbG;   // light from below, lava sea
    vec4 uHeadP, uHeadD, uPt, uPtC;
    vec4 uWind;   // direction, strength, -
    vec4 uScan;   // ring centre x, z from the camera, radius, strength
    vec4 uScr;    // pixels across, down, near, far
    vec4 uCar;    // car from the camera, half width of the grass ring
    vec4 uTrue;   // where the sun really is (it lights nothing at night), -
    vec4 uBody[12];
  };`;
  const SKY = /* glsl */`
  uniform sampler2D uNoise;
  vec3 ok(vec3 c){ return vec3(c.r >= 0. ? min(c.r, 60.) : 0., c.g >= 0. ? min(c.g, 60.) : 0., c.b >= 0. ? min(c.b, 60.) : 0.); } // no bad numbers: the glow would spread them
  vec3 skyBase(vec3 d){
    float h = max(d.y, 0.), s = max(dot(d, uTrue.xyz), 0.);
    vec3 c = mix(uZen.rgb, uHor.rgb, exp(-h * 4.6) * .92);
    return c + uGlow.rgb * (pow(s, 5.) * .32 + pow(s, 40.) * .6) * exp(-h * 2.2);
  }
  vec3 fogged(vec3 c, vec3 P){
    float dist = length(P), k = .0052, a = max(uCam.y, -20.), y = P.y * k; vec3 d = P / max(dist, .001);
    float thin = abs(y) < .002 ? 1. : (1. - exp(-y)) / y, f = uZen.w * dist * exp(-a * k) * thin + pow(clamp(dist / uGlow.w, 0., 1.), 6.) * 5.;
    d.y = abs(d.y) * .35; return mix(skyBase(normalize(d)), c, exp(-f));
  }`;
  const LIGHT = /* glsl */`
  uniform mediump sampler2DShadow uShT0, uShT1;
  #ifdef LITE
  float shadow(vec3 P, vec3 N, float dither){
    vec3 q = (uSh0 * vec4(P + N * .1, 1.)).xyz, e = abs(q - .5); if (max(e.x, max(e.y, e.z)) < .49) return texture(uShT0, q + vec3(0., 0., -.0014));
    q = (uSh1 * vec4(P + N * .6, 1.)).xyz; e = abs(q - .5); float m = max(e.x, e.y); return max(m, e.z) < .5 ? mix(texture(uShT1, q + vec3(0., 0., -.002)), 1., smoothstep(.42, .5, m)) : 1.;
  }
  float clouds(vec3 P){ float n = texture(uNoise, (P.xz + uCam.xz + uSun.xz / max(uSun.y, .25) * 260.) / 2048. + uCam.w * .0011).r; return 1. - smoothstep(.5, .72, n + uHor.w * .16) * .62 * uSun.w; }
  #else
  float shadow(vec3 P, vec3 N, float dither){
    vec3 q = (uSh0 * vec4(P + N * .07, 1.)).xyz; vec3 e = abs(q - .5);
    if (max(e.x, max(e.y, e.z)) < .49) { float t = 1. / float(textureSize(uShT0, 0).x), r = .9 * t; float s = 0.; s += texture(uShT0, q + vec3(-r, -r * .4, -.0009)); s += texture(uShT0, q + vec3(r * .4, -r, -.0009)); s += texture(uShT0, q + vec3(r, r * .4, -.0009)); s += texture(uShT0, q + vec3(-r * .4, r, -.0009)); return s * .25; }
    q = (uSh1 * vec4(P + N * .5, 1.)).xyz; e = abs(q - .5); float m = max(e.x, e.y);
    if (max(m, e.z) < .5) { float t = .8 / float(textureSize(uShT1, 0).x); float s = (texture(uShT1, q + vec3(-t, -t, -.0018)) + texture(uShT1, q + vec3(t, t, -.0018))) * .5; return mix(s, 1., smoothstep(.42, .5, m)); }
    return 1.;
  }
  float clouds(vec3 P){ vec2 w = (P.xz + uCam.xz + uSun.xz / max(uSun.y, .25) * 260.) / 2048.; float n = texture(uNoise, w + uCam.w * .0011).r * .65 + texture(uNoise, w * 3. - uCam.w * .002).g * .35; return 1. - smoothstep(.5, .72, n + uHor.w * .16) * .62 * uSun.w; }
  #endif
  // everything that lights a surface. wrap: how softly light goes round it. gl: shine 0..1
  vec3 lit(vec3 alb, vec3 N, vec3 P, float sh, float wrap, float gl){
    vec3 V = -normalize(P); float nl = dot(N, uSun.xyz), df = max((nl + wrap) / (1. + wrap), 0.); sh = min(sh, smoothstep(-.1 - wrap, .12, nl));
    vec3 amb = mix(uAmbG.rgb, uAmbS.rgb, N.y * .5 + .5), c = alb * (amb + uSunCol.rgb * df * sh);
    if (gl > 0.) { vec3 H = normalize(V + uSun.xyz + 1e-4); c += uSunCol.rgb * sh * gl * pow(max(dot(N, H), 0.), mix(14., 120., gl)) * (.25 + gl * 1.2); }
    vec3 L; float d; if (uHeadP.w > 0.) { L = uHeadP.xyz - P; d = length(L); L /= d; float cone = smoothstep(.78, .975, dot(-L, uHeadD.xyz)); c += alb * vec3(1., .92, .74) * (uHeadP.w * cone * (max(dot(N, L), 0.) * .85 + .15) * 9. / (1. + d * d * .006)); }
    if (uPt.w > .01) { L = uPt.xyz - P; d = length(L); c += alb * uPtC.rgb * uPt.w * (max(dot(N, L / d), 0.) * .7 + .3) / (1. + d * d * .12); }
    return c;
  }
  vec3 scanned(vec3 c, vec3 P, float y){
    if (uScan.w <= 0.) return c; float d = length(P.xz - uScan.xy), r = uScan.z, b = r - d; if (b < 0. || b > 130.) return c;
    float ring = exp(-b * .35), tail = exp(-b * .035), l = abs(fract(y * .25) - .5) * 4.; float w = fwidth(y) + .02; l = 1. - smoothstep(0., w * 1.6, l);
    return c + vec3(.35, .95, 1.) * uScan.w * (ring * 1.5 + tail * (.1 + l * .55));
  }`;

  // ---------- land ----------
  const LAND_V = /* glsl */`${FRAME}
  layout(location=0) in vec3 aGrid; layout(location=1) in vec2 aH; layout(location=2) in vec4 aN; layout(location=3) in vec4 aG; layout(location=4) in vec4 aC; layout(location=5) in vec2 aR;
  uniform vec4 uTile; // corner from the camera, step
  uniform vec3 uMorph; // centre x, z from the camera, size * k
  out vec3 vP, vN; out vec4 vG, vC; out vec2 vR; out float vY;
  void main(){
    vec2 xz = uTile.xz + aGrid.xy * uTile.w; float t = clamp((distance(xz, uMorph.xy) / uMorph.z - 1.3) / .6, 0., 1.);
    float h = mix(aH.x, aH.y, t); vec2 n = mix(aN.xy, aN.zw, t); vN = vec3(n.x, sqrt(max(1. - dot(n, n), .02)), n.y); vY = h;
    vP = vec3(xz.x, h + uTile.y, xz.y); vG = aG; vC = aC; vR = aR * 512.; gl_Position = uVP * vec4(vP.x, vP.y - aGrid.z * uTile.w * 3., vP.z, 1.);
  }`;
  const LAND_F = /* glsl */`${FRAME}${SKY}${LIGHT}
  in vec3 vP, vN; in vec4 vG, vC; in vec2 vR; in float vY; out vec4 o;
  float line(float d, float w){ float a = fwidth(d) * .75 + .005; return 1. - smoothstep(w - a, w + a, abs(d)); }
  void main(){
    vec2 w = vP.xz + uCam.xz; float dist = length(vP); vec3 N = normalize(vN);
    vec4 a = texture(uNoise, w / 16.), b = texture(uNoise, w / 128.), c = texture(uNoise, w / 512.); float near = exp(-dist / 70.), close = exp(-dist / 22.);
    #ifdef LITE
    vec4 q4 = vec4(.5);
    #else
    vec4 q4 = texture(uNoise, w / 4.);
    #endif
    vec3 g = pow(clamp(vG.rgb, 0., 1.), vec3(2.2)), k = pow(clamp(vC.rgb, 0., 1.), vec3(2.2));
    g *= .66 + .42 * b.r + .3 * c.g + (a.r - .5) * .8 * (near * .75 + .25) + (b.g - .5) * .25 + (q4.r - .5) * .55 * close; g = mix(g, g * vec3(1.12, .97, .78), smoothstep(.45, .7, c.r) * .6);
    // bare rock on the steep parts, in layers
    float rough = (a.g - .5) * .2 + (b.g - .5) * .22, cl = smoothstep(.80, .70, N.y + rough), wy = vY;
    vec3 tri = abs(N); vec2 side = tri.x > tri.z ? w.yx : w; vec4 rk = texture(uNoise, vec2(side.x / 32., wy / 11.));
    #ifdef LITE
    vec4 rk2 = rk; float st = rk.g;
    #else
    vec4 rk2 = texture(uNoise, vec2(side.x / 128., wy / 40.)); float st = texture(uNoise, vec2(.37 + b.r * .05, wy / 46. + c.r * .12)).g;
    #endif
    k *= .62 + .55 * st + (rk.r - .5) * .8 + (rk2.g - .5) * .5; k = mix(k, k * vec3(1.16, 1.02, .88), smoothstep(.5, .62, st));
    vec3 col = mix(g, k, cl); vec3 bn = vec3(0.);
    bn.xz = (a.ba - .5) * (.8 * near + .1) + (b.ba - .5) * .75 + (q4.ba - .5) * .5 * close; bn += cl * vec3(rk.b - .5, rk.a - .5, rk2.b - .5) * 1.1; N = normalize(N + bn * .62);
    float gloss = 0.; vec3 glow = vec3(0.);
    // the dirt track, then the highway over it
    float d2 = abs(vR.y); if (d2 < 6.) { float m = smoothstep(3.1, 2., d2 + (a.r - .5) * 1.8) * (1. - cl * .6); vec3 dirt = g * vec3(.62, .55, .48) + .012; dirt *= 1. - .34 * smoothstep(.45, .1, abs(d2 - .95)); col = mix(col, dirt, m * .9); }
    float d1 = vR.x, ad = abs(d1); if (ad < 12.) {
      float sh = smoothstep(9.6, 7., ad + (a.r - .5) * 3.), rd = 1. - smoothstep(6.5, 6.5 + fwidth(ad) + .02, ad + (a.g - .5) * .35), wear = smoothstep(.36, .5, b.r * .6 + a.r * .4);
      col = mix(col, g * .55 + vec3(.05, .046, .042), sh * .8); vec3 tar = mix(vec3(.052, .053, .062), g * .3 + .03, .3 + .25 * (b.g - .5)) * (.82 + a.r * .36); tar *= 1. - .22 * smoothstep(.7, .1, abs(ad - 2.1 - 1.));
      float edge = line(ad - 5.95, .13), mid = line(ad - .22, .075); tar = mix(tar, vec3(.72, .7, .62), edge * wear * .9); tar = mix(tar, vec3(.86, .5, .1), mid * wear * .9); glow += (vec3(.5, .48, .4) * edge + vec3(.7, .34, .05) * mid) * wear * rd * (1. - uSun.w) * .07;
      col = mix(col, tar, rd); N = normalize(mix(N, normalize(vN + vec3(a.b - .5, 0., a.a - .5) * .1 * near), rd)); gloss = rd * .16;
    }
    // damp sand by the water, or a hot rim by lava
    float wet = smoothstep(1.5, .1, vY + (b.r - .5) * .9); if (uAmbG.w > .5) glow += vec3(1.6, .3, .04) * wet * wet * (.5 + a.r); else { col *= 1. - .42 * wet; gloss += wet * .35; }
    float s = shadow(vP, vN, 0.) * clouds(vP); vec3 r = lit(col, N, vP, s, .12, gloss) + glow;
    o = vec4(ok(fogged(scanned(r, vP, vY), vP)), 1.);
  }`;
  const LAND_SH = /* glsl */`
  layout(location=0) in vec3 aGrid; layout(location=1) in vec2 aH; uniform vec4 uTile; uniform mat4 uL; void main(){ gl_Position = uL * vec4(uTile.x + aGrid.x * uTile.w, aH.x + uTile.y - .25, uTile.z + aGrid.y * uTile.w, 1.); }`;

  // ---------- grass: one tuft per instance ----------
  const GRASS_V = /* glsl */`${FRAME}
  layout(location=0) in vec4 aP; layout(location=1) in vec4 aI; layout(location=2) in vec4 aT; // blade point (w: height along the blade); tuft place and size; colour and turn
  uniform vec4 uTile; uniform sampler2D uNoise; out vec3 vP; out vec3 vC; out float vK;
  void main(){
    vec3 b = uTile.xyz + aI.xyz; float d = length(b.xz - uCar.xz), k = 1. - smoothstep(uCar.w * .55, uCar.w, d + aT.w * uCar.w * .25); vec2 w = b.xz + uCam.xz;
    float a = aT.w * 6.283, s = sin(a), c = cos(a), z = aI.w * k; vec3 p = vec3(aP.x * c + aP.z * s, aP.y, aP.z * c - aP.x * s) * vec3(z * .8 + .2 * step(.01, z), z, z * .8 + .2 * step(.01, z));
    float g = texture(uNoise, w / 90. - uWind.xy * uCam.w * .05).r, g2 = texture(uNoise, w / 14. - uWind.xy * uCam.w * .11).g; vec2 bend = uWind.xy * (g * 1.5 - .35 + (g2 - .5) * .7) * uWind.z;
    vec2 off = b.xz - uCar.xz; float r = length(off), q = smoothstep(2.6, .7, r) * step(abs(b.y - uCar.y), 2.); bend += off / max(r, .1) * q * 1.6; float t = aP.w * aP.w;
    p.xz += bend * t * z * .75; p.y *= 1. - min(dot(bend, bend) * .22, .62) * t; vP = b + p; vC = pow(aT.rgb, vec3(2.2)); vK = aP.w; gl_Position = k <= 0. ? vec4(2., 2., 2., 1.) : uVP * vec4(vP, 1.);
  }`;
  const GRASS_F = /* glsl */`${FRAME}${SKY}${LIGHT}
  in vec3 vP, vC; in float vK; out vec4 o;
  void main(){ vec3 N = normalize(vec3(uSun.x * .25, 1., uSun.z * .25)); float s = shadow(vP, N, 0.) * clouds(vP); float back = pow(max(dot(normalize(vP), uSun.xyz), 0.), 4.) * vK; vec3 c = lit(max(vC, 0.) * mix(.5, 1.12, vK), N, vP, s, .3, 0.); c += vC * uSunCol.rgb * back * s * .9; o = vec4(ok(fogged(scanned(c, vP, vP.y + uCam.y), vP)), 1.); }`;

  // ---------- objects. Many copies of one model, or (ONE) a single placed one ----------
  const OBJ_IN = /* glsl */`
  layout(location=0) in vec3 aP; layout(location=1) in vec4 aN; layout(location=2) in vec4 aC; layout(location=3) in vec4 aE; // aE: tint, sway, shine, part
  #ifdef ONE
  uniform mat4 uM;
  #else
  layout(location=4) in vec4 iA; layout(location=5) in vec2 iB; layout(location=6) in vec4 iT; layout(location=7) in float iL; uniform vec3 uOrg; uniform int uAnim; uniform float uFade;
  #endif
  vec3 nrm; vec3 place(float time, vec2 wind){
  #ifdef ONE
    nrm = normalize(mat3(uM) * aN.xyz); return (uM * vec4(aP, 1.)).xyz;
  #else
    vec3 p = aP, n = aN.xyz; float ph = iB.y * 6.283, pt = floor(aE.w * 255. + .5);
    if (uAnim == 1) { float t = time * 5.2 / sqrt(iA.w) + ph; if (pt >= 1. && pt <= 4.) { float a = sin(t + (pt == 1. || pt == 4. ? 0. : 3.14)) * .5 * iL, y = p.y - 1.75; float s = sin(a), c = cos(a); p.yz = vec2(y * c - p.z * s, y * s + p.z * c) + vec2(1.75, 0.); p.y += max(0., cos(t + (pt == 1. || pt == 4. ? 0. : 3.14))) * .16 * iL; } else { p.y += abs(sin(t)) * .07 * iL; if (pt == 5.) { p.x += sin(time * .9 + ph) * .12 * (p.y - 1.8); p.z += sin(time * .6 + ph) * .1 * (p.y - 1.8); } } }
    if (uAnim == 2) { float f = sin(time * 1.1 + ph - abs(p.x) * .22); p.y += f * p.x * p.x * .045; p.x *= 1. - abs(f) * .06; p.y += sin(time * 1.1 + ph + p.z * .5) * .12 * max(0., -p.z); }
    if (uAnim == 3) { p.y += sin(time * 2.2 + ph) * .16; }
    float yaw = iB.x + (uAnim == 3 ? time * 1.9 : 0.), s = sin(yaw), c = cos(yaw); if (uAnim != 1) { float l = sin(iL), m = cos(iL); p.xy = vec2(p.x * m - p.y * l, p.x * l + p.y * m); n.xy = vec2(n.x * m - n.y * l, n.x * l + n.y * m); }
    p = vec3(p.x * c + p.z * s, p.y, p.z * c - p.x * s) * iA.w; nrm = normalize(vec3(n.x * c + n.z * s, n.y, n.z * c - n.x * s));
    if (uAnim == 0) { float w = sin(time * 1.3 + ph + iA.x * .05) * .6 + sin(time * 2.9 + ph * 3.) * .25 + .5; p.xz += wind * aE.y * w * iA.w * .55; p.y += sin(time * 3.1 + ph + p.x) * aE.y * .05 * iA.w; }
    vec3 at = iA.xyz + uOrg; if (uFade > 0.) p *= smoothstep(uFade, uFade * .84, length(at.xz)); return p + at;
  #endif
  }`;
  const OBJ_V = /* glsl */`${FRAME}${OBJ_IN}
  uniform vec3 uTint; out vec3 vP, vN, vL; out vec4 vC; out vec4 vE;
  void main(){ vP = place(uCam.w, uWind.xy * uWind.z); vN = nrm; vL = aP; vC = aC;
  #ifdef ONE
    vec3 t = uTint;
  #else
    vec3 t = iT.rgb;
  #endif
    vC.rgb = pow(mix(aC.rgb, aC.rgb * t, aE.x), vec3(2.2)); vE = aE; gl_Position = uVP * vec4(vP, 1.); }`;
  const OBJ_F = /* glsl */`${FRAME}${SKY}${LIGHT}
  in vec3 vP, vN, vL; in vec4 vC, vE; out vec4 o; uniform vec4 uMat; // glow, shine, brake lights, lamps
  void main(){
    vec3 N = normalize(vN), V = -normalize(vP); if (dot(N, V) < 0. && vE.y > .3) N = -N; float gl = vE.z, part = floor(vE.w * 255. + .5), em = clamp(vC.a, 0., 1.); vec3 a = max(vC.rgb, 0.);
    #ifndef ONE
    float n = texture(uNoise, vL.xz * .31 + vL.y * .23).r; a *= .8 + n * .4;
    #else
    if (part == 11.) em *= uMat.z; if (part == 12.) em *= uMat.w; if (part == 13.) em *= uMat.x;
    #endif
    float s = shadow(vP, N, 0.) * clouds(vP), leaf = step(.3, vE.y) * .5; vec3 c = lit(a, N, vP, s, .12 + leaf * .6, gl * .85);
    c += a * uSunCol.rgb * leaf * pow(max(dot(-V, uSun.xyz), 0.), 3.) * s * .8;
    if (gl > .02) { vec3 r = reflect(-V, N); float f = pow(1. - clamp(dot(N, V), 0., 1.), 4.); vec3 e = r.y > 0. ? skyBase(r) : mix(uHor.rgb, uAmbG.rgb, .7); float cl = smoothstep(.1, -.12, r.y); e = mix(e, uAmbG.rgb * .8, cl); c = mix(c, e, gl * (.1 + .75 * f)); }
    c += a * em * 5. * uMat.y; float rim = pow(1. - clamp(dot(N, V), 0., 1.), 3.); c += uAmbS.rgb * a * rim * .4;
    o = vec4(ok(fogged(scanned(c, vP, vP.y + uCam.y), vP)), 1.);
  }`;
  const OBJ_SH = /* glsl */`uniform mat4 uL; uniform vec4 uW;${OBJ_IN} void main(){ gl_Position = uL * vec4(place(uW.w, uW.xy * uW.z), 1.); }`;
  const NONE_F = 'void main(){}';

  // ---------- sky ----------
  const FULL_V = /* glsl */`out vec2 v; void main(){ v = vec2(gl_VertexID << 1 & 2, gl_VertexID & 2); gl_Position = vec4(v * 2. - 1., 1., 1.); }`;
  const SKY_F = /* glsl */`${FRAME}${SKY}
  in vec2 v; out vec4 o; float h3(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  void main(){
    vec4 q = uIVP * vec4(v * 2. - 1., 1., 1.); vec3 d = normalize(q.xyz / q.w), c = skyBase(d); float up = smoothstep(-.02, .12, d.y), night = uSunCol.w;
    if (night > .01 && d.y > 0.) {
      vec3 p = d * 190., i = floor(p); float s = h3(i); vec3 f = fract(p) - .5 - (vec3(h3(i + 7.), h3(i + 13.), h3(i + 29.)) - .5) * .6; float st = step(.965, s) * smoothstep(.16, 0., length(f)) * (.4 + .6 * sin(uCam.w * (1. + s * 3.) + s * 90.) * .5 + .3); c += st * night * up * mix(vec3(.7, .85, 1.), vec3(1., .8, .6), fract(s * 77.)) * 1.8;
      float band = exp(-pow(dot(d, normalize(vec3(.5, .45, -.74))) * 3.2, 2.)), m = texture(uNoise, d.xz * .6 + d.y * .3).r * texture(uNoise, d.zx * 1.4 - d.y).g; c += band * m * m * vec3(.42, .36, .72) * 1.5 * night * up;
      float au = texture(uNoise, vec2(d.x / (d.y + .25) * .22 + uCam.w * .004, .3)).r, cu = texture(uNoise, vec2(atan(d.x, d.z) * .9 + uCam.w * .003, .61)).g; float y = d.y - .14 - au * .24; c += smoothstep(0., .03, y) * exp(-max(y, 0.) * 9.) * smoothstep(.42, .75, cu) * mix(vec3(.1, .9, .6), vec3(.6, .2, .9), clamp(y * 5., 0., 1.)) * .55 * night;
    }
    float over = 0.; // worlds and moons
    for (int b = 0; b < 3; b++) {
      vec4 B = uBody[b * 4], R = uBody[b * 4 + 3]; if (B.w <= 0.) continue; vec3 A = uBody[b * 4 + 1].rgb, C = uBody[b * 4 + 2].rgb; float cs = dot(d, B.xyz); if (cs < .4) continue;
      vec3 rt = normalize(cross(vec3(0, 1, 0), B.xyz)), ut = cross(B.xyz, rt); vec2 u = vec2(dot(d, rt), dot(d, ut)) / B.w; u = mat2(R.z, R.w, -R.w, R.z) * u; float r2 = dot(u, u), aa = fwidth(u.x) * 1.5 + .002, disc = 1. - smoothstep(1. - aa, 1. + aa, sqrt(r2));
      vec3 n = vec3(u, sqrt(max(1. - r2, 0.))); vec2 ls = mat2(R.z, R.w, -R.w, R.z) * vec2(dot(uTrue.xyz, rt), dot(uTrue.xyz, ut)); vec3 ld = normalize(vec3(ls, -dot(uTrue.xyz, B.xyz) * .6 + .35)); float li = smoothstep(-.15, .55, dot(n, ld));
      float bd = texture(uNoise, vec2(u.x * .06 + float(b) * .3, n.y * .42 + texture(uNoise, u * .3).r * .08)).g, cr = texture(uNoise, u * .22 + float(b) * .37).r; vec3 pc = mix(A, C, R.x > 0. ? smoothstep(.3, .7, bd) : smoothstep(.35, .75, cr)); vec3 pl = pc * (li * 1.25 + .03);
      float vis = mix(.95, .62, uSun.w) * smoothstep(-.06, .1, d.y); c = mix(c, mix(c * .06 + pl * .6, c * .8 + pl * .42, uSun.w), disc * smoothstep(-.06, .1, d.y)); over = max(over, disc * vis);
      if (R.x > 0.) { vec2 e = vec2(u.x, u.y / R.x); float rr = length(e), rg = smoothstep(1.28, 1.36, rr) * smoothstep(2.3, 2.15, rr) * (.35 + .65 * texture(uNoise, vec2(rr * .55, .2)).r) * (1. - .75 * smoothstep(.03, 0., abs(rr - 1.86))); float behind = u.y > 0. ? disc : 0.; rg *= (1. - behind) * vis * .8; vec3 rc = mix(A, vec3(1.), .25); c = mix(c, mix(rc * .5, c * .75 + rc * .42, uSun.w), rg); over = max(over, rg); }
    }
    float s = max(dot(d, uTrue.xyz), 0.); c += uGlow.rgb * smoothstep(.9994, .99975, s) * 26. * up * (1. - over);
    if (d.y > .012) { // clouds on two sheets
      vec2 w = d.xz / (d.y + .09); float t = uCam.w * .0016; float n = texture(uNoise, w * .052 + t).r * .55 + texture(uNoise, w * .16 - t * 1.4).g * .3 + texture(uNoise, w * .47 + t * 2.).r * .15; float m = smoothstep(.56, .8, n + uHor.w * .17) * smoothstep(.012, .2, d.y);
      float th = texture(uNoise, (w + uTrue.xz * .35) * .052 + t).r - .5; vec3 li = mix(uSunCol.rgb * .42 + uAmbS.rgb * .7, uAmbS.rgb * .8 + uHor.rgb * .15, clamp(.45 + th * 2.4 + m * .35, 0., 1.)) + uGlow.rgb * pow(s, 10.) * .8 * (1. - m * .5); c = mix(c, li, m * .86);
    }
    o = vec4(c, 1.);
  }`;

  // ---------- sea ----------
  const SEA_V = /* glsl */`${FRAME} layout(location=0) in vec2 aP; out vec3 vP; void main(){ vP = vec3(aP.x, -uCam.y, aP.y); gl_Position = uVP * vec4(vP, 1.); }`;
  const DEPTH = /* glsl */`uniform highp sampler2D uDepth; float far(float z){ return 2. * uScr.z * uScr.w / (uScr.w + uScr.z - (z * 2. - 1.) * (uScr.w - uScr.z)); }`;
  const SEA_F = /* glsl */`${FRAME}${SKY}${DEPTH}
  in vec3 vP; out vec4 o; uniform vec3 uWater;
  void main(){
    vec2 s = gl_FragCoord.xy / uScr.xy; float dz = texture(uDepth, s).r; if (dz < gl_FragCoord.z) discard;
    float dist = length(vP), z = far(gl_FragCoord.z), th = (far(dz) - z) * dist / z; vec3 V = -vP / dist; vec2 w = vP.xz + uCam.xz; float t = uCam.w; th *= mix(1., V.y, .55);
    vec4 a = texture(uNoise, w / 32. + t * vec2(.021, .013)), b = texture(uNoise, w / 18.28571 - t * vec2(.017, .026)), c = texture(uNoise, w / 256. + t * .003); vec2 n = (a.ba + b.ba - 1.) * (.95 * exp(-dist / 900.) + .12) + (c.ba - .5) * .3;
    vec3 N = normalize(vec3(n.x, 1.25, n.y)), R = reflect(-V, N); R.y = abs(R.y); float f = .03 + .97 * pow(1. - clamp(dot(N, V), 0., 1.), 5.);
    if (uAmbG.w > .5) { float q = a.r * .5 + b.g * .5, crust = smoothstep(.44, .62, q + c.r * .22 - .1); vec3 hot = mix(vec3(4.2, 1.15, .12), vec3(1.7, .16, .02), smoothstep(.3, .55, q)); vec3 l = mix(hot, vec3(.035, .022, .022), crust * .94) + vec3(3., 1., .15) * exp(-th * .9) * .8; o = vec4(ok(fogged(l, vP)), 1.); return; }
    vec3 day = uAmbS.rgb * .55 + uSunCol.rgb * max(uSun.y, .1) * .5, deep = pow(uWater, vec3(2.2)) * day, shal = mix(deep, pow(mix(uWater, vec3(.75, 1., .92), .45), vec3(2.2)) * day, exp(-th * .28));
    vec3 col = mix(shal, skyBase(R), f) + uSunCol.rgb * pow(max(dot(R, uSun.xyz), 0.), 260.) * 5. * (.3 + a.r);
    float edge = th + (a.r - .5) * 1.1 + sin(t * .9 + c.r * 12.) * .28, foam = smoothstep(.95, .3, edge) + smoothstep(.13, .0, abs(edge - 1.75 - (b.r - .5) * .9)) * .55 * smoothstep(.35, .6, b.g); col = mix(col, vec3(.93, .98, .97) * (uAmbS.rgb * .9 + uSunCol.rgb * .55), clamp(foam, 0., .88));
    float al = clamp(1. - exp(-th * .5) + f + foam, 0., 1.) * smoothstep(0., .16, th); float ring = uScan.w > 0. ? exp(-abs(length(vP.xz - uScan.xy) - uScan.z) * .3) * uScan.w : 0.; col += vec3(.35, .95, 1.) * ring; o = vec4(ok(fogged(col, vP)), al);
  }`;

  // ---------- light shapes: beams, hoops' gates, ribbons, sparks ----------
  const FX_V = /* glsl */`${FRAME} layout(location=0) in vec3 aP; layout(location=1) in vec4 aN; uniform mat4 uM; out vec3 vP, vL, vN; void main(){ vL = aP; vP = (uM * vec4(aP, 1.)).xyz; vN = mat3(uM) * aN.xyz; gl_Position = uVP * vec4(vP, 1.); }`;
  const FX_F = /* glsl */`${FRAME}${SKY}${DEPTH}
  in vec3 vP, vL, vN; out vec4 o; uniform vec4 uCol; uniform int uKind; uniform float uT;
  void main(){
    float dz = texture(uDepth, gl_FragCoord.xy / uScr.xy).r; if (dz < gl_FragCoord.z) discard; float soft = clamp((far(dz) - far(gl_FragCoord.z)) * .4, 0., 1.), t = uCam.w; vec3 V = -normalize(vP);
    if (uKind == 0) { float e = abs(dot(normalize(vN), normalize(vec3(V.x, 0., V.z)))); float a = pow(e, 2.5) * exp(-vL.y * 2.2) * smoothstep(0., .01, vL.y); a *= .75 + .25 * sin(vL.y * 60. - t * 3.); o = vec4(uCol.rgb * a * uCol.a * soft, 0.); }
    else if (uKind == 1) { float r = length(vL.xy), an = atan(vL.y, vL.x); float tw = texture(uNoise, vec2(an / 6.283 * 2. + r * .5 - t * .05, r * .6 - t * .16)).r, t2 = texture(uNoise, vec2(an / 6.283 * 3. - r * .8 + t * .07, r * .35 + t * .1)).g; float core = exp(-r * 2.6), a = smoothstep(1., .85, r); vec3 c = uCol.rgb * (pow(tw, 3.) * 5. + pow(t2, 4.) * 5.) + vec3(1.) * core * 1.6; float rim = smoothstep(.8, 1., r) * a; o = vec4((c + uCol.rgb * rim * 4.) * a * uCol.a, a * uCol.a * .85); }
    else if (uKind == 2) { float f = pow(1. - abs(dot(normalize(vN), V)), 2.); o = vec4(uCol.rgb * (f * 1.6 + .12 + .2 * smoothstep(.45, .5, fract(vL.y * 4. - t))) * uCol.a * soft, 0.); }
    else { float r = length(vL.xy); float a = smoothstep(1., .0, r); o = vec4(uCol.rgb * uCol.a * a * a * soft, 0.); }
    o.rgb = mix(o.rgb, vec3(0.), clamp(length(vP) / uGlow.w - .55, 0., 1.));
  }`;
  const RIB_V = /* glsl */`${FRAME} layout(location=0) in vec3 aP; layout(location=1) in vec4 aC; uniform vec3 uOrg; out vec3 vP; out vec4 vC; void main(){ vP = aP + uOrg; vC = aC; gl_Position = uVP * vec4(vP, 1.); gl_Position.z -= .0004 * gl_Position.w; }`;
  const RIB_F = /* glsl */`${FRAME}${SKY}${DEPTH} in vec3 vP; in vec4 vC; out vec4 o; uniform float uAdd; void main(){ float dz = texture(uDepth, gl_FragCoord.xy / uScr.xy).r; if (dz < gl_FragCoord.z - .00002) discard; float e = exp(-length(vP) / 900.); o = vec4(vC.rgb * vC.a * e * mix(1., 2.6, uAdd), vC.a * (1. - uAdd) * e); }`;
  const SPK_V = /* glsl */`${FRAME}
  layout(location=0) in vec4 iA; layout(location=1) in vec4 iC; layout(location=2) in vec4 iK; uniform vec3 uOrg; out vec2 vQ; out vec4 vC; flat out vec4 vK; out vec3 vP;
  void main(){ vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vec3 p = iA.xyz + uOrg, f = normalize(p), r = normalize(cross(f, vec3(0, 1, 0))), u = cross(r, f); float a = iK.y * 6.283, s = sin(a), c = cos(a); vec2 e = vec2(q.x * c - q.y * s, q.x * s + q.y * c) * iA.w; vP = p + r * e.x + u * e.y; vQ = q; vC = iC; vC.a *= smoothstep(1.5, 6.5, length(p)); vK = iK; gl_Position = uVP * vec4(vP, 1.); }`;
  const SPK_F = /* glsl */`${FRAME}${SKY}${DEPTH} in vec2 vQ; in vec4 vC; flat in vec4 vK; in vec3 vP; out vec4 o;
  void main(){ float dz = texture(uDepth, gl_FragCoord.xy / uScr.xy).r; if (dz < gl_FragCoord.z) discard; float soft = clamp((far(dz) - far(gl_FragCoord.z)) * .9, 0., 1.), r = length(vQ), k = floor(vK.x * 255. + .5), a; vec3 c = pow(vC.rgb, vec3(2.2));
    if (k < .5) { float n = texture(uNoise, vQ * .16 + vK.zw).r; a = smoothstep(1., .15, r + (n - .5) * .9) * vC.a * soft; c *= uAmbS.rgb * .9 + uSunCol.rgb * .55; o = vec4(ok(fogged(c, vP)) * a, a); }
    else if (k < 1.5) { a = pow(max(1. - r, 0.), 2.2) * vC.a * soft; o = vec4(c * a * 5., 0.); }
    else if (k < 2.5) { a = smoothstep(1., .9, abs(vQ.x) * 1.6 + abs(vQ.y)) * vC.a; c *= uAmbS.rgb + uSunCol.rgb * .7; o = vec4(c * a, a); }
    else { a = smoothstep(.12, 0., abs(r - .85)) * vC.a * soft; o = vec4(c * a * 2.4, 0.); } }`;
  // weather: motes in a box that wraps round the camera
  const AIR_V = /* glsl */`${FRAME} layout(location=0) in vec4 aR; uniform vec4 uAir, uFall; uniform vec3 uMove; out vec2 vQ; out float vA; out vec3 vP; // aR: random. uAir: box, size, strength, streak. uFall: drift, -
  void main(){ vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; float B = uAir.x, t = uCam.w; vec3 w = aR.xyz * B + uFall.xyz * t * (.6 + aR.w * .8) + vec3(sin(t * .7 + aR.w * 40.), sin(t * .5 + aR.x * 30.) * .4, cos(t * .6 + aR.z * 50.)) * uFall.w; vec3 p = mod(w - uMove, B) - B * .5;
    vec3 f = normalize(p), r = normalize(cross(f, vec3(0, 1, 0))), u = cross(r, f); float s = uAir.y * (.5 + aR.w); vP = p + (r * q.x + u * q.y) * s; vQ = q; vA = uAir.z * smoothstep(.5, .34, length(p) / B) * smoothstep(1., 4., length(p)) * step(0., p.y + uCam.y); gl_Position = uVP * vec4(vP, 1.); }`;
  const AIR_F = /* glsl */`${FRAME}${DEPTH} in vec2 vQ; in float vA; in vec3 vP; out vec4 o; uniform vec4 uCol; void main(){ float dz = texture(uDepth, gl_FragCoord.xy / uScr.xy).r; if (dz < gl_FragCoord.z) discard; float a = smoothstep(1., .2, length(vQ)) * vA; vec3 c = uCol.rgb; if (uCol.a < .5) c *= uAmbS.rgb + uSunCol.rgb * .5; o = vec4(c * a * (uCol.a > .5 ? 3.5 : 1.), a * (1. - uCol.a)); }`;

  // ---------- after the scene ----------
  const DOWN_F = /* glsl */`in vec2 v; out vec4 o; uniform sampler2D uTex; uniform vec4 uP; void main(){ vec2 t = uP.xy; vec3 a = texture(uTex, v + t * vec2(-1, -1)).rgb, b = texture(uTex, v + t * vec2(1, -1)).rgb, c = texture(uTex, v + t * vec2(-1, 1)).rgb, d = texture(uTex, v + t).rgb, e = texture(uTex, v).rgb;
    if (uP.z > 0.) { vec4 w = 1. / (1. + vec4(dot(a, vec3(.3)), dot(b, vec3(.3)), dot(c, vec3(.3)), dot(d, vec3(.3)))); a = (a * w.x + b * w.y + c * w.z + d * w.w) / dot(w, vec4(1.)); a = vec3(a.r >= 0. ? a.r : 0., a.g >= 0. ? a.g : 0., a.b >= 0. ? a.b : 0.); float l = max(a.r, max(a.g, a.b)); o = vec4(min(a * max(l - uP.z, 0.) / max(l, .001), vec3(24.)), 1.); } else o = vec4((a + b + c + d) * .1875 + e * .25, 1.); }`;
  const UP_F = /* glsl */`in vec2 v; out vec4 o; uniform sampler2D uTex; uniform vec4 uP; void main(){ vec2 t = uP.xy; vec3 c = texture(uTex, v).rgb * 4.; c += (texture(uTex, v + vec2(t.x, 0)).rgb + texture(uTex, v - vec2(t.x, 0)).rgb + texture(uTex, v + vec2(0, t.y)).rgb + texture(uTex, v - vec2(0, t.y)).rgb) * 2.; c += texture(uTex, v + t).rgb + texture(uTex, v - t).rgb + texture(uTex, v + t * vec2(1, -1)).rgb + texture(uTex, v + t * vec2(-1, 1)).rgb; o = vec4(c / 16. * uP.z, 1.); }`;
  const RAY_F = /* glsl */`in vec2 v; out vec4 o; uniform sampler2D uTex; uniform highp sampler2D uDepth; uniform vec4 uP; void main(){ vec2 s = (uP.xy - v) / 28. * .82, p = v; float k = 1.; vec3 c = vec3(0.); float j = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))); p += s * j; for (int i = 0; i < 28; i++) { if (texture(uDepth, p).r > .99999) c += min(texture(uTex, p).rgb, vec3(3.)) * k * smoothstep(.75, .0, distance(p, uP.xy)); k *= .95; p += s; } o = vec4(c / 28. * uP.z, 1.); }`;
  const FINAL_F = /* glsl */`in vec2 v; out vec4 o; uniform sampler2D uTex, uBloom, uRays; uniform vec4 uP, uG; // uP: rush, time, fade, bloom. uG: warmth, saturation, aspect, flash
  vec3 aces(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
  void main(){ vec2 c = v - .5; float r2 = dot(c, c); vec3 col; float ru = uP.x;
    if (ru > .01) { col = vec3(0.); float w = 0.; for (int i = 0; i < 7; i++) { float k = 1. - ru * .034 * r2 * 4. * float(i); vec3 s = texture(uTex, .5 + c * k).rgb; float q = 1. - float(i) * .08; col += s * q; w += q; } col /= w; col.r = mix(col.r, texture(uTex, .5 + c * (1. - ru * .012 * r2 * 4.)).r, .5); } else col = texture(uTex, v).rgb;
    col += texture(uBloom, v).rgb * uP.w + texture(uRays, v).rgb; col *= 1. - smoothstep(.16, .62, r2) * .42; col = aces(col * 1.02); float l = dot(col, vec3(.2126, .7152, .0722)); col = mix(vec3(l), col, uG.y); col = mix(col, col * vec3(1.05, 1., .93), uG.x);
    col = pow(col, vec3(1. / 2.2)); col = mix(col, col * col * (3. - 2. * col), .16); col += (fract(52.9829 * fract(dot(gl_FragCoord.xy + uP.y, vec2(.06711, .00584)))) - .5) / 200.; col = mix(col, vec3(1., .98, .93), uG.w); o = vec4(col * uP.z, 1.); }`;
  const FXAA_F = /* glsl */`in vec2 v; out vec4 o; uniform sampler2D uTex; void main(){ vec2 t = 1. / vec2(textureSize(uTex, 0)); vec3 L = vec3(.299, .587, .114), m = texture(uTex, v).rgb; float nw = dot(texture(uTex, v - t).rgb, L), ne = dot(texture(uTex, v + t * vec2(1, -1)).rgb, L), sw = dot(texture(uTex, v + t * vec2(-1, 1)).rgb, L), se = dot(texture(uTex, v + t).rgb, L), c = dot(m, L), lo = min(c, min(min(nw, ne), min(sw, se))), hi = max(c, max(max(nw, ne), max(sw, se)));
    if (hi - lo < max(.04, hi * .1)) { o = vec4(m, 1.); return; } vec2 d = vec2(-((nw + ne) - (sw + se)), (nw + sw) - (ne + se)); d = clamp(d / (min(abs(d.x), abs(d.y)) + max((nw + ne + sw + se) * .03, .0078)), -8., 8.) * t; vec3 a = .5 * (texture(uTex, v - d * .1667).rgb + texture(uTex, v + d * .1667).rgb), b = a * .5 + .25 * (texture(uTex, v - d * .5).rgb + texture(uTex, v + d * .5).rgb); float lb = dot(b, L); o = vec4(lb < lo || lb > hi ? a : b, 1.); }`;

  // ---------- helpers ----------
  class GL {
    constructor(canvas) {
      const g = this.g = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); if (!g) throw new Error('webgl2');
      const flo = g.getExtension('EXT_color_buffer_float'), half = flo || g.getExtension('EXT_color_buffer_half_float'); this.par = g.getExtension('KHR_parallel_shader_compile'); const an = g.getExtension('EXT_texture_filter_anisotropic'); this.aniso = an ? Math.min(8, g.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) : 0; this.an = an;
      this.ubo = g.createBuffer(); g.bindBuffer(g.UNIFORM_BUFFER, this.ubo); this.frame = new Float32Array(16 * 4 + 17 * 4 + 12 * 4); g.bufferData(g.UNIFORM_BUFFER, this.frame.byteLength, g.DYNAMIC_DRAW); g.bindBufferBase(g.UNIFORM_BUFFER, 0, this.ubo);
      // the best picture format this device can really draw into, with and without smoothing
      for (const [cf, ok] of [[g.R11F_G11F_B10F, flo], [g.RGBA16F, half], [g.RGBA8, true]]) { if (!ok) continue; this.cf = cf; const a = this.target(8, 8), b = this.target(8, 8, { msaa: 4 }); const good = a.ok; this.smooth = b.ok; this.free(a); this.free(b); if (good) break; }
      while (g.getError() && !g.isContextLost()) { /* what the tries above left behind */ }
      this.most = g.getParameter(g.MAX_TEXTURE_SIZE); this.sets = {}; this.noise = this.makeNoise(); this.empty = g.createVertexArray();
    }
    /** Starts making the shaders, the light ones (lite 1) or the full ones (0). ready() says when they can be used. */
    start(lite) {
      if (this.sets[lite]) return; const P = (v, f, def = '') => this.prog(v, f, (lite ? '#define LITE\n' : '') + def);
      this.sets[lite] = { left: null, all: 0, P: {
        land: P(LAND_V, LAND_F), landSh: P(LAND_SH, NONE_F), grass: P(GRASS_V, GRASS_F), obj: P(OBJ_V, OBJ_F), one: P(OBJ_V, OBJ_F, '#define ONE\n'), objSh: P(OBJ_SH, NONE_F), oneSh: P(OBJ_SH, NONE_F, '#define ONE\n'),
        sky: P(FULL_V, SKY_F), sea: P(SEA_V, SEA_F), fx: P(FX_V, FX_F), rib: P(RIB_V, RIB_F), spk: P(SPK_V, SPK_F), air: P(AIR_V, AIR_F), down: P(FULL_V, DOWN_F), up: P(FULL_V, UP_F), ray: P(FULL_V, RAY_F), final: P(FULL_V, FINAL_F), fxaa: P(FULL_V, FXAA_F),
      } }; const s = this.sets[lite]; s.left = Object.keys(s.P); s.all = s.left.length;
    }
    prog(v, f, def = '') { const g = this.g, head = `#version 300 es\n${def}precision highp float; precision highp int; precision highp sampler2D;\n`, mk = (t, s) => { const o = g.createShader(t); g.shaderSource(o, head + s); g.compileShader(o); return o; }, p = g.createProgram(), a = mk(g.VERTEX_SHADER, v), b = mk(g.FRAGMENT_SHADER, f); g.attachShader(p, a); g.attachShader(p, b); g.linkProgram(p); return { p, a, b, u: {} }; }
    /** They are made together, so the driver can work on them at once, and looked at one by one as they finish: the page never freezes. How much is done, 0 to 1. */
    made(lite) { const s = this.sets[lite]; if (!s) return 0; if (s.left.length) this.check(s); return 1 - s.left.length / s.all; }
    ready(lite) { return this.made(lite) === 1; }
    check(s) {
      const g = this.g, units = { uNoise: 0, uShT0: 1, uShT1: 2, uDepth: 3, uTex: 4, uBloom: 5, uRays: 6 }, t = performance.now();
      for (const k of [...s.left]) {
        const o = s.P[k]; if (this.par ? !g.getProgramParameter(o.p, 0x91B1) : performance.now() - t > 8) continue; if (!g.getProgramParameter(o.p, g.LINK_STATUS)) throw new Error(`${k}: ${g.getShaderInfoLog(o.a) || ''} ${g.getShaderInfoLog(o.b) || ''} ${g.getProgramInfoLog(o.p) || ''}`);
        const i = g.getUniformBlockIndex(o.p, 'Frame'); if (i !== g.INVALID_INDEX) g.uniformBlockBinding(o.p, i, 0); g.useProgram(o.p);
        const n = g.getProgramParameter(o.p, g.ACTIVE_UNIFORMS); for (let j = 0; j < n; j++) { const a = g.getActiveUniform(o.p, j).name; const l = g.getUniformLocation(o.p, a); if (l) { o.u[a] = l; if (a in units) g.uniform1i(l, units[a]); } }
        g.deleteShader(o.a); g.deleteShader(o.b); s.left.splice(s.left.indexOf(k), 1);
      }
    }
    /** Waits until the graphics card has really drawn everything it was given. */
    finish() { const g = this.g; g.bindFramebuffer(g.FRAMEBUFFER, null); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, this.px || (this.px = new Uint8Array(4))); }
    shader(k) { const o = this.P[k]; this.g.useProgram(o.p); return o.u; }
    tex(unit, t, kind = this.g.TEXTURE_2D) { this.g.activeTexture(this.g.TEXTURE0 + unit); this.g.bindTexture(kind, t); }

    /** 256 px that repeats: two clouds of noise, and the slope of the first. */
    makeNoise() {
      const g = this.g, N = 256, r = FW.rng(7), lay = (oct, base) => { const a = new Float32Array(N * N); let amp = 1, sum = 0; for (let o = 0; o < oct; o++) { const f = base << o, gr = Array.from({ length: f * f }, () => { const t = r() * 6.2832; return [Math.cos(t), Math.sin(t)]; }); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N * f, v = y / N * f, i = u | 0, j = v | 0, fx = u - i, fy = v - j, sx = fx * fx * fx * (fx * (fx * 6 - 15) + 10), sy = fy * fy * fy * (fy * (fy * 6 - 15) + 10), d = (a1, b1) => { const q = gr[(j + b1) % f * f + (i + a1) % f]; return q[0] * (fx - a1) + q[1] * (fy - b1); }; const p = d(0, 0), q = d(0, 1); a[y * N + x] += amp * (p + (d(1, 0) - p) * sx + (q + (d(1, 1) - q) * sx - p - (d(1, 0) - p) * sx) * sy); } sum += amp; amp *= .56; } let lo = 9, hi = -9; for (const v of a) { lo = Math.min(lo, v); hi = Math.max(hi, v); } for (let i = 0; i < a.length; i++) a[i] = (a[i] - lo) / (hi - lo); return a; };
      const A = lay(6, 4), B = lay(5, 5), px = new Uint8Array(N * N * 4); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, dx = A[y * N + (x + 1) % N] - A[y * N + (x + N - 1) % N], dy = A[(y + 1) % N * N + x] - A[(y + N - 1) % N * N + x]; px[i * 4] = A[i] * 255; px[i * 4 + 1] = B[i] * 255; px[i * 4 + 2] = FW.clamp(.5 - dx * 4.5, 0, 1) * 255; px[i * 4 + 3] = FW.clamp(.5 - dy * 4.5, 0, 1) * 255; }
      const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, N, N, 0, g.RGBA, g.UNSIGNED_BYTE, px); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); if (this.aniso) g.texParameterf(g.TEXTURE_2D, this.an.TEXTURE_MAX_ANISOTROPY_EXT, this.aniso); return t;
    }
    target(w, h, o = {}) {
      const g = this.g, f = g.createFramebuffer(), t = { f, w, h }; g.bindFramebuffer(g.FRAMEBUFFER, f); const cf = o.ldr ? g.RGBA8 : this.cf;
      if (o.msaa) { t.rc = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, t.rc); g.renderbufferStorageMultisample(g.RENDERBUFFER, o.msaa, cf, w, h); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.RENDERBUFFER, t.rc); t.rd = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, t.rd); g.renderbufferStorageMultisample(g.RENDERBUFFER, o.msaa, g.DEPTH_COMPONENT24, w, h); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, t.rd); }
      else {
        if (!o.depthOnly) { t.c = g.createTexture(); this.tex(7, t.c); if (cf === g.RGBA8) g.texImage2D(g.TEXTURE_2D, 0, cf, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null); else g.texImage2D(g.TEXTURE_2D, 0, cf, w, h, 0, cf === g.RGBA16F ? g.RGBA : g.RGB, g.HALF_FLOAT, null); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t.c, 0); }
        if (o.depth || o.depthOnly) { t.d = g.createTexture(); this.tex(7, t.d); g.texImage2D(g.TEXTURE_2D, 0, g.DEPTH_COMPONENT24, w, h, 0, g.DEPTH_COMPONENT, g.UNSIGNED_INT, null); const m = o.depthOnly ? g.LINEAR : g.NEAREST; for (const [k, v] of [[g.TEXTURE_MIN_FILTER, m], [g.TEXTURE_MAG_FILTER, m], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); if (o.depthOnly) { g.texParameteri(g.TEXTURE_2D, g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE); g.drawBuffers([g.NONE]); } g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, t.d, 0); }
      }
      t.ok = g.checkFramebufferStatus(g.FRAMEBUFFER) === g.FRAMEBUFFER_COMPLETE; g.bindFramebuffer(g.FRAMEBUFFER, null); return t;
    }
    free(t) { if (!t) return; const g = this.g; g.deleteFramebuffer(t.f); if (t.c) g.deleteTexture(t.c); if (t.d) g.deleteTexture(t.d); if (t.rc) g.deleteRenderbuffer(t.rc); if (t.rd) g.deleteRenderbuffer(t.rd); }
    /** Uploads a model: { v: 24-byte vertices, i: indices }. */
    mesh(m) {
      const g = this.g, o = { n: m.i.length, v: g.createBuffer(), i: g.createBuffer(), type: m.i instanceof Uint32Array ? g.UNSIGNED_INT : g.UNSIGNED_SHORT }; g.bindVertexArray(null); g.bindBuffer(g.ARRAY_BUFFER, o.v); g.bufferData(g.ARRAY_BUFFER, m.v, g.STATIC_DRAW); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, o.i); g.bufferData(g.ELEMENT_ARRAY_BUFFER, m.i, g.STATIC_DRAW); o.vao = this.objVao(o); return o;
    }
    objVao(o, inst) {
      const g = this.g, a = g.createVertexArray(); g.bindVertexArray(a); g.bindBuffer(g.ARRAY_BUFFER, o.v); for (let i = 0; i < 4; i++) g.enableVertexAttribArray(i); g.vertexAttribPointer(0, 3, g.FLOAT, false, 24, 0); g.vertexAttribPointer(1, 4, g.BYTE, true, 24, 12); g.vertexAttribPointer(2, 4, g.UNSIGNED_BYTE, true, 24, 16); g.vertexAttribPointer(3, 4, g.UNSIGNED_BYTE, true, 24, 20); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, o.i);
      if (inst) { g.bindBuffer(g.ARRAY_BUFFER, inst); for (let i = 4; i < 8; i++) { g.enableVertexAttribArray(i); g.vertexAttribDivisor(i, 1); } g.vertexAttribPointer(4, 4, g.FLOAT, false, 32, 0); g.vertexAttribPointer(5, 2, g.FLOAT, false, 32, 16); g.vertexAttribPointer(6, 4, g.UNSIGNED_BYTE, true, 32, 24); g.vertexAttribPointer(7, 1, g.FLOAT, false, 32, 28); }
      g.bindVertexArray(null); return a;
    }
  }
  FW.GL = GL;
})();
