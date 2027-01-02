// ===== «Два королевства»: the rules of a match, without a picture. One computer counts them; both players (or the bot) only send orders through cmd(),
// so a living rival can take the place of the bot later. Ten ticks a second, everything that matters lies in one plain object `st` that can be sent and kept.
// What happened in a tick is told in `ev`, the picture (realms.js) reads it once and throws it away.
import {KEEP,rng} from './realmland.js';
import {makeSquads,newBand,ORDERS,STANCE} from './realmsquad.js';export {ORDERS,STANCE};
const {hypot,atan2,sin,cos,min,max,abs,PI,floor,ceil,round}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
export const TICK=.1,BLOOD=1200,LAST=1740;// nobody hurries a king who searches: the clock of the blood moon starts when the first of the two castles is found. 20 minutes later nothing is mended and gates fall, 9 more and the doors crack
// gate: how much of a blow a gate or a door feels; pop: places among the people; lv: which barracks can teach it
export const KIND={man:{n:'Работник',hp:60,sp:5.8,cost:{g:20},T:9,pop:1},mason:{n:'Строитель',hp:70,sp:5.6,cost:{w:15,g:30},T:11,pop:1},
 /* who fights: hired women and ninja. The people of the castle build, work and carry */axe:{n:'Топорщица',hp:150,sp:4.4,dmg:15,cd:1.1,rch:2,gate:.6,cost:{w:35,g:25},T:12,pop:1,lv:1},
 /* throws her spears from behind the backs of the others, and stabs who comes near */spear:{n:'Копейщица',hp:115,sp:4.5,dmg:15,cd:1.6,rch:11,gate:.25,cost:{w:45,g:25},T:13,pop:1,lv:1},
 bow:{n:'Ниндзя-стрелок',hp:85,sp:4.4,dmg:13,cd:1.5,rch:17,gate:.06,cost:{w:45,g:35},T:14,pop:1,lv:1},
 shield:{n:'Щитоносица',hp:340,sp:3.8,dmg:12,cd:1.3,rch:2,gate:.4,cost:{w:20,s:40,g:45},T:18,pop:1,lv:2},
 /* he walks with the squad, is noticed only from near by, and in a storm saws the bar of the gate */ninja:{n:'Ниндзя-лазутчик',hp:95,sp:5,dmg:19,cd:.9,rch:2,gate:.2,cost:{w:20,g:60},T:16,pop:1,lv:1},
 ram:{n:'Таран',hp:760,sp:2.9,dmg:16,cd:2.2,rch:3,gate:7,cost:{w:140,s:50,g:60},T:28,pop:3,lv:2},
 /* nobody teaches him: he serves the one who brought him to his knees in his lair */giant:{n:'Великан',hp:1500,sp:3.1,dmg:38,cd:2.2,rch:4.2,gate:2.4,pop:0}};
export const WORK={w:{n:'Дерево',T:10,load:28},s:{n:'Камень',T:12,load:23},g:{n:'Золото',T:12,load:21}};// what one man brings who has nothing but his hands
// what is built out on the island, where the thing itself lies: with saw, crane and shaft the same man brings home MORE times as much. hands: how many work at one. need: what must be near
export const WORKS={mill:{n:'Лесопилка',d:'Ставится у леса. Работник приносит отсюда вдвое больше дерева',r:'w',need:1,hands:5,hp:420,T:22,cost:{w:50,g:15}},
 quarry:{n:'Каменоломня',d:'Ставится у скал. Работник приносит отсюда вдвое больше камня',r:'s',need:2,hands:5,hp:560,T:28,cost:{w:70,g:20}},
 mine:{n:'Золотая шахта',d:'Ставится на золотой жиле. Одна жила кормит одного короля',r:'g',need:4,hands:5,hp:600,T:34,cost:{w:90,s:40}},
 post:{n:'Сторожевая башня',d:'Ставится где угодно. Видит далеко и стреляет по врагам',need:0,hands:0,hp:700,T:26,cost:{w:70,s:60}}},MORE=2,QUICK=.7,POST={r:25,dmg:15,cd:1.2,see:95},OF={w:'mill',s:'quarry',g:'mine'};
export const BUILD={house:{n:'Дома',d:'Больше места для работников и воинов',max:5,cost:l=>({w:60+50*l,s:15*l}),T:l=>16+6*l},
 barr:{n:'Казарма',d:'Здесь нанимают топорщиц, копейщиц и ниндзя, на второй ступени щитоносиц и тараны',max:3,cost:l=>[{w:90},{w:170,s:90,g:50},{w:280,s:200,g:140}][l],T:l=>20+14*l},
 forge:{n:'Кузница',d:'Мечи и латы крепче: у войска и у короля',max:3,cost:l=>({w:90+70*l,s:60+80*l,g:60+70*l}),T:l=>24+14*l},
 wall:{n:'Стены и ворота',d:'Ворота держатся дольше',max:3,cost:l=>({w:70+50*l,s:110+120*l}),T:l=>24+12*l},
 tower:{n:'Пушки',d:'Ещё одна пушка на стене у ворот',max:4,cost:l=>({w:60+20*l,s:70+40*l,g:50+35*l}),T:l=>18+5*l}};
// where the things of the yard stand, in the castle's measure: middle, which way the front looks, and where a mason stands while he builds
export const PLOT={barr:[-20.6,8.6,PI/2,-15.6,8.6],forge:[20.6,7.6,-PI/2,15.8,7.6],wall:[0,22.4,0,2.6,21.4],house:[[17,-17,.7],[-17,-17,-.7],[17.5,-7,-PI/2],[-17.5,-7,PI/2],[0,-19.5,0]].map(q=>[...q,q[0]*.84,q[1]*.84]),tower:[[7,26.2],[-7,26.2],[17.5,26.2],[-17.5,26.2]].map(([u,v])=>[u,v,0,u*.9,20.6])};
export const plotOf=(b,l)=>{const p=PLOT[b];return Array.isArray(p[0])?p[min(l,p.length-1)]:p},WARS=['axe','spear','shield','bow','ninja','ram'],FOLK=['man','mason'],SHOPR=10.5,YARD=25;
const LOOT={man:10,mason:14,ninja:25,spear:11,axe:10,bow:12,shield:18,ram:25,giant:70};// gold for a fallen foe
const START={w:150,s:80,g:90},MEN=5,GATE=l=>1800+900*(l-1),DOOR=l=>2400+400*(l-1),CAP=l=>12+6*l,KMAX=l=>700+120*l;
export const popCap=s=>CAP(s.lv.house)+(s.more||0),kingMax=s=>KMAX(s.lv.forge),gateMax=s=>GATE(s.lv.wall),doorMax=s=>DOOR(s.lv.wall),mul=s=>1+.22*s.lv.forge;
// the guns stand on the wall to the left and right of the gate, in the castle's measure
export const GUNS=[[7,26.2],[-7,26.2],[17.5,26.2],[-17.5,26.2]],GUN={r:27,dmg:20,cd:1.15};
// ---- what a side sees: cells of 16 metres, 2 now, 1 once, 0 never. A castle is seen from farther off than a man. Only the king looks for the other castle, alone or with his squad
export const VN=192,VC=16,EYES={castle:150,king:125,unit:60,man:34,keep:175},war=u=>u.k!=='man'&&u.k!=='mason',SAW={T:6,part:.2};
// the places both want. Whoever stands there alone long enough raises his flag: a mine sends gold and stone, a village feeds more people and sends a man with an axe, in the lair sits a giant
export const SPOTS={mine:{n:'Рудник',d:'золото и камень'},village:{n:'Деревня',d:'+4 места и ополченцы'},lair:{n:'Логово великана',d:'побеждённый великан служит тебе'}},SPOT={r:13,take:9,retake:14,mine:{T:10,g:13,s:9},village:{T:80,pop:4},giant:{hp:2200,dmg:40,cd:2.3,rch:4.6,see:11,leash:17,rest:300}};
export function makeRealm(land,o={}){const R=rng(land.seed*31+7),rnd=(a,b)=>a+R()*(b-a);
 const side=i=>({i,/* an open handicap: how much more his workers carry */boost:o.boost&&o.boost[i]||1,res:{...START},lv:{house:0,barr:0,forge:0,wall:1,tower:0},gate:GATE(1),door:DOOR(1),broke:0,calm:99,job:{w:3,s:1,g:1},build:null,train:[],/* the main band; the others; how many he wants to have on watch at home */order:{...newBand(0,'hold',...land.home[i].out),a:land.home[i].a,px:land.home[i].x,pz:land.home[i].z},bands:[],watch:0,/* how many of a kind are to be kept: the barracks and the castle fill up the number by themselves */auto:{},king:{x:land.home[i].yard[0],z:land.home[i].yard[1],a:land.home[i].a,hp:KMAX(0),down:0,cd:0,go:null,human:!!(o.human&&o.human[i]),sw:0,hot:0},guns:[0,0,0,0],know:{found:0,t:-1,gate:1,door:1,lv:null,mem:{},works:{}},kills:0,lost:0,got:{w:0,s:0,g:0}});
 const st={t:0,seed:land.seed,next:1,sides:[side(0),side(1)],units:[],/* what stands out on the island */works:[],over:null,blood:0,/* when the first castle was found */war:-1,spots:land.SPOT.map(p=>({k:p.k,x:p.x,z:p.z,own:-1,by:-1,p:0,t:0})),giant:null};const ev=[];let n=0;{const p=st.spots.find(p=>p.k==='lair');if(p)st.giant={st:'home',x:p.x,z:p.z,hx:p.x,hz:p.z,a:0,hp:SPOT.giant.hp,max:SPOT.giant.hp,cd:0,f:-9,hot:-99,by:[0,0],tg:0,rest:0,v:0}}
 const say=(k,q={})=>ev.push({k,...q}),foeOf=s=>st.sides[1-s],mask=s=>1<<s|(foeOf(s).gate<=0?1<<1-s:0),home=s=>land.home[s];
 const has=(s,c)=>Object.entries(c).every(([k,v])=>s.res[k]>=v),pay=(s,c)=>{for(const k in c)s.res[k]-=c[k]},pop=s=>st.units.reduce((n,u)=>n+(u.s===s.i?KIND[u.k].pop:0),0)+s.train.reduce((n,q)=>n+KIND[q.k].pop,0);
 function born(s,k,at){const c=home(s.i),[x,z]=at||land.out(c,rnd(-3,3),KEEP.yard-rnd(0,2)),K=KIND[k],hp=K.hp*(k==='man'?1:mul(s));const u={id:st.next++,s:s.i,k,x,z,a:c.a,hp,max:hp,cd:rnd(0,.5),tg:0,see:rnd(0,.5),v:0};if(k==='man'){u.job=short(s);u.w='go';u.load=0;u.t=0}st.units.push(u);say('born',{id:u.id,s:s.i,u:k});return u}
 // which trade has fewer hands than was ordered
 const short=s=>{const c={w:0,s:0,g:0};for(const u of st.units)if(u.s===s.i&&u.k==='man')c[u.job]++;return['w','s','g'].sort((a,b)=>(c[a]-s.job[a])-(c[b]-s.job[b]))[0]};
 for(const s of st.sides){for(let i=0;i<MEN;i++)born(s,'man');born(s,'mason')}
 // ---- where a king has to stand to hire: warriors at the barracks, workers and masons within the walls of his castle
 function at(i,w){const s=st.sides[i],K=s.king,c=home(i);if(K.down)return false;if(w==='keep'){const [u,v]=land.into(c,K.x,K.z);return max(abs(u),abs(v))<YARD}if(!s.lv[w])return false;const p=plotOf(w,0),[x,z]=land.out(c,p[0],p[1]);return hypot(K.x-x,K.z-z)<SHOPR}
 // why he cannot be hired now; nothing when he can
 function lack(s,k){const q=KIND[k];if(!q||!q.cost)return'no';if(q.lv&&s.lv.barr<q.lv)return s.lv.barr?'level':'barr';if(s.train.length>=6)return'queue';if(pop(s)+q.pop>popCap(s))return'room';return has(s,q.cost)?'':'res'}
 function enlist(s,k,late=0){if(lack(s,k))return false;const q=KIND[k];pay(s,q.cost);s.train.push({k,t:-late,T:q.T});return true}
 // the standing order: the emptiest place first, and something is left for the building
 function refill(s){if(s.train.length>=(s.lv.barr||1)+1)return;let b=null,bd=1;for(const k in s.auto){const n=s.auto[k];if(!n)continue;const h=st.units.filter(u=>u.s===s.i&&u.k===k).length+s.train.filter(q=>q.k===k).length,d=h/n;if(d<bd&&!lack(s,k)&&Object.entries(KIND[k].cost).every(([r,v])=>s.res[r]-v>=30)){bd=d;b=k}}if(b)enlist(s,b)}
 // ---- what a player may ask for. Everything is checked here, whoever asks
 function cmd(i,c){const s=st.sides[i],K=s.king;if(st.over||!s)return false;
  if(c.k==='build'){const b=BUILD[c.b];if(!b||s.build||s.lv[c.b]>=b.max+(c.b==='wall'?1:0))return false;const l=s.lv[c.b]-(c.b==='wall'?1:0);if(l>=b.max)return false;const q=b.cost(l);if(!has(s,q))return false;pay(s,q);s.build={b:c.b,t:0,T:b.T(l)};say('build',{s:i,b:c.b});return true}
  /* a living king hires where the thing stands. The bot's order goes home with a runner: as long as he himself would need for the way, half a minute at most */
  if(c.k==='hire'||c.k==='auto'){const q=KIND[c.u],w=q&&war({k:c.u})?'barr':'keep';if(!q||!q.cost||K.human&&!at(i,w))return false;if(c.k==='auto'){const n=round(c.n);if(!(n>=0&&n<=12))return false;s.auto[c.u]=n;return true}const h=home(i);return enlist(s,c.u,K.human||K.down?0:min(30,max(0,hypot(K.x-h.x,K.z-h.z)-KEEP.wall)/10))}
  if(c.k==='drop'){const q=s.train.pop();if(!q)return false;for(const k in KIND[q.k].cost)s.res[k]+=KIND[q.k].cost[k];return true}
  // one worker from a trade to another
  if(c.k==='job'){if(!(c.to in s.job)||!(c.from in s.job)||s.job[c.from]<1)return false;s.job[c.from]--;s.job[c.to]++;const u=st.units.filter(u=>u.s===i&&u.k==='man'&&u.job===c.from).sort((a,b)=>a.load-b.load)[0];if(u){u.job=c.to;if(!u.load)u.w='go'}return true}
  // for all, or for those whose numbers he names
  if(c.k==='order'||c.k==='stance')return SQ.give(i,c);
  if(c.k==='watch'){const n=round(c.n);if(!(n>=0&&n<=12))return false;s.watch=n;s.wt=0;return true}
  if(c.k==='works'){const q=WORKS[c.w],p=q&&spot(i,c.w,c.x,c.z);if(!p||p.why||!has(s,q.cost))return false;pay(s,q.cost);const w={id:st.next++,s:i,k:c.w,x:p.x,z:p.z,a:p.a??c.a??0,hp:q.hp*.25,max:q.hp,p:0,cd:0};st.works.push(w);land.block(w.x,w.z,1);say('works',{s:i,id:w.id,w:w.k});return true}
  // his own work is taken down again: half of its price comes back
  if(c.k==='unwork'){const w=st.works.find(w=>w.id===c.id&&w.s===i);if(!w)return false;for(const k in WORKS[w.k].cost)s.res[k]+=round(WORKS[w.k].cost[k]*.5);gone(w);return true}
  // what a living king fells and breaks with his own hands goes to the common store
  if(c.k==='gain'&&K.human){for(const k of['w','s']){const n=min(60,max(0,round(c[k]||0)));s.res[k]+=n;s.got[k]+=n}return true}
  // where the king of a living player is, and what is left of him
  if(c.k==='king'&&K.human){K.x=c.x;K.z=c.z;K.a=c.a;if(c.hp!==undefined&&!K.down)K.hp=cl(c.hp,0,kingMax(s));if(K.hp<=0&&!K.down)fell(s);return true}
  if(c.k==='kingGo'&&!K.human){K.go=c.x===undefined?null:[c.x,c.z];K.pace=c.v;return true}
  // his blow: who, how hard. Nobody strikes harder or farther than a king can
  if(c.k==='hit'){const u=c.id<0?null:st.units.find(u=>u.id===c.id),d=min(c.d,400);if(K.down)return false;if(c.id<0){const e=foeOf(i);if(c.id<=-100){const w=st.works.find(w=>w.id===-100-c.id&&w.s!==i);if(!w||hypot(w.x-K.x,w.z-K.z)>40)return false;hurtWork(w,d,i);return true}if(c.id===-1){if(e.king.down||hypot(e.king.x-K.x,e.king.z-K.z)>40)return false;hurtKing(e,d,i);return true}if(c.id===-6){if(!st.giant||st.giant.st!=='home'||hypot(st.giant.x-K.x,st.giant.z-K.z)>40)return false;hurtGiant(d,i);return true}if(c.id===-2)return wreck(e,d*.9,i,hypot(K.x-home(e.i).gate[0],K.z-home(e.i).gate[1])<7,false);if(c.id===-3)return wreck(e,d*.9,i,false,hypot(K.x-home(e.i).door[0],K.z-home(e.i).door[1])<7);return false}if(!u||u.s===i)return false;wound(u,d,i);return true}
  return false}
 // ---- may this be built here? Gives the place, or why not
 function spot(i,k,x,z){const q=WORKS[k];if(!isFinite(x+z))return null;let a;if(q.need===4){const v=land.vein.reduce((b,v)=>hypot(v.x-x,v.z-z)<hypot(b.x-x,b.z-z)?v:b);if(hypot(v.x-x,v.z-z)>24)return{why:'Подойди к золотой жиле'};if(st.works.some(w=>hypot(w.x-v.x,w.z-v.z)<9))return{why:'На этой жиле уже стоит шахта'};x=v.x;z=v.z}else{if(q.need&&!(land.rich(x,z)&q.need))return{why:q.need===1?'Подойди к лесу':'Подойди к скалам'};if(!land.even(x,z))return{why:'Здесь неровно или тесно'};if(st.works.some(w=>hypot(w.x-x,w.z-z)<(k==='post'||w.k==='post'?9:15)))return{why:'Слишком близко к другой постройке'}}
  const e=land.home[1-i];if(hypot(e.x-x,e.z-z)<120)return{why:'Слишком близко к чужому замку'};if(st.units.some(u=>u.s!==i&&war(u)&&hypot(u.x-x,u.z-z)<18))return{why:'Рядом враг'};if(q.need>1)a=land.down(x,z);return{x,z,a}}
 const gone=w=>{st.works.splice(st.works.indexOf(w),1);land.block(w.x,w.z,0)};
 function hurtWork(w,d,by){if(w.hp<=0)return;w.hp-=d;w.hot=st.t;if(!(st.t-(w.cry||-99)<20)){w.cry=st.t;say('workhit',{s:w.s,id:w.id,w:w.k})}if(w.hp<=0){gone(w);const c=WORKS[w.k].cost,g=w.p<1?0:.4,got={};for(const k in c)st.sides[by].res[k]+=got[k]=round(c[k]*g);say('ruin',{s:w.s,id:w.id,w:w.k,x:w.x,z:w.z,got})}}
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
 function look(){for(const s of st.sides){const E=eye[s.i],c=home(s.i),e=foeOf(s.i),ec=home(1-s.i),k=s.know,T=st.t;E.now.fill(0);lit(E,c.x,c.z,EYES.castle);if(!s.king.down)lit(E,s.king.x,s.king.z,EYES.king);for(const u of st.units)if(u.s===s.i)lit(E,u.x,u.z,war(u)?EYES.unit:EYES.man);for(const w of st.works)if(w.s===s.i&&w.p>=1)lit(E,w.x,w.z,w.k==='post'?POST.see:36);/* strange works are remembered until somebody sees that they are gone */for(const w of st.works)if(w.s!==s.i&&vis(s.i,w.x,w.z)===2)k.works[w.id]={k:w.k,x:w.x,z:w.z};for(const id in k.works)if(vis(s.i,k.works[id].x,k.works[id].z)===2&&!st.works.some(w=>w.id==id))delete k.works[id];for(const p of st.spots)if(p.own===s.i&&p.k!=='lair')lit(E,p.x,p.z,40);
   const seen=q=>hypot(q.x-ec.x,q.z-ec.z)<EYES.keep;if(!s.king.down&&seen(s.king)||k.found&&st.units.some(u=>u.s===s.i&&war(u)&&hypot(u.x-ec.x,u.z-ec.z)<90)){if(!k.found){k.found=1;if(st.war<0)st.war=T;say('found',{s:s.i})}k.t=T;k.gate=e.gate/gateMax(e);k.door=e.door/doorMax(e);k.lv={...e.lv}}
   /* whom he has seen and where; he who is no longer there is forgotten, and so is old news */for(const u of st.units)if(u.s!==s.i&&war(u)&&sees(s.i,u))k.mem[u.id]={k:u.k,q:u.hp/u.max,x:u.x,z:u.z,t:T};for(const id in k.mem){const m=k.mem[id];if(m.t<T&&(T-m.t>240||vis(s.i,m.x,m.z)===2))delete k.mem[id]}}}
  const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z),
  /* he who steals along is not noticed from there */shy=(f,d)=>(f.k==='ninja'||f.sly)&&!f.up&&!f.tg&&d>=(f.k!=='ninja'?12:f.saw>0?8.5:6.5),
  sees=(i,f)=>vis(i,f.x,f.z)===2&&(!(f.k==='ninja'||f.sly)||f.up||!!f.tg||st.units.some(q=>q.s===i&&!shy(f,gap(f,q)))||!st.sides[i].king.down&&!shy(f,gap(f,st.sides[i].king)));
 const SQ=makeSquads({land,st,to:(...a)=>to(...a),say,blow:(...a)=>blow(...a),wreck:(...a)=>wreck(...a),rnd,sees,shy,gap,gateMax});
 function to(u,x,z,v,dt,fx=x,fz=z){/* fx, fz: the place all of the squad go to, they share the way there */const m=mask(u.s),d=hypot(x-u.x,z-u.z);if(d<.35){u.v=0;return true}let tx=x,tz=z;if((u.look=(u.look||0)-dt)<=0||u.lx!==x||u.lz!==z){u.look=.4;u.lx=x;u.lz=z;u.str=d<26&&land.straight(u.x,u.z,x,z,m)?1:0}if(!u.str){const q=land.step(land.field(fx,fz,m),u.x,u.z);if(q===0){u.v=0;return false}if(q){tx=q[0]+(u.id%5-2)*.3;tz=q[1]+(u.id%3-1)*.35}}const dx=tx-u.x,dz=tz-u.z,l=hypot(dx,dz)||1,s=min(l,v*dt),nx=u.x+dx/l*s,nz=u.z+dz/l*s;if(land.open(nx,nz,m)||!land.open(u.x,u.z,m)){u.x=nx;u.z=nz}else if(land.open(nx,u.z,m))u.x=nx;else if(land.open(u.x,nz,m))u.z=nz;u.a=atan2(dx,dz);u.v=v;return false}
 function tick(){if(st.over)return;const dt=TICK;st.t+=dt;n++;land.breath(15000);if(!st.blood&&st.war>=0&&st.t-st.war>=BLOOD){st.blood=1;say('blood')}
  if(n%5===1)look();giantStep(dt);st.spots.forEach((p,i)=>spotStep(p,i,dt));
  const U=st.units,near=new Map(),key=(x,z)=>(floor(x/3)+200)*512+floor(z/3)+200;for(const u of U){const k=key(u.x,u.z),l=near.get(k);l?l.push(u):near.set(k,[u])}
  /* they take turns in being the first to strike */for(const s of n%2?st.sides:[st.sides[1],st.sides[0]]){const c=home(s.i),e=foeOf(s.i),M=mul(s);s.calm+=dt;
   if(s.build&&s.build.t>=s.build.T){const b=s.build.b;s.build=null;const g0=s.gate/gateMax(s),d0=s.door/doorMax(s);s.lv[b]++;if(b==='wall'){s.gate=max(s.gate,g0*gateMax(s)+(s.gate>0?300:0));s.gate=min(s.gate,gateMax(s));s.door=d0*doorMax(s)}say('built',{s:s.i,b,lv:s.lv[b]})}
   // the castle teaches workers, the barracks warriors: as many at a time as it has floors
   {let k=0,m=0;for(const q of[...s.train]){if(q.k==='man'||q.k==='mason'){if(m++)continue}else if(k++>=max(1,s.lv.barr))continue;if((q.t+=dt)>=q.T){s.train.splice(s.train.indexOf(q),1);/* warriors come out of the door of the barracks */const P=plotOf('barr',0),at_=war(q)?land.out(c,P[3]+rnd(-.5,1.2),P[4]+rnd(-2.4,2.4)):null;if(q.k==='man')s.job[['w','s','g'].sort((a,b)=>s.job[a]-s.job[b]*(a==='w'?1.3:1))[0]]++;born(s,q.k,at_)}}if(n%10===s.i*5)refill(s)}
   // what was broken is mended with stone when it is quiet
   if(!st.blood&&s.calm>8&&!U.some(u=>u.s!==s.i&&war(u)&&hypot(u.x-c.gate[0],u.z-c.gate[1])<30)&&(e.king.down||hypot(e.king.x-c.x,e.king.z-c.z)>42)){if(s.gate<=0){/* new gates have to be hung: forty quiet seconds and sixty of stone */if((s.fix=(s.fix||0)+dt)>40&&s.res.s>=60){s.fix=0;s.res.s-=60;s.gate=gateMax(s)*.35;say('mended',{s:s.i})}}else if(s.gate<gateMax(s)&&s.res.s>=1){s.gate=min(gateMax(s),s.gate+14*dt);s.res.s=max(0,s.res.s-14*dt/16)}else if(s.door<doorMax(s)&&s.res.s>=1){s.door=min(doorMax(s),s.door+6*dt);s.res.s=max(0,s.res.s-6*dt/12)}}else if(s.calm<1)s.fix=0
   // ---- the king
   const K=s.king;if(K.down){if((K.down-=dt)<=0){K.down=0;K.hp=kingMax(s);[K.x,K.z]=c.yard;K.a=c.a;say('kingup',{s:s.i})}}else{const calm=st.t-K.hot>6,inn=hypot(K.x-c.x,K.z-c.z)<26;if(!K.human){if(calm)K.hp=min(kingMax(s),K.hp+(inn?26:5)*dt);kingStep(s,K,dt,M)}}
   // ---- the guns on the wall
   for(let i=0;i<s.lv.tower;i++){if((s.guns[i]-=dt)>0)continue;const [x,z]=land.out(c,...GUNS[i]);let b=null,bd=GUN.r;for(const u of U)if(u.s!==s.i&&u.hp>0){const d=hypot(u.x-x,u.z-z);if(d<bd&&!shy(u,d*.6)){bd=d;b=u}}if(!e.king.down){const d=hypot(e.king.x-x,e.king.z-z);if(d<bd-4){bd=d;b='king'}}if(!b){s.guns[i]=.3;continue}s.guns[i]=GUN.cd;const q=b==='king'?e.king:b;say('gun',{s:s.i,i,x:q.x,z:q.z,id:b==='king'?-1:b.id});b==='king'?hurtKing(e,GUN.dmg*.6*M,s.i):wound(b,GUN.dmg*M,s.i)}
   for(const w of st.works)if(w.s===s.i&&w.k==='post'&&w.p>=1&&(w.cd-=dt)<=0){w.cd=.3;let b=null,bd=POST.r;for(const u of U)if(u.s!==s.i&&u.hp>0){const d=gap(u,w);if(d<bd&&!shy(u,d*.6)){bd=d;b=u}}if(!e.king.down&&gap(e.king,w)<bd-3)b=e.king;if(b){w.cd=POST.cd;say('post',{s:s.i,id:w.id,x:b.x,z:b.z});b===e.king?hurtKing(e,POST.dmg*.6*M,s.i):wound(b,POST.dmg*M,s.i)}}
   // ---- the squad
   SQ.step(s,U.filter(u=>u.s===s.i&&war(u)),U,dt,M);
   // ---- the workers: there, work, back; the masons: to what is not finished yet. From a blade they run home
   const mill={w:[],s:[],g:[]},at=new Map();for(const w of st.works)if(w.s===s.i&&w.p>=1&&WORKS[w.k].r){mill[WORKS[w.k].r].push(w);at.set(w.id,0)}for(const u of U)if(u.s===s.i&&u.k==='man'&&at.has(u.on))at.set(u.on,at.get(u.on)+1);const jobs=[];if(s.build){const q=plotOf(s.build.b,s.lv[s.build.b]),[x,z]=land.out(c,q[3],q[4]),[fx,fz]=land.out(c,q[0],q[1]);jobs.push({id:0,x,z,fx,fz,b:s.build})}for(const w of st.works)if(w.s===s.i&&(w.p<1||w.hp<w.max&&st.t-(w.hot||-99)>12))jobs.push(w);
   for(const u of U){if(u.s!==s.i||war(u))continue;if((u.see-=dt)<=0){u.see=.6;u.fear=U.some(f=>f.s!==u.s&&war(f)&&gap(f,u)<11)||!e.king.down&&hypot(e.king.x-u.x,e.king.z-u.z)<10?4:max(0,(u.fear||0)-.6)}
    const sp=KIND[u.k].sp,[hx,hz]=land.out(c,(u.id%5-2)*1.4,KEEP.yard);if(u.fear>0){u.w=u.k==='man'&&u.w==='work'?'go':u.w;u.hid=to(u,hx,hz,sp*1.1,dt,...c.yard);continue}
    if(u.k==='mason'){let j=jobs.find(q=>q.id===u.on);if(!j){/* the nearest thing nobody is at, else the nearest at all */let bd=1e9;for(const q of jobs){const d=gap(q,u)+(U.some(f=>f!==u&&f.k==='mason'&&f.s===u.s&&f.on===q.id)?900:0);if(d<bd){bd=d;j=q}}}if(!j){u.on=-1;u.w='';to(u,hx,hz,sp*.7,dt,...c.yard);continue}u.on=j.id;const a=u.id*1.7,R=j.b?1:4.6,x=j.x+sin(a)*R,z=j.z+cos(a)*R,d=gap(j,u);if(d>R+1.6&&!(to(u,x,z,sp,dt,j.x,j.z)&&d<9)&&!(u.still>3&&d<12)){u.w='';u.still=hypot(u.x-(u.ox||0),u.z-(u.oz||0))<.02?(u.still||0)+dt:0;u.ox=u.x;u.oz=u.z;continue}
     u.v=0;u.w='work';u.a=j.b?atan2(j.fx-u.x,j.fz-u.z):atan2(j.x-u.x,j.z-u.z);if(j.b)j.b.t+=dt;else if(j.p<1){const T=WORKS[j.k].T;j.p=min(1,j.p+dt/T);j.hp=min(j.max,j.hp+j.max*.75*dt/T);if(j.p>=1)say('worked',{s:s.i,id:j.id,w:j.k})}else j.hp=min(j.max,j.hp+9*dt);continue}
    // where he works: at the nearest work of his trade that has a place for him, else with bare hands where the thing grows
    const W=WORK[u.job];if(u.w==='go'&&(!u.on||!at.has(u.on)||!mill[u.job].some(w=>w.id===u.on))){u.on=0;let bd=1e9;for(const w of mill[u.job]){const d=hypot(w.x-c.x,w.z-c.z);if(at.get(w.id)<WORKS[w.k].hands&&d<bd){bd=d;u.on=w.id}}if(u.on)at.set(u.on,at.get(u.on)+1)}
    const w=u.on?mill[u.job].find(w=>w.id===u.on):null,p=w||c.site[u.job],R=w?5:p.r*.55;
    if(u.w==='go'){const a=u.id*2.4;let x=p.x+sin(a)*R,z=p.z+cos(a)*R;if(!land.open(x,z,3)){x=p.x;z=p.z}const d=gap(p,u);u.still=d<R+12&&hypot(u.x-(u.ox||0),u.z-(u.oz||0))<.02?(u.still||0)+dt:0;u.ox=u.x;u.oz=u.z;if(to(u,x,z,sp,dt,p.x,p.z)||hypot(x-u.x,z-u.z)<1.2||u.still>1.5){u.still=0;u.w='work';u.t=W.T*(w?QUICK:1);u.v=0;u.a=w?atan2(p.x-u.x,p.z-u.z):a}}
    else if(u.w==='work'){u.v=0;if((u.t-=dt)<=0){u.w='back';u.load=W.load*(w?MORE:1);u.has=u.job}}
    else if(to(u,hx,hz,sp*.92,dt,...c.yard)||hypot(hx-u.x,hz-u.z)<1.5){if(u.load){const n=round(u.load*s.boost);s.res[u.has]+=n;s.got[u.has]+=n;say('bring',{s:s.i,r:u.has,n})}u.load=0;u.w='go'}}
  }
  // the blood moon eats the gates of both
  if(st.blood)for(const s of st.sides)if(s.gate>0&&(s.gate-=(9+(st.t-st.war-BLOOD)/10)*dt)<=0){s.gate=0;s.broke=st.t;say('broke',{s:s.i,moon:1})}
  // the last minutes: the doors of both throne rooms crack by themselves, the weaker one falls first
  if(st.war>=0&&st.t-st.war>=LAST){if(!st.last){st.last=1;say('last')}const [a,b]=st.sides,d=(4+(st.t-st.war-LAST)/10)*dt;/* faster with him who has lost more people */const k=q=>cl((q.lost+10)/(foeOf(q.i).lost+10),.75,1.33);a.door-=d*k(a);b.door-=d*k(b);if(a.door<=0||b.door<=0){const w=a.door>=b.door?0:1;a.door=max(0,a.door);b.door=max(0,b.door);end(w,'door')}}
  // nobody stands in another
  if(n%2===0)for(const u of U){if(u.up)continue;const i=floor(u.x/3)+200,j=floor(u.z/3)+200,r=u.k==='ram'?1:.62;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const l=near.get((i+a)*512+j+b);if(l)for(const f of l)if(f!==u&&f.hp>0&&!f.up&&!(f.k==='man'&&u.k==='man')){const dx=u.x-f.x,dz=u.z-f.z,d=hypot(dx,dz),m=r+(f.k==='ram'?1:.62);if(d<m){const k=(m-d)*.35,x=d>.01?u.x+dx/d*k:u.x+rnd(-.1,.1),z=d>.01?u.z+dz/d*k:u.z+rnd(-.1,.1);if(land.open(x,z,mask(u.s))){u.x=x;u.z=z}}}}}
  /* nobody stands in the way of his own king */if(n%2===1)for(const s of st.sides)if(!s.king.down)for(const u of U)if(u.s===s.i&&!u.up){const dx=u.x-s.king.x,dz=u.z-s.king.z,d=hypot(dx,dz);if(d<1.5&&d>.01){const x=u.x+dx/d*(1.5-d)*.5,z=u.z+dz/d*(1.5-d)*.5;if(land.open(x,z,mask(s.i))){u.x=x;u.z=z}}}
  if(U.some(u=>u.hp<=0)){for(const u of U)if(u.hp<=0&&u.k==='man'){const s=st.sides[u.s];const j=s.job[u.job]>0?u.job:['w','s','g'].find(k=>s.job[k]>0);if(j)s.job[j]--}st.units=U.filter(u=>u.hp>0)}}
 function blow(u,T,id,d,far,over){say('blow',{id:u.id,to:id,far,over,x:T.x,z:T.z});if(id<=-100){hurtWork(T,d*(u.k==='ram'?4:u.k==='bow'?.3:u.k==='spear'?.6:1),u.s);return}if(id===-6){hurtGiant(d,u.s);return}if(id===-1)hurtKing(foeOf(u.s),d,u.s,far?-u.id:u.id);else wound(T,d,u.s);/* the club of a giant does not choose */if(u.k==='giant'){let k=0;for(const f of st.units)if(f!==T&&f.s!==u.s&&f.hp>0&&k<2&&hypot(f.x-T.x,f.z-T.z)<3){k++;wound(f,d*.8,u.s)}}}
 // the king whom the bot leads: he goes where he was told, and fights whoever is near
 function kingStep(s,K,dt,M){const e=foeOf(s.i);K.s=s.i;K.id=K.id||900000+s.i;K.cd-=dt;let b=null,bd=11;for(const u of st.units)if(u.s!==s.i&&u.hp>0&&!u.up&&!shy(u,gap(u,K))){const d=gap(u,K)*(war(u)?1:1.6);if(d<bd&&land.straight(K.x,K.z,u.x,u.z,mask(s.i))){bd=d;b=u}}if(!e.king.down){const d=gap(e.king,K)*.8;if(d<bd&&land.straight(K.x,K.z,e.king.x,e.king.z,mask(s.i))){bd=d;b=e.king}}{const g=st.giant;if(g&&g.st==='home'&&g.tg&&K.go&&hypot(K.go[0]-g.hx,K.go[1]-g.hz)<20){const d=gap(g,K);if(d<bd){bd=max(.1,d-1.4);b=g}}}
  const ec=home(1-s.i),gate=e.gate>0,[wx,wz]=gate?ec.gate:ec.door;/* a strange work by which he was told to stand */if(!b&&K.go&&!(K.sw>0)){const w=st.works.find(w=>w.s!==s.i&&hypot(w.x-K.go[0],w.z-K.go[1])<14&&gap(w,K)<16);if(w)b=w}
  if(K.sw>0){/* the blow is on its way: it lands on those who are still before him */K.v=0;if((K.sw-=dt)<=0){const D=36*M;if(K.at<0){if(hypot(wx-K.x,wz-K.z)<7)wreck(e,D*1.1,s.i,gate,!gate)}else{let k=0;for(const u of st.units)if(u.s!==s.i&&u.hp>0&&k<4&&gap(u,K)<3.1&&cos(atan2(u.x-K.x,u.z-K.z)-K.a)>-.2){k++;wound(u,D,s.i)}if(!e.king.down&&gap(e.king,K)<3.2&&cos(atan2(e.king.x-K.x,e.king.z-K.z)-K.a)>.1)hurtKing(e,D*1.25,s.i,K.id);for(const w of[...st.works])if(w.s!==s.i&&gap(w,K)<6.4)hurtWork(w,D,s.i);if(st.giant&&st.giant.st==='home'&&gap(st.giant,K)<4.4)hurtGiant(D*1.2,s.i)}}return}
  const run=K.hp<kingMax(s)*.28;if(b&&!run){const d=gap(b,K)-(b===st.giant?1.4:b.max&&b.p!==undefined?3:0);K.a=atan2(b.x-K.x,b.z-K.z);if(d<2.5){K.v=0;if(K.cd<=0){K.cd=.95;K.sw=.38;K.at=0;K.n=(K.n||0)+1;say('swing',{s:s.i,n:K.n})}}else to(K,b.x,b.z,6.6,dt);return}
  if(!run&&K.go&&hypot(wx-K.x,wz-K.z)<5.6&&hypot(K.go[0]-wx,K.go[1]-wz)<9){K.v=0;K.a=atan2(wx-K.x,wz-K.z);if(K.cd<=0){K.cd=.95;K.sw=.38;K.at=-1;K.n=(K.n||0)+1;say('swing',{s:s.i,n:K.n})}return}
  const g=run?home(s.i).yard:K.go;if(g)to(K,g[0],g[1],run?8.5:hypot(g[0]-K.x,g[1]-K.z)>40?K.pace||10:6.4,dt);else K.v=0}
 return{st,ev,cmd,tick,land,vis,at,lack:(i,k)=>lack(st.sides[i],k),eyes:i=>eye[i],pop:i=>pop(st.sides[i]),sees,band:u=>SQ.band(st.sides[u.s],u),army:(i,free)=>st.units.filter(u=>u.s===i&&war(u)&&!(free&&u.b&&SQ.band(st.sides[i],u).o==='guard')),has:(i,c)=>has(st.sides[i],c),
  // what a thing would cost now, null when there is no more of it
  spot,price(i,b){const s=st.sides[i],l=s.lv[b]-(b==='wall'?1:0);return l>=BUILD[b].max?null:BUILD[b].cost(l)},
  drain(){return ev.splice(0)}}}
