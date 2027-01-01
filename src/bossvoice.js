// what the seven kings say with their own voices (voice/boss_*). Each has three lines: [the first word of the fight, a shout when he is hurt, the last words].
// The fights themselves are not touched: this file only looks at a boss (on, z.hp) and at the scene that plays, once a frame
export const BOSSW={
 troll:['Король-Тролль','Мост мой. Остров мой. Ты еда.','Они были маленькие!','Гора... не падает...'],
 queen:['Королева Топи','Какой красивый. Дай мне.','Не смотри на меня!','Зеркало... где моё зеркало...'],
 raven:['Вороний король','Я видел, как ты родился.','Глаза. Отдай глаза.','Небо... пустое...'],
 sand:['Король Песка','Кто я? Скажи, кто я!','Всё станет песком.','Имя... было же имя...'],
 siren:['Утонувшая королева','Ты опоздал на свадьбу.','Ляг рядом. Здесь тихо.','Колокола... он пришёл...'],
 root:['Корневой король','Корни пьют. Корни помнят.','Она поливала меня. Ты пахнешь ею.','Цветёт... наконец...'],
 drag:['Дракон','Семеро крали. Ты восьмой.','Я был до ваших королей.','Тихо... как тихо...']};
const GAP=14,AGAIN=35;
// X.B: {troll:boss,...}, X.line(text,who,loud,side,over) -> true when it is spoken, X.soon(text) fetches a recording ahead, X.ear() -> [x,z,rx,rz], X.S, X.now() seconds
export function makeBossVoice(X){const S=X.S,now=X.now||(()=>performance.now()/1000);let who=null,off=0,mark=0,last=-99,wait=null,ended=null,down=false;const said={};
 const say=(i,sec,over)=>{wait={k:who,i,till:now()+sec,over}};
 const speak=(k,i,over)=>{const W=BOSSW[k],z=X.B[k].z;let pan=0,v=1;if(z&&i<3){const E=X.ear(),p=z.g.position,dx=p.x-E[0],dz=p.z-E[1],d=Math.hypot(dx,dz);v=Math.max(.6,Math.min(1,1.15-d/90));if(d>2)pan=Math.max(-.5,Math.min(.5,(dx*E[2]+dz*E[3])/d*.5))}
  if(!X.line(W[i],W[0],v,pan,over))return false;last=now();/* the king answers his first words and his cry */if(i<3&&X.reply&&!S.down&&!(last-said[k+i]<90))X.reply(k,i-1);said[k+i]=last;return true};
 return{get who(){return who},step(){const t=now(),c=S.cine;
  // the last words belong to the scene of his death
  const m=c&&/^([a-z]+)3$/.exec(c.kind||'');if(m&&BOSSW[m[1]]&&ended!==c&&c.t>(c.D&&c.D.hits?c.D.hits[c.D.hits.length-1].at:2.7)+1/* the blow is over */){ended=c;who=m[1];say(3,6,1)}
  if(wait){const w=wait;if(speak(w.k,w.i)||t>w.till){if(t>w.till&&w.over)speak(w.k,w.i,true);wait=null}}
  if(c)return;let k=null;for(const q in X.B)if(X.B[q].on){k=q;break}
  if(!k){if(who&&(off+=1)>40){who=null;if(wait&&wait.i<3)wait=null}return}off=0;
  if(k!==who){who=k;mark=0;down=false;for(let i=1;i<4;i++)X.soon(BOSSW[k][i]);say(1,16);return}
  const z=X.B[k].z;if(!z||z.dead)return;const h=z.hp/z.max,n=h<.2?3:h<.5?2:h<.84?1:0,free=!wait&&t-last>GAP,ok=i=>free&&t-(said[k+i]||-99)>AGAIN;
  // he sees the king fall
  const d=S.down>0;if(d&&!down&&ok(1))say(1,3);down=d;
  if(n>mark&&free){mark=n;const i=n===2?1:2;if(ok(i))say(i,7)}}}}
