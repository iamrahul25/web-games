// GLSL. Positions are in board cells, y pointing down. Light comes from the upper left.
const HEAD = `#version 300 es
precision highp float;
precision highp int;
out vec4 O;
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec2 h22(vec2 p){ float n=h21(p); return vec2(n,h21(p+n+7.1)); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+vec2(17.1,9.2); a*=.5; } return s; }
// x: distance to nearest cell center, y: distance to the cell border, z: cell id
vec3 voro(vec2 p,float t){ vec2 n=floor(p),f=fract(p),mr; float md=8.; float id=0.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 g=vec2(i,j),o=h22(n+g); o=.5+.42*sin(t+6.283*o); vec2 r=g+o-f; float d=dot(r,r); if(d<md){md=d;mr=r;id=h21(n+g+3.7);} }
  float b=8.; for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 g=vec2(i,j),o=h22(n+g); o=.5+.42*sin(t+6.283*o); vec2 r=g+o-f; if(dot(mr-r,mr-r)>1e-4) b=min(b,dot(.5*(mr+r),normalize(r-mr))); }
  return vec3(sqrt(md),b,id); }
`;

export const QUAD_VS = `#version 300 es
void main(){ gl_Position=vec4(vec2(gl_VertexID==1?3.:-1., gl_VertexID==2?3.:-1.),0,1); }`;

// Walls, floor and shadows. Drawn once per board. Alpha: 0 = wall, .5 to 1 = floor and how lit it is.
export const STATIC_FS = HEAD + `
uniform sampler2D uWall; uniform vec2 uRes,uOrg,uGrid; uniform float uCell; uniform int uTop; uniform int uFloor;
uniform vec3 uA,uB,uSide,uF1,uF2; uniform float uLight;
const float H=.27;
float sd(vec2 p){ return texture(uWall,(p+2.)/(uGrid+4.)).r; }
vec3 topCol(vec2 p,float d){
  vec3 c=uA;
  if(uTop==0){ // clipped hedge: rows of leaf tufts
    float v=p.y/.4, r=floor(v), y=fract(v);
    float edge=.5+.22*vn(vec2(p.x*2.6,r*7.))+.2*(vn(vec2(p.x*17.,r*3.+1.))-.5);
    float patchy=smoothstep(.28,.7,vn(vec2(p.x*1.7+r*5.3,r*2.1)));
    float blades=vn(vec2(p.x*24.,v*3.2));
    float tuft=smoothstep(edge-.24,edge,y)*(1.-smoothstep(edge+.12,edge+.32,y));
    c=mix(c,uB,tuft*patchy*(.35+.65*blades)*.95);
    vec2 g=vec2(p.x*11.,p.y*13.), id=floor(g); vec2 f=fract(g)-.5; float q=h21(id);
    if(q>.8){ f=mat2(.8,-.6,.6,.8)*f; float leaf=smoothstep(.12,.02,abs(f.x))*smoothstep(.45,.2,abs(f.y)); c=mix(c,mix(uB,uSide,.45),leaf*.6*patchy); }
    c*=.97+.07*vn(p*1.1);
  } else if(uTop==1){ // snow
    float n=fbm(p*.7); c=mix(uB,uA,smoothstep(.25,.6,n)); c+=.05*(vn(p*9.)-.5);
    float s=h21(floor(p*16.)); vec2 f=fract(p*16.)-.5; c+=step(.985,s)*smoothstep(.4,0.,length(f))*.5;
  } else if(uTop==2){ // sand
    float w=sin((p.y*2.2+fbm(p*.55)*3.4)*6.283); c=mix(uA,uB,smoothstep(-.1,1.,w)*.55); c*=.95+.09*h21(floor(p*26.));
    vec2 id=floor(p*.9); vec2 f=fract(p*.9)-.5-(h22(id)-.5)*.6; if(h21(id+2.)>.87) c=mix(c,vec3(1.,.96,.88),smoothstep(.09,.07,length(f)*(1.+.25*sin(atan(f.y,f.x)*5.))));
  } else if(uTop==3){ // frosting with sprinkles
    c=mix(uB,uA,smoothstep(.3,.65,fbm(p*.8)));
    vec2 g=p*3.2,id=floor(g); vec2 f=fract(g)-.5; float a=h21(id)*6.283; f=mat2(cos(a),-sin(a),sin(a),cos(a))*f; f.x-=clamp(f.x,-.17,.17);
    float q=h21(id+9.); vec3 sc=q<.25?vec3(1.,.93,.35):q<.5?vec3(.4,.85,1.):q<.75?vec3(1.):vec3(.62,.95,.5);
    float dd=length(f); c=mix(c,c*.78,smoothstep(.15,.08,length(f-vec2(0,.04)))*.7); c=mix(c,sc,smoothstep(.095,.07,dd));
  } else if(uTop==4){ // stone blocks with moss
    vec2 g=vec2(p.x*.95,p.y*1.5); g.x+=.5*mod(floor(g.y),2.); vec2 f=abs(fract(g)-.5); float e=max(f.x,f.y*1.02+0.);
    float q=h21(floor(g)); c=uA*(.86+.22*q)*(.9+.2*fbm(p*4.)); c=mix(c,uSide*.9,smoothstep(.445,.48,e));
    float m=smoothstep(.5,.66,fbm(p*.9+4.)+.12*vn(p*11.)); c=mix(c,uB*(.75+.5*vn(p*15.)),m);
  } else if(uTop==5){ // cooled rock with glowing cracks
    vec3 v=voro(p*.85+.35*vn(p*3.),1.); c=uA*(.75+.4*v.z)*(.8+.4*fbm(p*3.)); float k=smoothstep(.07,.0,v.y)*smoothstep(.35,.7,vn(p*.6+3.)); c=mix(c,uB,k); c+=uB*.35*smoothstep(.3,0.,v.y)*smoothstep(.35,.7,vn(p*.6+3.));
  } else if(uTop==6){ // cloud
    float n=fbm(p*.9+vec2(0,.4)); c=mix(uB,uA,smoothstep(.35,.6,n)); c-=.07*smoothstep(.62,.4,fbm(p*.9));
  } else if(uTop==7){ // sunlit water
    vec3 v=voro(p*1.1+.4*vn(p*2.),2.); c=mix(uB,uA,smoothstep(0.,.6,fbm(p*.6))); c+=.32*pow(1.-clamp(v.y*3.4,0.,1.),3.); 
  } else if(uTop==8){ // chocolate squares
    vec2 f=fract(p*1.)-.5; vec2 a=abs(f); float e=max(a.x,a.y); c=uA; float bev=smoothstep(.34,.36,e);
    float dir=a.x>a.y?sign(-f.x):sign(-f.y); c=mix(c,c*(1.+.22*dir),bev); c=mix(c,uSide,smoothstep(.465,.49,e)); c*=.97+.06*fbm(p*3.);
  } else { // neon streets
    vec2 f=abs(fract(p)-.5); float g=smoothstep(.47,.5,max(f.x,f.y)); c=uA+uB*.16*g; 
    vec2 id=floor(p*4.); vec2 k=abs(fract(p*4.)-.5); float w=step(.72,h21(id))*step(max(k.x,k.y),.27); vec3 lit=h21(id+4.)>.5?uB:vec3(.18,.9,1.); c+=lit*w*(.18+.35*h21(id+8.));
  }
  return c;
}
vec3 floorCol(vec2 p){
  vec2 g=abs(fract(p)-.5); float line=smoothstep(.482,.495,max(g.x,g.y)); vec3 c=uF1;
  if(uFloor==0){ c=mix(c,uF2,line); c*=.985+.03*h21(floor(p)); }
  else if(uFloor==1){ c=mix(uF1,uF2,mod(floor(p.x)+floor(p.y),2.)); }
  else if(uFloor==2){ float y=fract(p.y*2.); c=mix(uF1,uF2,smoothstep(.93,.97,y)); c*=.94+.1*vn(vec2(p.x*1.3+floor(p.y*2.)*7.,p.y*22.)); }
  else { c=uF1+uF2*(.32*line+.09*smoothstep(.4,.5,max(g.x,g.y))); }
  return c;
}
void main(){
  vec2 p=(vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)-uOrg)/uCell; float aa=.8/uCell;
  float d=sd(p), ds=d, hit=1.;
  for(int i=1;i<=12;i++){ float k=float(i)/12., e=sd(p-vec2(0,H*k)); ds=min(ds,e); if(e<0.&&hit>k) hit=k; }
  float sh=1.; for(int i=0;i<7;i++){ float k=float(i)/6.; sh=min(sh,smoothstep(-.04,.1,sd(p-vec2(.02,H+.2*k)))+k*.12); }
  float ao=smoothstep(-.02,.16,d), lit=mix(uLight>0.?.8:.7,1.,sh)*mix(.86,1.,ao);
  vec3 fl=floorCol(p)*lit;
  float grain=.85+.3*vn(vec2(p.x*20.,(p.y)*7.));
  vec3 side=mix(mix(uSide,uA,.32),uSide*.82,smoothstep(0.,.9,hit))*grain;
  if(uTop==9) side=mix(uSide,uB*.9,smoothstep(.75,1.,hit)*.6);
  vec3 top=topCol(p,d);
  float under=smoothstep(-.1,.1,sd(p+vec2(0,.13))), over=smoothstep(-.08,.08,sd(p-vec2(0,.09)));
  top=mix(top,mix(uSide,uA,.42),under*.62); top+=over*.09*(1.-under);
  top=mix(top,mix(uSide,uA,.3),smoothstep(-.055,-.005,d)*.5);
  if(uTop==9) top+=uB*(smoothstep(-.07,-.03,d)*1.1+.35*exp(d*5.));
  float mt=smoothstep(aa,-aa,d), ms=smoothstep(aa,-aa,ds);
  vec3 col=mix(mix(fl,side,ms),top,mt);
  O=vec4(col,(1.-max(mt,ms))*max(lit,.5));
}`;

// Each branch sets base color, surface slope, shininess and self-light.
const LIQUID = `
uniform int uKind; uniform float uT,uExtra; uniform vec3 uC1,uC2,uC3,uGlow;
vec3 hue(float h){ return clamp(abs(mod(h*6.+vec3(0,4,2),6.)-3.)-1.,0.,1.); }
vec2 warp(vec2 q,float t,float k){ for(int i=1;i<5;i++){ float f=float(i); q+=k/f*sin(f*1.35*q.yx+vec2(t+f*1.7,-t*.8+f*4.1)); } return q; }
float swell(vec2 p,float t){ vec2 q=warp(p*.8,t,.55); return .5+.25*(sin(q.x*1.7+q.y*.6)+sin(q.y*2.1-q.x*.8+1.3)); }
void slope(vec2 p,float s,float t,float k,inout vec2 n){ const float e=.03; float a=swell(p*s,t),b=swell((p+vec2(e,0))*s,t),c=swell((p+vec2(0,e))*s,t); n+=vec2(a-b,a-c)/e*k*.62; }
float seeds(vec2 p,float s,float amount,out vec2 loc){ vec2 g=p*s,id=floor(g); float q=h21(id+5.); loc=fract(g)-.5-(h22(id)-.5)*.5; float a=q*50.; loc=mat2(cos(a),-sin(a),sin(a),cos(a))*loc; return step(1.-amount,q); }
float bubbles(vec2 p,float s,float t,out float rim){ float m=0.; rim=0.; vec2 g=p*s; vec2 id=floor(g);
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 c=id+vec2(i,j); vec2 o=h22(c); float ph=fract(o.x*7.+t*(.15+.25*o.y)); float r=.34*o.y*sin(ph*3.14159); float d=length(g-c-.5-(o-.5)*.7); m=max(m,smoothstep(r,r-.05,d)); rim=max(rim,smoothstep(.07,0.,abs(d-r+.03))*step(.06,r)); } return m; }
void liquid(vec2 p,out vec3 c,inout vec2 n,out float gloss,out vec3 em){
  float t=uT; em=vec3(0); gloss=.6; c=uC1;
  if(uKind==0){ // lava
    vec2 q=p+.10*vec2(vn(p*2.3+t*.12),vn(p*2.3+9.-t*.1));
    vec3 v=voro(q*3.1,3.+t*.16), w=voro(q*1.45+4.,1.+t*.1);
    float crack=smoothstep(.062,.008,v.y), wide=smoothstep(.26,0.,v.y), big=smoothstep(.07,.012,w.y);
    float pulse=.72+.4*vn(p*1.1+t*.45);
    c=mix(uC3,uC1,.35+.65*v.z)*(.8+.5*vn(p*8.)); c=mix(c,uC1*1.35,wide*.55);
    c=mix(c,uC2*pulse,clamp(crack*.85+big*.35,0.,1.)); em=uC2*crack*pulse*.18; gloss=.05;
    n+=vec2(0); 
  } else if(uKind==1){ // water
    float d=fbm(p*.8+t*.1); c=mix(uC3,uC1,.35+d*.9);
    vec2 q=p+.25*vec2(vn(p*1.7+t*.5),vn(p*1.7-t*.45+5.));
    float a=voro(q*1.5,t*.9).y,b=voro(q*2.1+7.,t*1.1).y; float ca=pow(1.-clamp(a*2.4,0.,1.),4.)*.75+pow(1.-clamp(b*2.6,0.,1.),4.)*.35;
    c+=uC2*ca*.62; slope(p,2.4,t*.5,.1,n); gloss=1.;
  } else if(uKind==2){ // juice with pulp
    c=mix(uC3,uC1,smoothstep(.2,.65,fbm(p*1.1+vec2(t*.12,-t*.08)))); c=mix(c,uC2,.4*smoothstep(.55,.75,fbm(p*1.9-t*.1)));
    vec2 q=p+.12*vec2(sin(t*.6+p.y*2.),cos(t*.5+p.x*2.)); vec2 l;
    if(uExtra<1.5){ if(seeds(q,1.05,.42,l)>.5){ float d=length(l); float r=.23; vec2 k=l/r; if(d<r+.03){ float z=sqrt(max(0.,1.-dot(k,k))); vec3 ch=mix(uC3*.7,uC2*1.02,.25+.75*clamp(dot(vec3(k,z),normalize(vec3(-.5,-.6,.7))),0.,1.)); ch+=smoothstep(.13,.05,length(k+vec2(.35,.4)))*.8; c=mix(c,ch,smoothstep(r,r-.02,d)*.92);} } }
    else { if(seeds(q,1.05,.4,l)>.5){ float d=length(l),r=.27,a=atan(l.y,l.x); float seg=abs(fract(a/6.283*8.)-.5); vec3 sl=mix(uC2,uC1*1.05,smoothstep(.0,.12,seg-.02)); sl=mix(sl,vec3(1.,.95,.78),smoothstep(.5,.47,seg+.0)*0.+smoothstep(.40,.46,seg)); sl=mix(sl,vec3(1.,.93,.7),smoothstep(r*.76,r*.82,d)); sl=mix(sl,uC3,smoothstep(r*.88,r*.92,d)); c=mix(c,sl,smoothstep(r,r-.02,d)*.95);} }
    slope(p,1.8,t*.3,.12,n); gloss=.9;
  } else if(uKind==3){ // poured swirl
    vec2 q=warp(p*1.05,t*.22,.75); float f=.5+.5*sin(q.x*2.3+q.y*1.6), g=.5+.5*sin(q.x*4.6+q.y*3.2+.9);
    c=mix(uC3,uC1,smoothstep(0.,.75,f)); c=mix(c,uC2,smoothstep(.72,1.,g)*.72); c=mix(c,uC1,smoothstep(.5,.0,abs(f-.5))*.25); slope(p,1.3,t*.22,.2,n); gloss=.95;
  } else if(uKind==4){ // liquid metal
    vec2 q=warp(p*.95,t*.2,.8); float r=.5+.5*sin(q.x*1.9+q.y*2.6), r2=.5+.5*sin(q.x*4.1-q.y*3.+1.);
    c=mix(uC3,uC1,smoothstep(.06,.5,r)); c=mix(c,uC2,smoothstep(.58,.88,r)*.95); c=mix(c,uC1*.8,smoothstep(.93,1.,r)*.55); c=mix(c,uC3,smoothstep(.93,1.,r2)*.3); slope(p,1.5,t*.25,.24,n); gloss=1.3;
  } else if(uKind==5){ // galaxy
    vec2 q=p*.5; float a=fbm(q*1.6+t*.05),b=fbm(q*2.1-t*.04+a*2.+4.); c=mix(uC1*.6,uC3,smoothstep(.4,.75,a)*.75); c=mix(c,uC2,smoothstep(.48,.78,b)*.8);
    for(int i=0;i<2;i++){ float s=i==0?3.5:7.; vec2 g=p*s,id=floor(g); vec2 o=h22(id+float(i)*31.); float d=length(fract(g)-.2-.6*o); float tw=.5+.5*sin(t*(1.+3.*o.x)+o.y*40.); float st=smoothstep(.14*o.y+.03,0.,d)*step(.55,o.x); em+=vec3(1.,.95,1.)*st*tw; } gloss=.5; slope(p,1.4,t*.2,.06,n);
  } else if(uKind==6){ // plasma
    c=mix(uC1*.5,uC1,fbm(p+t*.2)); for(int i=0;i<3;i++){ float fi=float(i); float f=abs(fbm(p*(.9+.35*fi)+vec2(t*.22*(1.-fi),t*.17)+fi*9.)-.47); float g=.012/(f+.012); em+=mix(uC2,uC3,.5+.5*sin(fi*2.4+p.x*.8+t))*g*.72; } gloss=.25;
  } else if(uKind==7){ // rainbow
    vec2 q=warp(p*.8,t*.2,.6); float h=(q.x*.55+q.y)*.42-t*.05; float k=h*6.; float st=floor(k)+smoothstep(.72,1.,fract(k)); c=mix(hue(fract(st/6.)),vec3(1),.16); c*=.92+.12*smoothstep(0.,.35,fract(k)); slope(p,1.4,t*.25,.2,n); gloss=1.;
  } else if(uKind==8){ // slime
    c=mix(uC3,uC1,.45+.75*fbm(p*.9+t*.07)); float r,m=bubbles(p,1.5,t,r); c=mix(c,uC2,m*.32+r*.6); float r2,m2=bubbles(p+7.,3.1,t*1.3,r2); c=mix(c,uC2,r2*.45); slope(p,1.2,t*.15,.2,n); gloss=1.;
  } else if(uKind==9){ // honey
    c=mix(uC3,uC1,smoothstep(.1,.6,fbm(p*.7+t*.03))); vec2 g=p*vec2(1.6,1.6); vec2 s=vec2(1.,1.732),a=mod(g,s)-s*.5,b=mod(g-s*.5,s)-s*.5; vec2 q=dot(a,a)<dot(b,b)?a:b; q=abs(q); float hx=.5-max(q.x,dot(q,vec2(.5,.866))); c=mix(c,uC2,smoothstep(.09,.02,hx)*.5); c+=uC2*.16*smoothstep(.2,.5,hx); slope(p,.9,t*.1,.2,n); gloss=1.1;
  } else if(uKind==10){ // watermelon
    c=mix(uC1*.88,uC2,.65*fbm(p*2.6)+.1*vn(p*13.)); vec2 l; if(seeds(p,1.75,.45,l)>.5){ l.y*=.62; l.x*=1.+.9*l.y; float d=length(l); c=mix(c,c*.72,smoothstep(.17,.1,d)); c=mix(c,vec3(.13,.07,.06),smoothstep(.105,.085,d)); c+=smoothstep(.035,.01,length(l+vec2(.03,.03)))*.5; } slope(p,2.6,t*.12,.08,n); gloss=.7;
  } else if(uKind==11){ // soda
    c=mix(uC3,uC1,.4+.8*fbm(p*.8+vec2(0,t*.12))); float r,m=bubbles(p+vec2(0,t*.25),2.3,t*2.,r); float r2,m2=bubbles(p+vec2(3.,t*.4),4.6,t*2.6,r2); c=mix(c,uC2,m*.2+r*.7); c=mix(c,uC2,r2*.55); slope(p,2.,t*.4,.08,n); gloss=.95;
  } else if(uKind==12){ // kiwi
    vec2 g=p*.62,id=floor(g); vec2 q=fract(g)-.5; float a=atan(q.y,q.x),d=length(q); float ray=.5+.5*sin(a*26.+vn(p*4.)*2.); c=mix(uC1*.82,uC1,.5*ray+.5*fbm(p*3.)); c=mix(c,uC2,smoothstep(.17,.07,d*(1.+.12*sin(a*9.)))); c=mix(c,c*.86,smoothstep(.44,.6,d)); float k=a/6.283*17.; float s=length(vec2((fract(k)-.5)*d*.62*.6,(d-.24-.03*h21(vec2(floor(k),2.)))*.55)); c=mix(c,uC3,smoothstep(.026,.018,s)); slope(p,2.,t*.12,.08,n); gloss=.75;
  } else if(uKind==13){ // slush
    vec3 v=voro(p*2.1,2.+t*.05); vec3 w=voro(p*4.7+3.,1.); c=mix(uC3,uC1,.35+.65*v.z); c=mix(c,uC2,smoothstep(.09,.0,v.y)*.8+.25*w.z); n+=(h22(vec2(v.z,v.z*3.))-.5)*.75; gloss=.9;
  } else { // plain glossy paint
    c=mix(uC3,uC1,.62+.55*smoothstep(.2,.6,fbm(p*.8+t*.04))); c=min(c,mix(uC1,uC2,.35)); slope(p,1.1,t*.14,.17,n); gloss=.95;
  }
}
const vec3 LD=normalize(vec3(-.45,-.62,.72));
vec3 shade(vec3 c,vec2 n,float gloss,vec3 em){ vec3 N=normalize(vec3(n,1.)); float d=dot(N,LD); vec3 h=normalize(LD+vec3(0,0,1)); float s=pow(max(dot(N,h),0.),70.); return c*(.52+.67*max(d,0.))+em+gloss*.5*smoothstep(.55,1.,s)*vec3(1.,.99,.96)*step(.0001,dot(n,n)); }
`;

export const FRAME_FS = HEAD + LIQUID + `
uniform sampler2D uStatic,uPaint,uHeat; uniform vec2 uRes,uOrg,uGrid,uBall; uniform float uCell,uHot; uniform vec4 uRip[6];
float ps(vec2 p){ return texture(uPaint,(p+1.)/(uGrid+2.)).r; }
void main(){
  vec4 base=texelFetch(uStatic,ivec2(gl_FragCoord.xy),0); O=vec4(base.rgb,1.);
  float fm=clamp(base.a*2.,0.,1.); if(fm<=0.) return;
  vec2 p=(vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)-uOrg)/uCell; float aa=.8/uCell;
  float d=ps(p); if(d<-.15) return;
  float near=smoothstep(.3,0.,abs(d)); if(near>0.&&uKind!=0) d+=near*.05*(vn(p*3.+uT*.5)-.5);
  float m=smoothstep(-aa,aa,d);
  float lit=max(base.a,.5);
  if(m<1.) O.rgb*=mix(.8,1.,smoothstep(0.,-.13,d-0.02));
  if(m<=0.) return;
  vec2 n=vec2(0); vec3 c,em; float gloss;
  for(int i=0;i<6;i++){ vec4 r=uRip[i]; if(r.w<=0.) continue; vec2 v=p-r.xy; float q=length(v),x=q-r.z*4.6; float a=r.w*exp(-r.z*3.2)*exp(-abs(x)*2.6)*sin(x*8.); n+=v/max(q,.05)*a*.55; }
  vec2 rp=p+n*.12;
  liquid(rp,c,n,gloss,em);
  float e=.05,edge=smoothstep(.17,0.,d); if(edge>0.){ vec2 g=vec2(ps(p+vec2(e,0))-ps(p-vec2(e,0)),ps(p+vec2(0,e))-ps(p-vec2(0,e))); n-=g/(2.*e)*edge*edge*(uKind==0?.3:.75); }
  vec3 col=shade(c,n,gloss,em);
  float heat=texture(uHeat,p/uGrid).r; float gl=exp(-dot(p-uBall,p-uBall)*.5)*uHot*1.15;
  float g=clamp(heat*.75+gl,0.,1.); g*=.82+.3*vn(p*5.+uT*2.);
  col=mix(col,uGlow*(uKind==0?.92:1.),clamp(g,0.,1.)*(uKind==0?.74:.42));
  O.rgb=mix(O.rgb,col*mix(lit,1.,uKind==0||uKind==6?.35:.0),m*fm);
}`;

// Round swatch of a liquid, for the shop.
export const SWATCH_FS = HEAD + LIQUID + `
uniform vec2 uRes;
void main(){ vec2 q=(vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uRes-.5)*2.; float a=atan(q.y,q.x);
  float r=.84+.05*sin(a*3.+.6)+.035*sin(a*5.+2.); float d=r-length(q); float m=smoothstep(-.012,.012,d); vec2 n=vec2(0); vec3 c,em; float g;
  liquid(q*1.55+3.4,c,n,g,em); n+=normalize(q+1e-4)*pow(smoothstep(.34,0.,d),2.)*.95; vec3 col=shade(c,n,g,em); 
  col+=.5*smoothstep(.05,0.,abs(length(q+vec2(.1,.12))-.62))*smoothstep(-2.7,-2.3,a)*smoothstep(-1.5,-1.9,a);
  O=vec4(col,1.)*m; }`;

export const SPRITE_VS = `#version 300 es
layout(location=0) in vec4 aPos; layout(location=1) in vec4 aCol; layout(location=2) in vec3 aMeta; // x,y,w,h | rgba | rot,tile,add
uniform vec2 uRes,uOrg; uniform float uCell; out vec2 q; out vec4 vC; flat out float vT; flat out float vA; flat out vec2 vR;
void main(){ vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; q=c; vC=aCol; vT=aMeta.y; vA=aMeta.z; float s=sin(aMeta.x),k=cos(aMeta.x); vR=vec2(k,s);
  vec2 v=c*aPos.zw; v=vec2(v.x*k-v.y*s,v.x*s+v.y*k); vec2 px=(aPos.xy+v)*uCell+uOrg; gl_Position=vec4(px.x/uRes.x*2.-1.,1.-px.y/uRes.y*2.,0,1); }`;

export const SPRITE_FS = HEAD + `
in vec2 q; in vec4 vC; flat in float vT; flat in float vA; flat in vec2 vR; uniform sampler2D uAtlas;
void main(){ vec4 o=vec4(0); float r=length(q);
  if(vT>=0.){ vec2 id=vec2(mod(vT,4.),floor(vT/4.)); vec4 t=texture(uAtlas,(id+q*.48+.5)/4.); o=vec4(t.rgb*vC.rgb,t.a)*vC.a; }
  else if(vT>-1.5){ // chunky droplet, shaded in screen space
    float aa=fwidth(r); float m=smoothstep(1.,1.-aa*1.5,r); vec2 s=vec2(q.x*vR.x-q.y*vR.y,q.x*vR.y+q.y*vR.x); vec3 n=vec3(s,sqrt(max(0.,1.-r*r))); float d=max(dot(n,normalize(vec3(-.45,-.65,.6))),0.); vec3 c=vC.rgb*(.62+.55*d)+smoothstep(.93,.99,dot(n,normalize(vec3(-.4,-.6,.75))))*.55; o=vec4(c,1.)*m*vC.a; }
  else if(vT>-2.5){ float g=max(0.,1.-r); o=vec4(vC.rgb,1.)*g*g*vC.a; }
  else if(vT>-3.5){ float aa=fwidth(r); o=vec4(vC.rgb,1.)*smoothstep(1.,1.-aa*1.5,r)*vC.a; }
  else if(vT>-4.5){ float aa=fwidth(r); float m=smoothstep(1.,1.-aa*1.5,r); float a=.12+.75*smoothstep(.68,.97,r)+.85*smoothstep(.24,.1,length(q+vec2(.38,.42))); o=vec4(vC.rgb,1.)*min(a,1.)*m*vC.a; }
  else if(vT>-5.5){ // stud: a short white cylinder
    vec2 s=q*vec2(1.,1.32); float aa=fwidth(s.x)*1.2; float top=smoothstep(1.,1.-aa,length(s+vec2(0,.32))); float body=max(smoothstep(1.,1.-aa,length(s-vec2(0,.32))),step(abs(s.x),1.)*step(abs(s.y),.32)*smoothstep(1.,1.-aa,abs(s.x))); vec3 c=mix(vC.rgb*.74,vC.rgb,top); o=vec4(c,1.)*max(top,body)*vC.a; }
  else if(vT>-6.5){ // comet cone, tip at +x
    float x=(q.x+1.)*.5; float w=1.-x; float aa=fwidth(q.y)*1.5; float m=smoothstep(w+aa,w-aa,abs(q.y)); o=vec4(vC.rgb,1.)*m*vC.a*(.95-.35*x); }
  else { float g=smoothstep(1.,.25,r); o=vec4(vC.rgb,1.)*g*vC.a; } // soft shadow
  O=vec4(o.rgb,o.a*(1.-vA)); }`;

export const BALL_FS = HEAD + `
in vec2 q; flat in vec4 vC; uniform mat3 uRot; uniform int uPat; uniform vec3 uK1,uK2,uK3; uniform float uT;
const float F=1.618034;
float line(float d,float w){ float a=fwidth(d); return smoothstep(w+a,w-a,abs(d)); }
void main(){
  float r2=dot(q,q); float aa=fwidth(length(q)); float m=smoothstep(1.,1.-aa*1.6,sqrt(r2)); if(m<=0.) discard;
  vec3 N=vec3(q,sqrt(max(0.,1.-r2))); vec3 b=normalize(uRot*N); vec3 a=abs(b); vec3 c=uK1,em=vec3(0); float gloss=.5,flatn=.0;
  if(uPat==0){ // football
    float P=max(max(dot(a,normalize(vec3(0,1,F))),dot(a,normalize(vec3(1,F,0)))),dot(a,normalize(vec3(F,0,1))))/2.32744;
    float h1=0.,h2=0.; vec3 L[10]; L[0]=vec3(1,1,1);L[1]=vec3(-1,1,1);L[2]=vec3(1,-1,1);L[3]=vec3(1,1,-1);L[4]=vec3(1./F,0,F);L[5]=vec3(-1./F,0,F);L[6]=vec3(0,F,1./F);L[7]=vec3(0,F,-1./F);L[8]=vec3(F,1./F,0);L[9]=vec3(F,-1./F,0);
    for(int i=0;i<10;i++){ float h=dot(a,L[i])/1.7320508/2.26728; if(h>h1){h2=h1;h1=h;} else if(h>h2) h2=h; }
    float w=fwidth(P-h1); float pent=smoothstep(-w,w,P-h1); c=mix(uK1,uK3,smoothstep(.006+w*.5,.0,h1-h2)*.75); c=mix(c,uK2,pent); flatn=.25;
  } else if(uPat==1){ c*=.94+.1*step(.5,fract(sin(dot(floor(b*26.),vec3(12.9,78.2,37.7)))*4375.5)); float k=max(line(b.x,.028),line(b.y,.028)); k=max(k,line(length(b.yz-vec2(1.05,0))-.72,.03)); k=max(k,line(length(b.yz+vec2(1.05,0))-.72,.03)); c=mix(c,uK2,k); gloss=.25;
  } else if(uPat==2){ c*=.93+.14*vn(b.xy*22.+b.z*9.); float s=b.x*b.y*1.6-b.z*(1.-.0*b.z)*.62; float k=line(b.z-.62*(b.x*b.x-b.y*b.y)*1.25,.07); c=mix(c,uK2,k); gloss=.12;
  } else if(uPat==3){ float d=length(b.xy)*(b.z>0.?1.:9.); float w=fwidth(d); c=mix(c,uK2,smoothstep(.5+w,.5-w,d)); if(b.z>0.){ float t1=length(b.xy-vec2(0,-.13))-.115,t2=length(b.xy-vec2(0,.13))-.145; float k=min(abs(t1),abs(t2))-.036; float e=fwidth(k); c=mix(c,uK3,smoothstep(e,-e,k)); } gloss=1.1;
  } else if(uPat==4){ float an=atan(b.x,b.z)/6.2832*6.; float s=floor(an+3.); float k=mod(s,2.); vec3 al=mod(s,4.)<2.?uK2:uK3; c=mix(uK1,al,k); c=mix(c,uK1,smoothstep(.95,.96,a.y)); gloss=.8;
  } else if(uPat==5){ float f=b.z-.62*(b.x*b.x-b.y*b.y)*1.25; float k=line(f,.018); float st=step(.5,fract(atan(b.y,b.x)*9.))*smoothstep(.13,.11,abs(f)); c=mix(c,uK2,max(k,st*.9)); gloss=.3;
  } else if(uPat==6){ vec3 s=step(a.yzx,a)*step(a.zxy,a); float u=s.x>.5?b.y/a.x:s.y>.5?b.z/a.y:b.x/a.z; float v=u*1.5; c=s.x>.5?uK1:s.y>.5?uK2:uK3; float k=line(abs(u)-.34,.035); float ed=abs(max(a.x,max(a.y,a.z))-(a.x+a.y+a.z-max(a.x,max(a.y,a.z))-min(a.x,min(a.y,a.z)))); k=max(k,smoothstep(.04,.01,ed)); c=mix(c,c*.55,k); gloss=.4;
  } else if(uPat==7){ float an=atan(b.x,b.z); float w=vn(vec2(an*5.,b.y*6.))*.55+.3*vn(vec2(an*14.,b.y*13.)); float s=sin(an*7.+w*3.2-.8); c=mix(uK1,uK2,smoothstep(-.1,.35,s)); c=mix(c,uK3,smoothstep(.93,.97,a.y)); gloss=.7;
  } else if(uPat==8){ float n=vn(b.xy*13.+b.z*17.); c=mix(uK2,uK1,.45+.6*n); c=mix(c,uK3,smoothstep(.965,.975,b.y)); c=mix(c,uK3*.6,smoothstep(.992,.995,b.y)); gloss=.5;
  } else if(uPat==9){ float s=b.y*.9+.1; c=mix(uK2,uK1,smoothstep(-.9,.5,b.x*.4+b.z*.6+.3)); c=mix(c,uK2*.6,line(b.x,.012)*step(0.,b.y)); c=mix(c,uK3,smoothstep(.975,.982,b.y)); c=mix(c,uK3*.5,smoothstep(.993,.996,b.y)); gloss=1.3;
  } else if(uPat==10){ float n=fbm(b.xy*2.1+b.z*2.7+3.)+.25*fbm(b.zx*5.); float w=.012; c=mix(uK1*.85,uK1*1.1,fbm(b.yz*3.)); c=mix(c,mix(uK2,vec3(.82,.72,.42),smoothstep(.62,.78,n)),smoothstep(.56-w,.56+w,n)); c=mix(c,vec3(1),smoothstep(.86,.9,a.y+.06*vn(b.xz*7.))); c=mix(c,uK3,smoothstep(.55,.72,fbm(b.zy*3.1+b.x*2.+uT*.03))*.8); gloss=.45;
  } else if(uPat==11){ float y=b.y*7.+.7*fbm(vec2(atan(b.x,b.z)*2.5,b.y*8.)); float f=.5+.5*sin(y*1.9); c=mix(uK2,uK1,f); c=mix(c,uK3,smoothstep(.75,1.,sin(y*3.1))*.6); float s=length((b-normalize(vec3(.3,.35,.85)))*vec3(1.,1.7,1.)); c=mix(c,vec3(.8,.26,.14),smoothstep(.3,.24,s)); gloss=.2;
  } else if(uPat==12){ c=mix(uK1,uK2,.65*smoothstep(.45,.62,fbm(b.xy*2.+b.z*3.))); for(int i=0;i<9;i++){ float f=float(i); vec3 k=normalize(vec3(sin(f*2.4),cos(f*1.7+1.),sin(f*4.1+2.))); float s=.11+.13*fract(f*.37); float d=acos(clamp(dot(b,k),-1.,1.)); c=mix(c,uK2*.8,smoothstep(s,s-.04,d)*.75); c=mix(c,uK3,line(d-s,.022)*.6); } gloss=.1;
  } else if(uPat==13){ float tw=b.y*3.2; float an=atan(b.x,b.z)+tw; float s=sin(an*2.); c=mix(uK1,uK2,smoothstep(.55,.7,s)*(1.-.4*r2)); c=mix(c,uK3,smoothstep(.55,.7,-s)*(1.-.4*r2)); c=mix(c,vec3(1),.35*pow(1.-N.z,2.)); gloss=1.5;
  } else if(uPat==14){ float d=acos(clamp(b.z,-1.,1.)); float w=fwidth(d); c=mix(uK1,uK3,smoothstep(.55,.62,vn(vec2(atan(b.y,b.x)*7.,d*3.)))*smoothstep(1.,2.,d)*.75); float ir=smoothstep(.62+w,.62-w,d); vec3 iris=mix(uK2*.55,uK2*1.2,.3+.7*vn(vec2(atan(b.y,b.x)*9.,d*2.))); iris*=mix(1.,.5,smoothstep(.5,.62,d)); c=mix(c,iris,ir); c=mix(c,vec3(.03),smoothstep(.29+w,.29-w,d)); gloss=1.4;
  } else if(uPat==15){ float la=asin(clamp(b.y,-1.,1.)); float rows=9.; float ry=floor(la/3.1416*rows*1.+.5*0.); float cl=max(.18,cos((ry+.5)/rows*3.1416)); float cols=floor(20.*cl); vec2 g=vec2(atan(b.x,b.z)/6.2832*cols,la/3.1416*rows); vec2 f=abs(fract(g)-.5); float q1=h21(floor(g)+3.); float tw=pow(.5+.5*sin(q1*40.+dot(floor(g),vec2(1.7,2.3))+N.x*4.+uT*2.),4.); c=mix(mix(uK2,uK3,q1),uK1,.35+.65*tw); c+=tw*.25; c*=mix(1.,.45,smoothstep(.41,.47,max(f.x,f.y))); gloss=.7;
  } else if(uPat==16){ float t1=N.y*1.4+.35*vn(b.xy*2.+b.z); float r=.5-.5*t1; c=mix(uK2,uK1,smoothstep(.1,.5,r)); c=mix(c,uK3,smoothstep(.62,.85,r)); c=mix(c,uK1*.75,smoothstep(.9,1.05,r)); float s=line(length(b.xy)-.55,.03)*step(0.,a.z); c=mix(c,uK2,s*.55); gloss=1.6;
  } else if(uPat==17){ vec3 v=voro(b.xy*2.3+b.z*1.9+3.,1.+uT*.3); c=uK1*(.7+.6*v.z); float k=smoothstep(.14,.0,v.y); c=mix(c,uK2,k); em=mix(uK2,uK3,k)*k*.55*(.75+.25*sin(uT*3.)); gloss=.2;
  } else if(uPat==18){ if(b.z>0.){ vec2 u=b.xy; float e=min(length((u-vec2(-.27,-.2))*vec2(1.5,1.)),length((u-vec2(.27,-.2))*vec2(1.5,1.)))-.16; float w=fwidth(u.y)*1.4; c=mix(c,uK2,smoothstep(w,-w,e)); c=mix(c,vec3(1),smoothstep(.055,.03,min(length(u-vec2(-.24,-.27)),length(u-vec2(.3,-.27))))); float mo=max(length(u-vec2(0,.12))-.42,.16-u.y); c=mix(c,uK2,smoothstep(w,-w,mo)); c=mix(c,uK3,smoothstep(w,-w,max(mo+.05,length(u-vec2(0,.6))-.26))); } gloss=.8;
  } else if(uPat==19){ float s=1e3; for(int i=0;i<8;i++){ float f=float(i); vec3 k=normalize(vec3(sin(f*2.399)*1.,.25+cos(f*1.9)*.8,cos(f*2.399))); s=min(s,acos(clamp(dot(b,k),-1.,1.))-.23); } float w=fwidth(s); c=mix(c,uK2,smoothstep(w,-w,s)); c=mix(c,uK2,line(b.x,.03)); c=mix(c,uK2,smoothstep(.72,.74,b.y)); float ey=min(length(b-normalize(vec3(.35,.85,.45))),length(b-normalize(vec3(-.35,.85,.45))))-.14; c=mix(c,uK3,smoothstep(.02,0.,ey)); gloss=1.1;
  } else if(uPat==20){ c=mix(uK1*.85,uK3,fbm(b.xy*4.+b.z*5.)); for(int i=0;i<16;i++){ float f=float(i); float y=1.-2.*(f+.5)/16.; float rr=sqrt(1.-y*y); vec3 k=vec3(cos(f*2.399)*rr,y,sin(f*2.399)*rr); float d=length(b-k); float s=.15+.06*fract(f*.61)+.03*vn(b.xy*8.); c=mix(c,uK1*.62,smoothstep(s+.05,s,d)); c=mix(c,uK2*(1.+.8*smoothstep(s*.7,0.,length(b-k+vec3(.03,.05,0)))),smoothstep(s,s-.02,d)); } gloss=.15;
  } else if(uPat==21){ vec3 s=step(a.yzx,a)*step(a.zxy,a); vec2 u=s.x>.5?b.yz:s.y>.5?b.zx:b.xy; float g=dot(u,s.x>.5?vec2(.9,.43):s.y>.5?vec2(.5,.86):vec2(-.7,.7))+.12*sin(u.x*3.); float f=abs(fract(g*8.5)-.5); c=mix(uK2,uK1,smoothstep(.0,.2,.5-f)); c=mix(c,uK3,smoothstep(.2,.0,f)*.6); gloss=.12;
  } else if(uPat==22){ float e=pow(1.-N.z,1.6); c=mix(uK1,uK2,.25+.75*e); float k=smoothstep(.12,.1,length(b-normalize(vec3(.4,.2,.8))))+smoothstep(.08,.06,length(b-normalize(vec3(-.5,-.3,.6))))+smoothstep(.16,.14,length(b-normalize(vec3(-.2,.6,-.6)))); c=mix(c,uK3,k*.6); em=uK1*.12; gloss=1.6;
  } else if(uPat==23){ float d=length(q); c=uK1; float an=atan(q.y,q.x*1.); float sw=.5+.5*sin(an*3.-uT*5.+d*9.); float ri=smoothstep(.45,.75,d)*(1.-smoothstep(.93,1.,d)*.4); em=mix(uK2,uK3,sw)*ri*(.75+.35*sw); c=mix(c,uK2*.4,smoothstep(.3,.7,d)); gloss=0.; flatn=1.;
  } else if(uPat==24){ vec3 k=normalize(floor(b*2.2)+.5); float s=dot(k,normalize(vec3(.3,.8,.5))); c=mix(uK2,uK1,.5+.5*s); vec3 f=abs(fract(b*2.2)-.5); float e=max(f.x,max(f.y,f.z)); c=mix(c,uK3,smoothstep(.42,.49,e)*.8); gloss=1.4;
  } else if(uPat==25){ c=mix(uK1*.8,uK1,.5+.5*b.y); vec2 g=vec2(atan(b.x,b.z)/6.2832*11.,b.y*4.); g.x+=.5*mod(floor(g.y),2.); vec2 f=(fract(g)-.5)*vec2(1.5,1.); float d=length(f*vec2(1.,.62)); c=mix(c,uK1*.55,smoothstep(.22,.13,d)); c=mix(c,uK2,smoothstep(.13,.1,d)); float lf=b.y-.74-.13*sin(atan(b.x,b.z)*6.); c=mix(c,uK3,smoothstep(0.,.02,lf)); gloss=.8;
  } else if(uPat==26){ float d=length(b.xy); float an=atan(b.y,b.x); c=mix(uK1*.8,uK1,.5+.5*sin(an*24.)); c=mix(c,uK2,smoothstep(.36,.2,d*(1.+.08*sin(an*8.)))); float k=an/6.2832*15.; float s=length(vec2((fract(k)-.5)*d*.42,(d-.47)*.55)); c=mix(c,uK3,smoothstep(.05,.035,s)); c=mix(c,vec3(.48,.32,.16)*(.85+.3*vn(b.xy*20.)),smoothstep(.84,.88,d)); gloss=.6;
  } else { float an=atan(b.x,b.z); float s=abs(sin(an*5.)); c=mix(uK2,uK1,smoothstep(0.,.55,s)); c=mix(c,uK3,smoothstep(.93,.95,b.y)); gloss=.5; }
  vec3 Ld=normalize(vec3(-.42,-.6,.72)); float d=max(dot(N,Ld),0.); float dl=mix(.5+.62*d,.78+.27*d,flatn); if(uPat==23) dl=1.;
  c=c*dl; c+=gloss*.62*smoothstep(.962,.995,dot(N,normalize(Ld+vec3(0,0,.55)))); c+=.13*pow(1.-N.z,3.)*(uPat==23?0.:1.)*smoothstep(-.2,.8,-q.y); c+=em;
  O=vec4(c,1.)*m;
}`;
export const BALL_VS = `#version 300 es
uniform vec2 uRes,uOrg,uPos,uSize; uniform float uCell; out vec2 q; flat out vec4 vC;
void main(){ q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vC=vec4(1); vec2 px=(uPos+q*uSize)*uCell+uOrg; gl_Position=vec4(px.x/uRes.x*2.-1.,1.-px.y/uRes.y*2.,0,1); }`;

/**
 * One of a shader's looks alone. All 28 balls or 15 liquids in one program took some graphics drivers 7 seconds to compile, one look takes
 * a tenth of a second. `name` is the uniform the looks are told apart by: its chain of `if(name==0){ … } else if …`, which starts each
 * branch on a line of its own with two spaces, becomes #if … #elif … #else.
 */
export function only(src, name, k) {
  let inside = false;
  const first = new RegExp(`^  if\\(${name}==(\\d+)\\)\\{(.*)$`), next = new RegExp(`^  \\} else if\\(${name}==(\\d+)\\)\\{(.*)$`);
  return src.split('\n').map(l => {
    let m;
    if ((m = l.match(first))) { inside = true; return `#if ${name}_IS==${m[1]}\n{${m[2]}`; }
    if (!inside) return l;
    if ((m = l.match(next))) return `}\n#elif ${name}_IS==${m[1]}\n{${m[2]}`;
    if ((m = l.match(/^  \} else \{(.*)$/))) { if (!m[1].endsWith(' }')) return `}\n#else\n{${m[1]}`; inside = false; return `}\n#else\n{${m[1]}\n#endif`; }
    if (l === '  }') { inside = false; return '}\n#endif'; }
    return l;
  }).join('\n').replace('#version 300 es', `#version 300 es\n#define ${name}_IS ${k}`).replace(`uniform int ${name};`, `const int ${name}=${k};`);
}
