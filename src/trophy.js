// ===== what the king takes from each of the seven: not a faceless shard but the thing the king of the island asked for and paid with.
// The shard of the crown is still inside, shining through.
import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),PI=Math.PI;
export const TROPHY={
 troll:{name:'Каменная корона',gift:'СИЛА ТРОЛЛЯ',glow:0xff5a1a,say:'Корона вросла ему в череп. Он просил, чтобы его никто не сдвинул с места, и стал камнем.'},
 queen:{name:'Золотое зеркальце',gift:'ЖИЗНЬ ТОПИ',glow:0x54e020,say:'Взгляните в зеркальце, мой король. На миг там её лицо, ещё человеческое.'},
 raven:{name:'Железная маска',gift:'ПЛАЩ ВОРОНА',glow:0x9a4aff,say:'Маска без лица. Он отдал птицам своё имя, и они оставили ему только это.'},
 sand:{name:'Скипетр солнечных часов',gift:'ШАГ ПЕСКА',glow:0xffa020,say:'Солнечные часы. Имя на них стёр ветер, как он и просил. Время осталось.'},
 siren:{name:'Обручальное кольцо',gift:'ШАГ ПО ВОДЕ',glow:0x28c8e8,say:'Её кольцо. Она плыла на свадьбу и так и не доплыла.'},
 root:{name:'Сердце-семя',gift:'ХВАТКА КОРНЕЙ',glow:0xff2840,say:'Оно тёплое. Он просил остаться с землёй навсегда, и земля согласилась.'},
 dragon:{name:'Рог с короной',gift:'ОГНЕННЫЙ МЕЧ',glow:0xff7a20,say:'Рог с короной седьмого короля. Яйцо в катакомбах узнает этот запах.'}};
export const DEED_TROPHY={8:'troll',13:'queen',18:'raven',23:'sand',28:'siren',33:'root',38:'dragon'};
const std=(c,r=.5,m=.2,e=0,ei=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:ei});
function add(g,geo,mat,p=[0,0,0],r=[0,0,0],s){const m=new THREE.Mesh(geo,mat);m.position.set(...p);m.rotation.set(...r);if(s)m.scale.set(...s);m.castShadow=true;g.add(m);return m}
// the shard, shining from inside each thing
function core(g,c,y,k=1){const m=add(g,new THREE.OctahedronGeometry(.13*k),std(0x221a1a,.3,.4,c,2.6),[0,y,0],[0,0,0],[.6,1.5,.45]);m.core=1;return m}
export function trophyModel(id){const g=new THREE.Group(),T=TROPHY[id];
 if(id==='troll'){const st=std(0x5e5850,.95,.05),cr=std(0x3a3430,.9,.05);const r=add(g,new THREE.TorusGeometry(.5,.13,7,16),st,[0,0,0],[PI/2,0,0]);r.scale.set(1,1,1.5);
  for(let i=0;i<7;i++){const a=i/7*PI*2,h=.32+.22*((i*5)%3);const c=add(g,new THREE.ConeGeometry(.12,h,5),i%2?st:cr,[Math.sin(a)*.5,h/2+.05,Math.cos(a)*.5],[Math.cos(a)*.15,0,-Math.sin(a)*.15])}
  add(g,new THREE.DodecahedronGeometry(.14,0),cr,[.3,.05,.42]);core(g,T.glow,.1,1.1)}
 else if(id==='queen'){const au=std(0xc8a040,.25,1),gl=new THREE.MeshStandardMaterial({color:0xcfe8d8,roughness:.05,metalness:1,emissive:0x3a6a30,emissiveIntensity:.5});
  add(g,new THREE.TorusGeometry(.34,.05,8,28),au,[0,.62,0]);add(g,new THREE.CircleGeometry(.31,28),gl,[0,.62,.01]);add(g,new THREE.CircleGeometry(.31,28),au,[0,.62,-.01],[0,PI,0]);
  add(g,new THREE.CylinderGeometry(.045,.06,.5,8),au,[0,.08,0]);for(let i=0;i<6;i++){const a=i/6*PI*2;add(g,new THREE.SphereGeometry(.04,6,5),au,[Math.sin(a)*.4,.62+Math.cos(a)*.4,0])}core(g,T.glow,.62,.7)}
 else if(id==='raven'){const ir=std(0x3a3a44,.45,.85),dk=std(0x101014,.6,.6);const s=add(g,new THREE.SphereGeometry(.38,20,14,0,PI*2,0,PI*.62),ir,[0,.45,0],[-PI/2,0,0]);s.scale.set(.9,1.25,.55);s.material.side=THREE.DoubleSide;
  add(g,new THREE.BoxGeometry(.5,.025,.04),dk,[0,.55,.2]);for(let i=0;i<5;i++){add(g,new THREE.ConeGeometry(.03,.22,4),ir,[(i-2)*.12,.95-Math.abs(i-2)*.04,.02])}core(g,T.glow,.4,.8)}
 else if(id==='sand'){const au=std(0xb8862a,.3,.9),st=std(0xd8c49a,.8,.1);add(g,new THREE.CylinderGeometry(.04,.05,1.4,8),au,[0,.2,0]);
  const d=add(g,new THREE.CylinderGeometry(.34,.34,.05,28),st,[0,.95,0]);add(g,new THREE.TorusGeometry(.34,.03,6,28),au,[0,.95,0],[PI/2,0,0]);
  const gn=add(g,new THREE.ConeGeometry(.1,.3,3),au,[0,1.1,.06],[.5,0,0]);for(let i=0;i<12;i++){const a=i/12*PI*2;add(g,new THREE.BoxGeometry(.025,.015,.08),au,[Math.sin(a)*.27,.985,Math.cos(a)*.27],[0,a,0])}core(g,T.glow,.75,.8)}
 else if(id==='siren'){const au=std(0xd8b060,.18,1),pe=new THREE.MeshPhysicalMaterial({color:0xf4f0f0,roughness:.15,metalness:0,clearcoat:1,emissive:0x305a64,emissiveIntensity:.35});
  add(g,new THREE.TorusGeometry(.32,.06,12,40),au,[0,.5,0]);add(g,new THREE.SphereGeometry(.11,16,12),pe,[0,.88,0]);for(let i=0;i<4;i++){const a=i/4*PI*2;add(g,new THREE.ConeGeometry(.025,.12,4),au,[Math.sin(a)*.08,.8,Math.cos(a)*.08],[Math.cos(a)*.6,0,-Math.sin(a)*.6])}core(g,T.glow,.5,.6)}
 else if(id==='root'){const sd=new THREE.MeshStandardMaterial({color:0x5a0c14,roughness:.4,metalness:0,emissive:0xc01828,emissiveIntensity:.28}),bk=std(0x3a2418,.9,0);
  const h=add(g,new THREE.SphereGeometry(.32,18,14),sd,[0,.45,0]);h.scale.set(.85,1.15,.8);h.beat=1;
  for(let i=0;i<6;i++){const a=i/6*PI*2,c=new THREE.CatmullRomCurve3([V(Math.sin(a)*.2,.65,Math.cos(a)*.2),V(Math.sin(a+.4)*.32,.42,Math.cos(a+.4)*.32),V(Math.sin(a+.7)*.24,.18,Math.cos(a+.7)*.24),V(Math.sin(a+1)*.05,-.05,Math.cos(a+1)*.05)]);add(g,new THREE.TubeGeometry(c,12,.025,5),bk)}
  add(g,new THREE.ConeGeometry(.06,.3,6),bk,[0,.85,0]);core(g,T.glow,.45,.6)}
 else{const bn=std(0xd8cdb0,.55,.05),au=std(0xc89030,.3,1);const c=new THREE.CatmullRomCurve3([V(0,0,0),V(.05,.4,.05),V(.2,.8,.02),V(.42,1.05,-.05),V(.62,1.12,-.08)]);
  const tb=new THREE.TubeGeometry(c,24,.12,10);const p=tb.attributes.position;for(let i=0;i<p.count;i++){const u=Math.floor(i/11)/24,k=1-.85*u;const q=c.getPointAt(Math.min(1,u));p.setXYZ(i,q.x+(p.getX(i)-q.x)*k,q.y+(p.getY(i)-q.y)*k,q.z+(p.getZ(i)-q.z)*k)}tb.computeVertexNormals();add(g,tb,bn);
  add(g,new THREE.TorusGeometry(.15,.035,6,18),au,[0,.08,0],[PI/2,0,0]);for(let i=0;i<5;i++){const a=i/5*PI*2;add(g,new THREE.ConeGeometry(.03,.13,4),au,[Math.sin(a)*.15,.17,Math.cos(a)*.15])}core(g,T.glow,.25,.7)}
 g.userData.id=id;return g}
// every frame: the shard glows, the heart beats
export function trophyLive(g,t){g.traverse(m=>{if(m.core)m.material.emissiveIntensity=2+1.2*Math.max(0,Math.sin(t*3));if(m.beat){const k=1+.07*Math.pow(Math.max(0,Math.sin(t*4.2)),6);m.scale.set(.85*k,1.15*k,.8*k)}})}
