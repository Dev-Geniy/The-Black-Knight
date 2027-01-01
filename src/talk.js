// ===== the words of the story, one after another. Nobody's recording is ever broken off by what happens next: a new line waits until the one that sounds
// has come to its end, and a recorded line that waits is not thrown away. Only the player breaks a line off (Enter, a tap on the words), or he leaves the game.
// Words without a recording are read by the clock, as before, and give way to what comes next.
// No three.js and no page here: src/talk.test.mjs plays it with every recording of the game.
//  S.talkOn  someone speaks or is about to
//  show(s,sec,more,o) puts a line on the screen, hide() takes it off
//  voice: has(s) a recording exists and may be heard, play(s,{start(sec),fail()}), sounding() it still sounds, stop(), soon(s) fetches it ahead
//  stale(q) a hint of a fight that is over is not said afterwards
const LOAD=15,MAX=14,GAP=.25;
export function makeTalk({S,show,hide,voice,stale=()=>false,mark=()=>({}),next=()=>''}){
 const Q=[],A=[];let cur=null;
 const rec=q=>!!q&&voice.has(q.s),loud=()=>!!cur&&cur.st!=='text';
 const same=s=>cur&&cur.s===s||Q.some(q=>q.s===s);
 const norm=l=>l.filter(Boolean).map(t=>{const o=typeof t==='object'?t:{},s=o.t||String(t);return{s,sec:o.s||3.2+s.length*.062,o,...mark()}});
 function off(){cur=null;S.talkOn=0;hide()}
 function go(){let q=Q.shift();while(q&&stale(q))q=Q.shift();if(!q){if(cur||S.talkOn)off();return}
  cur={...q,left:q.sec,st:'text',w:0};const me=cur;S.talkOn=1;show(q.s,q.sec,q.more,q.o);
  if(rec(q)){me.st='load';voice.play(q.s,{start(){if(cur===me)me.st='play'},fail(){if(cur===me)me.st='text'}})}
  if(Q[0])voice.soon(Q[0].s);else{const n=next(q.s);n&&voice.soon(n)}}
 // too much is waiting: what nobody recorded goes first
 const trim=()=>{for(let i=0;Q.length>MAX&&i<Q.length;)rec(Q[i])?i++:Q.splice(i,1)};
 function talk(...l){const L=norm(l).filter(q=>!same(q.s)||!voice.has(q.s));
  if(!l.length){/* a new scene begins: what is being said is said to its end, what was only to be read is dropped */for(let i=Q.length;i--;)if(!rec(Q[i]))Q.splice(i,1);if(!loud())go();return}
  if(!L.length)return;if(loud()||Q.some(rec)){Q.push(...L);trim();/* words that are only read are not torn away at once */if(!cur)go();else if(!loud())cur.left=Math.min(cur.left,1.5);return}
  Q.length=0;Q.push(...L);go()}
 const telling=()=>!!cur&&(cur.st==='load'||cur.st==='play')||Q.some(rec);
 return{talk,
  // a word that is not of the story (the council at the table): it stands in the same queue
  tip(s,sec,more){if(!loud()&&!Q.some(rec))return false;Q.push({s,sec,more,o:null});return true},
  // a short title in the middle of the screen has a voice too: it is heard after the story, or not at all if that takes long
  aside(s){if(!voice.has(s))return;if(telling()||A.length){if(A.length<3&&!A.some(a=>a.s===s))A.push({s,left:20})}else voice.play(s,{})},
  step(dt){for(let i=A.length;i--;)if((A[i].left-=dt)<=0)A.splice(i,1);if(!cur){if(A.length&&!voice.sounding())voice.play(A.shift().s,{});return false}const c=cur;c.left-=dt;
   if(c.st==='load'){if((c.w+=dt)>LOAD)c.st='text'}
   else if(c.st==='play'&&!voice.sounding()){c.st='end';c.left=GAP}
   if((c.st==='text'||c.st==='end')&&c.left<=0)go();return !!cur},
  skip(){if(!cur)return false;voice.stop();cur=null;go();return true},
  // he leaves the game: silence
  cut(){Q.length=A.length=0;voice.stop();if(cur||S.talkOn)off()},
  // is there still something to be heard: a scene waits for it at its end
  telling,
  loud,get on(){return !!cur||A.length>0},get cur(){return cur},get wait(){return Q}}}
