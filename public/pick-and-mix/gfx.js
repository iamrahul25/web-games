// WebGL2 drawing: one instanced batch for every sprite and particle, plus a
// shader that paints the tray, the jam, the icing and the honey as one skin.

const VS = `#version 300 es
layout(location=0) in vec4 aPS;layout(location=1) in vec4 aUV;layout(location=2) in vec4 aC;layout(location=3) in vec4 aM;layout(location=4) in vec2 aR;
uniform vec2 uV;out vec2 vU;out vec2 vL;flat out vec4 vC;flat out vec4 vM;flat out vec4 vB;flat out float vT;
void main(){vec2 q=vec2(gl_VertexID&1,(gl_VertexID>>1)&1);vec2 l=(q*2.-1.)*aPS.zw;float c=cos(aR.x),s=sin(aR.x);vec2 p=aPS.xy+vec2(l.x*c-l.y*s,l.x*s+l.y*c);
gl_Position=vec4(p.x/uV.x*2.-1.,1.-p.y/uV.y*2.,0,1);vU=aUV.xy+q*aUV.zw;vL=q;vC=aC;vM=aM;vB=vec4(aUV.xy,aUV.xy+aUV.zw);vT=aR.y;}`;
// aM: additive, flash, glint position (or -1), blur level
const FS = `#version 300 es
precision mediump float;in vec2 vU;in vec2 vL;flat in vec4 vC;flat in vec4 vM;flat in vec4 vB;flat in float vT;uniform sampler2D uA,uB;out vec4 o;
void main(){vec4 t;if(vT>.5)t=texture(uB,vU);else if(vM.w>0.){t=textureLod(uA,clamp(vU,vB.xy+.004,vB.zw-.004),vM.w);}else t=texture(uA,vU,-.6);
vec3 c=mix(t.rgb*vC.rgb,vec3(t.a),vM.y);if(vM.z>=0.){float d=(vL.x+vL.y)*.5-vM.z*1.5+.25;c+=t.a*exp(-d*d*180.)*.75;}
o=vec4(c*vC.a,t.a*vC.a*(1.-vM.x));}`;
const BVS = `#version 300 es
uniform vec4 uQ;uniform vec2 uV;uniform vec4 uCellRect;out vec2 vP;void main(){vec2 q=vec2(gl_VertexID&1,(gl_VertexID>>1)&1);vec2 p=uQ.xy+q*uQ.zw;gl_Position=vec4(p.x/uV.x*2.-1.,1.-p.y/uV.y*2.,0,1);vP=uCellRect.xy+q*uCellRect.zw;}`;
const BFS = `#version 300 es
precision highp float;in vec2 vP;uniform sampler2D uD;uniform float uPass,uT,uPx,uIcing,uAny;uniform vec3 uTray,uRim,uJam;out vec4 o;
float bx(vec2 p,float b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
vec4 at(ivec2 c){return (c.x<0||c.y<0||c.x>8||c.y>8)?vec4(0):texelFetch(uD,c,0);}
// Squares of the same stuff join into one slab: flat along shared edges, round on free corners.
float slab(vec2 q,float v,vec4 e,vec4 g,float w){if(v<.02)return 9.;if(v<.97)return bx(q,.46*v,.2*v);
 float a=min(e.x>.5?9.:q.x+.5,e.y>.5?9.:.5-q.x),b=min(e.z>.5?9.:q.y+.5,e.w>.5?9.:.5-q.y);float d=(a<8.&&b<8.)?sm(a,b,.30):min(a,b);
 if(e.x>.5&&e.z>.5&&g.x<.5)d=min(d,length(q+.5));if(e.y>.5&&e.z>.5&&g.y<.5)d=min(d,length(q-vec2(.5,-.5)));if(e.x>.5&&e.w>.5&&g.z<.5)d=min(d,length(q-vec2(-.5,.5)));if(e.y>.5&&e.w>.5&&g.w<.5)d=min(d,length(q-.5));return -min(d,.5)+.03+w;}
vec3 goo(vec2 p){ivec2 c=ivec2(floor(p));vec2 q=p-vec2(c)-.5;vec4 v=at(c),l=at(c+ivec2(-1,0)),r=at(c+ivec2(1,0)),u=at(c+ivec2(0,-1)),d=at(c+ivec2(0,1)),a=at(c+ivec2(-1,-1)),b=at(c+ivec2(1,-1)),f=at(c+ivec2(-1,1)),g=at(c+ivec2(1,1));float w=.012*sin(p.x*5.+uT*1.2)*sin(p.y*4.6-uT*.9);
 return vec3(slab(q,min(v.g*2.,1.),vec4(l.g,r.g,u.g,d.g)*2.,vec4(a.g,b.g,f.g,g.g)*2.,w),slab(q,clamp(v.g*2.-1.,0.,1.),vec4(l.g,r.g,u.g,d.g)*2.-1.,vec4(a.g,b.g,f.g,g.g)*2.-1.,.05-w),slab(q,v.b,vec4(l.b,r.b,u.b,d.b),vec4(a.b,b.b,f.b,g.b),w));}
vec4 skin(float d,float dx,float dy,vec3 c,vec3 deep,float al){ // a wet, rounded surface from a distance field
 float e=.10;float t=clamp(1.+d/e,0.,1.);float sl=t>0.&&d<0.?t/sqrt(max(1.-t*t*.96,.05)):0.;vec3 n=normalize(vec3(vec2(dx,dy)*sl,1.));float l=dot(n,normalize(vec3(-.45,-.65,.62)));
 float sp=pow(max(dot(reflect(vec3(0,0,-1),n),normalize(vec3(-.45,-.65,.62))),0.),18.);vec3 k=mix(deep,c,clamp(l*1.1+.05,0.,1.));k+=sp*.75+smoothstep(-.03,-.0,d)*.10;float m=smoothstep(uPx,-uPx,d);return vec4(k*al*m,al*m);}
void main(){vec2 p=vP;o=vec4(0);
 if(uPass<.5){ivec2 c=ivec2(floor(p));float d=9.,sh=9.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){ivec2 k=c+ivec2(i,j);if(at(k).r>.5)d=min(d,bx(p-vec2(k)-.5,.5,.0));vec2 ps=p-vec2(0.,.12);ivec2 cs=ivec2(floor(ps))+ivec2(i,j);if(at(cs).r>.5)sh=min(sh,bx(ps-vec2(cs)-.5,.5,.0));}
  float ap=at(c).a;d-=.13;float shade=.30*smoothstep(.62,.0,sh);o=vec4(0,0,0,shade);
  float m=smoothstep(uPx,-uPx,d);if(m>0.){vec2 g=vec2(dFdx(d),-dFdy(d));float gl=length(g);g=gl>0.?g/gl:vec2(0);float rim=smoothstep(-.085,-.06,d);
   vec3 col=uTray;float al=.93;if(at(c).r>.5){vec2 q=fract(p)-.5;float i=bx(q,.465,.12);float ck=mod(float(c.x+c.y),2.);col=mix(col,uTray*(1.16+.22*ck)+.03,smoothstep(uPx,-uPx,i));col+=.05*smoothstep(.03,.0,abs(i+.012))*smoothstep(-.2,.45,q.y);col*=1.-.25*smoothstep(.10,.0,abs(i))*smoothstep(.1,-.45,q.y);}
   vec3 rc=uRim*(.84-.20*g.y-.10*g.x);rc+=.22*smoothstep(.02,.0,abs(d+.040))*max(-g.y+.2,0.);col=mix(col,rc,rim);al=mix(al,1.,rim);vec4 t=vec4(col*al,al);o=mix(o,t,m);}
  return;}
 if(uAny<.5)return;
 float e=.012;vec3 d=goo(p),x=(goo(p+vec2(e,0))-d)/e,y=(goo(p+vec2(0,e))-d)/e;
 if(d.x<uPx){vec4 s=uIcing>.5?skin(d.x,x.x,y.x,vec3(.93,.97,1.),vec3(.60,.76,.92),.80):skin(d.x,x.x,y.x,uJam,uJam*.42,.70);o=s+o*(1.-s.a);}
 if(d.y<uPx){vec4 s=uIcing>.5?skin(d.y,x.y,y.y,vec3(1.,.98,.99),vec3(.74,.82,.95),.92):skin(d.y,x.y,y.y,uJam*.62,uJam*.20,.90);o=s+o*(1.-s.a);}
 if(d.z<uPx){vec4 s=skin(d.z,x.z,y.z,vec3(1.,.69,.12),vec3(.74,.33,.02),.80);o=s+o*(1.-s.a);}
}`;

const F = 18, MAX = 6000;
export class Gfx {
  constructor(canvas) {
    this.cv = canvas; const gl = this.gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('This browser has no WebGL 2');
    this.buf = new Float32Array(MAX * F); this.n = 0; this.w = this.h = 1; this.init();
  }
  prog(v, f) { const gl = this.gl, p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); } gl.linkProgram(p); const u = {}; const k = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < k; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u }; }
  init() {
    const gl = this.gl; this.sp = this.prog(VS, FS); this.bp = this.prog(BVS, BFS);
    this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao); this.vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.bufferData(gl.ARRAY_BUFFER, this.buf.byteLength, gl.DYNAMIC_DRAW);
    [[0, 4, 0], [1, 4, 4], [2, 4, 8], [3, 4, 12], [4, 2, 16]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, F * 4, o * 4); gl.vertexAttribDivisor(i, 1); });
    this.none = gl.createVertexArray(); gl.bindVertexArray(null);
    this.data = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.data); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 9, 9, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); this.wrap(gl.NEAREST, gl.NEAREST);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); if (this.img) this.textures(this.img, this.img2);
  }
  wrap(min, mag) { const gl = this.gl; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
  textures(atlas, ui) {
    const gl = this.gl; this.img = atlas; this.img2 = ui; gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    this.tA = this.up(atlas); this.tB = this.up(ui); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  }
  up(img) { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); this.wrap(gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR); return t; }
  size(w, h, dpr) { this.w = w; this.h = h; const W = Math.round(w * dpr), H = Math.round(h * dpr); if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; } this.gl.viewport(0, 0, W, H); this.dpr = dpr; }
  clear() { const gl = this.gl; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); this.n = 0; }
  // slot: index into the 8x8 sheet, or [u, v, w, h] on the canvas-made sheet
  add(slot, x, y, hw, hh, rot, r, g, b, a, add = 0, flash = 0, glint = -1, blur = 0) {
    if (this.n >= MAX || a <= .003) return; const B = this.buf; let i = this.n++ * F;
    B[i++] = x; B[i++] = y; B[i++] = hw; B[i++] = hh;
    if (typeof slot === 'number') { B[i++] = (slot & 7) * .125 + .0008; B[i++] = (slot >> 3) * .125 + .0008; B[i++] = .1234; B[i++] = .1234; } else { B[i++] = slot[0]; B[i++] = slot[1]; B[i++] = slot[2]; B[i++] = slot[3]; }
    B[i++] = r; B[i++] = g; B[i++] = b; B[i++] = a; B[i++] = add; B[i++] = flash; B[i++] = glint; B[i++] = blur; B[i++] = rot; B[i] = typeof slot === 'number' ? 0 : 1;
  }
  flush() {
    if (!this.n) return; const gl = this.gl; gl.useProgram(this.sp.p); gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.buf, 0, this.n * F);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tA); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.tB); gl.uniform1i(this.sp.u.uA, 0); gl.uniform1i(this.sp.u.uB, 1); gl.uniform2f(this.sp.u.uV, this.w, this.h);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.n); this.n = 0;
  }
  skin(pass, bytes, ox, oy, cell, t, o) {
    this.flush(); const gl = this.gl, u = this.bp.u; gl.useProgram(this.bp.p); gl.bindVertexArray(this.none); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.data); if (bytes) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 9, 9, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    const m = pass ? .2 : .8; gl.uniform1i(u.uD, 0); gl.uniform4f(u.uQ, ox - m * cell, oy - m * cell, (9 + 2 * m) * cell, (9 + 2 * m) * cell); gl.uniform4f(u.uCellRect, -m, -m, 9 + 2 * m, 9 + 2 * m); gl.uniform2f(u.uV, this.w, this.h);
    gl.uniform1f(u.uPass, pass); gl.uniform1f(u.uT, t); gl.uniform1f(u.uPx, .75 / (cell * this.dpr)); gl.uniform1f(u.uIcing, o.icing ? 1 : 0); gl.uniform1f(u.uAny, o.any ? 1 : 0); gl.uniform3fv(u.uTray, o.tray); gl.uniform3fv(u.uRim, o.rim); gl.uniform3fv(u.uJam, o.jam);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}
