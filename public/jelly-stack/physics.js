// Soft-body engine: every jelly is a lattice of small quads solved with XPBD.
// Springs give elasticity, a stiff area constraint gives pressure (squash one way,
// bulge the other), along-edge damping gives viscosity, and slow creep of the rest
// lengths lets a loaded jelly settle like real gelatine.
'use strict';
const W=9,H=18,DANGER=2.6,N=3,S=.985/N,R=.02;
const P={g:30,E:1500,K:26000,visc:42,creep:2.2,stick:2600,mu:.2,muWall:.05,muFloor:.35,soft:1,gx:0,gMul:1};
const SHAPES=[
 [[0,0],[1,0],[2,0],[3,0]],[[0,0],[1,0],[0,1],[1,1]],[[1,0],[0,1],[1,1],[2,1]],
 [[1,0],[2,0],[0,1],[1,1]],[[0,0],[1,0],[1,1],[2,1]],[[0,0],[0,1],[1,1],[2,1]],[[2,0],[0,1],[1,1],[2,1]]];
const dim=t=>[Math.max(...SHAPES[t].map(c=>c[0]))+1,Math.max(...SHAPES[t].map(c=>c[1]))+1];

const CN=9000,CE=36000,CQ=7000,CB=9000,f=n=>new Float64Array(n),ii=n=>new Int32Array(n);
const X=f(CN),Y=f(CN),PX=f(CN),PY=f(CN),VX=f(CN),VY=f(CN),WI=f(CN),BID=ii(CN),PRV=ii(CN),NXT=ii(CN);
const EI=ii(CE),EJ=ii(CE),ER=f(CE),E0=f(CE),EA=f(CE);
const QA=ii(CQ),QB=ii(CQ),QC=ii(CQ),QD=ii(CQ);
const BA=ii(CB),BB=ii(CB),BO=ii(CB);
let nN=0,nE=0,nQ=0,nB=0,bodies=[],uid=1;
const AREA=S*S;

// Build topology for a set of lattice quads [i,j]; at(i,j) returns the node's state.
function makeBody(type,color,quads,at){
 const key=(i,j)=>i*64+j,map=new Map,b={id:uid++,type,color,quads:[],edges:[],loop:[],ni:[],nj:[],st:{x:[],y:[],vx:[],vy:[],er:null},lat:quads,age:0,vy:0,vx:0,active:false,sq:0,blink:Math.random()*4,start:0,e0:0};
 const node=(i,j)=>{const k=key(i,j);let n=map.get(k);if(n===undefined){n=b.ni.length;map.set(k,n);b.ni.push(i);b.nj.push(j);const p=at(i,j);b.st.x.push(p[0]);b.st.y.push(p[1]);b.st.vx.push(p[2]||0);b.st.vy.push(p[3]||0)}return n};
 const seen=new Map,dir=[];
 for(const [i,j] of quads){
  const a=node(i,j),c1=node(i+1,j),c=node(i+1,j+1),d=node(i,j+1);b.quads.push([a,c1,c,d]);
  for(const [p,q] of [[a,c1],[c1,c],[c,d],[d,a]]){const k=p<q?p*4096+q:q*4096+p;seen.set(k,(seen.get(k)||0)+1);dir.push([p,q,k])}
  b.edges.push([a,c,1],[c1,d,1]);
 }
 for(const k of seen.keys())b.edges.push([k>>12,k&4095,0]);
 const out=new Map;for(const [p,q,k] of dir)if(seen.get(k)===1){if(!out.has(p))out.set(p,[]);out.get(p).push(q)}
 let best=[];
 while(out.size){let s=out.keys().next().value,p=s,l=[];do{l.push(p);const o=out.get(p);if(!o)break;const q=o.pop();if(!o.length)out.delete(p);p=q}while(p!==s&&l.length<500);if(l.length>best.length)best=l}
 b.loop=best;b.n=b.ni.length;
 const mass=new Array(b.n).fill(0);for(const q of b.quads)for(const n of q)mass[n]+=1/36;b.mass=mass;
 let cx=0,cy=0,m=0;for(let k=0;k<b.n;k++){cx+=mass[k]*b.ni[k];cy+=mass[k]*b.nj[k];m+=mass[k]}
 cx/=m;cy/=m;b.m=m;b.rx=b.ni.map(i=>(i-cx)*S);b.ry=b.nj.map(j=>(j-cy)*S);b.c0=[cx,cy];
 // the face sits on the quad nearest the middle of mass
 let bd=1e9;b.quads.forEach((q,k)=>{const d=(quads[k][0]+.5-cx)**2+(quads[k][1]+.5-cy)**2;if(d<bd){bd=d;b.face=k}});
 b.bub=[];for(let k=0;k<Math.ceil(quads.length/9);k++)b.bub.push([Math.random()*quads.length|0,Math.random(),Math.random(),.02+Math.random()*.045]);
 return b;
}
function pull(){for(const b of bodies)if(!b.st){const s=b.start,e=s+b.n,g=a=>Array.from(a.subarray(s,e));b.st={x:g(X),y:g(Y),vx:g(VX),vy:g(VY),er:Array.from(ER.subarray(b.e0,b.e0+b.edges.length))}}}
function layout(){
 nN=nE=nQ=nB=0;
 bodies.forEach((b,bi)=>{
  b.start=nN;b.e0=nE;b.q0=nQ;const s=nN,t=b.st;b.st=null;
  for(let k=0;k<b.n;k++){X[nN]=PX[nN]=t.x[k];Y[nN]=PY[nN]=t.y[k];VX[nN]=t.vx[k];VY[nN]=t.vy[k];WI[nN]=1/b.mass[k];BID[nN]=bi;PRV[nN]=NXT[nN]=-1;nN++}
  b.edges.forEach((e,k)=>{EI[nE]=s+e[0];EJ[nE]=s+e[1];const r=e[2]?S*Math.SQRT2:S;E0[nE]=r;ER[nE]=t.er?t.er[k]:r;EA[nE]=e[2]?2:1;nE++});
  for(const q of b.quads){QA[nQ]=s+q[0];QB[nQ]=s+q[1];QC[nQ]=s+q[2];QD[nQ]=s+q[3];nQ++}
  const L=b.loop,n=L.length;for(let k=0;k<n;k++){const a=s+L[k],c=s+L[(k+1)%n];BA[nB]=a;BB[nB]=c;BO[nB]=bi;nB++;NXT[a]=c;PRV[c]=a}
 });
 wire();
}
function addBody(b){pull();bodies.push(b);layout()}
function removeBody(b){dropBodies(new Set([b]))}

const GW=(W+2)*2,GH=(H+8)*2,head=ii(GW*GH),nxt=ii(CB),GN=ii(60000),GC=ii(60001),CD=ii(300000);
let nG=0;const cellOf=(x,y)=>{let i=(x+1)*2|0,j=(y+7)*2|0;i=i<0?0:i>=GW?GW-1:i;j=j<0?0:j>=GH?GH-1:j;return j*GW+i};
const tmp=[];
function broad(){
 head.fill(-1);
 for(let e=0;e<nB;e++){const a=BA[e],b=BB[e],c=cellOf((X[a]+X[b])/2,(Y[a]+Y[b])/2);nxt[e]=head[c];head[c]=e}
 nG=0;let nc=0;
 for(let e0=0;e0<nB;e0++){
  const p=BA[e0],c=cellOf(X[p],Y[p]),ci=c%GW,cj=(c/GW)|0,bi=BO[e0];tmp.length=0;
  for(let j=Math.max(0,cj-1);j<=cj+1&&j<GH;j++)for(let i=Math.max(0,ci-1);i<=ci+1&&i<GW;i++)
   for(let e=head[j*GW+i];e>=0;e=nxt[e])if(BO[e]!==bi){const a=BA[e],b=BB[e],dx=(X[a]+X[b])/2-X[p],dy=(Y[a]+Y[b])/2-Y[p];if(dx*dx+dy*dy<.32)tmp.push(BO[e]*CB+e)}
  if(!tmp.length)continue;
  if(tmp.length>1)tmp.sort((a,b)=>a-b);
  let last=-1;for(const t of tmp){const o=(t/CB)|0;if(o!==last){if(nG>=59990)return;GN[nG]=p;GC[nG]=nc;nG++;last=o}if(nc<299999)CD[nc++]=t%CB}
  GC[nG]=nc;
 }
}
const touch=new Uint8Array(4000);
function contacts(){
 const mu=P.mu;
 for(let g=0;g<nG;g++){
  const p=GN[g],px=X[p],py=Y[p];let bd=.3,be=-1,bt=0,bx=0,by=0;
  for(let k=GC[g],K=GC[g+1];k<K;k++){
   const e=CD[k],a=BA[e],b=BB[e],ax=X[a],ay=Y[a],ex=X[b]-ax,ey=Y[b]-ay;
   let t=((px-ax)*ex+(py-ay)*ey)/(ex*ex+ey*ey+1e-12);t=t<0?0:t>1?1:t;
   const dx=px-ax-ex*t,dy=py-ay-ey*t,d=dx*dx+dy*dy;if(d<bd){bd=d;be=e;bt=t;bx=dx;by=dy}
  }
  if(be<0)continue;
  const a=BA[be],b=BB[be];let nx,ny;
  if(bt<=0||bt>=1){const v=bt<=0?a:b,q=PRV[v],r=NXT[v],l1=Math.hypot(X[v]-X[q],Y[v]-Y[q])+1e-9,l2=Math.hypot(X[r]-X[v],Y[r]-Y[v])+1e-9;nx=(Y[v]-Y[q])/l1+(Y[r]-Y[v])/l2;ny=-(X[v]-X[q])/l1-(X[r]-X[v])/l2}
  else{nx=Y[b]-Y[a];ny=X[a]-X[b]}
  const side=bx*nx+by*ny,d=Math.sqrt(bd),C=side>=0?R-d:R+d;if(C<=0)continue;
  if(d>1e-7){const s=(side>=0?1:-1)/d;nx=bx*s;ny=by*s}else{const l=Math.hypot(nx,ny)+1e-9;nx/=l;ny/=l}
  const wa=WI[a]*(1-bt),wb=WI[b]*bt,ws=WI[p]+wa*(1-bt)+wb*bt,l=Math.min(C,.12)/ws;
  let jx=nx*l,jy=ny*l;
  const rx=(X[p]-PX[p])-((X[a]-PX[a])*(1-bt)+(X[b]-PX[b])*bt),ry=(Y[p]-PY[p])-((Y[a]-PY[a])*(1-bt)+(Y[b]-PY[b])*bt);
  const tv=-rx*ny+ry*nx,mx=mu*C,ft=(tv>mx?mx:tv<-mx?-mx:tv)/ws;jx+=ny*ft;jy-=nx*ft;
  X[p]+=jx*WI[p];Y[p]+=jy*WI[p];X[a]-=jx*wa;Y[a]-=jy*wa;X[b]-=jx*wb;Y[b]-=jy*wb;
  if(ny<-.35)touch[BID[p]]=1;else if(ny>.35)touch[BO[be]]=1;
 }
 const lo=R,hi=W-R,fl=H-R;
 for(let i=0;i<nN;i++){
  if(X[i]<lo){X[i]=lo;Y[i]-=(Y[i]-PY[i])*P.muWall}else if(X[i]>hi){X[i]=hi;Y[i]-=(Y[i]-PY[i])*P.muWall}
  if(Y[i]>fl){Y[i]=fl;X[i]-=(X[i]-PX[i])*P.muFloor;touch[BID[i]]=1}
 }
}
// drive(h) lets the game steer the active piece before each substep
function simulate(dt,sub,drive){
 const h=dt/sub,ih2=1/(h*h),a1=P.soft/P.E*ih2,a2=a1*2.2,aq=AREA/P.K*ih2*P.soft;
 const kd=1-Math.exp(-h*P.visc),cr=1-Math.exp(-h*P.creep);
 for(let s=0;s<sub;s++){
  if(s%4===0)broad();
  if(drive)drive(h);
  const gy=P.g*P.gMul*h,gx=P.gx*h;
  for(const b of bodies)if(!b.active)for(let i=b.start,e=i+b.n;i<e;i++){VY[i]+=gy;VX[i]+=gx}
  for(let i=0;i<nN;i++){const v=VX[i]*VX[i]+VY[i]*VY[i];if(v>1600){const k=40/Math.sqrt(v);VX[i]*=k;VY[i]*=k}PX[i]=X[i];PY[i]=Y[i];X[i]+=VX[i]*h;Y[i]+=VY[i]*h}
  for(let e=0;e<nE;e++){
   const i=EI[e],j=EJ[e],dx=X[j]-X[i],dy=Y[j]-Y[i],l=Math.sqrt(dx*dx+dy*dy)+1e-9,wi=WI[i],wj=WI[j];
   const k=(l-ER[e])/(wi+wj+(EA[e]===1?a1:a2))/l;X[i]+=dx*k*wi;Y[i]+=dy*k*wi;X[j]-=dx*k*wj;Y[j]-=dy*k*wj;
  }
  for(let q=0;q<nQ;q++){
   const a=QA[q],b=QB[q],c=QC[q],d=QD[q],ux=(X[c]-X[a])*.5,uy=(Y[c]-Y[a])*.5,vx=(X[d]-X[b])*.5,vy=(Y[d]-Y[b])*.5;
   const C=2*(ux*vy-vx*uy)-AREA,gu=ux*ux+uy*uy,gv=vx*vx+vy*vy;
   const l=-C/((WI[a]+WI[c])*gv+(WI[b]+WI[d])*gu+aq);
   X[a]-=l*WI[a]*vy;Y[a]+=l*WI[a]*vx;X[c]+=l*WI[c]*vy;Y[c]-=l*WI[c]*vx;
   X[b]+=l*WI[b]*uy;Y[b]-=l*WI[b]*ux;X[d]-=l*WI[d]*uy;Y[d]+=l*WI[d]*ux;
  }
  bondSolve(ih2);contacts();
  const ih=1/h;for(let i=0;i<nN;i++){VX[i]=(X[i]-PX[i])*ih;VY[i]=(Y[i]-PY[i])*ih}
  for(let e=0;e<nE;e++){
   const i=EI[e],j=EJ[e],dx=X[j]-X[i],dy=Y[j]-Y[i],l2=dx*dx+dy*dy+1e-9,wi=WI[i],wj=WI[j];
   const k=((VX[j]-VX[i])*dx+(VY[j]-VY[i])*dy)/l2*kd/(wi+wj);VX[i]+=dx*k*wi;VY[i]+=dy*k*wi;VX[j]-=dx*k*wj;VY[j]-=dy*k*wj;
  }
  bondDamp(1-Math.exp(-h*30));
  if(s===0){const c=1-Math.pow(1-cr,sub);for(let e=0;e<nE;e++){
   const i=EI[e],j=EJ[e],r0=E0[e],l=Math.hypot(X[j]-X[i],Y[j]-Y[i]),st=l/ER[e]-1;let r=ER[e];
   if(st>.05||st<-.05)r+=(l-r)*c;r+=(r0-r)*c*.06;ER[e]=r<r0*.74?r0*.74:r>r0*1.3?r0*1.3:r}}
 }
}
// Welds: boundary nodes of same-colored jellies stick to each other's skin and pull
// it closed, so two pieces zip together into one mass.
let bonds=[],bset=new Set;const BM=9000,B0=ii(BM),B1=ii(BM),B2=ii(BM),BT=f(BM);let nW=0;
const bkey=(b,k,o)=>(b.id%60000*600+k)*60000+o.id%60000;
function wire(){nW=0;for(const w of bonds){if(nW>=BM)break;B0[nW]=w.b.start+w.k;B1[nW]=w.o.start+w.i;B2[nW]=w.o.start+w.j;BT[nW]=w.t;nW++}}
function weld(){
 let made=false;
 for(let g=0;g<nG;g++){
  const p=GN[g],b=bodies[BID[p]],o=bodies[BO[CD[GC[g]]]];if(b.color!==o.color||b.active||o.active)continue;
  let bd=.022,be=-1,bt=0;for(let k=GC[g];k<GC[g+1];k++){const e=CD[k],a=BA[e],c=BB[e],ex=X[c]-X[a],ey=Y[c]-Y[a];let t=((X[p]-X[a])*ex+(Y[p]-Y[a])*ey)/(ex*ex+ey*ey+1e-12);t=t<0?0:t>1?1:t;const dx=X[p]-X[a]-ex*t,dy=Y[p]-Y[a]-ey*t,d=dx*dx+dy*dy;if(d<bd){bd=d;be=e;bt=t}}
  if(be<0)continue;const key=bkey(b,p-b.start,o);if(bset.has(key))continue;bset.add(key);
  bonds.push({b,k:p-b.start,o,i:BA[be]-o.start,j:BB[be]-o.start,t:bt,key});made=true;
 }
 const n=bonds.length;bonds=bonds.filter(w=>{const p=w.b.start+w.k,a=w.o.start+w.i,c=w.o.start+w.j,d=Math.hypot(X[p]-X[a]*(1-w.t)-X[c]*w.t,Y[p]-Y[a]*(1-w.t)-Y[c]*w.t);if(d<.75)return true;bset.delete(w.key);return false});
 if(made||n!==bonds.length)wire();
}
function bondSolve(ih2){
 const al=P.soft/P.stick*ih2;
 for(let w=0;w<nW;w++){const p=B0[w],a=B1[w],c=B2[w],t=BT[w],wa=WI[a]*(1-t),wc=WI[c]*t,dx=X[p]-X[a]*(1-t)-X[c]*t,dy=Y[p]-Y[a]*(1-t)-Y[c]*t,l=1/(WI[p]+wa*(1-t)+wc*t+al);
  X[p]-=dx*l*WI[p];Y[p]-=dy*l*WI[p];X[a]+=dx*l*wa;Y[a]+=dy*l*wa;X[c]+=dx*l*wc;Y[c]+=dy*l*wc}
}
function bondDamp(k){for(let w=0;w<nW;w++){const p=B0[w],a=B1[w],c=B2[w],t=BT[w],wa=WI[a]*(1-t),wc=WI[c]*t,l=k/(WI[p]+wa*(1-t)+wc*t),dx=(VX[p]-VX[a]*(1-t)-VX[c]*t)*l,dy=(VY[p]-VY[a]*(1-t)-VY[c]*t)*l;VX[p]-=dx*WI[p];VY[p]-=dy*WI[p];VX[a]+=dx*wa;VY[a]+=dy*wa;VX[c]+=dx*wc;VY[c]+=dy*wc}}
// Group welded bodies; each cluster knows its reach towards both walls.
function clusters(){
 const find=b=>{while(b.up!==b)b=b.up=b.up.up;return b};for(const b of bodies)b.up=b;
 for(const w of bonds){const a=find(w.b),c=find(w.o);if(a!==c)(a.id<c.id?(c.up=a):(a.up=c))}
 const m=new Map;for(const b of bodies){if(b.active)continue;const r=find(b);let c=m.get(r);if(!c)m.set(r,c={root:r,list:[],x0:99,x1:-99,y0:0,y1:0,color:b.color});c.list.push(b);for(let i=b.start,e=i+b.n;i<e;i++){if(X[i]<c.x0){c.x0=X[i];c.y0=Y[i]}if(X[i]>c.x1){c.x1=X[i];c.y1=Y[i]}}}
 return[...m.values()];
}
function dropBodies(set){pull();bodies=bodies.filter(b=>!set.has(b));bonds=bonds.filter(w=>{if(set.has(w.b)||set.has(w.o)){bset.delete(w.key);return false}return true});layout()}
function quadsOf(t){const q=[];for(const [cx,cy] of SHAPES[t])for(let i=0;i<N;i++)for(let j=0;j<N;j++)q.push([cx*N+i,cy*N+j]);return q}
function spawnPiece(t,color,cx,cy){const [w,h]=dim(t);return makeBody(t,color,quadsOf(t),(i,j)=>[cx+(i-w*N/2)*S,cy+(j-h*N/2)*S,0,0])}
