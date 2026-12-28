// The end screen: the run, this player's best, and the game's all-time leaderboard, which the site sends (GS.board).
'use strict';
const End=(()=>{
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e},fmt=n=>n.toLocaleString('en-US');
 let wait=0;
 function row(rank,name,score,you){const li=el('li',you?'you':rank<=3?'top':'');li.append(el('span','rk',rank),el('span','nm',name),el('span','pt',fmt(score)));return li}
 function skeleton(n){const ol=el('ol','wait');for(let i=0;i<n;i++)ol.append(el('li'));return ol}
 function draw({board,error}){
  const box=$('board');$('full').hidden=!board||board.total<=board.rows.length;
  if(!board){box.replaceChildren(el('p','note',error||"Couldn't load the leaderboard."));return}
  const out=[],{rows,you,guest}=board;
  if(rows.length){const ol=el('ol');for(const r of rows)ol.append(row(r.rank,r.you&&r.name!=='You'?r.name+' (you)':r.name,r.score,r.you));
   if(you&&!guest){const li=row(you.rank==null?board.listed+'+':you.rank,'You',you.score,true);li.classList.add('far');ol.append(li)}out.push(ol)}
  else out.push(el('p','note','No one is on the board yet.'));
  if(guest){
   if(you)out.push(el('p','note',you.rank==null?`Your best is ${fmt(you.score)}.`:`Your best of ${fmt(you.score)} would be #${fmt(you.rank)}.`));
   const b=el('button','claim',you?'Sign in to claim your place':'Sign in to join the board');b.type='button';b.onclick=()=>GS.openBoard();out.push(b);
  }else if(!rows.length&&!you)out.push(el('p','note','Burst some jelly to take first place.'));
  box.replaceChildren(...out);
 }
 return{
  /** r: { score, best, record, bursts, combo }. best is the one before this run, or the run itself when it is a record. */
  show(r){
   $('et').textContent=r.record?'New best!':'Jar full!';$('es').textContent=fmt(r.score);
   $('eb').textContent=r.record?'That is your high score now.':`Your high score: ${fmt(r.best)}`;
   $('ed').textContent=`${r.bursts} ${r.bursts===1?'burst':'bursts'}, best combo ${r.combo}`;
   $('full').hidden=true;$('board').replaceChildren(skeleton(5));$('end').hidden=false;wait=performance.now()+700;GS.board(draw,5);
  },
  hide(){$('end').hidden=true;GS.board(null)},
  /** False for a moment after the end: the keys and taps of the game must not start the next run. */
  ready:()=>performance.now()>wait,
 };
})();
