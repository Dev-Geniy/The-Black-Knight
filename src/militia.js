// ===== the people of Solvik in a siege of the castle (the branch "castle" of the sack, ruin.js and town.js): in a raid of the campaign the men and women
// who live in the quarter by the castle take spears and axes from the armoury and stand round the keep in their own clothes. Spears are thrown at the dead
// that come near, axes strike those who come close. The children and Tora are in the cellar. Only in the raids of the campaign, never in the game of the castle alone.
import * as THREE from 'three';
import {zombieModel,foeAnim,palmAt,BONE} from './foes.js';
import {PEOPLE} from './folk.js';
import {foley} from './foley.js';
const {sin,cos,hypot,atan2,min,max,PI,random,floor}=Math;
const HIDE=['arne','solveig','tora'];
export function makeMilitia(X){const {S,scene}=X;let list=[],live=false,pool=[];const v1=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
 const want=()=>{const s=S.sack||{};return !!X.raid()&&s.choice==='castle'&&!!s.moved&&!S.isle};
 const gone=id=>{const f=S.folk||{};return id==='gunnar'||(f.gone||[]).includes(id)||(f.dead||[]).includes(id)};
 const metal=()=>new THREE.MeshStandardMaterial({color:0x9aa0a8,metalness:.8,roughness:.35}),wood=()=>new THREE.MeshStandardMaterial({color:0x7a5a3a,roughness:.9});
 const spear=()=>{const g=new THREE.Group(),a=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,2,5),wood()),t=new THREE.Mesh(new THREE.ConeGeometry(.05,.22,5),metal());t.position.y=1.1;g.add(a,t);return g};
 const axe=()=>{const g=new THREE.Group(),a=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.95,5),wood()),b=new THREE.Mesh(new THREE.BoxGeometry(.04,.26,.3),metal());b.position.set(0,.38,.12);g.add(a,b);return g};
 // round the keep, each facing out, in two rings: spears behind, axes in front
 function up(){const L=PEOPLE.filter(p=>!gone(p.id)&&!HIDE.includes(p.id)).slice(0,12);L.forEach((p,i)=>{const z=zombieModel('p_'+p.id,null,false),a=i/L.length*PI*2+.2,ax=i%2===1,r=ax?16:13.5,x=sin(a)*r,q=cos(a)*r;z.g.position.set(x,X.GY(x,q),q);z.g.rotation.y=a;z.g.scale.setScalar(p.s||1);scene.add(z.g);
   const w=ax?axe():spear();scene.add(w);Object.assign(z,{p,home:[x,q,a],wpn:ax?'axe':'spear',wm:w,cd:1+random()*2,dead:0});list.push(z)});live=true}
 function down(){for(const z of list){scene.remove(z.g);scene.remove(z.wm);z.own.forEach(m=>m.dispose())}list=[];for(const m of pool)scene.remove(m.o);pool=[];live=false}
 const foe=(x,z,r)=>{let b=null,bd=r;for(const q of X.zombies){if(q.dead)continue;const p=q.g.position,d=hypot(p.x-x,p.z-z);if(d<bd){bd=d;b=q}}return b};
 function fly(from,z){const m=pool.find(q=>!q.on)||(()=>{const q={o:spear()};scene.add(q.o);pool.push(q);return q})(),p=z.g.position,d=hypot(p.x-from.x,p.z-from.z);Object.assign(m,{on:1,t:0,T:max(.25,d/17),a:from.clone(),b:new THREE.Vector3(p.x,p.y+1.1,p.z),z});m.o.visible=true;foley('swing',.3,.9)}
 function step(dt){if(want()!==live){if(live)down();else up()}if(!live)return;
  for(const z of list){const [hx,hq,ha]=z.home,p=z.g.position,f=z.wpn==='axe'?foe(p.x,p.z,7):null;
   // the axe goes to the one who comes close, and back to its place when he is dead
   let tx=hx,tq=hq;if(f){tx=f.g.position.x;tq=f.g.position.z}const dx=tx-p.x,dq=tq-p.z,d=hypot(dx,dq);if(d>(f?1.4:.3)){const a=atan2(dx,dq);z.g.rotation.y=a;const k=min(d,2.2*dt);p.x+=dx/d*k;p.z+=dq/d*k}else if(!f)z.g.rotation.y=ha;p.y=X.GY(p.x,p.z);foeAnim(z,dt,{});
   try{palmAt(z,BONE.HAR,v1)}catch(e){v1.copy(p);v1.y+=1.1}z.wm.position.copy(v1);z.wm.rotation.set(z.wpn==='axe'?-.4:-.15,z.g.rotation.y,0);
   z.cd-=dt;if(z.cd>0)continue;if(z.wpn==='spear'){const e=foe(p.x,p.z,18);if(e){z.cd=2.6+random();fly(v1.clone(),e)}else z.cd=.4}else{const e=foe(p.x,p.z,2.2);if(e){z.cd=1.1;X.hit(e,24);foley('chop',.5,1)}else z.cd=.3}}
  for(const m of pool){if(!m.on)continue;m.t+=dt;const u=min(1,m.t/m.T);m.o.position.lerpVectors(m.a,m.b,u);m.o.position.y+=sin(u*PI)*2.2;v1.subVectors(m.b,m.a).normalize();v1.y+=cos(u*PI)*.5;m.o.quaternion.setFromUnitVectors(UP,v1.normalize());if(u>=1){m.on=0;m.o.visible=false;const p=m.z.g.position;if(!m.z.dead&&hypot(p.x-m.b.x,p.z-m.b.z)<2.2)X.hit(m.z,30)}}}
 return{step,get list(){return list},clear:down}}
