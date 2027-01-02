// ===== the saw-horse behind the smithy: what becomes of a trunk that was dragged home. It is heaved up onto the trestles and comes down with a thud. Three blows take the bark off,
// a third of the length each: it flies off in curved plates and lies round about, the white wood shows, the trunk jumps, turns over by itself and waits for the next blow. The fourth blow
// cuts it through, and the pieces roll over to the pile. Chips gather under the trestles and stay there until the end of the three days
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {woodTex} from './world.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),{sin,cos,PI,min,max,abs,floor,sqrt,random}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},rnd=(a,b)=>a+random()*(b-a),hsh=(i,k)=>{const q=sin(i*127.1+k*311.7)*43758.5453;return q-floor(q)},UP=V(0,1,0);
export const CUTS=4;
// a model along y in three pieces, by where its triangles lie
const cache=new Map();function thirds(geo,len){if(cache.has(geo))return cache.get(geo);const g=geo.index?geo.toNonIndexed():geo,P=g.attributes.position,L=[[],[],[]];for(let i=0;i<P.count;i+=3){const y=(P.getY(i)+P.getY(i+1)+P.getY(i+2))/3;L[cl(floor((y/len+.5)*3),0,2)].push(i,i+1,i+2)}
  const O=L.map(l=>{const q=new THREE.BufferGeometry();for(const n of['position','normal','uv']){const a=g.attributes[n];if(!a)continue;const s=a.itemSize,b=new Float32Array(l.length*s);l.forEach((v,i)=>{for(let k=0;k<s;k++)b[i*s+k]=a.array[v*s+k]});q.setAttribute(n,new THREE.BufferAttribute(b,s))}return q});cache.set(geo,O);return O}
// X the game, H the ground, g the group of the days, TR where the trestles stand, slot(i) a place in the pile, D what is kept (ch: how many blows), landed() a piece has come to the pile
export function makeBench({X,H,g,TR,slot,D,landed,pieceG,pieceM}){
 const y0=H(...TR),TOP=.82,woodM=new THREE.MeshStandardMaterial({color:0xd9b27c,map:woodTex,roughness:.88,flatShading:true}),burntM=new THREE.MeshStandardMaterial({color:0xa8825a,map:woodTex,roughness:.92,flatShading:true}),cores=new Map();
 // the white wood under the bark, hewn to eight sides
 const core=(len,r)=>{const k=len+'/'+r;if(!cores.has(k)){const a=new THREE.CylinderGeometry(r*.97,r,len,8,3);const p=a.attributes.position;for(let i=0;i<p.count;i++){const e=1+.035*sin(p.getY(i)*3+i%9*2.1);p.setX(i,p.getX(i)*e);p.setZ(i,p.getZ(i)*e)}a.computeVertexNormals();cores.set(k,a)}return cores.get(k)};
 // ---- the plates of bark that flew off
 const plateG=new THREE.CylinderGeometry(.23,.25,.95,5,1,true,0,1.15),chipsN=12,plates=[];plateG.translate(0,0,-.2);
 function plate(x,y,z,m,sd){let o=plates.length<chipsN?null:plates.shift();if(!o){o={m:new THREE.Mesh(plateG,m),v:V(),w:V()};o.m.castShadow=true;g.add(o.m)}const q=m.side===THREE.DoubleSide?m:(m.two||(m.two=Object.assign(m.clone(),{side:THREE.DoubleSide})));o.m.material=q;o.m.visible=true;o.m.position.set(x,y,z);o.m.rotation.set(rnd(0,6),rnd(0,6),PI/2+rnd(-.3,.3));const s=rnd(.55,1.1);o.m.scale.set(s,s*rnd(.7,1.2),s);o.v.set(rnd(-1.1,1.1),rnd(1.6,3.2),sd*rnd(1,2.6));o.w.set(rnd(-7,7),rnd(-4,4),rnd(-7,7));o.t=0;o.down=0;plates.push(o)}
 // ---- the chips under the trestles
 const HN=110,heap=new THREE.InstancedMesh(new THREE.BoxGeometry(.1,.016,.055),new THREE.MeshStandardMaterial({color:0xffffff,roughness:1}),HN),o3=new THREE.Object3D(),col=new THREE.Color();heap.castShadow=false;heap.receiveShadow=true;heap.frustumCulled=false;g.add(heap);for(let i=0;i<HN;i++){const a=hsh(i,1)*6.283,r=sqrt(hsh(i,2)),x=TR[0]+cos(a)*r*2.1,z=TR[1]+sin(a)*r*.95,k=1-r;o3.position.set(x,H(x,z)+.02+k*.13*hsh(i,3),z);o3.rotation.set((hsh(i,4)-.5)*.9,hsh(i,5)*6.28,(hsh(i,6)-.5)*.9);o3.scale.setScalar(.6+hsh(i,7)*1.1);o3.updateMatrix();heap.setMatrixAt(i,o3.matrix);heap.setColorAt(i,col.setHex([0xe0bd88,0xc99a60,0x8a6444][i%5===0?2:i%2]))}
 const heapN=()=>heap.count=min(HN,(D.ch||0)*5);heapN();
 const on=[],fly=[];let T=0;
 // a trunk is laid on the trestles. m: its mesh as it was dragged (its length along y). Gives the thing that is hewn from now on
 function lay(m,{len=5.4,r=.24,burnt=0}={}){const q=new THREE.Group(),roll=new THREE.Group(),B=thirds(m.geometry,len).map(b=>{const o=new THREE.Mesh(b,m.material);o.castShadow=true;roll.add(o);return o}),c=new THREE.Mesh(core(len-.06,r*.9),burnt?burntM:woodM);c.castShadow=true;roll.add(c);q.add(roll);q.position.copy(m.position);q.quaternion.copy(m.quaternion);g.add(q);m.parent&&m.parent.remove(m);
  const ax=V(0,1,0).applyQuaternion(m.quaternion).x<0?-1:1,o={m:q,roll,B,len,r,ax,n:0,t:0,j:0,want:0,p0:q.position.clone(),q0:q.quaternion.clone(),p1:V(TR[0],y0+TOP+r-.2,TR[1]),q1:new THREE.Quaternion().setFromUnitVectors(UP,V(ax,0,0))};on.push(o);return o}
 // where the next blow falls, along the trunk, and where he stands for it. side: from which side he works
 const along=o=>[-.31,.02,.33,0][min(o.n,3)]*o.len*.92,spot=(o,side)=>({at:[TR[0]+along(o),TR[1]],st:[TR[0]+along(o),TR[1]+side*1.08]});
 const ready=o=>o.t>=1;
 // one blow. True: the trunk is cut through
 function cut(o,side=1,near=1){const u=along(o),p=V(TR[0]+u,y0+TOP+o.r,TR[1]),k=o.n++;o.j=1;D.ch=(D.ch||0)+1;heapN();if(X.deb)X.deb.burst('chip',p,10,{v:3.4,s:.1,c:0xe2bd86,spread:1.6,u:[0,side*.5]});
  if(k<3){const i=u/o.len<-.16?0:u/o.len>.16?2:1,b=o.B[o.ax>0?i:2-i];b.visible=false;for(let j=0;j<4;j++)plate(p.x+rnd(-.7,.7),p.y+.05,p.z+rnd(-.1,.1),b.material,random()<.7?side:-side);o.want+=2.1;return false}
  rid(o);return true}
 const rid=o=>{const i=on.indexOf(o);if(i>=0)on.splice(i,1);g.remove(o.m)};
 // the pieces go over to the pile one after another. i0: the first free place in it
 function pieces(o,n,i0){for(let i=0;i<n;i++){const m=new THREE.Mesh(pieceG,pieceM);m.castShadow=true;const x=TR[0]+((i+.5)/n-.5)*o.len*.94;m.position.set(x,y0+TOP+.05,TR[1]);m.quaternion.setFromUnitVectors(UP,V(1,0,0));g.add(m);const s=slot(i0+i);fly.push({m,t:-.12-.2*i,p0:m.position.clone(),q0:m.quaternion.clone(),p1:V(...s),q1:new THREE.Quaternion().setFromEuler(new THREE.Euler(PI/2,0,0)),sp:rnd(-1,1)})}}
 function step(dt){T+=dt;
  for(const o of on){if(o.t<1){const was=o.t;o.t=min(1,o.t+dt/.6);const k=sm(o.t);o.m.position.lerpVectors(o.p0,o.p1,k);o.m.position.y+=sin(k*PI)*.45;o.m.quaternion.slerpQuaternions(o.q0,o.q1,k);if(o.t>=1&&was<1){o.j=1.3;if(o.fell)o.fell()}continue}
   o.j=max(0,o.j-dt*2.6);o.m.position.y=o.p1.y+abs(sin(o.j*9))*.055*o.j;o.m.rotation.z+=0;const e=o.want-(o.a||0);o.a=(o.a||0)+e*min(1,dt*(o.j>.55?0:5));o.roll.rotation.y=o.a+.05*sin(o.j*26)*o.j}
  for(const o of plates){if(!o.m.visible)continue;o.t+=dt;if(!o.down){o.v.y-=9.8*dt;o.m.position.addScaledVector(o.v,dt);o.m.rotation.x+=o.w.x*dt;o.m.rotation.y+=o.w.y*dt;o.m.rotation.z+=o.w.z*dt;const y=H(o.m.position.x,o.m.position.z)+.05;if(o.m.position.y<y){o.m.position.y=y;if(abs(o.v.y)>1.6){o.v.y*=-.28;o.v.x*=.5;o.v.z*=.5;o.w.multiplyScalar(.4)}else{o.down=1;o.m.rotation.x=PI/2+rnd(-.2,.2)}}}else if(o.t>24){o.m.scale.multiplyScalar(1-dt*1.5);if(o.t>26)o.m.visible=false}}
  for(const o of [...fly]){o.t+=dt/.75;if(o.t<0)continue;const k=min(1,o.t),e=k*k*(1.6-.6*k);o.m.position.lerpVectors(o.p0,o.p1,e);o.m.position.y+=sin(k*PI)*.7;o.m.quaternion.slerpQuaternions(o.q0,o.q1,sm(k));o.m.rotateY(o.sp*(1-k)*2);if(k>=1){g.remove(o.m);fly.splice(fly.indexOf(o),1);landed()}}}
 return{lay,cut,spot,ready,rid,pieces,step,get flying(){return fly.length},clear(){for(const o of [...on])rid(o);for(const o of fly.splice(0))g.remove(o.m)}}}
