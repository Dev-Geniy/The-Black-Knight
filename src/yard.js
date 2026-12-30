// ===== the small life of Solvik's yards on the last day: hens that peck and scatter from his feet, a cat on the baker's step that watches him and
// hops away when he comes too close, washing on a line that the sea wind lifts. All the hens are one mesh; nothing moves while he is far away
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const {sin,cos,atan2,hypot,PI,min,max,random}=Math,rnd=(a,b)=>a+random()*(b-a),wrap=a=>atan2(sin(a),cos(a));
// one piece of a small animal: a geometry, its colour, where it sits
function part(g,c,p=[0,0,0],r=[0,0,0],s=[1,1,1]){g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),new THREE.Vector3(...s)));const k=new THREE.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g}
const S_=(r,w=8,h=6)=>new THREE.SphereGeometry(r,w,h),K_=(r,h,n=6)=>new THREE.ConeGeometry(r,h,n),C_=(a,b,h,n=5)=>new THREE.CylinderGeometry(a,b,h,n);
// a hen, about 40 cm: body, tail feathers up, head with a red comb and a yellow beak, two thin legs. Her front looks along +z
function henGeo(c){return mergeGeometries([part(S_(.16,9,7),c,[0,.27,0],[0,0,0],[.95,.85,1.25]),part(K_(.1,.22,5),c,[0,.4,-.2],[-.9,0,0]),part(S_(.075,7,5),c,[0,.45,.17]),part(new THREE.BoxGeometry(.02,.05,.07),0xc8282a,[0,.52,.17]),part(K_(.02,.06,4),0xe0a830,[0,.44,.25],[PI/2,0,0]),part(S_(.025,5,4),0xc8282a,[0,.39,.21]),part(C_(.012,.012,.16),0xd0a040,[-.05,.08,0]),part(C_(.012,.012,.16),0xd0a040,[.05,.08,0])])}
// a cat that sits: haunches, upright chest, head with two ears; the tail is its own mesh so that it can twitch
function catGeo(){const c=0x4a3a2e,d=0x2e241c;return mergeGeometries([part(S_(.13,9,7),c,[0,.13,-.04],[0,0,0],[1,.95,1.2]),part(S_(.09,8,6),c,[0,.25,.07],[0,0,0],[1,1.3,1]),part(S_(.075,8,6),c,[0,.42,.1]),part(K_(.03,.07,4),d,[-.045,.5,.09]),part(K_(.03,.07,4),d,[.045,.5,.09]),part(S_(.012,5,4),0xd8c040,[-.03,.43,.17]),part(S_(.012,5,4),0xd8c040,[.03,.43,.17]),part(C_(.02,.02,.12),c,[-.04,.06,.12]),part(C_(.02,.02,.12),c,[.04,.06,.12])])}
export function makeYard(X,{g,H,door,hero}){const h=hero.position,mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9});
 // ---- the hens: two little flocks, one by the herb-woman, one by the barn
 const HOME=[door(6,3.2,1.2),door(4,3.4,-1.6),door(1,3.2,2.2)],N=7,T=[];
 // one geometry for all of them: each hen gets her colour from her instance
 const hg=henGeo(0xffffff),hens=new THREE.InstancedMesh(hg,mat,N),o3=new THREE.Object3D(),HC=[0xb86a32,0xe8e0d0,0x3a2e26,0xa85a28,0xd8d0c0,0xc07838,0x4a3a2e];
 hens.castShadow=true;hens.frustumCulled=false;g.add(hens);for(let i=0;i<N;i++){const [x,z]=HOME[i%3];T.push({x:x+rnd(-1.5,1.5),z:z+rnd(-1.5,1.5),a:rnd(0,6.28),st:0,t:rnd(0,3),v:0,hx:x,hz:z,pk:0,fl:0});hens.setColorAt(i,new THREE.Color(HC[i]))}
 // ---- the cat on the baker's step, and the place it hops to
 const cat=new THREE.Mesh(catGeo(),mat),tail=new THREE.Mesh(part(C_(.014,.02,.28,5),0x4a3a2e,[0,.14,0]),mat);tail.position.set(0,.06,-.17);tail.rotation.x=-1.2;cat.add(tail);cat.castShadow=true;g.add(cat);
 /* on the step before the door, and on the grass by the basket of loaves */const SPOT=[door(2,.4,.5),door(2,2.2,-2.4)],UP=[.23,0],ct={i:0,hop:0,from:null,to:null};{const [x,z]=SPOT[0];cat.position.set(x,H(x,z)+UP[0],z)}
 // ---- washing on a line by the weaver's house: the cloths swing in the wind, the lower edge most
 const U={value:0},cl=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,side:THREE.DoubleSide});cl.onBeforeCompile=s=>{s.uniforms.uW=U;s.vertexShader='uniform float uW;\nattribute float sw;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float k=sw*sw;transformed.z+=k*(.16*sin(uW*2.1+position.x*2.7)+.06*sin(uW*4.7+position.x*6.1))+k*.1;transformed.x+=k*.03*sin(uW*3.3+position.y*5.);')};
 const [ax,az]=door(5,3.6,-3.4),[bx,bz]=door(5,3.6,-1.2),la=atan2(bx-ax,bz-az),L=hypot(bx-ax,bz-az),ya=H(ax,az),yb=H(bx,bz),top=max(ya,yb)+1.85;const wash=new THREE.Group();wash.position.set(ax,0,az);wash.rotation.y=la-PI/2;g.add(wash);
 {const P=[];const pole=new THREE.MeshStandardMaterial({color:0x6a4c30,roughness:1});for(const [x,z,y] of[[ax,az,ya],[bx,bz,yb]]){const m=new THREE.Mesh(C_(.04,.05,top-y+.1,6),pole);m.position.set(x,(top+y)/2,z);m.castShadow=true;g.add(m)}
  const rope=new THREE.Mesh(C_(.008,.008,L,4),new THREE.MeshStandardMaterial({color:0xc8b890,roughness:1}));rope.position.set(L/2,top-.02,0);rope.rotation.z=PI/2;wash.add(rope);
  [0x8a2f28,0xe8e0cc,0x4f7088,0xd8c890].forEach((c,i)=>{const w=rnd(.55,.75),hh=rnd(.7,.95),q=new THREE.PlaneGeometry(w,hh,6,8);q.deleteAttribute('uv');const n=q.attributes.position.count,sw=new Float32Array(n),co=new Float32Array(n*3),k=new THREE.Color(c);for(let j=0;j<n;j++){sw[j]=(hh/2-q.attributes.position.getY(j))/hh;co.set([k.r,k.g,k.b],j*3)}q.setAttribute('sw',new THREE.BufferAttribute(sw,1));q.setAttribute('color',new THREE.BufferAttribute(co,3));q.translate(.45+i*(L-.9)/3,top-.03-hh/2,0);P.push(q)});
  const m=new THREE.Mesh(mergeGeometries(P),cl);m.castShadow=true;wash.add(m)}
 // ---- his footprints: a dark print every step, left and right, that fades in half a minute. One mesh for all of them
 const FN=48,fp=new THREE.InstancedMesh(new THREE.CircleGeometry(.075,10).rotateX(-PI/2),new THREE.MeshStandardMaterial({color:0x2a2018,roughness:1,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),FN),FP=[];fp.frustumCulled=false;fp.renderOrder=1;g.add(fp);
 for(let i=0;i<FN;i++){FP.push({x:0,y:-99,z:0,a:0,t:99});o3.position.set(0,-99,0);o3.updateMatrix();fp.setMatrixAt(i,o3.matrix)}let fi=0,fs=0,fl=1,lx=h.x,lz=h.z;
 function prints(dt){const S=X.S||{},m=hypot(h.x-lx,h.z-lz);lx=h.x;lz=h.z;if(m<.5&&!S.air)fs+=m;if(fs>.62){fs=0;fl=-fl;const a=hero.rotation.y,e=FP[fi];fi=(fi+1)%FN;e.x=h.x+cos(a)*.11*fl;e.z=h.z-sin(a)*.11*fl;e.y=H(e.x,e.z)+.015;e.a=a;e.t=0}
  for(let i=0;i<FN;i++){const e=FP[i];if(e.t>30)continue;e.t+=dt;const k=e.t>30?0:1-max(0,e.t-18)/12;o3.position.set(e.x,e.y,e.z);o3.rotation.set(0,e.a,0);o3.scale.set(.8*k,1,1.55*k);o3.updateMatrix();fp.setMatrixAt(i,o3.matrix)}fp.instanceMatrix.needsUpdate=true}
 let t=0;const free={x:0,z:0},ok=(x,z,r)=>{free.x=x;free.z=z;return !(X.pl&&X.pl().push(free,r))};
 function step(dt){t+=dt;prints(dt);if(hypot(h.x-HOME[0][0],h.z-HOME[0][1])>90)return;U.value=t;
  // hens: peck, wander near home, run and flutter from his feet
  for(let i=0;i<N;i++){const e=T[i],d=hypot(h.x-e.x,h.z-e.z);e.t-=dt;let sp=0;
   if(d<2.6){e.a+=wrap(atan2(e.x-h.x,e.z-h.z)+rnd(-.4,.4)-e.a)*min(1,dt*9);sp=3.4;e.fl=min(1,e.fl+dt*6);e.st=1;e.t=rnd(.6,1.2)}
   else{e.fl=max(0,e.fl-dt*3);if(e.t<=0){e.st=random()<.55?0:1;e.t=e.st?rnd(.8,2):rnd(1.5,4);if(e.st){const b=hypot(e.x-e.hx,e.z-e.hz)>3.2?atan2(e.hx-e.x,e.hz-e.z):e.a+rnd(-1.6,1.6);e.ta=b}}if(e.st===1){e.a+=wrap((e.ta??e.a)-e.a)*min(1,dt*5);sp=.7}}
   e.v+=(sp-e.v)*min(1,dt*6);if(e.v>.01){const nx=e.x+sin(e.a)*e.v*dt,nz=e.z+cos(e.a)*e.v*dt;if(ok(nx,nz,.18)){e.x=nx;e.z=nz}else{e.a+=PI*.6;e.t=.3}}
   if(hypot(e.x-e.hx,e.z-e.hz)>9){e.a=atan2(e.hx-e.x,e.hz-e.z)}
   e.pk=e.st===0&&e.v<.1?max(0,sin(t*7+i*1.9)):0;const y=H(e.x,e.z)+(e.fl>0?.12*e.fl*Math.abs(sin(t*18+i)):0)+(e.v>.3?.02*Math.abs(sin(t*16+i)):0);
   o3.position.set(e.x,y,e.z);o3.rotation.set(.55*e.pk*e.pk-(e.fl*.15),e.a,0);o3.scale.setScalar(.95+.1*(i%3)/2);o3.updateMatrix();hens.setMatrixAt(i,o3.matrix)}hens.instanceMatrix.needsUpdate=true;
  // the cat: it watches him, the tail swings; too close, it hops to its other place
  const p=cat.position,d=hypot(h.x-p.x,h.z-p.z);tail.rotation.z=.35*sin(t*(d<6?3.4:1.3))+.15*sin(t*7.1);
  if(ct.hop>0){ct.hop-=dt;const k=1-max(0,ct.hop)/.55,[x0,z0]=ct.from,[x1,z1]=ct.to,x=x0+(x1-x0)*k,z=z0+(z1-z0)*k;p.set(x,H(x,z)+UP[ct.i]+(UP[1-ct.i]-UP[ct.i])*k+sin(k*PI)*.7,z);cat.rotation.y=atan2(x1-x0,z1-z0);if(ct.hop<=0)ct.i=1-ct.i}
  else{if(d<1.7){ct.from=SPOT[ct.i];ct.to=SPOT[1-ct.i];ct.hop=.55}else if(d<9)cat.rotation.y+=wrap(atan2(h.x-p.x,h.z-p.z)-cat.rotation.y)*min(1,dt*2)}}
 return{step}}
