// A person playing Jelly Stack: looks at the jar, then moves, turns and slams with the game's own controls.
// The text runs among the game's own variables, in the browser (the film) and in Node (find.mjs), and does the same in both.
export const PLAYER = `(() => {
  // big: hold a burst back until the mass has this many pieces (0 = burst as soon as possible)
  const o = { big: 0, pace: 1, high: 7, auto: true };
  let seen = null, plan = null, wait = 0, r = 77; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647;
  function think(){
    const cnt=[...Array(W*H)].map(()=>[0,0,0,0]),me=A.b.color;for(const b of bodies)if(!b.active)for(let q=b.q0;q<b.q0+b.quads.length;q++){const x=(X[QA[q]]+X[QC[q]])/2|0,y=(Y[QA[q]]+Y[QC[q]])/2|0;if(y>=0&&y<H&&x>=0&&x<W)cnt[y*W+x][b.color]++}
    const g=cnt.map(c=>{const m=Math.max(...c);return m+c.reduce((a,b)=>a+b)-m>=4?c.indexOf(m)+1:0}),at=(x,y)=>x<0||x>=W||y>=H?-1:y<0?0:g[y*W+x];let best=-1e9,bk=0,bl=0;const [w0,h0]=dim(A.t),room=skyline()>o.high;
    for(let k=0;k<4;k++){const cs=SHAPES[A.t].map(([x,y])=>k===0?[x,y]:k===1?[h0-1-y,x]:k===2?[w0-1-x,h0-1-y]:[y,w0-1-x]),w=Math.max(...cs.map(c=>c[0]))+1;
     for(let l=0;l<=W-w;l++){let y=-1;while(!cs.some(([a,b])=>at(l+a,y+1+b)!==0))y++;
      const mine=new Set(cs.map(([a,b])=>(y+b)*W+l+a)),seen=new Set(mine),st=[...mine];let x0=W,x1=0,same=0,hole=0,hi=0,cover=0,top=99;
      for(const [a,b] of cs){hi+=H-y-b;top=Math.min(top,y+b);for(const [p,q] of [[1,0],[-1,0],[0,1],[0,-1]])if(at(l+a+p,y+b+q)===me+1)same++;const u=at(l+a,y+b+1);if(u>0&&u!==me+1)cover++;if(u===0&&!mine.has((y+b+1)*W+l+a))hole++}
      while(st.length){const c=st.pop(),cx=c%W,cy=c/W|0;x0=Math.min(x0,cx);x1=Math.max(x1,cx);for(const [p,q] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+p,ny=cy+q,i=ny*W+nx;if(nx>=0&&nx<W&&ny>=0&&ny<H&&!seen.has(i)&&g[i]===me+1){seen.add(i);st.push(i)}}}
      const wide=x1-x0,n=seen.size/4,full=wide===W-1,ok=n>=o.big||!room;
      const s=-1.15*hi+wide*1.3+(full?(ok?60+n*3:-45):wide>=W-2?6:0)+same*(o.big?.6:.25)-hole*1.4-cover*.4-(top<2?40:0);if(s>best){best=s;bk=k;bl=l}}}
    return{k:bk,l:bl};
  }
  return { o, reset(seed){ seen=plan=null; wait=0; r=seed||77 },
    tick(dt){
      if(mode!=='play'||!A||!o.auto)return;
      if(A!==seen){seen=A;plan=think();wait=(.1+rnd()*.14)*o.pace;return}
      if((wait-=dt)>0||!plan)return;
      if(A.k!==plan.k){turn(plan.k===3&&A.k===0?-1:1);wait=(.09+rnd()*.06)*o.pace;return}
      if(A.left!==plan.l){move(Math.sign(plan.l-A.left));wait=(.055+rnd()*.035)*o.pace;return}
      if(!plan.go){plan.go=1;wait=(.13+rnd()*.12)*o.pace;return}
      hard();
    } };
})()`;
/** The same luck everywhere: mulberry32. */
export const LUCK = (seed) => { let s = seed; const f = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.get = () => s; f.set = (v) => { s = v; }; return f; };
