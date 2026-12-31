// ===== Solvik built again: the branch "stay" of the sack (ruin.js). The people raise their burnt houses one after another, then ten new ones on new streets; the broken ring
// is taken down for its stones. Round it all goes a square wall twice as high and twice as thick as the old one, walked on along the top (rampart.js), with places for guns,
// catapults on its four towers and a big gate on every side. It goes up part by part for stone and wood; four ninjas carry both from a quarry and a wood.
// Inside stand an armoury for the people and barracks for the ninjas; the raids on the town are in townraid.js.
// Everything is laid out in the village's own metres (x and z from the village's middle), like village.js.
// Kept in the save (S.sack): hb the hour the building begins, hn how many of the burnt houses stand again, built, nn how many new houses stand, old the ring is gone,
// wb the parts of the wall that stand (wv 3: numbers of this plan), guns {place: level}, gb the gate is broken, rs the raids
import * as THREE from 'three';
import {makeRampart,N} from './rampart.js';
import {makeVillage,HOUSES} from './village.js';
import {Places} from './isleplaces.js';
import {armoury,barracks,ARM,BAR} from './halls.js';
import {boulder,rockMat,trunk,barkMat} from './rock.js';
import {buildTower} from './turret.js';
import {foeAnim} from './foes.js';
import {weapon,pose,holdWeapon} from './arms.js';
import {way} from './guide.js';
import {foley} from './foley.js';
import {makeTownRaid} from './townraid.js';
const {sin,cos,hypot,atan2,min,max,abs,PI,floor,round,random}=Math,wr=a=>atan2(sin(a),cos(a)),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const CX=1.2,CZ=2,HS=40,GW=7;
// what each part costs: stone, wood
const COST={half:[40,15],tower:[30,25],gate:[30,40],arms:[20,30],bar:[15,45]},GUN=[[15,25],[25,35],[40,60]],GN=['Пулемёт','Пушка'];
export function makeTown(X){const {S,hero,scene}=X,H=(x,z)=>X.ISL.H(x,z);
 const st=()=>S.sack||{},on=()=>{const s=st();return S.isle&&s.p>=5&&s.choice==='stay'&&!S.past},O=()=>X.VC(),Hl=(x,z)=>{const [a,b]=O();return H(a+x,b+z)};
 const far=()=>{const [a,b]=O();return hypot(hero.position.x-a-CX,hero.position.z-b-CZ)};
 let R=null,main=0,parts=[],pl0=null,bags=[],made=new Set(),gates=[],cats=[],guns=[],town=null,ups=[],NEW=[];
 // ---- the plan. The main gate looks to the castle, the other one the other way; the armoury and the barracks stand inside by the main gate, new houses along the other streets
 function plan(){const [ox,oz]=O(),k=X.castle(),dx=k[0]-ox-CX,dz=k[1]-oz-CZ;main=0;let b=-1e9;N.forEach(([a,c],i)=>{const d=a*dx+c*dz;if(d>b){b=d;main=i}});const back=(main+2)%4;
  R=makeRampart({Hl,CX,CZ,HS,GW,GE:2,gates:[main,back,(main+1)%4,(main+3)%4]});parts=[...R.parts].filter(p=>p.k!=='gate');for(const q of[main,back]){const p=R.parts.find(p=>p.k==='gate'&&p.side===q);p.n=q===main?'Большие ворота':'Задние ворота';parts.push(p)}const side=[1,3].map(k=>{const p=R.parts.find(p=>p.k==='gate'&&p.side===(main+k)%4);p.n=`Ворота ${['южной','восточной','северной','западной'][p.side]} стороны`;return p});
  const hall=(u,k,n)=>{const [x,z]=R.at(main,u,-11.5),[nx,nz]=N[main];parts.push({k,n,x,z,g:Hl(x,z),ry:atan2(-nx,-nz),a:[x-nx*4.6,z-nz*4.6]})};hall(-14,'arms','Оружейная: копья и топоры для жителей');hall(14,'bar','Казарма: ниндзя на стены в набег');parts.push(...side);
  /* [x, z, turn, width, depth, height, kind] */const L=[],K=['loom','wood','sea','bread','barn','herb'];let j=0;const add=(x,z,r,w=6.2)=>{L.push([x,z,r,w+(j%3)*.4,5,2.4+(j%3)*.1,K[j%6]]);j++};
  for(let i=0;i<4;i++){if(i===main)continue;for(const u of[-14.5,14.5]){const [x,z]=R.at(i,u,-9.6),[nx,nz]=N[i];add(x,z,atan2(-nx,-nz)+(u>0?.05:-.04))}}for(let i=0;i<4;i++){const [x,z]=R.at(i,-27.4,-12.6);add(x,z,atan2(CX-x,CZ-z),6)}NEW=L}
 // the streets: one round the old village, one from each gate to the square, hay and carts and beds of greens between the new houses
 const extra=()=>{const at=(i,u,v)=>R.at(i,u,v),b=(main+2)%4,E={lanes:[],squares:[],gardens:[],hay:[],carts:[],wattles:[]},ring=[];for(let i=0;i<4;i++)for(const u of[-25,-9,9])ring.push(at((4-i)%4,-u,-14.5));for(let k=0;k<ring.length;k+=3)E.lanes.push([[ring[k],ring[k+1],ring[(k+2)%12],ring[(k+3)%12]].map((p,q)=>[p[0]+.4*sin(k+q),p[1]+.4*cos(k*2+q)]),1.05]);
  for(const i of[main,b])E.lanes.push([i===b?[at(i,0,8),at(i,.4,-3),at(i,-.3,-10),at(i,-2.4,-16),at(i,-6.2,-20.5),at(i,-6,-27),at(i,-3,-32)]:[at(i,0,8),at(i,.4,-3),at(i,-.3,-9),at(i,0,-14.5),at(i,.8,-19)],2.1]);E.squares.push([...at(main,0,-11),6.4]);for(let i=0;i<4;i++){if(i===main||i===b)continue;E.lanes.push([[at(i,0,7),at(i,.3,-4),at(i,-.2,-9),at(i,0,-15)],1.7]);const [x,z]=at(i,i===2?-6.9:6.9,-8.8);E.gardens.push([x,z,i%2?PI/2:.03,5.4,4]);const [q,w]=at(i,-22,-7);E.hay.push([q,w,.8])}{const [x,z]=at(main,5.4,-6.4);E.carts.push([x,z,.5+main])}return E};
 const w2=(x,z)=>{const [a,b]=O();return[a+x,b+z]};
 // ---- what has been built: old saves counted the parts of a smaller wall
 const wb=()=>{const s=st();if(!s.wb)s.wb=[];if(s.wv!==3){const f=s.wb.length>=13;if(s.wv!==2){s.wb=s.wb.map(i=>i<=12?i:i+1);if(f&&!s.wb.includes(13))s.wb.push(13)}/* two gates more: who had the whole wall has them too */if(f)s.wb.push(16,17);s.wv=3}return s.wb},has=i=>wb().includes(i),stands=k=>parts.some((p,i)=>p.k===k&&has(i)),standing=()=>parts.filter((p,i)=>p.k!=='arms'&&p.k!=='bar'&&has(i)),wallDone=()=>parts.length>0&&parts.every((p,i)=>p.k==='arms'||p.k==='bar'||has(i));let live=[];
 // the stones of some parts as one thing, with what one bumps into
 function lay(L){const pl=X.pl(),[ox,oz]=O(),b=pl.bag(),s=new Places.VD.Set_();for(const i of L){const p=parts[i];if(p.k==='arms'||p.k==='bar'){const f=p.k==='arms',D=f?ARM:BAR;(f?armoury:barracks)(s,p.x,p.z,p.ry,p.g);b.wall(ox+p.x,oz+p.z,D[0]/2+.35,D[1]/2+.35,p.ry)}else{R.shape(p,s);R.collide(p,b,ox,oz)}}
  const g=b.add({e:-ox,n:oz,y:0},s,1600),q={b,g,L,t:1};for(const i of L){made.add(i);const p=parts[i];if(p.k==='gate'){const l=R.leaves(p);for(const o of l.o)g.add(o);l.p=p;l.g=g;/* across the way when shut; the walk over it stays free */b.wall(ox+p.x,oz+p.z,GW/2+.1,.5,p.ry,p.g+5.4);l.bx=b.box[b.box.length-1];l.x0=l.bx[0];l.bx[0]=1e7;l.k0=0;l.set(0);gates.push(l)}if(p.k==='tower'){const c=R.catapult(p);g.add(c.g);c.p=p;c.at=V(ox+p.x,p.top+2.4,oz+p.z);b.post(ox+p.x,oz+p.z,1.5,p.top+2);cats.push(c)}}bags.push(q);live=standing();return q}
 function drop(q){q.b.drop();gates=gates.filter(l=>l.g!==q.g);cats=cats.filter(c=>c.g.parent!==q.g);for(const i of q.L)made.delete(i);bags.splice(bags.indexOf(q),1)}
 function build(){pl0=X.pl();plan();/* saves made before the old ring was taken down */if(st().built)st().old=1;const L=wb().filter(i=>i<parts.length);st().wb=L;if(L.length)lay(L.slice());settle();ghosts();gunsUp();clearLand()}
 // what stood when he came: the new houses as one thing
 function settle(){if(town){town.drop();town=null}for(const u of ups)u.b.drop();ups=[];const s=st(),n=s.nn||0;if(!n)return;const [ox,oz]=O(),Y=H(ox,oz),pl=X.pl();town=pl.bag();town.village(makeVillage({...Places.VD,only:NEW.slice(0,n),i0:7,extra:extra(),H:(x,z)=>H(ox+x,oz+z)-Y}),ox,oz,Y,900)}
 // no trees and no big stones inside the wall, once the old ring is gone
 function clearLand(){const pl=X.pl(),[ox,oz]=O();if(!pl)return;const had=(pl.clear||[]).some(q=>q.k==='town'&&!q.off);pl.clear=(pl.clear||[]).filter(q=>q.k!=='town');if(on()&&st().old)pl.clear.push({k:'town',x:ox+CX,z:oz+CZ,r:HS+7});if(had!==!!(on()&&st().old))X.fresh()}
 function leave(){if(!R)return;RAID.clear();for(const q of[...bags])q.b.drop();bags=[];made=new Set();gates=[];cats=[];if(town){town.drop();town=null}for(const u of ups)u.b.drop();ups=[];gunsDown();if(gh){scene.remove(gh);gh.children.forEach(o=>{o.geometry.dispose();o.dispose()});gh=null}for(const z of X.folk()||[])if(z.job){z.act=null;z.job=0;if(z.tool){scene.remove(z.tool);z.tool=null}}if(pile){scene.remove(pile);pile.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.dispose&&o.dispose()}});for(const m of loads){scene.remove(m);m.geometry.dispose();m.dispose()}pile=null;spots=null}for(const c of crew)c.started=0;R=null;parts=[];live=[];const pl=pl0;if(pl&&(pl.clear||[]).some(q=>q.k==='town')){pl.clear=pl.clear.filter(q=>q.k!=='town');if(S.isle)X.fresh()}pl0=null}

 // ---- the houses. First the seven burnt ones, over what is left of them; then the ten new ones
 let next=0;const at_=i=>i<7?HOUSES[i]:NEW[i-7];
 function house(i){const [ox,oz]=O(),Y=H(ox,oz),b=X.pl().bag(),L=[at_(i)],g=b.village(makeVillage({...Places.VD,only:L,i0:i,extra:i===7?extra():null,H:(x,z)=>H(ox+x,oz+z)-Y}),ox,oz,Y,900),[x,z]=w2(L[0][0],L[0][1]);ups.push({i,b,g,y:g.position.y,t:0,x,z});if(far()<130)builders(i)}
 function rise(dt){for(const q of bags)if(q.t<1){q.t=min(1,q.t+dt/2.6);const k=1-(1-q.t)**3;q.g.position.y=-(q.h||9)*(1-k);dustBy(q,dt)}
  for(const u of ups){if(u.t>=1)continue;u.t=min(1,u.t+dt/(far()<130?6:.3));const k=1-(1-u.t)**2;u.g.position.y=u.y-4.8*(1-k);dustBy(u,dt)}}
 function dustBy(q,dt){if((q.d=(q.d||0)-dt)>0)return;q.d=.4;const v=cl(1.1-hypot(hero.position.x-q.x,hero.position.z-q.z)/90);X.dust(q.x,q.z,5);if(v>.05)foley(random()<.65?'chop':'creak',.5*v,.8+random()*.4)}
 function housing(dt){const s=st();if(s.hb==null){s.hb=(S.clock||0)+.03;s.hn=0;s.nn=0;X.save()}if((S.clock||0)<s.hb||RAID.on)return;if((next-=dt)>0||ups.some(u=>u.t<1))return;next=far()<130?.8:.05;
  if(!s.built){const n=s.hn||0;if(n<7){house(n);s.hn=n+1;X.quest();return}/* the last roof is on: the square, the smithy and the well are clean again, the old ring goes to the heap of stones */s.built=1;s.old=1;S.stone=(S.stone||0)+60;X.save();for(const u of ups)u.b.drop();ups=[];clearLand();X.built(...w2(CX,CZ));X.banner('Дома отстроены. Камень старой стены: +60');X.say('Торстейн: «Крыши есть. Старую стену разобрали на камень, князь. Теперь ставим новую, вдвое выше».','Кари: «Горн горит. Ниндзя носят камень и дерево, но ваши руки быстрее».');X.quest();return}
  if((s.nn||0)<NEW.length){house(7+(s.nn||0));s.nn=(s.nn||0)+1;if(s.nn>=NEW.length){X.save();X.say('Хакон: «Домов теперь вдвое больше. Есть куда звать людей с побережья».')}return}
  if(ups.length&&far()>170)settle()}
 // four of the people hammer at the house that is going up
 const CREW=['torstein','brand','kari','hakon','bjorn','geir','eyvind','astrid'];
 function builders(i){const q=at_(i),L=(X.folk()||[]).filter(z=>z.g.visible&&CREW.includes(z.p.id)&&!z.sleep&&!z.grab&&!z.carry&&(!z.act||z.job)).sort((a,b)=>CREW.indexOf(a.p.id)-CREW.indexOf(b.p.id)).slice(0,4),[w,d]=[q[3]/2+1.1,q[4]/2+1.1],c=cos(q[2]),s=sin(q[2]);
  L.forEach((z,j)=>{const a=[w,-w,w*.4,-w*.4][j],b=[d*.3,-d*.3,d,-d][j],[x,y]=w2(q[0]+a*c+b*s,q[1]-a*s+b*c),[hx,hz]=w2(q[0],q[1]);let P=null,t=0,u=random();z.job=1;if(!z.tool){z.tool=weapon('axe');scene.add(z.tool)}
   z.act=(o,dt)=>{t+=dt;const p=o.g.position;holdWeapon(o,o.tool,'axe');o.tool.visible=o.g.visible;if(t>13||RAID.on||S.taleNight){o.act=null;o.job=0;o.cp=null;scene.remove(o.tool);o.tool=null;o.tx=p.x;o.tz=p.z;o.wait=3;return}o.g.visible=true;if(!P)P=path(p,{x,z:y});if(go(o,P,3.4,dt)){o.g.rotation.y+=wr(atan2(hx-p.x,hz-p.z)-o.g.rotation.y)*min(1,dt*7);u=(u+dt*.9)%1;o.cp=pose.chop(u)}else o.cp=pose.axe();foeAnim(o,dt,{})}})}

 // ---- how people and ninjas find their way: round houses on the ground, up a stair and along the top of the wall. A path is a list of places; the height comes from what is under the feet
 const q_=V(),okay=(x,z)=>{q_.set(x,H(x,z),z);return !X.pl().push(q_,.4)};
 function path(a,b){const P=way(a,b,okay,.9)||[[a.x,a.z],[b.x,b.z]];return{P,i:1}}
 // the ground or the deck he stands on
 const floorAt=(x,z,y)=>{const [ox,oz]=O();return max(H(x,z),R?R.deck(live,x-ox,z-oz,y+.7):-1e9)};
 function go(o,P,v,dt){const p=o.g.position,t=P.P[P.i];if(!t)return true;const dx=t[0]-p.x,dz=t[1]-p.z,d=hypot(dx,dz),k=min(d,v*dt),a=atan2(dx,dz);if(d>.05){o.g.rotation.y+=wr(a-o.g.rotation.y)*min(1,dt*8);p.x+=dx/d*k;p.z+=dz/d*k}p.y+=(floorAt(p.x,p.z,p.y)-p.y)*min(1,dt*14);if(d<.25)P.i++;return P.i>=P.P.length}
 // from the ground up to the top of the half of a wall p, to the place u along it
 function climb(a,p,u){const T=R.steps(p),f=T[0],e=T[T.length-1],[nx,nz]=N[p.side],d=Math.sign((e.x-f.x)+(e.z-f.z)),L=hypot(e.x-f.x,e.z-f.z),ux=(e.x-f.x)/L,uz=(e.z-f.z)/L,foot=w2(f.x-ux*1.6-nx*.1,f.z-uz*1.6-nz*.1),g=path(a,{x:foot[0],z:foot[1]}),top=R.at(p.side,-(e.x-CX)*nz+(e.z-CZ)*nx,-1.1);g.P.push(w2(f.x,f.z),w2(e.x,e.z),w2(...top),w2(...R.at(p.side,u,-1.1)),w2(...R.at(p.side,u,.5)));return g}

 // ---- the four ninjas: from the quarry or the wood to the pile by the gate and back; in a raid they are inside with the others
 const crew=[0,1,2,3].map(i=>({i,k:i%2?'wood':'stone',leg:0,x:0,z:0,ry:0,v:0,w:0,load:0,wait:i*2.5}));let pile=null,spots=null,loads=null;const LOAD=8;
 function sites(){const at=(u,v)=>w2(...R.at(main,u,v));spots={stone:at(30,46),wood:at(-32,46),out:at(0,7),in:at(0,-4.6),pile:at(7.6,-4.6)};const s=new THREE.Group();scene.add(s);const o=new THREE.Object3D(),many=(geo,mat,L)=>{const m=new THREE.InstancedMesh(geo,mat,L.length);L.forEach(([x,y,z,a,b,c,k,l],i)=>{o.position.set(x,y,z);o.rotation.set(a,b,c);o.scale.set(k,l??k,k);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=true;m.frustumCulled=false;s.add(m)};
  many(boulder(1.8,3),rockMat(),[0,1,2,3,4].map(j=>{const a=j*1.3,x=spots.stone[0]+sin(a)*3.5,z=spots.stone[1]+cos(a)*3.5;return[x,H(x,z)+.6,z,0,j*2,0,.78+j*.14]}));const [px,pz]=spots.pile,y=H(px,pz),L=[];for(let j=0;j<6;j++){const x=spots.wood[0]+(j%3-1)*.5,z=spots.wood[1];L.push([x,H(x,z)+.25+floor(j/3)*.42,z+(j%3-1)*.2,0,0,PI/2,1.1,1.06])}for(let j=0;j<5;j++)L.push([px+(j%3-1)*.4,y+.2+floor(j/3)*.36,pz+1.2,0,0,PI/2,.9,.87]);many(trunk(3,.2),barkMat(),L);
  {const {B,Set_}=Places.VD,q=new Set_();for(let j=0;j<8;j++)q.a('stone',B(.8,.5,.6),j%2?0xa9a397:0x948e84,[px+(j%4)*.85-1.3,y+.25+floor(j/4)*.5,pz-1]);s.add(q.group())}
  pile=s;loads=[new THREE.InstancedMesh(boulder(.3,2),rockMat(),4),new THREE.InstancedMesh(new THREE.CylinderGeometry(.16,.18,1.9,8).rotateX(PI/2),barkMat(),4)];for(const m of loads){m.castShadow=true;m.frustumCulled=false;scene.add(m)}}
 const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),e3=new THREE.Euler(),s1=V(1,1,1),s0=V(0,0,0),v3=V();
 function crewStep(dt){if(!spots)return;const home=RAID.on;for(const c of crew){const Q=[spots[c.k],spots.out,spots.in,spots.pile];if(!c.started){c.started=1;c.leg=c.i<2?0:3;[c.x,c.z]=Q[c.leg];c.dir=c.i<2?1:-1;c.load=0}
    if(home){/* the gate is about to shut: in with him */if(c.leg<2||c.dir<0){c.dir=1;c.wait=0}}
    if(c.wait>0){c.wait-=dt;c.v=0}else{const t=Q[c.leg+c.dir];if(!t){if(home){c.v=0;c.wait=.5;continue}if(c.leg===0){c.load=1;c.dir=1;c.wait=2.2}else{if(c.load){c.load=0;S[c.k]=(S[c.k]||0)+LOAD;if(hypot(hero.position.x-c.x,hero.position.z-c.z)<35)X.pop(c.x,c.z,`+${LOAD} ${c.k==='stone'?'камня':'дерева'}`)}c.dir=-1;c.wait=1.4}}
     else{const dx=t[0]-c.x,dz=t[1]-c.z,d=hypot(dx,dz),sp=home?9:c.load?4.6:6;if(d<.6)c.leg+=c.dir;else{c.ry=atan2(dx,dz);const k=min(d,sp*dt);c.x+=dx/d*k;c.z+=dz/d*k;c.v=sp}}}c.w+=dt*7*(c.v/4)}
  if(far()>170)return;for(const c of crew){const y=H(c.x,c.z),j=c.k==='stone'?0:1;e3.set(0,c.ry,0);q4.setFromEuler(e3);v3.set(c.x+sin(c.ry)*.05,y+1.9,c.z+cos(c.ry)*.05);loads[j].setMatrixAt(c.i,m4.compose(v3,q4,c.load?s1:s0));loads[1-j].setMatrixAt(c.i,m4.compose(v3,q4,s0))}for(const m of loads)m.instanceMatrix.needsUpdate=true}
 // drawn with the watch of the island: put(x, y, z, turn, step, run, aims, falls, size, on his knee, a shot, who)
 function men(put){if(!on()||!R)return;const h=hero.position;if(spots)for(const c of crew)if(hypot(h.x-c.x,h.z-c.z)<130)put(c.x,H(c.x,c.z),c.z,c.ry,c.w,cl(c.v/5.6),false,0,1.08,c.wait>0&&c.leg===0?.5:0,0,c);RAID.men(put)}

 // ---- the ghosts of the parts not built yet: plain boxes and drums of pale light, two things to draw in all
 let gh=null,near_=null;const MG=new THREE.MeshBasicMaterial({color:0x7ad8ff,transparent:true,opacity:.15,depthWrite:false});
 function ghosts(){if(gh){scene.remove(gh);gh.children.forEach(o=>{o.geometry.dispose();o.dispose()});gh=null}const L=parts.filter((p,i)=>!has(i));if(!L.length||!st().built)return;const Q=[],T=[],[ox,oz]=O(),b=(x,y,z,w,h,d,r)=>Q.push([ox+x,y,oz+z,w,h,d,r]);
  for(const p of L)if(p.k==='half')for(const q of p.B)b(q.x,(q.base+q.top)/2+.4,q.z,q.L-.1,q.top-q.base+.8,4,p.ry);else if(p.k==='tower')T.push([ox+p.x,(p.base+p.top)/2,oz+p.z,4.6,p.top-p.base,4.6,0]);else if(p.k==='gate'){for(const q of[-1,1]){const [x,z]=R.at(p.side,q*(GW/2+1.6),.2);b(x,(p.base+p.top)/2,z,3.3,p.top-p.base,5.6,p.ry)}b(p.x,p.g+7,p.z,GW,2.8,4,p.ry)}else{const D=p.k==='arms'?ARM:BAR;b(p.x,p.g+2.2,p.z,D[0],4.4,D[1],p.ry)}
  gh=new THREE.Group();const o=new THREE.Object3D();for(const [A,geo] of[[Q,()=>new THREE.BoxGeometry(1,1,1)],[T,()=>new THREE.CylinderGeometry(1,1,1,18)]]){if(!A.length)continue;const m=new THREE.InstancedMesh(geo(),MG,A.length);A.forEach(([x,y,z,w,h,d,r],i)=>{o.position.set(x,y,z);o.rotation.y=r;o.scale.set(w,h,d);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.frustumCulled=false;gh.add(m)}scene.add(gh)}

 // ---- guns on the wall. All of one kind and level are drawn as one thing: a model is posed for each of them in turn and its parts are written into instanced meshes
 const places=()=>parts.flatMap((p,i)=>p.k==='half'&&has(i)?R.guns(p).map((g,j)=>({id:i+'.'+j,k:(i+j)%2,...g})):[]);let SL=[],proto={};
 function gunsUp(){gunsDown();SL=places();const [ox,oz]=O(),G=st().guns||(st().guns={});guns=SL.filter(q=>G[q.id]).map(q=>{const [nx,nz]=N[q.side];return{id:q.id,k:q.k,lv:G[q.id],x:ox+q.x,y:q.y,z:oz+q.z,yaw:atan2(nx,nz),ry:atan2(nx,nz),el:0,cd:random(),rec:0,spin:0}});
  const by={};for(const g of guns)(by[g.k+'.'+g.lv]=by[g.k+'.'+g.lv]||[]).push(g);proto={};for(const k in by){const [a,b]=k.split('.').map(Number),t=buildTower(a,b,0),L=[];t.g.traverse(o=>{if(o.isMesh)L.push(o)});proto[k]={t,L:L.map(o=>{const m=new THREE.InstancedMesh(o.geometry,o.material,by[k].length);m.castShadow=o.castShadow;m.receiveShadow=true;m.frustumCulled=false;scene.add(m);return m}),src:L,guns:by[k]}}gunsPose(1);/* he walks round them, not through */if(guns.length){gbag=X.pl().bag();for(const g of guns)gbag.post(g.x,g.z,.85,g.y+1.9)}}
 let gbag=null;function gunsDown(){if(gbag){gbag.drop();gbag=null}for(const k in proto)for(const m of proto[k].L){scene.remove(m);m.dispose()}proto={};guns=[]}
 // where the mouth of a gun is and which way it looks: the model is set as this gun stands
 function poseGun(P,g){const t=P.t;t.g.position.set(g.x,g.y,g.z);t.head.rotation.y=g.yaw;t.inner.rotation.x=-g.el;t.recs.forEach(m=>m.position.z=-(g.k?.42:.12)*g.rec*g.rec);if(t.spin)t.spin.rotation.z=g.spin;t.g.updateMatrixWorld(true)}
 function gunsPose(all){for(const k in proto){const P=proto[k];let ch=0;P.guns.forEach((g,i)=>{if(!all&&!g.move)return;g.move=0;ch=1;poseGun(P,g);P.src.forEach((o,j)=>P.L[j].setMatrixAt(i,o.matrixWorld))});if(ch)for(const m of P.L)m.instanceMatrix.needsUpdate=true}}
 const mouth=g=>{const P=proto[g.k+'.'+g.lv];poseGun(P,g);const m=P.t.mz[(g.n=(g.n||0)+1)%P.t.mz.length];return P.t.inner.localToWorld(V(...m))};
 function gunSpot(){const h=hero.position,[ox,oz]=O();let b=null,bd=2.6;for(const q of SL){if(abs(q.y-h.y)>2)continue;const d=hypot(h.x-ox-q.x,h.z-oz-q.z);if(d<bd){bd=d;b=q}}return b}
 const lack=(cs,cw)=>(S.stone||0)<cs||(S.wood||0)<cw?`Не хватает: ${[(S.stone||0)<cs?`камня ${cs-(S.stone||0)}`:'',(S.wood||0)<cw?`дерева ${cw-(S.wood||0)}`:''].filter(Boolean).join(', ')}`:'';
 function pay(cs,cw){const l=lack(cs,cw);if(l){X.banner(l);return false}S.stone-=cs;S.wood-=cw;return true}
 function gunBuy(q){const G=st().guns,lv=G[q.id]||0,c=GUN[lv];if(!c||!pay(...c))return;G[q.id]=lv+1;gunsUp();X.save();const [x,z]=w2(q.x,q.z);if(hypot(hero.position.x-x,hero.position.z-z)<1.5){/* he steps back from it */const [nx,nz]=N[q.side];hero.position.x=x-nx*1.55;hero.position.z=z-nz*1.55}X.dust(x,z,6,1);foley('chop',.6,1.2);X.thud(.6,60);X.banner(lv?`${GN[q.k]}: ступень ${lv+1}`:`${GN[q.k]} на стене. Стреляет сама`.replace('Пулемёт на стене. Стреляет сама','Пулемёт на стене. Стреляет сам'));X.quest()}

 // ---- building the wall: the nearest part not yet built, if he has the stone and the wood
 function near(){let b=null,bd=13;const [ox,oz]=O(),h=hero.position;parts.forEach((p,i)=>{if(has(i))return;const d=hypot(h.x-ox-p.a[0],h.z-oz-p.a[1]);if(d<bd){bd=d;b=i}});return b}
 function raise(i){const p=parts[i];if(!pay(...COST[p.k]))return;wb().push(i);const q=lay([i]);q.t=0;q.h=p.k==='arms'||p.k==='bar'?6:p.top-p.base+1.4;[q.x,q.z]=w2(...p.a);q.g.position.y=-q.h;SL=places();ghosts();X.save();X.built(q.x,q.z);const [n,m]=left();X.banner(n?`Построено: ${p.n}. Осталось ${n}`:'Стена Сольвика достроена!');
  if(p.k==='bar')X.say('Голос в доспехах: «Казарма стоит. В набег ниндзя сами выйдут на стены».');if(p.k==='arms')X.say('Кари: «Копья и топоры готовы. В набег каждый возьмёт своё».');if(!n&&!st().wt){st().wt=1;X.say('Торстейн: «Стоит! По ней и телега проедет. Поднимайтесь наверх, князь: там места для пушек».','Голос в доспехах: «Мёртвые придут проверить её. Завтра после полудня жди гостей».')}X.quest()}
 const left=()=>[parts.filter((p,i)=>!has(i)).length,parts.length];
 function acts(add){if(!on()||!R)return;RAID.acts(add);if(RAID.on)return;const s=st(),[ox,oz]=O();if(s.gb){const p=parts[12];add([ox+p.a[0],oz+p.a[1]],9,'Починить ворота (дерево 25)',()=>{if(!pay(0,25))return;s.gb=0;X.save();X.built(...w2(...p.a));X.banner('Ворота целы');X.quest()})}
  const g=gunSpot();if(g){const lv=(s.guns||{})[g.id]||0,c=GUN[lv];if(c)add([ox+g.x,oz+g.z],2.6,`${lv?`Усилить: ${GN[g.k].toLowerCase()}, ступень ${lv+1}`:`Поставить: ${GN[g.k].toLowerCase()}`} (камень ${c[0]}, дерево ${c[1]})`,()=>gunBuy(g));return}
  if(!s.built)return;const i=near();if(i===null)return;const p=parts[i],[cs,cw]=COST[p.k];add([ox+p.a[0],oz+p.a[1]],13,`Построить: ${p.n} (камень ${cs}, дерево ${cw})`,()=>raise(i))}
 function quest(){if(!on()||!R)return null;{const q=RAID.quest();if(q)return q}/* the building is his to do when he is here; away from the town, or when the story calls, the line at the top belongs to the story */if(far()>95||X.woe())return null;const s=st(),[ox,oz]=O(),have=`Камень ${S.stone||0}, дерево ${S.wood||0}`;if(!s.built)return{t:`<b>Сольвик отстраивается</b><span>Жители поднимают дома: ${min(7,s.hn||0)} из 7. Набери камня и дерева для новой стены</span>`,at:far()>60?[ox+CX,oz+CZ]:null};
  const [n,m]=left();if(n){const i=near();let b=null,bd=1e9;parts.forEach((p,j)=>{if(has(j))return;const d=hypot(hero.position.x-ox-p.a[0],hero.position.z-oz-p.a[1]);if(d<bd){bd=d;b=[ox+p.a[0],oz+p.a[1]]}});const lk=i!==null&&lack(...COST[parts[i].k]);return{t:`<b>Стена Сольвика: ${m-n} из ${m}</b><span>${lk?lk+'. Руби лес, коли камни, ниндзя носят ещё':`${have}. Подойди к светлому контуру и строй`}</span>`,at:i!==null?null:b}}
  if(s.gb){const p=parts[12];return{t:`<b>Почини ворота</b><span>Нужно дерева 25, есть ${S.wood||0}</span>`,at:[ox+p.a[0],oz+p.a[1]]}}
  if(!guns.length&&!s.gt){const p=parts.find(p=>p.k==='half'&&p.side===main),e=R.steps(p)[0];return{t:`<b>Поставь первую пушку</b><span>Поднимись по лестнице на стену к круглому настилу. ${have}</span>`,at:w2(e.x,e.z)}}return null}
 let chk=0;function tick(dt){if(!on()){if(R)leave();return}const pl=X.pl();if(!pl)return;if(!R||pl!==pl0){if(R)leave();build()}
  if(!spots)sites();if(guns.length)st().gt=1;rise(dt);housing(dt);crewStep(dt);RAID.step(dt);gunsPose();for(const l of gates){const p=l.p,want=RAID.on&&!(l.o>0)&&!(st().gb&&p.side===main)?1:0;if(l.o>0)l.o-=dt;l.k0+=cl(want-l.k0,-dt*.7,dt*.7);if(!l.down)l.set(l.k0*l.k0*(3-2*l.k0));l.bx[0]=l.k0>.6&&!l.down?l.x0:1e7}
  if((chk-=dt)<0){chk=.5;const v=!!gh&&far()<110;if(gh)gh.visible=v;if(st().built&&!gh&&left()[0])ghosts();/* away from here the parts laid one by one become one thing, lighter to draw */if(bags.length>1&&far()>170&&!RAID.on){for(const q of[...bags])drop(q);lay(wb().slice())}RAID.arm()}}
 // ---- where one stands on the wall, and what the people know of the new streets (folk.js)
 const deck=(x,z,y)=>{if(!R||!live.length||!on())return -1e9;const [a,b]=O();return R.deck(live,x-a,z-b,y)},rail=(x,z,y)=>{if(!R||!live.length||!on())return null;const [a,b]=O(),q=R.rail(live,x-a,z-b,y);return q&&[q[0]+a,q[1]+b]};
 const home=()=>{if(!on()||!R||!st().built)return null;return{more:[...NEW.slice(0,st().nn||0),...parts.filter((p,i)=>(p.k==='arms'||p.k==='bar')&&has(i)).map(p=>[p.x,p.z,p.ry,...(p.k==='arms'?ARM:BAR)])],box:[HS-7,HS-7]}};
 const T={st,on,O,w2,has,parts:()=>parts,stands,wallDone,get R(){return R},get main(){return main},get live(){return live},get gates(){return gates},get cats(){return cats},get guns(){return guns},mouth,path,climb,go,floorAt,far,HS,TH:4,CX,CZ,get houses(){return[...HOUSES,...NEW.slice(0,st().nn||0)]},unbuild(i){const s=st(),k=s.wb.indexOf(i);if(k<0)return;s.wb.splice(k,1);for(const id in s.guns||{})if(+id.split('.')[0]===i)delete s.guns[id];const q=bags.find(q=>q.L.includes(i)),L=q.L.filter(j=>j!==i);drop(q);if(L.length)lay(L);live=standing();gunsUp();ghosts()}};
 const RAID=makeTownRaid(X,T);
 // whoever hunts someone on the other side of the wall goes round through a gate that stands open
 function via(p,x,z){if(!R||live.length<10||!on())return null;const [ox,oz]=O(),i=(a,b)=>max(abs(a-ox-CX),abs(b-oz-CZ))-HS,a=i(p.x,p.z),b=i(x,z);if(a>45||a<0===b<0||abs(a)<3)return null;let g=null,gd=1e9;for(const l of gates){if(l.bx[0]<1e6)continue;const d=hypot(ox+l.p.x-p.x,oz+l.p.z-p.z);if(d<gd){gd=d;g=l}}if(!g)return null;const [nx,nz]=N[g.p.side],k=a<0?-1:1,m=[ox+g.p.x+nx*k*5,oz+g.p.z+nz*k*5];return hypot(p.x-m[0],p.z-m[1])>2.2&&abs(a)>4.4&&gd>5.4?m:[ox+g.p.x-nx*k*5,oz+g.p.z-nz*k*5]}
 /* the north gate, a place before it and one behind it: the story sends people out that way (woes.js) */
 const gateN=()=>R&&on()&&live.length>=10&&parts.some((p,i)=>p.k==='gate'&&p.side===2&&has(i))?[w2(CX,CZ-HS+5),w2(CX,CZ-HS-6)]:null;
 return{tick,deck,rail,acts,quest,men,home,via,gateN,get on(){return on()},get raid(){return RAID},get T(){return T},raise:i=>raise(i),gunBuy:q=>gunBuy(q),get places(){return SL},clear:()=>leave()}}
