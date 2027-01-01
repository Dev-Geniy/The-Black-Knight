// ===== what flies off when something is broken, and then lies there: shards of stone and chips of wood with a weight of their own.
// They fall, strike the land as it lies, jump, roll on downhill, come to rest and are trodden aside. After a while the grass takes them.
// And the furrow that a dragged trunk ploughs into the turf
import * as THREE from 'three';
import {boulder,rockMat} from './rock.js';
import {woodTex,phone} from './world.js';
import {fade} from './burnt.js';
const {hypot,min,max,random,PI,sin,cos,abs,sqrt}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),rnd=(a,b)=>a+random()*(b-a);
// e: how high they jump, mu: what the ground takes, g: how round they are
const KIND={stone:{n:phone?40:96,e:.34,mu:3.4,g:1,r:.8},chip:{n:phone?60:150,e:.22,mu:7,g:0,r:.35},twig:{n:phone?24:60,e:.18,mu:6,g:.1,r:.4}};
export function makeDebris(X){const {scene}=X,H=(x,z)=>X.H(x,z),P={},q=new THREE.Quaternion(),m4=new THREE.Matrix4(),s3=V(),ax=V(),c3=new THREE.Color();let on=0;
 const pool=k=>{if(P[k])return P[k];const K=KIND[k],geo=k==='stone'?boulder(1,7,1):k==='chip'?(()=>{const g=new THREE.BoxGeometry(1,.16,.42,3,1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setY(i,p.getY(i)*(1-.55*abs(x)*2)+.1*x*x);p.setZ(i,p.getZ(i)*(1-.35*(x+.5)))}g.computeVertexNormals();return g})():new THREE.CylinderGeometry(.05,.09,2,5,2),mt=k==='stone'?rockMat():new THREE.MeshStandardMaterial({color:0xffffff,map:woodTex,roughness:.95,envMapIntensity:.3});
  const I=new THREE.InstancedMesh(geo,mt,K.n);I.castShadow=!phone;I.receiveShadow=true;I.frustumCulled=false;I.count=0;I.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(K.n*3).fill(1),3);scene.add(I);return P[k]={K,I,L:[]}};
 // p: where, n: how many, u: [x,z] the way they are thrown, v: how hard, s: how big
 function burst(k,p,n,{u=[0,0],v=3.5,s=.16,up=1,c=0xffffff,spread=1}={}){const Q=pool(k);if(phone)n=Math.ceil(n*.6);for(let i=0;i<n;i++){let o;if(Q.L.length>=Q.K.n){/* the oldest gives its place */o=Q.L.shift()}else o={p:V(),v:V(),q:new THREE.Quaternion(),w:V(),c:new THREE.Color()};const a=rnd(0,6.28),f=random();o.p.set(p.x+rnd(-.25,.25)*spread,p.y+rnd(-.15,.25),p.z+rnd(-.25,.25)*spread);o.v.set(u[0]*v*rnd(.3,1)+sin(a)*v*.45*f,rnd(.35,1)*v*up,u[1]*v*rnd(.3,1)+cos(a)*v*.45*f);o.q.setFromEuler(new THREE.Euler(rnd(0,6),rnd(0,6),rnd(0,6)));o.w.set(rnd(-1,1),rnd(-1,1),rnd(-1,1)).multiplyScalar(k==='stone'?9:15);o.s=s*rnd(.45,1.35)*(random()<.15?1.5:1);o.t=rnd(11,17);o.rest=0;o.c.set(c).multiplyScalar(rnd(.7,1.15));if(k==='stone'){const g=rnd(.9,1.1);o.c.r*=1.2;o.c.g*=1.5*g;o.c.b*=1.62*g}Q.L.push(o)}on=1}
 function step(dt,h,sp){if(!on)return;on=0;dt=min(dt,.04);for(const k in P){const {K,I,L}=P[k];for(let i=L.length-1;i>=0;i--)if((L[i].t-=dt)<=0)L.splice(i,1);I.count=L.length;if(!L.length)continue;on=1;
   for(let i=0;i<L.length;i++){const o=L[i],r=o.s*K.r;
    /* a foot among them kicks them on */if(sp>1.5){const dx=o.p.x-h.x,dz=o.p.z-h.z,d=hypot(dx,dz);if(d<.42&&abs(o.p.y-h.y)<.5){o.rest=0;const f=min(4,sp*.45)/(d||.1);o.v.x+=dx*f*.5;o.v.z+=dz*f*.5;o.v.y+=rnd(.4,1.3);o.w.set(-dz,0,dx).multiplyScalar(8/(r+.1)*.3)}}
    if(!o.rest){o.v.y-=15*dt;o.p.addScaledVector(o.v,dt);const g=H(o.p.x,o.p.z)+r*.6;
     if(o.p.y<g){const e=.35,nx=H(o.p.x-e,o.p.z)-H(o.p.x+e,o.p.z),nz=H(o.p.x,o.p.z-e)-H(o.p.x,o.p.z+e),l=sqrt(nx*nx+nz*nz+4*e*e),ux=nx/l,uy=2*e/l,uz=nz/l,vn=o.v.x*ux+o.v.y*uy+o.v.z*uz;o.p.y=g;
      if(vn<0){const b=vn<-.8?1+K.e:1;o.v.x-=ux*vn*b;o.v.y-=uy*vn*b;o.v.z-=uz*vn*b;if(vn<-2.2&&!o.hit){o.hit=1;X.tap&&X.tap(k,o.p,-vn*o.s)}}
      /* the ground brakes; what is round goes on where the land falls away */const f=Math.exp(-dt*K.mu*(K.g&&uy<.95?.35:1));o.v.x*=f;o.v.z*=f;const v=hypot(o.v.x,o.v.z);if(K.g>.5&&v>.05)o.w.set(o.v.z,0,-o.v.x).divideScalar(max(.05,r));else o.w.multiplyScalar(Math.exp(-dt*9));
      if(v<.12&&abs(vn)<.5&&(uy>.86||K.g<.5)){o.rest=1;if(K.g<.5){/* it lies flat */ax.set(ux,uy,uz);q.setFromUnitVectors(s3.set(0,1,0).applyQuaternion(o.q),ax);o.q.premultiply(q);o.p.y=g-r*.6+o.s*(k==='chip'?.07:.05)}}}
     const w=o.w.length();if(w>.01){q.setFromAxisAngle(ax.copy(o.w).divideScalar(w),w*dt);o.q.premultiply(q)}}
    const z=o.s*min(1,o.t/1.4);m4.compose(o.p,o.q,s3.set(z,z,z));I.setMatrixAt(i,m4);I.instanceColor.setXYZ(i,o.c.r,o.c.g,o.c.b)}
   I.instanceMatrix.needsUpdate=true;I.instanceColor.needsUpdate=true}}
 // ---- the furrow: a ribbon that follows the land, one piece every third of a metre, the oldest grows over
 const FN=260;let F=null,fi=0,fp=null;function furrow(x,z,w=.42){if(fp){const dx=x-fp[0],dz=z-fp[1],d=hypot(dx,dz);if(d<.34)return;if(d>2.5){fp=[x,z];return}if(!F){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(FN*6*3),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(FN*6*4),4));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(FN*6*3).map((_,i)=>i%3===1?1:0),3));const ix=[];for(let i=0;i<FN;i++)for(const j of[0,1]){const a=i*6+j;ix.push(a,a+1,a+3,a+1,a+4,a+3)}g.setIndex(ix);F=new THREE.Mesh(g,fade());F.frustumCulled=false;F.receiveShadow=true;F.renderOrder=1;scene.add(F)}
   const ux=dx/d,uz=dz/d,A=F.geometry.attributes.position,C=F.geometry.attributes.color,put=(n,a,b,o,al)=>{const X_=a-uz*o,Z=b+ux*o,i=fi*6+n;A.setXYZ(i,X_,H(X_,Z)+.022,Z);C.setXYZW(i,.085,.058,.036,al)};const j=rnd(-.03,.03);for(const [n,o,al] of[[0,-w*.5,0],[1,j,.8],[2,w*.5,0]]){put(n,fp[0]-ux*.03,fp[1]-uz*.03,o,al);put(n+3,x,z,o,al)}fi=(fi+1)%FN;/* ahead of the newest the oldest pale */for(let k=0;k<40;k++){const i=((fi+k)%FN)*6;for(const n of[1,4])C.setW(i+n,C.getW(i+n)*.93)}A.needsUpdate=C.needsUpdate=true}fp=[x,z]}
 return{burst,step,furrow,get F(){return F},lift(){fp=null},clear(){for(const k in P){P[k].L.length=0;P[k].I.count=0}if(F){F.geometry.attributes.color.array.fill(0);F.geometry.attributes.color.needsUpdate=true}fp=null;on=0},get n(){let n=0;for(const k in P)n+=P[k].L.length;return n}}}
