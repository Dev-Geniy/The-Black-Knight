// ===== the hired women of the castle. Each has a place of her own before the walls and a way of fighting that fits what she carries;
// none of them runs off down the road to the portal. Sigrun with the axe goes face to face and cuts into a crowd, and when she is badly hurt
// she falls back under the wall to get her breath; Hild with the sword and shield stands before the gate, calls them onto herself with a blow
// of the shield and heals her own wounds slowly; Randi stays behind the others and throws spears: one in the hand, two on her back; when they are gone she fights with her little axe and
// afterwards gathers the spears where they fell. Too near, she stabs; a foe nearly dead she finishes with a leap and a blow from above.
// They live among the troops of the castle (the enemy hunts them like any warrior), but they move and fight here
import * as THREE from 'three';
import {zombieModel,foeAnim,palmAt,boneAt,boneDir,BONE,slump,fall,lie} from './foes.js';
import * as HM from './hammer.js';
import {axeMesh} from './days.js';
import {cam,flashAt as flash0,flare,woodTex,woodB,metalTex,metalN,metalR} from './world.js';
const {sin,cos,atan2,hypot,PI,min,max,abs,random}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,rnd=(a,b)=>a+random()*(b-a),wrap=a=>atan2(sin(a),cos(a));
// what the barracks offer. hp: against a ninja who goes out on the road; base: the price of the first one
export const KINDS=[
 {k:'ninja',n:'Ниндзя, стрелок на стене',tag:'стена',d:'Стоит на стене и стреляет сверху во всех, кто подходит к замку. Врагу его не достать.'},
 {k:'axe',body:'m_axe',n:'Сигрун, воительница с топором',tag:'ближний бой',hp:1.45,base:150,d:'Бьётся лицом к лицу большим двусторонним топором: широкими ударами рубит нескольких врагов сразу, много физического урона. Когда её окружают трое и больше, раскручивается с топором и рубит всех вокруг. Жизней чуть больше, чем у ниндзя. Тяжело раненая снимает щит со спины и отходит под стену отдышаться, потом возвращается в бой. Добивание: прыжок и удар топором сверху.'},
 {k:'shield',body:'m_shield',n:'Хильд, щитоносица',tag:'танк',hp:3.4,base:180,d:'Держит ворота за круглым щитом со звездой. Коротким мечом бьёт слабее ниндзя, зато очень живучая и сама понемногу залечивает раны. Большую часть ударов принимает на щит. Удар щитом оглушает врагов рядом и заставляет их бить её, а не остальных. Добивание: удар краем щита, потом меч сверху.'},
 {k:'spear',body:'m_spear',n:'Ранди, метательница копий',tag:'дальний бой',hp:1,base:140,d:'Держится за спинами подруг и метает копья: одно в руке, два за спиной. Урон и жизни как у ниндзя. Подошедшего вплотную колет копьём, без копий рубится топориком, а после боя собирает брошенные копья. Добивание: прыжок и удар копьём сверху.'}];
const MAXM=9;
// ---- what they hold
// wood shows its grain, iron and steel their scratches and wear: the textures of the world, shared
const WOODK=new Set(['ash','haft','plank','plank2','star','shaft']),IRONK=new Set(['steel','blade','iron','fuller','brass']);
const TEXK=k=>WOODK.has(k)?{map:woodTex,normalMap:woodB,normalScale:new THREE.Vector2(.8,.8)}:IRONK.has(k)?{map:metalTex,normalMap:metalN,roughnessMap:metalR,normalScale:new THREE.Vector2(.5,.5)}:{};
const MAT={};const mt=(k,c,o={})=>MAT[k]||(MAT[k]=new THREE.MeshStandardMaterial({color:c,roughness:.6,...TEXK(k),...o}));
export function swordMesh(){const g=new THREE.Group(),st=mt('steel',0xc8ccd4,{metalness:.9,roughness:.28}),dk=mt('grip',0x3a2414,{roughness:.8}),br=mt('brass',0xc09a4a,{metalness:.9,roughness:.35});
 const grip=new THREE.Mesh(new THREE.CylinderGeometry(.016,.018,.17,8),dk);grip.position.y=.09;const pom=new THREE.Mesh(new THREE.SphereGeometry(.026,10,8),br);pom.position.y=0;const gd=new THREE.Mesh(new THREE.BoxGeometry(.2,.026,.04),br);gd.position.y=.185;
 const sh=new THREE.Shape();sh.moveTo(-.028,0);sh.lineTo(-.024,.62);sh.lineTo(0,.7);sh.lineTo(.024,.62);sh.lineTo(.028,0);const bl=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.008,bevelEnabled:true,bevelThickness:.004,bevelSize:.006,bevelSegments:1}),st);bl.position.set(0,.2,-.004);
 const fu=new THREE.Mesh(new THREE.BoxGeometry(.008,.5,.012),mt('fuller',0x8a909a,{metalness:.9,roughness:.4}));fu.position.set(0,.47,0);g.add(grip,pom,gd,bl,fu);g.traverse(o=>o.castShadow=true);return g}
export function shieldMesh(c=0x8a1e1e){const g=new THREE.Group(),w=mt('sw'+c,c,{roughness:.75}),pl=mt('plank',0x7a5a3a,{roughness:.85}),ir=mt('iron',0x6a6e76,{metalness:.85,roughness:.4});
 const d=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.035,32),pl);d.rotation.x=PI/2;g.add(d);
 for(let i=0;i<4;i++){const s=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.037,32,1,false,i*PI/2,PI/4),w);s.rotation.x=PI/2;g.add(s)}
 const rim=new THREE.Mesh(new THREE.TorusGeometry(.4,.016,8,40),ir);g.add(rim);const boss=new THREE.Mesh(new THREE.SphereGeometry(.09,16,10,0,PI*2,0,PI/2),ir);boss.rotation.x=PI/2;boss.position.z=.018;g.add(boss);
 for(let i=0;i<12;i++){const a=i/12*PI*2,r=new THREE.Mesh(new THREE.SphereGeometry(.012,6,4),ir);r.position.set(cos(a)*.35,sin(a)*.35,.02);g.add(r)}g.traverse(o=>o.castShadow=true);return g}
export function javelinMesh(){const g=new THREE.Group(),s=new THREE.Mesh(new THREE.CylinderGeometry(.011,.013,1.5,6),mt('shaft',0x8a6a40,{roughness:.8})),t=new THREE.Mesh(new THREE.ConeGeometry(.022,.17,6),mt('steel',0xc8ccd4,{metalness:.9,roughness:.28}));s.position.y=.75;t.position.y=1.58;
 const wr=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,.16,6),mt('grip',0x3a2414,{roughness:.8}));wr.position.y=.62;g.add(s,t,wr);g.traverse(o=>o.castShadow=true);return g}
// Hild's short broad sword: a leaf-shaped blade, a plain guard, a leather grip, a round pommel
export function broadMesh(){const g=new THREE.Group(),st=mt('steel',0xc8ccd4,{metalness:.9,roughness:.28}),dk=mt('grip',0x3a2414,{roughness:.8}),br=mt('brass',0xc09a4a,{metalness:.9,roughness:.35});
 const grip=new THREE.Mesh(new THREE.CylinderGeometry(.018,.02,.15,8),dk);grip.position.y=.09;const pom=new THREE.Mesh(new THREE.SphereGeometry(.03,10,8),br);pom.position.y=.005;const gd=new THREE.Mesh(new THREE.BoxGeometry(.15,.03,.045),br);gd.position.y=.175;
 const sh=new THREE.Shape();sh.moveTo(-.034,0);sh.quadraticCurveTo(-.05,.3,-.036,.44);sh.lineTo(0,.56);sh.lineTo(.036,.44);sh.quadraticCurveTo(.05,.3,.034,0);const bl=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.008,bevelEnabled:true,bevelThickness:.004,bevelSize:.006,bevelSegments:1}),st);bl.position.set(0,.19,-.004);
 const fu=new THREE.Mesh(new THREE.BoxGeometry(.01,.36,.013),mt('fuller',0x8a909a,{metalness:.9,roughness:.4}));fu.position.set(0,.4,0);g.add(grip,pom,gd,bl,fu);g.traverse(o=>o.castShadow=true);return g}
// her shield: planks of wood, an eight-pointed star raised on them, a ring of rivets, a rim and a boss of iron
export function starShieldMesh(){const g=new THREE.Group(),pl=mt('plank2',0x8a6a48,{roughness:.88}),dk=mt('star',0x5a4430,{roughness:.8}),ir=mt('iron',0x6a6e76,{metalness:.85,roughness:.4});
 for(let i=0;i<6;i++){const w=.8/6,x=-.4+w*(i+.5),hh=2*Math.sqrt(max(0,.16-x*x)),b=new THREE.Mesh(new THREE.BoxGeometry(w-.006,hh,.035),pl);b.position.x=x;g.add(b)}
 const st=new THREE.Shape();for(let i=0;i<16;i++){const a=i/16*PI*2+PI/2,r=i%2?.07:(i%4?.2:.3);const x=cos(a)*r,y=sin(a)*r;i?st.lineTo(x,y):st.moveTo(x,y)}const s=new THREE.Mesh(new THREE.ExtrudeGeometry(st,{depth:.012,bevelEnabled:false}),dk);s.position.z=.017;g.add(s);
 const rim=new THREE.Mesh(new THREE.TorusGeometry(.4,.018,8,40),ir);g.add(rim);const boss=new THREE.Mesh(new THREE.SphereGeometry(.07,16,10,0,PI*2,0,PI/2),ir);boss.rotation.x=PI/2;boss.position.z=.03;g.add(boss);
 for(let i=0;i<18;i++){const a=i/18*PI*2,r=new THREE.Mesh(new THREE.SphereGeometry(.014,6,4),ir);r.position.set(cos(a)*.355,sin(a)*.355,.022);g.add(r)}g.traverse(o=>o.castShadow=true);return g}
// Sigrun's great axe: a long haft that reaches below the hand that holds its end, two broad blades back to back
export function greatAxeMesh(){const g=new THREE.Group(),L=HM.LEN,w=mt('haft',0x6b4526,{roughness:.85}),ir=mt('blade',0xa8aeb8,{metalness:.88,roughness:.3}),dk=mt('grip',0x3a2414,{roughness:.8}),bk=mt('iron',0x6a6e76,{metalness:.85,roughness:.4});
 const h=new THREE.Mesh(new THREE.CylinderGeometry(.02,.025,L+.42,8),w);h.position.y=(L+.42)/2-.32;g.add(h);for(const y of[-.1,.25])g.add(Object.assign(new THREE.Mesh(new THREE.CylinderGeometry(.027,.027,.14,8),dk),{position:V(0,y,0)}));
 const s=new THREE.Shape();s.moveTo(.03,-.06);s.quadraticCurveTo(.12,-.09,.24,-.2);s.quadraticCurveTo(.3,0,.24,.2);s.quadraticCurveTo(.12,.09,.03,.06);s.lineTo(.03,-.06);
 for(const q of[1,-1]){const b=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.016,bevelEnabled:true,bevelSize:.008,bevelThickness:.01,bevelSegments:2}),ir);b.rotation.y=q>0?-PI/2:PI/2;b.position.set(q>0?.008:-.008,L-.05,0);g.add(b)}
 const c=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.16,8),bk);c.position.y=L-.05;const tp=new THREE.Mesh(new THREE.ConeGeometry(.025,.1,6),bk);tp.position.y=L+.08;g.add(c,tp);g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
// a war spear: the origin is where the hand holds it, a third of the way up; the shaft goes down 0.8 and up 1.15, a long leaf of iron on top
export function spearMesh(){const g=new THREE.Group(),wd=mt('ash',0x7a5a36,{roughness:.78}),st=mt('steel',0xc8ccd4,{metalness:.9,roughness:.28}),dk=mt('grip',0x3a2414,{roughness:.8}),ir=mt('iron',0x6a6e76,{metalness:.85,roughness:.4});
 const s=new THREE.Mesh(new THREE.CylinderGeometry(.012,.014,1.95,7),wd);s.position.y=.175;const wr=new THREE.Mesh(new THREE.CylinderGeometry(.017,.017,.2,7),dk);
 const lf=new THREE.Shape();lf.moveTo(0,0);lf.quadraticCurveTo(.034,.07,.03,.12);lf.quadraticCurveTo(.022,.21,0,.3);lf.quadraticCurveTo(-.022,.21,-.03,.12);lf.quadraticCurveTo(-.034,.07,0,0);
 const hd=new THREE.Mesh(new THREE.ExtrudeGeometry(lf,{depth:.006,bevelEnabled:true,bevelThickness:.004,bevelSize:.006,bevelSegments:1}),st);hd.position.set(0,1.2,-.003);const so=new THREE.Mesh(new THREE.CylinderGeometry(.016,.014,.08,7),ir);so.position.y=1.18;const ft=new THREE.Mesh(new THREE.ConeGeometry(.016,.07,7),ir);ft.position.y=-.82;ft.rotation.x=PI;
 g.add(s,wr,hd,so,ft);g.traverse(o=>o.castShadow=true);return g}
// ---- a figure for the barracks: twelve pictures of her round about (rendered from the sculpture, tx/merc_*.webp); the one that faces the
// camera is shown as the stand turns, so she turns on the stand like the weapons do
export function mercFigure(k){const img=(window.TX||{})['merc_'+k],t=new THREE.Texture(img||undefined);if(img){t.image=img;t.needsUpdate=true}t.colorSpace=THREE.SRGBColorSpace;t.repeat.set(1/12,1);t.anisotropy=4;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1.8),new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:.04,side:THREE.DoubleSide,depthWrite:true,fog:false}));m.position.y=.9;const g=new THREE.Group();g.add(m);
 g.tick=()=>{const sp=g.parent&&g.parent.parent;const a=sp?sp.rotation.y:0;m.rotation.y=-a;const f=((Math.round(-a/(2*PI)*12)%12)+12)%12;t.offset.x=f/12};return g}
// the ninja himself for the first stand, alive: he breathes, looks about, now and then takes aim; the hired one kneels to swear (hail)
export function ninjaFigure(army){const g=new THREE.Group(),kin=army.twin(g,1),id={},o={show:1};let t=0,oath=0;
 const draw=()=>{const c=t%8;kin.begin();kin.put(0,0,0,0,0,0,oath<=0&&c>4&&c<6.6,0,1,oath>0?cl(min((2.4-oath)*3,oath*2)):0,0,id,o);kin.end()};draw();
 // the stand asks for his size: the clay lies with its arms apart, so the size is told
 for(const m of kin.inst)m.geometry.boundingBox=new THREE.Box3(V(-.36,0,-.36),V(.36,1.86,.36));
 g.tick=dt=>{t+=dt;oath=max(0,oath-dt);draw()};g.hail=()=>{oath=2.4;t=0};return g}
// X: scene, troops, zombies, near(x,z,r), chest(z), damage(z,n), hp(n), dmg(), sides(), YO, ROT, toW, puff, burst(p,c,n,sp,sz), sfx, fx, shake(k), S
export function makeMercs(X){const {scene,troops}=X,v=V(),w=V();let fly=[];
 const count=()=>troops.filter(m=>m.merc&&m.hp>0).length,cost=k=>{const K=KINDS.find(q=>q.k===k);return Math.round((K.base+40*count())/5)*5};
 const foes=()=>X.zombies.filter(z=>!z.dead&&z.type!=='gold');
 const post=m=>{const V0=m.merc==='shield'?11.4:m.merc==='axe'?12.6:10.2;return X.toW(m.side,m.off,V0+X.YO)},out=m=>X.ROT[m.side];
 function hire(k){if(count()>=MAXM)return'full';const K=KINDS.find(q=>q.k===k);const open=X.sides(),n=s=>troops.filter(m=>m.merc&&m.hp>0&&m.side===s).length,s=[...open].sort((a,b)=>n(a)-n(b))[0],same=troops.filter(m=>m.merc===k&&m.side===s&&m.hp>0).length;
  const off=k==='shield'?(same?(same%2?1:-1)*1.6:0):(same%2?1:-1)*(k==='axe'?2.4:1.6)*(1+(same>>1)*.8);/* she comes out of the gate of her side, not through the wall */const [x,z]=X.toW(s,off*.25,8.7+X.YO);
  const o=zombieModel(K.body,null,false);o.g.position.set(x,X.gy(x,z),z);scene.add(o.g);const hp=X.hp(130*K.hp);
  const m={unit:true,merc:k,o,x,z,ry:X.ROT[s],side:s,off,hp,max:hp,cd:rnd(.2,.6),t:0,run:0,aim:0,fall:0,st:'go',hd:HM.makeHammer(),tt:0,bash:rnd(2,5),ki:0};o.cp=null;
  if(k==='axe'){m.W=greatAxeMesh();m.Bs=shieldMesh(0x5a3a24);m.Bs.scale.setScalar(.85);scene.add(m.W,m.Bs)}else if(k==='shield'){m.W=broadMesh();m.Sh=starShieldMesh();scene.add(m.W,m.Sh)}else{m.Sp=spearMesh();m.Ax=axeMesh();m.Bk=[spearMesh(),spearMesh()];m.W=m.Sp;m.inHand=true;m.back=2;m.arm='spear';scene.add(m.Sp,m.Ax,...m.Bk)}
  troops.push(m);X.burst(V(x,X.gy(x,z)+1,z),0xffc070,16,3,.5);return m}
 // ---- one step of the walk: she turns to where she goes and runs, the legs follow the speed
 function go(m,tx,tz,sp,dt){const dx=tx-m.x,dz=tz-m.z,d=hypot(dx,dz);if(d<.12){m.run+=(0-m.run)*min(1,dt*8);m.spd=(m.spd||0)*max(0,1-dt*9);return d}m.spd=(m.spd||0)+(min(sp,d*3.2)-(m.spd||0))*min(1,dt*(sp>(m.spd||0)?4.5:8));const k=min(d,max(m.spd,.4)*dt);m.x+=dx/d*k;m.z+=dz/d*k;m.ry+=wrap(atan2(dx,dz)-m.ry)*min(1,dt*8);m.run+=(min(1,m.spd/3.6)-m.run)*min(1,dt*8);return d}
 const face=(m,x,z,dt,k=9)=>{m.ry+=wrap(atan2(x-m.x,z-m.z)-m.ry)*min(1,dt*k)};
 // the foe she will take: the nearest one inside her ground, or whoever is beating a friend nearby
 function prey(m,leash){const [px,pz]=post(m);let b=null,bd=1e9;for(const z of foes()){const q=z.g.position,dp=hypot(q.x-px,q.z-pz),dm=hypot(q.x-m.x,q.z-m.z);if(dp>leash&&dm>3)continue;const s=dm+(z.prey&&z.prey.merc&&z.prey!==m?-2:0);if(s<bd){bd=s;b=z}}return b}
 // where her blow lands on the foe, so that part of it answers (see foes.js): the sweeps take the chest or the arm, the rising cut the belly, the blows from above the head,
 // the thrusts the belly; the side is the side she stands on
 const PART={gside:[1,3],gback:[1,3],grise:[2,1],gover:[0,0],scut:[1,3],sback:[3,1],sthrust:[2,2],sover:[0,1],side:[1,3],chop:[1,0],over:[0,0]};
 const hzOn=(z,m,f=1)=>{const P=m.stab?[2,2]:m.leap?[1,0]:m.spin?[1,3]:m.hd&&m.hd.b&&PART[m.hd.b.n]||[1,2],q=z.g.position,y=z.g.rotation.y,lx=(m.x-q.x)*cos(y)-(m.z-q.z)*sin(y);z.hz={p:P[random()<.6?0:1],s:lx>0?1:-1,f}};
 // a foe she kills goes the way her blow went: the sweeps throw it sideways along the swing, the rising cut lifts it, the blow from above drives it down,
 // the thrusts push it straight back
 const FLY={gside:[5,-1,1.1],gback:[5,1,1.1],grise:[4.5,0,5.5],gover:[6.5,0,.3],scut:[4,-.6,1],sback:[4,.6,1.4],sthrust:[4.5,0,.8],sover:[5.5,0,.3]};
 const throwOff=(z,m,d,dx,dz)=>{const k=m.spin?[6,-1,1.6]:m.stab?[4.2,0,.8]:m.leap?[5.5,0,2.2]:m.hd&&m.hd.b&&FLY[m.hd.b.n]||[4,0,1.1],sz=z.T&&z.T.size||1,ux=dx/d,uz=dz/d,lx=uz*k[1],lz=-ux*k[1],F=k[0]/sz;z.kv=[(ux*.8+lx*.7)*F,(uz*.8+lz*.7)*F];z.hv=k[2]/sz};
 const hurtAround=(m,r,arc,n,main,kb=0)=>{let k=0;const f=[sin(m.ry),cos(m.ry)];for(const z of foes()){const q=z.g.position,dx=q.x-m.x,dz=q.z-m.z,d=hypot(dx,dz);if(d>r)continue;if(d>.3&&(dx*f[0]+dz*f[1])/d<arc)continue;hzOn(z,m,z===main?1.2:.8);const hs_=m.hd&&m.hd.b&&/over$/.test(m.hd.b.n)||m.spin?.11:.07;z.hs=max(z.hs||0,hs_);m.hs=max(m.hs||0,hs_);X.damage(z,z===main?n:n*.6);if(z.dead&&!z.fell)throwOff(z,m,d||1,dx,dz);if(kb&&z.type!=='boss'&&!z.dead){const e=kb*(z.type==='brute'||z.type==='troll'?.35:1)/(d||1);q.x+=dx*e;q.z+=dz*e}k++}return k};
 function spark(p,c=0xffd080,n=10){X.burst(p,c,n,3.2,.35)}
 function axe(m,dt){if(m.hp<m.max*.28&&m.st!=='back'){m.st='back';X.say&&X.say('Отхожу!')}if(m.st==='back'){const [x,z]=X.toW(m.side,m.off*.6,8.6+X.YO);const d=go(m,x,z,4.2,dt);if(d<.3){face(m,...post(m),dt,4);if(!foes().some(z=>hypot(z.g.position.x-m.x,z.g.position.z-m.z)<4))m.hp=min(m.max,m.hp+m.max*.05*dt)}if(m.hp>m.max*.8)m.st='go';return}
  const f=prey(m,9);m.cd-=dt;if(f){const q=f.g.position,d=hypot(q.x-m.x,q.z-m.z);if(d>1.55&&!m.hd.b)go(m,q.x,q.z,4,dt);else{if(!m.spin)face(m,q.x,q.z,dt);m.run+=(0-m.run)*min(1,dt*8);const crowd=foes().filter(z=>hypot(z.g.position.x-m.x,z.g.position.z-m.z)<2.5).length;if(m.cd<=0&&!m.hd.b&&crowd>=3){const D0=X.dmg(),B=HM.strike(m.hd,'gside');m.spin={t:0,T:B.T*.9,r0:m.ry};m.cd=B.T+.5;m.hit={t:B.T*.55,f,n:D0*3.4,all:1}}else if(m.cd<=0&&!m.hd.b){const D0=X.dmg(),fin=f.hp<D0*4.4;const n=fin?'gover':['gside','gback','grise'][m.ki=(m.ki+1)%3];const B=HM.strike(m.hd,n);m.cd=B.T+.32;m.hit={t:B.T*B.hit,f,n:D0*(fin?5.5:4),fin}}}}
  else{const [x,z]=post(m);if(go(m,x,z,3.2,dt)<.3)face(m,...X.toW(m.side,m.off,40+X.YO),dt,3)}
  if(m.spin){const S_=m.spin;S_.t+=dt;const u=min(1,S_.t/S_.T);m.ry=S_.r0+u*u*(3-2*u)*PI*2;if(u>=1)m.spin=null}
  if(m.hit&&m.hit.all&&(m.hit.t-=dt)<=0){const h=m.hit;m.hit=null;const k=hurtAround(m,2.6,-1.1,h.n,h.f,1.1);const p=V(m.x,X.gy(m.x,m.z)+1.05,m.z);for(let i=0;i<8;i++){const a=i/8*PI*2;spark(V(m.x+sin(a)*1.5,p.y,m.z+cos(a)*1.5),0xff7040,4)}X.sfx(k?'hit':'swish',.4,.75,.1);if(k>1){X.shake(.18);flashAt(p,26,0xffa060)}}
  if(m.hit&&!m.hit.all&&(m.hit.t-=dt)<=0){const h=m.hit;m.hit=null;puffAt(m.x+sin(m.ry)*.4,m.z+cos(m.ry)*.4,2,h.fin?1:.6);const p=V(m.x+sin(m.ry)*1.1,X.gy(m.x,m.z)+1.1,m.z+cos(m.ry)*1.1);const k=hurtAround(m,2.1,.15,h.n,h.f,h.fin?1.4:.5);if(k){spark(p,0xff6040,h.fin?26:10);X.sfx('hit',.35,h.fin?.6:.9,.1);if(h.fin){X.shake(.25);X.burst(p,0xa00808,22,4.5,.6);flashAt(p,30,0xff8040)}}else X.sfx('swish',.2,1,.1)}}
 function shield(m,dt){if(m.lb!==undefined&&m.hp<m.lb-.3&&!m.hd.b&&m.hp>0){const d=m.lb-m.hp;m.hp+=d*.55;m.blk=.34;const a=palmAt(m.o,BONE.HAL,V()).add(V(sin(m.ry)*.3,0,cos(m.ry)*.3));spark(a,0xfff0c0,6);X.sfx('sword',.18,1.7,.1)}m.hp=min(m.max,m.hp+m.max*.012*dt);m.lb=m.hp;const f=prey(m,7.5);m.cd-=dt;m.bash-=dt;
  if(f){const q=f.g.position,d=hypot(q.x-m.x,q.z-m.z);if(d>1.4&&!m.hd.b)go(m,q.x,q.z,3,dt);else{face(m,q.x,q.z,dt);m.run+=(0-m.run)*min(1,dt*8);
    const near=foes().filter(z=>hypot(z.g.position.x-m.x,z.g.position.z-m.z)<2.7);if(m.bash<=0&&near.length){m.bash=7;m.sb=.35;const p=V(m.x+sin(m.ry)*.8,X.gy(m.x,m.z)+1.1,m.z+cos(m.ry)*.8);for(const z of near){if(z.type!=='boss')z.stun=max(z.stun||0,1.3);const e=z.g.position,dd=hypot(e.x-m.x,e.z-m.z)||1;e.x+=(e.x-m.x)/dd*.9;e.z+=(e.z-m.z)/dd*.9;X.damage(z,X.dmg()*1.2)}
     // the blow of the shield calls them onto her: for a while they want nobody else
     for(const z of foes()){const e=z.g.position;if(hypot(e.x-m.x,e.z-m.z)<7.5){z.tb=m;z.tt=performance.now()+6000}}X.burst(p,0xffe0a0,24,4,.45);X.sfx('gate',.3,1.6,.1);X.shake(.15);flashAt(p,22,0xfff0d0)}
    else if(m.cd<=0&&!m.hd.b){const D0=X.dmg(),fin=f.hp<D0*2;if(fin){m.sb=.35;if(f.type!=='boss')f.stun=max(f.stun||0,.8)}const B=HM.strike(m.hd,fin?'sover':['scut','sback','sthrust'][m.ki=(m.ki+1)%3]);m.cd=B.T+.25;m.hit={t:B.T*B.hit,f,n:D0*(fin?2.6:1.6),fin}}}}
  else{const [x,z]=post(m);if(go(m,x,z,2.6,dt)<.3)face(m,...X.toW(m.side,m.off,40+X.YO),dt,3)}
  if(m.hit&&(m.hit.t-=dt)<=0){const h=m.hit;m.hit=null;puffAt(m.x+sin(m.ry)*.4,m.z+cos(m.ry)*.4,2,.55);const p=V(m.x+sin(m.ry)*1,X.gy(m.x,m.z)+1.1,m.z+cos(m.ry)*1);if(hurtAround(m,1.9,.35,h.n,h.f)){spark(p,0xfff0c0,h.fin?20:8);X.sfx('sword',.3,h.fin?.8:1.2,.1);if(h.fin){X.burst(p,0xa00808,16,4,.5);flashAt(p,24,0xe0ecff)}}}}
 // Randi: throw from afar; draw the next spear from the back; stab one who comes close, or step away; when no spear is left, the axe;
 // between fights she goes to pick up her spears where they fell
 let lost=[],was=false;const nearFoe=(m,r)=>{let b=null,bd=r;for(const z of foes()){const q=z.g.position,d=hypot(q.x-m.x,q.z-m.z);if(d<bd){bd=d;b=z}}return b};
 function spear(m,dt){m.cd-=dt;
  if(m.dodge){const D=m.dodge;D.t+=dt;const k=dt*7.5*(1-D.t/.5);m.x+=D.dx*k;m.z+=D.dz*k;m.run=0;if(D.t>.5){m.dodge=null;m.cd=min(m.cd,.15)}return}
  if(m.draw){const D=m.draw;D.t+=dt;if(D.t>=.26&&!D.got){D.got=1;m.back--;m.inHand=true}if(D.t>.5)m.draw=null;return}
  if(m.pick){const P=m.pick;P.t+=dt;if(P.t>=.32&&!P.got){P.got=1;scene.remove(P.L.mesh);lost=lost.filter(q=>q!==P.L);if(!m.inHand){m.inHand=true;m.arm='spear';m.W=m.Sp;m.hd.b=null}else m.back=min(2,m.back+1)}if(P.t>.6)m.pick=null;return}
  if(m.stab){const T=m.stab;T.t+=dt;if(!T.f.dead)face(m,T.f.g.position.x,T.f.g.position.z,dt,12);if(T.t>=.27&&!T.done){T.done=1;const p=V(m.x+sin(m.ry)*1.5,X.gy(m.x,m.z)+1.1,m.z+cos(m.ry)*1.5);if(hurtAround(m,2.3,.55,T.n,T.f)){spark(p,0xffd080,9);X.sfx('hit',.3,1.2,.1)}else X.sfx('swish',.22,1.3,.1)}if(T.t>.5){m.stab=null;m.cd=.35}return}
  if(m.leap){const T=m.leap;T.t+=dt;if(!T.f.dead&&T.t<.4){const q=T.f.g.position;face(m,q.x,q.z,dt,12);const d=hypot(q.x-m.x,q.z-m.z);if(d>1.1&&T.t>.15){const k=min(d-1.1,dt*5.5);m.x+=(q.x-m.x)/d*k;m.z+=(q.z-m.z)/d*k}}
   if(T.t>=.6&&!T.done){T.done=1;const p=V(m.x+sin(m.ry)*1.1,X.gy(m.x,m.z)+.4,m.z+cos(m.ry)*1.1);if(!T.f.dead)X.damage(T.f,T.n);hurtAround(m,1.6,.3,T.n*.3,null);X.burst(p,0xa00808,22,4.5,.6);spark(p,0xff4020,20);X.sfx('hit',.4,.6,.1);X.shake(.22);flashAt(p,28,0xff7040)}if(T.t>.95){m.leap=null;m.cd=.5}return}
  if(m.thr){const T=m.thr;T.t+=dt;if(!T.f.dead)face(m,T.f.g.position.x,T.f.g.position.z,dt,12);if(T.t>=T.R&&!T.out){T.out=1;m.inHand=false;const D0=X.dmg(),fin=T.f.hp<D0*3.4;throwAt(m,T.f,D0*(fin?4.6:3.4)*(T.k==='jump'?1.15:1),fin);X.sfx('swish',.32,T.k==='low'?1.3:1.05,.1)}if(T.t>T.R+.33){m.thr=null;m.cd=.55;if(!m.inHand&&m.back>0)m.draw={t:0};else if(!m.inHand){m.arm='axe';m.W=m.Ax}}return}
  // no spear left: the little axe, face to face
  if(m.arm==='axe'){const f=prey(m,8);if(f){const q=f.g.position,d=hypot(q.x-m.x,q.z-m.z);if(d>1.45&&!m.hd.b)go(m,q.x,q.z,4.2,dt);else{face(m,q.x,q.z,dt);m.run+=(0-m.run)*min(1,dt*8);if(m.cd<=0&&!m.hd.b){const D0=X.dmg(),fin=f.hp<D0*3;const B=HM.strike(m.hd,fin?'over':['side','chop'][m.ki=(m.ki+1)%2]);m.cd=B.T+.3;m.hit={t:B.T*B.hit,f,n:D0*(fin?3.4:2.2),fin}}}}
   if(m.hit&&(m.hit.t-=dt)<=0){const h=m.hit;m.hit=null;const p=V(m.x+sin(m.ry)*1,X.gy(m.x,m.z)+1.1,m.z+cos(m.ry)*1);if(hurtAround(m,1.9,.3,h.n,h.f)){spark(p,0xff6040,h.fin?20:8);X.sfx('hit',.3,h.fin?.7:1,.1)}else X.sfx('swish',.2,1.1,.1)}
   if(!f&&!m.hd.b&&!gather(m,dt)){const [x,z]=post(m);if(go(m,x,z,3,dt)<.3)face(m,...X.toW(m.side,m.off,40+X.YO),dt,3)}return}
  const close=nearFoe(m,3.2);
  if(close&&!m.dodge&&(m.dgT=(m.dgT||0)-dt)<=0&&foes().filter(z=>hypot(z.g.position.x-m.x,z.g.position.z-m.z)<2.6).length>=2){let sx=0,sz=0;for(const z of foes()){const q=z.g.position,d=hypot(q.x-m.x,q.z-m.z);if(d<4){sx+=(m.x-q.x)/(d||1);sz+=(m.z-q.z)/(d||1)}}const l=hypot(sx,sz)||1,[px,pz]=post(m);let dx=sx/l,dz=sz/l;if(hypot(m.x+dx*3-px,m.z+dz*3-pz)>8){dx=(px-m.x)/(hypot(px-m.x,pz-m.z)||1);dz=(pz-m.z)/(hypot(px-m.x,pz-m.z)||1)}m.dodge={t:0,dx,dz};m.dgT=2.2;X.sfx('swish',.2,1.5,.1);puffAt(m.x,m.z,3,.8);return}
  if(close){const q=close.g.position,dd=hypot(q.x-m.x,q.z-m.z),D0=X.dmg(),[px,pz]=post(m);
   // nearly dead: a leap and a blow from above
   if(close.hp<D0*2.8&&m.cd<=0){m.leap={t:0,f:close,n:D0*5};return}
   if(dd<1.8||hypot(m.x-px,m.z-pz)>6.5){face(m,q.x,q.z,dt);m.run+=(0-m.run)*min(1,dt*8);if(m.cd<=0)m.stab={t:0,f:close,n:D0*2.2};return}
   const dx=m.x-q.x,dz=m.z-q.z,d=dd||1,tx=m.x+dx/d*3,tz=m.z+dz/d*3;go(m,hypot(tx-px,tz-pz)<7?tx:px,hypot(tx-px,tz-pz)<7?tz:pz,4.4,dt);return}
  const f=prey(m,15);if(f){const q=f.g.position,d=hypot(q.x-m.x,q.z-m.z);if(d>15)go(m,q.x,q.z,3.4,dt);else{face(m,q.x,q.z,dt);m.run+=(0-m.run)*min(1,dt*8);if(m.cd<=0){const D0=X.dmg(),k=f.hp<D0*3.4||(m.tk=(m.tk||0)+1)%4===3?'jump':m.tk%3===1?'low':'over';m.thr={t:0,f,k,R:k==='jump'?.6:k==='low'?.4:.52}}}}
  else if(!gather(m,dt)){const [x,z]=post(m);if(go(m,x,z,3,dt)<.3)face(m,...X.toW(m.side,m.off,40+X.YO),dt,3)}}
 // the spears that fell near her ground: she walks to the nearest and stoops for it
 function gather(m,dt){if(m.back>=2&&m.inHand)return false;if(nearFoe(m,7))return false;const [px,pz]=post(m);let b=null,bd=1e9;for(const L of lost){if(hypot(L.x-px,L.z-pz)>16)continue;const d=hypot(L.x-m.x,L.z-m.z);if(d<bd){bd=d;b=L}}if(!b)return false;if(go(m,b.x,b.z,3.6,dt)<.75){face(m,b.x,b.z,dt);m.pick={t:0,L:b}}return true}
 // a spear sticks in the ground where it came down: leaning, the head in the earth
 function plant(J,x,z,yaw){const y=X.gy(x,z),a=.35+random()*.25,h=V(sin(yaw)*sin(a),-cos(a),cos(yaw)*sin(a));J.quaternion.setFromUnitVectors(V(0,1,0),h);J.position.set(x,y,z).addScaledVector(h,-1.3);lost.push({mesh:J,x,z})}
 function throwAt(m,f,n,fin){const a=palmAt(m.o,BONE.HAR,V()),to=X.chest(f),J=spearMesh();scene.add(J);const d=a.distanceTo(to);fly.push({J,a,to,f,n,fin,t:0,T:max(.24,d/22),arc:.1*d,yaw:m.ry,m})}
 function flyStep(dt){for(let i=fly.length-1;i>=0;i--){const q=fly[i];q.t+=dt;if(!q.f.dead)q.to.lerp(X.chest(q.f),min(1,dt*6));const k=min(1,q.t/q.T);v.lerpVectors(q.a,q.to,k);v.y+=sin(k*PI)*q.arc;w.lerpVectors(q.a,q.to,min(1,k+.03));w.y+=sin(min(1,k+.03)*PI)*q.arc;q.J.position.copy(v);q.J.quaternion.setFromUnitVectors(V(0,1,0),w.sub(v).normalize());q.J.position.addScaledVector(w,-1.3);if(!q.rib)q.rib=q.m.frib||(q.m.frib=makeRib(0xfff4d8));q.J.updateMatrixWorld();ta.set(0,.3,0).applyMatrix4(q.J.matrixWorld);tb.set(0,1.45,0).applyMatrix4(q.J.matrixWorld);ribPush(q.rib,ta,tb,.7);
   if(k>=1){fly.splice(i,1);const e=q.to;plant(q.J,e.x+sin(q.yaw)*(q.fin?2.2:.7),e.z+cos(q.yaw)*(q.fin?2.2:.7),q.yaw);if(!q.f.dead){q.f.hz={p:random()<.2?0:random()<.6?1:2,s:random()<.5?1:-1,f:q.fin?1.5:1.1};X.damage(q.f,q.n);if(q.f.dead&&!q.f.fell){const sz=q.f.T&&q.f.T.size||1,F=(q.fin?8:5)/sz;q.f.kv=[sin(q.yaw)*F,cos(q.yaw)*F];q.f.hv=(q.fin?2:1)/sz}if(q.fin)for(const z of foes())if(z!==q.f&&hypot(z.g.position.x-e.x-sin(q.yaw)*1.2,z.g.position.z-e.z-cos(q.yaw)*1.2)<1.2)X.damage(z,q.n*.5);spark(q.to.clone(),q.fin?0xff3020:0xffd080,q.fin?22:9);if(q.fin){X.burst(q.to.clone(),0xa00808,18,4,.5);X.shake(.12);flashAt(q.to,22,0xffc080)}X.sfx('hit',.25,1.1,.1)}}}}
 // ---- how Randi stands and moves. Standing: the spear upright at her right side like a staff, the weight on the right leg, the left knee
 // eased and the hip cocked; walking: the spear sloped forward; running: held low and level by the middle. The throw: she turns the right
 // shoulder back and lifts the spear over it, the left arm points at the foe, then the trunk turns through, the left foot steps and the arm whips
 // forward. The stab: pull back, then drive with a step. The leap: down into a crouch, up with the spear overhead, point down
 const KP=(o)=>({w:1,y:0,tilt:0,ty:0,tz:0,hx:0,step:0,soft:1,lf:[0,0,0],a:[-.2,1.15,.3],b:[.22,1.1,.12],d:[0,1,.2],...o});
 const THROW=[[0,KP({})],[.14,KP({lf:[0,.08,.1],y:-.03,tilt:-.05,ty:.35,a:[-.25,1.42,.55],b:[.24,1.45,-.1],d:[0,.25,1]})],[.32,KP({y:-.06,tilt:-.18,ty:.75,tz:-.08,hx:-.05,step:.5,a:[-.22,1.5,.62],b:[.3,1.55,-.38],d:[0,.2,1]})],[.44,KP({y:-.05,tilt:-.05,ty:.3,tz:-.04,step:.9,a:[-.3,1.25,.25],b:[.26,1.68,-.05],d:[0,.3,1]})],[.52,KP({y:-.07,tilt:.3,ty:-.6,tz:.05,step:1.1,a:[-.32,1.1,.05],b:[.18,1.62,.55],d:[0,.05,1]})],[.66,KP({y:-.08,tilt:.42,ty:-.9,tz:.07,step:1.15,lf:[1,.1,.15],a:[-.3,1.05,.0],b:[.02,1.1,.45],d:[-.2,-.6,.8]})],[.85,KP({y:-.03,tilt:.1,ty:-.2,step:.4,b:[.2,1.1,.15],d:[0,.9,.3]})],[1,KP({})]];
 const THROWL=[[0,KP({})],[.16,KP({y:-.1,tilt:.1,ty:.5,tz:-.06,step:-.2,a:[-.3,1.25,.5],b:[.32,1.05,-.15],d:[.1,.1,1]})],[.36,KP({y:-.16,tilt:.14,ty:1.0,tz:-.1,step:.3,a:[-.3,1.3,.58],b:[.4,.95,-.35],d:[.15,.05,1]})],[.46,KP({y:-.15,tilt:.12,ty:.4,step:.8,a:[-.34,1.15,.25],b:[.36,1.0,0],d:[.1,.08,1]})],[.52,KP({y:-.13,tilt:.25,ty:-.7,tz:.06,step:1.0,a:[-.34,1.05,.0],b:[.15,1.08,.5],d:[0,.06,1]})],[.68,KP({y:-.1,tilt:.3,ty:-.95,tz:.08,step:1.05,lf:[1,.08,.12],a:[-.3,1.02,-.02],b:[-.05,1.0,.4],d:[-.4,-.4,.8]})],[.86,KP({y:-.04,tilt:.1,ty:-.2,step:.35,b:[.2,1.08,.15],d:[0,.9,.3]})],[1,KP({})]];
 // the stab: both hands on the shaft, the spear draws back under the arm, waits, the front foot drives in with the point and the body behind it, then she springs back to guard
 const STAB=[[0,KP({})],[.3,KP({y:-.05,tilt:-.04,ty:.45,step:-.35,a:[-.04,1.12,.12],b:[.2,1.1,-.25],d:[0,.06,1]})],[.4,KP({y:-.06,tilt:-.05,ty:.5,step:-.4,a:[-.04,1.12,.1],b:[.2,1.1,-.28],d:[0,.05,1]})],[.56,KP({y:-.12,tilt:.32,ty:-.5,step:1.3,a:[-.04,1.14,.72],b:[.12,1.12,.38],d:[0,.03,1]})],[.68,KP({y:-.12,tilt:.3,ty:-.45,step:1.25,a:[-.04,1.13,.75],b:[.12,1.11,.42],d:[0,.02,1]})],[1,KP({})]];
 function KF(L,u){let i=1;while(i<L.length-1&&u>L[i][0])i++;const [t0,A_]=L[i-1],[t1,B_]=L[i],k0=cl((u-t0)/(t1-t0)),k=k0*k0*(3-2*k0),f=(x,y)=>x+(y-x)*k,g=(x,y)=>x.map((q,j)=>f(q,y[j]));
  const lf=k<.5?A_.lf:B_.lf,lw=A_.lf[0]===B_.lf[0]?f(1,1):k<.5?1-k*2:(k-.5)*2,ly=A_.lf[0]===B_.lf[0]?f(A_.lf[1],B_.lf[1]):lf[1]*lw,lz=A_.lf[0]===B_.lf[0]?f(A_.lf[2],B_.lf[2]):lf[2]*lw;
  return{w:1,soft:1,y:f(A_.y,B_.y),tilt:f(A_.tilt,B_.tilt),ty:f(A_.ty,B_.ty),tz:f(A_.tz,B_.tz),hx:f(A_.hx,B_.hx),step:f(A_.step,B_.step),lift:ly>.002?[lf[0],ly,lz]:undefined,hold:{a:g(A_.a,B_.a),b:g(B_.b.length?A_.b:A_.b,B_.b),d:g(A_.d,B_.d),w:1}}}
 function randi(m,dt){const run=m.run,T=m.thr,S_=m.stab,L=m.leap,D=m.draw,P=m.pick,sm=x=>x*x*(3-2*x);
  // three ways of throwing: over the shoulder; low from the side, quick, crouched; a leap with the throw at the top of it, for the strongest one
  if(T){const u=T.t*.52/T.R,lo=T.k==='low'?1:0,jp=T.k==='jump'?1:0,c=KF(lo?THROWL:THROW,cl(u));c.jaw=u<.42?.01:(jp?.9:.45)*sin(cl((u-.42)/.3)*PI);
   if(jp){c.lift=u<.5?[1,.12*sm(cl(u/.3)),-.06]:c.lift;c.step*=.5;c.tilt+=.08*sm(cl((u-.45)/.1))}return c}
  if(S_){const c=KF(STAB,cl(S_.t/.5)),u=S_.t/.5;c.jaw=u<.45?.01:.4*sin(cl((u-.45)/.3)*PI);return c}
  if(L){const t=L.t,c=t<.18?sm(t/.18):t<.4?1-sm((t-.18)/.22):t>.6?cl((t-.6)/.15)*(1-cl((t-.8)/.15)):0,up=t>.6?1-sm(cl((t-.6)/.08)):sm(cl((t-.18)/.25)),dn=t>.6?1:0;
   return{w:1,y:-.32*c,tilt:.2*c+.25*dn-.1*up,hold:{a:[-.05,1.45+.35*up,.3],b:[.14,1.55+.45*up-.55*dn,.25+.25*dn],d:[0,-.9,.45],w:1}}}
  if(m.dodge){const k=sin(cl(m.dodge.t/.5)*PI),sd=m.dodge.s||0;return{w:1,y:-.28*k*(sd?.6:1),tilt:-.15*k*(sd?.3:1),tz:sd*.28*k,lift:sd?[sd>0?0:1,.08*k,0]:undefined,hold:{a:[-.25,1.2,.2],b:[.2,1.1,-.05],d:[0,.3,1],w:1}}}
  if(D){const k=sin(cl(D.t/.5)*PI);return{w:1,ty:.25*k,tilt:-.04*k,hold:{a:null,b:[.2+.02*k,1.15+.6*k,.12-.35*k],d:[0,1,.1-.6*k],w:1}}}
  if(P){const k=sin(cl(P.t/.6)*PI);return{w:1,y:-.42*k,tilt:.5*k,hold:{a:null,b:[.2,1.05-.55*k,.12+.3*k],d:[0,1,.1],w:.9}}}
  if(!m.inHand)return{w:1,tilt:.03,tz:.05,hold:{a:null,b:[.24,1.0,.05],d:[0,1,0],w:.3}};
  if(run>.55)return{w:1,tilt:.08,hold:{a:null,b:[.2,1.02,.1],d:[0,.15,1],w:.85}};
  if(run>.08)return{w:1,tilt:.03,hold:{a:null,b:[.21,1.08,.12],d:[0,1,.35],w:.8}};
  if(m.rest)return stance(m,dt);m.sn=null;
  return{w:1,tilt:.02,tz:.07,lift:[0,.025,.05],hold:{a:null,b:[.22,1.07,.1],d:[0,1,.04],w:.85}}}
 // what she carries: the spear in the right hand, the little axe hanging in the left, the spears left on her back across the sling
 const q0=new THREE.Quaternion(),Y=V(0,1,0);
 function randiGear(m,o,p){const sc=o.g.scale.x,dead=m.hp<=0;q0.identity();
  if(m.arm==='axe'){m.Sp.visible=false;const a=palmAt(o,BONE.HAR,v);m.Ax.visible=!dead;m.Ax.scale.setScalar(1);HM.place(m.Ax,m.hd,p,m.ry,sc,a)}
  else{m.Sp.visible=m.inHand&&!dead;if(m.Sp.visible){const a=palmAt(o,BONE.HAR,v),T=m.thr,run=m.run;
    if(T&&T.t<T.R)w.set(sin(m.ry),.25,cos(m.ry));else if(m.stab)w.set(sin(m.ry),.05,cos(m.ry));else if(m.leap)w.set(sin(m.ry)*.45,-.9,cos(m.ry)*.45);else if(m.rest&&m.cp0&&m.cp0.hold&&m.cp0.hold.d){const d=m.cp0.hold.d,c=cos(m.ry),n=sin(m.ry);w.set(d[0]*c+d[2]*n,d[1],-d[0]*n+d[2]*c)}else{const f=run>.55?1:run>.08?.35:.04;w.set(sin(m.ry)*f,run>.55?.15:1,cos(m.ry)*f)}
    q0.setFromUnitVectors(Y,w.normalize());if(m.spOk)m.Sp.quaternion.slerp(q0,min(1,(1/60)*(m.thr||m.stab||m.leap?22:12)*60*(m.dt||1/60)));else{m.Sp.quaternion.copy(q0);m.spOk=1}m.Sp.position.copy(a);m.Sp.scale.setScalar(sc)}else m.spOk=0
   // the axe hangs from the left hand, its head down
   const b=palmAt(o,BONE.HAL,V());m.Ax.visible=!dead;m.Ax.quaternion.setFromAxisAngle(V(1,0,0),PI);q0.setFromAxisAngle(Y,m.ry);m.Ax.quaternion.premultiply(q0);m.Ax.position.copy(b).add(V(0,.1*sc,0));m.Ax.scale.setScalar(sc*.8)}
  const c=boneAt(o,BONE.CHE,V()),dir=boneDir(o,BONE.CHE,.54,.84,0,V()).normalize();
  m.Bk.forEach((J,i)=>{J.visible=!dead&&i<m.back;if(!J.visible)return;const off=boneDir(o,BONE.CHE,-.02-.025*i,-.05,-.17-.03*i,V()).multiplyScalar(sc);J.quaternion.setFromUnitVectors(Y,dir);J.position.copy(c).add(off).addScaledVector(dir,-.15*sc);J.scale.setScalar(sc)})}
 // ---- the pose: walking or standing with the weapon ready, the blows of the hammer rig; Randi's own throw; Hild's shield on the left forearm
 // ---- what makes a blow seen: a ribbon of light behind the edge while it cuts, a short streak behind a flying spear, dust where a foot
 // strikes the ground hard (a leap, a landing, a start, a sudden stop, the steps of a run)
 const RN=18,ribs=[];let fT=0;const flashAt=(p,k,c)=>{flash0(p,k,c);fT=.45};
 function makeRib(col){const pos=new Float32Array(RN*2*3),cl_=new Float32Array(RN*2*4),ix=[];for(let i=0;i<RN-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('color',new THREE.BufferAttribute(cl_,4).setUsage(THREE.DynamicDrawUsage));g.setIndex(ix);g.setDrawRange(0,0);
  const o=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false}));o.frustumCulled=false;o.renderOrder=3;scene.add(o);
  const c=new THREE.Color(col),R={o,L:[],c};ribs.push(R);return R}
 function ribPush(R,a,b,k=1){R.L.unshift({a:a.clone(),b:b.clone(),t:0,k});if(R.L.length>RN)R.L.pop()}
 function ribStep(dt){for(const R of ribs){for(const q of R.L)q.t+=dt;while(R.L.length&&R.L[R.L.length-1].t>.16)R.L.pop();const n=R.L.length,P=R.o.geometry.attributes.position,C=R.o.geometry.attributes.color;
   for(let i=0;i<n;i++){const q=R.L[i],f=(1-q.t/.16)*(1-i/RN)*q.k;P.setXYZ(i*2,q.a.x,q.a.y,q.a.z);P.setXYZ(i*2+1,q.b.x,q.b.y,q.b.z);C.setXYZW(i*2,R.c.r*f,R.c.g*f,R.c.b*f,f*.15);C.setXYZW(i*2+1,R.c.r*f,R.c.g*f,R.c.b*f,f)}
   P.needsUpdate=C.needsUpdate=true;R.o.geometry.setDrawRange(0,n>1?(n-1)*6:0)}}
 const TIP={axe:[V(0,HM.LEN-.24,0),V(0,HM.LEN+.12,0)],shield:[V(0,.42,0),V(0,.75,0)],spear:[V(0,1.05,0),V(0,1.5,0)],hand:[V(0,HM.LEN-.2,0),V(0,HM.LEN+.05,0)]},ta=V(),tb=V();
 function edge(m){const W=m.merc==='spear'?(m.arm==='axe'?m.Ax:m.Sp):m.W;if(!W||!W.visible)return;const T=m.merc==='spear'?(m.arm==='axe'?TIP.hand:TIP.spear):TIP[m.merc];
  const swing=m.hd&&m.hd.b&&m.hd.b.u>.4&&m.hd.b.u<.76,cut=swing||m.spin||m.stab&&m.stab.t>.18&&m.stab.t<.4||m.leap&&m.leap.t>.5&&m.leap.t<.72;
  if(!m.rib)m.rib=makeRib(m.merc==='axe'?0xffb070:m.merc==='shield'?0xd8e4ff:0xfff0c8);if(cut){W.updateMatrixWorld();ta.copy(T[0]).applyMatrix4(W.matrixWorld);tb.copy(T[1]).applyMatrix4(W.matrixWorld);ribPush(m.rib,ta,tb,m.spin?1.3:1)}}
 // dust: soft brown clouds that swell and fade
 let dustT=null;const dust=[];
 function puffAt(x,z,n=3,s=1){if(X.S.cine||X.S.film)return;if(!dustT){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(150,130,104,.55)');r.addColorStop(.6,'rgba(130,112,90,.2)');r.addColorStop(1,'rgba(120,100,80,0)');g.fillStyle=r;g.fillRect(0,0,64,64);dustT=new THREE.CanvasTexture(c)}
  for(let i=0;i<n;i++){let d=dust.find(q=>q.t>=q.T);if(!d){if(dust.length>=40)return;d={s:new THREE.Sprite(new THREE.SpriteMaterial({map:dustT,transparent:true,depthWrite:false,fog:true})),t:1,T:1};scene.add(d.s);dust.push(d)}
   const a=random()*PI*2,r=random()*.25*s;d.s.position.set(x+cos(a)*r,X.gy(x,z)+.12,z+sin(a)*r);d.v=V(cos(a)*.5*s,.25+random()*.3,sin(a)*.5*s);d.t=0;d.T=.6+random()*.5;d.z=.35*s+random()*.2;d.s.visible=true}}
 function dustStep(dt){for(const d of dust){if(d.t>=d.T){d.s.visible=false;continue}d.t+=dt;const u=d.t/d.T;d.s.position.addScaledVector(d.v,dt);d.v.multiplyScalar(1-dt*2.5);d.s.scale.setScalar(d.z*(1+u*1.6));d.s.material.opacity=(1-u)*(1-u)*.9}}
 function feet(m,dt){const sp=m.spd||0,pv=m.psp??sp;m.psp=sp;if(abs(sp-pv)/max(dt,1e-3)>14&&(sp>2.5||pv>2.5))puffAt(m.x,m.z,2,.8);const ph=m.o.b.ph||0,s=Math.floor(ph*2);if(sp>3&&s!==m.fs){m.fs=s;puffAt(m.x-sin(m.ry)*.15,m.z-cos(m.ry)*.15,1,.55)}
  const air=(m.leap&&m.leap.t>.18&&m.leap.t<.62)||(m.thr&&m.thr.k==='jump'&&m.thr.t>m.thr.R*.55&&m.thr.t<m.thr.R+.18)||(m.merc==='axe'&&m.hd.b&&m.hd.b.n==='gover'&&m.hd.b.u>.3&&m.hd.b.u<.58&&m.hit&&m.hit.fin);if(m.air&&!air){puffAt(m.x,m.z,5,1.2);m.ld=.34}m.air=air}
 // ---- at rest each woman has her own ways of standing, like the warrior woman by the throne: they take turns, the weight goes from one leg to
 // the other, the eyes wander; when a foe comes in sight or she has to move, the stance lets go. A stance gives the pose (the hands in the
 // measures of her body, x to her right, y up, z forward; d where the weapon points; g how far the hand holds from the end of the weapon)
 // and where she looks: f(t) with t the seconds since it began
 const STANCE={
  spear:{
   staff:{T:[6,10],f:t=>({tilt:.02,tz:.07,lift:[0,.025,.05],hold:{a:null,b:[.22,1.07,.1],d:[0,1,.04],w:.85}})},
   lean:{T:[5,8],f:t=>({tilt:.07,tz:-.06,ty:.12,lift:[1,.035,-.05],hold:{a:[.05,1.24,.27],b:[.13,1.33,.25],d:[0,1,.03],w:1}})},
   yoke:{T:[5,8],f:t=>({tilt:-.03,tz:.04+.02*sin(t*1.1),hx:-.05,hold:{a:[-.3,1.5,-.05],b:[.3,1.5,-.05],d:[-1,0,-.05],w:1}})},
   scan:{T:[4,6],look:t=>[.5*sin(t*.5),-.06],f:t=>({tilt:-.04,tz:.05,hx:-.08,hold:{a:[-.05,1.63,.14],b:[.22,1.07,.1],d:[0,1,.04],w:.9}})},
   hip:{T:[5,8],f:t=>({tilt:.0,tz:.1+.025*sin(t*.6),hx:.04,ty:-.08,lift:[0,.03,.06],hold:{a:[-.17,1.0,.0],b:[.22,1.07,.1],d:[0,1,.04],w:1}})},
   tuck:{T:[2.4,2.4],f:t=>{const u=sin(cl(t/2.4)*PI);return{tz:.06,hx:.12*u,ty:.1*u,hold:{a:[-.09+.02*u,1.25+.36*u,.06+.04*u],b:[.22,1.07,.1],d:[0,1,.04],w:1}}}},
   twirl:{T:[1.6,1.6],f:t=>{const a=sm(cl(t/1.4))*PI*4;return{tilt:.03,ty:-.1,hold:{a:null,b:[.24,1.22,.27],d:[0,cos(a),sin(a)],w:1}}}}},
  axe:{
   carry:{T:[6,10],f:t=>({tilt:.02,tz:-.06,lift:[1,.02,.04],hold:{a:null,b:[.2,1.25,.17],d:[-.2,.62,-.76],g:.18,w:1}})},
   hip:{T:[5,8],f:t=>({tilt:.0,tz:-.1+.02*sin(t*.5),hx:.03,lift:[1,.03,.06],hold:{a:[-.17,1.0,.0],b:[.2,1.25,.17],d:[-.2,.62,-.76],g:.18,w:1}})},
   rest:{T:[6,9],f:t=>({tilt:.08,ty:.08,tz:.05,hold:{a:[-.03,1.07,.33],b:[.06,1.05,.33],d:[0,-1,.04],g:0,w:1}})},
   stretch:{T:[3,3],f:t=>{const u=sin(cl(t/3)*PI);return{tilt:-.05*u,hx:-.25*u+.15*sin(t*2.2)*u,ty:.3*sin(t*2.1)*u,hold:{a:[-.06,1.55+.05*u,-.08],b:[.24,1.0,.08],d:[0,-1,.12],g:.1,w:1}}}},
   swing:{T:[3.2,3.2],f:t=>{const s=sin(t*2.6);return{ty:-.35*s,tilt:.06,tz:.04*s,hold:{a:null,b:[.18+.12*s,1.02,.26],d:[.75*s,-.25,1],g:.12,w:1}}}}},
  shield:{
   guard:{T:[6,10],f:t=>({tilt:.05,tz:.03,hold:{a:[-.2,1.24,.33],b:[.25,1.04,.2],d:[0,.3,1],g:.09,w:1}})},
   rest:{T:[6,9],f:t=>({tilt:.0,tz:-.07,lift:[1,.025,.04],hold:{a:[-.26,.9,.2],b:[.24,1.0,.07],d:[0,-1,.1],g:.09,w:1}})},
   shift:{T:[5,8],f:t=>({tilt:.0,tz:.09+.03*sin(t*.5),hx:.05*sin(t*.3),ty:.06,lift:[0,.03,.06],hold:{a:[-.27,.95,.18],b:[.24,1.0,.07],d:[0,-1,.1],g:.09,w:1}})},
   salute:{T:[2.6,2.6],f:t=>{const u=sin(cl(t/2.6)*PI);return{tilt:-.03*u,hx:-.05,hold:{a:[-.22,1.12,.28],b:[.06+.16*(1-u),1.15+.37*u,.22],d:[0,.25+.75*u,1-.95*u],g:.09,w:1}}}},
   tap:{T:[3,3],f:t=>{const k=max(0,sin(t*7));return{tilt:.04,hold:{a:[-.2,1.2,.32],b:[.1-.08*k,1.2,.28+.04*k],d:[-.6,.5,.6],g:.09,w:1}}}}}};
 const sm=x=>x*x*(3-2*x);
 // the cry after a wave: the weapon goes up high, the head goes back; each in her own way, with a pump of the arm
 const CHEER={spear:t=>{const u=sin(min(1,t/.4)*PI/2),p=.05*sin(t*7)*u;return{tilt:-.08*u,hx:-.22*u,hold:{a:[-.2,1.42+.36*u+p,.14],b:[.18,1.55+.45*u+p,.1],d:[0,1,.15],w:1}}},
  axe:t=>{const u=sin(min(1,t/.45)*PI/2),p=.06*sin(t*6)*u;return{tilt:-.1*u,hx:-.25*u,hold:{a:[-.12,1.5+.38*u+p,.12],b:[.1,1.5+.38*u+p,.12],d:[1,.3,0],g:.32,w:1}}},
  shield:t=>{const u=sin(min(1,t/.4)*PI/2),p=.05*sin(t*7)*u;return{tilt:-.07*u,hx:-.2*u,hold:{a:[-.24,1.2+.25*u,.28],b:[.22,1.5+.45*u+p,.12],d:[0,1,.1],g:.09,w:1}}}};
 function stance(m,dt){if(m.cheer>0){m.cheer-=dt;const c=CHEER[m.merc](2.4-m.cheer);c.w=1;{const t_=2.4-m.cheer;c.jaw=t_<1.3?.75*sin(cl(t_/1.3)*PI):.04}m.sl=null;return c}const L=STANCE[m.merc];if(!m.sn||(m.sT-=dt)<=0){const ks=Object.keys(L).filter(k=>k!==m.sn);const k=m.sn?ks[(random()*ks.length)|0]:Object.keys(L)[0],S_=L[k];m.sn=k;m.sT=S_.T[0]+random()*(S_.T[1]-S_.T[0]);m.st0=0}m.st0+=dt;const S_=L[m.sn];const c=S_.f(m.st0);c.w=1;if(S_.look){const q=S_.look(m.st0);m.sl=[m.x+sin(m.ry+q[0])*6,X.gy(m.x,m.z)+q[1]*6,m.z+cos(m.ry+q[0])*6]}else m.sl=null;return c}
 // she is at rest when nobody is near, she is not walking and not busy
 const atRest=m=>m.hp>0&&m.run<.12&&m.st!=='back'&&!(m.thr||m.stab||m.leap||m.draw||m.pick||m.spin||m.dodge||m.hit||m.hd&&m.hd.b)&&!foes().some(z=>hypot(z.g.position.x-m.x,z.g.position.z-m.z)<11);
 // the weapon where a stance puts it: in the hand, along d turned with her body, held g from its end; it turns there smoothly
 const qT=new THREE.Quaternion();
 function holdAt(W,a,d,g,m,sc,k){const c=cos(m.ry),n=sin(m.ry);w.set(d[0]*c+d[2]*n,d[1],-d[0]*n+d[2]*c).normalize();qT.setFromUnitVectors(V(0,1,0),w);W.quaternion.slerp(qT,k);w.set(0,1,0).applyQuaternion(W.quaternion);W.position.copy(a).addScaledVector(w,-g*sc)}
 // a pose does not jump from one shape to the next: every number of it is drawn towards the new value, fast in a blow, softer at rest
 const NUM=['tilt','ty','tz','tx','hx','y','step'];
 function ease(m,c,dt,k){const P=m.cs||(m.cs={}),a=min(1,dt*k),o={...c};for(const n of NUM){P[n]=(P[n]??0)+((c[n]||0)-(P[n]??0))*a;o[n]=P[n]}
  const L=c.lift||[0,0,0];P.lf=P.lf||[0,0,0];for(const i of[1,2])P.lf[i]+=(L[i]-P.lf[i])*a;o.lift=[L[0],P.lf[1],P.lf[2]];
  if(c.hold){const h={...c.hold};for(const n of['a','b','d']){const T=c.hold[n];if(!T){P[n]=null;continue}const q=P[n]||(P[n]=T.slice());for(let i=0;i<3;i++)q[i]+=(T[i]-q[i])*a;h[n]=q.slice()}P.hw=(P.hw??h.w??1)+((h.w??1)-(P.hw??1))*a;h.w=P.hw;o.hold=h}return o}
 // alive at rest: the breath lifts the chest, the weight drifts from foot to foot; in a turn the body leans into it
 const GUARD={axe:{f:1.5,a:.018,d:.04,t:.06,e:.03},shield:{f:2.3,a:.012,d:.05,t:.08,e:.018},spear:{f:2.7,a:.02,d:.03,t:.04,e:.022}};
 const sm3=x=>x*x*(3-2*x),lerp_=(a,b,k)=>a+(b-a)*k;
 function blendCp(c,p,k){if(!c||!p)return c;const o={...c};for(const n of NUM){if(typeof c[n]==='number'||typeof p[n]==='number')o[n]=(c[n]||0)+((p[n]||0)-(c[n]||0))*k}
  if(c.hold&&p.hold){const h={...c.hold};for(const n of['a','b','d']){const A=c.hold[n],B=p.hold[n];if(A&&B)h[n]=A.map((x,i)=>x+(B[i]-x)*k)}o.hold=h}return o}
 function life(m,c,dt){const t=performance.now()/1000+(m.off||0)*3.1,still=1-cl(m.run*4),busy=m.thr||m.stab||m.leap||m.draw||m.pick||m.hd&&m.hd.b;const dy=wrap(m.ry-(m.pry??m.ry))/max(dt,1e-3);m.pry=m.ry;m.yr=(m.yr||0)+(dy-(m.yr||0))*min(1,dt*6);
  if(!busy){c.tilt=(c.tilt||0)+.014*sin(t*1.55)*still;c.tz=(c.tz||0)+(.045*sin(t*.42)+.015*sin(t*1.1+2))*still;c.hx=(c.hx||0)+(.03*sin(t*.31+1)+.02*sin(t*.73))*still;c.ty=(c.ty||0)+.04*sin(t*.27+.5)*still}c.tz=(c.tz||0)-cl(m.yr*.035*m.run,-.12,.12);
  // between blows, a foe close: she does not stand stiff. Springy knees, the weight shifting, the blade never quite still, and after a few blows the breath comes hard
  // (each in her own way: Sigrun slow and heavy with the axe head drawing a small figure of eight, Hild short and tight behind the shield, Randi light on her toes)
  const b_=!!busy;if(b_&&!m.wb)m.fat=min(1,(m.fat||0)+.2);m.wb=b_;m.fat=max(0,(m.fat||0)-dt*.05);const F=m.fat;
  if(!busy&&!m.rest&&m.hp>0&&m.run<.3&&nearFoe(m,6.5)){const G_=GUARD[m.merc]||GUARD.axe,k=m.gk=min(1,(m.gk||0)+dt*3),w_=t*G_.f*PI*2;
   c.y=(c.y||0)+(-G_.d+G_.a*sin(w_))*k;c.tz=(c.tz||0)+.05*sin(t*.7+m.off)*k;c.hx=(c.hx||0)+(.03*sin(t*1.3)-.04)*k;c.tilt=(c.tilt||0)+(G_.t+.025*F*sin(t*2.8))*k;c.jaw=max(c.jaw||0,(.06+.22*F*abs(sin(t*2.8)))*k);
   if(c.hold&&c.hold.b){const h={...c.hold},m8=G_.e;h.b=[c.hold.b[0]+m8*sin(t*1.6)*k,c.hold.b[1]+m8*.8*sin(t*3.2)*k+G_.a*.5*sin(w_)*k,c.hold.b[2]+m8*.6*cos(t*1.6)*k];if(c.hold.d)h.d=[c.hold.d[0]+.06*sin(t*1.1)*k,c.hold.d[1],c.hold.d[2]];c.hold=h}}else m.gk=max(0,(m.gk||0)-dt*3);return c}
 function pose(m,dt){const o=m.o,p=o.g.position;p.set(m.x,X.gy(m.x,m.z),m.z);o.g.rotation.y=m.ry;o.b.ph=(o.b.ph||0)+dt*m.run*1.6;
  if(m.merc==='axe'&&m.hd.b&&m.hd.b.n==='gover'&&m.hit&&m.hit.fin){const u=m.hd.b.u;if(u>.3&&u<.58)p.y+=.36*sin((u-.3)/.28*PI)}
  if(m.thr&&m.thr.k==='jump'){const T=m.thr,a=T.R*.55,b=T.R+.18;if(T.t>a&&T.t<b)p.y+=.42*sin((T.t-a)/(b-a)*PI)}
  if(m.leap){const t=m.leap.t;if(t>.18&&t<.62)p.y+=.55*sin((t-.18)/.44*PI)}
  m.rest=atRest(m)||m.cheer>0&&m.hp>0&&!(m.thr||m.stab||m.leap||m.hd&&m.hd.b);
  if(m.merc==='spear'&&m.arm!=='axe'){const c=randi(m,dt);m.cp0=c;o.cp=ease(m,life(m,c,dt),dt,m.thr||m.stab||m.leap||m.dodge?18:m.rest?5:9)}
  else if(m.rest&&m.merc!=='spear'){const c=stance(m,dt);m.cp0=c;o.cp=ease(m,life(m,c,dt),dt,5);m.hd.r=0}
  else{m.sn=null;m.cp0=null;m.hs=max(0,(m.hs||0)-dt);const c=HM.hold(m.hd,m.hs>0?dt*.08:dt,{ready:m.run<.4,sp:m.run*3.6,ph:o.b.ph});if(m.hd.b){const B_=HM.BLOWS[m.hd.b.n],u=m.hd.b.u,h=B_.hit,fin=m.hit&&m.hit.fin||/over$/.test(m.hd.b.n);c.jaw=u<h-.1?.01:u<h+.2?(fin?.95:.42)*sin(cl((u-h+.1)/.3)*PI):.08}if(m.merc==='shield'&&c.hold){c.hold.a=m.hd.b?c.sa:m.run>.5?[-.2,1.3,.36]:[-.24,1.16,.3];if(m.blk>0){m.blk-=dt;const u=1-m.blk/.34,e=sin(cl(u)*PI)*(1-.5*u),a=c.hold.a;c.hold.a=[a[0]+.03*e,a[1]+.06*e,a[2]-.16*e];c.tilt=(c.tilt||0)-.14*e;c.y=(c.y||0)-.06*e;c.step=(c.step||0)-.35*e;c.hx=(c.hx||0)+.12*e}}if(m.merc==='axe'&&m.st==='back'&&c.hold)c.hold.a=[-.2,1.25,.32];if(m.merc==='axe'&&m.pry_>0&&c.hold){m.pry_-=dt;const u=1-m.pry_/.34,e=sin(cl(u/.35)*PI/2)*(1-sm3(cl((u-.6)/.4)));c.hold={a:[-.26,1.32+.04*e,.36-.06*e],b:[.24,1.36+.04*e,.34-.06*e],d:[1,.08,0],w:1,g:.42};c.tilt=lerp_(c.tilt||0,-.1,e);c.y=(c.y||0)-.06*e;c.step=lerp_(c.step||0,-.3,e);c.ty=lerp_(c.ty||0,.1,e);m.cp0=c;m.pw=e}else m.pw=0;if(c.hold&&c.hold.a){const P=m.cs||(m.cs={}),q=P.sa||(P.sa=c.hold.a.slice()),k=min(1,dt*8);for(let i=0;i<3;i++)q[i]+=(c.hold.a[i]-q[i])*k;c.hold={...c.hold,a:q.slice()}}o.cp=life(m,c,dt)}
  // when what drives the pose changes (rest, fight, the spear's own moves) the body does not jump to the new pose: for a quarter of a second it goes over from the old one
  {const br=m.merc==='spear'&&m.arm!=='axe'?'r':m.rest&&m.merc!=='spear'?'s':'h';if(m.br&&br!==m.br&&m.lc){m.pc=m.lc;m.bx=1;if(br==='s'||br==='r')m.cs=null}m.br=br;if(m.bx>0&&m.pc){m.bx=max(0,m.bx-dt*4);o.cp=blendCp(o.cp,m.pc,m.bx*m.bx*(3-2*m.bx))}m.lc=o.cp}
  // badly hurt she shows it: a limp on the wounded side, the trunk bent a little over the wound, the head lower, a free hand held to the side
  {const hu=cl((.42-m.hp/m.max)/.3);m.hu=(m.hu||0)+(hu-(m.hu||0))*min(1,dt*2);if(m.hu>.02&&o.cp){const h_={...o.cp,hurt:m.hu,ws:m.off>0?1:-1};if(o.cp.hold&&!o.cp.hold.a&&!(m.thr||m.stab||m.leap)){h_.hold={...o.cp.hold,a:[-.13,1.04,.13]}}o.cp=h_}}
  // the brows: knitted hard while she gathers a blow or a throw, half knitted with a foe near, smooth at rest
  if(o.cp){const kn=m.hd&&m.hd.b||m.thr||m.stab||m.leap?1:m.rest?0:nearFoe(m,7)?.5:.1;if(o.cp.knit!==kn)o.cp={...o.cp,knit:kn}}
  if(m.ld>0&&o.cp){m.ld-=dt;const u=1-m.ld/.34,e=sin(cl(u)*PI)*(1-.35*u);o.cp={...o.cp,y:(o.cp.y||0)-.16*e,tilt:(o.cp.tilt||0)+.14*e,hx:(o.cp.hx||0)+.1*e}}
  // a blow that lands on her shakes her body; she turns her head to the foe she watches
  o.hit=max(0,(o.hit||0)-dt);if(m.lh!==undefined&&m.hp<m.lh-.5&&m.hp>0){o.hit=.14;let b=null,bz=null,bd=3.2;for(const z of foes()){const q=z.g.position,d=hypot(q.x-m.x,q.z-m.z);if(d<bd){bd=d;b=q;bz=z}}
   // sometimes the blow does not land: Sigrun catches it on the haft of her axe, Randi slips aside from it
   const lost_=m.lh-m.hp,free=!(m.hd&&m.hd.b)&&!(m.thr||m.stab||m.leap||m.spin||m.dodge);
   if(free&&m.merc==='axe'&&random()<.25){m.hp+=lost_*.65;m.pry_=.34;o.hz={p:1,s:1,f:.4};const a=palmAt(o,BONE.HAR,V()).add(V(sin(m.ry)*.25,.15,cos(m.ry)*.25));spark(a,0xfff0c0,7);X.sfx('sword',.2,1.4,.1);m.lh=m.hp;b=null}
   else if(free&&m.merc==='spear'&&b&&random()<.22){m.hp+=lost_;const sd=random()<.5?1:-1;m.dodge={t:0,dx:cos(m.ry)*sd*.42,dz:-sin(m.ry)*sd*.42,s:sd};o.hit=0;X.sfx('swish',.15,1.4,.1);m.lh=m.hp;b=null}
   // where it lands depends on who strikes: the low beasts go for the legs and the belly, the big ones strike from above at the head and the shoulders
   if(m.lh!==m.hp){const n=bz&&bz.b&&bz.b.k?bz.b.k.n:'',low=/hound|blob|stump|spit/.test(n),big=/brute|giant|troll|boss|chief|ram|queen/.test(n),W=low?[0,.15,.25,.0,.6]:big?[.3,.38,.1,.22,0]:[.17,.32,.2,.18,.13];let r=random(),p_=0;while(p_<4&&(r-=W[p_])>0)p_++;
    const lx=b?(b.x-m.x)*cos(m.ry)-(b.z-m.z)*sin(m.ry):random()-.5;o.hz={p:p_,s:lx>0?1:-1,f:min(1.6,.7+(m.lh-m.hp)/(m.max*.12))}}
   if(b&&!(m.thr||m.leap||m.spin)){const a=atan2(b.x-m.x,b.z-m.z);if(abs(wrap(a-m.ry))>1.6)m.ry+=wrap(a-m.ry)*.6}}m.lh=m.hp;
  {let b=null,bd=14;for(const z of foes()){const q=z.g.position,d=hypot(q.x-m.x,q.z-m.z);if(d<bd){bd=d;b=q}}const L=m.lk||(m.lk=[m.x+sin(m.ry)*5,p.y,m.z+cos(m.ry)*5]),T=b?[b.x,b.y,b.z]:m.sl&&m.rest?m.sl:[m.x+sin(m.ry)*5,p.y,m.z+cos(m.ry)*5];if((m.glT=(m.glT||0)-dt)<=0){const r=b?.35:1.6;m.glT=b?.5+random()*1.1:1.2+random()*2.6;m.gl=[(random()-.5)*r*2,(random()-.5)*(b?.6:.8),(random()-.5)*r*2]}const G=m.gl||[0,0,0],k=min(1,dt*(b?7:4));for(let i=0;i<3;i++)L[i]+=(T[i]+G[i]-L[i])*k}
  // the wear of battle: it comes with the wounds and goes slowly once they heal; the body's shader reads it from the tint
  m.wear=max((m.wear||0)-dt*.025,1-m.hp/m.max);if(o.own&&o.own[1]){const w_=cl(m.wear*1.15);o.own[1].color.setRGB(1,1-.04*w_,1-.25*w_)}
  m.ad=(m.ad||0)+dt;const far=hypot(cam.position.x-m.x,cam.position.z-m.z)>26;if(!far||(m.af=!m.af)){foeAnim(o,m.ad,{at:m.lk});m.ad=0}
  m.dt=dt;if(m.merc==='spear')randiGear(m,o,p);
  else if((m.rest||m.pw>.05)&&m.cp0&&m.cp0.hold){const a=palmAt(o,BONE.HAR,v),h=m.cp0.hold;holdAt(m.W,a,h.d,h.g??.1,m,o.g.scale.x,min(1,dt*6));m.wr=1}
  else{const a=palmAt(o,BONE.HAR,v);const q_=m.wr?m.W.quaternion.clone():null;HM.place(m.W,m.hd,p,m.ry,o.g.scale.x,a);if(q_){const t_=m.W.quaternion.clone();m.W.quaternion.copy(q_).slerp(t_,min(1,dt*8));if(q_.angleTo(t_)<.05)m.wr=0;w.set(0,1,0).applyQuaternion(m.W.quaternion);m.W.position.copy(a).addScaledVector(w,-HM.LEN*(m.hd.P?m.hd.P.s:.5)*o.g.scale.x)}if(m.merc==='shield'){w.set(0,1,0).applyQuaternion(m.W.quaternion);m.W.position.copy(a).addScaledVector(w,-.09)}}
  if(m.Bs){const want=m.st==='back'&&m.hp>0?1:0;m.bsb=(m.bsb||0)+(want-(m.bsb||0))*min(1,dt*5);const k=m.bsb*m.bsb*(3-2*m.bsb);const A_=palmAt(o,BONE.HAL,V()).add(V(sin(m.ry)*.18,.05,cos(m.ry)*.18)),c=boneAt(o,BONE.CHE,V()).add(boneDir(o,BONE.CHE,0,-.06,-.24,V()).multiplyScalar(o.g.scale.x)),n=boneDir(o,BONE.CHE,0,0,-1,V());m.Bs.position.lerpVectors(c,A_,k);m.Bs.lookAt(m.Bs.position.clone().add(n));const qa=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,m.ry,0));m.Bs.quaternion.slerp(qa,k);m.Bs.visible=m.hp>0||m.fall<.2}
  if(m.Sh){const a=palmAt(o,BONE.HAL,w),b=(m.sb=max(0,(m.sb||0)-dt))>0?sin(m.sb/.35*PI):0;m.Sh.position.copy(a).add(V(sin(m.ry)*(.1+.35*b),0,cos(m.ry)*(.1+.35*b)));m.Sh.rotation.set(0,m.ry,0)}}
 function step(dt){flyStep(dt);ribStep(dt);dustStep(dt);if(fT>0){fT-=dt;flare.intensity*=Math.exp(-dt*9);if(fT<=0)flare.intensity=0}const act=!!X.S.active;if(was&&!act)for(const m of troops)if(m.merc&&m.hp>0)m.cheer=2.4;was=act;for(let i=troops.length-1;i>=0;i--){const m=troops[i];if(!m.merc)continue;
   if(m.hp<=0){m.fall+=dt;if(!m.dead_){m.dead_=1;const H_=m.merc==='spear'?(m.arm==='axe'?m.Ax:m.inHand?m.Sp:null):m.W;if(m.W)m.W.visible=m.merc!=='spear';if(m.merc==='spear'){m.Sp.visible=m.Ax.visible=false;m.Bk.forEach(J=>J.visible=false)}if(H_){H_.visible=true;m.dropW={W:H_,v:0,q:new THREE.Quaternion().setFromEuler(new THREE.Euler(PI/2,m.ry+(random()-.5)*1.2,0)),dx:sin(m.ry+PI/2)*(random()<.5?.4:-.4),dz:cos(m.ry+PI/2)*(random()<.5?.4:-.4)}}if(m.hd)m.hd.b=null;{let b=null,bd=6;for(const z of foes()){const q=z.g.position,d=hypot(q.x-m.x,q.z-m.z);if(d<bd){bd=d;b=q}}const a=b?atan2(m.x-b.x,m.z-b.z):m.ry+PI,sp=1.6+random()*1.2,big=m.lh!==undefined&&m.lh>m.max*.3||random()<.25;if(big){m.o.b.face=[.85,.4,0];try{fall(m.o,sin(a)*sp,1+random()*.8,cos(a)*sp);m.rag=1}catch(e){m.rag=0}}else m.dk={t:0,a,sp:sp*.35,T:.75+random()*.3,s:random()<.5?1:-1,w:random()<.5?1:0}}}
     if(m.dropW){const D=m.dropW,W_=D.W,g_=X.gy(W_.position.x,W_.position.z)+.04;if(W_.position.y>g_){D.v+=9.8*dt;W_.position.y=max(g_,W_.position.y-D.v*dt);W_.position.x+=D.dx*dt;W_.position.z+=D.dz*dt;W_.quaternion.slerp(D.q,min(1,dt*5))}else if(!D.hit){D.hit=1;W_.quaternion.copy(D.q);X.sfx('hit',.2,1.8,.1);puffAt(W_.position.x,W_.position.z,2,.6)}}if(m.rag)lie(m.o,dt);else if(m.dk){const D=m.dk;D.t+=dt;const u=cl(D.t/D.T),e=u*u*(3-2*u),sh=sin(cl(u/.25)*PI),kn=cl((u-.18)/.82),k=kn*kn*(3-2*kn),i=D.w;const ax=[-.25,-.25],el=[-.35,-.35],az=[-.18,.18];ax[i]=-.85*e;el[i]=-1.7*e;az[i]=(i?1:-1)*-.25*e;ax[1-i]=-.1+.25*k;az[1-i]=(i?-1:1)*(.2+.35*k);m.o.cp={w:1,lids:.3+.4*k,kneel:.82*k,tilt:-.18*sh+.55*k,hx:-.25*sh+.65*k,tz:D.s*(.08*sh+.22*k),ty:D.s*.2*e,jaw:.45*sh+.25*k,ax,ay:[0,0],az,el};foeAnim(m.o,dt,{});if(D.t>=D.T){m.dk=null;m.o.b.face=[.85,0,0];try{fall(m.o,sin(D.a)*D.sp+cos(D.a)*D.s*.4,.25,cos(D.a)*D.sp-sin(D.a)*D.s*.4);m.rag=1}catch(e){m.rag=0}}}else{slump(m.o,m.fall);foeAnim(m.o,dt,{})}if(m.Sh){m.Sh.position.y=max(X.gy(m.x,m.z)+.05,m.Sh.position.y-dt*2)}if(m.fall>7){scene.remove(m.o.g);if(m.W)scene.remove(m.W);if(m.Bs)scene.remove(m.Bs);if(m.Sp)scene.remove(m.Sp,m.Ax,...m.Bk);if(m.Sh)scene.remove(m.Sh);for(const R of[m.rib,m.frib])if(R){scene.remove(R.o);ribs.splice(ribs.indexOf(R),1)}troops.splice(i,1)}continue}
   if(!X.S.active)m.hp=min(m.max,m.hp+m.max*.05*dt);
   if(m.merc==='axe')axe(m,dt);else if(m.merc==='shield')shield(m,dt);else spear(m,dt);pose(m,dt);edge(m);feet(m,dt)}}
 function clear(){for(let i=troops.length-1;i>=0;i--){const m=troops[i];if(!m.merc)continue;scene.remove(m.o.g);if(m.W)scene.remove(m.W);if(m.Bs)scene.remove(m.Bs);if(m.Sp)scene.remove(m.Sp,m.Ax,...m.Bk);if(m.Sh)scene.remove(m.Sh);troops.splice(i,1)}for(const q of fly)scene.remove(q.J);fly=[];for(const R of ribs){scene.remove(R.o);R.o.geometry.dispose()}ribs.length=0;for(const d of dust)scene.remove(d.s);dust.length=0;for(const L of lost)scene.remove(L.mesh);lost=[]}
 const bodies=()=>{const L=[];for(const m of troops)if(m.merc)L.push(m.o);return L};
 return{hire,step,clear,cost,count,bodies,any:()=>troops.some(m=>m.merc),max:MAXM}}
