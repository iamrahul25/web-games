/*
 * Corner Pocket: the balls, drawn with WebGL. Every ball is a real sphere worked out pixel by pixel: its number turns
 * with the roll, the three lamps over the table shine in its polish, and it mirrors the cloth and the balls beside it.
 * The shadows are soft because the lamps are wide. Coordinates are those of physics.js (cm, y up).
 */
(function () {
  'use strict';
  const R = window.PoolPhysics.R;
  const IVORY = [0.94, 0.91, 0.83];
  const COLOURS = [IVORY, [0.98, 0.72, 0.03], [0.03, 0.17, 0.62], [0.84, 0.05, 0.04], [0.27, 0.08, 0.47], [0.96, 0.33, 0.02], [0.01, 0.36, 0.17], [0.42, 0.03, 0.06], [0.025, 0.025, 0.03]];
  const colour = (id) => COLOURS[id > 8 ? id - 8 : id];

  const VERT = `
attribute vec2 a; uniform vec2 uMid; uniform float uExt; uniform vec4 uView; varying vec2 vP;
void main(){ vP=a*uExt; vec2 w=uMid+vP; gl_Position=vec4(w*uView.xy+uView.zw,0.,1.); }`;
  const COMMON = `
precision highp float; varying vec2 vP;
const float R=${R.toFixed(3)}; const float LH=64.;
uniform vec3 uBalls[16]; uniform vec3 uCloth; uniform vec3 uC;
vec3 lampAt(int i){ return vec3(float(i-1)*64.,0.,LH); }`;
  const SHADOW = `${COMMON}
void main(){
  vec3 q=vec3(uC.xy+vP,-R); float dark=1.;
  for(int i=0;i<3;i++){
    vec3 l=lampAt(i), d=l-q; float len=length(d); d/=len;
    vec3 c=uC-q; float t=dot(c,d); float m=length(c-d*t);
    float pen=.35+max(t,0.)*.3;
    float s=1.-smoothstep(R-pen,R+pen,m);
    float near=1./(1.+dot(q.xy-l.xy,q.xy-l.xy)*.0004);
    dark*=1.-s*.36*near;
  }
  float d2=dot(vP,vP)+R*R; float ao=R*R*R/(d2*sqrt(d2));
  dark*=1.-ao*.62;
  float up=clamp(1.+uC.z/R,0.,1.); float edge=1.-smoothstep(R*2.6,R*3.4,length(vP));
  vec2 over=abs(q.xy)-vec2(100.,50.); float rail=max(over.x,over.y);
  float a=(1.-dark)*up*edge*(uCloth.r<0.?1.:mix(1.,.3,smoothstep(0.,.5,rail)));
  gl_FragColor=vec4(0.,0.,0.,a);
}`;
  const BALL = `${COMMON}
uniform mat3 uM; uniform vec4 uTurn; uniform float uId; uniform vec3 uClip; uniform float uPx; uniform vec3 uCols[16]; uniform sampler2D uNum; uniform float uSelf; uniform float uDim; uniform vec3 uOwn;
vec3 paint(vec3 l, float w){
  vec3 ivory=vec3(${IVORY.map((v) => v.toFixed(3)).join()});
  if(uId<.5){
    float m=max(max(abs(l.x),abs(l.y)),abs(l.z));
    return mix(ivory,vec3(.78,.05,.05),smoothstep(.978-w*.25,.978+w*.25,m));
  }
  float n=uId; vec3 c=uOwn;
  if(n>8.5) c=mix(c,ivory,smoothstep(.56-w,.56+w,abs(l.y)));
  float r=length(l.xy); float disc=(1.-smoothstep(.5-w,.5+w,r))*step(.2,abs(l.z));
  if(disc>0.){
    vec2 q=l.xy/.5; if(l.z<0.) q.x=-q.x;
    vec2 cell=vec2(mod(n,4.),3.-floor(n/4.));
    float ink=texture2D(uNum,(cell+clamp(q*.5+.5,.02,.98))/4.).r;
    c=mix(c,mix(ivory*1.02,vec3(.03),ink),disc);
  }
  return c;
}
vec3 spin(vec3 v, vec3 k, float a){ float c=cos(a),s=sin(a); return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c); }
float lit(vec2 q){ float s=0.; for(int i=0;i<3;i++){ vec2 d=q-lampAt(i).xy; s+=1./(1.+dot(d,d)*.0005); } return s*.62; }
vec3 world(vec3 o, vec3 d){
  vec3 c;
  if(d.z>.02){
    // a ball shrinks what it mirrors; the lamps hang lower here, so they show as a clear, soft window of light
    vec2 q=o.xy+d.xy*((24.-o.z)/d.z); c=vec3(.035,.032,.04)+vec3(.05,.045,.04)*d.z;
    for(int i=0;i<3;i++){
      vec2 b=abs(q-vec2(lampAt(i).x*.8,10.))-vec2(17.,8.); float e=length(max(b,0.))+min(max(b.x,b.y),0.);
      c+=vec3(1.,.96,.88)*(15.*(1.-smoothstep(-2.5,3.,e))+1.4*exp(-max(e,0.)*.11));
    }
  } else {
    float t=(o.z+R)/max(-d.z,.02); vec2 q=o.xy+d.xy*min(t,400.);
    vec2 over=abs(q)-vec2(100.,50.);
    c=mix(abs(uCloth)*lit(q)*.8,vec3(.11,.05,.025),smoothstep(0.,3.,max(over.x,over.y)));
    vec2 k=q-uC.xy; c*=1.-.75*exp(-dot(k,k)/(R*R*1.6));
  }
  float best=1e5;
  for(int i=0;i<16;i++){
    if(abs(float(i)-uSelf)<.5) continue;
    vec3 b=uBalls[i]; if(b.z<-4.) continue;
    vec3 m=o-b; float h=dot(m,d); float g=dot(m,m)-R*R; float q=h*h-g;
    if(h<0.&&q>0.){ float t=-h-sqrt(q); if(t>0.&&t<best){ best=t; vec3 n=(m+d*t)/R; c=uCols[i]*(.16+.75*max(n.z,0.))+vec3(1.)*pow(max(n.z,0.),60.)*.7; } }
  }
  return c;
}
void main(){
  vec2 p=vP/R; float r=length(p); float w=uPx/R;
  float cover=1.-smoothstep(1.-w*.9,1.+w*.6,r);
  if(cover<=0.) discard;
  if(uClip.z>0.) cover*=1.-smoothstep(uClip.z-uPx,uClip.z+uPx,length(uC.xy+vP-uClip.xy));
  if(r>.999) p*=.999/r;
  vec3 n=vec3(p,sqrt(max(0.,1.-dot(p,p)))); vec3 o=uC+n*R;
  float e=w*.75/max(n.z,.22);
  vec3 alb=vec3(0.);
  if(uTurn.w>.06){ for(int i=0;i<7;i++) alb+=paint(uM*spin(n,uTurn.xyz,uTurn.w*(float(i)/6.-.5)),e); alb/=7.; }
  else alb=paint(uM*n,e);
  alb*=alb*.35+.65;
  float dif=0.;
  for(int i=0;i<3;i++){ vec3 l=lampAt(i)-o; float d2=dot(l,l); dif+=max(0.,dot(n,l)/sqrt(d2)*.8+.2)*(4600./(d2+700.)); }
  float shade=1.;
  for(int i=0;i<16;i++){
    if(abs(float(i)-uSelf)<.5) continue;
    vec3 d=uBalls[i]-o; if(uBalls[i].z<-4.) continue;
    float d2=dot(d,d); shade*=1.-clamp(R*R*max(0.,dot(n,d)/sqrt(d2)+.1)/d2,0.,.85);
  }
  float floorSee=.5-.5*n.z;
  vec3 light=vec3(1.,.96,.9)*dif*.8*mix(.42,1.,smoothstep(0.,.75,n.z))+vec3(.1,.1,.12)+abs(uCloth)*floorSee*1.1*lit(uC.xy);
  vec3 col=alb*light*shade;
  vec3 d=vec3(2.*n.z*n.xy,2.*n.z*n.z-1.);
  float f=.042+.62*pow(1.-n.z,4.5);
  col=col*(1.-f*.7)+world(o,d)*f*mix(.45,1.,shade);
  col*=uDim*clamp(1.+uC.z*.085,0.,1.);
  col=col*(1.+col*.12)/(1.+col*.32);
  col=pow(clamp(col,0.,1.),vec3(.4545));
  gl_FragColor=vec4(col*cover,cover);
}`;

  /** The numbers, sixteen to a sheet. */
  function sheet() {
    const c = document.createElement('canvas'), S = 256;
    c.width = c.height = S * 4;
    const x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    for (let n = 1; n < 16; n++) {
      const cx = (n % 4) * S + S / 2, cy = Math.floor(n / 4) * S + S / 2;
      x.font = `700 ${n > 9 ? 150 : 176}px Arial, Helvetica, sans-serif`;
      const m = x.measureText(n), h = m.actualBoundingBoxAscent;
      x.fillText(n, cx, cy + h / 2 - (n === 6 || n === 9 ? 9 : 0));
      if (n === 6 || n === 9) x.fillRect(cx - 42, cy + h / 2 + 6, 84, 14);
    }
    return c;
  }

  /** A painter for one canvas, or null when the browser has no WebGL. */
  function painter(canvas) {
    const opts = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: false };
    const gl = canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts);
    if (!gl) return null;
    let ball, shadow;
    function program(fs) {
      const p = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, fs]]) {
        const s = gl.createShader(type);
        gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
      }
      gl.bindAttribLocation(p, 0, 'a');
      gl.linkProgram(p);
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
      for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name.replace('[0]', '')] = gl.getUniformLocation(p, name); }
      return { p, u };
    }
    function init() {
      ball = program(BALL); shadow = program(SHADOW);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, sheet());
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      const an = gl.getExtension('EXT_texture_filter_anisotropic');
      if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }
    init();
    canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
    canvas.addEventListener('webglcontextrestored', () => { init(); canvas.dispatchEvent(new Event('redraw')); });
    const pos = new Float32Array(48);

    /**
     * view: { w, h: canvas size in px, scale: px per cm, x, y: px of the table's middle }, all in canvas pixels.
     * groups: [{ balls: [{ id, x, y, z, m, wx, wy, wz, clip }], cloth: [r, g, b], flat: no shadow on rails, dim }]
     */
    function draw(view, groups) {
      gl.viewport(0, 0, view.w, view.h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (gl.isContextLost()) return;
      const v = [(2 * view.scale) / view.w, (2 * view.scale) / view.h, (2 * view.x) / view.w - 1, 1 - (2 * view.y) / view.h];
      for (const g of groups) {
        if (!g.balls.length) continue;
        const cloth = g.flat ? g.cloth.map((c) => -c) : g.cloth;
        pos.fill(-99);
        g.balls.slice(0, 16).forEach((b, i) => { pos[i * 3] = b.x; pos[i * 3 + 1] = b.y; pos[i * 3 + 2] = b.z; });
        const cols = new Float32Array(48);
        g.balls.slice(0, 16).forEach((b, i) => cols.set(colour(b.id), i * 3));
        for (const k of [shadow, ball]) {
          gl.useProgram(k.p);
          gl.uniform4fv(k.u.uView, v);
          gl.uniform3fv(k.u.uCloth, cloth);
          if (k.u.uBalls) gl.uniform3fv(k.u.uBalls, pos);
        }
        gl.useProgram(shadow.p);
        if (!g.bare) for (const b of g.balls) {
          if (b.z < -R) continue;
          gl.uniform2f(shadow.u.uMid, b.x, b.y);
          gl.uniform1f(shadow.u.uExt, R * 3.4);
          gl.uniform3f(shadow.u.uC, b.x, b.y, b.z);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        gl.useProgram(ball.p);
        gl.uniform1f(ball.u.uPx, 1 / view.scale);
        gl.uniform3fv(ball.u.uCols, cols);
        gl.uniform1f(ball.u.uDim, g.dim || 1);
        g.balls.forEach((b, i) => {
          if (i > 15) return;
          const w = Math.hypot(b.wx || 0, b.wy || 0, b.wz || 0), a = Math.min(1.6, w * 0.013);
          gl.uniform3fv(ball.u.uOwn, colour(b.id));
          gl.uniform2f(ball.u.uMid, b.x, b.y);
          gl.uniform1f(ball.u.uExt, R + 1.5 / view.scale);
          gl.uniform3f(ball.u.uC, b.x, b.y, b.z);
          gl.uniformMatrix3fv(ball.u.uM, false, b.m);
          gl.uniform4f(ball.u.uTurn, w ? b.wx / w : 0, w ? b.wy / w : 0, w ? b.wz / w : 1, a);
          gl.uniform1f(ball.u.uId, b.id);
          gl.uniform1f(ball.u.uSelf, i);
          const c = b.clip;
          gl.uniform3f(ball.u.uClip, c ? c.x : 0, c ? c.y : 0, c ? c.r : 0);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        });
      }
    }
    return { draw, gl };
  }

  // ---------- which way up ----------
  const spinOf = (ax, ay, az, a) => {
    const l = Math.hypot(ax, ay, az) || 1, x = ax / l, y = ay / l, z = az / l, c = Math.cos(a), s = Math.sin(a), t = 1 - c;
    return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c];
  };
  const FACE = spinOf(1, -0.6, 0, 0.35); // the number towards the player, tipped a little
  /** A ball dropped on the table any way up, but with a good chance to see its number. */
  const anyWay = () => spinOf(Math.random() - 0.5, Math.random() - 0.5, (Math.random() - 0.5) * 0.5, Math.random() * 1.1);

  /** Pictures of all sixteen balls for the page, number to the front. */
  function icons(size = 96) {
    const c = document.createElement('canvas');
    c.width = size * 16; c.height = size;
    const p = painter(c), out = [];
    if (!p) return out;
    const scale = (size * 0.47) / R, cut = document.createElement('canvas');
    cut.width = cut.height = size;
    const x = cut.getContext('2d');
    for (let id = 0; id < 16; id++) {
      p.draw({ w: c.width, h: size, scale, x: size / 2, y: size / 2 }, [{ balls: [{ id, x: 0, y: 0, z: 0, m: FACE }], cloth: [0.1, 0.1, 0.12], bare: true }]);
      x.clearRect(0, 0, size, size);
      x.drawImage(c, 0, 0);
      out.push(cut.toDataURL());
    }
    p.gl.getExtension('WEBGL_lose_context')?.loseContext();
    return out;
  }

  window.PoolBalls = { painter, icons, anyWay, FACE, colour, spinOf };
})();
