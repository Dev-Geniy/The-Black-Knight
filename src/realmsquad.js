// ===== «Два королевства»: the warriors of both kings. A band is a handful of them under one order; the main one takes whoever is newly taught, the others are made when a player sends some of his people elsewhere.
// Here: who stands where (march, line of battle, round the king, on the walls), whom he strikes, how far he goes after him, when he steps back. The same for both sides; a side gives orders only through cmd() in realmrule.js.
import {KEEP} from './realmland.js';
import {KIND,war,SAW} from './realmrule.js';
const {hypot,atan2,sin,cos,min,max,abs,PI,floor,ceil}=Math,wrap=a=>atan2(sin(a),cos(a));
// what they are told to do, and how they do it
export const ORDERS={follow:'За мной',hold:'Держать',attack:'На штурм',home:'Домой'},
 STANCE={fight:{n:'Атаковать',d:'Бросаются на врага и гонят его'},guard:{n:'Охранять',d:'Держат строй и место, далеко не уходят'},patrol:{n:'Патрулировать',d:'Ходят между двумя местами или кругом, нападают на встречных'},careful:{n:'Аккуратно',d:'Стрелки бьют издали, остальные прикрывают. От сильного врага отходят'},stealth:{n:'Скрытно',d:'Идут медленно, враг замечает их только вблизи. Первыми не нападают'}};
// by stance: how far he looks for a foe, how far from his place he goes after him
const REACH={fight:[17,34],guard:[11,13],patrol:[16,26],careful:[8,10],stealth:[6,9]},MARCH=1.7,RANK={shield:0,axe:1,giant:1,ninja:2,bow:3,ram:4},WEIGH={axe:1,bow:1.05,shield:1.7,ram:.6,ninja:1.1,giant:6},far=u=>u.k==='bow',close=u=>u.k==='axe'||u.k==='shield'||u.k==='giant';
// on the walls, in the castle's measure: shooters by the gate, ninja all round
const PB=[[4.7,26],[-4.7,26],[10.4,26],[-10.4,26],[13.6,26],[-13.6,26],[20.6,26],[-20.6,26]],PN=[[21.6,26],[-21.6,26],[26,11],[-26,11],[12,-26],[-12,-26],[26,-11],[-26,-11],[8.8,26],[-8.8,26]];
export const STAR={r:16,dmg:11,cd:1.2};
export const newBand=(id,o,x,z,st='fight')=>({id,o,x,z,st,a:0,l:null,rev:-9,leg:0,wait:0,ph:0,pt:0});
export function makeSquads(W){const {land,st,to,say,blow,wreck,rnd,sees,shy,gap}=W,home=i=>land.home[i],mask=s=>1<<s.i|(st.sides[1-s.i].gate<=0?2>>s.i:0);
 const band=(s,u)=>u.b&&s.bands.find(b=>b.id===u.b)||s.order;
 // ---- an order for some (ids) or for all but the watch of the castle
 function give(i,c){const s=st.sides[i],K=s.king,A=st.units.filter(u=>u.s===i&&war(u)),some=Array.isArray(c.ids)?A.filter(u=>c.ids.includes(u.id)):null;if(some&&!some.length)return false;
  if(c.k==='stance'){if(!STANCE[c.st])return false;if(!some){s.order.st=c.st;s.order.leg=0;for(const b of s.bands)if(b.o!=='guard')b.st=c.st}else for(const b of new Set(some.map(u=>band(s,u)))){const mine=some.filter(u=>band(s,u)===b),all=A.filter(u=>band(s,u)===b);if(b.o==='guard'&&c.st==='patrol')continue;if(mine.length===all.length&&b!==s.order)b.st=c.st;else{const q={...newBand(st.next++,b.o,b.x,b.z,c.st),a:b.a,l:b.l&&{...b.l},px:b.px,pz:b.pz,tid:b.tid};s.bands.push(q);for(const u of mine)u.b=q.id}}say('stance',{s:i,st:c.st});return true}
  if(!(ORDERS[c.o]||c.o==='guard'||c.o==='hunt')||c.o==='attack'&&!s.know.found)return false;if(c.st&&!STANCE[c.st])return false;const x=c.x??K.x,z=c.z??K.z;if(!isFinite(x+z))return false;
  if(!some){const b=s.order,mid=centre(A.filter(u=>band(s,u).o!=='guard'))||[K.x,K.z];for(const u of A)if(band(s,u).o!=='guard')u.b=0;s.bands=s.bands.filter(b=>b.o==='guard');turn(b,c,x,z,mid)}
  else{const was=band(s,some[0]),b=newBand(st.next++,c.o,x,z,c.st||was.st);if(c.o==='guard'){const g=s.bands.find(b=>b.o==='guard');if(g){for(const u of some)u.b=g.id;s.watch=max(s.watch||0,A.filter(u=>band(s,u).o==='guard').length);return true}b.st='guard'}if(b.st===undefined)b.st='fight';turn(b,c,x,z,centre(some));s.bands.push(b);for(const u of some)u.b=b.id;if(c.o==='guard')s.watch=max(s.watch||0,some.length);else if(was.o==='guard')s.watch=A.filter(u=>band(s,u).o==='guard').length}
  for(const u of some||A)u.tg=0;say('order',{s:i,o:c.o});return true}
 const centre=L=>{if(!L.length)return null;let x=0,z=0;for(const u of L){x+=u.x;z+=u.z}return[x/L.length,z/L.length]};
 // the place from which they go is kept: between it and the new one they walk when they patrol
 function turn(b,c,x,z,from){b.o=c.o;if(c.st)b.st=c.st;b.px=from[0];b.pz=from[1];b.x=x;b.z=z;b.tid=c.id;b.leg=0;b.wait=0;b.ph=0;b.join=0;b.fx=undefined;b.l=null;b.ret=0;b.af=c.a!==undefined&&isFinite(c.a)?c.a:undefined;b.a=hypot(x-from[0],z-from[1])>4?atan2(x-from[0],z-from[1]):b.a}
 // ---- the watch: as many as he wants to have at home. Who falls is replaced by one who stands near by
 function watch(s,A){if((s.wt=(s.wt||0)-.1)>0)return;s.wt=1;const c=home(s.i),n=s.watch||0;let g=s.bands.find(b=>b.o==='guard');const on=A.filter(u=>band(s,u).o==='guard');if(on.length>n){const u=on.sort((a,b)=>b.id-a.id)[0];u.b=0;return}if(on.length>=n)return;
  const have=k=>on.filter(u=>u.k===k).length,w=u=>({ninja:1,bow:1.1,axe:1.2,shield:1.15}[u.k]||9)*(1+have(u.k)),q=A.filter(u=>!u.b&&u.k!=='ram'&&u.k!=='giant'&&!(u.tg&&st.t-(u.f||-9)<4)&&hypot(u.x-c.x,u.z-c.z)<150).sort((a,b)=>w(a)-w(b)||a.id-b.id)[0];if(!q)return;if(!g){g=newBand(st.next++,'guard',c.x,c.z,'guard');s.bands.push(g)}q.b=g.id;q.tg=0}
 // ---- how wide the way is where they walk: so many can go side by side
 function wide(x,z,a,m){let n=1;for(const q of[1,-1])for(let d=1;d<=4;d++){if(!land.open(x+cos(a)*q*d*2,z-sin(a)*q*d*2,m))break;n++}return n}
 // ---- the places, in the measure of the band: right, ahead
 const order=(a,b)=>RANK[a.k]-RANK[b.k]||a.id-b.id;
 function march(L,cols){const n=min(5,max(1,cols));L.sort(order).forEach((u,i)=>{const r=floor(i/n),k=min(n,L.length-r*n);u.sx=(i%n-(k-1)/2)*1.9;u.sz=-r*2.1})}
 // round a king who walks: two beside him, the others to the left and right behind, so that he sees where he goes; in a narrow place one after another behind his back
 function escort(L,cols){L.sort(order);let k=0;for(const u of L){if(u.gd){u.sx=u.gd*2.3;u.sz=-.5;continue}if(cols>3){const q=k%2?-1:1,n=floor(k/2);u.sx=q*(3.1+(n%2)*1.8);u.sz=-2-floor(n/2)*2.1}else{const n=max(1,min(2,cols-1)),r=floor(k/n);u.sx=n>1?(k%2?-.95:.95):0;u.sz=-3.4-r*1.9}k++}}
 // the line: those who strike from near in front, shields in the middle, the wounded in the second row; shooters in a row of their own behind them, rams behind all, ninja at both ends
 function line(L,ax,az,cols,tight){const rx=cos(ax),rz=-sin(ax),side=u=>u.x*rx+u.z*rz,rows=(Q,z0,gapx,dz)=>{const n=max(3,min(9,cols));for(let r=0;r*n<Q.length;r++){const R=Q.slice(r*n,r*n+n).sort((a,b)=>side(a)-side(b));R.forEach((u,i)=>{u.sx=(i-(R.length-1)/2)*gapx+(r%2)*.6;u.sz=z0-r*dz})}},C=L.filter(u=>close(u)&&!u.gd).sort((a,b)=>(a.hp<a.max*.4)-(b.hp<b.max*.4)||order(a,b));
  rows(C,0,1.75,1.9);rows(L.filter(far),C.length?tight?-4:-6.5:0,1.9,1.8);rows(L.filter(u=>u.k==='ram'),-13,3,3.4);const w=min(C.length||3,9)*.9+(tight?2:5);L.filter(u=>u.k==='ninja').forEach((u,i)=>{u.sx=(i%2?-1:1)*(w+floor(i/2)*1.6);u.sz=-1.5});for(const u of L)if(u.gd){u.sx=u.gd*2.2;u.sz=-3.2}}
 // ---- a shot goes to him before whom no own man stands
 const clear=(u,T,A)=>{const dx=T.x-u.x,dz=T.z-u.z,d=hypot(dx,dz);if(d<3||u.up)return 0;for(const q of A){if(q===u||far(q)||q.up)continue;const px=q.x-u.x,pz=q.z-u.z,t=(px*dx+pz*dz)/d;if(t>1&&t<d-1.7){const o=(px*dz-pz*dx)/d;if(abs(o)<.42)return o>=0?-1:1}}return 0};
 function step(s,A,U,dt,M){const K=s.king,c=home(s.i),e=st.sides[1-s.i],ec=home(1-s.i),m=mask(s);watch(s,A);
  const by=new Map();for(const u of A){const b=band(s,u),k=b.o==='follow'?'K':b.id,g=by.get(k);g?g.L.push(u):by.set(k,{b,L:[u]})}if(s.bands.length)s.bands=s.bands.filter(b=>A.some(u=>u.b===b.id));
  const F=U.filter(f=>f.s!==s.i&&f.hp>0&&war(f)),on=new Map();for(const u of A)if(u.tg)on.set(u.tg,(on.get(u.tg)||0)+1);const ek=e.king.down?null:e.king;
  for(const {b,L} of by.values()){const [mx,mz]=centre(L),P=b.st==='patrol';b.n=L.length;
   // where the band is to be
   let gx=b.x,gz=b.z,v=max(2.6,min(...L.map(u=>KIND[u.k].sp)))*MARCH;if(b.o==='hunt'){const w=b.tid<=-100?st.works.find(w=>w.id===-100-b.tid):b.tid===-1?ek:F.find(f=>f.id===b.tid);if(!w){b.o='hold';b.x=b.l?b.l.x:mx;b.z=b.l?b.l.z:mz}else if(b.tid<=-100||sees(s.i,w)){b.x=w.x;b.z=w.z}gx=b.x;gz=b.z}
   if(b.o==='follow'){gx=K.x;gz=K.z;if(K.down)[gx,gz]=c.out}else if(b.o==='home')[gx,gz]=land.out(c,0,19);else if(b.o==='guard')[gx,gz]=land.out(c,0,33);else if(b.o==='attack')[gx,gz]=e.gate>0?land.out(ec,0,31):land.out(ec,0,17);
   if(P&&b.o!=='follow'&&b.o!=='attack'&&b.o!=='hunt'){/* to and fro, or round the place */const R=hypot(b.px-b.x,b.pz-b.z)>32?[[b.x,b.z],[b.px,b.pz]]:ring(b,c);[gx,gz]=R[b.leg%R.length];v/=MARCH}
   // whom they have before them
   let td=1e9,tx=0,tz=0,tp=0,near=null;for(const f of ek?[...F,ek]:F){const d=min(hypot(f.x-mx,f.z-mz),b.l?hypot(f.x-b.l.x,f.z-b.l.z):1e9);if(d>30||f!==ek&&!sees(s.i,f))continue;const w=f===ek?3:WEIGH[f.k]*f.hp/f.max;tx+=f.x*w;tz+=f.z*w;tp+=w;if(d<td){td=d;near=f}}if(tp){tx/=tp;tz/=tp}
   const own=L.reduce((n,u)=>n+WEIGH[u.k]*u.hp/u.max,0);if(b.st==='stealth'){if(td<8&&L.some(u=>gap(u,near)<5)||L.some(u=>st.t-(u.hit??-9)<1))b.rev=st.t+7}const sly=b.st==='stealth'&&st.t>b.rev,fight=td<26&&!sly&&b.o!=='guard'&&!(b.o==='attack'&&b.ph===2);
   if(b.st==='careful'&&tp>own*1.3+(b.o==='follow'&&!K.down?3:0)&&td<20)b.ret=4;else b.ret=max(0,(b.ret||0)-dt);const back=b.ret>0;
   // ---- the one who walks in front (nobody sees him): along the way to the place, as fast as the slowest, and he waits for the others. Beside a king it is the king himself
   const l=b.l||(b.l={s:s.i,id:0,x:mx,z:mz,a:b.a,v:0,hp:1});if(b.o==='follow'&&!K.down){const d=hypot(K.x-mx,K.z-mz);if(b.join?d>60:hypot(K.x-l.x,K.z-l.z)<14||d<22)b.join=b.join?0:1}else b.join=0;
   if(b.join){l.x=K.x;l.z=K.z;if(b.hx===undefined)b.hx=K.x,b.hz=K.z;const d=hypot(K.x-b.hx,K.z-b.hz);if(d>2.2){b.a=atan2(K.x-b.hx,K.z-b.hz);b.hx=K.x;b.hz=K.z;b.mv=st.t}else if(st.t-(b.mv||-9)>2.5)b.a=b.a+wrap(K.a-b.a)*.03;l.a+=wrap(b.a-l.a)*min(1,dt*2.2)}
   else{let lag=0,n=0;for(const u of L)if(u.px!==undefined){const d=hypot(u.px-u.x,u.pz-u.z);if(d<45){lag+=d;n++}}lag=n?lag/n:0;if(b.o==='follow'){/* the way to a king who walks is not counted anew at every step of his */const d=hypot(l.x-gx,l.z-gz);if(b.fx===undefined||hypot(b.fx-gx,b.fz-gz)>max(3,d*.14)){b.fx=gx;b.fz=gz}}else{b.fx=gx;b.fz=gz}
    const stop=fight&&td<(b.st==='careful'?16:20)&&b.o!=='home';if(back){const [x,z]=b.o==='follow'&&!K.down?[K.x,K.z]:c.out;to(l,x,z,v,dt)}else if(!stop||b.o==='attack'&&b.ph===2){const x0=l.x,z0=l.z,done=to(l,gx,gz,(b.o==='follow'?v*1.25:sly||b.st==='careful'&&td<40?v*.6:v)*(lag>6?.35:lag>3.5?.75:1),dt,b.fx,b.fz)||hypot(gx-l.x,gz-l.z)<2;if(!done&&hypot(l.x-x0,l.z-z0)>.01)b.a=atan2(l.x-x0,l.z-z0);l.a+=wrap((done&&b.af!==undefined?b.af:b.a)-l.a)*min(1,dt*2);
     if(done&&P&&(b.wait+=dt)>4){b.wait=0;b.leg++}/* before a storm they gather out of reach of the guns, and then go all at once */if(b.o==='attack'){const d=hypot(l.x-ec.gate[0],l.z-ec.gate[1]);if(!b.ph&&d<70){b.ph=1;b.pt=st.t;b.gx=l.x;b.gz=l.z}if(b.ph===1){l.x=b.gx;l.z=b.gz;if(st.t-b.pt>32||st.t-b.pt>3&&L.filter(u=>hypot(u.x-l.x,u.z-l.z)<20).length>=L.length*.8)b.ph=2}}}}
   // ---- who stands where; counted anew a few times a second
   if((b.ft=(b.ft||0)-dt)<=0||b.fn!==L.length||b.fw!==fight){b.ft=.5;b.fn=L.length;b.fw=fight;const still=!b.join&&hypot(gx-l.x,gz-l.z)<2.5;let g=0;for(const u of L)u.gd=0;/* one or two stay beside the king; the shields are for the line */if(b.join&&L.length>3)for(const u of L.slice().sort((a,b)=>order(b,a)))if(g<(L.length>8?2:1)&&(u.k==='shield'||u.k==='axe'))u.gd=g++?-1:1;const fa=fight?atan2(tx-l.x,tz-l.z):b.a;b.wd=wide(l.x,l.z,fight?fa:l.a,m);
    if(b.o==='guard')posts(s,L);else if(fight||still)line(L,fight?fa:b.af??b.a,0,b.wd+(fight?1:0),!fight);else if(b.join)escort(L,b.wd);else march(L,b.wd)}
   // the line turns to where they come from and stands between them and the king
   const turn_=fight?atan2(tx-l.x,tz-l.z):l.a;b.fa=b.fa===undefined?turn_:b.fa+wrap(turn_-b.fa)*min(1,dt*(fight?4:3));const fa=b.fa,ca=cos(fa),sa=sin(fa),fwd=!fight?0:b.join?b.st==='fight'||P?6:4:b.st==='fight'?3:0;
   const [r0,r1]=REACH[b.st],ax=b.o==='guard'?c.gate[0]:l.x,az=b.o==='guard'?c.gate[1]:l.z,bows=L.filter(far),pest=new Set();if(bows.length)for(const f of F)if(bows.some(q=>gap(q,f)<5.5))pest.add(f.id);
   for(const u of L){const q=KIND[u.k],T_=b.o==='follow'?band(s,u).st:b.st,own_=REACH[T_],storm=b.o==='attack'&&b.ph===2;u.cd-=dt;u.sly=sly||T_==='stealth'&&st.t>band(s,u).rev&&b.o==='follow'&&!fight?1:0;
    // on the wall: nobody reaches him with a blade, he throws and shoots
    if(u.up&&(b.o!=='guard'||!u.post)){const [x,z]=foot(c,u.up);u.up=0;u.x=x;u.z=z}
    if(u.up){u.v=0;const r=u.k==='bow'?q.rch+4:STAR.r;if((u.see-=dt)<=0){u.see=.4;u.tg=0;let bd=r;for(const f of F){const d=gap(f,u);if(d<bd&&!shy(f,d*.5)){bd=d;u.tg=f.id}}if(ek&&gap(ek,u)<bd-4)u.tg=-1}const T=u.tg===-1?ek:u.tg?F.find(f=>f.id===u.tg&&f.hp>0):null;if(!T){u.a=c.a+(abs(u.up[0])>25?u.up[0]>0?PI/2:-PI/2:u.up[1]>0?0:PI);continue}u.a=atan2(T.x-u.x,T.z-u.z);u.f=st.t;if(u.cd<=0){u.cd=(u.k==='bow'?q.cd:STAR.cd)*rnd(.92,1.1);blow(u,T,u.tg,(u.k==='bow'?q.dmg:STAR.dmg)*M,true)}continue}
    if((u.see-=dt)<=0){u.see=.4;const was=u.tg;u.tg=0;let bd=1e9;const bow=far(u),hurt=st.t-(u.hit??-9)<2.5?1.6:1,r=u.k==='ram'||back&&!bow||u.sly?u.sly?5:0:bow?q.rch+(T_==='fight'||storm?4:0):u.k==='ninja'&&(T_==='fight'||P)?24:storm?13:own_[0]*(b.o==='hunt'?1.3:hurt),leash=storm||b.o==='hunt'?1e9:u.gd?9:b.o==='guard'?17:own_[1]+(u.k==='ninja'&&T_==='fight'?4:0);
     const look=(x,z,id,w)=>{const d=hypot(x-u.x,z-u.z);if(d<r&&d*w<bd&&(bow&&d<q.rch||hypot(x-ax,z-az)<leash+(b.join?0:0)||d<4)&&(bow&&d<q.rch||land.straight(u.x,u.z,x,z,m))){bd=d*w;u.tg=id}};
     for(const f of F){if(f.up&&!bow)continue;const d=gap(f,u);if(d>r||shy(f,d))continue;let w=f.k==='ram'?.8:1;const n=(on.get(f.id)||0)-(was===f.id?1:0);if(bow){if(clear(u,f,A))w*=1.7}else w*=1+.22*max(0,n-1);if(pest.has(f.id)&&!bow)w*=.5;if(u.k==='ninja'&&(f.k==='bow'||f.k==='ram'))w*=.55;if(was===f.id)w*=.8;if(b.tid===f.id&&b.o==='hunt')w*=.3;look(f.x,f.z,f.id,w)}
     for(const f of U)if(f.s!==u.s&&f.hp>0&&!war(f)&&gap(f,u)<r)look(f.x,f.z,f.id,1.9);if(ek)look(ek.x,ek.z,-1,b.tid===-1?.3:1.05);if(!u.tg&&b.o!=='attack'&&b.o!=='home'&&b.o!=='guard'&&!u.sly&&!back&&(T_==='fight'||P||b.tid<=-100))for(const w of st.works)if(w.s!==u.s){const d=gap(w,u);if(d<max(r,16)&&d*2<bd&&hypot(w.x-ax,w.z-az)<26){bd=d*2;u.tg=-100-w.id}}{const g=st.giant;if(g&&g.st==='home'&&(!storm||g.tg)&&u.k!=='ram')look(g.x,g.z,-6,1.3)}if(u.tg&&u.tg!==was&&u.k==='ninja')u.wt=4}
    const T=u.tg<=-100?st.works.find(w=>w.id===-100-u.tg):u.tg===-1?ek:u.tg===-6?st.giant&&st.giant.st==='home'?st.giant:null:u.tg?U.find(f=>f.id===u.tg&&f.hp>0):null;
    const slot=()=>{const sx=u.sx||0,sz=(u.sz||0)+fwd;if(b.o==='guard'&&u.gp){const p=land.out(c,...u.gp);return[p[0],p[1],c.a]}return[l.x+sx*ca+sz*sa,l.z-sx*sa+sz*ca,fa]};
    if(T){const d=gap(T,u),rch=q.rch+(u.tg===-6?1.4:u.tg<=-100?3.4:0);
     if(d<=rch){u.v=0;/* he who shoots looks for a free line, one step aside, and lets a man with a blade not come near */let side=0;if(far(u)&&u.tg>-100){if(d<6&&u.cd>.3&&T!==st.giant){const k=q.sp*(d<3.5?1:.75);if(!to(u,u.x-(T.x-u.x)/d*2.4,u.z-(T.z-u.z)/d*2.4,k,dt))continue}side=clear(u,T,A);if(side&&u.cd<=.1&&(u.wl=(u.wl||0)+dt)<1.1){to(u,u.x+(T.z-u.z)/d*side*1.4,u.z-(T.x-u.x)/d*side*1.4,q.sp*.7,dt);u.a=atan2(T.x-u.x,T.z-u.z);continue}}
      u.v=0;u.f=st.t;u.a=atan2(T.x-u.x,T.z-u.z);if(u.cd<=0){u.wl=0;u.cd=q.cd*rnd(.92,1.1);blow(u,T,u.tg,q.dmg*M,q.rch>5,side)}continue}
     /* a ninja goes round the side and comes from behind */if(u.k==='ninja'&&fight&&(u.wt-=dt)>0&&d>8){const k=u.id%2?1:-1,x=T.x+cos(fa)*12*k+sin(fa)*3,z=T.z-sin(fa)*12*k+cos(fa)*3;if(hypot(x-u.x,z-u.z)<3)u.wt=0;else if(land.open(x,z,m)){to(u,x,z,q.sp*1.35,dt);continue}}
     if(!(far(u)&&T_!=='fight'&&!storm&&b.o!=='hunt')){to(u,T.x,T.z,q.sp*(T_==='fight'&&d>5?1.25:1),dt);continue}}
    if(storm&&u.k==='ninja'&&e.gate>0){const [x,z]=land.out(ec,2.6+(u.id%3-1)*.9,30);if(to(u,x,z,q.sp,dt)||hypot(x-u.x,z-u.z)<1.3){u.v=0;u.a=atan2(ec.gate[0]-u.x,ec.gate[1]-u.z);if(!u.saw)say('saw',{id:u.id,s:s.i});u.saw=(u.saw||0)+dt;if(u.saw>=SAW.T){u.saw=-9;wreck(e,W.gateMax(e)*SAW.part,s.i,true,false);say('sawed',{s:s.i})}}continue}else u.saw=0;
    if(storm){const gate=e.gate>0,[x,z]=gate?ec.gate:ec.door,d=hypot(x-u.x,z-u.z),r=gate?far(u)?16:6.2:far(u)?10:5.6;if(d<r){u.v=0;u.f=st.t;u.a=atan2(x-u.x,z-u.z);if(u.cd<=0){u.cd=q.cd;say('blow',{id:u.id,to:gate?-2:-3,far:far(u)});wreck(e,q.dmg*q.gate*M,s.i,gate,!gate)}continue}if(to(u,x+rnd(-.1,.1),z,q.sp*(d>45?MARCH:1.25),dt,gx,gz))u.a=atan2(x-u.x,z-u.z);continue}
    // up the wall
    if(b.o==='guard'&&u.post){const [x,z]=foot(c,u.post);if(hypot(x-u.x,z-u.z)<1.7){u.up=u.post;[u.x,u.z]=land.out(c,...u.post);u.v=0;say('up',{id:u.id,s:s.i})}else to(u,x,z,q.sp*1.5,dt,...c.yard);continue}
    const [px,pz,pa]=slot(),ok=land.open(px,pz,m);u.px=px;u.pz=pz;const D=hypot(px-u.x,pz-u.z),sp=u.sly?q.sp*.75:fight?q.sp*(D>6?1.6:1.2):b.join||b.o==='follow'?D>24?q.sp*2.15:D>5?q.sp*1.7:D>1.5?q.sp*1.15:q.sp*.9:D>8?q.sp*1.95:max(q.sp,v*1.15);
    if(D<(fight?.5:.7)&&u.v<.1||to(u,ok?px:l.x,ok?pz:l.z,sp,dt,b.join?l.x:b.fx,b.join?l.z:b.fz)){u.v=0;u.a+=wrap(pa-u.a)*min(1,dt*6)}}}}
 const ring=(b,c)=>{const g=b.o==='home'||b.o==='guard',R=g?42:22,x=g?c.x:b.x,z=g?c.z:b.z;return[0,1,2,3,4,5].map(i=>{for(let r=R;r>6;r-=5){const p=[x+sin(i*PI/3)*r,z+cos(i*PI/3)*r];if(land.open(...p,1))return p}return[x,z]})};
 const foot=(c,p)=>land.out(c,...(abs(p[0])>25?[p[0]*.8,p[1]]:[p[0]*.96,p[1]*.8]));
 // ---- the watch of a castle: ninja on the walls all round, shooters on the wall by the gate, the others before the gate to its left and right
 function posts(s,L){const used=new Set(L.filter(u=>u.post).map(u=>u.post.join()));for(const u of L){if((u.k==='bow'||u.k==='ninja')&&!u.post){const p=(u.k==='bow'?PB:PN).find(p=>!used.has(p.join()));if(p){u.post=p;used.add(p.join())}}}L.filter(u=>!u.post).sort(order).forEach((u,i)=>{const n=floor(i/2);u.gp=[(i%2?-1:1)*(3.1+(n%3)*1.8),32+floor(n/3)*1.9]})}
 return{give,step,band}}
