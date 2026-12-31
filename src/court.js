// ===== the yard of the castle: the barracks with the commander who hires men, two places for siege catapults, four more on the terrace of the castle, all of them built for gold.
// The ninjas who serve them live in the barracks: before a wave they run out to their places, up the steps to the terrace too, and when it is over they run back, and what the king can do under the stairs. One unit is one metre, the castle stands in the middle
import * as THREE from 'three';import {thru} from './thru.js';
import {Kit,B,C,SP,K,T,O,D,H,M,basic,planar,mesh,yard,PROPS,woodTex,woodB,metalTex,metalN,stoneTex,stoneN,flameM} from './world.js';
import {CASTLE} from './keep.js';
import {zombieModel,foeAnim,dressOne,boneAt,BONE} from './foes.js';
const {sin,cos,hypot,min,max,abs,PI,atan2,random}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=x=>{x=cl(x);return x*x*(3-2*x)},wr=a=>atan2(sin(a),cos(a));
// ---- places
export const BAR=[-17.4,-17.4,PI/4],YCAT=[[17.4,-17.4],[-17.4,17.4]],DUN=[CASTLE.SX,-4.35],AMMO=[CASTLE.SX,-1.55];
const loc=(x,z,[cx,cz,r]=BAR)=>[cx+x*cos(r)+z*sin(r),cz-x*sin(r)+z*cos(r)];
const CAP=loc(1.75,2.7),OUT=loc(0,2.5);
// the four of the castle: x, z, where each one looks
const TOP=[[0,10.05,0],[9.75,3.4,PI/2],[0,-8.85,PI],[-9.75,3.4,-PI/2]];
for(const x of[-1.65,0,1.65]){const [a,b]=loc(x,0);PROPS.push({x:a,z:b,r:1.6})}PROPS.push({x:CAP[0],z:CAP[1],r:.4});
const plot=YCAT.map(([x,z])=>{const q={x,z,r:-9};PROPS.push(q);return q});
const COST=[450,750,1250],TCOST=[400,650,1050],RUNV=6.2,NAMES=['Катапульта','Тяжёлая катапульта','Огненный град'],SAY=['огненный камень через стену','камень тяжелее, взрыв шире','три камня за один залп'],TSAY=['камни летят с крыши во все стороны','камень тяжелее, взрыв шире','самый тяжёлый камень и самый широкий взрыв'];
const POW=[{n:130,r:3.4,s:2.1,shots:1},{n:290,r:4.2,s:2.7,shots:1},{n:210,r:3.9,s:2.3,shots:3}],RATE=5.2,NEAR=19,FAR=74;
const woodM=thru(M(0xffffff,{vertexColors:true,map:woodTex,normalMap:woodB,roughness:.85,envMapIntensity:.3})),ironM=thru(M(0xffffff,{vertexColors:true,map:metalTex,normalMap:metalN,roughness:.45,metalness:.8,envMapIntensity:1})),stoneM=thru(M(0xffffff,{vertexColors:true,map:stoneTex,normalMap:stoneN,roughness:.9,envMapIntensity:.4})),hotM=basic(new THREE.Color(2.4,.62,.14));
const wallM=thru(M(0xffffff,{vertexColors:true,map:stoneTex,normalMap:stoneN,roughness:.95,envMapIntensity:.6}));wallM.color.setRGB(2.1,2.05,2);
const lay=(k,m,p)=>{const o=mesh(planar(k.geo(),.6),m,0,0,0,p);o.castShadow=o.receiveShadow=true;return o};
// ---- a catapult in the manner of the castle: black iron, a dragon at the brow, gold where the castle has gold
const LOOK=lv=>lv<2?{w:0x6a4a2e,i:0x5a606c,g:0x8a7040}:lv<4?{w:0x54382a,i:0x4a4e5a,g:0xa87c3a}:{w:0x33221c,i:0x33363f,g:0xd2a044};
function build(lv){const g=new THREE.Group(),L=LOOK(lv),w=new Kit(),i=new Kit(),e=new Kit(),turn=new THREE.Group(),arm=new THREE.Group();g.add(turn);turn.add(arm);
 const base=new Kit().a(C(.98,1.06,.14,24),0x6a6e78,[0,.07,0]);lay(base,stoneM,g);i.a(T(.86,.045,6,30),L.g,[0,.17,0],[H,0,0]).a(C(.8,.84,.08,22),L.i,[0,.18,0]);
 for(const s of[-1,1]){w.a(B(.17,.24,1.9),L.w,[s*.52,.36,0]).a(B(.15,1.25,.2),L.w,[s*.52,1.0,.3]).a(B(.11,1.18,.13),L.w,[s*.52,.88,-.14],[.72,0,0]).a(B(.1,.8,.12),L.w,[s*.52,.72,.62],[-.66,0,0]);
  for(const z of[-.8,-.05,.8])i.a(B(.21,.28,.09),L.i,[s*.52,.36,z]);i.a(B(.19,.1,.26),L.g,[s*.52,1.55,.3]).a(C(.13,.13,.12,14),L.g,[s*.66,.62,.3],[0,0,H]).a(K(.07,.34,5),L.i,[s*.52,1.77,.3]).a(K(.06,.3,5),L.i,[s*.52,.4,1.08],[H,0,0])}
 w.a(B(1.2,.17,.2),L.w,[0,1.42,.36]).a(B(1.1,.15,.17),L.w,[0,.34,-.78]).a(B(1.1,.15,.17),L.w,[0,.34,.78]);i.a(C(.13,.13,.62,12),0x6a2018,[0,1.42,.24],[0,0,H]);
 // the twisted rope that throws, the windlass behind
 for(let j=0;j<7;j++)w.a(T(.14,.032,5,12),j%2?0xb09468:0x8a7048,[-.3+j*.1,.62,.3],[0,H,.2]);w.a(C(.085,.085,1.0,10),L.w,[0,.52,-.72],[0,0,H]);for(const s of[-1,1])for(let j=0;j<2;j++)w.a(B(.045,.62,.05),0x7a5a3a,[s*.68,.52,-.72],[j*H+.4,0,0]);
 // the head of a dragon at the brow
 i.a(SP(.17,10,8),L.i,[0,1.62,.42],[0,0,0],[.8,.8,1.1]).a(K(.12,.42,6),L.i,[0,1.58,.66],[H+.12,0,0],[.8,1,.6]);for(const s of[-1,1]){i.a(K(.045,.42,5),L.g,[s*.12,1.82,.3],[-.75,0,-s*.3]);e.a(SP(.034,6,5),0xffffff,[s*.09,1.68,.54])}
 e.a(B(.05,.05,1.2),0xffffff,[.63,.36,0]).a(B(.05,.05,1.2),0xffffff,[-.63,.36,0]);
 lay(w,woodM,turn);lay(i,ironM,turn);const E=mesh(e.geo(),hotM,0,0,0,turn);E.castShadow=false;
 // the arm turns about the rope
 const aw=new Kit().a(B(.13,.15,1.5),0x7a5636,[0,0,-.68]),ai=new Kit().a(B(.16,.18,.1),L.i,[0,0,-.35]).a(B(.16,.18,.1),L.i,[0,0,-.95]).a(C(.27,.14,.17,12,1),L.i,[0,.06,-1.5]).a(T(.27,.03,5,18),L.g,[0,.14,-1.5],[H,0,0]);lay(aw,woodM,arm);lay(ai,ironM,arm);arm.position.set(0,.62,.3);
 const rock=new THREE.Group();rock.position.set(0,.27,-1.5);arm.add(rock);mesh(new Kit().a(D(.21),0x2a1512).geo(),stoneM,0,0,0,rock);const q=mesh(new THREE.IcosahedronGeometry(.222,0),hotM,0,0,0,rock);q.rotation.set(.5,.3,.2);q.scale.setScalar(.93);
 return{g,turn,arm,rock}}
// ---- the barracks
const flags=[],leaf=new THREE.Group();let ajar=0;
{const g=new THREE.Group();g.position.set(BAR[0],0,BAR[1]);g.rotation.y=BAR[2];yard.add(g);const w=new Kit(),s=new Kit(),i=new Kit(),e=new Kit(),wd=0x6a4a30,dk=0x3e2a1e,st=0x767a86;
 s.a(B(5.1,.42,3.2),st,[0,.21,0]);for(let j=0;j<5;j++)s.a(B(.5,.3,.3),0x8a8e98,[-2.3+j*1.15,.36,1.55],[0,j*.2,0]);w.a(B(4.7,2.1,2.8),0x7e5c3c,[0,1.45,0]);
 for(const x of[-2.35,-.75,.75,2.35])for(const z of[-1.42,1.42])w.a(B(.2,2.2,.18),dk,[x,1.45,z]);for(const y of[.5,2.46])for(const z of[-1.44,1.44])w.a(B(4.95,.18,.16),dk,[0,y,z]);for(const x of[-1.55,1.55])for(const q of[-1,1])w.a(B(.1,1.5,.08),dk,[x+q*.02,1.05,1.45],[0,0,q*.72]);
 // a steep roof of dark shingles with a dragon at each end of the ridge
 for(const q of[-1,1])for(let j=0;j<5;j++)w.a(B(5.5,.1,.62),j%2?0x4a2422:0x3c1e1e,[0,2.62+j*.33+.02*j,q*(1.68-j*.36)],[q*.74,0,0]);w.a(B(5.7,.16,.2),dk,[0,4.2,0]);for(const x of[-1,1]){for(let j=0;j<5;j++)w.a(B(.12,.36,2.7-j*.56),0x6e5036,[x*2.32,2.66+j*.32,0]);w.a(B(.1,.7,.16),dk,[x*2.85,4.45,0],[0,0,-x*.5]);i.a(K(.1,.4,5),0xc8963c,[x*3.05,4.82,0],[0,0,-x*.8])}
 // the door that opens, two warm windows, a lamp, shields
 {const o=mesh(new THREE.PlaneGeometry(1.15,1.75),basic(0x120a07),0,1.28,1.415,g);o.castShadow=false}for(const x of[-.66,.66])w.a(B(.16,1.95,.2),dk,[x,1.36,1.5]);w.a(B(1.55,.18,.24),dk,[0,2.3,1.5]);{const a=new Kit().a(B(1.13,1.74,.07),0x3a241a,[.575,0,0]),b=new Kit();for(let j=0;j<4;j++)a.a(B(.02,1.7,.076),0x20130d,[.23+j*.23,0,0]);for(const y of[-.48,.52])b.a(B(1.08,.09,.09),0x5a606c,[.56,y,0]);b.a(T(.09,.02,5,12),0xc8963c,[.95,.02,.06]);leaf.position.set(-.575,1.28,1.475);g.add(leaf);lay(a,woodM,leaf);lay(b,ironM,leaf)}s.a(B(1.5,.2,.5),0x8a8e98,[0,.1,1.8]);
 for(const x of[-1.55,1.55]){e.a(B(.52,.46,.05),0xffffff,[x,1.75,1.43]);w.a(B(.66,.08,.1),dk,[x,2.02,1.47]).a(B(.66,.08,.1),dk,[x,1.48,1.47]).a(B(.06,.5,.08),dk,[x,1.75,1.47])}
 for(const [x,c] of[[-2.35,0x8a1a1c],[2.35,0x2a3450]]){w.a(C(.34,.34,.07,16),c,[x,1.3,1.56],[H,0,0]);i.a(T(.34,.035,6,18),0x7c8290,[x,1.3,1.6]).a(SP(.1,8,6),0xc8963c,[x,1.3,1.61])}
 // a rack with swords and spears at the side
 w.a(B(1.5,.09,.1),wd,[-2.0,1.05,2.35]).a(B(1.5,.09,.1),wd,[-2.0,.36,2.35]);for(const x of[-2.72,-1.28])w.a(B(.1,1.25,.32),wd,[x,.62,2.35]);for(let j=0;j<5;j++){const x=-2.55+j*.27;if(j%2)w.a(C(.022,.022,1.9,6),0x8a6a44,[x,.98,2.28],[.12,0,0]),i.a(K(.05,.3,4),0xaab0bc,[x,2.05,2.41],[.12,0,0]);else i.a(B(.065,1.05,.022),0xaab0bc,[x,.9,2.28],[.1,0,0]).a(B(.2,.045,.05),0xc8963c,[x,.44,2.24])}
 lay(s,stoneM,g);lay(w,woodM,g);lay(i,ironM,g);const E=mesh(e.geo(),basic(new THREE.Color(1.7,.95,.38)),0,0,0,g);E.castShadow=false}
// ---- two round floors for the big ones, an iron ring and four stones around while they stand empty
const sign=YCAT.map(([x,z])=>{const s=new Kit().a(C(1.95,2.05,.1,32),0x767a86,[x,.05,z]),i=new Kit().a(T(1.72,.05,6,40),0x4a4e5a,[x,.11,z],[H,0,0]).a(T(1.2,.03,6,34),0xa87c3a,[x,.11,z],[H,0,0]);for(let j=0;j<8;j++){const a=j*PI/4;i.a(B(.1,.03,.5),0xa87c3a,[x+sin(a)*1.45,.11,z+cos(a)*1.45],[0,a,0])}lay(s,stoneM,yard);lay(i,ironM,yard);
 const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=atan2(-x,-z);yard.add(g);const w=new Kit();for(let j=0;j<4;j++){const a=j*H+PI/4;w.a(C(.07,.09,.8,7),0x6a4a2e,[sin(a)*1.6,.45,cos(a)*1.6])}for(let j=0;j<3;j++)w.a(B(.24,.24,1.7),0x7a5636,[-.3+j*.3,.22,-.2]);w.a(B(1.3,.2,.2),0x6a4a2e,[0,.44,-.7]);lay(w,woodM,g);const st=new Kit();for(let j=0;j<5;j++)st.a(D(.22),j%2?0x5a5e68:0x4a4c54,[.75+(j%2)*.26,.24+(j>3?.3:0),.35+(j%3)*.3],[j,j*2,0]);lay(st,stoneM,g);return g});

const man0=()=>({st:'in',x:0,y:0,z:0,ry:0,up:false,hy:0,t:0});
export function makeCourt(X){const {S,scene,FX,hero}=X,cats=[],h=hero.position;/* the same yard on the island: {at:[x,y,z], lv: the castle, cats: the big ones, held: the dead have it} */let isle=null;let man=null,at='',mark=null,on=-1;
 for(const [x,z,ry] of TOP)cats.push({top:1,x,z,ry,yaw:ry,t:9,cd:random()*2,g:null,look:-1,s:.9,id:{},m:man0()});for(const [x,z] of YCAT)cats.push({x,z,ry:atan2(x,z),yaw:atan2(x,z),t:9,cd:1,g:null,look:-1,s:1.35,id:{},m:man0()});
 const keep=()=>isle?isle.lv:X.castle(),lvl=(c,i)=>c.top?keep()>1?(isle?isle.tops:S.tops||[])[i]||0:0:(isle?isle.cats:S.cats||[])[i-4]||0,live=()=>S.started&&!S.isle&&!S.inMenu;
 // ---- models follow what is built
 const STEP=1.2;function dress(){cats.forEach((c,i)=>{const lv=live()||isle?lvl(c,i):0,k=!lv?0:lv<2?1:lv<3?2:4,base=c.top&&(live()||isle)&&keep()>1;
   // a round of masonry lifts a catapult of the castle above the battlements; it is there before the catapult is, with an iron ring that shows the place
   if(c.top&&!!c.base!==!!base){if(base){const o=c.base=new THREE.Group();o.position.set(c.x,CASTLE.Y+STEP,c.z);const q=new Kit().a(C(1.12,1.2,STEP/c.s-.1,24),0xffffff,[0,-STEP/c.s/2-.05,0]).a(C(1.24,1.24,.1,24),0xd8d8e0,[0,-.05,0]);if(i){/* three of them stand on the wall itself, half over the yard, on a corbel: the way behind the battlements stays free */q.a(C(1.2,.7,.75,24),0xffffff,[0,-STEP/c.s-.375,0]).a(C(.7,.2,.6,20),0xe4e4ea,[0,-STEP/c.s-1.05,0]).a(T(1.17,.06,6,28),0xd8d8e0,[0,-STEP/c.s,0],[H,0,0])}lay(q,wallM,o);const r=new Kit().a(T(.95,.045,6,36),0x4a4e5a,[0,.02,0],[H,0,0]).a(T(.6,.03,6,30),0xa87c3a,[0,.02,0],[H,0,0]);for(let j=0;j<6;j++)r.a(B(.08,.03,.34),0xa87c3a,[sin(j*PI/3)*.78,.02,cos(j*PI/3)*.78],[0,j*PI/3,0]);lay(r,ironM,o);o.scale.setScalar(c.s);yard.add(o)}else{yard.remove(c.base);c.base=null}}
   if(c.look===k)return;c.look=k;if(c.g)yard.remove(c.g.g);c.g=null;if(k){c.g=build(k);c.g.g.position.set(c.x,c.top?CASTLE.Y+STEP:.1,c.z);c.g.g.scale.setScalar(c.s*(c.top?1:1+(lv-1)*.08));yard.add(c.g.g)}if(!c.top){sign[i-4].visible=!k;plot[i-4].r=k?1.55:-9}})}
 const span=c=>c.top?1.95:PI,flat=(c,x,z)=>hypot(x-c.x,z-c.z),mouth=c=>{c.g.turn.updateWorldMatrix(true,true);return c.g.rock.getWorldPosition(V())};
 const power=(c,i)=>{const lv=lvl(c,i);if(c.top){const q=X.castle();return{n:(16+q*14)*1.35*(1.4+X.rank()*.16)*(1+.5*X.egg())*[.85,1.2,1.65][lv-1],r:2.7+q*.12+(lv-1)*.25,s:1.5+min(6,q)*.07+(lv-1)*.12,shots:1}}const p=POW[lv-1];return{...p,n:p.n*(1+X.rank()*.14)*X.mul()}};
 // one shot at a living target, or at a point on the ground
 function shoot(c,i,to,own){const P=power(c,i),a=mouth(c),n=P.n*(own?1.5:1);c.t=0;c.cd=c.top?3.5+random()*.3:RATE;X.gs('siege',a,c.top?.2:.34,c.top?.8:.6,.12);FX.flash(a,V(0,1,0),.9,[2.4,.8,.2]);FX.smoke(a,V(0,1,0),3,.6);
  for(let j=0;j<P.shots;j++){const f=j?((q,b)=>()=>q.copy(to()).add(b))(V(),V((random()-.5)*7,0,(random()-.5)*7)):to,d=a.distanceTo(f());FX.shoot('fire',{a:a.clone(),to:f,arc:3+d*.2,s:P.s*(j?.8:1),speed:23+j*2.5,hit:q=>{const g=X.ground(q.x,q.z),p=V(q.x,max(g+.3,min(q.y,g+4)),q.z);FX.blast(p,P.r*.62,[2.5,.85,.2]);X.ring(V(q.x,g+.1,q.z),P.r,0xff8a30);X.burnt(V(q.x,g,q.z),P.r*.5);X.gs('blast',p,.32,.75+random()*.15,.08);if(X.far(p)<18)S.shake=max(S.shake,.16);
    for(const z of X.foes())if(!z.dead){const D=hypot(z.g.position.x-q.x,z.g.position.z-q.z);if(D<=P.r){z.burn=3;z.burnD=max(z.burnD||0,n*.07);X.hurt(z,n*(D<P.r*.45?1:.62))}}}})}}
 function target(c,i){let b=null,bs=1e9;const near=c.top?0:NEAR,far=c.top?46+X.castle():FAR;for(const z of X.foes()){if(z.dead||z.type==='gold'||!c.top&&z.alt)continue;const p=z.g.position,d=flat(c,p.x,p.z);if(d<near||d>far||abs(wr(atan2(p.x-c.x,p.z-c.z)-c.ry))>span(c))continue;const s=d-(z.type==='boss'?14:0)+(c.top?abs(wr(atan2(p.x-c.x,p.z-c.z)-c.ry))*9:0);if(s<bs){bs=s;b=z}}return b}
 // ---- the king himself behind the catapult: he looks where to throw, the lower he looks the nearer it falls
 const point=c=>{const y=S.camYaw,d=cl(66*(1-(S.camPitch-.12)/.98)+13,c.top?13:NEAR,FAR),x=c.x+sin(y)*d,z=c.z+cos(y)*d;return V(x,X.ground(x,z)+.4,z)};
 function take(i){if(!X.can())return;const c=cats[i];if(!c.g)return;man=c;on=i;S.cat=i;X.say('Наведи взглядом: выше значит дальше');X.fresh()}
 function leave(){if(!man)return;man=null;on=-1;S.cat=-1;if(mark)mark.visible=false;X.fresh()}
 const ready=c=>c.cd<=0&&c.t>1.2;
 function fire(){const c=man;if(!c||!ready(c)||!X.can())return;const p=point(c);if(abs(wr(S.camYaw-c.ry))>span(c)){X.say('Туда не достать: мешает замок');return}c.yaw=S.camYaw;if(X.guest())X.rpc('catGo',on,+p.x.toFixed(1),+p.z.toFixed(1));else X.news(['cat',on,+p.x.toFixed(1),+p.z.toFixed(1)]);shoot(c,on,()=>p,true);c.cd*=.75;X.fresh()}
 function buy(k){k|=0;if(X.guest())return X.can()&&X.rpc('catBuy',k);if(k<0||k>5||!X.can())return;/* 0 and 1 stand in the yard, 2 to 5 on the terrace */const up=k>1,L=up?S.tops:S.cats,j=up?k-2:k,lv=L[j];if(lv>2||up&&X.castle()<2)return;const c=(up?TCOST:COST)[lv];if(S.gold<c)return X.bad();S.gold-=c;L[j]++;dress();const [x,z]=up?TOP[j]:YCAT[k];X.built(x,z,up?CASTLE.Y+STEP:0);X.news0(`${NAMES[lv]}${up?' на крыше':''}: ${lv?'улучшена':'построена'}`);X.fresh();X.save()}
 // a shot of somebody else
 function other(i,x,z){i|=0;x=+x;z=+z;const c=cats[i];if(!c||!c.g||!isFinite(x)||!isFinite(z)||c.t<1.5)return;const d=flat(c,x,z);if(d>FAR+2||d<8)return;c.yaw=atan2(x-c.x,z-c.z);const p=V(x,X.ground(x,z)+.4,z);shoot(c,i,()=>p,true)}
 // ---- the ninjas of the catapults: one to each. In before the wave, out of the door when it is near, by the gates, round the castle and up the steps, and back when the field is clean.
 // in, wait: inside; go: on his way out; hop: up on the masonry; on: at his place; back, home: down and away
 const DOOR=loc(0,1.25),YARD_=loc(0,2.7);
 function post(c){const s=c.s*(c.top?.86:1);if(man===c){/* the king has taken it himself: he waits aside */const a=c.ry+(c.top?2.35:2.5),r=c.top?1.9:2.5;return[c.x+sin(a)*r,c.z+cos(a)*r]}return[c.x+(-1.05*cos(c.yaw)-.62*sin(c.yaw))*s,c.z+(1.05*sin(c.yaw)-.62*cos(c.yaw))*s]}
 const edge=c=>[c.x-sin(c.ry)*1.75,c.z-cos(c.ry)*1.75],feet=c=>c.top?CASTLE.Y+STEP:.1;
 // one step on foot to x,z (tup: up on the terrace). True when he is there
 function foot(m,x,z,tup,v,dt,near=.28){const N=X.nav();if(hypot(x-m.x,z-m.z)<near&&m.up===tup)return true;const k=(m.up?1:0)+(tup?2:0);
  if((m.wt=(m.wt||0)-dt)<=0||!m.q||m.k!==k||hypot(m.q[0]-m.x,m.q[1]-m.z)<.3){m.wt=.2+random()*.08;m.k=k;const q=N.way(m.x,m.z,m.up,x,z,tup);m.q=[q[0],q[1]]}
  const dx=m.q[0]-m.x,dz=m.q[1]-m.z,d=hypot(dx,dz);if(d>.001){const s=min(d,v*dt);m.x+=dx/d*s;m.z+=dz/d*s;m.ry+=wr(atan2(dx,dz)-m.ry)*min(1,dt*10)}
  if(!m.up&&X.guns)for(const p of X.guns()){if(p.slot)continue;const a=m.x-p.x,b=m.z-p.z,q=hypot(a,b)||.01;if(q<.95){m.x=p.x+a/q*.95;m.z=p.z+b/q*.95}}
  const y=N.floor(m.x,m.z,.3);if(m.up){if(y!==null&&abs(y-m.hy)<1.2){m.hy=y;if(y<.06&&!tup){m.up=false;m.hy=0;m.q=null}}else if(m.hy<1.2){m.up=false;m.hy=0}}else if(y!==null&&y<.75&&tup){m.up=true;m.hy=y}
  m.y=m.up?m.hy:0;return false}
 function crew(dt){const call=S.active||!S.wave&&S.next>0&&S.next<9&&!X.holding()||S.next>0&&S.next<9&&!X.holding();let near=0,k=0;if(S.active)crew.t=2.2;else crew.t=(crew.t||0)-dt;const want=call||crew.t>0;
  cats.forEach((c,i)=>{const m=c.m,need=want&&!!c.g;m.t+=dt;
   if(m.st==='in'){if(need){m.st='wait';m.t=0;m.w=.35+(k++)*.55}return}
   if(m.st==='wait'){if(!need){m.st='in';return}if(m.t>m.w){m.st='go';m.x=DOOR[0];m.z=DOOR[1];m.y=.1;m.ry=BAR[2];m.up=false;m.hy=0;m.out=0;m.q=null}else{if(m.t>m.w-.45)near=1;return}}
   if(!c.g){/* it is gone (a new battle): so is he */m.st='in';return}
   if(m.st==='go'){if(!m.out){const dx=YARD_[0]-m.x,dz=YARD_[1]-m.z,d=hypot(dx,dz);near=1;m.x+=dx/d*min(d,4*dt);m.z+=dz/d*min(d,4*dt);m.y=.1*min(1,d/1.2);m.ry=atan2(dx,dz);if(d<.12)m.out=1;return}
    if(!need&&!S.active){m.st='home';m.q=null;return}
    if(c.top){const [x,z]=edge(c);if(foot(m,x,z,true,RUNV,dt)){m.st='hop';m.t=0;m.a=[m.x,m.y,m.z]}}else{const [x,z]=post(c);if(foot(m,x,z,false,RUNV,dt,.35)){m.st='on';m.t=0}}return}
   if(m.st==='hop'||m.st==='back'){const u=cl(m.t/.42),p=post(c),A=m.st==='hop'?m.a:m.a,B_=m.st==='hop'?[p[0],feet(c),p[1]]:[...edge(c).slice(0,1),CASTLE.Y,edge(c)[1]];m.x=A[0]+(B_[0]-A[0])*u;m.z=A[2]+(B_[2]-A[2])*u;m.y=A[1]+(B_[1]-A[1])*u+sin(u*PI)*.45;m.ry+=wr(atan2(B_[0]-A[0],B_[2]-A[2])-m.ry)*min(1,dt*12);if(u>=1){if(m.st==='hop')m.st='on';else{m.st='home';m.up=true;m.hy=CASTLE.Y;m.q=null}m.t=0}return}
   if(m.st==='on'){const [x,z]=post(c),y=c.top&&man===c?CASTLE.Y:feet(c),q=min(1,dt*6);m.x+=(x-m.x)*q;m.z+=(z-m.z)*q;m.y+=(y-m.y)*q;m.ry=c.yaw;if(!need&&c.t>1.2){m.t=0;m.w=(k++)*.25+random()*.3;m.st=c.top?'back':'home';m.a=[m.x,m.y,m.z];m.q=null;m.up=false;m.hy=0}return}
   // home
   if(m.st==='home'){if(need){m.st='go';m.q=null;return}if(m.out!==2){if(foot(m,YARD_[0],YARD_[1],false,RUNV*.86,dt,.4))m.out=2;return}const dx=DOOR[0]-m.x,dz=DOOR[1]-m.z,d=hypot(dx,dz);near=1;m.x+=dx/d*min(d,3.4*dt);m.z+=dz/d*min(d,3.4*dt);m.ry=atan2(dx,dz);if(d<.15){m.st='in';m.out=0}}});
  if(near&&!ajar&&X.far(V(BAR[0],1.5,BAR[1]))<26)X.creak();ajar+=((near?1:0)-ajar)*min(1,dt*(near?7:2.6));if(ajar<.004)ajar=0;leaf.rotation.y=-1.95*ajar}
 // ---- the commander
 // steel over his plain cloth, so that he reads as a knight; a man without a name, not one of Solvik: a helmet with a crest, shoulders, a breastplate, a long sword before him
 function plate(){const g=new THREE.Group(),st=0x8f97a6,dk=0x3c414e,gd=0xb8903c,part=(k,bone,x,y,z)=>{const o=lay(k,ironM,g);o.bone=bone;o.off=V(x,y,z);return o};
  const a=new Kit().a(new THREE.SphereGeometry(.142,20,10,0,PI*2,0,H*1.02),st,[0,.05,-.005],[0,0,0],[.96,1.16,1.08]).a(T(.14,.016,6,24),gd,[0,.055,-.005],[H,0,0],[.97,1.08,1]).a(B(.026,.13,.02),st,[0,.0,.148]).a(B(.03,.05,.27),gd,[0,.215,-.01]);
  for(const s of[-1,1])a.a(B(.02,.15,.1),st,[s*.128,-.03,.03],[0,0,s*.08]);for(let i=0;i<11;i++){const q=-.9+i*.2;a.a(B(.026,.13-abs(i-4)*.008,.05),0x7a1c18,[0,.06+cos(q)*.22,-.01-sin(q)*.2],[-q,0,0])}part(a,BONE.HEA,0,.045,0);
  const c=new Kit().a(new THREE.SphereGeometry(.2,20,12,0,PI*2,0,PI),st,[0,.0,.05],[0,0,0],[1.02,1.02,.92]).a(B(.022,.3,.02),gd,[0,0,.236]).a(T(.165,.014,6,24),gd,[0,-.14,.045],[H,0,0],[.98,.92,1]);part(c,BONE.CHE,0,.05,.0);
  for(const s of[-1,1]){const p=new Kit();for(let i=0;i<3;i++)p.a(new THREE.SphereGeometry(.15-i*.014,14,7,0,PI*2,0,H),i%2?dk:st,[s*i*.028,-i*.05,0],[0,0,-s*(.35+i*.2)],[1,.8,1.1]);p.a(SP(.02,8,6),gd,[s*.02,.09,0]);part(p,BONE.CHE,s*.215,.15,0)}
  return g}
 let cap=null;function captain(dt){if(!live()&&!(isle&&!isle.held&&!S.room&&hypot(h.x-isle.at[0],h.z-isle.at[2])<110)){if(cap){scene.remove(cap.g);cap=null}return}if(!cap){dressOne('folk');cap=zombieModel('folk');Object.assign(cap,{type:'folk',T:{size:1,hp:1},hp:1,max:1,bar:{visible:true},hit:0,fk:0,fs:0,stun:0,hitCd:1,kv:[0,0],die:0,dead:0,act:null,p:cap.g.position,ry:BAR[2]});cap.g.scale.setScalar(1.22);const o=isle?isle.at:[0,0,0];cap.g.position.set(CAP[0]+o[0],o[1],CAP[1]+o[2]);scene.add(cap.g);cap.arm=plate();cap.g.add(cap.arm)}
  const cp=cap.g.position,d=hypot(h.x-cp.x,h.z-cp.z),to=d<9&&!S.up?cl(wr(atan2(h.x-cp.x,h.z-cp.z)-BAR[2]),-1.1,1.1)+BAR[2]:BAR[2];cap.ry+=wr(to-cap.ry)*min(1,dt*4);cap.g.rotation.y=cap.ry;foeAnim(cap,dt,{on:true});for(const p of cap.arm.children)if(p.bone!==undefined){boneAt(cap,p.bone,p.position);cap.g.worldToLocal(p.position);p.position.add(p.off)}}
 // ---- where the king stands
 function spot(){if(!live()||S.room)return'';if(S.up){if(h.y<4.6)return'';for(let i=0;i<4;i++)if(cats[i].base&&flat(cats[i],h.x,h.z)<2.2)return'cat'+i;return''}if(h.y>2)return'';
  if(hypot(h.x-CAP[0],h.z-CAP[1])<3)return'cap';if(abs(h.z-DUN[1])<1.35&&h.x>DUN[0]&&h.x<DUN[0]+1.9)return'dun';if(abs(h.z-AMMO[1])<1.4&&h.x>AMMO[0]&&h.x<AMMO[0]+2.7)return'ammo';for(let i=4;i<6;i++)if(flat(cats[i],h.x,h.z)<3.5)return'cat'+i;return''}
 const A={BAR,OUT,CAP,DUN,cats,buy,other,take,leave,fire,spot,get at(){return at=spot()},get man(){return on},
  z:()=>cap,door:p=>p==='dun'?[DUN[0]+1.7,DUN[1],H]:null,takes:(x,z)=>YCAT.some(q=>hypot(x-q[0],z-q[1])<3.3)||hypot(x-CAP[0],z-CAP[1])<2.2||x>CASTLE.SX&&x<CASTLE.SX+3.4&&z>-6&&z<1.6,
  off(){leave();cats.forEach(c=>{c.t=9;c.cd=1;c.m=man0()});if(cap){scene.remove(cap.g);cap=null}},
  // the small ones on the terrace leave a way along the wall
  push(p){if(!S.up||p.y<4.6)return;for(let i=0;i<4;i++){const c=cats[i];if(!c.base)continue;const d=flat(c,p.x,p.z)||.01,m=1.08;if(d<m){p.x=c.x+(p.x-c.x)/d*m;p.z=c.z+(p.z-c.z)/d*m}}},
  show(o){if(!!o!==!!isle&&cap){scene.remove(cap.g);cap=null}isle=o;if(o&&!o.tops)o.tops=[];if(o)for(const c of cats){c.t=9;c.yaw=c.ry;c.b=null;c.m=man0()}},
  step(dt){dress();captain(dt);if(isle){for(const c of cats)if(c.g){c.g.turn.rotation.y=c.ry;c.g.arm.rotation.x=.42;c.g.rock.visible=true}return}if(!live())return;
   if(man&&(!man.g||S.room||S.down>0||flat(man,h.x,h.z)>4.2||S.cine||S.nuke||S.aim))leave();
   crew(dt);cats.forEach((c,i)=>{if(!c.g)return;c.t+=dt;c.cd-=dt;const own=man===c;
    if(own)c.yaw+=wr(cl(wr(S.camYaw-c.ry),-span(c),span(c))+c.ry-c.yaw)*min(1,dt*5);
    else{if((c.look2=(c.look2||0)-dt)<=0||c.b&&c.b.dead){c.look2=.5;c.b=target(c,i)}const b=c.b,want=b?atan2(b.g.position.x-c.x,b.g.position.z-c.z):c.ry,d=wr(want-c.yaw);c.yaw+=cl(d,-dt*1.7,dt*1.7);if(b&&abs(d)<.12&&ready(c)&&!b.dead&&c.m.st==='on'){const q=V().copy(X.chest(b));shoot(c,i,()=>{if(!b.dead)q.copy(X.chest(b));return q})}}
    // the arm: a blow, a rest, slowly wound back, a new stone
    const T=c.top?3.2:4.4,k=c.t<.16?sm(c.t/.16):c.t<.7?1:1-sm((c.t-.7)/(T-1.4)),a=c.g;a.turn.rotation.y=c.yaw;a.arm.rotation.x=.42+1.2*k+(c.t<.7&&c.t>.16?.05*sin(c.t*50)*(1-c.t/.7):0);a.rock.visible=c.t>T-.35;
    if(a.rock.visible&&!S.room&&X.far(a.g.position)<45&&random()<dt*9){const p=a.rock.getWorldPosition(V());FX.glow.add(p,V((random()-.5)*.3,.9,(random()-.5)*.3),[2.4,1.1,.3],[1,.2,.03],.5*c.s,.08,.85,.4)}});
   if(man){const p=point(man),r=power(man,on).r;if(!mark){mark=new THREE.Group();const m=new THREE.MeshBasicMaterial({color:0xff7a2a,transparent:true,opacity:.75,depthTest:false,depthWrite:false,side:THREE.DoubleSide,fog:false}),a=new THREE.Mesh(new THREE.RingGeometry(.9,1,56),m),b=new THREE.Mesh(new THREE.CircleGeometry(.12,16),m),c=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,1,6,1,true),m);a.rotation.x=b.rotation.x=-H;mark.add(a,b,c);mark.c=c;mark.m=m;mark.traverse(o=>o.renderOrder=9);scene.add(mark)}
    mark.visible=true;mark.position.copy(p);mark.scale.set(r,1,r);mark.c.scale.set(1,9,1);mark.c.position.y=4.5;mark.m.color.set(abs(wr(S.camYaw-man.ry))>span(man)?0x8a8a8a:ready(man)?0xff7a2a:0xc8b090)}else if(mark)mark.visible=false},
  // the ninjas who serve them, drawn with the rest of the army
  men(put){cats.forEach((c,i)=>{const m=c.m;if(m.st==='in'||m.st==='wait'||!c.g)return;const T=c.top?3.2:4.4,on=m.st==='on'&&man!==c,wind=on&&c.t>.7&&c.t<T-.4;put(m.x,m.y,m.z,on?c.yaw+(wind?.5:.12):m.ry,wind?.32+.2*sin(c.t*5):0,0,c.id,{no:['gun'],tint:c.top?[1.25,.98,.62]:[1.05,.95,.85],glow:1.3})})},
  // ---- the card at the bottom of the picture
  key(){const a=at;if(!a)return'';if(a==='cap')return['cap',X.men(),S.gold>=X.manCost(),X.manCost(),S.gold>=X.troopCost(),S.sendCd>0].join();if(a==='ammo')return'ammo'+X.ammoKey();if(a==='dun')return'dun'+(S.cap||[]).length;const i=+a[3],lv=lvl(cats[i],i);return[a,lv,on,S.gold>=(i>3?COST:TCOST)[lv],ready(cats[i])].join()},
  note(){const a=at;if(a==='cap')return'Командир наёмников: стрелки встают на стены, воительницы держат землю перед ними';if(a==='ammo')return X.ammoNote();if(a==='dun')return`Дверь в темницу. Пленников: ${(S.cap||[]).length} из 6`;const i=+a[3],lv=lvl(cats[i],i);if(on===i)return'Камень полетит туда, куда ты смотришь. Опусти взгляд, чтобы бросить ближе';if(i<4)return lv?`${NAMES[lv-1]} на крыше: стреляет, когда ниндзя добежит до неё. Растёт и вместе с замком`:'Место для катапульты на крыше: бьёт во все стороны, даже вблизи';return lv?`${NAMES[lv-1]}: бьёт через стену, далеко и сильно, вблизи не достаёт`:'Место для катапульты: она бьёт через стену, очень далеко'},
  buttons(btn){const a=at,poor=c=>S.gold<c?'off':'';if(a==='cap'){btn(`<b>Казарма наёмников</b><small>стрелки, топор, щит, копья · на стенах ${X.men()} из ${X.maxMen()}</small><em>N</em>`,'wide fort',X.hire);btn(`<b>Послать отряд</b><small>четверо выйдут на дорогу</small>${X.troopCost()?'🪙'+X.troopCost():'бесплатно'}<em>6</em>`,'wide door '+(S.sendCd>0?'off':poor(X.troopCost())),X.send)}
   else if(a==='ammo')X.ammo(btn);else if(a==='dun')btn('<b>Спуститься в темницу</b><small>пленники, допрос, вечная стража</small><em>Q</em>','wide door',X.down);
   else{const i=+a[3],c=cats[i],lv=lvl(c,i);if(on===i){btn(`<b>Выстрел</b><small>${ready(c)?'урон в полтора раза больше':'заряжается'}</small><em>Q</em>`,'wide fort '+(ready(c)?'':'off'),fire);btn('<b>Отойти</b><small>дальше стреляет стража</small><em>E</em>','wide door',leave);return}
    if(lv)btn('<b>Навести самому</b><small>бросить камень туда, куда смотришь</small><em>Q</em>','wide door',()=>take(i));if(lv<3){const p=(i>3?COST:TCOST)[lv];btn(`<b>${lv?'Улучшить':'Построить'}: ${NAMES[lv].toLowerCase()}</b><small>${i>3?SAY[lv]:TSAY[lv]}</small>🪙${p}<em>${lv?'U':'Q'}</em>`,'wide fort '+poor(p),()=>buy(i>3?i-4:i+2))}}},
  // a key pressed in the yard; true when it was for one of these places
  press(code,n){if(!X.can())return false;const a=spot();at=a;if(on>=0){if(code==='KeyQ'){fire();return true}if(code==='KeyE'||code==='Escape'){leave();return true}}if(!a)return false;
   if(a==='dun'&&code==='KeyQ'){X.down();return true}if(a==='ammo')return X.ammoPress(code,n);if(a.startsWith('cat')){const i=+a[3],lv=lvl(cats[i],i);if(code==='KeyQ'){lv?take(i):buy(i>3?i-4:i+2);return true}if(code==='KeyU'&&lv){buy(i>3?i-4:i+2);return true}}return a==='cap'&&code==='KeyQ'?(X.hire(),true):false}};
 return A}
