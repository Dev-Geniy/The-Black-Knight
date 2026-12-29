// ===== the knight in armour turns into a small flock of bats: they fly low and very fast round the place where he is, and they eat his life
// while he stays like this. The wings are the same trick as the ravens of the Raven King (one model, the vertices of the wing bent in the
// shader), only the wing is a membrane between long fingers, the body is small and furry, the ears stand up
import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),{sin,cos,PI,min,max,random,hypot,atan2}=Math,rnd=(a,b)=>a+random()*(b-a);
const batG=(()=>{const P=[],N=[],I=[],add=(g,m)=>{g.applyMatrix4(m);const o=P.length/3,p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i))}for(const i of g.index.array)I.push(i+o)},M=(x,y,z,sx,sy,sz,rx=0,rz=0)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,0,rz)),V(sx,sy,sz));
 add(new THREE.SphereGeometry(1,7,6),M(0,0,0,.06,.055,.13));add(new THREE.SphereGeometry(1,6,5),M(0,.025,.14,.048,.045,.05));
 for(const s of[-1,1])add(new THREE.ConeGeometry(.018,.06,4),M(s*.025,.075,.15,1,1,1,0,-s*.25));
 const tri=L=>{const o=P.length/3;for(const q of L){P.push(...q);N.push(0,1,0)}for(let i=1;i<L.length-1;i++)I.push(o,o+i,o+i+1)};
 // the membrane: from the body out to the wrist, then three long fingers with the skin between them, scalloped at the edge
 for(const s of[-1,1]){const w=[s*.2,.03,.06],f=[[s*.42,.04,.12],[s*.46,.03,-.02],[s*.36,.02,-.16]];tri([[s*.04,.01,.1],w,[s*.2,.02,-.1],[s*.04,.0,-.11]]);
  tri([w,f[0],[s*.34,.035,.02]]);tri([w,[s*.34,.035,.02],f[1],[s*.3,.025,-.06]]);tri([w,[s*.3,.025,-.06],f[2],[s*.22,.02,-.14]]);tri([w,[s*.22,.02,-.14],[s*.2,.02,-.1]])}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);return g})();
export function makeBats(X){const {scene}=X,NB=14,B=[],O=new THREE.Object3D();let on=false,t=0,fade=0;
 const mat=new THREE.MeshStandardMaterial({color:0x14100e,roughness:.8,metalness:0,side:THREE.DoubleSide,envMapIntensity:.15});
 mat.onBeforeCompile=s=>{s.vertexShader='attribute vec2 iA;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;{float w=max(0.,abs(position.x)-.04);transformed.y+=iA.y*w*sin(iA.x-w*2.2)*1.4;transformed.x*=1.-.25*iA.y*abs(sin(iA.x))*step(.04,abs(position.x));}')};
 const iA=new THREE.InstancedBufferAttribute(new Float32Array(NB*2),2);iA.setUsage(THREE.DynamicDrawUsage);batG.setAttribute('iA',iA);
 const mesh=new THREE.InstancedMesh(batG,mat,NB);mesh.frustumCulled=false;mesh.visible=false;mesh.castShadow=true;scene.add(mesh);
 for(let i=0;i<NB;i++)B.push({p:V(),v:V(),o:V(rnd(-1,1),rnd(-.4,.6),rnd(-1,1)).normalize().multiplyScalar(rnd(.4,1.3)),ph:rnd(0,9),w:rnd(16,22),s:rnd(.8,1.15),y:0,rl:0});
 // c: where the knight is (the middle of the flock), f: where he goes
 function start(c){on=true;fade=0;mesh.visible=true;for(const b of B){b.p.copy(c).add(V(rnd(-.4,.4),rnd(.6,1.8),rnd(-.4,.4)));b.v.set(rnd(-3,3),rnd(1,4),rnd(-3,3))}}
 function stop(){on=false}
 function step(dt,c,f=0){if(!mesh.visible)return;t+=dt;fade=on?min(1,fade+dt*4):max(0,fade-dt*3);if(!on&&fade<=0){mesh.visible=false;return}
  for(let i=0;i<NB;i++){const b=B[i],a=t*1.7+i*.45,want=V(c.x+b.o.x*1.4+sin(a)*.6,c.y+1.3+b.o.y+.35*sin(a*1.3+i),c.z+b.o.z*1.4+cos(a*.9)*.6);
   const acc=want.sub(b.p).multiplyScalar(18);b.v.addScaledVector(acc,dt);b.v.multiplyScalar(1-min(1,dt*5));b.p.addScaledVector(b.v,dt);
   const sp=hypot(b.v.x,b.v.z),y=sp>.3?atan2(b.v.x,b.v.z):f,q=atan2(sin(y-b.y),cos(y-b.y));b.y+=q*min(1,dt*10);b.rl+=(Math.max(-1,Math.min(1,-q*2))-b.rl)*min(1,dt*6);
   O.position.copy(b.p);O.rotation.set(-Math.max(-.7,Math.min(.7,atan2(b.v.y,sp+1))),b.y,b.rl,'YXZ');O.scale.setScalar(b.s*(.3+.7*fade));O.updateMatrix();mesh.setMatrixAt(i,O.matrix);
   b.ph+=dt*b.w;iA.setXY(i,b.ph,.9)}
  mesh.instanceMatrix.needsUpdate=true;iA.needsUpdate=true}
 return{start,stop,step,get on(){return on}}}
