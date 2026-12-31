// ===== what the people of Solvik hold when they fight, and the logs of the dead who break walls: the things themselves and how the hands go with them.
// A pose is the `cp` of a body (foes.js): hold.a the left hand, hold.b the right one, in the body's own metres (x to its right, y up, z ahead), d where the thing points
import * as THREE from 'three';
import {palmAt,BONE} from './foes.js';
import {trunk,barkMat} from './rock.js';
const {sin,cos,min,max,PI}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},mix=(a,b,k)=>a+(b-a)*k,mv=(a,b,k)=>a&&b?a.map((q,i)=>mix(q,b[i],k)):b||a;
const Y=V(0,1,0),p1=V(),p2=V(),d1=V();let M=null;
const mats=()=>M||(M={wood:new THREE.MeshStandardMaterial({color:0x7a5a3a,roughness:.9}),iron:new THREE.MeshStandardMaterial({color:0x9aa0a8,metalness:.75,roughness:.38}),band:new THREE.MeshStandardMaterial({color:0x5a2a1c,roughness:.95})});
const G={};const geo=(k,f)=>G[k]||(G[k]=f());
const mesh=(g,m,y=0)=>{const o=new THREE.Mesh(g,m);o.position.y=y;o.castShadow=true;return o};
// a spear lies along its own +y, the hand holds it a little behind the middle; the axe is held by the end of its handle
export function weapon(kind){const m=mats(),g=new THREE.Group();if(kind==='spear'){g.add(mesh(geo('sh',()=>new THREE.CylinderGeometry(.022,.026,2.1,6)),m.wood,.2),mesh(geo('st',()=>{const q=new THREE.ConeGeometry(.055,.34,4);q.scale(1,1,.45);return q}),m.iron,1.4),mesh(geo('sb',()=>new THREE.CylinderGeometry(.034,.034,.12,6)),m.band,1.19))}
 else{g.add(mesh(geo('ah',()=>new THREE.CylinderGeometry(.024,.03,1.02,6)),m.wood,.34));const b=mesh(geo('ab',()=>{const s=new THREE.Shape();s.moveTo(-.05,.05);s.lineTo(.06,.06);s.quadraticCurveTo(.2,.1,.27,.19);s.quadraticCurveTo(.33,0,.24,-.2);s.quadraticCurveTo(.16,-.07,.06,-.05);s.lineTo(-.05,-.05);const q=new THREE.ExtrudeGeometry(s,{depth:.03,bevelEnabled:true,bevelSize:.008,bevelThickness:.01,bevelSegments:1});q.translate(0,0,-.015);q.rotateY(-PI/2);return q}),m.iron,.76);g.add(b)}return g}
export const logOf=(L=3.3,r=.2)=>{const o=new THREE.Mesh(geo('log'+L,()=>trunk(L,r)),barkMat());o.castShadow=true;return o};
// ---- poses. Every one gives {tilt, ty, hold…}; mixed by k from one to another
const P={spear:{tilt:.03,ty:0,a:null,b:[.27,1.06,.2],d:[0,1,.1]},wind:{tilt:-.12,ty:.5,a:[-.22,1.45,.5],b:[.34,1.72,-.3],d:[0,.12,1]},cast:{tilt:.28,ty:-.4,a:[-.3,1.1,.05],b:[.1,1.55,.62],d:[0,-.05,1]},
 axe:{tilt:.08,ty:.1,a:[-.03,.98,.36],b:[.2,1.08,.3],d:[-.25,.85,.45]},up:{tilt:-.14,ty:.25,a:[.06,1.62,.04],b:[.2,1.82,-.1],d:[.1,.45,-.9]},down:{tilt:.42,ty:-.15,a:[-.06,.82,.5],b:[.06,.95,.6],d:[0,.12,1]},
 carry:{tilt:.12,ty:-.12,a:[.14,1.0,.56],b:[.42,.92,-.02]},back:{tilt:-.02,ty:.15,a:[.16,1.04,.28],b:[.44,.98,-.34]},ram:{tilt:.34,ty:-.3,a:[.12,1.0,.86],b:[.38,.94,.3]},high:{tilt:-.2,ty:.1,a:[.02,1.85,.3],b:[.32,1.62,-.2]},slam:{tilt:.55,ty:-.1,a:[.04,.55,.92],b:[.3,.85,.42]}};
for(const k of['carry','back','ram','high','slam']){const {a,b}=P[k],q=a.map((v,i)=>v-b[i]),l=Math.hypot(...q);P[k].d=q.map(v=>v/l)}
const blend=(x,y,k,jaw=0,step=0)=>({w:1,tilt:mix(x.tilt,y.tilt,k),ty:mix(x.ty,y.ty,k),jaw,step,hold:{a:mv(x.a,y.a,k),b:mv(x.b,y.b,k),d:mv(x.d,y.d,k),w:1}});
const chain=(L,u,jaw,step)=>{for(let i=1;i<L.length;i++)if(u<=L[i][1]||i===L.length-1){const [q,t]=L[i],[p,s]=L[i-1];return blend(P[p],P[q],sm((u-s)/(t-s)),jaw,step)}};
// a spear is thrown: it leaves the hand at .5; an axe comes down at .5; u: how far the blow has gone
export const pose={spear:()=>blend(P.spear,P.spear,0),axe:()=>blend(P.axe,P.axe,0),cast:u=>chain([['spear',0],['wind',.38],['cast',.55],['cast',.7],['spear',1]],u,u>.3&&u<.6?.5:0,u>.35&&u<.8?.6:0),chop:u=>chain([['axe',0],['up',.34],['down',.52],['down',.66],['axe',1]],u,u>.3&&u<.6?.6:0,u>.35&&u<.8?.5:0),
 /* the big dead with a log: how he carries it, how he rams a wall, how he brings it down on a man */carry:()=>blend(P.carry,P.carry,0),ram:u=>chain([['carry',0],['back',.55],['ram',.72],['ram',.82],['carry',1]],u,.4,u>.6&&u<.9?.7:0),smash:u=>chain([['carry',0],['high',.6],['slam',.78],['slam',.88],['carry',1]],u,u>.5?.8:.3,u>.6?.5:0)};
// ---- where the thing is, after the body has been posed
const turn=(d,a,o)=>o.set(d[0]*cos(a)+d[2]*sin(a),d[1],-d[0]*sin(a)+d[2]*cos(a)).normalize();
export function holdWeapon(z,o,kind){try{palmAt(z,BONE.HAR,p1)}catch(e){p1.copy(z.g.position);p1.y+=1.1}const h=z.cp&&z.cp.hold;turn(h&&h.d||[0,1,.1],z.g.rotation.y,d1);o.position.copy(p1);o.quaternion.setFromUnitVectors(Y,d1);if(kind==='axe'){/* the edge looks where the blow goes */o.rotateY(z.g.rotation.y)}return p1}
// a log lies in both hands: its line goes through the two palms, more of it ahead
export function holdLog(z,o){try{palmAt(z,BONE.HAL,p1);palmAt(z,BONE.HAR,p2)}catch(e){p1.copy(z.g.position);p1.y+=1.3;p2.copy(p1)}d1.subVectors(p1,p2);if(d1.lengthSq()<.01)turn([0,.05,1],z.g.rotation.y,d1);else d1.normalize();o.position.copy(p1).add(p2).multiplyScalar(.5).addScaledVector(d1,.45*z.g.scale.x);o.quaternion.setFromUnitVectors(Y,d1)}
// ---- what flies: a spear or a star on an arc; hit(target) when it comes there and he has not gone away
export function makeFlight(scene,star){const pool=[];return{throw_(from,to,o){const kind=o.kind||'spear';let m=pool.find(q=>!q.on&&q.kind===kind);if(!m){m={kind,o:kind==='star'?star():weapon('spear')};scene.add(m.o);pool.push(m)}const d=Math.hypot(to.x-from.x,to.z-from.z);Object.assign(m,{on:1,t:0,T:max(.2,d/(kind==='star'?26:19)),a:from.clone(),b:to.clone(),h:kind==='star'?.4:min(2.4,d*.09),hit:o.hit});m.o.visible=true},
 step(dt){for(const m of pool){if(!m.on)continue;m.t+=dt;const u=min(1,m.t/m.T),dy=cos(u*PI)*PI*m.h;m.o.position.lerpVectors(m.a,m.b,u);m.o.position.y+=sin(u*PI)*m.h;if(m.kind==='star')m.o.rotation.y+=dt*30;else{d1.subVectors(m.b,m.a);d1.y+=dy;m.o.quaternion.setFromUnitVectors(Y,d1.normalize())}if(u>=1){m.on=0;m.o.visible=false;m.hit&&m.hit(m.b)}}},clear(){for(const m of pool)scene.remove(m.o);pool.length=0}}}

// ---- one of the big dead with his log, every frame before he is posed. o: goal, the thing he rams (its place), or null when he is after the king at `king`; reach: how near is near enough
export function logPose(z,goal,king){if(z.dead||z.stun>0||z.hy>0){z.cp=null;return}const p=z.g.position,d=(q)=>Math.hypot(q.x-p.x,q.z-p.z),r=.95+.5*z.g.scale.x;/* the blow lands when the count of the blow (hitCd) comes to nothing */
 if(goal)z.cp=d(goal)<r+.35?pose.ram(((1.15-cl(z.hitCd??1,0,1.15))/1.15+.74)%1):pose.carry();else z.cp=king&&d(king)<r+.9?pose.smash((1-cl(z.hitCd??1)+.8)%1):pose.carry()}
