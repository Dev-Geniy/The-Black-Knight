// ===== those who fled from the kings: four people warm themselves by the fire of Solvik between the troll and the dragon
import * as THREE from 'three';
import {being} from './glb.js';import {flameG,flameM} from './world.js';
const {sin,cos,hypot,min,abs}=Math,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const WHO=[['refugee_old_man',.5,2.1],['refugee_woman',1.35,2.3],['refugee_child',1.85,2.0],['refugee_man',2.75,2.5]];
const SAY=['Старик: «Мы шли от Гиблой топи девять ночей. Нас было двадцать».','Женщина: «Дочь не говорит с той ночи. Но куклу не отпускает».','Беженец: «У вас горит костёр и никто не кричит. Мы уже забыли, что так бывает».'];
export function makeCamp(X){const {S,hero,scene,ISL}=X;let L=null,fl=[],near=0,said=0;const H=(x,z)=>ISL.H(x,z);
 const open=()=>S.isle&&S.deed>=10&&S.deed<36&&!S.cine&&!S.ending;
 function clear(){if(L)for(const o of L)o.b.end();for(const m of fl)scene.remove(m);fl=[];L=null}
 function tick(dt){const c=X.fire(),h=hero.position,D=hypot(h.x-c[0],h.z-c[1]);if(!L){if(!open()||D>90)return;
   L=WHO.map(([n,a,r])=>{const b=being(n),x=c[0]+sin(a)*r,z=c[1]+cos(a)*r;b.g.position.set(x,H(x,z),z);b.g.rotation.y=Math.atan2(c[0]-x,c[1]-z);scene.add(b.g);return{b,a0:b.g.rotation.y}});fl=[[0,0,1.5],[.22,.1,1],[-.2,.14,.9]].map(([x,z,s])=>{const m=new THREE.Mesh(flameG,flameM);m.position.set(c[0]+x,H(...c)+.25,c[1]+z);m.scale.setScalar(s);m.renderOrder=4;m.frustumCulled=false;scene.add(m);return m})}
  if(!S.isle||S.deed>=36||S.ending||D>130){clear();return}
  const see=D<60;for(const m of fl)m.visible=D<110;for(const o of L){o.b.g.visible=see;if(!see)continue;o.b.step(dt);const p=o.b.g.position,d=hypot(h.x-p.x,h.z-p.z);/* they turn their heads to the armour, then back to the fire */const f=d<6?Math.atan2(h.x-p.x,h.z-p.z):o.a0;o.b.g.rotation.y+=wrap(f-o.b.g.rotation.y)*min(1,dt*1.6)}
  near-=dt;if(D<7&&near<=0&&!S.fightT&&L[0].b.ready){near=26;X.talk(SAY[said++%SAY.length])}}
 return{tick,clear,get on(){return!!L}}}
