// ===== act four after the fight: the yard is clean, and now he has to look at it. He carries Ulf home, lifts the beam from the cellar,
// speaks with those who are left, judges Gunnar on the wall and lights the fire for three. Steps S.tale0 16..19; the fight itself (15) is in tale.js
import * as THREE from 'three';
import {foeAnim,boneAt,BONE} from './foes.js';
import {makeTeller,LIE,SAD,ARMS,LIFT} from './teller.js';
import {woodTex} from './world.js';import {V,cl,sm,rnd,wrap,mix,std,own,solid,COWER} from './act5.js';
import {talk4,SAY4} from './act4talk.js';
import {palisade,gate,stakes} from './fort.js';
import {trunk,barkMat} from './rock.js';
import {hammerMesh} from './hammer.js';
import {HOUSES} from './village.js';
import {goal,noGoal} from './goal.js';import {told} from './narr.js';
const {sin,cos,hypot,PI,min,max,atan2,abs,random}=Math,R=25,A0=2.885,GW=.11,W=(2*PI-2*GW)/15,WALL=3;
// its stakes are as solid as they look: nobody walks through them, and the eye does not hide the king behind them. Gives back what takes them away
export function fence(B,c){const L=[],at=(a,r)=>[c[0]+sin(a)*r,c[1]+cos(a)*r];for(let i=1;i<=15;i++){if(i===5||i===12)continue;const a=A0+GW+(i-.5)*W,p=[-W/2,0,W/2].map(q=>at(a+q,R));for(let q=0;q<2;q++){const [x0,z0]=p[q],[x1,z1]=p[q+1],l=hypot(x1-x0,z1-z0),b=[(x0+x1)/2,(z0+z1)/2,l/2+.12,.34,(x1-x0)/l,-(z1-z0)/l,99];B.push(b);L.push(b)}}return()=>{for(const b of L.splice(0)){const k=B.indexOf(b);if(k>=0)B.splice(k,1)}}}
// the ring of act two as the night left it: the gate torn open, one length broken
export function ringWall(H,c){const g=new THREE.Group(),at=(a,r)=>[c[0]+sin(a)*r,c[1]+cos(a)*r],mid=i=>A0+GW+(i-.5)*W;for(let i=1;i<=15;i++){if(i===5||i===12)continue;const a=mid(i);g.add(palisade([-W/2,0,W/2].map(q=>at(a+q,R)),H,{side:-1,seed:i*7+5}))}const gt=gate(),[x,z]=at(A0,R);gt.position.set(x,H(x,z)-.05,z);gt.rotation.y=A0+PI;gt.userData.a=1.75;gt.userData.y=-2.8;gt.userData.cut=1;gt.userData.step&&gt.userData.step(.01);g.add(gt);g.traverse(o=>{o.userData.own=0});return g}
export function makeAct4(X,A){const {S,hero,scene,cam,FX,fx}=X;let step=0,Q=null,t=0;
 const wants=o=>step===17&&Q&&Q.phase===2&&(o.id==='torstein'?Q.did.length>=2:['hakon','kari','tora'].includes(o.id)&&!Q.did.includes(o.id));
 const TALKS={},E=makeTeller(X,A,TALKS,{live:1,wants,light:()=>lights()}),{st,H,h,me,men,who,add,put,turn,walk,loc,dist,say,talk,CAST}=E;
 const c=()=>A.VC(),at=(a,r)=>[c()[0]+sin(a)*r,c()[1]+cos(a)*r],armed=on=>{if(X.king&&X.king.sword)X.king.sword.visible=!!on},gun=on=>{if(X.king&&X.king.carry)X.king.carry(on?S.weapon||0:-1)},clock=k=>E.hour(k),ground=f=>{X.ISL.HO.f=f||null};
 const door=(i,r=1.6,o=0)=>{const [x,z,a,,d]=HOUSES[i],q=d/2+r;return loc(x+sin(a)*q+cos(a)*o,z+cos(a)*q-sin(a)*o)},FIRE=()=>loc(2,7.2),FORGE=()=>loc(-7.4,-1.2);
 let LL=[];const lights=()=>{const q=h;LL.sort((a,b)=>hypot(a[0]-q.x,a[2]-q.z)-hypot(b[0]-q.x,b[2]-q.z));for(const i of[0,1]){const l=LL[i];if(l)st.light(i,l[0],l[1],l[2],l[4]||0xff8a3a,l[3]*(1+.12*sin(t*9+i*2)+.06*sin(t*23)),l[5]||18);else st.light(i,h.x,h.y+3,h.z,0xff8a3a,0)}};
 const torch=(x,z,k=.7)=>{const y=H(x,z),p=st.put(own(solid(new THREE.CylinderGeometry(.03,.045,2.1,6),std(0x4a3422),x,y+1,z)));st.fire(x,y+2.02,z,k);LL.push([x,y+2.4,z,22]);return p};
 let wall=null;const wallOff=()=>{if(wall)wall();wall=null};
 function clean(){E.clean();if(Q&&Q.off)Q.off();Q=null;LL=[];ground(null);S.down=0}
 function go(n){clean();step=n;S.tale0=n;t=0;S.human=0;S.taleNight=1;hero.visible=true;S.hp=max(S.hp,X.maxHp()*.6);gun(0);armed(0);Object.assign(TALKS,talk4(S));X.fade();st.black(0,.4);wallOff();wall=fence(X.pl().box,c());st.put(ringWall(H,c()));({16:yard,17:cellar,18:court,19:pyre}[n]||yard)();X.save();X.quest()}
 const embers=dt=>{for(const l of LL)if(random()<dt*2)fx.push({o:X.puff(V(l[0]+rnd(-.1,.1),l[1]-.2,l[2]+rnd(-.1,.1)),0xff8a30,rnd(.03,.06),1,true),t:rnd(.6,1.2),s:.02,mat:1,v:V(rnd(-.3,.3),rnd(.8,1.6),rnd(-.3,.3))})};
 const home=()=>{if(E.flown()>60){const [x,z]=loc(2,3);X.fade();st.stand(x,z,h.y);say('Голос в доспехах: «Не уходи. Они ещё не разошлись».')}};
 const three=()=>[['ulf',R-1.4,-.7,1.2],['halli',R-3.4,2.2,-1],['frida',R-5.2,1.4,.4]].map(([k,r,o,ry])=>{const ux=sin(A0),uz=cos(A0),x=c()[0]+ux*r+uz*o,z=c()[1]+uz*r-ux*o,m=add(k,x,z);put(m,x,z,A0+ry);m.job=1;m.cp=LIE;return m});
 const lie=(o,dt)=>{o.cp=LIE;o.g.position.y=(o.lieY??H(o.g.position.x,o.g.position.z)+.04);foeAnim(o,dt,{})};

 // ===== 16: Ulf in the gate
 function yard(){clock(.92);const q=Q={phase:0,off(){}};[q.u,q.ha,q.fr]=three();torch(...at(A0-.24,R-1.7));torch(...at(A0+.24,R-1.7));torch(...loc(5,8.8));const u=q.u.g.position,[sx,sz]=loc(1.4,2.2);st.here(sx,sz,atan2(u.x-sx,u.z-sz));goal('Подойди к Ульфу',{now:1});st.live({T:8,lk:3,look:[u.x,u.z],cues:told(say,'yard',.6,5)})}
 // he closes the eyes of the smith. The voice speaks while he carries him
 function eyes(){const q=Q,L=S.days&&S.days.son?'eyes1':'eyes0',u=q.u.g.position,p=[h.x,h.y,h.z,atan2(u.x-h.x,u.z-h.z)];q.phase=1;noGoal();X.sfx('breath',.4,.6,.05);st.live({T:2.2,cues:told(say,L,.5),run(){S.down=0},pin:()=>p,end(){q.phase=2;st.after(5,()=>step===16&&q.phase<4&&told(say,L,0,0)[1][1]())}})}
 function lift(){const q=Q;q.phase=3;q.d0=dist(h,...FORGE());X.sfx('hit',.3,.5,.05);goal('Отнеси Ульфа к наковальне',{now:1})}
 function lay(){const q=Q;q.phase=4;const [x,z]=FORGE(),u=q.u;put(u,x-.6,z-1.3,.9);u.lieY=H(x-.6,z-1.3)+.04;const hm=q.hm=st.put(hammerMesh()),[ax,az]=loc(-6.6,-1.6);q.hp=[ax,az];hm.position.set(ax+.2,H(ax,az)+.95,az);hm.rotation.set(PI/2,0,.6);X.sfx('breath',.4,.6,.05);goal('Возьми молот Ульфа',{now:1})}
 function hammer(){const q=Q;q.phase=5;q.hm.visible=false;X.sfx('clang',.3,.7,.05);noGoal();st.live({T:3.4,cues:told(say,'anvil',.2),run(T){S.cheer=T<2.2?1:0},end(){go(17)}})}
 function yardTick(dt){const q=Q;lights();embers(dt);home();for(const o of men)if(o===q.u&&q.phase===3)E.carry(o,dt);else lie(o,dt);
  if(q.phase===3){S.dash=0;const f=1-dist(h,...FORGE())/q.d0;if(f>.3&&!q.w1&&!S.talkOn){q.w1=1;say(SAY4.way(S)[0])}if(f>.62&&!q.w2&&!S.talkOn){q.w2=1;say(SAY4.way(S)[1])}}}

 // ===== 17: somebody is alive under the floor
 function cellar(){clock(.93);const q=Q={phase:0,did:[],kn:0,off(){}},[x,z]=door(0,1.9),r=HOUSES[0][2],y=H(x,z);q.p=[x,z];torch(...door(0,1.2,2.6));torch(...loc(5,8.8));torch(...loc(-6,2));
  /* planks of different ages, nailed to two bars, with an iron ring */const hat=new THREE.Group(),wd=[0x9a7850,0x7a5a3a,0x8c6a44,0x6a4c30,0x86643e].map(c=>std(c,{map:woodTex,roughness:.95})),fe=std(0x3a3c42,{metalness:.7,roughness:.5});for(let i=0;i<5;i++){const b=solid(new THREE.BoxGeometry(.285,.09,1.5+.07*sin(i*2.3)),wd[i],(i-2)*.31,.012*sin(i*3),0),u=b.geometry.attributes.uv;for(let j=0;j<u.count;j++)u.setXY(j,u.getX(j)*.3+i*.2,u.getY(j));hat.add(b)}for(const s of[-.5,.5]){hat.add(solid(new THREE.BoxGeometry(1.5,.07,.15),wd[3],0,.08,s),solid(new THREE.BoxGeometry(1.5,.07,.15),wd[1],0,-.08,s));for(let i=0;i<5;i++)for(const e of[-1,1])hat.add(solid(new THREE.SphereGeometry(.022,7,5),fe,(i-2)*.31,e*.118,s))}{const k=solid(new THREE.TorusGeometry(.1,.018,6,16),fe,0,.1,.24);k.rotation.x=PI/2-.2;hat.add(k)}const hp=new THREE.Group();hp.position.set(x-sin(r)*.75,y+.14,z-cos(r)*.75);hp.rotation.y=r;hat.position.z=.75;hp.add(hat);st.put(own(hp));q.hat=hp;
  const pit=solid(new THREE.PlaneGeometry(1.5,1.5),new THREE.MeshBasicMaterial({color:0x020202}),x,y+.06,z);pit.rotation.set(-PI/2,0,r);st.put(own(pit));
  const b=q.beam=st.put(new THREE.Mesh(trunk(4.6,.25),barkMat()));b.castShadow=true;b.userData.y=y+.42;b.position.set(x,y+.42,z);b.rotation.set(0,r+.35,PI/2-.02);q.pull=E.pull(7);
  const [sx,sz]=FORGE();st.here(sx+1.1,sz+.6,atan2(x-sx,z-sz));st.calm(()=>step===17&&say(...SAY4.knock));goal('Найди, кто стучит',{now:1})}
 function heave(){const q=Q;if(q.phase===0){q.phase=1;noGoal();say(...SAY4.inside)}if(q.pull.press())open_();else if(q.pull.n===3)say(...SAY4.beam);X.sfx('door',.25,.5+.1*q.pull.n,.05)}
 function open_(){const q=Q,[x,z]=q.p,r=HOUSES[0][2],y=H(x,z);q.phase=1.5;S.cheer=0;X.thud(.9,40);q.fly=1;const I=add('ingrid',x,z),ar=add('arne',x-.5,z),so=add('solveig',x+.5,z);for(const o of[I,ar,so])o.job=1;const P=(o,a,u)=>V(x+sin(r)*o+cos(r)*a,y+u,z+cos(r)*o-sin(r)*a);
  /* he does not stand in their way, and not with his back to the stakes: beside the hatch, by the torch, so that the eye has the open yard behind it */{const p=P(1,3.5,0);if(hypot(h.x-p.x,h.z-p.z)>1.2){X.fade();h.x=p.x;h.z=p.z;h.y=H(h.x,h.z);S.ct=null;S.camYaw=atan2(x-h.x,z-h.z)+.42;S.camPitch=.2}}/* the eye looks past him, so that his back does not hide them */const ya=atan2(x-h.x,z-h.z),hp=[h.x,h.y,h.z,ya],lk=[h.x+sin(ya+.42)*6,h.z+cos(ya+.42)*6];st.live({T:20,pin:T=>T<6?hp:null,lk:3,look:lk,cues:[[1.2,()=>{X.sfx('door',.6,.7,.05)}],...told(say,'cellar',2,7,14)],run(T,dt){lights();embers(dt);const k=sm((T-1)/1.4),b=q.beam;b.position.set(x-cos(r)*2.6*k,b.userData.y+1.3*sin(k*PI)*(k<1?1:0)-.1*k,z+sin(r)*2.6*k);b.rotation.y=r+.35+1.2*k;q.hat.rotation.x=-1.75*sm((T-1.6)/1.3);
     const up=sm((T-3)/2.6),sc=(o,ox,dl,kk)=>{const u=sm((T-3-dl)/2.6),fw=.95*sm((T-4.6-dl)/1.6);o.g.position.copy(P(-.2+fw,ox,-1.6+1.6*u));o.g.rotation.y=r+wrap(atan2(h.x-o.g.position.x,h.z-o.g.position.z)-r)*sm((T-6)/1.4)*.8;const n=T>6&&T<13.4&&!kk,to=0;o.cp=kk?{...COWER,kneel:T>8?.5:0,hx:-.2+.06*sin(T*3+ox)}:{w:1,ax:[-.3,n?-1.35:-.4-1*to],az:[-.1,.1],el:[-.6,n?-.75:-.6+.4*to],tilt:n?-.06:.03+.1*to,hx:-.12,jaw:.05,soft:1};foeAnim(o,dt,{})};sc(I,0,0,0);sc(ar,-.62,1.4,1);sc(so,.62,1.8,1);
     knife(I,T<13.6)},
   end(){gather()}})}
 let kn=null;const kv=V();function knife(o,on){if(!kn&&on){kn=st.put(own(solid(new THREE.ConeGeometry(.03,.3,4),std(0xb0b6c0,{metalness:.8,roughness:.3}))))}if(!kn)return;kn.visible=on;boneAt(o,BONE.HAR,kv);const f=o.g.rotation.y;kn.position.set(kv.x+sin(f)*.14,kv.y+.05,kv.z+cos(f)*.14);kn.rotation.set(PI/2-.2,f,0,'YXZ')}
 function gather(){kn=null;const q=Q;q.phase=2;for(const o of men)o.job=0;
  E.folk([['ingrid',-3.4,4.2],['hakon',3.6,1.6],['solveig',4.5,.9],['arne',-5.4,.2],['kari',-6.2,-.6],['tora',-1.6,8.6],['torstein',6.4,5.4],['astrid',5.6,-2],['signe',2.4,-3.4,null,SAD],['bjorn',8.4,2.4],['brand',-2.2,-4.6],['eyvind',.6,-5]],(k,x,z)=>{let b=null,bd=1e9;HOUSES.forEach((e,i)=>{const p=door(i,.9),d=hypot(p[0]-loc(x,z)[0],p[1]-loc(x,z)[1]);if(i&&d<bd){bd=d;b=p}});return[b[0]+rnd(-.7,.7),b[1]+rnd(-.7,.7)]});for(const k of['tora'])who(k).brave=1;who('kari').home=who('kari').home;st.calm(()=>step===17&&say(...SAY4.folk));goal('Поговори с теми, кто остался',{now:1})}
 function cellarTick(dt){const q=Q;lights();embers(dt);home();if(q.phase<2){q.kn-=dt;if(q.phase===0&&q.kn<0){q.kn=2.6;for(const d of[0,.28,.56])st.after(d,()=>X.sfx('door',.32*cl(1.3-dist(h,...q.p)/34,.12,1),1.5,.02));}const v=q.pull.step(dt),b=q.beam;b.position.y=b.userData.y+.8*v;b.rotation.z=PI/2-.02-.16*v;if(v>.04)S.cheer=max(S.cheer||0,.1)}
  if(q.phase===2)E.people(dt,3);else if(q.phase===1.5)for(const o of men)mark_(o)}
 const mark_=o=>E.mark(o,0);
 function visit(k){const q=Q;q.vt=t;talk(k,()=>{q.did.push(k);if(k==='torstein'){go(18);return}if(q.did.length===2)goal('Подойди к Торстейну');X.quest()},{wait:k==='torstein'})}

 // ===== 18: the judgement on the wall. They stand below with torches, he holds the one who opened the gate
 const CA=A0+GW+(WALL-.5)*W;
 function court(){clock(.95);const q=Q={phase:0,asked:[],off(){}},gx=at(CA,R-.98),y0=X.ISL.H0(...gx)+2.12;q.y=y0;q.f=(x,z)=>{const p=c(),r=hypot(x-p[0],z-p[1]),a=wrap(atan2(x-p[0],z-p[1])-CA);return r>R-1.62&&r<R-.3&&abs(a)<W*.52?y0:undefined};const G=q.g=add('gunnar',...gx);G.job=1;G.g.position.y=y0;G.g.rotation.y=CA;const u=(r,o)=>[c()[0]+sin(CA)*r+cos(CA)*o-c()[0],c()[1]+cos(CA)*r-sin(CA)*o-c()[1]];q.u=u;
  E.folk([['torstein',...u(R-7.4,-.6)],['hakon',...u(R-7.8,1.4)],['ingrid',...u(R-8.2,-2.4)],['tora',...u(R-9,.4)],['kari',...u(R-8.8,2.9)],['astrid',...u(R-9.8,-1.4)],['bjorn',...u(R-9.6,3.9)],['brand',...u(R-9.4,-3.8)],['eyvind',...u(R-10.4,1.6)],['signe',...u(R-10.6,-3)],['arne',...u(R-9.7,2.1)],['solveig',...u(R-9.8,1)]]);for(const o of men)if(o!==G){o.still=1;o.g.rotation.y=CA}
  for(const [r,o] of[[R-6.6,-2.8],[R-6.8,3.1]])torch(...loc(...u(r,o)));torch(...loc(...u(R-1.75,2.7)),.6);
  st.here(...loc(...u(R-12.5,.2)),CA);goal('Поднимись к Гуннару',{now:1})}
 const pt=(r,o,up)=>{const p=c();return V(p[0]+sin(CA)*r+cos(CA)*o,Q.y+up,p[1]+cos(CA)*r-sin(CA)*o)};
 // where the two of them are while it is being judged
 function stage18(up=0){const q=Q,G=q.g,p=pt(R-.98,-.75,0);ground(q.f);st.stand(p.x,p.z,CA+PI/2);h.y=q.y;const g=pt(R-.98,.62,0);G.g.position.set(g.x,q.y+up,g.z);G.g.rotation.y=CA-PI/2}
 function choke(){const q=Q;q.phase=1;noGoal();X.fade();stage18();S.camYaw=CA+PI/2-.5;S.camPitch=.12;S.dist=4.6;const G=q.g,p=[h.x,h.y,h.z,CA+PI/2];q.cin=1;X.sfx('groan',.5,1.1,.05);
  st.live({T:9,pin:()=>p,cues:[/* only Eirik says it, in his own voice */[1.8,()=>say(SAY4.dead)],[1.2,()=>{X.sfx('hit',.6,.7,.05);X.shake(.3)}],[7.4,()=>{X.thud(.7,44);X.sfx('groan',.5,.8,.05)}]],run(T,dt){lights();embers(dt);const k=sm((T-1.1)/1.2)*(1-sm((T-7)/.45)),d=sm((T-7.3)/.8);S.cheer=T>.7&&T<7.2?2:0;const g=pt(R-.98,.62-.3*k,0);G.g.position.set(g.x,q.y+.42*k,g.z);G.cp=d>0?{...KNEELG,kneel:d,w:1}:{w:1,ax:[-.2-.95*k+.08*sin(T*9)*k,-.3-.85*k-.08*sin(T*8)*k],az:[-.1,.1],el:[-.4-1.75*k,-.5-1.65*k],tilt:.02-.1*k,hx:-.1-.25*k,jaw:.05+.5*k*(.6+.4*sin(T*9)),y:0};foeAnim(G,dt,{})},
   end(){q.cin=0;judge('knot')}})}
 const KNEELG={w:1,kneel:1,ax:[-.35,-.35],az:[-.1,.1],el:[-.6,-.6],tilt:.3,hx:.2,jaw:.05,soft:1};
 const crowd=dt=>{for(const o of men)if(o!==Q.g){o.g.position.y=H(o.g.position.x,o.g.position.z);o.cp={w:.7,ax:[-.2+.04*sin(t+o.tx),-.2],az:[-.05,.05],el:[-.4,-.4],tilt:-.04,hx:-.22,jaw:CAST.jaw(o),soft:1};foeAnim(o,dt,{})}};
 function judge(k){const q=Q;q.now=k;goal('Реши судьбу Гуннара');talk(k,()=>{if(k==='last')return verdict();q.asked.push(k);ask()},{stay:1,wait:1,lead:'gunnar'})}
 const ASKS=[['why','❓','Почему ты открыл?','Он молчал об этом при всех'],['halli','🌙','Что было с Халли?','Мальчик стоял с ним на посту'],['son','🤝','Ты звал меня сыном','Об этом знают только двое']];
 function ask(){const q=Q,L=ASKS.filter(a=>!q.asked.includes(a[0]));if(!L.length)return judge('last');q.phase=2;q.L=[...L,['last','⚖','Хватит вопросов','Пора решать']];X.offer('Гуннар на коленях. Спросить его?',q.L.map((a,i)=>({i:a[1],n:a[2],d:a[3],f:'',k:i+1})),'tale')}
 function verdict(){const q=Q;q.phase=3;X.offer('Гуннар',[{i:'🩸',n:'Поглотить',d:'Забрать то, что от него осталось',f:'',k:1},{i:'⬇',n:'Сбросить со стены',d:'Разжать руку',f:'',k:2}],'tale')}
 function doom(k){const q=Q,G=q.g;q.phase=4;S.gun=k;noGoal();stage18();q.cin=1;let out=0,vy=0;const hp=[h.x,h.y,h.z,CA+PI/2];
  const cues=k===1?[...told(say,'eat',.6,7.4),[1.4,()=>X.sfx('wraith',.6,.5,.05)]]:[...told(say,'drop',.6),[5.4,()=>{X.thud(1,34);X.sfx('hit',.8,.5,.05)}]];
  st.live({T:11.5,pin:T=>T<6.4?hp:null,cues,run(T,dt){
    if(k===1){const u=sm((T-.6)/.8);S.cheer=T>.4&&T<5.6?2:0;const g=pt(R-.98,.32,0);G.g.position.set(g.x,q.y+.42*u,g.z);G.cp={w:1,ax:[-.2-.9*u*(1-sm((T-3)/2)),-.2-.9*u*(1-sm((T-3)/2))],az:[-.1,.1],el:[-1.2*u,-1.2*u],tilt:0,hx:-.35*u+.8*sm((T-3)/2),jaw:.4*u,y:0};if(T>1.4&&T<5.8)for(let i=0;i<3;i++){const p=G.g.position.clone().add(V(rnd(-.3,.3),rnd(.4,1.8),rnd(-.3,.3)));fx.push({o:X.puff(p,random()<.3?0x6a0c10:0x0c0608,rnd(.15,.4),.8),t:.8,s:.2,mat:1,v:V(h.x-p.x,h.y+1.4-p.y,h.z-p.z).multiplyScalar(1.2)})}const s=1-.45*sm((T-3.4)/2.2);G.g.scale.set(1.07*s,1.07*(.5+.5*s),1.07*s);G.g.visible=T<5.7;foeAnim(G,dt,{})}
    else{const u=sm((T-.2)/.8);S.cheer=T<3.9?2:0;if(T<4){const g=pt(R-.98+.75*sm((T-2.4)/1.2),.32,0);G.g.position.set(g.x,q.y+.42*u+.5*sm((T-2.4)/1.2),g.z);G.cp={w:1,ax:[-.2,-.2],az:[-.15,.15],el:[-.3,-.3],tilt:-.05,hx:-.2,jaw:T>.8&&T<2.4?.2:.05,soft:1}}else{vy-=9*dt;out=min(2.2,out+dt*2.6);const g=pt(R+.3+out,.5,0),y=X.ISL.H0(g.x,g.z)+.05;G.g.position.set(g.x,max(y,G.g.position.y+vy*dt),g.z);G.cp=G.g.position.y<=y+.01?LIE:{w:1,ax:[-2.4,-2.3],az:[-.7,.7],el:[-.2,-.2],tilt:-.3,hx:-.4,jaw:.6,y:0}}foeAnim(G,dt,{})}},
   end(){go(19)}})}
 function courtTick(dt){const q=Q;lights();embers(dt);home();const G=q.g;if(q.phase===0){G.cp={w:1,ax:[-.2,-.35],az:[-.12,.12],el:[-.25,-.5],tilt:.12,hx:.25+.04*sin(t),jaw:.03,soft:1};G.g.position.y=q.y;turn(G,...(dist(h,G.g.position.x,G.g.position.z)<12?[h.x,h.z]:at(CA+.6*sin(t*.3),60)),dt,2)}else{/* he may walk along the top of the wall, not off it */if(q.phase<4||q.cin){const p=c(),r=min(R-.45,max(R-1.5,hypot(h.x-p[0],h.z-p[1]))),a=min(W*.46,max(-W*.46,wrap(atan2(h.x-p[0],h.z-p[1])-CA)));const g=G.g.position,x=p[0]+sin(CA+a)*r,z=p[1]+cos(CA+a)*r,d=hypot(x-g.x,z-g.z);if(d>.75||q.cin){h.x=x;h.z=z}h.y=q.y}if(!q.cin){G.cp={...KNEELG,jaw:CAST.jaw(G),hx:CAST.speaks(G)?-.2:.2+.05*sin(t)};G.g.position.y=q.y;turn(G,h.x,h.z,dt,2)}}if(!q.cin)foeAnim(G,dt,{});crowd(dt)}

 // ===== 19: the fire for three, and the one at the gate
 function pyre(){clock(.965);const q=Q={day:Math.floor(S.clock),phase:0,off(){}},[x,z]=q.p=loc(2.6,-9),y=H(x,z);
  const L=new THREE.Group();for(let j=0;j<3;j++)for(let i=0;i<5;i++){const m=new THREE.Mesh(trunk(j%2?4.2:3.2,.15),barkMat());m.position.set(j%2?0:(i-2)*.8,.18+j*.3,j%2?(i-2)*.62:0);m.rotation.set(0,j%2?0:PI/2,PI/2);m.castShadow=true;L.add(m)}L.position.set(x,y,z);st.put(L);
  [['ulf',0],['halli',-1.15],['frida',1.15]].forEach(([k,o])=>{const m=add(k,x+o,z);put(m,x+o,z+.5,PI);m.lieY=y+1.12;m.job=1;m.dead=1});
  E.folk([['tora',-1.4,-4.6],['ingrid',.4,-4.1],['hakon',5.8,-4.8],['arne',6.4,-5.6],['solveig',5.1,-5.4],['kari',-2.6,-6.4],['torstein',7.2,-7.6],['astrid',3.2,-3.8],['signe',-2.4,-9.4],['bjorn',7.4,-9.8],['brand',-1.4,-11.6],['eyvind',6.4,-12.2]].map(q_=>[...q_.slice(0,3),atan2(2.6-q_[1],-9-q_[2]),SAD]));for(const o of men){o.still=1;o.brave=1}
  q.t=[x-4.2,z+4.4];torch(...q.t);torch(x+5.4,z+4.6);st.here(x-6.4,z+6.6,atan2(6.4,-6.6),16);S.camYaw=atan2(x-h.x,z-h.z);say(...SAY4.pyre);goal('Возьми факел',{now:1})}
 function burn(){const q=Q,[x,z]=q.p,y=H(x,z);q.phase=2;noGoal();if(q.f)q.f.visible=false;q.f=null;const I=who('ingrid'),ip=I.g.position,fl=[];for(let i=0;i<9;i++){const f=st.fire(x+rnd(-1.7,1.7),y+.5+rnd(0,.5),z+rnd(-1,1.2),1);f.visible=false;fl.push(f)}LL.unshift([x,y+2,z+.4,0,0xff7a2a,30]);const l=LL[0],L=SAY4.names,A_=SAY4.after(S);
  q.fire=st.live({T:36,lk:3,look:[x,z],cues:[[.8,()=>X.sfx('breath',.5,.5,.05)],...told(say,'pyre',2.4,10.4,19.6,28)],run(T,dt){q.T=T;fl.forEach((f,i)=>{const k=sm((T-1-i*.35)/3);f.visible=k>.02;f.scale.setScalar(1)});l[3]=48*sm((T-1)/5);E.abs=S.clock=q.day+.965+.075*sm((T-12)/24);if(random()<dt*26)fx.push({o:X.puff(V(x+rnd(-1.6,1.6),y+rnd(1,2),z+rnd(-1,1)),random()<.4?0xff7a24:0x1c1816,rnd(.1,.5),.6,random()<.4),t:rnd(1,2.2),s:.9,mat:1,v:V(rnd(-.3,.5),rnd(1.6,3.2),rnd(-.3,.3))});{const o=I,sing=T>8.6&&T<14.4;o.cp0=sing?{w:1,ax:[-.55,-.6],az:[-.2,.25],el:[-.8,-.8],tilt:.02,hx:-.12,jaw:.12+.16*max(0,sin(T*5)),soft:1}:T>14.4&&T<26?ARMS:SAD}},
   end(){dawn()}})}
 function dawn(){const q=Q;q.phase=3;X.fade();S.clock=E.abs=q.day+1.04;S.taleNight=0;for(const o of men){o.brave=0;o.still=0;o.cp0=null}for(const o of men.filter(o=>o.dead))o.g.visible=false;who('tora').brave=1;const [vx,vz]=at(A0+.03,R+3.4),v=add('velgar',vx,vz);v.job=1;v.g.rotation.y=A0+PI;q.v=v;goal('Поговори с незнакомцем у ворот',{now:1})}
 function guest(){const q=Q;q.phase=4;const v=q.v;let gone=0;noGoal();talk('velgar',()=>{leave();A.next()},{wait:1,stay:1,on(i){if(i>=7&&!gone){gone=1;v.g.visible=false;st.smoke(v.g.position,16,0x15131a,.9,.7);X.sfx('wraith',.3,1.6,.05)}}})}
 function pyreTick(dt){const q=Q;lights();embers(dt);home();for(const o of men)if(o.dead&&o.g.visible)lie(o,dt);if(q.v){const v=q.v;v.g.position.y=H(v.g.position.x,v.g.position.z);if(dist(h,v.g.position.x,v.g.position.z)<16)turn(v,h.x,h.z,dt,3);v.cp=CAST.speaks(v)?{w:.5,ax:[-.15,-.2],az:[-.05,.05],el:[-.35,-.4],tilt:.05,hx:.02,jaw:CAST.jaw(v),soft:1}:null;foeAnim(v,dt,{});if(random()<dt*8)fx.push({o:X.puff(V(q.p[0]+rnd(-1.6,1.6),H(...q.p)+.4,q.p[1]+rnd(-1,1)),0x4a4642,rnd(.3,.7),.35),t:rnd(2,3.4),s:1,mat:1,v:V(rnd(0,.5),rnd(.7,1.4),rnd(-.2,.2))})}
  if(q.f){q.f.position.set(h.x+cos(hero.rotation.y)*-.5+sin(hero.rotation.y)*.35,h.y+1.35,h.z-sin(hero.rotation.y)*-.5+cos(hero.rotation.y)*.35)}
  E.people(dt,q.phase===3?6:0);if(q.phase===3)for(const k of['arne','solveig']){const o=who(k);if(o&&dist(o.g.position,h.x,h.z)<11&&!o.hid){o.hid=1;const s=HOUSES[1],p=loc(s[0]-2,s[1]+5);o.tx=p[0];o.tz=p[1];o.sp=3.6}}}
 function take(){const q=Q;q.phase=1;goal('Подожги костёр');const g=new THREE.Group(),s=solid(new THREE.CylinderGeometry(.025,.035,1,6),std(0x4a3422));g.add(s);const f=st.fire(0,.5,0,.5);scene.remove(f);g.add(f);q.f=st.put(g);X.sfx('breath',.3,1.4,.05);}

 // ---- what the rest of the game asks
 const TICK={16:yardTick,17:cellarTick,18:courtTick,19:pyreTick};
 function tick(dt){t+=dt;S.human=0;E.tick(dt);if(S.down>0||!step||E.film)return;armed(0);TICK[step](dt)}
 function draw(dt){if(step)armed(0);E.draw(dt)}
 function near(){const q=Q;if(!q||E.film||S.choosing)return null;const L=[],add_=(x,z,r,t_,g)=>{const d=hypot(h.x-x,h.z-z);if(d<r)L.push([d,{x,z,r,t:t_,go:g}])},P=o=>[o.g.position.x,o.g.position.z];
  if(step===16){if(q.phase===0)add_(...P(q.u),3.4,'Закрыть Ульфу глаза',eyes);if(q.phase===2)add_(...P(q.u),3.4,'Поднять Ульфа',lift);if(q.phase===3)add_(...FORGE(),3.2,'Положить у наковальни',lay);if(q.phase===4)add_(...q.hp,3.4,'Взять молот Ульфа',hammer)}
  if(step===17){if(q.phase<1.5)add_(...q.p,3.6,q.phase?`Поднимать балку: ${Math.round(q.pull.v*100)}%`:'Поднять балку',heave);if(q.phase===2&&(!E.talking||t-(q.vt||0)>7))for(const o of men)if(wants(o))add_(...P(o),3.9,`Подойти: ${o.n}`,()=>visit(o.id))}
  if(step===18&&q.phase===0)add_(...P(q.g),5.4,'Подняться к Гуннару',choke);
  if(step===19){if(q.phase===0)add_(...q.t,3,'Взять факел',take);if(q.phase===1)add_(...q.p,5.4,'Поднести огонь',burn);if(q.phase===2&&q.T>15)add_(...q.p,6.5,'Ждать рассвета',()=>st.finish(q.fire));if(q.phase===3)add_(...P(q.v),4.4,'Говорить с незнакомцем',guest)}
  L.sort((a,b)=>a[0]-b[0]);return L[0]?L[0][1]:null}
 function text(){const q=Q,b=(a,d='')=>`<b>${a}</b><span>${d}</span>`;if(!q)return b('');if(step===16)return[b('Подойди к Ульфу','Он лежит в воротах'),b('Ульф'),b('Подними Ульфа','Его место у наковальни'),b('Отнеси Ульфа к наковальне'),b('Возьми молот Ульфа','Он лежит на наковальне'),b('Двор чист')][q.phase];
  if(step===17)return q.phase<1.5?b('Найди, кто стучит','Стук идёт из-под родного дома. Подними балку'):q.phase<2?b('Они живы'):q.did.length<2?b('Поговори с теми, кто остался',`Поговорил: ${q.did.length} из 2`):b('Подойди к Торстейну','Он знает, кто открыл ворота');if(step===18)return q.phase?b('Реши судьбу Гуннара','Сольвик ждёт внизу'):b('Поднимись к Гуннару','Он сидит на стене и не убегает');
  return[b('Возьми факел','Костёр сложен на троих'),b('Подожги костёр'),b('Простись с ними',q.T>15?'Подойди к огню и жди рассвета':''),b('Поговори с незнакомцем','Он стоит у ворот'),b('Незнакомец')][q.phase]}
 function where(){const q=Q;if(!q||E.film)return null;const P=o=>[o.g.position.x,o.g.position.z];if(step===16)return q.phase>3?q.hp:q.phase===3?FORGE():P(q.u);if(step===17){if(q.phase<1.5)return q.p;const o=men.find(o=>wants(o));return o?P(o):null}if(step===18)return P(q.g);return q.phase===0?q.t:q.phase===1?q.p:q.v?P(q.v):null}
 function pick(k){const q=Q;if(!q)return;if(step===18&&q.phase===2){const a=q.L[k-1];q.phase=1;judge(a[0])}else if(step===18&&q.phase===3)doom(k)}
 function rise(){S.hp=X.maxHp();S.down=0;go(step);return true}
 function leave(){clean();wallOff();E.gone();step=0;gun(1);armed(1);S.taleNight=0}
 return{start:go,tick,draw,near,rise,q:text,at:where,pick,skip(){E.skip()},cut(){st.cut();E.CAST.hush()},clear(){if(step)leave()},get step(){return step},get film(){return E.film},get bare(){return step>0&&!E.film},get armed(){return false},get Q(){return Q},E,st}}
