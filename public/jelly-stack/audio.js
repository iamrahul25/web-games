// All sound is synthesized, so there is nothing to load.
'use strict';
const Snd=(()=>{
 let c,out,mus,noise,on=true,music=true,beat=0,next=0,level=1;
 const scale=[0,2,4,7,9],note=(n,b=261.63)=>b*2**((scale[((n%5)+5)%5]+12*Math.floor(n/5))/12);
 function init(){if(c){c.resume&&c.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{c=new A}catch(e){return}
  const comp=c.createDynamicsCompressor();comp.connect(c.destination);out=c.createGain();out.gain.value=on?.8:0;out.connect(comp);mus=c.createGain();mus.gain.value=music?.22:0;mus.connect(comp);
  noise=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 function tone(type,f0,f1,t,v,at=0,dst){if(!c)return;const T=c.currentTime+at,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,T);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),T+t);g.gain.setValueAtTime(.0001,T);g.gain.exponentialRampToValueAtTime(v,T+.008);g.gain.exponentialRampToValueAtTime(.0001,T+t);o.connect(g).connect(dst||out);o.start(T);o.stop(T+t+.02)}
 function hiss(f0,f1,q,t,v,at=0){if(!c)return;const T=c.currentTime+at,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=noise;s.loop=true;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f0,T);b.frequency.exponentialRampToValueAtTime(f1,T+t);g.gain.setValueAtTime(.0001,T);g.gain.exponentialRampToValueAtTime(v,T+.01);g.gain.exponentialRampToValueAtTime(.0001,T+t);s.connect(b).connect(g).connect(out);s.start(T,Math.random()*.5);s.stop(T+t+.02)}
 return{init,
  set(s,m){on=s;music=m;if(c){out.gain.value=s?.8:0;mus.gain.value=m?.22:0}},
  level(l){level=l},
  move(){tone('sine',430,520,.05,.07)},
  turn(){tone('sine',300,620,.11,.13);hiss(700,1500,4,.07,.05)},
  thud(v){v=Math.min(1,v);tone('sine',150+60*Math.random(),48,.2,.5*v);hiss(420,130,2.5,.18,.5*v);tone('sine',330,150,.12,.14*v,.05);tone('sine',260,190,.12,.08*v,.13)},
  join(n){const b=Math.min(n,9);hiss(500,1500,3,.16,.16);tone('sine',note(b),note(b)*1.5,.16,.2);tone('sine',note(b+2),note(b+2)*1.5,.18,.16,.07)},
  charge(){tone('triangle',180,760,.42,.12);hiss(300,2600,6,.42,.12)},
  burst(rows,combo){const b=Math.min(combo,9);for(let i=0;i<5+rows*3;i++){tone('sine',note(b+i),note(b+i)*1.25,.13,.17,i*.045);hiss(900+i*160,300,5,.09,.22,i*.045)}[0,2,4].forEach(n=>tone('triangle',note(b+n,523),note(b+n,523),.7,.09,.1));tone('sine',110,38,.5,.6)},
  shake(){for(let i=0;i<7;i++){hiss(260,120,2,.18,.4,i*.2);tone('sine',120,60,.2,.35,i*.2)}},
  ready(){[4,6,9].forEach((n,i)=>tone('triangle',note(n,392),note(n,392),.25,.12,i*.08))},
  up(){[0,2,4,5,7].forEach((n,i)=>tone('triangle',note(n,392),note(n,392),.35,.14,i*.08))},
  over(){[7,5,3,1,-1].forEach((n,i)=>tone('sine',note(n),note(n)*.85,.4,.22,i*.16))},
  warn(){tone('sine',95,60,.16,.3);tone('sine',85,55,.16,.22,.18)},
  tick(playing){if(!c||!playing||!music)return;const st=60/(92+Math.min(level,12)*5)/2;if(next<c.currentTime)next=c.currentTime+.05;
   while(next<c.currentTime+.2){const at=next-c.currentTime,bar=Math.floor(beat/16)%4,root=[0,-3,-2,-4][bar],s=beat%16;
    if(s%8===0)tone('sine',note(root,130.8),note(root,130.8),st*3,.5,at,mus);
    if([0,3,6,8,11,14].includes(s))tone('triangle',note(root+[0,2,4,5,4,2][[0,3,6,8,11,14].indexOf(s)]+(beat%64>47?1:0),392),note(root,392),st*1.3,.28,at,mus);
    if(s%4===2)tone('sine',note(root+7,392),note(root+7,392),.08,.12,at,mus);beat++;next+=st}}
 }})();
