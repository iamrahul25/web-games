// One photo studio shared by every material: softboxes, table, the tin's own shadow, and traced
// reflections between the paint, the steel wall and the paddle. No shadow maps, no env textures.
export const STUDIO = `
precision highp float; precision highp sampler2D;
uniform sampler2D tS, tCol; uniform vec3 uTin; uniform float uLevel, uWet;
uniform vec4 uCapA[3]; uniform vec3 uCapB[3]; uniform vec3 uCapC[3];
const vec3 KEY = vec3(-.4027,.8609,-.3110);
const vec3 STEEL = vec3(.80,.79,.77);
const float RIM = 1.0;

float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y); }

float box(vec3 d, vec3 c, vec3 u, vec3 v, vec2 s, float soft){
  float k=dot(d,c); if(k<=.02) return 0.; vec2 p=abs(vec2(dot(d,u),dot(d,v))/k);
  vec2 e=1.-smoothstep(s-soft,s+soft,p); return e.x*e.y; }
vec3 studio(vec3 d, float rough){
  float so=.03+rough*.9;
  float up=smoothstep(-.1,1.,d.y);
  vec3 c=mix(vec3(.17,.175,.18),vec3(.42,.43,.45),up);
  c*=mix(.45,1.,smoothstep(.0,.35,abs(d.y-.12)+rough*.5));
  c+=vec3(2.6,2.56,2.5)*box(d,KEY,normalize(vec3(.8609,.4027,0.)),normalize(cross(KEY,normalize(vec3(.8609,.4027,0.)))),vec2(.2,.27),so*.8);
  c+=vec3(1.5,1.55,1.65)*box(d,normalize(vec3(.95,.32,.25)),normalize(vec3(-.25,0.,.95)),vec3(0.,1.,0.),vec2(.16,.8),so);
  c+=vec3(1.1)*box(d,normalize(vec3(-.8,.28,.62)),normalize(vec3(.62,0.,.8)),vec3(0.,1.,0.),vec2(.1,.7),so);
  c+=vec3(1.25)*box(d,normalize(vec3(.12,.36,-1.)),vec3(1.,0.,0.),normalize(vec3(0.,1.,.36)),vec2(.8,.07),so);
  return c; }

float tinShadow(vec2 p){
  vec2 o=-KEY.xz/KEY.y*RIM; float t=clamp(dot(p,o)/dot(o,o),0.,1.);
  float d=length(p-o*t)-1.05, w=.05+.34*t; return 1.-smoothstep(-w,w,d); }
vec3 table(vec3 w){
  vec2 p=w.xz-uTin.xz; float r=length(p);
  vec3 c=vec3(.565,.572,.58)*(1.-.035*clamp(r-1.,0.,5.));
  c*=1.+.02*(noise(w.xz*90.)-.5);
  c*=1.-.5*tinShadow(p);
  c*=1.-.42*exp(-max(r-1.05,0.)*6.);
  return c; }

float cap(vec3 ro, vec3 rd, int i, float soft){
  // soft hit of a ray against a capsule (paddle, pouring stream)
  vec3 a=uCapA[i].xyz, ba=uCapB[i]-a, oa=ro-a; float bb=dot(ba,ba), bd=dot(ba,rd), bo=dot(ba,oa), od=dot(oa,rd);
  float den=max(bb-bd*bd,1e-5), h=clamp((bo-bd*od)/den,0.,1.), t=max(bd*h-od,0.);
  h=clamp((bo+bd*t)/bb,0.,1.); float d=length(oa+rd*t-ba*h), s=soft*(.25+t);
  return uCapA[i].w<=0.?0.:1.-smoothstep(uCapA[i].w-s,uCapA[i].w+s,d); }

// Light arriving inside the tin: the rim throws a crescent shadow, depth dims the skylight.
float keyLight(vec3 p){
  float drop=RIM-p.y; if(drop<=0.) return 1.; vec2 q=p.xz+KEY.xz/KEY.y*drop; float w=.012+.085*drop;
  float l=1.-smoothstep(1.-w,1.+w,length(q));
  for(int i=0;i<3;i++) l*=1.-.8*cap(p,KEY,i,.09);
  return l; }
float sky(vec3 p){ float d=clamp(RIM-p.y,0.,1.), r=length(p.xz); return 1.-d*(.22+.3*r*r*r); }

vec4 paintAt(vec2 p, float lod){ return textureLod(tCol,p*.5+.5,lod); }
float wetAt(vec2 p){ return smoothstep(.0025,.012,texture(tS,p*.5+.5).x); }

vec3 floorShade(vec3 p, vec3 V, bool full){
  float r=length(p.xz); vec2 dir=p.xz/max(r,1e-3);
  float ring=sin(r*210.)*.5+.5; ring=mix(.5,ring,full?1.:0.);
  float l=keyLight(p), s=sky(p);
  vec3 c=vec3(.235)*(.45*s+.85*l)*(1.-.10*ring);
  if(full){
    vec3 sp=vec3(0.);
    for(int i=0;i<4;i++){ float o=(float(i)-1.5)*.13+(ring-.5)*.05; vec3 N=normalize(vec3(dir.x*o,1.,dir.y*o)); sp+=studio(reflect(-V,N),.22); }
    c+=STEEL*sp*.25*.42*s*(.55+.45*l);
  } else c+=STEEL*.15*s;
  float edge=texture(tS,(p.xz-vec2(-.4027,-.311)*.05)*.5+.5).x;
  c*=1.-.45*smoothstep(.0,.05,edge);
  return c*mix(1.,.62,smoothstep(.9,1.,r)); }

vec3 paintLit(vec3 p, vec3 col, float nl){ return col*(.52*sky(p)+.56*nl*keyLight(p)); }

// What a ray sees from inside the tin.
vec3 inside(vec3 p, vec3 R, float rough){
  float a=dot(R.xz,R.xz), b=dot(p.xz,R.xz), c=dot(p.xz,p.xz)-1.;
  float tw=a<1e-5?1e3:(-b+sqrt(max(b*b-a*c,0.)))/a, lv=max(uLevel,.0);
  if(R.y<-1e-3){ float tp=(lv-p.y)/R.y;
    if(tp>0.&&tp<tw){ vec3 q=p+R*tp; float w=wetAt(q.xz); vec3 f=floorShade(vec3(q.x,.0,q.z),-R,false);
      vec3 m=mix(f,paintLit(q,paintAt(q.xz,3.+rough*10.).rgb,1.),w); float h=smoothstep(.0,.75,p.y-lv); return mix(m*.86,vec3(.30,.30,.295),(.22+.42*h)*step(.1,rough)); } }
  vec3 q=p+R*tw; if(q.y>RIM) return studio(R,rough);
  vec3 N=vec3(-q.x,0.,-q.z); vec3 R2=reflect(R,N); vec3 e=R2.y>0.?studio(R2,rough+.15):vec3(.22);
  float deep=clamp((RIM-q.y),0.,1.);
  vec3 bounce=paintAt(q.xz*.9,5.).rgb*uWet*.35*smoothstep(.9,.1,q.y-lv);
  return STEEL*(e*.6+.08)*(1.-.5*deep)+bounce*.5; }

// What a ray sees outside.
vec3 outside(vec3 w, vec3 R, float rough){
  if(R.y<-.02){ float t=(-.03-w.y)/R.y; vec3 h=w+R*max(t,0.); return mix(table(h),vec3(.42),smoothstep(3.,14.,t)); }
  return studio(R,rough); }

vec3 finish(vec3 c, vec2 px){
  vec3 k=max(c-.82,0.)/.18; c=mix(c,.82+.18*(1.-exp(-k)),step(.82,c));
  c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));
  return c+(hash(px+.5)-.5)/255.; }
`;

export const PAINT_V = `
uniform sampler2D tS; out vec3 vP;
void main(){ vec3 p=position; vec2 uv=clamp(p.xz,-.985,.985)*.5+.5; p.y=texture(tS,uv).x+.0008; vP=p; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`;
export const PAINT_F = STUDIO + `
in vec3 vP; out vec4 o; uniform vec3 uCam; uniform float uTexel;
void main(){
  vec2 uv=vP.xz*.5+.5; vec4 s=texture(tS,uv); float a=smoothstep(.002,.009,s.w); if(a<.01) discard;
  vec4 c=paintAt(vP.xz,0.); float e=uTexel*1.5;
  vec2 g=s.yz+vec2(texture(tCol,uv+vec2(e,0.)).a-texture(tCol,uv-vec2(e,0.)).a, texture(tCol,uv+vec2(0.,e)).a-texture(tCol,uv-vec2(0.,e)).a)/(4.*e);
  float r=length(vP.xz); vec2 dir=vP.xz/max(r,1e-3);
  g+=dir*.55*smoothstep(.955,1.,r);                // meniscus climbing the wall
  float gl=length(g); g*=min(1.,2.2/max(gl,1e-4));
  vec3 N=normalize(vec3(-g.x,1.,-g.y)), V=normalize(uCam-vP);
  float nl=clamp(dot(N,KEY)/KEY.y*.92+.08,0.,1.22);
  vec3 col=paintLit(vP,c.rgb,nl);
  col*=1.-.25*smoothstep(.97,1.,r);
  col*=mix(.8,1.,smoothstep(.002,.03,s.w));
  float nv=max(dot(N,V),0.), F=.035+.965*pow(1.-nv,5.); F=min(F,.6);
  vec3 R=reflect(-V,N); R.y=abs(R.y); R=normalize(R);
  vec3 sp=inside(vP+N*.004,R,.045);
  // the studio window, mirrored in the wet surface
  vec3 wd=normalize(vec3(.30,.80,-.52)), wu=normalize(vec3(.8,-.3,0.)), wv=normalize(cross(wd,wu)); vec2 wq=vec2(dot(R,wu),dot(R,wv))/max(dot(R,wd),.05);
  float bars=smoothstep(.006,.016,abs(wq.x))*smoothstep(.006,.016,abs(wq.y)); sp+=vec3(3.4,3.5,3.7)*box(R,wd,wu,wv,vec2(.11,.15),.012)*bars;
  wd=normalize(vec3(.052,.75,-.655)); wu=vec3(1.,0.,0.); wv=normalize(cross(wd,wu)); wq=vec2(dot(R,wu),dot(R,wv)); wq.x-=.052;
  bars=smoothstep(.0008,.003,abs(wq.x))*smoothstep(.0008,.003,abs(wq.y)); sp+=vec3(4.6,4.7,4.9)*bars*(1.-smoothstep(.026,.031,abs(wq.x+wq.y*.25)))*(1.-smoothstep(.034,.039,abs(wq.y)));
  for(int i=0;i<3;i++) sp=mix(sp,uCapC[i],cap(vP,R,i,.03));
  o=vec4(finish(col*(1.-F*.8)+sp*F*1.25,gl_FragCoord.xy),a);
}`;

export const TIN_V = `out vec3 vP,vN,vW; out vec2 vUv; void main(){ vP=position; vN=mat3(modelMatrix)*normal; vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
export const WALL_F = STUDIO + `
in vec3 vP,vN,vW; out vec4 o; uniform vec3 uCam;
void main(){
  float r=length(vP.xz); vec2 dir=vP.xz/r; vec3 N=vec3(-dir.x,0.,-dir.y), V=normalize(uCam-vP), c=vec3(0.);
  float an=atan(dir.y,dir.x), scr=noise(vec2(an*8.,vP.y*260.))*.6+noise(vec2(an*30.,vP.y*700.))*.4;
  for(int i=0;i<5;i++){ float k=(float(i)-2.)*.055+(scr-.5)*.05; vec3 n=normalize(N+vec3(0.,k,0.)); c+=inside(vP+N*.003,reflect(-V,n),.12)*.2; }
  c*=STEEL*mix(.72,1.,smoothstep(.0,.9,vP.y));
  float lit=keyLight(vP+N*.01)*max(dot(N,KEY),0.); c+=vec3(.16)*lit;
  // wet film where paint has touched the steel
  vec2 e=dir*.965; vec4 s=texture(tS,e*.5+.5); float w=smoothstep(.0025,.01,s.w);
  float line=s.x+.018+.016*noise(vec2(an*9.,2.))+.01*noise(vec2(an*40.,5.));
  float f=w*(1.-smoothstep(line-.006,line+.004,vP.y));
  float cl=smoothstep(.0,.05,vP.y-s.x);
  c*=1.-.45*w*(1.-cl);
  vec3 pc=paintAt(e,1.).rgb*(.5*sky(vP)+.55*lit)+studio(reflect(-V,normalize(N+vec3(0.,.5,0.))),.1)*.05;
  o=vec4(finish(mix(c,pc,f),gl_FragCoord.xy),1.);
}`;
export const FLOOR_F = STUDIO + `
in vec3 vP; out vec4 o; uniform vec3 uCam;
void main(){ o=vec4(finish(floorShade(vP,normalize(uCam-vP),true),gl_FragCoord.xy),1.); }`;
export const SHELL_F = STUDIO + `
in vec3 vP,vN,vW; out vec4 o; uniform vec3 uCam; uniform sampler2D tLabel;
void main(){
  vec3 N=normalize(vN), V=normalize(uCam-vP); float an=atan(vP.x,vP.z), scr=noise(vec2(an*10.,vP.y*320.));
  vec3 c=vec3(0.); for(int i=0;i<5;i++){ vec3 n=normalize(N+vec3(0.,(float(i)-2.)*.05+(scr-.5)*.03,0.)); c+=outside(vW,reflect(-V,n),.1)*.2; }
  float nv=dot(N,V), F=pow(1.-max(nv,0.),5.); c*=mix(STEEL,vec3(1.),F);
  float turn=length(fwidth(N)); c=mix(c,vec3(.44),max(smoothstep(.18,.6,turn),.95*(1.-smoothstep(.1,.5,nv)))); // reflections thinner than a pixel average out
  c+=.10*max(dot(N,KEY),0.);
  vec2 l=vec2(an/2.3+.5,(vP.y-.13)/.7);
  if(vP.y<.86&&l.x>0.&&l.x<1.&&l.y>0.&&l.y<1.&&length(vP.xz)>1.02){
    vec4 t=texture(tLabel,l); float d=.55+.3*max(N.z,0.)+.5*max(dot(N,KEY),0.)-.18*max(N.x,0.);
    vec3 p=t.rgb*d*mix(.8,1.,smoothstep(0.,.35,vP.y))+outside(vW,reflect(-V,N),.35)*(.03+.3*F); c=mix(c,p,t.a); }
  c*=mix(.5,1.,smoothstep(-.03,.1,vP.y));
  o=vec4(finish(c,gl_FragCoord.xy),1.);
}`;
export const TABLE_F = STUDIO + `
in vec3 vW; out vec4 o; void main(){ o=vec4(finish(table(vW),gl_FragCoord.xy),1.); }`;

// Rack, tubes, nozzles and paddle.
export const PROP_F = STUDIO + `
in vec3 vP,vN,vW; out vec4 o; uniform vec3 uEye, uColor, uDip; uniform float uMetal, uRough, uKind, uFillY, uAlpha;
void main(){
  vec3 N=normalize(vN), V=normalize(uEye-vW); if(dot(N,V)<0.) N=-N; vec3 R=reflect(-V,N), base=uColor; float metal=uMetal, rough=uRough, coat=.04, al=uAlpha;
  float nl=max(dot(N,KEY),0.);
  if(uKind>.5&&uKind<1.5){ // wooden paddle
    float g=noise(vec2(vP.x*26.+noise(vec2(vP.x*5.,vP.y*1.3))*5.,vP.y*1.6)), h=noise(vec2(vP.x*170.,vP.y*5.));
    base=mix(vec3(.62,.42,.235),vec3(.80,.62,.40),g)*(.86+.2*h);
    vec3 t=vW-uTin; float line=uLevel+.20+.07*noise(vec2(vP.x*30.,3.))+.03*noise(vec2(vP.x*90.,8.)), w=uWet*(1.-smoothstep(line-.01,line+.01,vP.y));
    base=mix(base,uDip,w); rough=mix(.7,.08,w); coat=mix(.02,.05,w);
    float in_=smoothstep(1.02,.75,length(t.xz))*smoothstep(1.,.8,t.y); nl*=mix(1.,keyLight(t),in_*.8);
  }
  if(uKind>1.5&&uKind<2.5){ // glass tube holding pigment: liquid below, air above
    float air=smoothstep(uFillY-.004,uFillY+.004,vP.y); vec3 liq=uColor*(.62+.55*nl)+uColor*.12;
    float F=.05+.8*pow(1.-max(dot(N,V),0.),4.); vec3 e=studio(R,.03);
    float rim=pow(1.-max(dot(N,V),0.),2.);
    vec3 glass=mix(vec3(.5,.51,.52),vec3(.2),rim)*.9;
    vec3 c=mix(liq*(1.-.5*rim),glass,air)+e*F*.55; float men=exp(-pow((vP.y-uFillY)*90.,2.)); c+=men*.12;
    o=vec4(finish(c,gl_FragCoord.xy),mix(1.,.45+.5*rim+min(.3,e.g*F*.4),air)); return;
  }
  float F=coat+(1.-coat)*pow(1.-max(dot(N,V),0.),5.);
  vec3 e=vec3(0.); for(int i=0;i<3;i++) e+=outside(vW,normalize(R+vec3(0.,(float(i)-1.)*rough*.5,0.)),rough)/3.;
  vec3 dif=base*(.40+.16*N.y+.62*nl);
  vec3 c=mix(dif+e*F*(1.-rough*.8),base*e*1.02+base*.05+(1.-base)*e*pow(1.-max(dot(N,V),0.),5.),metal);
  o=vec4(finish(c,gl_FragCoord.xy),al);
}`;

// Falling paint: thins as it accelerates, wobbles, and flares where it lands.
export const STREAM_V = `
uniform float uTop,uBot,uRad,uTip,uTime,uLand,uCut; out vec3 vP,vN,vW;
float rad(float y){ float r=uRad/sqrt(1.+2.6*max(uTip-y,0.)); r+=uLand*(.05*exp(-(y-uBot)/.022)+uRad*.8*exp(-(y-uBot)/.07));
  float a=clamp((uTop-y)/(uRad*2.),0.,1.), b=clamp((y-uBot)/(uRad*1.5),0.,1.);
  if(uCut>.5) r*=sqrt(max(1.-(1.-a)*(1.-a),0.)); if(uLand<.5) r*=sqrt(max(1.-(1.-b)*(1.-b),0.))*(1.+.35*exp(-(y-uBot)/.06)); return r; }
void main(){
  float t=position.y+.5, y=mix(uBot,uTop,t*t*(3.-2.*t)*.35+t*.65), fall=max(uTip-y,0.);
  vec2 off=vec2(sin(y*7.+uTime*9.),cos(y*6.+uTime*8.))*.0045*fall;
  float r=rad(y), dr=(rad(y+.004)-rad(y-.004))/.008; vec2 d=normalize(position.xz+1e-5);
  vec3 p=vec3(d.x*r+off.x,y,d.y*r+off.y); vN=normalize(vec3(d.x,-dr,d.y)); vP=p; vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
