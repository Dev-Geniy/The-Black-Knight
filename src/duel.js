// ===== the rules of a duel of two kings. Nothing is drawn here: the same fight runs in the game (pvp.js) and in a test without a screen
// (duel.test.mjs). A fighter is moved only by an input {mx,mz,hit,heavy,block,dash,shoot,power}, whoever gives it: fingers, a bot, later a friend.
const {sin,cos,atan2,hypot,min,max,abs,PI,sign}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,wrap=a=>atan2(sin(a),cos(a));
export const TICK=1/60,RING=11.5,ROUND=120,WINS=2;
// the three ways. rate: how fast the light blows are, guard: what a caught blow costs him
export const WAYS={
 blade:{n:'Меч',bot:'Сигурд Семь Ран',t:'Быстрые удары и четвёртый удар в серии. После парирования следующий удар сильнее.',pn:'Выпад',hp:102,sp:1.06,rate:1.15,guard:1,chain:['l1','l2','l3','l4'],arrows:3},
 fire:{n:'Огонь',bot:'Ивар Уголёк',t:'Пять горящих стрел. Тяжёлый удар поджигает врага и землю.',pn:'Кольцо огня',hp:100,sp:1,rate:1,guard:1,chain:['l1','l2','l3'],arrows:5},
 stone:{n:'Стойкость',bot:'Торгрим Скала',t:'Больше здоровья и крепче блок. Тяжёлый удар нельзя сбить.',pn:'Каменная кожа',hp:109,sp:.95,rate:.95,guard:.6,chain:['l1','l2','l3'],arrows:3}};
// the blows. T: seconds, hit: when it lands (the time before it is what the other one sees), step: how far he strides, arc: half of the angle
export const MOVES={
 l1:{T:.76,hit:.36,dmg:6,reach:2.65,arc:.8,step:1.1,guard:10,stun:.3,cost:8},
 l2:{T:.74,hit:.35,dmg:6,reach:2.65,arc:.8,step:1,guard:10,stun:.3,cost:8},
 l3:{T:.92,hit:.44,dmg:10,reach:2.75,arc:.75,step:1.3,guard:20,stun:.38,cost:11,push:1.3},
 l4:{T:1,hit:.5,dmg:10,reach:2.75,arc:3.2,step:.8,guard:22,stun:.38,cost:12,push:1.6},
 heavy:{T:1.32,hit:.8,dmg:20,reach:2.95,arc:.6,step:1.7,guard:52,stun:.6,cost:22,push:2,big:1},
 f1:{T:.52,hit:.27,dmg:4,reach:2,arc:.8,step:.9,guard:6,stun:.24,cost:5},
 f2:{T:.54,hit:.28,dmg:4,reach:2,arc:.8,step:.9,guard:6,stun:.24,cost:5},
 f3:{T:.66,hit:.34,dmg:7,reach:2,arc:.9,step:.9,guard:10,stun:.36,cost:7,push:1.2},
 fheavy:{T:1.05,hit:.6,dmg:13,reach:2.15,arc:.8,step:1.2,guard:30,stun:.5,cost:16,push:1.8,big:1},
 shoot:{T:1.02,hit:.64,cost:8},
 lunge:{T:1.15,hit:.68,dmg:24,reach:2.9,arc:.6,step:7,guard:55,stun:.6,cost:0,push:2,big:1},
 ring:{T:1.15,hit:.6,cost:0},skin:{T:.8,hit:.45,cost:0},
 // what grows out of the other moves: a cut and a leap out of a dash, the answer after a parry, a kick, and the end of a row, his own for each way
 dcut:{T:.8,hit:.32,dmg:9,reach:2.8,arc:.9,step:2.4,guard:18,stun:.34,cost:8,push:1.1},
 leap:{T:1.34,hit:.76,dmg:18,reach:2.7,arc:.9,step:3,guard:48,stun:.55,cost:20,push:1.8,big:1},
 answer:{T:.72,hit:.24,dmg:8,reach:3,arc:.6,step:1.4,guard:18,stun:.42,cost:4,push:1.3},
 kick:{T:.88,hit:.38,dmg:3,reach:2.1,arc:.6,step:.7,guard:0,stun:.3,cost:13,push:2.4},
 twin:{T:1.2,hit:.48,hit2:.78,dmg:6.5,reach:2.75,arc:.85,step:1.3,guard:16,stun:.36,cost:17,push:.7},
 sweep:{T:1.18,hit:.6,dmg:11,reach:3,arc:1.5,step:.9,guard:26,stun:.42,cost:18,push:1},
 ram:{T:1.14,hit:.62,dmg:11,reach:2.15,arc:.75,step:2.4,guard:50,stun:.55,cost:18,push:2.8,big:1}};
const FRESH={dcut:1,leap:1,kick:1,twin:1,sweep:1,ram:1};
export const ENDS={blade:'twin',fire:'sweep',stone:'ram'};/* the heavy blow after two quick ones */
const LIGHT=/^[lf]\d/;
const FCH=['f1','f2','f3'],PW={blade:'lunge',fire:'ring',stone:'skin'},DASH={T:.3,len:4.3,from:.02,to:.25,cost:24};
export const LOOK=.14;// this long before the blow lands he can no longer turn after the other one
export const attack=k=>!!MOVES[k]&&k!=='skin';
export const LOCK={T:1.7,step:.13};// two blades caught in each other: how long, and what one push is worth
// boost: [for A, for B], each a function that gives back his WAYS entry made stronger (career skills, skills.js); left out, both are as in WAYS
export function makeFight(wa,wb,rnd=Math.random,boost=[]){const F={t:0,state:'fight',left:ROUND,win:-1,wins:[0,0],round:0,ev:[],arrows:[],fires:[],men:[wa,wb].map((w,i)=>({i,way:w,W:boost[i]?boost[i](WAYS[w]):WAYS[w],id:0}))};
 const say=(k,o)=>F.ev.push({k,...o});
 F.start=()=>{F.t=0;F.left=ROUND;F.state='fight';F.win=-1;F.round++;F.arrows=[];F.fires=[];F.lock=null;F.men.forEach((m,i)=>Object.assign(m,{x:0,z:i?-3:3,yaw:i?0:PI,hp:m.W.hp,max:m.W.hp,st:100,sd:0,pow:min(50,m.pow||0),arrows:m.W.arrows,act:'',at:0,id:m.id+1,dx:0,dz:0,vx:0,vz:0,stun:0,imm:0,row:0,rowT:0,ch:0,chT:0,want:'',wantT:0,block:false,bt:9,pc:0,sword:true,sx:0,sz:0,sT:0,burn:0,skin:0,sharp:0,edge:0,wb:false,weak:0,run:0,done:false,done2:false,ans:0}))};
 const foe=m=>F.men[1-m.i],dir=(a,b)=>atan2(b.x-a.x,b.z-a.z),far=(a,b)=>hypot(b.x-a.x,b.z-a.z);
 const begin=(m,k)=>{const M=MOVES[k];m.act=k;m.at=0;m.id++;m.done=m.done2=false;m.held=false;m.want='';m.block=false;m.rate=LIGHT.test(k)?m.W.rate:1;m.st=max(0,m.st-(M?M.cost:0));m.sd=.55;say('act',{who:m.i,move:k})};
 const lose=m=>{if(!m.sword)return;m.sword=false;const a=rnd()*6.283;let x=m.x+sin(a)*3.4,z=m.z+cos(a)*3.4;const l=hypot(x,z);if(l>RING-1.5){x*=(RING-1.5)/l;z*=(RING-1.5)/l}m.sx=x;m.sz=z;m.sT=10;say('disarm',{who:m.i})};
 // a man can not be held in a daze: the third blow in a row, or a long daze, makes him steady for a while
 const daze=(m,s,hard)=>{if(m.skin>0||m.imm>0||(m.act==='heavy'||m.act==='ram')&&m.way==='stone'&&!hard)return false;m.row=m.rowT>0?m.row+1:1;m.rowT=1.3;m.stun=s;m.act='';m.block=false;m.want='';if(m.row>2||s>.5){m.imm=s+1.4;m.row=0}return true};
 // the last will: his power gathers faster when little life is left
 const will=m=>m.hp<m.max*.25?1.5:1;
 const hurt=(m,by,n,k,a,o={})=>{if(m.skin>0)n*=.6;if(m.imm>0)n*=.8;m.hp=max(0,m.hp-n);m.pow=min(100,m.pow+n*.65*will(m)*(m.W.gain||1));if(by)by.pow=min(100,by.pow+n*.95*will(by)*(by.W.gain||1));say('hit',{who:m.i,move:k,n,a,...o})};
 // what comes of a blow that has reached him: caught in time, taken on the blade, or let through
 function meet(m,by,k,M,a){if(m.act==='dash'&&m.at>DASH.from&&m.at<DASH.to){const late=m.at<.15;if(late){/* gone at the last moment: breath comes back and the answer is stronger */m.st=min(100,m.st+16);m.pow=min(100,m.pow+10);m.edge=1.3}say('miss',{who:m.i,move:k,late});return 'miss'}
  const back=abs(wrap(a+PI-m.yaw))>1.5;
  // a kick goes under the blade: he who hides behind it is thrown open
  if(k==='kick'&&m.block&&!back){m.st=max(4,m.st-24);m.sd=.8;hurt(m,by,M.dmg,k,a);daze(m,.5,1);m.vx+=sin(a)*M.push*4;m.vz+=cos(a)*M.push*4;by.edge=1.2;say('open',{who:m.i,a});return}const rip=k!=='shoot'&&k!=='ring'&&(by.sharp>0||by.edge>0);let n=M.dmg*(rip?by.sharp>0?1.5:1.25:1);if(rip)by.sharp=by.edge=0;
  if(m.block&&!back){if(m.sword&&m.bt<(m.W.parry||.17)){m.st=min(100,m.st+18);m.pow=min(100,m.pow+14);if(m.way==='blade')m.sharp=2.5;else m.edge=1.5;if(k!=='shoot')m.ans=1;say('parry',{who:m.i,move:k,a});if(k!=='shoot'){if(daze(by,.8,1)&&M.big&&k!=='lunge')lose(by)}return 'parry'}
   if(k!=='shoot'&&k!=='ring')by.held=true;/* a blade that was met comes back slower: he who blocks gets his turn */m.st-=M.guard*m.W.guard*(m.sword?1:1.5);m.sd=.8;hurt(m,null,n*(m.sword?.14:.55),k,a,{blocked:1});if(m.st<=0){m.st=12;daze(m,.9,1);lose(m);say('break',{who:m.i,a})}return}
  hurt(m,by,n,k,a,{rip});if(by.way==='fire'&&(k==='heavy'||k==='shoot'||k==='sweep'||k==='leap'))m.burn=max(m.burn,k==='heavy'?2.5:2);if(daze(m,M.stun||.25)&&M.push){m.vx+=sin(a)*M.push*5;m.vz+=cos(a)*M.push*5}}
 function land(m,k){const M=MOVES[k],o=foe(m),a=dir(m,o),d=far(m,o);if(k in FRESH)say('blow',{who:m.i,move:k,two:m.done2});
  if(k==='skin'){m.skin=6;m.hp=min(m.max,m.hp+9);say('skin',{who:m.i});return}
  if(k==='ring'){F.fires.push({ring:1,by:m.i,x:m.x,z:m.z,t:0,r:.8});say('ring',{who:m.i,x:m.x,z:m.z});return}
  if(k==='shoot'){F.arrows.push({by:m.i,x:m.x+sin(m.yaw)*.9,z:m.z+cos(m.yaw)*.9,a:m.yaw,t:0});say('arrow',{who:m.i});return}
  if(k==='heavy'&&m.way==='fire'){const x=m.x+sin(m.yaw)*2,z=m.z+cos(m.yaw)*2;F.fires.push({by:m.i,x,z,t:0,r:1.7});say('ember',{x,z})}
  // two blades that come down at the same moment meet in the air: nobody is hurt, both are thrown back. A heavy one is not stopped by a quick one
  const O=MOVES[o.act];if(O&&O.reach&&M.reach&&!o.done&&m.sword&&o.sword&&d<M.reach+.2&&abs(o.at-O.hit)<.075&&k!=='kick'&&o.act!=='kick'&&!!O.big===!!M.big){const lock=k!=='kick'&&o.act!=='kick'&&m.skin<=0&&o.skin<=0&&(M.big||rnd()<.5);if(lock){/* neither gives way: now it is a matter of strength */F.lock={t:0,k:0,n:[0,0],gap:[0,0]};for(const q of[m,o]){q.act='';q.done=q.done2=true;q.want='';q.stun=0;q.block=false;q.vx=q.vz=0}say('lock',{x:(m.x+o.x)/2,z:(m.z+o.z)/2});return}
   for(const [q,b] of[[m,a+PI],[o,a]]){q.act='';q.done=true;q.want='';q.stun=M.big?.34:.24;q.pow=min(100,q.pow+8);q.vx+=sin(b)*(M.big?9:6);q.vz+=cos(b)*(M.big?9:6)}say('clash',{x:(m.x+o.x)/2,z:(m.z+o.z)/2,big:!!M.big});return}
  if(d<M.reach&&abs(wrap(a-m.yaw))<M.arc)meet(o,m,k,M,a);else say('air',{who:m.i,move:k})}
 function man(m,I,dt){const o=foe(m),a=dir(m,o),d=far(m,o);
  for(const k of['imm','skin','sharp','ans','rowT','chT','pc','sd','wantT','edge','weak'])m[k]=max(0,m[k]-dt);if(m.burn>0){m.burn-=dt;m.hp=max(0,m.hp-2.4*dt)}
  if(!m.sword&&((m.sT-=dt)<=0||hypot(m.x-m.sx,m.z-m.sz)<1.1&&m.stun<=0&&!m.act&&m.sT<9.3)){m.sword=true;say('pick',{who:m.i})}
  if(m.sd<=0)m.st=min(100,m.st+(m.block?9:27)*(m.W.breath||1)*dt);
  let vx=0,vz=0,turn=0;
  // what was pressed a moment too early is kept for a moment
  for(const k of['hit','heavy','dash','shoot','power','kick'])if(I[k]){m.want=k;m.wantT=.28}if(m.wantT<=0)m.want='';
  if(m.stun>0){m.stun-=dt;m.block=false}
  // out of a dash straight into a blow
  else if(m.act==='dash'&&m.at>.13&&m.sword&&(m.want==='hit'||m.want==='heavy')&&d<5.6&&m.st>5){begin(m,m.want==='hit'?'dcut':'leap')}
  else{const M=MOVES[m.act];let free=!m.act;
   // a heavy blow may be only shown: the block pressed early takes it back
   if((m.act==='heavy'||m.act==='fheavy')&&m.at>.08&&m.at<M.hit*.58&&I.block&&!m.wb){m.act='';m.at=0;m.st=max(0,m.st-4);free=true;say('feint',{who:m.i})}if(M){const t=m.at;if(t>M.hit+.2&&(m.want==='dash'||I.block))free=true;if(t>M.hit+(m.held?.34:.17)&&(m.want==='hit'||m.want==='heavy'&&m.ch>1&&m.sword)&&LIGHT.test(m.act)&&m.ch)free=true}
   if(free){const w=m.want,C=m.sword?m.W.chain:FCH;
    if(w==='dash'&&m.st>=DASH.cost*(m.W.dash||1)*.6){begin(m,'dash');m.st=max(0,m.st-DASH.cost*(m.W.dash||1));const l=hypot(I.mx,I.mz);[m.dx,m.dz]=l>.2?[I.mx/l,I.mz/l]:[-sin(a),-cos(a)]}
    else if(w==='power'&&m.pow>=100&&(m.sword||m.way!=='blade')){m.pow=0;begin(m,PW[m.way])}
    else if(w==='shoot'&&m.arrows>0){m.arrows--;begin(m,'shoot')}
    else if(w==='kick'&&m.st>8)begin(m,'kick');
    else if(w==='heavy'&&m.st>8){const e=m.sword&&m.ch>1&&(m.chT>0||m.act);begin(m,e?ENDS[m.way]:m.sword?'heavy':'fheavy');if(e){m.ch=0;m.chT=0}}
    else if(w==='hit'&&m.st>4&&m.ans>0&&m.sword&&d<4.2){m.ans=0;begin(m,'answer');m.ch=1;m.chT=1.1}
    else if(w==='hit'&&m.st>4){const n=m.chT>0||m.act?m.ch%C.length:0;begin(m,C[n]);m.ch=n+1;m.chT=1.1;if(m.ch>=C.length){m.ch=0;m.chT=0}}
    else if(w&&w!=='power'&&!(m.weak>0)&&(w!=='shoot'||!m.arrows)){m.weak=.6;m.want='';say('weak',{who:m.i,what:w})}
    else if(m.act&&MOVES[m.act]&&I.block)m.act=''}}m.wb=!!I.block;
  const bl=!m.act&&m.stun<=0&&!!I.block&&m.st>0;if(bl&&!m.block){m.bt=m.pc>0?1:0;m.pc=.85/* tapping the block again and again catches nothing */}if(bl)m.bt+=dt;m.block=bl;
  if(m.act==='dash'){m.at+=dt;const v=DASH.len/DASH.T*(1.35-.7*m.at/DASH.T);vx=m.dx*v;vz=m.dz*v;turn=9;if(m.at>=DASH.T){m.act='';m.at=0}}
  else if(m.act){const M=MOVES[m.act];m.at+=dt*m.rate;const t=m.at;turn=t<M.hit-LOOK?9:M.hit2&&t>M.hit+.04&&t<M.hit2-.1?6:0;if(M.step&&t>M.hit*.35&&t<M.hit&&d>1.65){const v=M.step/(M.hit*.65)*m.rate;vx=sin(m.yaw)*v;vz=cos(m.yaw)*v}if(!m.done&&t>=M.hit){m.done=true;land(m,m.act)}if(M.hit2&&!m.done2&&m.act&&t>=M.hit2){m.done2=true;land(m,m.act)}if(t>=M.T){m.act='';m.at=0}}
  else if(m.stun<=0){turn=12;const l=hypot(I.mx,I.mz);if(l>.08){const k=min(1,l),f=(I.mx*sin(a)+I.mz*cos(a))/l,v=(f>.5?4.5:f<-.5?3.3:3.8)*m.W.sp*(m.block?.45:1)*k;vx=I.mx/l*v;vz=I.mz/l*v}}
  if(turn)m.yaw+=wrap(a-m.yaw)*min(1,dt*turn);m.vx*=Math.exp(-dt*9);m.vz*=Math.exp(-dt*9);m.run=hypot(vx,vz);m.x+=(vx+m.vx)*dt;m.z+=(vz+m.vz)*dt}
 // the blades are locked: every push counts, breath runs out, and the one who gives way is thrown open
 function strain(ia,ib,dt){const L=F.lock,[A,B]=F.men,a=dir(A,B),mx=(A.x+B.x)/2,mz=(A.z+B.z)/2;L.t+=dt;[ia,ib].forEach((I,i)=>{L.gap[i]-=dt;if((I.hit||I.heavy)&&L.gap[i]<=0){L.gap[i]=.075;L.n[i]++;const m=F.men[i],w=m.st>8?1:.6;m.st=max(0,m.st-1.6);m.sd=.5;L.k+=(i?-1:1)*LOCK.step*w;say('push',{who:i,p:L.k})}});const v=cl(L.k,-1,1)*.75*dt,g=.86;A.yaw=a;B.yaw=a+PI;A.x+=(mx-sin(a)*g-A.x)*.2+sin(a)*v;A.z+=(mz-cos(a)*g-A.z)*.2+cos(a)*v;B.x+=(mx+sin(a)*g-B.x)*.2+sin(a)*v;B.z+=(mz+cos(a)*g-B.z)*.2+cos(a)*v;
  for(const m of F.men){m.run=0;if(m.burn>0){m.burn-=dt;m.hp=max(0,m.hp-2.4*dt)}}
  if(abs(L.k)<1&&L.t<LOCK.T)return;F.lock=null;const w=abs(L.k)<.08?-1:L.k>0?0:1;for(const m of F.men){const b=m.i?a:a+PI;m.vx=sin(b)*(w===m.i?1.5:w<0?8:11);m.vz=cos(b)*(w===m.i?1.5:w<0?8:11);if(w<0)m.stun=.25;else if(m.i!==w){const o=F.men[w];hurt(m,o,4,'lock',b);m.imm=0;daze(m,.62,1);o.edge=1.4;o.pow=min(100,o.pow+8)}}say('unlock',{win:w,x:mx,z:mz})}
 F.step=(ia,ib)=>{const dt=TICK,[A,B]=F.men;if(F.state!=='fight')return;F.t+=dt;F.left-=dt;if(F.lock)strain(ia,ib,dt);else{man(A,ia,dt);man(B,ib,dt)}
  // two bodies do not go through each other, nobody leaves the ring
  const d=far(A,B),g=1.5;if(d<g){const a=d>.01?dir(A,B):0,k=(g-d)/2;A.x-=sin(a)*k;A.z-=cos(a)*k;B.x+=sin(a)*k;B.z+=cos(a)*k}for(const m of F.men){const l=hypot(m.x,m.z);if(l>RING){m.x*=RING/l;m.z*=RING/l}}
  for(let i=F.arrows.length-1;i>=0;i--){const q=F.arrows[i],o=F.men[1-q.by],v=25*dt;q.t+=dt;q.x+=sin(q.a)*v;q.z+=cos(q.a)*v;if(hypot(o.x-q.x,o.z-q.z)<.72){const M={dmg:10,guard:20,stun:.25};if(meet(o,F.men[q.by],'shoot',M,q.a)==='parry'&&!q.back){/* caught in time it flies back */const b=F.men[q.by];Object.assign(q,{by:o.i,a:atan2(b.x-q.x,b.z-q.z),t:0,back:1});say('back',{who:o.i})}else F.arrows.splice(i,1)}else if(hypot(q.x,q.z)>RING+5)F.arrows.splice(i,1)}
  for(let i=F.fires.length-1;i>=0;i--){const q=F.fires[i],o=F.men[1-q.by],l=hypot(o.x-q.x,o.z-q.z);q.t+=dt;if(q.ring){q.r=.8+q.t*11;if(!q.hit&&abs(l-q.r)<.5){q.hit=1;const was=o.hp;meet(o,F.men[q.by],'ring',{dmg:15,guard:30,stun:.4,push:1.5},atan2(o.x-q.x,o.z-q.z));if(was-o.hp>8)o.burn=max(o.burn,3)}if(q.t>.62)F.fires.splice(i,1)}else{if(l<q.r&&!(o.act==='dash'))o.burn=max(o.burn,.6);if(q.t>3)F.fires.splice(i,1)}}
  if(A.hp<=0||B.hp<=0||F.left<=0){const a=A.hp/A.max,b=B.hp/B.max;F.win=abs(a-b)<.005?-1:a>b?0:1;F.state=F.win>=0&&++F.wins[F.win]>=WINS?'end':'over';say('over',{win:F.win,time:A.hp>0&&B.hp>0})}};
 F.start();return F}

// ===== the king who is led by the game. He knows himself at once, but the other one only as he was a while ago: never less than a quarter of a second.
// He never looks at the input of the other side. He errs, and he changes his manner when the same blow gets through again and again.
// The levels change only his head and hands, never the strength of a blow. rt: how late he sees, wit: how often he finds an answer, pace: the rest between his blows,
// push: how fast he presses when the blades are locked, tr: how gladly he uses the moves that grow out of others,
// err: how far he misses the moment, rest: how often he stands and thinks, bite: how readily he uses an opening
export const LEVELS={easy:{n:'Легко',rt:[.38,.56],wit:.55,pace:1.4,err:1.4,rest:2,bite:.5,push:3.2,tr:.25},even:{n:'Нормально',rt:[.26,.39],wit:.8,pace:1,err:1,rest:1,bite:1,push:4.8,tr:.6},hard:{n:'Сложно',rt:[.25,.31],wit:.86,pace:.88,err:.75,rest:.6,bite:1.25,push:5.8,tr:.85},mad:{n:'Безумно',rt:[.25,.27],wit:1.15,pace:.6,err:.3,rest:0,bite:2.4,push:7,tr:1.15}};
const MANNER={blade:{press:.55,wait:.35,far:.1},fire:{press:.3,wait:.25,far:.45},stone:{press:.42,wait:.5,far:.08}};
// how he answers a blow: weights of [take it on the blade, catch it in time, dash aside, dash away]
const REPLY={blade:[.3,.3,.3,.1],fire:[.2,.1,.35,.35],stone:[.6,.22,.13,.05]};
export function makeBot(F,i,level='even',rnd=Math.random){const L=LEVELS[level]||LEVELS.even,me=F.men[i],o=F.men[1-i],R=(a,b)=>a+rnd()*(b-a),pick=w=>{let s=0;for(const k in w)s+=w[k];s*=rnd();for(const k in w)if((s-=w[k])<=0)return k;return Object.keys(w)[0]};
 const buf=[];let rt=R(...L.rt),rtT=0,seenId=-1,mood='press',moodT=0,plan=null,chain=0,cd=.4,side=1,sideT=0,idle=0,guard=0,got=[],caught=0,wary='',sore=0,cover=0,back=0,shut=0,fake=0,after='',mash=0;const B={rt:9};
 const change=not=>{const w={...MANNER[me.way]};if(not)w[not]*=.15;if(!me.arrows)w.far*=.15;mood=pick(w);moodT=R(3.5,7.5)};
 // told by the fight what has just happened to him: this he feels himself, there is no delay
 B.feel=e=>{if(e.k==='open'&&e.who!==i){chain=2;cd=0;guard=0}if(e.k==='parry'&&e.who===i&&e.move!=='shoot'&&rnd()<.5*min(1.4,L.bite)+.2){guard=0;back=F.t+R(.03,.14)}if(e.k==='hit'&&e.who===i&&LIGHT.test(e.move)){/* struck by a quick blow he covers himself, for the next one may come; caught it: he may answer */sore=min(3,sore+1);if(e.blocked){guard=R(.3,.7);if(rnd()<.8*min(1.2,L.bite)&&me.st>20)back=F.t+R(.25,.31)}else if(rnd()<.3+.2*sore){cover=F.t+R(.25,.36);chain=0}}if(e.k==='hit'&&e.who===i&&!e.blocked){got.push(LIGHT.test(e.move)?'light':e.move);if(got.length>5)got.shift();if(got.filter(k=>k===got[got.length-1]).length>=3){change(mood);wary=got[got.length-1];got=[];B.shift=(B.shift||0)+1}}if(e.k==='hit'&&e.who!==i&&e.blocked&&++caught>2){caught=0;chain=0;change(mood)}};
 B.think=()=>{const I={mx:0,mz:0,hit:false,heavy:false,block:false,dash:false,shoot:false,power:false,kick:false},dt=TICK;
  if(F.lock){if((mash-=dt)<=0){mash=R(.7,1.3)/L.push;I.hit=F.lock.t>.22}chain=0;guard=0;plan=null;return I}
  buf.push({x:o.x,z:o.z,act:o.act,at:o.at,id:o.id,block:o.block,sword:o.sword,stun:o.stun,t:F.t});if(buf.length>50)buf.shift();if(F.t<.03){buf.splice(0,buf.length-1);seenId=-1;plan=null;chain=0;cd=R(.3,.8);got=[];wary='';sore=cover=back=shut=fake=0;change()}
  if((rtT-=dt)<=0){rtT=R(.6,1.4);rt=R(...L.rt)}const S=buf[max(0,buf.length-1-Math.ceil(rt/dt))],age=F.t-S.t;cd-=dt/L.pace;moodT-=dt;shut=cl(shut+(S.block?dt:-dt*.8),0,1.6);/* how long the other one has been hiding behind his blade */idle-=dt;guard-=dt;if((sideT-=dt)<0){sideT=R(.8,2.6);side=rnd()<.5?-1:1}if(moodT<0)change();if(shut>1&&mood!=='press'&&me.st>45){mood='press';moodT=2.5}
  const dx=S.x-me.x,dz=S.z-me.z,d=hypot(dx,dz)||.01,ux=dx/d,uz=dz/d,go=(f,s)=>{const l=max(1,hypot(f,s));I.mx=(ux*f+uz*s)/l;I.mz=(uz*f-ux*s)/l};
  // ---- a blow is seen: one answer to one blow, and not always a good one
  if(S.id!==seenId&&age>=.25){seenId=S.id;const k=S.act;if(attack(k)&&k!=='dash'){B.rt=min(B.rt,age+S.at);const M=MOVES[k],kind=LIGHT.test(k)?'light':k,known=got.filter(q=>q===kind).length+(wary===kind?3:0),near=k==='shoot'||k==='ring'&&d<7||k==='lunge'&&d<9||d<(M.reach||0)+(M.step||0)+.4;
    const left=M.hit-S.at-age+(k==='shoot'?d/25:k==='ring'?max(0,d-.8)/11:0);if(near&&!me.act&&me.stun<=0&&left>-.05&&rnd()<min(L.wit>1?.98:.93,L.wit*(kind==='light'?.8:1)+.13*known)){const w=REPLY[me.way],q=pick({block:w[0]*(k==='kick'?.05:M.big?.35:1)*(me.st>35?1:.2),parry:w[1]*(me.sword&&k!=='kick'?1:0)*(1+.25*known),side:w[2]*(kind==='light'?.5:1.6)*(me.st>25?1:.1),back:w[3]*(k==='shoot'?.1:1)*(me.st>25?1:.1)});
     // he feels for the moment and misses it by a tenth of a second or so
     plan={q,at:F.t+(q==='block'?0:q==='parry'?max(0,left-.09+L.err*R(-.12,.12)):max(0,left-.16+L.err*R(-.1,.1))),s:rnd()<.5?-1:1};chain=0}}}
  if(plan&&F.t>=plan.at){const q=plan.q,s=plan.s;plan=null;if(q==='block'||q==='parry'){guard=q==='block'?R(.45,.9):.3;if(rnd()<.45)cd=min(cd,guard)}else{if(q==='side')go(.15,s);else go(-1,.3*s);I.dash=true;cd=min(cd,.28);after=q==='side'&&rnd()<.38*L.tr?'hit':'';return I}}
  if(me.act==='dash'){if(after&&me.at>.12&&d<4.6){I[after]=true;after='';cd=max(cd,.3)}return I}after='';
  sore=max(0,sore-dt*.45);if(cover&&F.t>=cover){cover=0;guard=R(.35,.8)}if(back&&F.t>=back){back=0;if(me.stun<=0&&d<3.4){guard=0;cd=0;chain=2+(rnd()*2|0)}}
  if(guard>0){I.block=true;go(0,.4*side);return I}
  if(idle>0)return I;if(rnd()<dt*.16*L.rest)idle=R(.15,.45);
  // ---- the sword is on the ground
  if(!me.sword&&!me.act){const sx=me.sx-me.x,sz=me.sz-me.z,l=hypot(sx,sz)||1;if(mood!=='press'||d>2.6){I.mx=sx/l;I.mz=sz/l;return I}}
  // ---- now and then a heavy blow is only a threat
  if(me.act==='heavy'){if(me.id!==fake){fake=me.id;B.lie=rnd()<(shut>.5?.06:.13)}if(B.lie&&me.at>.3){B.lie=false;I.block=true;chain=1+(rnd()*2|0);cd=.12;return I}}
  // ---- a row of blows goes on
  if(chain>0){if(MOVES[me.act]){if(me.at>MOVES[me.act].hit+.1){if(me.ch>1&&me.st>30&&LIGHT.test(me.act)&&B.end!==me.id&&(B.end=me.id,rnd()<(me.way==='blade'?.3:.42)*L.tr)){I.heavy=true;chain=0;return I}I.hit=me.want!=='heavy';if(rnd()<.4)chain--;}}else if(cd<=0&&me.stun<=0){I.hit=true;chain--;cd=.2}if(d>3.6||me.st<12)chain=0;go(1,0);return I}
  if(me.act||me.stun>0){go(.4,side);return I}
  const tired=me.st<30,open=S.stun>0||MOVES[S.act]&&S.at>MOVES[S.act].hit&&d<3.4,start=(n,c)=>{chain=n;cd=c};
  if(me.pow>=100&&cd<=0&&rnd()<dt*2.2&&(me.way==='blade'?d>2.4&&d<6.5:me.way==='fire'?d<4.6:me.hp<me.max*.75||d<3.4)){I.power=true;cd=.6;return I}
  if(open&&!tired&&d<3.6&&cd<.25&&rnd()<dt*9*L.bite){if(rnd()<.24&&S.stun>.3)I.heavy=true;else start(1+(rnd()*me.W.chain.length|0),0);cd=.35;return I}
  if(tired){go(d<4.5?-1:0,side*.8);if(d<2.7&&rnd()<dt*1.5)guard=R(.3,.7);return I}
  if(mood==='press'){if(d>2.9)go(1,.25*side);else{go(.2,side*.6);if(cd<=0&&S.block&&d<2.35&&me.st>30&&rnd()<.45*L.tr){I.kick=true;cd=R(.3,.6)}else if(cd<=0&&sore>.9&&rnd()<.5){guard=R(.4,.9);cd=guard}else if(cd<=0){if(shut>.45&&rnd()<.85||S.block&&rnd()<.6||rnd()<.17)I.heavy=true;else start(1+(rnd()*me.W.chain.length|0),0);cd=shut>.45?R(.15,.4):R(.45,1.15)}else if(rnd()<dt*(wary==='light'?2.4:1))guard=R(.25,.6)}if(d>4.4&&d<7.5&&me.st>65&&rnd()<dt*.9){go(1,.2*side);I.dash=true;after=me.sword&&rnd()<.75*L.tr?rnd()<.5?'hit':'heavy':''}}
  else if(mood==='wait'){go(d>4?1:d<3.1?-.8:.05,side*.8);if(cd<=0&&d<4.3){if(rnd()<(shut>.45?.8:.3))I.heavy=true;else start(1+(rnd()*3|0),0);cd=shut>.45?R(.3,.7):R(1,2.1)}if(d<3.2&&rnd()<dt*(wary==='light'?3:1.6))guard=R(.3,.8);if(d>5&&me.arrows&&cd<=0&&rnd()<dt*.7){I.shoot=true;cd=1}}
  else{go(d<6?-1:d>9?.6:0,side*.8);if(cd<=0&&d>4.2){if(me.arrows){I.shoot=true;cd=R(1.1,2.1)}else change('far')}else if(d<3.1&&cd<=0){if(rnd()<.45&&me.st>45){go(-1,side*.4);I.dash=true}else start(1+(rnd()*2|0),0);cd=R(.5,1)}}
  return I};
 change();return B}
