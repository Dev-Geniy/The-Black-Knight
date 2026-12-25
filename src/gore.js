// ===== what flies out of a dead body: dark wet lumps that fall, drops drawn out by their speed, stains that lie along the ground
import * as THREE from 'three';
import {drop} from './blood.js';
const {sin,cos,PI,random,hypot,min,max,atan2}=Math,rnd=(a,b)=>a+random()*(b-a),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
// a lump of flesh: a ball that somebody has torn
export function lump(d=1,k=.35){const g=new THREE.IcosahedronGeometry(1,d),p=g.attributes.position,m=new Map();for(let i=0;i<p.count;i++){const q=[p.getX(i),p.getY(i),p.getZ(i)],c=q.map(x=>x.toFixed(3)).join();if(!m.has(c))m.set(c,1-k*random()+k*.4);const s=m.get(c);p.setXYZ(i,q[0]*s,q[1]*s*.85,q[2]*s)}g.computeVertexNormals();return g}
export const FLESH=new THREE.MeshStandardMaterial({color:0x3a0806,roughness:.38,metalness:0,envMapIntensity:.7,emissive:0x0c0101});
export function makeGore(scene,H){const N=150,D=110,mesh=new THREE.InstancedMesh(lump(2,.4),FLESH,N),L=[],M=new THREE.Matrix4(),q=new THREE.Quaternion(),q2=new THREE.Quaternion(),s=V(),up=V(0,1,0),d=V(),c=new THREE.Color();
 mesh.count=0;mesh.frustumCulled=false;mesh.castShadow=true;scene.add(mesh);for(let i=0;i<N;i++)mesh.setColorAt(i,c.set(0xffffff));
 const pg=new THREE.PlaneGeometry(1,1);pg.rotateX(-PI/2);const st=new THREE.InstancedMesh(pg,new THREE.MeshStandardMaterial({map:drop(),transparent:true,depthWrite:false,roughness:.4,envMapIntensity:.35,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),D);st.count=0;st.frustumCulled=false;st.renderOrder=1;scene.add(st);let sn=0;
 function stain(x,z,r){const e=.25,a=(H(x-e,z)-H(x+e,z)),b=(H(x,z-e)-H(x,z+e));d.set(a,2*e,b).normalize();q.setFromUnitVectors(up,d);q2.setFromAxisAngle(up,random()*7);q.multiply(q2);s.set(r*rnd(.8,1.3),1,r*rnd(.8,1.3));d.set(x,H(x,z)+.02+sn%7*.002,z);M.compose(d,q,s);st.setMatrixAt(sn%D,M);sn++;st.count=min(D,sn);st.instanceMatrix.needsUpdate=true}
 return{mesh,stain,
  // p: where from, v: the way of the blow, n: how many, sp: how fast, k: how big
  spray(p,v,n=8,sp=4,k=1){for(let i=0;i<n&&L.length<N;i++){const big=random()<.28,r=(big?rnd(.024,.05):rnd(.008,.019))*k;L.push({p:p.clone().add(V(rnd(-.08,.08),rnd(-.08,.08),rnd(-.08,.08))),v:v.clone().multiplyScalar(sp*rnd(.35,1.15)).add(V(rnd(-1,1),rnd(.2,1.6),rnd(-1,1)).multiplyScalar(sp*.42)),r,w:rnd(4,14),a:rnd(0,7),x:V(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize(),t:rnd(1.6,2.6),big,c:rnd(.55,1.15)})}},
  step(dt){if(!L.length&&!mesh.count)return;for(let i=L.length-1;i>=0;i--){const o=L[i];o.t-=dt;if(o.t<=0){L.splice(i,1);continue}if(o.on)continue;o.v.y-=15*dt;o.p.addScaledVector(o.v,dt);o.a+=o.w*dt;const g=H(o.p.x,o.p.z)+o.r*.4;if(o.p.y<g){o.p.y=g;if(!o.hit&&(o.big||random()<.5))stain(o.p.x,o.p.z,o.big?rnd(.25,.6):rnd(.1,.24));o.hit=1;if(o.big&&o.v.y<-2.5){o.v.y*=-.25;o.v.x*=.5;o.v.z*=.5}else{o.on=1;if(!o.big)o.t=0}}}
   mesh.count=L.length;for(let i=0;i<L.length;i++){const o=L[i],l=o.v.length(),k=min(1,o.t*2.5)*o.r;if(o.big||o.on){q.setFromAxisAngle(o.x,o.a);s.set(k,k*(o.on?.6:1),k)}else{q.setFromUnitVectors(up,d.copy(o.v).multiplyScalar(1/(l||1)));s.set(k,k*(1+l*.35),k)}M.compose(o.p,q,s);mesh.setMatrixAt(i,M);mesh.setColorAt(i,c.setScalar(o.c))}mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true},
  clear(){L.length=0;mesh.count=0;sn=0;st.count=0}}}
