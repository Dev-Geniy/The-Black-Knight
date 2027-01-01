// ===== «Два королевства»: the rules of a match, without a picture. One computer counts them; both players (or the bot) only send orders through cmd(),
// so a living rival can take the place of the bot later. Ten ticks a second, everything that matters lies in one plain object `st` that can be sent and kept.
// What happened in a tick is told in `ev`, the picture (realms.js) reads it once and throws it away.
import {KEEP,rng} from './realmland.js';
const {hypot,atan2,sin,cos,min,max,abs,PI,floor,ceil,round}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
export const TICK=.1,BLOOD=1200,LAST=1740;// nobody hurries a king who searches: the clock of the blood moon starts when the first of the two castles is found. 20 minutes later nothing is mended and gates fall, 9 more and the doors crack
// gate: how much of a blow a gate or a door feels; pop: places among the people; lv: which barracks can teach it
export const KIND={man:{n:'Работник',hp:60,sp:5.8,cost:{g:20},T:9,pop:1},
 axe:{n:'Топорщик',hp:150,sp:4.4,dmg:15,cd:1.1,rch:2,gate:.6,cost:{w:35,g:25},T:12,pop:1,lv:1},
 bow:{n:'Стрелок',hp:85,sp:4.4,dmg:13,cd:1.5,rch:17,gate:.06,cost:{w:45,g:35},T:14,pop:1,lv:1},
 shield:{n:'Щитоносец',hp:340,sp:3.8,dmg:12,cd:1.3,rch:2,gate:.4,cost:{w:20,s:40,g:45},T:18,pop:1,lv:2},
 /* he walks with the squad, is noticed only from near by, and in a storm saws the bar of the gate */ninja:{n:'Ниндзя',hp:95,sp:5,dmg:19,cd:.9,rch:2,gate:.2,cost:{w:20,g:60},T:16,pop:1,lv:1},
 ram:{n:'Таран',hp:760,sp:2.9,dmg:16,cd:2.2,rch:3,gate:7,cost:{w:140,s:50,g:60},T:28,pop:3,lv:2},
 /* nobody teaches him: he serves the one who brought him to his knees in his lair */giant:{n:'Великан',hp:1500,sp:3.1,dmg:38,cd:2.2,rch:4.2,gate:2.4,pop:0}};
export const WORK={w:{n:'Дерево',T:9,load:45},s:{n:'Камень',T:11,load:38},g:{n:'Золото',T:11,load:38}};
export const BUILD={house:{n:'Дома',d:'Больше места для работников и воинов',max:5,cost:l=>({w:60+50*l,s:15*l}),T:l=>16+6*l},
 barr:{n:'Казарма',d:'Учит воинов: топорщики и стрелки, на второй ступени щитоносцы и тараны',max:3,cost:l=>[{w:90},{w:170,s:90,g:50},{w:280,s:200,g:140}][l],T:l=>20+14*l},
 forge:{n:'Кузница',d:'Мечи и латы крепче: у войска и у короля',max:3,cost:l=>({w:90+70*l,s:60+80*l,g:60+70*l}),T:l=>24+14*l},
 wall:{n:'Стены и ворота',d:'Ворота держатся дольше',max:3,cost:l=>({w:70+50*l,s:110+120*l}),T:l=>24+12*l},
 tower:{n:'Пушки',d:'Ещё одна пушка на стене у ворот',max:4,cost:l=>({w:60+20*l,s:70+40*l,g:50+35*l}),T:l=>18+5*l}};
// over open ground, with nobody to fight, a squad runs
const MARCH=1.7;
export const ORDERS={follow:'За мной',hold:'Держать',attack:'На штурм',home:'Домой'};
const LOOT={man:10,ninja:25,axe:10,bow:12,shield:18,ram:25,giant:70};// gold for a fallen foe
const START={w:120,s:60,g:80},MEN=5,GATE=l=>1800+900*(l-1),DOOR=l=>2400+400*(l-1),CAP=l=>12+6*l,KMAX=l=>700+120*l;
export const popCap=s=>CAP(s.lv.house)+(s.more||0),kingMax=s=>KMAX(s.lv.forge),gateMax=s=>GATE(s.lv.wall),doorMax=s=>DOOR(s.lv.wall),mul=s=>1+.22*s.lv.forge;
// the guns stand on the wall to the left and right of the gate, in the castle's measure
export const GUNS=[[7,26.2],[-7,26.2],[17.5,26.2],[-17.5,26.2]],GUN={r:27,dmg:20,cd:1.15};
// ---- what a side sees: cells of 16 metres, 2 now, 1 once, 0 never. A castle is seen from farther off than a man. Only the king looks for the other castle, alone or with his squad
export const VN=192,VC=16,EYES={castle:150,king:125,unit:60,man:34,keep:175},war=u=>u.k!=='man',SAW={T:6,part:.2};
// the places both want. Whoever stands there alone long enough raises his flag: a mine sends gold and stone, a village feeds more people and sends a man with an axe, in the lair sits a giant
export const SPOTS={mine:{n:'Рудник',d:'золото и камень'},village:{n:'Деревня',d:'+4 места и ополченцы'},lair:{n:'Логово великана',d:'побеждённый великан служит тебе'}},SPOT={r:13,take:9,retake:14,mine:{T:10,g:13,s:9},village:{T:80,pop:4},giant:{hp:2200,dmg:40,cd:2.3,rch:4.6,see:11,leash:17,rest:300}};
export function makeRealm(land,o={}){const R=rng(land.seed*31+7),rnd=(a,b)=>a+R()*(b-a);
 const side=i=>({i,/* an open handicap: how much more his workers carry */boost:o.boost&&o.boost[i]||1,res:{...START},lv:{house:0,barr:0,forge:0,wall:1,tower:0},gate:GATE(1),door:DOOR(1),broke:0,calm:99,job:{w:3,s:1,g:1},build:null,train:[],order:{o:'hold',x:land.home[i].out[0],z:land.home[i].out[1]},king:{x:land.home[i].yard[0],z:land.home[i].yard[1],a:land.home[i].a,hp:KMAX(0),down:0,cd:0,go:null,human:!!(o.human&&o.human[i]),sw:0,hot:0},guns:[0,0,0,0],know:{found:0,t:-1,gate:1,door:1,lv:null,mem:{}},kills:0,lost:0,got:{w:0,s:0,g:0}});
 const st={t:0,seed:land.seed,next:1,sides:[side(0),side(1)],units:[],over:null,blood:0,/* when the first castle was found */war:-1,spots:land.SPOT.map(p=>({k:p.k,x:p.x,z:p.z,own:-1,by:-1,p:0,t:0})),giant:null};const ev=[];let n=0;{const p=st.spots.find(p=>p.k==='lair');if(p)st.giant={st:'home',x:p.x,z:p.z,hx:p.x,hz:p.z,a:0,hp:SPOT.giant.hp,max:SPOT.giant.hp,cd:0,f:-9,hot:-99,by:[0,0],tg:0,rest:0,v:0}}
 const say=(k,q={})=>ev.push({k,...q}),foeOf=s=>st.sides[1-s],mask=s=>1<<s|(foeOf(s).gate<=0?1<<1-s:0),home=s=>land.home[s];
 const has=(s,c)=>Object.entries(c).every(([k,v])=>s.res[k]>=v),pay=(s,c)=>{for(const k in c)s.res[k]-=c[k]},pop=s=>st.units.reduce((n,u)=>n+(u.s===s.i?KIND[u.k].pop:0),0)+s.train.reduce((n,q)=>n+KIND[q.k].pop,0);
 function born(s,k,at){const c=home(s.i),[x,z]=at||land.out(c,rnd(-3,3),KEEP.yard-rnd(0,2)),K=KIND[k],hp=K.hp*(k==='man'?1:mul(s));const u={id:st.next++,s:s.i,k,x,z,a:c.a,hp,max:hp,cd:rnd(0,.5),tg:0,see:rnd(0,.5),v:0};if(k==='man'){u.job=short(s);u.w='go';u.load=0;u.t=0}st.units.push(u);say('born',{id:u.id,s:s.i,u:k});return u}
 // which trade has fewer hands than was ordered
 const short=s=>{const c={w:0,s:0,g:0};for(const u of st.units)if(u.s===s.i&&u.k==='man')c[u.job]++;return['w','s','g'].sort((a,b)=>(c[a]-s.job[a])-(c[b]-s.job[b]))[0]};
 for(const s of st.sides)for(let i=0;i<MEN;i++)born(s,'man');
 // ---- what a player may ask for. Everything is checked here, whoever asks
 function cmd(i,c){const s=st.sides[i],K=s.king;if(st.over||!s)return false;
  if(c.k==='build'){const b=BUILD[c.b];if(!b||s.build||s.lv[c.b]>=b.max+(c.b==='wall'?1:0))return false;const l=s.lv[c.b]-(c.b==='wall'?1:0);if(l>=b.max)return false;const q=b.cost(l);if(!has(s,q))return false;pay(s,q);s.build={b:c.b,t:0,T:b.T(l)};say('build',{s:i,b:c.b});return true}
  if(c.k==='hire'){const q=KIND[c.u];if(!q||!q.cost||q.lv&&s.lv.barr<q.lv||s.train.length>=6||pop(s)+q.pop>popCap(s)||!has(s,q.cost))return false;pay(s,q.cost);s.train.push({k:c.u,t:0,T:q.T});return true}
  if(c.k==='drop'){const q=s.train.pop();if(!q)return false;for(const k in KIND[q.k].cost)s.res[k]+=KIND[q.k].cost[k];return true}
  // one worker from a trade to another
  if(c.k==='job'){if(!(c.to in s.job)||!(c.from in s.job)||s.job[c.from]<1)return false;s.job[c.from]--;s.job[c.to]++;const u=st.units.filter(u=>u.s===i&&u.k==='man'&&u.job===c.from).sort((a,b)=>a.load-b.load)[0];if(u){u.job=c.to;if(!u.load)u.w='go'}return true}
  if(c.k==='order'){if(!ORDERS[c.o]||c.o==='attack'&&!s.know.found)return false;s.order={o:c.o,x:c.x??K.x,z:c.z??K.z};for(const u of st.units)if(u.s===i)u.tg=0;say('order',{s:i,o:c.o});return true}
  // what a living king fells and breaks with his own hands goes to the common store
  if(c.k==='gain'&&K.human){for(const k of['w','s']){const n=min(60,max(0,round(c[k]||0)));s.res[k]+=n;s.got[k]+=n}return true}
  // where the king of a living player is, and what is left of him
  if(c.k==='king'&&K.human){K.x=c.x;K.z=c.z;K.a=c.a;if(c.hp!==undefined&&!K.down)K.hp=cl(c.hp,0,kingMax(s));if(K.hp<=0&&!K.down)fell(s);return true}
  if(c.k==='kingGo'&&!K.human){K.go=c.x===undefined?null:[c.x,c.z];K.pace=c.v;return true}
  // his blow: who, how hard. Nobody strikes harder or farther than a king can
  if(c.k==='hit'){const u=c.id<0?null:st.units.find(u=>u.id===c.id),d=min(c.d,400);if(K.down)return false;if(c.id<0){const e=foeOf(i);if(c.id===-1){if(e.king.down||hypot(e.king.x-K.x,e.king.z-K.z)>40)return false;hurtKing(e,d,i);return true}if(c.id===-6){if(!st.giant||st.giant.st!=='home'||hypot(st.giant.x-K.x,st.giant.z-K.z)>40)return false;hurtGiant(d,i);return true}if(c.id===-2)return wreck(e,d*.9,i,hypot(K.x-home(e.i).gate[0],K.z-home(e.i).gate[1])<7,false);if(c.id===-3)return wreck(e,d*.9,i,false,hypot(K.x-home(e.i).door[0],K.z-home(e.i).door[1])<7);return false}if(!u||u.s===i)return false;wound(u,d,i);return true}
  return false}
 function wound(u,d,by){if(u.hp<=0)return;u.hp-=d;u.hit=st.t;if(u.hp<=0){st.sides[by].kills++;st.sides[u.s].lost++;const g=LOOT[u.k];st.sides[by].res.g+=g;say('die',{id:u.id,s:u.s,u:u.k,x:u.x,z:u.z,g})}}
 function fell(s){const K=s.king;K.hp=0;K.down=cl(20+st.t/60,20,50);K.go=null;say('kingdown',{s:s.i,T:K.down})}
 function hurtKing(s,d,by,id=0){const K=s.king;if(K.down)return;K.hot=st.t;if(K.human){say('kinghit',{s:s.i,d:d/kingMax(s),by,id});return}K.hp-=d;if(K.hp<=0){fell(s);st.sides[by].kills++}}
 // the giant of the lair: he who hurt him most gets him
 function hurtGiant(d,by){const g=st.giant;if(g.st!=='home')return;g.hp-=d;g.by[by]+=d;g.hot=st.t;if(g.hp<=0){const w=g.by[0]>=g.by[1]?0:1;g.st='gone';g.hp=0;const u=born(st.sides[w],'giant',[g.x,g.z]);u.a=g.a;st.sides[w].res.g+=60;const p=st.spots.find(p=>p.k==='lair');p.own=w;p.uid=u.id;say('giant',{s:w,id:u.id,x:g.x,z:g.z})}}
 function giantStep(dt){const g=st.giant;if(!g)return;const Q=SPOT.giant,p=st.spots.find(p=>p.k==='lair');if(g.st==='gone'){if(st.units.some(u=>u.id===p.uid)){g.rest=Q.rest;return}p.own=-1;if((g.rest-=dt)<=0){Object.assign(g,{st:'home',x:g.hx,z:g.hz,hp:Q.hp,by:[0,0],hot:-99,tg:0});say('giantback',{})}return}
  g.cd-=dt;let b=null,bd=Q.see;const look=(q,id)=>{const d=hypot(q.x-g.x,q.z-g.z);if(d<bd&&hypot(q.x-g.hx,q.z-g.hz)<Q.leash){bd=d;b=q;g.tg=id}};for(const u of st.units)if(war(u)&&u.hp>0)look(u,u.id);for(const s of st.sides)if(!s.king.down)look(s.king,-1-s.i);
  if(!b){g.tg=0;if(st.t-g.hot>7){g.hp=min(g.max,g.hp+40*dt);if(g.hp===g.max)g.by=[0,0]}const d=hypot(g.hx-g.x,g.hz-g.z);if(d>.6){g.a=atan2(g.hx-g.x,g.hz-g.z);g.x+=sin(g.a)*2.4*dt;g.z+=cos(g.a)*2.4*dt;g.v=2.4}else g.v=0;return}
  g.a=atan2(b.x-g.x,b.z-g.z);if(bd<Q.rch){g.v=0;g.f=st.t;if(g.cd<=0){g.cd=Q.cd;let k=0;say('stomp',{x:b.x,z:b.z});for(const s of st.sides)if(!s.king.down&&hypot(s.king.x-b.x,s.king.z-b.z)<3)hurtKing(s,Q.dmg*1.5,1-s.i,-6);for(const u of st.units)if(k<3&&u.hp>0&&war(u)&&hypot(u.x-b.x,u.z-b.z)<3){k++;maim(u,Q.dmg)}}}else{const x=g.x+sin(g.a)*2.8*dt,z=g.z+cos(g.a)*2.8*dt;g.v=2.8;if(land.open(x,z,3)){g.x=x;g.z=z}}}
 /* a wound from nobody's hand: no gold and no glory to the other side */function maim(u,d){u.hp-=d;u.hit=st.t;if(u.hp<=0){st.sides[u.s].lost++;say('die',{id:u.id,s:u.s,u:u.k,x:u.x,z:u.z})}}
 // ---- whose flag is over the mine and the village
 function spotStep(p,i,dt){if(p.k==='lair')return;const c=[0,0];for(const u of st.units)if(war(u)&&hypot(u.x-p.x,u.z-p.z)<SPOT.r)c[u.s]++;for(const s of st.sides)if(!s.king.down&&hypot(s.king.x-p.x,s.king.z-p.z)<SPOT.r)c[s.i]++;p.n=c;const a=c[0]&&c[1]?-2:c[0]?0:c[1]?1:-1;
  if(a>=0&&a!==p.own){if(p.by!==a){p.by=a;p.p=0;if(p.own>=0)say('threat',{i,s:p.own,k:p.k})}p.p+=dt/(p.own<0?SPOT.take:SPOT.retake)*min(1.5,.7+.1*c[a]);if(p.p>=1){const was=p.own;p.own=a;p.p=0;p.by=-1;p.t=0;say('spot',{i,s:a,was,k:p.k})}}else if(a!==-2){p.p=max(0,p.p-dt/SPOT.take);if(!p.p)p.by=-1}
  const v=st.spots.find(q=>q.k==='village');for(const s of st.sides)s.more=v&&v.own===s.i?SPOT.village.pop:0;if(p.own<0||c[1-p.own]&&!c[p.own])return;const s=st.sides[p.own];p.t+=dt;if(p.k==='mine'){if(p.t>=SPOT.mine.T){p.t=0;s.res.g+=SPOT.mine.g;s.res.s+=SPOT.mine.s;s.got.g+=SPOT.mine.g;s.got.s+=SPOT.mine.s;say('cart',{s:s.i,x:p.x,z:p.z})}}else if(p.t>=SPOT.village.T&&pop(s)<popCap(s)){p.t=0;const u=born(s,'axe',[p.x+rnd(-2,2),p.z+rnd(-2,2)]);say('militia',{s:s.i,id:u.id})}}
 function wreck(s,d,by,gate,door){d*=st.blood?2+.5*(st.t-st.war-BLOOD)/60:1;if(gate&&s.gate>0){s.gate-=d;s.calm=0;say('gatehit',{s:s.i});if(s.gate<=0){s.gate=0;s.broke=st.t;say('broke',{s:s.i})}return true}if(door&&s.gate<=0&&s.door>0){s.door-=d;s.calm=0;say('doorhit',{s:s.i});if(s.door<=0){s.door=0;end(1-s.i,'door')}return true}return false}
 function end(win,why){if(st.over)return;st.over={win,why,t:st.t};say('over',{win,why})}
 // ---- walking
// ---- eyes
 const eye=[0,1].map(()=>({now:new Uint8Array(VN*VN),was:new Uint8Array(VN*VN)})),vc=(x,z)=>{const i=floor(x/VC)+VN/2,j=floor(z/VC)+VN/2;return i<0||j<0||i>=VN||j>=VN?-1:j*VN+i};
 const lit=(E,x,z,r)=>{const i0=max(0,floor((x-r)/VC)+VN/2),i1=min(VN-1,floor((x+r)/VC)+VN/2),j0=max(0,floor((z-r)/VC)+VN/2),j1=min(VN-1,floor((z+r)/VC)+VN/2);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const o=j*VN+i;if(!E.now[o]&&hypot((i+.5-VN/2)*VC-x,(j+.5-VN/2)*VC-z)<r)E.now[o]=E.was[o]=1}};
 const vis=(i,x,z)=>{const o=vc(x,z);return o<0?0:eye[i].now[o]?2:eye[i].was[o]};
 function look(){for(const s of st.sides){const E=eye[s.i],c=home(s.i),e=foeOf(s.i),ec=home(1-s.i),k=s.know,T=st.t;E.now.fill(0);lit(E,c.x,c.z,EYES.castle);if(!s.king.down)lit(E,s.king.x,s.king.z,EYES.king);for(const u of st.units)if(u.s===s.i)lit(E,u.x,u.z,u.k==='man'?EYES.man:EYES.unit);for(const p of st.spots)if(p.own===s.i&&p.k!=='lair')lit(E,p.x,p.z,40);
   const seen=q=>hypot(q.x-ec.x,q.z-ec.z)<EYES.keep;if(!s.king.down&&seen(s.king)||k.found&&st.units.some(u=>u.s===s.i&&war(u)&&hypot(u.x-ec.x,u.z-ec.z)<90)){if(!k.found){k.found=1;if(st.war<0)st.war=T;say('found',{s:s.i})}k.t=T;k.gate=e.gate/gateMax(e);k.door=e.door/doorMax(e);k.lv={...e.lv}}
   /* whom he has seen and where; he who is no longer there is forgotten, and so is old news */for(const u of st.units)if(u.s!==s.i&&war(u)&&vis(s.i,u.x,u.z)===2)k.mem[u.id]={k:u.k,q:u.hp/u.max,x:u.x,z:u.z,t:T};for(const id in k.mem){const m=k.mem[id];if(m.t<T&&(T-m.t>240||vis(s.i,m.x,m.z)===2))delete k.mem[id]}}}
  const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 function to(u,x,z,v,dt,fx=x,fz=z){/* fx, fz: the place all of the squad go to, they share the way there */const m=mask(u.s),d=hypot(x-u.x,z-u.z);if(d<.35){u.v=0;return true}let tx=x,tz=z;if((u.look=(u.look||0)-dt)<=0||u.lx!==x||u.lz!==z){u.look=.4;u.lx=x;u.lz=z;u.str=d<26&&land.straight(u.x,u.z,x,z,m)?1:0}if(!u.str){const q=land.step(land.field(fx,fz,m),u.x,u.z);if(q){tx=q[0]+(u.id%5-2)*.3;tz=q[1]+(u.id%3-1)*.35}}const dx=tx-u.x,dz=tz-u.z,l=hypot(dx,dz)||1,s=min(l,v*dt),nx=u.x+dx/l*s,nz=u.z+dz/l*s;if(land.open(nx,nz,m)||!land.open(u.x,u.z,m)){u.x=nx;u.z=nz}else if(land.open(nx,u.z,m))u.x=nx;else if(land.open(u.x,nz,m))u.z=nz;u.a=atan2(dx,dz);u.v=v;return false}
 // his place in the ranks: rows of five, the shields ahead, the shooters behind
 const RANK={shield:0,axe:1,ninja:1,giant:2,ram:2,bow:3};
 function place(L,u){const i=L.indexOf(u),r=floor(i/5),c=i%5;return[(c%2?1:-1)*ceil(c/2)*1.9,-r*2.1]}
 function tick(){if(st.over)return;const dt=TICK;st.t+=dt;n++;if(!st.blood&&st.war>=0&&st.t-st.war>=BLOOD){st.blood=1;say('blood')}
  if(n%5===1)look();giantStep(dt);st.spots.forEach((p,i)=>spotStep(p,i,dt));
  const U=st.units,near=new Map(),key=(x,z)=>(floor(x/3)+200)*512+floor(z/3)+200;for(const u of U){const k=key(u.x,u.z),l=near.get(k);l?l.push(u):near.set(k,[u])}
  /* they take turns in being the first to strike */for(const s of n%2?st.sides:[st.sides[1],st.sides[0]]){const c=home(s.i),e=foeOf(s.i),M=mul(s);s.calm+=dt;
   if(s.build&&(s.build.t+=dt)>=s.build.T){const b=s.build.b;s.build=null;const g0=s.gate/gateMax(s),d0=s.door/doorMax(s);s.lv[b]++;if(b==='wall'){s.gate=max(s.gate,g0*gateMax(s)+(s.gate>0?300:0));s.gate=min(s.gate,gateMax(s));s.door=d0*doorMax(s)}say('built',{s:s.i,b,lv:s.lv[b]})}
   // the castle teaches workers, the barracks warriors: as many at a time as it has floors
   {let k=0,m=0;for(const q of[...s.train]){if(q.k==='man'){if(m++)continue}else if(k++>=max(1,s.lv.barr))continue;if((q.t+=dt)>=q.T){s.train.splice(s.train.indexOf(q),1);if(q.k==='man')s.job[['w','s','g'].sort((a,b)=>s.job[a]-s.job[b]*(a==='w'?1.3:1))[0]]++;born(s,q.k)}}}
   // what was broken is mended with stone when it is quiet
   if(!st.blood&&s.calm>8&&!U.some(u=>u.s!==s.i&&war(u)&&hypot(u.x-c.gate[0],u.z-c.gate[1])<30)&&(e.king.down||hypot(e.king.x-c.x,e.king.z-c.z)>42)){if(s.gate<=0){/* new gates have to be hung: forty quiet seconds and sixty of stone */if((s.fix=(s.fix||0)+dt)>40&&s.res.s>=60){s.fix=0;s.res.s-=60;s.gate=gateMax(s)*.35;say('mended',{s:s.i})}}else if(s.gate<gateMax(s)&&s.res.s>=1){s.gate=min(gateMax(s),s.gate+14*dt);s.res.s=max(0,s.res.s-14*dt/16)}else if(s.door<doorMax(s)&&s.res.s>=1){s.door=min(doorMax(s),s.door+6*dt);s.res.s=max(0,s.res.s-6*dt/12)}}else if(s.calm<1)s.fix=0
   // ---- the king
   const K=s.king;if(K.down){if((K.down-=dt)<=0){K.down=0;K.hp=kingMax(s);[K.x,K.z]=c.yard;K.a=c.a;say('kingup',{s:s.i})}}else{const calm=st.t-K.hot>6,inn=hypot(K.x-c.x,K.z-c.z)<26;if(!K.human){if(calm)K.hp=min(kingMax(s),K.hp+(inn?26:5)*dt);kingStep(s,K,dt,M)}}
   // ---- the guns on the wall
   for(let i=0;i<s.lv.tower;i++){if((s.guns[i]-=dt)>0)continue;const [x,z]=land.out(c,...GUNS[i]);let b=null,bd=GUN.r;for(const u of U)if(u.s!==s.i&&u.hp>0&&(u.k!=='ninja'||hypot(u.x-x,u.z-z)<11)){const d=hypot(u.x-x,u.z-z);if(d<bd){bd=d;b=u}}if(!e.king.down){const d=hypot(e.king.x-x,e.king.z-z);if(d<bd-4){bd=d;b='king'}}if(!b){s.guns[i]=.3;continue}s.guns[i]=GUN.cd;const q=b==='king'?e.king:b;say('gun',{s:s.i,i,x:q.x,z:q.z,id:b==='king'?-1:b.id});b==='king'?hurtKing(e,GUN.dmg*.6*M,s.i):wound(b,GUN.dmg*M,s.i)}
   // ---- the squad
   const L=U.filter(u=>u.s===s.i&&war(u)).sort((a,b)=>RANK[a.k]-RANK[b.k]||a.id-b.id),O=s.order,ec=home(1-s.i);let gx=O.x,gz=O.z,ga=0,lead=18;
   if(O.o==='follow'){gx=K.x;gz=K.z;ga=K.a;lead=17;if(K.down){[gx,gz]=c.out;ga=c.a}/* the way to a king who walks is not counted anew at every step of his */let far=0;for(const u of L)far=max(far,hypot(u.x-gx,u.z-gz));if(s.fx===undefined||hypot(s.fx-gx,s.fz-gz)>max(3,far*.14)){s.fx=gx;s.fz=gz}}else if(O.o==='home'){[gx,gz]=land.out(c,0,20);ga=c.a;lead=30}else if(O.o==='attack'){[gx,gz]=e.gate>0?land.out(ec,0,31):land.out(ec,0,17);ga=atan2(ec.x-gx,ec.z-gz);lead=99}else ga=atan2(gx-c.x,gz-c.z);
   for(const u of L){const q=KIND[u.k];u.cd-=dt;
    if((u.see-=dt)<=0){u.see=.5;u.tg=0;let bd=1e9;const r=u.k==='bow'?20:u.k==='ram'?0:13,m=mask(u.s);const look=(x,z,id,w)=>{const d=hypot(x-u.x,z-u.z);if(d<r&&d*w<bd&&(O.o==='attack'||hypot(x-gx,z-gz)<lead+(u.k==='bow'?6:0))&&(u.k==='bow'&&d<q.rch||land.straight(u.x,u.z,x,z,m))){bd=d*w;u.tg=id}};for(const f of U)if(f.s!==u.s&&f.hp>0&&(f.k!=='ninja'||f.tg||gap(f,u)<(f.saw>0?8.5:6.5)))look(f.x,f.z,f.id,f.k==='man'?1.9:f.k==='ram'?.8:1);if(!e.king.down)look(e.king.x,e.king.z,-1,1.05);{const g=st.giant;if(g&&g.st==='home'&&(O.o!=='attack'||g.tg)&&u.k!=='ram')look(g.x,g.z,-6,1.3)}}
    const T=u.tg===-1?e.king.down?null:e.king:u.tg===-6?st.giant&&st.giant.st==='home'?st.giant:null:u.tg?U.find(f=>f.id===u.tg&&f.hp>0):null;
    if(T){const d=hypot(T.x-u.x,T.z-u.z);if(d<=q.rch+(u.tg===-6?1.4:0)){u.v=0;u.f=st.t;u.a=atan2(T.x-u.x,T.z-u.z);if(u.cd<=0){u.cd=q.cd*rnd(.92,1.1);blow(u,T,u.tg,q.dmg*M,q.rch>5)}/* a shooter steps back from a blade */else if(u.k==='bow'&&d<4.5&&u.cd>.5)to(u,u.x-(T.x-u.x)/d*2,u.z-(T.z-u.z)/d*2,q.sp*.6,dt)}else to(u,T.x,T.z,q.sp,dt);continue}
    if(O.o==='attack'&&u.k==='ninja'&&e.gate>0){const [x,z]=land.out(ec,2.6+(u.id%3-1)*.9,30);if(to(u,x,z,q.sp,dt)||hypot(x-u.x,z-u.z)<1.3){u.v=0;u.a=atan2(ec.gate[0]-u.x,ec.gate[1]-u.z);if(!u.saw)say('saw',{id:u.id,s:s.i});u.saw=(u.saw||0)+dt;if(u.saw>=SAW.T){u.saw=-9;wreck(e,gateMax(e)*SAW.part,s.i,true,false);say('sawed',{s:s.i})}}continue}else u.saw=0;
    if(O.o==='attack'){const gate=e.gate>0,[x,z]=gate?ec.gate:ec.door,d=hypot(x-u.x,z-u.z),r=gate?u.k==='bow'?16:6.2:u.k==='bow'?10:5.6;if(d<r){u.v=0;u.f=st.t;u.a=atan2(x-u.x,z-u.z);if(u.cd<=0){u.cd=q.cd;say('blow',{id:u.id,to:gate?-2:-3,far:u.k==='bow'});wreck(e,q.dmg*q.gate*M,s.i,gate,!gate)}continue}}
    const [fx,fz]=place(L,u),ca=cos(ga),sa=sin(ga),b=O.o==='follow'?-3.2:0,px=gx+fx*ca+(fz+b)*sa,pz=gz-fx*sa+(fz+b)*ca,ok=land.open(px,pz,mask(u.s));if(to(u,ok?px:gx,ok?pz:gz,(D_=>O.o==='follow'?D_>26?q.sp*2:D_>9?q.sp*1.45:q.sp:D_>45?q.sp*MARCH:q.sp)(hypot(gx-u.x,gz-u.z)),dt,O.o==='follow'?s.fx:gx,O.o==='follow'?s.fz:gz))u.a=ga}
   // ---- the workers: there, work, back. From a blade they run home
   for(const u of U){if(u.s!==s.i||u.k!=='man')continue;const W=WORK[u.job],p=c.site[u.job];if((u.see-=dt)<=0){u.see=.6;u.fear=U.some(f=>f.s!==u.s&&war(f)&&gap(f,u)<11)||!e.king.down&&hypot(e.king.x-u.x,e.king.z-u.z)<10?4:max(0,(u.fear||0)-.6)}
    const [hx,hz]=land.out(c,(u.id%5-2)*1.4,KEEP.yard);if(u.fear>0){u.hid=to(u,hx,hz,5.2,dt,...c.yard);continue}
    if(u.w==='go'){const a=u.id*2.4,x=p.x+sin(a)*p.r*.55,z=p.z+cos(a)*p.r*.55;if(to(u,x,z,KIND.man.sp,dt,p.x,p.z)||hypot(x-u.x,z-u.z)<1.2){u.w='work';u.t=W.T;u.v=0;u.a=a}}
    else if(u.w==='work'){u.v=0;if((u.t-=dt)<=0){u.w='back';u.load=W.load;u.has=u.job}}
    else if(to(u,hx,hz,KIND.man.sp*.92,dt,...c.yard)||hypot(hx-u.x,hz-u.z)<1.5){if(u.load){const n=round(u.load*s.boost);s.res[u.has]+=n;s.got[u.has]+=n;say('bring',{s:s.i,r:u.has,n})}u.load=0;u.w='go'}}
  }
  // the blood moon eats the gates of both
  if(st.blood)for(const s of st.sides)if(s.gate>0&&(s.gate-=(9+(st.t-st.war-BLOOD)/10)*dt)<=0){s.gate=0;s.broke=st.t;say('broke',{s:s.i,moon:1})}
  // the last minutes: the doors of both throne rooms crack by themselves, the weaker one falls first
  if(st.war>=0&&st.t-st.war>=LAST){if(!st.last){st.last=1;say('last')}const [a,b]=st.sides,d=(4+(st.t-st.war-LAST)/10)*dt;/* faster with him who has lost more people */const k=q=>cl((q.lost+10)/(foeOf(q.i).lost+10),.75,1.33);a.door-=d*k(a);b.door-=d*k(b);if(a.door<=0||b.door<=0){const w=a.door>=b.door?0:1;a.door=max(0,a.door);b.door=max(0,b.door);end(w,'door')}}
  // nobody stands in another
  if(n%2===0)for(const u of U){const i=floor(u.x/3)+200,j=floor(u.z/3)+200,r=u.k==='ram'?1:.62;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const l=near.get((i+a)*512+j+b);if(l)for(const f of l)if(f!==u&&f.hp>0&&!(f.k==='man'&&u.k==='man')){const dx=u.x-f.x,dz=u.z-f.z,d=hypot(dx,dz),m=r+(f.k==='ram'?1:.62);if(d<m){const k=(m-d)*.35,x=d>.01?u.x+dx/d*k:u.x+rnd(-.1,.1),z=d>.01?u.z+dz/d*k:u.z+rnd(-.1,.1);if(land.open(x,z,mask(u.s))){u.x=x;u.z=z}}}}}
  if(U.some(u=>u.hp<=0)){for(const u of U)if(u.hp<=0&&u.k==='man'){const s=st.sides[u.s];const j=s.job[u.job]>0?u.job:['w','s','g'].find(k=>s.job[k]>0);if(j)s.job[j]--}st.units=U.filter(u=>u.hp>0)}}
 function blow(u,T,id,d,far){say('blow',{id:u.id,to:id,far,x:T.x,z:T.z});if(id===-6){hurtGiant(d,u.s);return}if(id===-1)hurtKing(foeOf(u.s),d,u.s,far?-u.id:u.id);else wound(T,d,u.s);/* the club of a giant does not choose */if(u.k==='giant'){let k=0;for(const f of st.units)if(f!==T&&f.s!==u.s&&f.hp>0&&k<2&&hypot(f.x-T.x,f.z-T.z)<3){k++;wound(f,d*.8,u.s)}}}
 // the king whom the bot leads: he goes where he was told, and fights whoever is near
 function kingStep(s,K,dt,M){const e=foeOf(s.i);K.s=s.i;K.id=K.id||900000+s.i;K.cd-=dt;let b=null,bd=11;for(const u of st.units)if(u.s!==s.i&&u.hp>0&&(u.k!=='ninja'||u.tg||gap(u,K)<7)){const d=gap(u,K)*(u.k==='man'?1.6:1);if(d<bd&&land.straight(K.x,K.z,u.x,u.z,mask(s.i))){bd=d;b=u}}if(!e.king.down){const d=gap(e.king,K)*.8;if(d<bd&&land.straight(K.x,K.z,e.king.x,e.king.z,mask(s.i))){bd=d;b=e.king}}{const g=st.giant;if(g&&g.st==='home'&&g.tg&&K.go&&hypot(K.go[0]-g.hx,K.go[1]-g.hz)<20){const d=gap(g,K);if(d<bd){bd=max(.1,d-1.4);b=g}}}
  const ec=home(1-s.i),gate=e.gate>0,[wx,wz]=gate?ec.gate:ec.door;
  if(K.sw>0){/* the blow is on its way: it lands on those who are still before him */K.v=0;if((K.sw-=dt)<=0){const D=36*M;if(K.at<0){if(hypot(wx-K.x,wz-K.z)<7)wreck(e,D*1.1,s.i,gate,!gate)}else{let k=0;for(const u of st.units)if(u.s!==s.i&&u.hp>0&&k<4&&gap(u,K)<3.1&&cos(atan2(u.x-K.x,u.z-K.z)-K.a)>-.2){k++;wound(u,D,s.i)}if(!e.king.down&&gap(e.king,K)<3.2&&cos(atan2(e.king.x-K.x,e.king.z-K.z)-K.a)>.1)hurtKing(e,D*1.25,s.i,K.id);if(st.giant&&st.giant.st==='home'&&gap(st.giant,K)<4.4)hurtGiant(D*1.2,s.i)}}return}
  const run=K.hp<kingMax(s)*.28;if(b&&!run){const d=gap(b,K)-(b===st.giant?1.4:0);K.a=atan2(b.x-K.x,b.z-K.z);if(d<2.5){K.v=0;if(K.cd<=0){K.cd=.95;K.sw=.38;K.at=0;K.n=(K.n||0)+1;say('swing',{s:s.i,n:K.n})}}else to(K,b.x,b.z,6.6,dt);return}
  if(!run&&K.go&&hypot(wx-K.x,wz-K.z)<5.6&&hypot(K.go[0]-wx,K.go[1]-wz)<9){K.v=0;K.a=atan2(wx-K.x,wz-K.z);if(K.cd<=0){K.cd=.95;K.sw=.38;K.at=-1;K.n=(K.n||0)+1;say('swing',{s:s.i,n:K.n})}return}
  const g=run?home(s.i).yard:K.go;if(g)to(K,g[0],g[1],run?8.5:hypot(g[0]-K.x,g[1]-K.z)>40?K.pace||10:6.4,dt);else K.v=0}
 return{st,ev,cmd,tick,land,vis,eyes:i=>eye[i],pop:i=>pop(st.sides[i]),army:i=>st.units.filter(u=>u.s===i&&war(u)),has:(i,c)=>has(st.sides[i],c),
  // what a thing would cost now, null when there is no more of it
  price(i,b){const s=st.sides[i],l=s.lv[b]-(b==='wall'?1:0);return l>=BUILD[b].max?null:BUILD[b].cost(l)},
  drain(){return ev.splice(0)}}}
