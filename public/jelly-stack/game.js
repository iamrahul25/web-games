'use strict';
// One save, { best, sound, music, faces }. It is read again before every write, so two open tabs never lose a best.
const KEY='jelly-stack-v1',load=()=>{try{const s=JSON.parse(localStorage.getItem(KEY));return s&&typeof s==='object'&&!Array.isArray(s)?s:{}}catch(e){return{}}};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,store={get(k,d){const v=load()[k];return typeof v===typeof d&&(typeof v!=='number'||v>=0&&v<Infinity)?v:d},set(k,v){const s=load();s[k]=k==='best'?Math.max(v,store.get('best',0)):v;try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}};
let mode='title',pieces=0,A=null,bag=[],queue=[],hold=null,canHold=true,score=0,shown=0,best=store.get('best',0),level=1,pops_=0,combo=0,topCombo=0,juice=0,jam=0,time=0,spawnT=.3,charge=null,slow=1,shakeT=0,quake=0,happy=0,danger=0,goo=[],beads=[],pops=[],rings=[],cl=[],span=new Map,palBag=[],pieceClear=false,sinceLock=9,warnT=0,sub=9,cost=0,botT=0;
const snd={s:store.get('sound',true),m:store.get('music',true)};
const draw7=()=>{if(!bag.length){bag=[0,1,2,3,4,5,6];for(let i=6;i>0;i--){const j=Math.random()*(i+1)|0;[bag[i],bag[j]]=[bag[j],bag[i]]}}return bag.pop()};
const ASSIST=[.75,.65,.55,.45,.36];
const drawC=()=>{
 // All four flavors from the start. Some draws favor the color nearest to bridging the jar, more so on level 1.
 const n=COL.length;if(Math.random()<ASSIST[Math.min(level,ASSIST.length)-1]){let b=null,s=3;for(const c of cl){const top=Math.min(...c.list.map(o=>{let y=99;for(let i=o.start;i<o.start+o.n;i++)y=Math.min(y,Y[i]);return y})),v=c.x1-c.x0-(top-skyline())*.8;if(v>s){s=v;b=c}}if(b&&!(b.color===queue.at(-1)?.[1]&&b.color===queue.at(-2)?.[1]))return b.color}
 if(!palBag.length){for(let k=0;k<2;k++)for(let c=0;c<n;c++)palBag.push(c);for(let i=palBag.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[palBag[i],palBag[j]]=[palBag[j],palBag[i]]}}return palBag.pop()},skyline=()=>{let y=H;for(const c of cl)for(const o of c.list)for(let i=o.start;i<o.start+o.n;i++)if(Y[i]<y)y=Y[i];return y},drawP=()=>[draw7(),drawC()];
const rotv=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
const pop=(t,x,y,s=1,c='#e01e52')=>pops.push({t,x,y,s,c,a:0});
function theme(){themeN=level-1;drawStage()}
function hud(){$('level').textContent=level;$('best').textContent=Math.max(best,score).toLocaleString();mini($('nextc'),queue.slice(0,3));mini($('nextm'),queue.slice(0,1));mini($('holdc'),[hold],!canHold);const s=$('sq');s.firstChild.style.width=juice*100+'%';s.classList.toggle('on',juice>=1)}
function reset(){bodies=[];bonds=[];bset.clear();layout();nG=0;A=null;bag=[];palBag=[];queue=[drawP(),drawP(),drawP(),drawP()];hold=null;canHold=true;score=shown=pops_=pieces=combo=topCombo=juice=jam=danger=0;level=1;spawnT=.25;charge=null;goo=[];beads=[];pops=[];rings=[];cl=[];span.clear();pieceClear=false;P.gMul=P.soft=1;P.gx=0;themeN=0;if(U)drawStage();hud()}
function start(){End.hide();GS.level(1);GS.best(r=>{if(r.best>best){best=r.best;store.set('best',best);hud()}});document.body.classList.remove('title');Snd.init();Snd.set(snd.s,snd.m);Snd.level(1);reset();mode='play';$('over').hidden=true;$('go').blur()}
function panel(t,p,b,keys){$('ot').innerHTML=t;$('op').textContent=p;$('go').textContent=b;$('ok').textContent=keys||'';$('over').hidden=false}
const KEYS=matchMedia('(pointer:coarse)').matches?'Drag to move. Tap to turn. Flick down to drop.':'Arrows move and turn. Space drops. C holds. E shakes the jar.';
function pause(){if(mode==='play'){mode='pause';pops=[];show();panel('Paused','The jelly is holding still for you.','Keep going',KEYS)}else if(mode==='pause'){mode='play';$('over').hidden=true}}
function end(){mode='over';pops=[];T=null;Snd.over();if(A)A.b.active=false;A=null;const record=score>best;if(record){best=score;store.set('best',best)}hud();GS.score(score);End.show({score,best,record,bursts:pops_,combo:topCombo})}

function spawn(t){
 if(t==null){t=queue.shift();queue.push(drawP())}
 const co=t[1];t=t[0];const [w,h]=dim(t),b=spawnPiece(t,co,Math.floor((W-w)/2)+w/2,-.5);b.active=true;addBody(b);
 A={b,t,k:0,cx:Math.floor((W-w)/2)+w/2,ang:0,lock:0,nudge:0,soft:false,off:[(b.c0[0]-w*N/2)*S,(b.c0[1]-h*N/2)*S],block:0,x:0,y:0,vy:0};fit();hud();
}
const size=()=>{const [w,h]=dim(A.t);return A.k%2?[h,w]:[w,h]};
function fit(){const w=size()[0];A.left=Math.max(0,Math.min(W-w,Math.round(A.cx-w/2-.01)))}
function move(d){if(!A)return;const w=size()[0],l=Math.max(0,Math.min(W-w,A.left+d));if(l!==A.left){A.left=l;A.cx=l+w/2;A.block=0;ease();Snd.move()}}
function turn(d){if(!A)return;A.k=(A.k+d+4)%4;A.ang+=d*Math.PI/2;fit();ease();Snd.turn()}
function ease(){if(A.nudge++<12)A.lock=Math.min(A.lock,.08)}
function release(v){const b=A.b;b.active=false;b.age=0;if(v){for(let i=b.start;i<b.start+b.n;i++)VY[i]=v;b.drop=true}A=null;canHold=true;combo=pieceClear?combo:0;pieceClear=false;sinceLock=0;spawnT=v?.4:.14;pieces++}
function hard(){if(!A)return;const d=Math.max(0,H-A.y|0);if(mode==='play')score+=d;rings.push({x:A.x,y:A.y,w:size()[0]/2,a:0});release(slam())}
// the further a slam falls, the harder it lands and the flatter it squashes
function slam(){const b=A.b;let x0=99,x1=-9,bot=0,top=H;for(let i=b.start;i<b.start+b.n;i++){x0=Math.min(x0,X[i]);x1=Math.max(x1,X[i]);bot=Math.max(bot,Y[i])}for(const o of bodies)if(o!==b)for(let i=o.start;i<o.start+o.n;i++)if(X[i]>x0&&X[i]<x1&&Y[i]>bot&&Y[i]<top)top=Y[i];return 11+1.55*Math.max(0,top-bot)}
function doHold(){if(!A||!canHold||mode!=='play')return;const t=[A.t,A.b.color];removeBody(A.b);A=null;const h=hold;hold=t;canHold=false;if(h==null)spawn();else spawn(h);canHold=false;Snd.turn();hud()}
function shakeJar(){if(juice<1||jam>0||mode!=='play')return;juice=0;jam=1.5;Snd.shake();pop('Shake it!',W/2,8,1.5);hud()}

function drive(h){
 if(!A)return;const b=A.b,s=b.start,n=b.n;let m=0,cx=0,cy=0,vx=0,vy=0;
 for(let k=0;k<n;k++){const w=b.mass[k],i=s+k;m+=w;cx+=X[i]*w;cy+=Y[i]*w;vx+=VX[i]*w;vy+=VY[i]*w}cx/=m;cy/=m;vx/=m;vy/=m;
 let co=0,si=0,L=0,I=0;for(let k=0;k<n;k++){const i=s+k,w=b.mass[k],x=X[i]-cx,y=Y[i]-cy;co+=w*(b.rx[k]*x+b.ry[k]*y);si+=w*(b.rx[k]*y-b.ry[k]*x);L+=w*(x*(VY[i]-vy)-y*(VX[i]-vx));I+=w*(x*x+y*y)}
 let da=A.ang-Math.atan2(si,co);da-=Math.round(da/(2*Math.PI))*2*Math.PI;const om=L/I,wt=Math.max(-17,Math.min(17,da*24));
 const o=rotv(A.off[0],A.off[1],A.ang),tx=A.left+size()[0]/2+o[0],tvx=Math.max(-26,Math.min(26,(tx-cx)*22)),fall=A.soft?17:Math.min(13,1.7+level*.55);
 const kb=1-Math.exp(-h*55),cl=(v,a)=>v>a?a:v<-a?-a:v,ax=cl((tvx-vx)*kb,420*h),ay=cl((fall-vy)*kb,fall>vy?70*h:300*h),aw=cl((wt-om)*kb,520*h);
 for(let i=s;i<s+n;i++){VX[i]+=ax-aw*(Y[i]-cy);VY[i]+=ay+aw*(X[i]-cx)}
 A.x=cx;A.y=cy;A.vy=vy;A.gap=tx-cx;
}
function splat(x,y,c,p=1){if(goo.length<200)goo.push({x,y,c,vx:(Math.random()-.5)*11*p,vy:(-2-Math.random()*8)*p,r:.1+Math.random()*.12,a:0,l:.3+Math.random()*.5})}
function join(c){
 if(c.root.color==null)return;const pts=20*(mode==='play'?level:1);if(mode==='play')score+=pts;juice=Math.min(1,juice+.04);pop('+'+pts+' join',W/2,4.6,.62,'#fff');Snd.join(c.list.length);for(const b of c.list){b.sq=Math.max(b.sq,.4)}hud();
}
function burst(){
 const set=new Set(charge.list),n=charge.list.length,col=charge.color;let mx=0,my=0;
 for(const b of set){for(let k=0;k<b.quads.length;k++){const a=QA[b.q0+k],c=QC[b.q0+k],x=(X[a]+X[c])/2,y=(Y[a]+Y[c])/2;mx+=x;my+=y;if(k%(n>8?5:3)===0&&beads.length<240){const an=Math.random()*6.3,v=3+Math.random()*10;beads.push({x,y,z:0,vx:Math.cos(an)*v,vy:Math.sin(an)*v*.8-7,vz:Math.random()*2.6-.4,r:.12+Math.random()*.17,c:col,a:0,s:Math.random()*6})}if(k%14===0)splat(x,y,col,1.4)}}
 let q=0;for(const b of set)q+=b.quads.length;mx/=q;my/=q;dropBodies(set);
 for(let i=0;i<nN;i++){const dx=X[i]-mx,dy=Y[i]-my,d=Math.hypot(dx*.6,dy)+.6;if(d<5){VY[i]+=dy/d*(5-d)*1.3-1.5;VX[i]+=dx/d*(5-d)}}
 const chain=sinceLock>1.5;combo++;pieceClear=true;topCombo=Math.max(topCombo,combo);pops_++;
 const pts=30*n*level*Math.min(combo,8)*(chain?2:1);if(mode==='play')score+=pts;happy=1.4;quake=Math.min(1,.4+n*.05);const y=Math.max(4,Math.min(H-3,my));
 pop('+'+pts.toLocaleString()+' clear!',W/2,y,1+Math.min(.5,n*.05),'#fff');const word=chain?'Chain reaction!':n>=12?'Jellyquake!':n>=8?'Mega splat!':'';if(word)pop(word,W/2,y-1.6,1.15,'#ffd23e');if(combo>1)pop('Combo x'+combo,W/2,y+1.4,1.05,'#ffd23e');
 rings.push({x:mx,y:my,a:0,c:col});Snd.burst(Math.min(5,1+n/3|0),combo);try{navigator.vibrate&&navigator.vibrate([25,30,25])}catch(e){}
 const was=juice;juice=Math.min(1,juice+.3+(chain?.15:0));if(was<1&&juice>=1)Snd.ready();
 const l=1+Math.floor(pops_/4);if(l>level){level=l;theme();Snd.up();Snd.level(level);pop('Level '+level,W/2,7,1.5,'#fff')}charge=null;hud();
}
// Little autoplayer for the title screen
function bot(){
 const cnt=[...Array(W*H)].map(()=>[0,0,0,0]),me=A.b.color;for(const b of bodies)if(!b.active)for(let q=b.q0;q<b.q0+b.quads.length;q++){const x=(X[QA[q]]+X[QC[q]])/2|0,y=(Y[QA[q]]+Y[QC[q]])/2|0;if(y>=0&&y<H&&x>=0&&x<W)cnt[y*W+x][b.color]++}
 const g=cnt.map(c=>{const m=Math.max(...c);return m+c.reduce((a,b)=>a+b)-m>=4?c.indexOf(m)+1:0}),at=(x,y)=>x<0||x>=W||y>=H?-1:y<0?0:g[y*W+x];let bs=-1e9,bk=0,bl=0;const [w0,h0]=dim(A.t);
 for(let k=0;k<4;k++){const cs=SHAPES[A.t].map(([x,y])=>k===0?[x,y]:k===1?[h0-1-y,x]:k===2?[w0-1-x,h0-1-y]:[y,w0-1-x]),w=Math.max(...cs.map(c=>c[0]))+1;
  for(let l=0;l<=W-w;l++){let y=-1;while(!cs.some(([a,b])=>at(l+a,y+1+b)!==0))y++;
   const mine=new Set(cs.map(([a,b])=>(y+b)*W+l+a)),seen=new Set(mine),st=[...mine];let x0=W,x1=0,same=0,other=0,hole=0,hi=0,cover=0;
   for(const [a,b] of cs){hi+=H-y-b;for(const [p,q] of [[1,0],[-1,0],[0,1],[0,-1]]){const v=at(l+a+p,y+b+q);if(v===me+1)same++;else if(v>0)other++}{const u=at(l+a,y+b+1);if(u>0&&u!==me+1)cover++}if(at(l+a,y+b+1)===0&&!mine.has((y+b+1)*W+l+a))hole++}
   while(st.length){const c=st.pop(),cx=c%W,cy=c/W|0;x0=Math.min(x0,cx);x1=Math.max(x1,cx);for(const [p,q] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+p,ny=cy+q,i=ny*W+nx;if(nx>=0&&nx<W&&ny>=0&&ny<H&&!seen.has(i)&&g[i]===me+1){seen.add(i);st.push(i)}}}
   const wide=x1-x0,s=-1.15*hi+wide*1.3+(wide===W-1?60:wide>=W-2?6:0)+same*.25-hole*1.2-cover*.35;if(s>bs){bs=s;bk=k;bl=l}}}
 A.k=bk;A.ang=(bk===3?-1:bk)*Math.PI/2;const w=size()[0];A.left=bl;A.cx=bl+w/2;
}
function step(dt){
 time+=dt;const playing=mode==='play',live=playing||mode==='title';
 if(charge){charge.t+=dt;slow=.3}else slow+=(1-slow)*Math.min(1,dt*6);
 if(jam>0){jam-=dt;P.gMul=3.4;P.soft=2.4;P.gx=Math.sin(time*21)*70;P.mu=.02;quake=Math.max(quake,.4)}else{P.gMul=1;P.soft=1;P.gx=0;P.mu=.2}
 const pd=dt*slow;touch.fill(0);simulate(pd,sub,drive);weld();sinceLock+=dt;
 let high=H;
 for(const b of bodies){let vx=0,vy=0,top=H;for(let i=b.start,e=i+b.n;i<e;i++){vy+=VY[i];vx+=VX[i];if(Y[i]<top)top=Y[i]}vy/=b.n;vx/=b.n;b.age+=pd;
  const j=Math.hypot(vy-b.vy,vx-b.vx);if(j>3.2&&touch[bodies.indexOf(b)]&&!b.active){b.sq=Math.min(1.1,j/14+.25);if(mode!=='title')Snd.thud(j/22);if(b.drop&&j>7){quake=Math.max(quake,.3);b.drop=false;spawnT=Math.min(spawnT,.16);for(let k=0;k<6;k++)splat(X[b.start+k*3],Y[b.start+k*3],b.color,.7)}}
  b.vy=vy;b.vx=vx;b.sq*=Math.exp(-dt*2.6);if(!b.active&&b.age>1.3&&Math.abs(vy)<1.5&&top<high)high=top}
 if(A&&live){
  const on=touch[bodies.indexOf(A.b)],spd=A.soft?3:1;if(on&&A.vy<1.6)A.lock+=dt*spd;else A.lock=Math.max(0,A.lock-dt*.5);
  if(Math.abs(A.gap)>.6){A.block+=dt;if(A.block>.3){const w=size()[0],o=rotv(A.off[0],A.off[1],A.ang);A.left=Math.max(0,Math.min(W-w,Math.round(A.x-o[0]-w/2)));A.cx=A.left+w/2;A.block=0}}else A.block=0;
  if(A.lock>.3)release(0);
 }
 // joins and wall-to-wall bridges
 const was=new Map;for(const c of cl)for(const b of c.list)was.set(b,c);cl=clusters();
 if(live){
  for(const c of cl){const from=new Set;for(const b of c.list){const w=was.get(b);from.add(w||b)}if(from.size>1)join(c)}
  let found=null;for(const c of cl){const ok=c.x0<.16&&c.x1>W-.16,t=ok?(span.get(c.root)||0)+dt:0;if(ok)span.set(c.root,t);else span.delete(c.root);if(t>.14&&!found)found=c}
  if(found&&!charge){charge={list:found.list,color:found.color,t:0,root:found.root};if(playing)Snd.charge()}
  if(charge){for(const c of cl)if(c.list.includes(charge.list[0]))charge.list=c.list;if(charge.t>.5)burst()}
  if(!A&&!charge&&jam<=0){spawnT-=dt;if(spawnT<=0){spawn();if(mode==='title'){bot();botT=.9}}}
  if(mode==='title'&&A){botT-=dt;if(botT<0)hard()}
  if(high<DANGER&&!charge&&jam<=0){danger+=dt;if(playing&&(warnT-=dt)<0){Snd.warn();warnT=.55}}else danger=Math.max(0,danger-dt*2);
  if(danger>2.4){if(playing)end();else reset()}
 }
 if(happy>0)happy-=dt;quake*=Math.exp(-dt*6);
 for(const g of goo){g.a+=dt;g.vy+=30*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;if(g.x<g.r||g.x>W-g.r){g.vx*=-.5;g.x=Math.max(g.r,Math.min(W-g.r,g.x))}if(g.y>H-g.r){g.y=H-g.r;g.vy*=-.35;g.vx*=.7}if(g.a>g.l)g.r*=Math.exp(-dt*7)}goo=goo.filter(g=>g.r>.03);
 for(const b of beads){b.a+=dt;b.vy+=26*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.y>H+.9-b.r&&b.vy>0){b.y=H+.9-b.r;b.vy*=-.45;b.vx*=.75}}beads=beads.filter(b=>b.a<2.1);
 for(const p of pops)p.a+=dt;pops=pops.filter(p=>p.a<1.25);for(const p of rings)p.a+=dt;rings=rings.filter(p=>p.a<.45);
}
function show(){
 let beam=[-9,-9,0,0];if(A&&mode==='play'){const w=size()[0];beam=[A.left,A.left+w,Math.max(0,A.y),A.b.color]}
 paint(goo,beam,time);const k=U*DPR;F.setTransform(1,0,0,1,0,0);F.clearRect(0,0,fx.width,fx.height);F.setTransform(k,0,0,k,OX*DPR,OY*DPR);
 if(showFaces)faces([...cl.filter(c=>!charge||c.list[0]!==charge.list[0]).map(c=>c.list.reduce((a,b)=>b.quads.length>a.quads.length?b:a)),...(A&&A.y>.6?[A.b]:[])],A?[A.x,A.y]:null,happy,time);
 if(charge){const t=Math.min(1,charge.t/.5);F.globalAlpha=Math.min(1,t*3)*(.86+.14*Math.sin(time*50));F.fillStyle=F.strokeStyle='#fff8f0';F.lineJoin='round';F.lineWidth=.1+.12*t;F.shadowColor=COL[charge.color];F.shadowBlur=(8+30*t)*DPR;for(const b of charge.list)if(bodies.includes(b)){path(F,b);F.fill();F.stroke()}F.shadowBlur=0;F.globalAlpha=1}
 for(const p of rings){const t=p.a/.45;if(p.c!=null){F.strokeStyle=COL[p.c];F.globalAlpha=1-t;F.lineWidth=.5*(1-t);F.beginPath();F.arc(p.x,p.y,1+7*Math.sqrt(t),0,7);F.stroke();F.globalAlpha=1}else{const g=F.createLinearGradient(0,p.y,0,p.y+9);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.55,`rgba(255,255,255,${.3*(1-t)*(1-t)})`);g.addColorStop(1,'rgba(255,255,255,0)');F.fillStyle=g;F.fillRect(p.x-p.w,p.y,p.w*2,Math.min(9,H-p.y))}}
 // no line in normal play: a soft red glow at the top only once the jar is overfull
 if(danger>0){const a=Math.min(1,danger*1.5)*(.45+.2*Math.sin(time*10)),q=F.createLinearGradient(0,0,0,DANGER+1);q.addColorStop(0,`rgba(255,40,80,${a})`);q.addColorStop(1,'rgba(255,40,80,0)');F.fillStyle=q;F.fillRect(0,0,W,DANGER+1)}
 for(const b of beads){const z=1+Math.max(-.3,b.z)*.8,r=b.r*z;F.globalAlpha=Math.min(1,(2.1-b.a)*3);F.save();F.translate(b.x,b.y);F.drawImage(bead[b.c],-r,-r,r*2,r*2);F.restore()}F.globalAlpha=1;
 F.textAlign='center';F.textBaseline='middle';F.lineJoin='round';
 for(const p of pops){const t=p.a,e=t<.12?t/.12:1,w=Math.exp(-t*7)*Math.sin(t*34)*.3,sx=p.s*e*(1+w),sy=p.s*e*(1-w);F.save();F.globalAlpha=t>.9?Math.max(0,(1.25-t)/.35):1;F.translate(p.x,Math.max(1.5,p.y-t*.9));F.scale(sx||.01,sy||.01);F.font='700 1px Fredoka,sans-serif';const m=Math.min(1,(W-.6)/(F.measureText(p.t).width*p.s));F.scale(m,m);F.lineWidth=.26;F.strokeStyle='#b3103f';F.shadowColor='#ff3f86';F.shadowBlur=14*DPR;F.strokeText(p.t,0,0);F.shadowBlur=0;F.fillStyle=p.c;F.fillText(p.t,0,0);F.restore()}
 $('jar').style.transform=quake>.02&&!calm&&mode!=='title'?`translate(${Math.sin(time*71)*quake*7}px,${Math.cos(time*83)*quake*9}px)`:'';
 if(shown!==score){shown+=Math.ceil((score-shown)*.18);if(shown>score)shown=score;$('score').textContent=shown.toLocaleString()}else $('score').textContent=score.toLocaleString();
}
// input
const down={};let das=0;
addEventListener('keydown',e=>{const k=e.code;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(k)&&!(k==='Space'&&e.target.tagName==='BUTTON'&&mode!=='play'))e.preventDefault();if(e.repeat)return;down[k]=1;
 if((k==='Enter'||k==='Space')&&mode!=='play'&&e.target.tagName!=='BUTTON'){mode==='pause'?pause():End.ready()&&start();return}
 if(k==='KeyP'||k==='Escape')return pause();if(mode!=='play')return;
 if(k==='ArrowLeft'||k==='KeyA'){move(-1);das=-.17}else if(k==='ArrowRight'||k==='KeyD'){move(1);das=-.17}else if(k==='ArrowUp'||k==='KeyW'||k==='KeyX')turn(1);else if(k==='KeyZ')turn(-1);else if(k==='Space')hard();else if(k==='KeyC'||k==='ShiftLeft')doHold();else if(k==='KeyE')shakeJar()});
addEventListener('keyup',e=>{down[e.code]=0});addEventListener('blur',()=>{for(const k in down)down[k]=0;if(mode==='play')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause()});
let T=null;const jarEl=$('jar');
jarEl.addEventListener('pointerdown',e=>{if(mode!=='play')return;jarEl.setPointerCapture(e.pointerId);T={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:performance.now(),moved:false,ly:e.clientY,lt:performance.now(),v:0}});
jarEl.addEventListener('pointermove',e=>{if(!T||mode!=='play')return;const st=U*.95;while(Math.abs(e.clientX-T.x)>st){const d=Math.sign(e.clientX-T.x);move(d);T.x+=d*st;T.moved=true}const n=performance.now();if(n>T.lt){T.v=.6*T.v+.4*(e.clientY-T.ly)/(n-T.lt);T.ly=e.clientY;T.lt=n}
 if(A)A.soft=T.touchSoft=e.clientY-T.sy>U*1.6&&Math.abs(e.clientY-T.sy)>Math.abs(e.clientX-T.sx)});
const lift=e=>{if(!T)return;const t=T,n=performance.now(),dy=e.clientY-t.sy,dx=Math.abs(e.clientX-t.sx);T=null;if(A)A.soft=false;if(mode!=='play'||e.type==='pointercancel')return;if(dy>U*1.2&&dy>dx&&(t.v>.55&&n-t.lt<120||dy/(n-t.t)>.5))hard();else if(!t.moved&&Math.hypot(dx,dy)<14&&n-t.t<350)turn(1)};
jarEl.addEventListener('pointerup',lift);jarEl.addEventListener('pointercancel',lift);
$('go').onclick=()=>mode==='pause'?pause():start();$('again').onclick=()=>End.ready()&&start();$('full').onclick=()=>GS.openBoard();$('hold').onclick=e=>{doHold();e.currentTarget.blur()};$('sq').onclick=e=>{shakeJar();e.currentTarget.blur()};$('bp').onclick=e=>{pause();e.currentTarget.blur()};
const tog=(b,k,s)=>{const el=$(b);el.setAttribute('aria-pressed',snd[k]);el.onclick=()=>{snd[k]=!snd[k];el.setAttribute('aria-pressed',snd[k]);store.set(s,snd[k]);Snd.init();Snd.set(snd.s,snd.m);el.blur()}};tog('bs','s','sound');tog('bm','m','music');
let showFaces=store.get('faces',false);$('bf').setAttribute('aria-pressed',showFaces);$('bf').onclick=e=>{showFaces=!showFaces;store.set('faces',showFaces);e.currentTarget.setAttribute('aria-pressed',showFaces);e.currentTarget.blur()};
addEventListener('resize',resize);
let last=0;
function frame(t){
 requestAnimationFrame(frame);const dt=Math.min(.034,(t-last)/1000||.016);last=t;if(window.TEST)return;
 if(mode==='play'){const l=down.ArrowLeft||down.KeyA,r=down.ArrowRight||down.KeyD;if(l||r){das+=dt;while(das>.045){das-=.045;move(r?1:-1)}}if(A&&!T)A.soft=!!(down.ArrowDown||down.KeyS)}
 const a=performance.now();if(mode!=='pause')step(dt);cost+=(performance.now()-a-cost)*.05;const want=dt>.012?9:5;sub=cost>9?Math.max(5,want-3):want;
 show();Snd.tick(mode==='play');
}
document.body.classList.add('title');reset();panel('Jelly<br>Stack','Same colors melt together. Stretch one color from wall to wall to burst it.','Play',KEYS);resize();document.fonts&&document.fonts.ready.then(resize);requestAnimationFrame(frame);
