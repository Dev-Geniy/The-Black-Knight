// ===== the hired women of the castle. Each has a place of her own before the walls and a way of fighting that fits what she carries;
// none of them runs off down the road to the portal. Sigrun with the axe goes face to face and cuts into a crowd, and when she is badly hurt
// she falls back under the wall to get her breath; Hild with the sword and shield stands before the gate, calls them onto herself with a blow
// of the shield and heals her own wounds slowly; Randi stays behind the others and throws javelins, and steps back when one comes too near.
// They live among the troops of the castle (the enemy hunts them like any warrior), but they move and fight here
import * as THREE from 'three';
import {zombieModel,foeAnim,palmAt,BONE,slump} from './foes.js';
import * as HM from './hammer.js';
import {axeMesh} from './days.js';
const {sin,cos,atan2,hypot,PI,min,max,abs,random}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,rnd=(a,b)=>a+random()*(b-a),wrap=a=>atan2(sin(a),cos(a));
// what the barracks offer. hp: against a ninja who goes out on the road; base: the price of the first one
export const KINDS=[
 {k:'ninja',n:'Стрелок-ниндзя',tag:'стена',d:'Стоит на стене и стреляет сверху во всех, кто подходит к замку. Врагу его не достать.'},
 {k:'axe',body:'m_axe',n:'Сигрун, воительница с топором',tag:'ближний бой',hp:1.45,base:150,d:'Бьётся лицом к лицу: широкими ударами топора рубит нескольких врагов сразу, много физического урона. Жизней чуть больше, чем у ниндзя. Тяжело раненая отходит к стене отдышаться и возвращается в бой. Добивание: удар сверху с размаху.'},
 {k:'shield',body:'m_shield',n:'Хильд, щитоносица',tag:'танк',hp:3.4,base:180,d:'Держит ворота. Мечом бьёт слабее ниндзя, зато очень живучая и сама понемногу залечивает раны. Удар щитом оглушает врагов рядом и заставляет их бить её, а не остальных.'},
 {k:'spear',body:'m_spear',n:'Ранди, метательница копий',tag:'дальний бой',hp:1,base:140,d:'Держится за спинами подруг и метает дротики издалека. Урон и жизни как у ниндзя. Если враг подошёл слишком близко, отступает. Добивание: дротик насквозь.'}];
const MAXM=9;
// ---- what they hold
const MAT={};const mt=(k,c,o={})=>MAT[k]||(MAT[k]=new THREE.MeshStandardMaterial({color:c,roughness:.6,...o}));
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
// ---- a figure for the barracks: twelve pictures of her round about (rendered from the sculpture, tx/merc_*.webp); the one that faces the
// camera is shown as the stand turns, so she turns on the stand like the weapons do
export function mercFigure(k){const img=(window.TX||{})['merc_'+k],t=new THREE.Texture(img||undefined);if(img){t.image=img;t.needsUpdate=true}t.colorSpace=THREE.SRGBColorSpace;t.repeat.set(1/12,1);t.anisotropy=4;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1.8),new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:.04,side:THREE.DoubleSide,depthWrite:true,fog:false}));m.position.y=.9;const g=new THREE.Group();g.add(m);
 g.tick=()=>{const sp=g.parent&&g.parent.parent;const a=sp?sp.rotation.y:0;m.rotation.y=-a;const f=((Math.round(-a/(2*PI)*12)%12)+12)%12;t.offset.x=f/12};return g}
// X: scene, troops, zombies, near(x,z,r), chest(z), damage(z,n), hp(n), dmg(), sides(), YO, ROT, toW, puff, burst(p,c,n,sp,sz), sfx, fx, shake(k), S
export function makeMercs(X){const {scene,troops}=X,v=V(),w=V();let fly=[];
 const count=()=>troops.filter(m=>m.merc&&m.hp>0).length,cost=k=>{const K=KINDS.find(q=>q.k===k);return Math.round((K.base+40*count())/5)*5};
 const foes=()=>X.zombies.filter(z=>!z.dead&&z.type!=='gold');
 const post=m=>{const V0=m.merc==='shield'?11.4:m.merc==='axe'?12.6:10.2;return X.toW(m.side,m.off,V0+X.YO)},out=m=>X.ROT[m.side];
 function hire(k){if(count()>=MAXM)return'full';const K=KINDS.find(q=>q.k===k);const open=X.sides(),n=s=>troops.filter(m=>m.merc&&m.hp>0&&m.side===s).length,s=[...open].sort((a,b)=>n(a)-n(b))[0],same=troops.filter(m=>m.merc===k&&m.side===s&&m.hp>0).length;
  const off=k==='shield'?(same?(same%2?1:-1)*1.6:0):(same%2?1:-1)*(k==='axe'?2.4:1.6)*(1+(same>>1)*.8);/* she comes out of the gate of her side, not through the wall */const [x,z]=X.toW(s,off*.25,8.7+X.YO);
  const o=zombieModel(K.body,null,false);o.g.position.set(x,X.gy(x,z),z);scene.add(o.g);const hp=X.hp(130*K.hp);
  const m={unit:true,merc:k,o,x,z,ry:X.ROT[s],side:s,off,hp,max:hp,cd:rnd(.2,.6),t:0,run:0,aim:0,fall:0,st:'go',hd:HM.makeHammer(),tt:0,bash:rnd(2,5),ki:0};o.cp=null;
  if(k==='axe'){m.W=axeMesh();scene.add(m.W)}else if(k==='shield'){m.W=swordMesh();m.Sh=shieldMesh();scene.add(m.W,m.Sh)}else{m.W=javelinMesh();scene.add(m.W)}
  troops.push(m);X.burst(V(x,X.gy(x,z)+1,z),0xffc070,16,3,.5);return m}
 // ---- one step of the walk: she turns to where she goes and runs, the legs follow the speed
 function go(m,tx,tz,sp,dt){const dx=tx-m.x,dz=tz-m.z,d=hypot(dx,dz);if(d<.12){m.run+=(0-m.run)*min(1,dt*8);return d}const k=min(d,sp*dt);m.x+=dx/d*k;m.z+=dz/d*k;m.ry+=wrap(atan2(dx,dz)-m.ry)*min(1,dt*8);m.run+=(min(1,sp/3.6)-m.run)*min(1,dt*8);return d}
 const face=(m,x,z,dt,k=9)=>{m.ry+=wrap(atan2(x-m.x,z-m.z)-m.ry)*min(1,dt*k)};
 // the foe she will take: the nearest one inside her ground, or whoever is beating a friend nearby
 function prey(m,leash){const [px,pz]=post(m);let b=null,bd=1e9;for(const z of foes()){const q=z.g.position,dp=hypot(q.x-px,q.z-pz),dm=hypot(q.x-m.x,q.z-m.z);if(dp>leash&&dm>3)continue;const s=dm+(z.prey&&z.prey.merc&&z.prey!==m?-2:0);if(s<bd){bd=s;b=z}}return b}
 const hurtAround=(m,r,arc,n,main)=>{let k=0;const f=[sin(m.ry),cos(m.ry)];for(const z of foes()){const q=z.g.position,dx=q.x-m.x,dz=q.z-m.z,d=hypot(dx,dz);if(d>r)continue;if(d>.3&&(dx*f[0]+dz*f[1])/d<arc)continue;X.damage(z,z===main?n:n*.6);k++}return k};
 function spark(p,c=0xffd080,n=10){X.burst(p,c,n,3.2,.35)}
 function axe(m,dt){if(m.hp<m.max*.28&&m.st!=='back'){m.st='back';X.say&&X.say('Отхожу!')}if(m.st==='back'){const [x,z]=X.toW(m.side,m.off*.6,8.6+X.YO);const d=go(m,x,z,4.2,dt);if(d<.3){face(m,...post(m),dt,4);if(!foes().some(z=>hypot(z.g.position.x-m.x,z.g.position.z-m.z)<4))m.hp=min(m.max,m.hp+m.max*.05*dt)}if(m.hp>m.max*.8)m.st='go';return}
  const f=prey(m,9);m.cd-=dt;if(f){const q=f.g.position,d=hypot(q.x-m.x,q.z-m.z);if(d>1.55&&!m.hd.b)go(m,q.x,q.z,4,dt);else{face(m,q.x,q.z,dt);m.run+=(0-m.run)*min(1,dt*8);if(m.cd<=0&&!m.hd.b){const D0=X.dmg(),fin=f.hp<D0*4.4;const n=fin?'over':['side','back','chop'][m.ki=(m.ki+1)%3];const B=HM.strike(m.hd,n);m.cd=B.T+.32;m.hit={t:B.T*B.hit,f,n:D0*(fin?5.5:4),fin}}}}
  else{const [x,z]=post(m);if(go(m,x,z,3.2,dt)<.3)face(m,...X.toW(m.side,m.off,40+X.YO),dt,3)}
  if(m.hit&&(m.hit.t-=dt)<=0){const h=m.hit;m.hit=null;const p=V(m.x+sin(m.ry)*1.1,X.gy(m.x,m.z)+1.1,m.z+cos(m.ry)*1.1);const k=hurtAround(m,2.1,.15,h.n,h.f);if(k){spark(p,0xff6040,h.fin?26:10);X.sfx('hit',.35,h.fin?.6:.9,.1);if(h.fin){X.shake(.25);X.burst(p,0xa00808,22,4.5,.6)}}else X.sfx('swish',.2,1,.1)}}
 function shield(m,dt){m.hp=min(m.max,m.hp+m.max*.012*dt);const f=prey(m,7.5);m.cd-=dt;m.bash-=dt;
  if(f){const q=f.g.position,d=hypot(q.x-m.x,q.z-m.z);if(d>1.4&&!m.hd.b)go(m,q.x,q.z,3,dt);else{face(m,q.x,q.z,dt);m.run+=(0-m.run)*min(1,dt*8);
    const near=foes().filter(z=>hypot(z.g.position.x-m.x,z.g.position.z-m.z)<2.7);if(m.bash<=0&&near.length){m.bash=7;m.sb=.35;const p=V(m.x+sin(m.ry)*.8,X.gy(m.x,m.z)+1.1,m.z+cos(m.ry)*.8);for(const z of near){if(z.type!=='boss')z.stun=max(z.stun||0,1.3);const e=z.g.position,dd=hypot(e.x-m.x,e.z-m.z)||1;e.x+=(e.x-m.x)/dd*.9;e.z+=(e.z-m.z)/dd*.9;X.damage(z,X.dmg()*1.2)}
     // the blow of the shield calls them onto her: for a while they want nobody else
     for(const z of foes()){const e=z.g.position;if(hypot(e.x-m.x,e.z-m.z)<7.5){z.tb=m;z.tt=performance.now()+6000}}X.burst(p,0xffe0a0,24,4,.45);X.sfx('gate',.3,1.6,.1);X.shake(.15)}
    else if(m.cd<=0&&!m.hd.b){const D0=X.dmg(),fin=f.hp<D0*2;const B=HM.strike(m.hd,fin?'over':['side','back'][m.ki=(m.ki+1)%2]);m.cd=B.T+.25;m.hit={t:B.T*B.hit,f,n:D0*(fin?2.6:1.6),fin}}}}
  else{const [x,z]=post(m);if(go(m,x,z,2.6,dt)<.3)face(m,...X.toW(m.side,m.off,40+X.YO),dt,3)}
  if(m.hit&&(m.hit.t-=dt)<=0){const h=m.hit;m.hit=null;const p=V(m.x+sin(m.ry)*1,X.gy(m.x,m.z)+1.1,m.z+cos(m.ry)*1);if(hurtAround(m,1.9,.35,h.n,h.f)){spark(p,0xfff0c0,h.fin?20:8);X.sfx('sword',.3,h.fin?.8:1.2,.1);if(h.fin)X.burst(p,0xa00808,16,4,.5)}}}
 function spear(m,dt){m.cd-=dt;let close=null;for(const z of foes()){const q=z.g.position;if(hypot(q.x-m.x,q.z-m.z)<3.2){close=z;break}}
  if(close&&!m.thr){const q=close.g.position,dx=m.x-q.x,dz=m.z-q.z,d=hypot(dx,dz)||1,[px,pz]=post(m);const tx=m.x+dx/d*3,tz=m.z+dz/d*3;go(m,hypot(tx-px,tz-pz)<7?tx:px,hypot(tx-px,tz-pz)<7?tz:pz,4.4,dt);return}
  const f=prey(m,15);if(f&&!m.thr){const q=f.g.position,d=hypot(q.x-m.x,q.z-m.z);if(d>15)go(m,q.x,q.z,3.4,dt);else{face(m,q.x,q.z,dt);m.run+=(0-m.run)*min(1,dt*8);if(m.cd<=0){m.thr={t:0,f}}}}
  else if(!m.thr){const [x,z]=post(m);if(go(m,x,z,3,dt)<.3)face(m,...X.toW(m.side,m.off,40+X.YO),dt,3)}
  if(m.thr){const T=m.thr;T.t+=dt;if(!T.f.dead)face(m,T.f.g.position.x,T.f.g.position.z,dt,12);if(T.t>=.52&&!T.out){T.out=1;const D0=X.dmg(),fin=T.f.hp<D0*3.4;throwAt(m,T.f,D0*(fin?4.6:3.4),fin);X.sfx('swish',.3,1.3,.1)}if(T.t>.9){m.thr=null;m.cd=.6}}}
 function throwAt(m,f,n,fin){const a=palmAt(m.o,BONE.HAR,V()),to=X.chest(f),J=javelinMesh();scene.add(J);const d=a.distanceTo(to);fly.push({J,a,to,f,n,fin,t:0,T:max(.22,d/24),arc:.08*d})}
 function flyStep(dt){for(let i=fly.length-1;i>=0;i--){const q=fly[i];q.t+=dt;if(!q.f.dead)q.to.lerp(X.chest(q.f),min(1,dt*6));const k=min(1,q.t/q.T);v.lerpVectors(q.a,q.to,k);v.y+=sin(k*PI)*q.arc;w.lerpVectors(q.a,q.to,min(1,k+.03));w.y+=sin(min(1,k+.03)*PI)*q.arc;q.J.position.copy(v);q.J.quaternion.setFromUnitVectors(V(0,1,0),w.sub(v).normalize());q.J.position.addScaledVector(w,-.9);
   if(k>=1){scene.remove(q.J);fly.splice(i,1);if(!q.f.dead){X.damage(q.f,q.n);spark(q.to.clone(),q.fin?0xff3020:0xffd080,q.fin?22:9);if(q.fin){X.burst(q.to.clone(),0xa00808,18,4,.5);X.shake(.12)}X.sfx('hit',.25,1.1,.1)}}}}
 // ---- the pose: walking or standing with the weapon ready, the blows of the hammer rig; Randi's own throw; Hild's shield on the left forearm
 function pose(m,dt){const o=m.o,p=o.g.position;p.set(m.x,X.gy(m.x,m.z),m.z);o.g.rotation.y=m.ry;o.b.ph=(o.b.ph||0)+dt*m.run*1.6;
  if(m.merc==='spear'){if(m.thr){const k=cl(m.thr.t/.52),r=m.thr.t>.52?cl((m.thr.t-.52)/.18):0;o.cp={w:1,tilt:.1-.25*r,hx:.05,hold:{a:[-.28,1.45,.42],b:r?[.16,1.5-.1*r,.2+.35*r]:[.22,1.6+.12*k,-.12-.18*k],d:[0,.25,1],w:1}}}else o.cp={w:1,tilt:.04,hold:{a:null,b:[.2,1.05,.12],d:[0,1,.08],w:.8}}}
  else{const c=HM.hold(m.hd,dt,{ready:m.run<.4,sp:m.run*3.6,ph:o.b.ph});if(m.merc==='shield'&&c.hold)c.hold.a=[-.24,1.16,.3];o.cp=c}
  foeAnim(o,dt,{});
  if(m.merc==='spear'){if(!m.thr||m.thr.t<.52){const a=palmAt(o,BONE.HAR,v);m.W.visible=true;m.W.position.copy(a);if(m.thr){m.W.quaternion.setFromUnitVectors(V(0,1,0),V(sin(m.ry),.3,cos(m.ry)).normalize());m.W.position.addScaledVector(V(sin(m.ry),.3,cos(m.ry)).normalize(),-.75)}else{m.W.rotation.set(.12,m.ry,0);m.W.position.y-=.62}}else m.W.visible=false}
  else{const a=palmAt(o,BONE.HAR,v);HM.place(m.W,m.hd,p,m.ry,o.g.scale.x,a);if(m.merc==='shield'){w.set(0,1,0).applyQuaternion(m.W.quaternion);m.W.position.copy(a).addScaledVector(w,-.09)}}
  if(m.Sh){const a=palmAt(o,BONE.HAL,w),b=(m.sb=max(0,(m.sb||0)-dt))>0?sin(m.sb/.35*PI):0;m.Sh.position.copy(a).add(V(sin(m.ry)*(.1+.35*b),0,cos(m.ry)*(.1+.35*b)));m.Sh.rotation.set(0,m.ry,0)}}
 function step(dt){flyStep(dt);for(let i=troops.length-1;i>=0;i--){const m=troops[i];if(!m.merc)continue;
   if(m.hp<=0){m.fall+=dt;if(!m.dead_){m.dead_=1;if(m.W)m.W.visible=m.merc!=='spear';if(m.hd)m.hd.b=null}slump(m.o,m.fall);foeAnim(m.o,dt,{});if(m.Sh){m.Sh.position.y=max(X.gy(m.x,m.z)+.05,m.Sh.position.y-dt*2)}if(m.fall>7){scene.remove(m.o.g);if(m.W)scene.remove(m.W);if(m.Sh)scene.remove(m.Sh);troops.splice(i,1)}continue}
   if(!X.S.active)m.hp=min(m.max,m.hp+m.max*.05*dt);
   if(m.merc==='axe')axe(m,dt);else if(m.merc==='shield')shield(m,dt);else spear(m,dt);pose(m,dt)}}
 function clear(){for(let i=troops.length-1;i>=0;i--){const m=troops[i];if(!m.merc)continue;scene.remove(m.o.g);if(m.W)scene.remove(m.W);if(m.Sh)scene.remove(m.Sh);troops.splice(i,1)}for(const q of fly)scene.remove(q.J);fly=[]}
 const bodies=()=>{const L=[];for(const m of troops)if(m.merc)L.push(m.o);return L};
 return{hire,step,clear,cost,count,bodies,any:()=>troops.some(m=>m.merc),max:MAXM}}
