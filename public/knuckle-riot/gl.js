/* Knuckle Riot: WebGL 2 helpers and every shader. KR.GL */
(() => {
  'use strict';
  const KR = globalThis.KR;

  // ---------- shared shader code ----------
  // the sky and the light go from sunset (round 1) to dusk to night: the stage sends the colours
  const HEAD = `#version 300 es
  precision highp float; precision highp int; precision highp sampler2DShadow;`;
  const SKY = /* glsl */`
  uniform vec3 uZen, uMid, uHor, uSunC, uSunD; uniform float uStars, uTime; uniform sampler2D uNoise;
  vec3 skyCol(vec3 d){
    float h = max(d.y, 0.), s = max(dot(d, uSunD), 0.);
    vec3 c = mix(uHor, uMid, smoothstep(0., .22, h)); c = mix(c, uZen, smoothstep(.12, .62, h));
    return c + uSunC * (pow(s, 8.) * .05 + pow(s, 90.) * .16);
  }`;
  const LIGHT = /* glsl */`
  uniform vec3 uEye, uKeyD, uKeyC, uFillC, uAmbT, uAmbB; uniform vec4 uPt[4]; uniform vec3 uPtC[4]; uniform float uDim;
  uniform mat4 uShM; uniform sampler2DShadow uSh;
  float shadow(vec3 P, vec3 N){ vec3 q = (uShM * vec4(P + N * .02, 1.)).xyz * .5 + .5; if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1. || q.z > 1.) return 1.; float t = 1.1 / 2048., s = 0.; s += texture(uSh, q + vec3(-t, -t * .4, -.0012)); s += texture(uSh, q + vec3(t * .4, -t, -.0012)); s += texture(uSh, q + vec3(t, t * .4, -.0012)); s += texture(uSh, q + vec3(-t * .4, t, -.0012)); return s * .25; }
  vec3 points(vec3 P, vec3 N){ vec3 c = vec3(0.); for (int i = 0; i < 4; i++) { if (uPt[i].w <= 0.) continue; vec3 L = uPt[i].xyz - P; float d = length(L); c += uPtC[i] * uPt[i].w * (max(dot(N, L / d), 0.) * .8 + .2) / (1. + d * d * 2.2); } return c; }`;

  // ---------- fighters ----------
  const SKIN_V = /* glsl */`${HEAD}
  layout(location=0) in vec3 aP; layout(location=1) in vec4 aN; layout(location=2) in vec4 aC; layout(location=3) in vec4 aM; layout(location=4) in uvec4 aB; layout(location=5) in vec4 aW;
  uniform vec4 uBone[81]; uniform mat4 uVP; uniform vec3 uShake; uniform vec4 uInk; // line width, pixels down
  centroid out vec3 vP, vN; centroid out vec4 vC, vM; centroid out float vA;
  void main(){
    vec4 p = vec4(aP, 1.); vec3 q = vec3(0.), n = vec3(0.);
    for (int i = 0; i < 4; i++) { int b = int(aB[i]) * 3; float w = aW[i]; if (w <= 0.) continue; vec4 r0 = uBone[b], r1 = uBone[b + 1], r2 = uBone[b + 2]; q += w * vec3(dot(r0, p), dot(r1, p), dot(r2, p)); n += w * vec3(dot(r0.xyz, aN.xyz), dot(r1.xyz, aN.xyz), dot(r2.xyz, aN.xyz)); }
    vP = q + uShake; vN = normalize(n + 1e-6); vC = aC; vM = aM; vA = max(aN.w, 0.); gl_Position = uVP * vec4(vP, 1.);
    #ifdef INK
    vec2 s = (uVP * vec4(vN, 0.)).xy; s *= vec2(uInk.z, 1.); float l = length(s); if (l > 1e-5) gl_Position.xy += s / l / vec2(uInk.z, 1.) * uInk.x * min(gl_Position.w, 9.) * 2. / uInk.y * mix(.55, 1., vA); gl_Position.z += .0006 * gl_Position.w;
    #endif
  }`;
  const SKIN_F = /* glsl */`${HEAD}${SKY}${LIGHT}
  centroid in vec3 vP, vN; centroid in vec4 vC, vM; centroid in float vA; out vec4 o;
  uniform vec4 uFlash, uAura; uniform float uClip, uHeat;
  void main(){
    if (vP.y < uClip) discard;
    vec3 N = normalize(vN), V = normalize(uEye - vP), alb = pow(max(vC.rgb, 0.), vec3(2.2)); float ao = clamp(vA, 0., 1.), sh = shadow(vP, N), nl = dot(N, uKeyD), nv = clamp(dot(N, V), 0., 1.);
    float cel = smoothstep(-.06, .20, nl) * sh, soft = max(nl, 0.) * sh, d = mix(cel, soft, .38); // a comic-book edge to the light, with some roundness left
    vec3 amb = mix(uAmbB, uAmbT, N.y * .5 + .5) * (.35 + .65 * ao), c = alb * (amb + uKeyC * d);
    c += alb * vec3(1., .22, .10) * vM.a * uKeyC * .20 * smoothstep(-.35, .05, nl) * (1. - smoothstep(.05, .4, nl)); // light inside the skin
    float fill = max(dot(N, normalize(vec3(-uKeyD.x, .1, uKeyD.z))), 0.); c += alb * uFillC * fill * ao;
    vec3 H = normalize(V + uKeyD); float g = vM.r, sp = pow(max(dot(N, H), 0.), mix(10., 110., g)); sp = mix(sp, smoothstep(.35, .6, sp), .5); c += uKeyC * sp * g * mix(.30, .9, vM.g) * sh * mix(vec3(1.), alb * 2., vM.g) * ao;
    if (vM.g > .02) { vec3 R = reflect(-V, N); vec3 e = skyCol(normalize(vec3(R.x, abs(R.y) * .8 + .05, R.z))) * smoothstep(-.5, .3, R.y) + uAmbB * .5; c = mix(c, c * .45 + e * alb * 1.5, vM.g * .75); }
    // the low sun behind them draws a bright edge
    float fr = pow(1. - nv, 2.6), back = smoothstep(-.35, .7, dot(N, uSunD)); c += uSunC * fr * back * (.30 + .45 * ao) * mix(vec3(1.), alb * 1.6 + .25, .45);
    c += uZen * fr * .35 * ao;
    c += alb * points(vP, N) * 2.4 + points(vP, N) * fr * .5;
    c += alb * vM.b * (2.0 + uHeat * 5.);
    c *= uDim;
    c += uAura.rgb * uAura.a * (pow(1. - nv, 2.) * 2.2 + .05); c = mix(c, uFlash.rgb * (1.1 + fr * 1.5), uFlash.a);
    o = vec4(c, 1.);
  }`;
  const INK_F = /* glsl */`${HEAD}
  centroid in vec3 vP, vN; centroid in vec4 vC, vM; centroid in float vA; out vec4 o; uniform float uClip, uDim; uniform vec4 uFlash, uAura;
  void main(){ if (vP.y < uClip) discard; vec3 c = pow(max(vC.rgb, 0.), vec3(2.2)) * .045 + vec3(.006, .004, .010); c += uAura.rgb * uAura.a * 1.6; o = vec4(mix(c * uDim, uFlash.rgb * .2, uFlash.a), 1.); }`;
  const DEPTH_F = `${HEAD}\nvoid main(){}`;

  // ---------- the rooftop ----------
  // kind: 0 plain, 1 far buildings with windows, 2 lit sign from the sheet, 3 lamp
  const STAGE_V = /* glsl */`${HEAD}
  layout(location=0) in vec3 aP; layout(location=1) in vec4 aN; layout(location=2) in vec4 aC; layout(location=3) in vec3 aU; uniform mat4 uVP; out vec3 vP, vN, vU; out vec4 vC;
  void main(){ vP = aP; vN = aN.xyz; vC = aC; vU = aU; gl_Position = uVP * vec4(aP, 1.); }`;
  const STAGE_F = /* glsl */`${HEAD}${SKY}${LIGHT}
  in vec3 vP, vN, vU; in vec4 vC; out vec4 o; uniform sampler2D uSigns; uniform float uClip, uNight;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
  void main(){
    if (vP.y < uClip) discard; vec3 N = normalize(vN), alb = pow(max(vC.rgb, 0.), vec3(2.2)), c; float dist = length(vP - uEye);
    if (vU.z > 2.5) { o = vec4(alb * mix(2.5, 9., uNight) * uDim, 1.); return; }
    if (vU.z > 1.5) { vec4 t = texture(uSigns, vU.xy); float fl = .93 + .07 * sin(uTime * 40. + vP.x * 3.) * step(.985, fract(uTime * .7 + vP.x * .37)); c = pow(t.rgb, vec3(2.2)) * mix(1.5, 4.6, uNight) * fl * vC.a; o = vec4(c * uDim, 1.); return; }
    float nl = max(dot(N, uKeyD), 0.), bk = max(dot(N, uSunD), 0.); c = alb * (mix(uAmbB, uAmbT, N.y * .5 + .5) * 1.1 + uKeyC * nl * .45 + uSunC * bk * .5);
    if (vU.z > .5) { vec2 w = vU.xy, id = floor(w), f = fract(w); float r = hash(id + vC.a * 91.), on = step(mix(.86, .52, uNight), r), win = step(.2, f.x) * step(f.x, .8) * step(.25, f.y) * step(f.y, .78); vec3 lc = mix(vec3(1., .55, .2), vec3(.7, .85, 1.), step(.8, fract(r * 17.))); if (abs(N.y) < .5) { c = mix(c, c * .55, win); c += lc * win * on * mix(.35, 1.25, uNight) * (.4 + fract(r * 7.)); }
      vec3 d = normalize(vP - uEye); float fog = 1. - exp(-dist * .0048); c = mix(c, skyCol(vec3(d.x, max(d.y, 0.) * .4, d.z)) * .85, fog); }
    else c += alb * points(vP, N) * 1.5;
    #ifdef CROWD
    { float fr = pow(1. - clamp(dot(N, normalize(uEye - vP)), 0., 1.), 2.5); c = c * .17 + uSunC * fr * .22 * smoothstep(-.4, .6, N.y + .3) * (alb + .12) + uMid * .015; }
    #endif
    o = vec4(c * uDim, 1.);
  }`;
  const CROWD_V = /* glsl */`${HEAD}
  layout(location=0) in vec3 aP; layout(location=1) in vec4 aN; layout(location=2) in vec4 aC; layout(location=6) in vec4 aI; layout(location=7) in vec4 aT; layout(location=8) in vec4 aS; uniform mat4 uVP; uniform float uTime, uHype; out vec3 vP, vN, vU; out vec4 vC;
  void main(){
    float a = aI.w, t = uTime * (2.2 + fract(a * 3.7) * 1.6) + a * 6.283, hop = abs(sin(t)), k = .02 + uHype * (.08 + .22 * fract(a * 7.3)); vec3 p = aP; float s = .92 + .16 * fract(a * 5.1); p *= s; p.y += hop * k * smoothstep(.2, .9, aP.y + .6); p.x += sin(t * .5 + a * 9.) * .03 * aP.y; p.y += max(aP.y - 1.5, 0.) * sin(t * 2.) * .12 * (.3 + uHype);
    float c0 = aS.w, c1 = cos(c0), s1 = sin(c0); p.xz = mat2(c1, s1, -s1, c1) * p.xz; vec3 n = aN.xyz; n.xz = mat2(c1, s1, -s1, c1) * n.xz;
    vP = p + aI.xyz; vN = n; float m = aC.r; vC = vec4(m < .02 ? aS.rgb : m < .5 ? vec3(.12, .12, .17) : aT.rgb, 0.); vU = vec3(0.); gl_Position = uVP * vec4(vP, 1.);
  }`;
  const SKY_V = /* glsl */`${HEAD}
  out vec2 vQ; void main(){ vQ = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(vQ, .99999, 1.); }`;
  const SKY_F = /* glsl */`${HEAD}${SKY}
  in vec2 vQ; out vec4 o; uniform mat4 uIVP; uniform vec3 uEye; uniform float uDim;
  void main(){
    vec4 a = uIVP * vec4(vQ, 1., 1.); vec3 d = normalize(a.xyz / a.w - uEye); vec3 c = skyCol(d); float s = dot(d, uSunD);
    c += uSunC * smoothstep(.99805, .99835, s) * 1.9 * smoothstep(-.02, .10, d.y - .0); // the sun
    if (d.y > .0) { vec2 u = d.xz / (d.y + .16); float n = texture(uNoise, u * .050 + uTime * .0006).r * .6 + texture(uNoise, u * vec2(.11, .19) - uTime * .0009).g * .4, m = smoothstep(.52, .70, n) * smoothstep(.0, .14, d.y); vec3 cl = mix(uMid * .55, uHor * 1.15 + uSunC * .25 * pow(max(s, 0.), 5.), smoothstep(.75, .52, n)); c = mix(c, cl, m * .72);
      vec2 g = d.xy / abs(d.z) * 90.; vec2 i = floor(g); float r = fract(sin(dot(i, vec2(12.98, 78.2))) * 43758.5); c += uStars * step(.985, r) * smoothstep(.45, .0, length(fract(g) - .5)) * (.5 + .5 * sin(uTime * 2. + r * 90.)) * (1. - m) * smoothstep(.05, .3, d.y); }
    o = vec4(c * uDim, 1.);
  }`;
  const FLOOR_F = /* glsl */`${HEAD}${SKY}${LIGHT}
  in vec3 vP, vN, vU; in vec4 vC; out vec4 o; uniform sampler2D uRef, uPaint; uniform vec2 uRes; uniform float uRefOn, uNight; uniform vec4 uRing[2];
  void main(){
    vec3 V = normalize(uEye - vP), N = vec3(0., 1., 0.); vec2 w = vP.xz; vec4 a = texture(uNoise, w * .11), b = texture(uNoise, w * .47), e = texture(uNoise, w * 2.3);
    vec2 sl = abs(fract(w / vec2(2.4, 2.4) + vec2(.5, .12)) - .5) * 2.4; float joint = smoothstep(.030, .012, min(sl.x, sl.y)), wet = smoothstep(.46, .58, a.r * .72 + b.g * .28 + joint * .05), damp = .35 + .65 * wet;
    vec3 alb = vec3(.115, .108, .118) * (.62 + .5 * b.r + .42 * e.r) * mix(1., .5, joint);
    vec2 pu = vec2(w.x / 6.8 + .5, .5 - (w.y + .1) / 3.4); if (pu.x > 0. && pu.x < 1. && pu.y > 0. && pu.y < 1.) { vec4 p = texture(uPaint, pu); float worn = smoothstep(.30, .50, b.g * .55 + e.g * .45 + .06); alb = mix(alb, pow(p.rgb, vec3(2.2)) * .62, p.a * worn * .92); }
    alb *= mix(1., .5, damp); N.xz += (e.ba - .5) * .10 * (1. - wet) + (texture(uNoise, w * .9 + uTime * .02).ba - .5) * .022 * wet; for (int i = 0; i < 2; i++) { vec4 r = uRing[i]; if (r.w <= 0.) continue; vec2 q = w - r.xy; float l = length(q), k = l - r.z; N.xz += q / max(l, .01) * sin(k * 24.) * exp(-k * k * 14.) * r.w * .35; } N = normalize(N);
    float sh = shadow(vP, vec3(0., 1., 0.)), nl = max(dot(N, uKeyD), 0.); vec3 c = alb * (uAmbT * 1.1 + uKeyC * nl * sh * .85 + points(vP, N) * 3.6);
    float fr = .05 + .95 * pow(1. - max(dot(N, V), 0.), 4.); vec3 R;
    if (uRefOn > .5) { vec2 s = gl_FragCoord.xy / uRes + N.xz * vec2(.55, 1.); R = mix(textureLod(uRef, s, 3.4).rgb, textureLod(uRef, s, .6).rgb, wet); } else { vec3 r = reflect(-V, N); R = skyCol(r) * uDim * .8; }
    float keep = mix(.65, 1., sh); c *= uDim; c = mix(c, R, clamp(fr * mix(.42, .94, wet) + wet * .08, 0., .93)) * keep;
    float far = smoothstep(9., 13., abs(w.x)); o = vec4(c * (1. - far * .6), 1.);
  }`;

  // ---------- the anime backdrop of a super ----------
  const BLAST_F = /* glsl */`${HEAD}
  in vec2 vQ; out vec4 o; uniform vec3 uA, uB; uniform float uAmt, uTime, uAsp, uMode; uniform sampler2D uNoise; uniform vec2 uMid2;
  void main(){
    vec2 p = (vQ - uMid2) * vec2(uAsp, 1.); float t = floor(uTime * 24.) / 24., v, g;
    if (uMode < .5) { float a = atan(p.y, p.x) / 6.28318, r = length(p); v = texture(uNoise, vec2(a * 1.0, t * 1.7 + r * .02)).r * .6 + texture(uNoise, vec2(a * 3.0 + .3, t * 2.3)).g * .4; v = smoothstep(.50, .62, v + r * .10 - .05); g = exp(-r * 1.1); }
    else { float y = vQ.y; v = texture(uNoise, vec2(vQ.x * .05 - uTime * 2.2, y * .9)).r * .55 + texture(uNoise, vec2(vQ.x * .02 - uTime * 3.6, y * 2.2 + .4)).g * .45; v = smoothstep(.47, .66, v); g = exp(-abs(y) * 1.3); }
    vec3 c = mix(uB * .05, uB * .8, g) + uA * v * (1.6 + g * 1.4); o = vec4(c * uAmt, uAmt);
  }`;

  // ---------- sparks, smoke, rings ----------
  const FX_V = /* glsl */`${HEAD}
  layout(location=0) in vec4 aP; layout(location=1) in vec4 aV; layout(location=2) in vec4 aC; layout(location=3) in vec4 aT; // place+size, stretch+turn, colour, (kind, seed, age, lies flat)
  uniform mat4 uVP; uniform vec3 uRight, uUp, uEye; out vec2 vQ; out vec4 vC, vT;
  void main(){
    vec2 q = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2. - 1.; vec3 p = aP.xyz; float s = aP.w, L = length(aV.xyz);
    if (aT.w > .5) { float c = cos(aV.w), n = sin(aV.w); vec2 r = mat2(c, n, -n, c) * q; p += vec3(r.x, 0., r.y) * s; }
    else if (L > .0001) { vec3 d = aV.xyz / L, e = normalize(cross(d, normalize(uEye - p))); p += d * q.y * max(L, s) + e * q.x * s; }
    else { float c = cos(aV.w), n = sin(aV.w); vec2 r = mat2(c, n, -n, c) * q; p += (uRight * r.x + uUp * r.y) * s; }
    vQ = q; vC = aC; vT = aT; gl_Position = uVP * vec4(p, 1.);
  }`;
  const FX_F = /* glsl */`${HEAD}
  in vec2 vQ; in vec4 vC, vT; out vec4 o; uniform sampler2D uNoise; uniform float uTime;
  void main(){
    float r = length(vQ), a = 0., core = 0.; int k = int(vT.x + .5); float sd = vT.y, age = vT.z;
    if (k == 0) { a = exp(-r * r * 4.5) - .011; core = a * a; }
    else if (k == 1) { float w = 1. - abs(vQ.x), t = vQ.y * .5 + .5; a = pow(max(w, 0.), 2.) * smoothstep(0., .75, t) * smoothstep(1., .86, t); core = a; }
    else if (k == 2 || k == 9) { vec4 n = texture(uNoise, vQ * .16 + vec2(sd, sd * 1.7 - age * .10)), m = texture(uNoise, vQ * .42 + vec2(-sd, age * .22)); float d = r + (n.r - .5) * 1.3 + (m.g - .5) * .55; a = smoothstep(.95 - age * .35, .18 - age * .3, d) * smoothstep(1., .8, r); core = a * a; }
    else if (k == 3) { float w = mix(.20, .03, age), e = abs(r - (1. - w * 1.2)); a = smoothstep(w, 0., e); a *= .6 + .8 * texture(uNoise, vec2(atan(vQ.y, vQ.x) * .32, sd)).r; core = a * .6; }
    else if (k == 4) { float g = atan(vQ.y, vQ.x) / 6.28318 + .5, n = texture(uNoise, vec2(g, sd)).r * .6 + texture(uNoise, vec2(g * 3., sd + .37)).g * .5, e = mix(.12, 1., pow(n, 2.6) * 1.9); a = smoothstep(e, e * .25, r); core = smoothstep(e * .7, 0., r); }
    else if (k == 5) { float y = vQ.y * .5 + .5, j = (texture(uNoise, vec2(y * .30 + sd, floor(uTime * 22.) * .13 + sd)).r - .5) * 1.5 + (texture(uNoise, vec2(y * 1.3, floor(uTime * 22.) * .21 + sd)).g - .5) * .5; j *= smoothstep(0., .12, y) * smoothstep(1., .88, y); float e = abs(vQ.x - j); a = exp(-e * 16.) + exp(-e * 4.) * .16; a *= smoothstep(1., .8, abs(vQ.x)); core = exp(-e * 40.); }
    else if (k == 6) { float g = atan(vQ.y, vQ.x), n = texture(uNoise, vec2(g * .48 + sd, r * .05 + sd)).r, f = abs(fract(g * 1.75 + n * 1.6 + (texture(uNoise, vQ * .33 + sd).g - .5) * .9) - .5); float w = .075 * (1. - r); a = smoothstep(w + .02, w * .3, f) * smoothstep(1., .55, r + (n - .5) * .5); a = max(a, smoothstep(.20, .10, r)); core = a * smoothstep(.9, .1, r) * (1. - age); }
    else if (k == 7) { float g = atan(vQ.y, vQ.x), e = smoothstep(2.1, .2, abs(g)), w = .30 * e; a = smoothstep(w, w * .2, abs(r - .80 + w * .5)) * e; core = smoothstep(w * .5, 0., abs(r - .84)) * e; }
    else if (k == 8 || k == 10) { vec2 q = vQ; q.x += q.y * .35; float c = step(abs(q.x), .72) * step(abs(q.y), .5); a = c; }
    if (a <= .003) discard;
    if (k == 6) { o = vec4(vC.rgb * core * 2. * vC.a, a * .82 * vC.a); return; }
    o = k >= 9 ? vec4(vC.rgb * a * vC.a, a * vC.a) : vec4((vC.rgb * a + (vC.rgb * .5 + .5) * core * (k == 2 ? .35 : 1.2)) * vC.a, 0.);
  }`;
  const RIB_V = /* glsl */`${HEAD}
  layout(location=0) in vec3 aP; layout(location=1) in vec4 aC; layout(location=2) in vec2 aU; uniform mat4 uVP; out vec4 vC; out vec2 vU; void main(){ vC = aC; vU = aU; gl_Position = uVP * vec4(aP, 1.); }`;
  const RIB_F = /* glsl */`${HEAD}
  in vec4 vC; in vec2 vU; out vec4 o; uniform sampler2D uNoise; uniform float uTime;
  void main(){ float n = texture(uNoise, vec2(vU.y * .8, vU.x * .10 + uTime * .15)).r, e = smoothstep(0., .25, vU.y) , lead = smoothstep(.62, 1., vU.y), a = vC.a * e * mix(smoothstep(.36, .66, n), 1., lead); o = vec4(vC.rgb * a * 1.5 + vec3(1.) * lead * vC.a * vC.a * 1.1, 0.); }`;

  // ---------- the picture as a whole ----------
  const FULL_V = /* glsl */`${HEAD}
  out vec2 vU; void main(){ vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); vU = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const DOWN_F = /* glsl */`${HEAD}
  in vec2 vU; out vec4 o; uniform sampler2D uT; uniform vec2 uPx; uniform float uFirst;
  vec3 s(vec2 d){ return min(texture(uT, vU + d * uPx).rgb, vec3(24.)); }
  void main(){ vec3 c = s(vec2(0.)) * .25 + (s(vec2(-1., -1.)) + s(vec2(1., -1.)) + s(vec2(-1., 1.)) + s(vec2(1., 1.))) * .125 + (s(vec2(-2., 0.)) + s(vec2(2., 0.)) + s(vec2(0., -2.)) + s(vec2(0., 2.))) * .0625; if (uFirst > .5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(.85, 2.2, l); } o = vec4(c, 1.); }`;
  const UP_F = /* glsl */`${HEAD}
  in vec2 vU; out vec4 o; uniform sampler2D uT; uniform vec2 uPx; void main(){ vec3 c = texture(uT, vU).rgb * 4.; c += (texture(uT, vU + vec2(-1., 0.) * uPx).rgb + texture(uT, vU + vec2(1., 0.) * uPx).rgb + texture(uT, vU + vec2(0., -1.) * uPx).rgb + texture(uT, vU + vec2(0., 1.) * uPx).rgb) * 2.; c += texture(uT, vU + vec2(-1., -1.) * uPx).rgb + texture(uT, vU + vec2(1., -1.) * uPx).rgb + texture(uT, vU + vec2(-1., 1.) * uPx).rgb + texture(uT, vU + uPx).rgb; o = vec4(c / 16., 1.); }`;
  const POST_F = /* glsl */`${HEAD}
  in vec2 vU; out vec4 o; uniform sampler2D uT, uBloom; uniform vec2 uMid; uniform float uBlur, uCA, uInkF, uWhite, uTime, uAsp, uSat; uniform vec3 uInkC;
  vec3 aces(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
  vec3 pic(vec2 u){ vec2 d = (u - .5) * uCA; return vec3(texture(uT, u + d).r, texture(uT, u).g, texture(uT, u - d).b); }
  void main(){
    vec3 c = pic(vU); if (uBlur > .001) { vec2 d = (uMid - vU) * uBlur; float w = 1.; for (int i = 1; i < 10; i++) { c += pic(vU + d * float(i) / 10.); w += 1.; } c /= w; }
    c += texture(uBloom, vU).rgb * .62; c = aces(c * .92); float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, uSat); c = pow(c, vec3(1. / 2.2)); c = mix(c, c * c * (3. - 2. * c), .28);
    vec2 q = (vU - .5) * vec2(min(uAsp, 1.6) / 1.6 * 1.25, 1.1); c *= 1. - dot(q, q) * .62;
    if (uInkF > .001) { float b = smoothstep(.40, .46, l); c = mix(c, mix(vec3(.02), uInkC, b), uInkF); }
    c = mix(c, vec3(1.), uWhite); c += (fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 60., vec2(12.9898, 78.233))) * 43758.5453) - .5) * .022; o = vec4(c, 1.);
  }`;

  // ---------- helpers ----------
  const make = (cv) => {
    const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null; if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return null; gl.getExtension('OES_texture_float_linear');
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const prog = (v, f, def = '') => {
      const p = gl.createProgram(), D = (s) => def ? s.replace('precision highp float;', def + '\n  precision highp float;') : s, a = sh(gl.VERTEX_SHADER, D(v)), b = sh(gl.FRAGMENT_SHADER, D(f)); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); const U = {}; let units = 0, ready = false; const tex = {};
      const finish = () => { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('shader: ' + (gl.getShaderInfoLog(a) || '') + (gl.getShaderInfoLog(b) || '') + gl.getProgramInfoLog(p)); const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(p, i), nm = u.name.replace('[0]', ''); U[nm] = { l: gl.getUniformLocation(p, u.name), t: u.type, n: u.size }; if (u.type === gl.SAMPLER_2D || u.type === gl.SAMPLER_2D_SHADOW) tex[nm] = units++; } ready = true; };
      const set = (o) => { for (const k in o) { const u = U[k]; if (!u) continue; const v = o[k]; switch (u.t) { case gl.FLOAT: if (u.n > 1) gl.uniform1fv(u.l, v); else gl.uniform1f(u.l, v); break; case gl.FLOAT_VEC2: gl.uniform2fv(u.l, v); break; case gl.FLOAT_VEC3: gl.uniform3fv(u.l, v); break; case gl.FLOAT_VEC4: gl.uniform4fv(u.l, v); break; case gl.FLOAT_MAT4: gl.uniformMatrix4fv(u.l, false, v); break; default: gl.activeTexture(gl.TEXTURE0 + tex[k]); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(u.l, tex[k]); } } };
      return { use(o) { if (!ready) finish(); gl.useProgram(p); if (o) set(o); return this; }, set, check: () => { if (!ready) finish(); } };
    };
    const tex = (w, h, f, o = {}) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); const [i, b, y] = f; if (o.data) gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, b, y, o.data); else if (o.img) { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, i, b, y, o.img); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); } else gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, b, y, null); const m = o.mip; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, m ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); const w2 = o.wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w2); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w2); if (m) gl.generateMipmap(gl.TEXTURE_2D); return t; };
    const HDR = [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT];
    /** A picture to draw into. ms: samples a pixel, depth: with a depth buffer. */
    const target = (w, h, o = {}) => {
      const T = { w, h, fb: gl.createFramebuffer(), tex: tex(w, h, HDR, { mip: o.mip }) }, rb = (fmt, ms) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); if (ms) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, fmt, w, h); else gl.renderbufferStorage(gl.RENDERBUFFER, fmt, w, h); (T.rbs = T.rbs || []).push(r); return r; };
      gl.bindFramebuffer(gl.FRAMEBUFFER, T.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T.tex, 0); if (o.depth && !o.ms) gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb(gl.DEPTH_COMPONENT24));
      if (o.ms) { T.mfb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, T.mfb); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rb(gl.RGBA16F, o.ms)); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb(gl.DEPTH_COMPONENT24, o.ms)); }
      T.ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      T.begin = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, T.mfb || T.fb); gl.viewport(0, 0, w, h); };
      T.end = () => { if (T.mfb) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.mfb); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.fb); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]); } if (o.mip) { gl.bindTexture(gl.TEXTURE_2D, T.tex); gl.generateMipmap(gl.TEXTURE_2D); } };
      T.free = () => { gl.deleteFramebuffer(T.fb); if (T.mfb) gl.deleteFramebuffer(T.mfb); gl.deleteTexture(T.tex); for (const r of T.rbs || []) gl.deleteRenderbuffer(r); }; return T;
    };
    /** A mesh: attribs are [place, size, type, normalised, offset, integer?]; step > 0 counts by instance. */
    const layout = (buf, stride, at, div = 0) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf); for (const [l, n, t, nm, o, int] of at) { gl.enableVertexAttribArray(l); if (int) gl.vertexAttribIPointer(l, n, t, stride, o); else gl.vertexAttribPointer(l, n, t, nm, stride, o); gl.vertexAttribDivisor(l, div); } };
    const buffer = (data, use = gl.STATIC_DRAW, kind = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(kind, b); gl.bufferData(kind, data, use); return b; };
    const BODY = [[0, 3, gl.FLOAT, false, 0], [1, 4, gl.BYTE, true, 12], [2, 4, gl.UNSIGNED_BYTE, true, 16], [3, 4, gl.UNSIGNED_BYTE, true, 20], [4, 4, gl.UNSIGNED_BYTE, false, 24, true], [5, 4, gl.UNSIGNED_BYTE, true, 28]];
    const bodyMesh = (m) => { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); layout(buffer(m.verts), 32, BODY); buffer(m.idx, gl.STATIC_DRAW, gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null); return { vao, count: m.count }; };
    return { gl, prog, tex, target, layout, buffer, bodyMesh, BODY, full: gl.createVertexArray() };
  };
  KR.GL = { make, SRC: { SKIN_V, SKIN_F, INK_F, DEPTH_F, STAGE_V, STAGE_F, CROWD_V, SKY_V, SKY_F, FLOOR_F, BLAST_F, FX_V, FX_F, RIB_V, RIB_F, FULL_V, DOWN_F, UP_F, POST_F } };
})();
