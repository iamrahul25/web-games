// Jelly surface: every color is rasterized into its own channel, blurred, and the
// result is read as one liquid field. Same colors therefore flow into each other,
// corners round off, and different colors meet in a tight dark seam.
'use strict';
const COL=['#ec1f49','#ff8a14','#27bfe0','#6fd02a'],DARK=['#4d0014','#5c2600','#033a4a','#1c4204'];
const THEMES=[['#5a1230','#2a0a1c','#f5b02e'],['#143f5c','#0a1c30','#ff7a5c'],['#5c3410','#2c1508','#35b8a8'],['#1d4a2a','#0a2115','#f5b02e'],['#4a1c60','#210a30','#ff86b8'],['#5e1420','#280709','#4fb6e8']];
const $=i=>document.getElementById(i),glc=$('gl'),fr=$('frame'),fx=$('fx'),st=$('stage'),F=fx.getContext('2d');
const MX=.95,MT=1.5,MB=1.05,RES=56;
let gl=null,G=null,U=0,DPR=1,OX=0,OY=0,themeN=0;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const V0=`#version 300 es
in vec3 a;uniform vec2 sz;out vec4 c;void main(){c=vec4(equal(vec4(0,1,2,3),vec4(a.z)));gl_Position=vec4(a.xy/sz*2.-1.,0,1);}`;
const F0=`#version 300 es
precision mediump float;in vec4 c;out vec4 o;void main(){o=c;}`;
const V1=`#version 300 es
in vec3 a;out vec2 v;void main(){v=a.xy*.5+.5;gl_Position=vec4(a.xy,0,1);}`;
const F1=`#version 300 es
precision highp float;in vec2 v;uniform sampler2D t;uniform vec2 d;out vec4 o;void main(){vec4 s=vec4(0);float w=0.;for(int i=-6;i<=6;i++){float x=float(i)/6.,g=exp(-x*x*3.2);s+=texture(t,v+d*x)*g;w+=g;}o=s/w;}`;
const F2=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D fld,wide;uniform vec2 sz;uniform vec3 pal[4],w0,w1;uniform vec4 beam;uniform float tm;
vec4 f(vec2 c){return texture(fld,c/sz);}
float hsh(float n){return fract(sin(n*91.7)*4375.5);}
vec3 bg(vec2 c){float y=c.y/sz.y;vec3 w=mix(w0*.82,w1*.55,smoothstep(.0,.75,y));w+=w0*.5*exp(-length((c-vec2(sz.x*.5,-1.))/vec2(6.,5.)));
 for(int i=0;i<13;i++){float k=float(i);vec2 p=vec2(hsh(k+1.)*sz.x,mod(hsh(k+7.)*sz.y-tm*(.05+.1*hsh(k+3.)),sz.y));float r=.13+.24*hsh(k+5.);vec2 q=c-p;float d=length(q);float m=smoothstep(r,r-.04,d);w+=m*(pal[i%4]*.10+.10*smoothstep(r*.45,0.,length(q+vec2(r*.35))));}
 for(int i=0;i<4;i++){float k=float(i);vec2 p=vec2(sz.x*(.2+.62*hsh(k+2.6)),sz.y*(.17+.17*k));vec2 q=(c-p)*vec2(1.5,1.);float d=length(q),p2=.75+.25*sin(tm*1.7+k*2.);w+=vec3(1.,.72,.42)*(smoothstep(.2,.1,d)*.8+exp(-d*2.4)*.16)*p2;}
 float b=smoothstep(beam.x-.04,beam.x+.04,c.x)*smoothstep(beam.y+.04,beam.y-.04,c.x)*step(beam.z,c.y);w+=pal[int(beam.w)]*.085*b*(1.-.6*(c.y-beam.z)/(sz.y-beam.z));
 float e=min(c.x,sz.x-c.x);w*=1.-.35*exp(-e*2.2);return w;}
void main(){vec2 c=vec2(v.x,1.-v.y)*sz;float e=.05;vec4 s=f(c),u=f(c-vec2(0,e)),d=f(c+vec2(0,e)),l=f(c-vec2(e,0)),r=f(c+vec2(e,0));
 vec4 one=vec4(1);float sum=dot(s,one),mx=max(max(s.x,s.y),max(s.z,s.w));vec4 win=vec4(greaterThanEqual(s,vec4(mx-1e-5)));win/=max(1.,dot(win,one));
 vec3 a=pal[0]*win.x+pal[1]*win.y+pal[2]*win.z+pal[3]*win.w;
 vec4 W4=texture(wide,c/sz),Ws=texture(wide,(c-vec2(-.05,-.28))/sz);
 vec3 glow=pal[0]*W4.x+pal[1]*W4.y+pal[2]*W4.z+pal[3]*W4.w;
 vec3 back=bg(c)*(1.-.45*min(1.,dot(Ws,one)))+glow*.17;
 float aa=max(fwidth(sum),.012),cov=smoothstep(.5-aa,.5+aa,sum);
 vec2 g=vec2(dot(r-l,one),dot(d-u,one))/(2.*e),gw=vec2(dot(r-l,win),dot(d-u,win))/(2.*e);
 float ws=dot(W4,win);vec2 gd=vec2(dot(texture(wide,(c+vec2(.12,0))/sz)-texture(wide,(c-vec2(.12,0))/sz),win),dot(texture(wide,(c+vec2(0,.12))/sz)-texture(wide,(c-vec2(0,.12))/sz),win))/.24;
 vec3 n=normalize(vec3(-(g*.42+gw*.13+gd*.34),1.));
 float edge=1.-smoothstep(.5,.93,sum),top=c.y/sz.y;
 vec3 deep=a*a*(1.3-.3*a);vec3 body=mix(a,deep,.42*smoothstep(.35,1.,ws));
 float up=dot(n.xy,normalize(vec2(-.35,-1.)));
 body*=1.+.38*up;body+=a*.55*pow(max(-up,0.),1.5);
 body=mix(body,bg(c+n.xy*1.1)*(a+.25)*1.6+a*.35,.20);
 body=mix(body,a*.62+vec3(.40,.37,.36),edge*.62);
 body*=mix(1.22,.94,smoothstep(0.,.6,top));
 float sm=(2.*mx-sum)/max(sum,.01);body*=mix(.34,1.,smoothstep(.0,.36,sm+edge*.25));
 vec3 q=reflect(vec3(0,0,-1),n);vec2 h=q.xy-vec2(-.26,-.62);
 float box=smoothstep(.2,.1,abs(dot(h,vec2(.38,.92))))*smoothstep(.42,.2,abs(dot(h,vec2(.92,-.38))));
 float soft=pow(max(dot(n,normalize(vec3(-.25,-.55,1.))),0.),30.);
 body+=vec3(1.,.96,.92)*(box*.62+soft*.13)+vec3(1.,.8,.6)*smoothstep(.16,.04,length(q.xy-vec2(.45,.66)))*.22;
 o=vec4(mix(back,clamp(body,0.,1.),cov),1);}`;
const VMAX=CQ*6+30000,VB=new Float32Array(VMAX*3);
function initGL(){
 gl=glc.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return;
 const fl=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float');
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
 const prog=(vs,fs)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)-1;i>=0;i--){const n=gl.getActiveUniform(p,i).name.replace('[0]','');u[n]=gl.getUniformLocation(p,n)}return{p,u}};
 G={m:prog(V0,F0),b:prog(V1,F1),l:prog(V1,F2),dyn:gl.createBuffer(),full:gl.createBuffer(),fb:[]};
 gl.bindBuffer(gl.ARRAY_BUFFER,G.dyn);gl.bufferData(gl.ARRAY_BUFFER,VB.byteLength,gl.DYNAMIC_DRAW);
 gl.bindBuffer(gl.ARRAY_BUFFER,G.full);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);
 for(const k of [1,2,2,4,4]){const t=gl.createTexture(),b=gl.createFramebuffer(),w=W*RES/k,h=H*RES/k;gl.bindTexture(gl.TEXTURE_2D,t);
  if(fl)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  for(const [a,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,v);
  gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);G.fb.push({t,b,w,h})}
}
try{initGL()}catch(e){console.error(e);gl=null}
glc.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null});
glc.addEventListener('webglcontextrestored',()=>{try{initGL()}catch(e){gl=null}});

function resize(){
 const narrow=matchMedia('(max-aspect-ratio:1/1)').matches,vh=innerHeight,vw=innerWidth,sides=document.querySelectorAll('.side');
 let used=16;if(narrow){used=26;for(const s of sides)used+=s.offsetHeight}
 U=Math.max(12,Math.min((vh-used)/(H+MT+MB),(narrow?vw-8:vw-(vh<=560?300:400))/(W+2*MX)));
 const jar=$('jar');jar.style.width=U*(W+2*MX)+'px';jar.style.height=U*(H+MT+MB)+'px';
 const well=$('well').style;well.left=U*MX+'px';well.top=U*MT+'px';well.width=U*W+'px';well.height=U*H+'px';
 for(const s of sides)s.style.width=narrow?Math.min(vw-20,Math.max(U*(W+2*MX),330))+'px':'';
 DPR=Math.min(devicePixelRatio||1,2);glc.width=Math.round(U*W*DPR);glc.height=Math.round(U*H*DPR);
 fr.width=Math.round(U*(W+2*MX)*DPR);fr.height=Math.round(U*(H+MT+MB)*DPR);fx.width=st.width=Math.round(vw*DPR);fx.height=st.height=Math.round(vh*DPR);
 const r=$('well').getBoundingClientRect();OX=r.left;OY=r.top;drawStage();
}
const ball=(c,x,y,r,col,ry=r)=>{c.save();c.translate(x,y);c.scale(1,ry/r);const g=c.createRadialGradient(-r*.35,-r*.4,r*.05,0,0,r);g.addColorStop(0,`color-mix(in srgb,${col},#fff 65%)`);g.addColorStop(.35,col);g.addColorStop(1,`color-mix(in srgb,${col},#200 42%)`);c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.restore()};
// A glass jam jar: thick see-through walls, heavy base, ridged screw lid.
function drawFrame(){
 const c=fr.getContext('2d'),k=U*DPR,lid=THEMES[themeN%THEMES.length][2],mix=(p,q)=>`color-mix(in srgb,${lid},${p} ${q}%)`;c.setTransform(k,0,0,k,MX*k,MT*k);c.clearRect(-9,-9,99,99);
 const glass=new Path2D;glass.moveTo(-.5,-.3);glass.lineTo(W+.5,-.3);glass.lineTo(W+.5,H-.2);glass.bezierCurveTo(W+.5,H+.55,W+.25,H+.8,W-.6,H+.8);glass.lineTo(.6,H+.8);glass.bezierCurveTo(-.25,H+.8,-.5,H+.55,-.5,H-.2);glass.closePath();
 const wall=new Path2D(glass);wall.rect(0,-.3,W,H+.3);
 let g=c.createLinearGradient(-.5,0,W+.5,0);[[0,'#ffe9dcb0'],[.012,'#ffe9dc3a'],[.03,'#ffe9dc22'],[.043,'#ffe9dc70'],[.05,'#ffe9dc30'],[.5,'#ffe9dc26'],[.95,'#ffe9dc30'],[.957,'#ffe9dc60'],[.97,'#ffe9dc1e'],[.988,'#ffe9dc34'],[1,'#ffe9dca0']].forEach(a=>g.addColorStop(...a));c.fillStyle=g;c.fill(wall,'evenodd');
 // base: light pooling in thick glass
 c.save();c.clip(wall,'evenodd');g=c.createLinearGradient(0,H,0,H+.8);g.addColorStop(0,'#ffe9dc18');g.addColorStop(.3,'#ffe9dc66');g.addColorStop(.6,'#ffe9dc14');g.addColorStop(1,'#ffd2ac8c');c.fillStyle=g;c.fillRect(-.5,H,W+1,.8);
 c.fillStyle='#fff3e6b8';for(const [x,w] of [[.7,1.9],[3.1,.5],[W-2.3,1.5]]){c.beginPath();c.roundRect(x,H+.3,w,.13,.07);c.fill()}c.restore();
 c.lineJoin='round';c.strokeStyle='#ffe9dc8c';c.lineWidth=.06;c.stroke(glass);c.lineWidth=.045;c.strokeStyle='#ffe9dc4d';c.strokeRect(0,-.5,W,H+.5);
 // reflections sliding down the front of the glass, over the jelly
 g=c.createLinearGradient(0,.8,0,H-3);g.addColorStop(0,'#ffffff5c');g.addColorStop(.6,'#ffffff26');g.addColorStop(1,'#fff0');c.fillStyle=g;c.beginPath();c.roundRect(.32,.8,.2,H-4,.1);c.fill();c.beginPath();c.roundRect(.64,.8,.07,H-7,.035);c.fill();c.fillStyle='#ffffff30';c.beginPath();c.roundRect(W-.4,H-6,.1,4.6,.05);c.fill();
 // lid
 c.save();c.shadowColor='#0009';c.shadowBlur=.25*k;c.shadowOffsetY=.12*k;c.fillStyle=lid;const L=new Path2D;L.roundRect(-.72,-1.36,W+1.44,1.3,[.42,.42,.16,.16]);c.fill(L);c.restore();c.save();c.clip(L);
 g=c.createLinearGradient(0,-1.36,0,-.06);[[0,mix('#fff',55)],[.2,mix('#fff',18)],[.32,mix('#301',14)],[.38,lid],[.85,mix('#301',12)],[1,mix('#301',30)]].forEach(a=>g.addColorStop(...a));c.fillStyle=g;c.fillRect(-1,-1.4,W+2,1.4);
 const n=34;for(let i=0;i<=n;i++){const x=W/2-Math.cos(i/n*Math.PI)*(W/2+.72);c.fillStyle='#30001a26';c.beginPath();c.roundRect(x-.045,-.82,.07,.56,.035);c.fill();c.fillStyle='#ffffff66';c.beginPath();c.roundRect(x+.03,-.82,.05,.56,.025);c.fill()}
 g=c.createLinearGradient(-.72,0,W+.72,0);[[0,'#3000204d'],[.1,'#fff0'],[.2,'#ffffff66'],[.3,'#fff0'],[.85,'#30002000'],[1,'#30002059']].forEach(a=>g.addColorStop(...a));c.fillStyle=g;c.fillRect(-1,-1.4,W+2,1.4);c.restore();
}
function drawStage(){
 const c=st.getContext('2d'),w=innerWidth,h=innerHeight,[a,b]=THEMES[themeN%THEMES.length];c.setTransform(DPR,0,0,DPR,0,0);
 let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(.75,b);g.addColorStop(1,'#120309');c.fillStyle=g;c.fillRect(0,0,w,h);
 // wall panels
 const fy=h*.88,pw=Math.max(170,w/7);c.lineWidth=2;for(let x=w/2-pw/2-pw*6;x<w;x+=pw)for(const [y,hh] of [[h*.06,h*.58],[h*.70,h*.14]]){c.strokeStyle='#0006';c.beginPath();c.roundRect(x+14,y,pw-28,hh,18);c.stroke();c.strokeStyle='#ffb27a1c';c.beginPath();c.roundRect(x+16,y+2,pw-28,hh,18);c.stroke()}
 // wooden floor
 g=c.createLinearGradient(0,fy,0,h);g.addColorStop(0,'#7a3a1c');g.addColorStop(1,'#2b1009');c.fillStyle=g;c.fillRect(0,fy,w,h-fy);c.strokeStyle='#0005';for(let i=-14;i<=14;i++){c.beginPath();c.moveTo(w/2+i*w*.05,fy);c.lineTo(w/2+i*w*.11,h);c.stroke()}c.fillStyle='#0006';c.fillRect(0,fy-5,w,5);
 // warm lamp
 c.globalCompositeOperation='lighter';g=c.createRadialGradient(w/2,-h*.05,0,w/2,-h*.05,h*.62);g.addColorStop(0,'#ff9d3cd0');g.addColorStop(.25,'#c95f2466');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,w,h);
 g=c.createRadialGradient(w/2,h*.97,0,w/2,h*.97,h*.55);g.addColorStop(0,'#ff7a3a40');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over';
 // curtains
 const cw=Math.max(0,Math.min(w*.17,(w-U*12)/2-150));if(cw>24)for(const s of [0,1]){c.save();if(s){c.translate(w,0);c.scale(-1,1)}const n=5;for(let i=n-1;i>=0;i--){const x=cw*i/n-2,x2=cw*(i+1)/n+4,q=c.createLinearGradient(x,0,x2,0);[[0,'#2f0410'],[.3,'#a01733'],[.55,'#dd3550'],[.75,'#8d1430'],[1,'#30050f']].forEach(s=>q.addColorStop(...s));c.fillStyle=q;c.beginPath();c.moveTo(x,-5);c.lineTo(x2,-5);c.lineTo(x2*.92,h*.93);c.quadraticCurveTo((x+x2)*.46,h*.955,x*.92,h*.93);c.fill()}const q=c.createLinearGradient(0,h*.4,0,h);q.addColorStop(0,'#0000');q.addColorStop(1,'#1003088a');c.fillStyle=q;c.fillRect(0,0,cw,h*.955);c.restore()}
 // shadow the jar stands in
 c.save();c.translate(OX+U*W/2,OY+U*(H+.74));c.scale(1,.1);g=c.createRadialGradient(0,0,U*2,0,0,U*7);g.addColorStop(0,'#000c');g.addColorStop(.65,'#0008');g.addColorStop(1,'#0000');c.fillStyle=g;c.beginPath();c.arc(0,0,U*7,0,7);c.fill();c.restore();
 drawFrame();
}
function path(c,b){const L=b.loop,n=L.length,s=b.start;c.beginPath();for(let k=0;k<n;k++)c.lineTo(X[s+L[k]],Y[s+L[k]]);c.closePath()}
function paint(goo,beam,time){
 if(!gl){const c=glc.getContext('2d');if(!c)return;c.setTransform(U*DPR,0,0,U*DPR,0,0);c.fillStyle='#2a0a1c';c.fillRect(0,0,W,H);c.lineJoin='round';c.lineWidth=.14;for(const b of bodies){path(c,b);c.fillStyle=c.strokeStyle=COL[b.color];c.fill();c.stroke()}return}
 let n=0;const put=(x,y,k)=>{VB[n++]=x;VB[n++]=y;VB[n++]=k};
 for(const b of bodies)for(let q=b.q0,e=q+b.quads.length;q<e;q++){const a=QA[q],p=QB[q],c=QC[q],d=QD[q],k=b.color;put(X[a],Y[a],k);put(X[p],Y[p],k);put(X[c],Y[c],k);put(X[a],Y[a],k);put(X[c],Y[c],k);put(X[d],Y[d],k)}
 for(const g of goo){if(n>VB.length-90)break;for(let i=0;i<8;i++){const t=i*Math.PI/4,u=t+Math.PI/4;put(g.x,g.y,g.c);put(g.x+Math.cos(t)*g.r,g.y+Math.sin(t)*g.r,g.c);put(g.x+Math.cos(u)*g.r,g.y+Math.sin(u)*g.r,g.c)}}
 // skin reaching the walls and floor: clamp-to-edge sampling keeps it solid there
 const f=G.fb,use=b=>{gl.bindFramebuffer(gl.FRAMEBUFFER,b.b);gl.viewport(0,0,b.w,b.h)};
 use(f[0]);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(G.m.p);gl.uniform2f(G.m.u.sz,W,H);gl.bindBuffer(gl.ARRAY_BUFFER,G.dyn);gl.bufferSubData(gl.ARRAY_BUFFER,0,VB.subarray(0,n));gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,n/3);
 gl.bindBuffer(gl.ARRAY_BUFFER,G.full);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.useProgram(G.b.p);gl.activeTexture(gl.TEXTURE0);
 const bl=(s,d,x,y)=>{use(d);gl.bindTexture(gl.TEXTURE_2D,s.t);gl.uniform2f(G.b.u.d,x/W,y/H);gl.drawArrays(gl.TRIANGLES,0,3)};
 bl(f[0],f[1],.30,0);bl(f[1],f[2],0,.30);bl(f[2],f[3],.85,0);bl(f[3],f[4],0,.85);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,glc.width,glc.height);const u=G.l.u,[a,b]=THEMES[themeN%THEMES.length];gl.useProgram(G.l.p);gl.bindTexture(gl.TEXTURE_2D,f[2].t);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,f[4].t);
 gl.uniform1i(u.fld,0);gl.uniform1i(u.wide,1);gl.uniform2f(u.sz,W,H);gl.uniform3fv(u.pal,COL.flatMap(rgb));gl.uniform3fv(u.w0,rgb(a));gl.uniform3fv(u.w1,rgb(b));gl.uniform4f(u.beam,...beam);gl.uniform1f(u.tm,time);gl.drawArrays(gl.TRIANGLES,0,3);
}
function faces(list,look,happy,time){
 for(const b of list){
  const Q=b.q0+b.face,a=QA[Q],p=QB[Q],c=QC[Q],d=QD[Q],cx=(X[a]+X[p]+X[c]+X[d])/4,cy=(Y[a]+Y[p]+Y[c]+Y[d])/4;
  F.save();F.translate(cx,cy);F.scale(1.2+b.sq*.2,1.2-b.sq*.3);F.fillStyle=F.strokeStyle=DARK[b.color];F.lineCap='round';F.lineWidth=.06;
  const hurt=b.sq>.35,bl=((time+b.blink)%4.3)<.12;let lx=look?look[0]-cx:0,ly=look?look[1]-cy:0;const l=Math.hypot(lx,ly)||1;lx=lx/l*.035;ly=ly/l*.035;
  for(const s of [-1,1]){F.save();F.translate(s*.2,-.03);F.beginPath();
   if(hurt){F.moveTo(.06*s,-.07);F.lineTo(-.05*s,0);F.lineTo(.06*s,.07);F.stroke()}else if(happy>0){F.arc(0,.03,.075,Math.PI*1.1,Math.PI*1.9);F.stroke()}
   else{F.ellipse(lx,ly,.07,bl?.012:.095,0,0,7);F.fill();if(!bl){F.fillStyle='#fff';F.beginPath();F.arc(lx-.022,ly-.035,.027,0,7);F.fill()}}F.restore()}
  F.beginPath();if(b.active||hurt){F.ellipse(0,.15,.04,.045,0,0,7);F.fill()}else{F.arc(0,.09,.065,.15*Math.PI,.85*Math.PI);F.stroke()}F.restore();
 }
}
const bead=COL.map(c=>{const o=document.createElement('canvas');o.width=o.height=64;ball(o.getContext('2d'),32,32,30,c);const x=o.getContext('2d');x.fillStyle='#fffd';x.beginPath();x.ellipse(21,18,7,4.5,-.6,0,7);x.fill();x.strokeStyle='#ffffff30';x.lineWidth=2;x.beginPath();x.arc(32,32,26,.5,2);x.stroke();return o});
function mini(cv,list,off){
 const c=cv.getContext('2d'),slot=cv.height/list.length;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);
 list.forEach((it,k)=>{if(!it)return;const [t,col]=it,[w,h]=dim(t),z=44*(k?.8:1);c.save();c.globalAlpha=off?.35:1;c.translate(cv.width/2-w*z/2,slot*k+slot/2-h*z/2);c.scale(z,z);
  const b=mini[t]||(mini[t]=makeBody(t,0,quadsOf(t),(i,j)=>[i/N,j/N])),L=b.loop,n=L.length,x=i=>b.ni[L[(i+n)%n]]/N,y=i=>b.nj[L[(i+n)%n]]/N;c.beginPath();c.moveTo((x(-1)+x(0))/2,(y(-1)+y(0))/2);for(let i=0;i<n;i++)c.quadraticCurveTo(x(i),y(i),(x(i)+x(i+1))/2,(y(i)+y(i+1))/2);c.closePath();
  c.fillStyle=COL[col];c.fill();c.clip();c.lineWidth=.3;c.strokeStyle='#ffffff55';c.stroke();c.lineWidth=.1;c.strokeStyle='#ffffff70';c.stroke();c.restore()});
}
