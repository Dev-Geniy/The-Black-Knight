// ===== two men of the king who live in the halls of the castle.
// The head of the guard sits in the dungeon at the table with the book of prisoners. When the king comes down he gets up, goes out to the arch and reports: who sits in the cells,
// who has not been questioned yet, how many serve in the eternal guard. When the king leaves, he goes back to his book.
// The royal smith keeps the fire of the forge in the hall of arms: he works the bellows, carries wood from the pile and throws it in, turns the coals with a poker. The king forges himself.
// Both are alive only while the king is near; their things lie in the hall they belong to. Text only: the voices come later
import * as THREE from 'three';
import {Kit,B,C,SP,K,T,D,H,M,planar,mesh,woodTex,woodB,metalTex,metalN,weaveTex,weaveN} from './world.js';
import {zombieModel,foeAnim,dressOne,boneAt,palmAt,indoors,BONE} from './foes.js';
import {foley} from './foley.js';
const {sin,cos,hypot,min,max,abs,PI,atan2,random}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=x=>{x=cl(x);return x*x*(3-2*x)},wr=a=>atan2(sin(a),cos(a)),rnd=(a,b)=>a+random()*(b-a),mix=(a,b,k)=>a+(b-a)*k,UP=V(0,1,0);
// ---- places. The dungeon: the stool, the way round it, the arch; the hall of arms: the hearth, the bellows, the pile of wood
const DY=-4.8,BX=-33.9,SEAT=[BX-.4,-20.36,0],WAY=[[BX+.5,-20.62],[BX+.35,-21.7],[BX+.25,-23.4]],POST=[BX+.25,-24.75,PI];
export const WARDEN=[POST[0],POST[1],2.4];
const FIRE=[-25.75,4.74,0],PUMP=[-26.12,4.5,-H],PILE=[-25.75,3.52,-H],LOGS=[-26.72,3.5];
const word=(n,a,b,c)=>{const q=n%100,d=n%10;return q>10&&q<20?c:d===1?a:d>1&&d<5?b:c},NUM=['ноль','один','двое','трое','четверо','пятеро','шестеро','семеро','восемь'];

export function makeCastlemen(X){const {S,hero,FX,room,dun,arm}=X,h=hero.position;let t=0;
 const mats={wood:M(0xffffff,{vertexColors:true,map:woodTex,normalMap:woodB,roughness:.85,envMapIntensity:.3}),iron:M(0xffffff,{vertexColors:true,map:metalTex,normalMap:metalN,roughness:.42,metalness:.82,envMapIntensity:1}),hide:M(0xffffff,{vertexColors:true,map:weaveTex,normalMap:weaveN,roughness:.9,envMapIntensity:.25})};
 const lay=(k,m,p)=>{const o=mesh(planar(k.geo(),.6),mats[m],0,0,0,p);o.castShadow=o.receiveShadow=true;return o};
 // ---- a man: a body of the people, his clothes of steel or leather hang on the bones
 const man=(kind,s,at,y,tint,home)=>{const o={ready:0,m:null,at:[at[0],at[1]],y,ry:at[2],path:[],parts:null};o.call=()=>{if(!o.asked){o.asked=1;dressOne(kind).then(()=>o.ready=1).catch(e=>{console.warn(e);o.asked=0})}};
  o.build=()=>{const m=o.m=zombieModel(kind,null,false);Object.assign(m,{type:'folk',T:{size:1,hp:1},hp:1,max:1,bar:{visible:false},hit:0,fk:0,fs:0,stun:0,hitCd:1,kv:[0,0],die:0,dead:0,act:null,p:m.g.position,ry:o.ry,floor:1,quiet:1});m.g.scale.setScalar(s);home.add(m.g);if(tint)m.own[1].color.setRGB(...tint);o.set();if(o.dress){o.parts=o.dress(m);m.g.add(o.parts)}};
  o.set=()=>{o.m.g.position.set(o.at[0],y,o.at[1]);o.m.g.rotation.y=o.ry};
  o.turn=(a,dt,v=7)=>{o.ry+=wr(a-o.ry)*min(1,dt*v)};
  // a step along the way: true when he has come
  o.walk=(dt,v)=>{const q=o.path[0];if(!q)return true;const dx=q[0]-o.at[0],dz=q[1]-o.at[1],d=hypot(dx,dz);if(d<.07){o.path.shift();return!o.path.length}o.turn(atan2(dx,dz),dt,9);const s=min(d,v*dt*cl(1.15-abs(wr(atan2(dx,dz)-o.ry))*.8,.15,1));o.at[0]+=dx/d*s;o.at[1]+=dz/d*s;return false};
  o.pose=(dt,cp,at)=>{const m=o.m;m.cp=cp;o.set();indoors(()=>foeAnim(m,dt,{on:true,at}));if(o.parts)for(const p of o.parts.children){boneAt(m,p.bone,p.position);m.g.worldToLocal(p.position);p.position.add(p.off);if(p.lean)p.rotation.x=p.lean(m)}};
  // nobody stands inside him
  o.push=()=>{if(abs(h.y-y)>1.2)return;const dx=h.x-o.at[0],dz=h.z-o.at[1],d=hypot(dx,dz)||.01;if(d<.72){const x=o.at[0]+dx/d*.72,z=o.at[1]+dz/d*.72;if(room.free(x,z,h.y)){h.x=x;h.z=z}}};
  return o};
 const part=(g,k,m,bone,x,y,z,lean)=>{const o=lay(k,m,g);o.bone=bone;o.off=V(x,y,z);o.lean=lean;return o};
 const steel=0x7a8290,dark=0x2e323c,brass=0xa8803a,hide=0x4a2f1e;

 // ============ the head of the guard
 const W=man('p_geir',1.16,SEAT,DY,[.62,.58,.62],dun);let w=0,st='sit',k=1,told='',toldT=-99,sayT=0,wait=0,away=0;
 W.dress=()=>{const g=new THREE.Group();
  // a breastplate over a leather coat, a high collar, one great shoulder of three plates and one of leather, a belt with the keys of the cells, a short sword
  part(g,new Kit().a(new THREE.SphereGeometry(.205,22,14),steel,[0,.01,.045],[0,0,0],[1.03,1.06,.93]).a(B(.024,.31,.02),brass,[0,.02,.238]).a(T(.17,.013,6,26),brass,[0,-.14,.045],[H,0,0],[.98,.92,1]).a(T(.105,.03,7,20),dark,[0,.2,.0],[H,0,0],[1.1,1.0,1]).a(SP(.03,8,6),brass,[0,.12,.236],[0,0,0],[1,1,.5]),'iron',BONE.CHE,0,.05,0);
  {const p=new Kit();for(let i=0;i<3;i++)p.a(new THREE.SphereGeometry(.155-i*.015,14,7,0,PI*2,0,H),i%2?dark:steel,[-i*.028,-i*.05,0],[0,0,.35+i*.2],[1,.82,1.12]);p.a(SP(.02,8,6),brass,[-.02,.1,0]).a(T(.125,.01,5,20),brass,[-.01,.01,0],[H,0,.35],[1,1.1,1]);part(g,p,'iron',BONE.CHE,-.215,.15,0)}
  {const p=new Kit();for(let i=0;i<2;i++)p.a(new THREE.SphereGeometry(.142-i*.012,14,7,0,PI*2,0,H),i?0x3a2418:hide,[i*.03,-i*.05,0],[0,0,-.35-i*.2],[1,.8,1.1]);p.a(SP(.02,8,6),brass,[.02,.085,0]);part(g,p,'hide',BONE.CHE,.215,.15,0)}
  {const p=new Kit().a(T(.165,.026,6,28),0x2a1a12,[0,0,0],[H,0,0],[1.02,.86,1.5]);part(g,p,'hide',BONE.PEL,0,.07,.0)}
  {const p=new Kit().a(B(.07,.06,.02),brass,[0,.005,.155]).a(T(.055,.007,5,20),0x8a8f9c,[-.15,-.06,.075],[0,.7,0]);for(let i=0;i<4;i++){const a=(i-1.5)*.32;p.a(C(.006,.006,.12,6),i%2?0xa88a48:0x8a8f9c,[-.15+sin(a)*.09,-.06-cos(a)*.115,.08+.012*i],[0,.7,a]).a(B(.026,.02,.008),i%2?0xa88a48:0x8a8f9c,[-.14+sin(a)*.13,-.06-cos(a)*.165,.08+.012*i],[0,.7,a])}
   p.a(B(.036,.5,.018),0x3a2a20,[.19,-.22,-.03],[.22,0,.06]).a(B(.13,.022,.03),brass,[.175,.045,.03],[.22,0,.06]).a(C(.014,.014,.11,8),0x2a1a12,[.172,.105,.043],[.22,0,.06]).a(SP(.022,8,6),brass,[.169,.165,.056]);part(g,p,'iron',BONE.PEL,0,.07,0)}
  return g};
 // the quill in his hand while he writes
 const quill=lay(new Kit().a(K(.014,.3,5),0xe8e0d0,[0,.15,0]),'hide',dun);quill.visible=false;quill.castShadow=false;
 const sitting=()=>{const u=(t*.21)%1,wr_=u<.62,q=wr_?sin(t*9)*.035+.10*(u/.62):0;/* he writes a line, stops and thinks */return{w:1,seat:.60,ax:[-.92,-.98+q*.3],ay:[.35,-.35+q],az:[.02,-.02],el:[-.95,-.86],tilt:.16+(wr_?.05:0),ty:0,hx:wr_?.42:.16,jaw:.02,soft:1}};
 const attention={w:1,ax:[.02,-.95],ay:[0,-.75],az:[-.1,.06],el:[-.22,-1.75],tilt:.0,hx:.06,jaw:.02,soft:1};// the fist on the breastplate
 const speaking=()=>{const e=.5+.5*sin(t*1.7),f=max(0,sin(t*.9));return{w:1,ax:[-.12,-.55-.25*f],ay:[.1,-.2],az:[-.22,.22],el:[-.75,-1.05-.25*e*f],tilt:.03+.02*sin(t*1.3),hx:.04+.05*sin(t*2.6),jaw:.05+.13*abs(sin(t*8.3))*abs(sin(t*3.1)),soft:1}};
 const blend=(a,b,k)=>{const o={w:1,soft:1},Z=[0,0];for(const n of['ax','ay','az','el'])o[n]=[0,1].map(i=>mix((a[n]||Z)[i],(b[n]||Z)[i],k));for(const n of['tilt','ty','hx','jaw','seat'])o[n]=mix(a[n]||0,b[n]||0,k);if(o.seat<.01)delete o.seat;return o};
 const STAND={ax:[.04,.04],az:[-.12,.12],el:[-.3,-.3],tilt:.02,hx:.03,jaw:.02};
 // what he has to say, from the cells as they are now
 function report(again){const L=S.cap||[],n=L.length,N=X.caps,left=N-n,ask=L.filter(q=>(S.know[q.t]||0)<3).length,big=L.filter(q=>q.t==='boss'),out=[];
  if(!n)return`«${again?'':'Мой король! '}Все ${N} камер пусты, цепи смазаны, ключи при мне. Приведёшь пленных с боя, запру каждого.${S.thr?` В вечной страже ${S.thr} ${word(S.thr,'воин','воина','воинов')}.`:''}»`;
  out.push(`${again?'':'Мой король! '}В темнице ${n} ${word(n,'заключённый','заключённых','заключённых')} из ${N}: ${count(L)}.`);
  if(big.length)out.push(`${big.length>1?'Великанов держим':'Великана держим'} на двойной цепи.`);
  out.push(ask?`${ask===n?(n>1?'Никто из них':'Он'):`${ask===1?'Один':NUM[ask]?NUM[ask][0].toUpperCase()+NUM[ask].slice(1):ask} из них`} ещё не ${ask===n||ask===1?'рассказал':'рассказали'} всего о своих слабостях, допроси ${ask>1?'их':'его'}.`:'Все слабости их рода мы уже знаем, можно забрать силу или обратить в стражу.');
  if(S.thr)out.push(`В вечной страже ${S.thr} из 8.`);out.push(left?`Свободных камер: ${left}.`:'Мест больше нет: пока камеры полны, новых брать некуда.');return`«${out.join(' ')}»`}
 const count=L=>{const m=new Map();for(const q of L){const a=X.name(q);m.set(a,(m.get(a)||0)+1)}return[...m].map(([a,n])=>n>1?`${a} (${n})`:a).join(', ')};
 function say(again){const s=report(again);told=JSON.stringify([S.cap,S.know,S.thr]);toldT=t;const d=max(5,s.length*.07);sayT=min(d,9);X.tip('Начальник охраны: '+s,d)}
 function warden(dt,here){w-=dt;sayT-=dt;if(!here){/* nobody looks: he is at his book again */if(st!=='sit'&&(away+=dt)>2){st='sit';k=1;W.path=[];W.at=[SEAT[0],SEAT[1]];W.ry=SEAT[2];wait=0}return false}away=0;if(!W.ready)return false;if(!W.m)W.build();
  const d=hypot(h.x-W.at[0],h.z-W.at[1]),low=h.y<-3.2,dp=hypot(h.x-POST[0],h.z-POST[1]);
  // he hears the steps on the stairs
  if(st==='sit'){W.ry=SEAT[2];if(low&&!S.active&&dp<13.5||dp<9){st='rise';w=.95;foley('creak',.25,1.2)}}
  else if(st==='rise'){k=sm(w/.75);W.turn(H*.9*(1-k),dt,5);if(w<=0){st='go';k=0;W.path=WAY.map(q=>q.slice()).concat([[POST[0],POST[1]]])}}
  else if(st==='go'){const near=d<2.1&&W.path.length<3;if(W.walk(dt,2.15)||near){st='post';wait=0}}
  else if(st==='post'){W.turn(d<9?atan2(h.x-W.at[0],h.z-W.at[1]):POST[2],dt,6);
   if(d<6.4&&wait<=0&&X.free()){wait=1;const same=told===JSON.stringify([S.cap,S.know,S.thr])&&t-toldT<150;if(!same){W.sal=1.5;w=.55;st='hail'}}
   if(!low||dp>19||d>9&&t-toldT>22&&toldT>0){away+=dt;st='back';W.path=[...WAY].reverse().map(q=>q.slice()).concat([[SEAT[0]+.42,SEAT[1]-.12]])}}
  else if(st==='hail'){W.turn(atan2(h.x-W.at[0],h.z-W.at[1]),dt,8);if(w<=0){st='post';say()}}
  else if(st==='back'){if(low&&dp<6){st='go';W.path=[[POST[0],POST[1]]]}else if(W.walk(dt,1.35)){st='down';w=.9}}
  else if(st==='down'){k=sm(1-w/.9);W.at[0]+=(SEAT[0]-W.at[0])*min(1,dt*6);W.at[1]+=(SEAT[1]-W.at[1])*min(1,dt*6);W.turn(SEAT[2],dt,6);if(w<=0){st='sit';k=1}}
  W.sal=max(0,(W.sal||0)-dt);let cp;const s=sm(W.sal/.4);
  if(st==='sit'||st==='rise'||st==='down')cp=blend(STAND,sitting(),k);else if(st==='go'||st==='back')cp=null;else{cp=sayT>0?speaking():STAND;if(s>0)cp=blend(cp,attention,s)}
  W.pose(dt,cp,st!=='sit'&&d<12?[h.x,h.y+.2,h.z]:null);if(st!=='sit')W.push();
  quill.visible=st==='sit';if(quill.visible){palmAt(W.m,BONE.HAR,quill.position);quill.position.y-=.02;quill.rotation.set(-.5,0,.45)}
  return true}

 // ============ the royal smith
 const F=man('p_hakon',1.13,FIRE,0,[.78,.66,.6],arm);F.go=0;let job='poke',jt=0,left_=6,heat=1,puff=0,hail=-999,last='wood',inHand=null;
 F.dress=()=>{const g=new THREE.Group();part(g,new Kit().a(T(.115,.02,6,22),0x3a2418,[0,.17,.02],[H,0,0],[1.1,1,1]).a(B(.04,.16,.014),0x3a2418,[-.09,.1,.19],[-.25,0,.35]).a(B(.04,.16,.014),0x3a2418,[.09,.1,.19],[-.25,0,-.35]),'hide',BONE.CHE,0,.05,0);
  // a band round the brow
  part(g,new Kit().a(T(.103,.016,6,26),0x7a1c18,[0,.075,.0],[H,0,0],[.95,1.1,1.6]).a(B(.03,.09,.012),0x7a1c18,[.02,.03,-.115],[.2,0,.3]).a(B(.03,.11,.012),0x5e1412,[-.02,.02,-.115],[.25,0,-.2]),'hide',BONE.HEA,0,.045,0);
  return g};
 // his things: a bellows on a frame by the corner of the hearth, a pile of wood, a poker
 const G=new THREE.Group();arm.add(G);const bel=new THREE.Group(),lidB=new THREE.Group(),bag=new THREE.Group();
 {const a=new Kit(),i=new Kit(),x=-27.02,z=4.55;for(const q of[-1,1])a.a(B(.07,.92,.07),0x3a2418,[x+q*.24,.46,z-.38]).a(B(.07,.92,.07),0x3a2418,[x+q*.24,.46,z+.36]).a(B(.06,.06,.8),0x4a3020,[x+q*.24,.3,z]);a.a(B(.56,.07,.07),0x4a3020,[x,.86,z-.38]).a(B(.56,.07,.07),0x4a3020,[x,.86,z+.36]);
  const board=new THREE.CylinderGeometry(.27,.27,.035,22);a.a(board,0x6a4a2e,[x,.92,z],[0,0,0],[1,1,1.5]);i.a(K(.075,.62,12),0x3a3f4a,[x,.96,z+.62],[H,0,0]).a(T(.07,.014,6,16),brass,[x,.96,z+.42]);lay(a,'wood',G);lay(i,'iron',G);
  // the pile: three rows of split logs
  const p=new Kit();for(let r=0;r<3;r++)for(let j=0;j<4-r;j++){const c=[0x6a4a30,0x7a5638,0x5c3f28][(r+j)%3],zz=LOGS[1]-.36+(j+r*.5)*.235,o=(j*7+r*3)%5*.03;p.a(C(.105,.112,.92,9),c,[LOGS[0]-.05+o,.12+r*.195,zz],[j*.7+r,0,H]).a(C(.096,.096,.012,9),0xc09a68,[LOGS[0]+.415+o,.12+r*.195,zz],[j*.7+r,0,H])}for(const q of[-1,1])p.a(B(.06,.8,.06),0x3a2418,[LOGS[0]-.1,.4,LOGS[1]+q*.55]);lay(p,'wood',G);
  // the part that breathes: a lid on a hinge by the nozzle, a leather bag under it, a handle
  bel.position.set(x,.94,z+.38);G.add(bel);bel.add(bag);bel.add(lidB);lay(new Kit().a(new THREE.CylinderGeometry(.27,.27,.035,22),0x6a4a2e,[0,0,-.38],[0,0,0],[1,1,1.5]).a(B(.05,.05,.62),0x4a3020,[0,.03,-.72]),'wood',lidB);lay(new Kit().a(C(.026,.026,.34,10),0x2e323c,[.0,.03,-1.0],[0,0,H]).a(T(.05,.012,6,14),brass,[0,.05,-.42],[H,0,0]),'iron',lidB);
  const k_=new Kit();for(let j=0;j<5;j++)k_.a(new THREE.CylinderGeometry(.25-(j%2)*.028,.25-((j+1)%2)*.028,.2,20,1,true),j%2?0x3a2016:0x4e2e1e,[0,.1+j*.2,-.38],[0,0,0],[1,1,1.46]);lay(k_,'hide',bag)}
 const poker=lay(new Kit().a(C(.013,.013,1.36,7),0x3a3f4a).a(C(.02,.02,.2,8),0x4a2f1c,[0,-.6,0]).a(T(.032,.008,5,14),0x3a3f4a,[0,-.71,0]).a(C(.011,.006,.13,6),0x8a3a1c,[.045,.64,0],[0,0,-1.1]),'iron',G);
 const REST=[V(-24.42,.03,4.98),V(-24.36,1.36,5.24)],along=(o,a,b,q=.5)=>{o.position.lerpVectors(a,b,q);o.quaternion.setFromUnitVectors(UP,new THREE.Vector3().subVectors(b,a).normalize())};along(poker,...REST);
 // logs that burn: each has its own time. One is in his hands
 const logG=new Kit().a(C(.085,.095,.8,9),0xffffff,[0,0,0]).a(C(.078,.078,.81,9),0xf0c890,[0,0,0]).geo(),logM=()=>new THREE.MeshStandardMaterial({vertexColors:true,color:0x7a5638,roughness:.95,emissive:0xff4a10,emissiveIntensity:0,map:woodTex}),logs=[0,1,2,3].map(i=>{const o=mesh(logG,logM(),0,0,0,G);o.castShadow=false;const q={o,t:99,x:0,z:0,a:0};o.visible=false;return q});
 {for(const [i,x,z,a] of[[0,-26.3,6.5,1.1],[1,-25.7,6.35,2.2]]){const q=logs[i];Object.assign(q,{t:9+i*12,x,z,a});q.o.visible=true}}
 const next=n=>{job=n;jt=0;left_=n==='poke'?rnd(5,8):n==='pump'?rnd(7,11):n==='wood'?1:rnd(2.5,4);const p=n==='pump'?PUMP:n==='wood'?PILE:FIRE;F.path=hypot(F.at[0]-p[0],F.at[1]-p[1])>.12?[[p[0],p[1]]]:[];F.go=p[2]};
 const choose=()=>{if(S.mini)return next(job==='pump'?'poke':'pump');const L=['poke','pump','wood','wipe'].filter(n=>n!==job&&n!==last);last=job;next(logs.filter(q=>q.t<34).length<2&&job!=='wood'?'wood':L[random()*L.length|0])};
 const spit=(x,y,z,n,v=2)=>FX.sparks(V(x,y,z),n,[2.6,1.2,.3],v,.045,.6),ear=(k_,v,r=1)=>{const d=hypot(h.x-F.at[0],h.z-F.at[1]);foley(k_,v*cl(1.15-d/16),r)};
 function smith(dt,here){// the fire lives without him too
  heat+=((job==='pump'&&here?1.0+puff*.55:1)-heat)*min(1,dt*4);room.heat=heat;
  for(const q of logs){if(!q.o.visible||q===inHand||q.fly>0)continue;q.t+=dt;const b=cl(q.t/7),e=cl((q.t-30)/9);q.o.material.color.setRGB(mix(.48,.05,b),mix(.34,.035,b),mix(.22,.03,b));q.o.material.emissiveIntensity=.75*b*(1-e)*(.8+.2*sin(t*7+q.x*9))*heat;q.o.scale.set(1-.5*e,1-.25*e,1-.5*e);q.o.position.set(q.x,1.26-.16*e,q.z);q.o.rotation.set(H,0,q.a);if(q.t>39)q.o.visible=false}
  if(!here||!F.ready)return false;if(!F.m)F.build();jt+=dt;const d=hypot(h.x-F.at[0],h.z-F.at[1]);let cp=null,at=null;puff=max(0,puff-dt*1.6);let lid=.30+.03*sin(t*1.1),held=false;
  if(S.mini&&job!=='pump'&&job!=='poke'&&!inHand)next('pump');
  if(!F.walk(dt,S.mini?2:1.45)){jt=0;if(inHand)cp={w:1,ax:[-.62,-.62],ay:[.3,-.3],az:[0,0],el:[-1.0,-1.0],tilt:-.04,hx:.05,soft:1}}
  else{F.turn(F.go,dt,8);const face=abs(wr(F.go-F.ry))<.25;if(!face)jt=0;
   if(job==='poke'){held=face;const u=t*1.9,gx=F.at[0]+.02,ph=(jt*.55)%1,tx=-25.75+.62*sin(jt*.8),tz=6.35+.32*sin(jt*1.9),push=.13*sin(u);
     if(face){const a=V(gx+.02,1.36+.05*sin(u*.5),F.at[1]+.36+push*.5),b=V(tx,1.24+.05*max(0,sin(u)),tz+push);const D_=V().subVectors(b,a).normalize(),e=a.clone().addScaledVector(D_,1.36);along(poker,a.clone().addScaledVector(D_,-.12),e);const g=a.clone().addScaledVector(D_,.10);cp={w:sm(jt/.5),ax:[-.8,-.8],el:[-.6,-.6],grab:{x:g.x,y:g.y,z:g.z},gw:sm(jt/.4),tilt:.2+.06*sin(u),hx:.24,soft:1};
      if((F.beat=(F.beat||0)-dt)<=0){F.beat=rnd(.9,1.7);spit(e.x,1.3,e.z,4,1.6);ear(random()<.5?'chip':'drag',.22,rnd(.8,1.1));puff=max(puff,.35)}}
     if(jt>left_)choose()}
   else if(job==='pump'){const u=(jt*.62)%1,q=u<.58?sm(u/.58):1-sm((u-.58)/.42);/* a slow pull up, a firm push down */lid=mix(.10,.62,q);if(face){const y=.94+.03+sin(lid)*1.0*1;const hy=.97+sin(lid)*.99,hz=4.93-cos(lid)*.99;cp={w:sm(jt/.5),ax:[-.8,-.8],el:[-.6,-.6],grab:{x:-26.86,y:min(1.62,hy),z:hz},gw:sm(jt/.4),tilt:.26-.16*q,hx:.14,soft:1};if(u>.58&&!F.blow){F.blow=1;puff=1;ear('breath',.35,.55);ear('flame',.3,rnd(.9,1.1));spit(-26.1,1.3,6.2,5,1.8)}if(u<.5)F.blow=0}if(jt>left_)choose()}
   else if(job==='wood'){if(!inHand){// he bends to the pile and takes a log
      const q=sm(jt/.75),r=sm((jt-.95)/.7);cp={w:1,ax:[-.9,-.9],el:[-.45,-.45],grab:{x:mix(-26.3,-26.18,r),y:mix(mix(.95,.62,q),1.16,r),z:3.5},gw:sm(jt/.5),tilt:.72*q*(1-r)+.03,hx:.3*(1-r),soft:1,y:-.12*q*(1-r)};
      if(jt>.95){inHand=logs.reduce((a,b)=>!b.o.visible?b:a.o.visible&&b.t>a.t?b:a);inHand.o.visible=true;inHand.o.scale.set(1,1,1);inHand.t=0;inHand.o.material.color.setRGB(.48,.34,.22);inHand.o.material.emissiveIntensity=0;ear('st_wood',.4,.8)}}
     else if(jt>1.75){F.path=[[FIRE[0],FIRE[1]]];F.go=0;job='throw';jt=0}
     else{const r=sm((jt-.95)/.7);cp={w:1,ax:[-.75,-.75],ay:[.3,-.3],az:[0,0],el:[-.95,-.95],tilt:.7*(1-r),hx:.2*(1-r),soft:1}}}
   else if(job==='throw'){const u=jt/.62;if(inHand&&face){cp={w:1,ax:[mix(-.62,-1.35,sm(u)),mix(-.62,-1.35,sm(u))],ay:[.2,-.2],az:[0,0],el:[mix(-1,-.25,sm(u)),mix(-1,-.25,sm(u))],tilt:mix(-.08,.3,sm(u)),hx:.1,soft:1};if(u>=.72){const q=inHand;q.fly=.42;q.from=q.o.position.clone();q.x=-25.85+rnd(-.5,.5);q.z=6.45+rnd(-.25,.3);q.a=rnd(.7,2.4);q.t=0;inHand=null}}else if(jt>1.5)choose()}
   else{// he wipes his brow and looks how the king is doing
     const q=sm(jt/.5)*(1-sm((jt-1.7)/.5));cp={w:1,ax:[-.12,mix(-.1,-2.05,q)],ay:[0,-.55*q],az:[-.18,.12],el:[-.4,mix(-.4,-1.75,q)],tilt:.02,hx:.04,soft:1};if(jt>left_)choose()}}
  for(const q of logs)if(q.fly>0){q.fly-=dt;const u=1-max(0,q.fly)/.42;q.o.position.lerpVectors(q.from,V(q.x,1.3,q.z),u);q.o.position.y+=.35*4*u*(1-u);q.o.rotation.set(H*u,0,H+u*(q.a-H));if(q.fly<=0){spit(q.x,1.35,q.z,14,3);ear('ember',.5);ear('st_wood',.45,.7);puff=1.2}}
  if(d<5.5&&(job==='wipe'||jt<.6&&!held)||d<2)at=[h.x,h.y+.2,h.z];F.pose(dt,cp,at);F.push();
  if(inHand){const a=palmAt(F.m,BONE.HAL,V()),b=palmAt(F.m,BONE.HAR,V());inHand.o.position.lerpVectors(a,b,.5);inHand.o.position.y+=.03;const s=V().subVectors(b,a);inHand.o.quaternion.setFromUnitVectors(UP,s.lengthSq()>.001?s.normalize():V(1,0,0))}
  if(!held)along(poker,...REST);
  F.lid=(F.lid??.3)+(lid-(F.lid??.3))*min(1,dt*14);lidB.rotation.x=F.lid;bag.scale.set(1,max(.03,sin(F.lid)*.40),1);bag.rotation.x=F.lid*.5;
  if(!S.mini&&d<4.2&&t-hail>240&&X.free()&&h.z>1.5){hail=t;X.tip(`Королевский кузнец: ${X.home()?'«Огонь держу день и ночь, мой король. Скажи слово, и горн готов.»':S.scrap>=X.need?'«Горн горячий, мой король. Становись к наковальне, а огонь я удержу.»':'«Жар есть, мой король, а ковать не из чего. Принеси обломков с поля.»'}`,5)}
  return true}

 const list=[];
 return{WARDEN,
  // z: the hall the king is in
  step(dt,z){t+=dt;list.length=0;/* they are dressed when the king is on his way to them */if(z!=='cave'&&z!=='war')F.call();if(z==='steps'||z==='dun')W.call();if(warden(dt,z==='dun'))list.push(W.m);if(smith(dt,z==='arm'||z==='hall'&&h.x<-4.5))list.push(F.m)},
  list:()=>list,
  near:()=>h.y<-3.2&&st==='post'&&hypot(h.x-W.at[0],h.z-W.at[1])<WARDEN[2],
  again(){if(st==='post'){W.sal=.7;say(true)}},
  get st(){return[st,job,W.at,F.at,heat]}}}
