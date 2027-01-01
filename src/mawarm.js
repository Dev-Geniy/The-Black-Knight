// ===== an arm that is rubber, and the head without a face that opens where the hand was. A tube of oil along a bent line and the rigid skull of an imp on its end (foes.js gives it)
import * as THREE from 'three';
import {skull,oilSkin} from './foes.js';
import {V,cl,sm,rnd,mix} from './act5.js';
const {sin,cos,hypot,PI,min,max,abs}=Math,N=26,R=9;let SKIN=null;
const a=V(),b=V(),t=V(),n=V(),s=V(),up=V(0,1,0),M=new THREE.Matrix4();
export function makeArm(E,{k=2.1,mat=null,bare=0,tip=.075}={}){const sk=bare?null:skull('imp');SKIN=SKIN||oilSkin();
 const P=new Float32Array((N+1)*(R+1)*3),O=new Float32Array((N+1)*(R+1)*3),At=new Float32Array((N+1)*(R+1)*3),I=[];for(let i=0;i<N;i++)for(let j=0;j<R;j++){const q=i*(R+1)+j;I.push(q,q+1,q+R+1,q+1,q+R+2,q+R+1)}
 const g=new THREE.BufferGeometry(),pa=new THREE.BufferAttribute(P,3),na=new THREE.BufferAttribute(O,3),aa=new THREE.BufferAttribute(At,3);for(const q of[pa,na,aa])q.setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',pa);g.setAttribute('normal',na);g.setAttribute('at',aa);g.setIndex(I);const tube=new THREE.Mesh(g,mat||SKIN);tube.frustumCulled=false;tube.castShadow=true;
 const G=new THREE.Group(),H=new THREE.Group(),J=new THREE.Group();if(sk){const u=new THREE.Mesh(sk.up,sk.mat),j=new THREE.Mesh(sk.jaw,sk.mat);u.position.set(-sk.H[0],-sk.H[1],-sk.H[2]);j.position.set(-sk.W[0],-sk.W[1],-sk.W[2]);J.position.set(sk.W[0]-sk.H[0],sk.W[1]-sk.H[1],sk.W[2]-sk.H[2]);J.add(j);H.add(u,J);for(const m of[u,j]){m.castShadow=true;m.frustumCulled=false}}
 H.scale.setScalar(k);G.add(tube,H);G.visible=false;E.scene.add(G);const pts=Array.from({length:N+1},()=>V()),q={A:V(),B:V(),C:V(),D:V()};
 const o={G,H,pts,on:0,tip:V(),
  // from A, which leaves along da, to B, where the head looks along db. open 0..1, r: how thick it is at the root, wave: how it writhes, ball: a lump that runs along it (0..1)
  lay(A,da,B,db,{open=.2,r=.17,wave=0,T=0,ball=-1,size=1,roll=0,bow=.35}={}){const L=A.distanceTo(B),h=L*bow;q.A.copy(A);q.D.copy(B);q.B.copy(A).addScaledVector(da,h);q.C.copy(B).addScaledVector(db,-h*.8);
   for(let i=0;i<=N;i++){const u=i/N,w=1-u,p=pts[i];p.set(0,0,0).addScaledVector(q.A,w*w*w).addScaledVector(q.B,3*w*w*u).addScaledVector(q.C,3*w*u*u).addScaledVector(q.D,u*u*u);if(wave){const e=sin(u*PI);p.y+=sin(u*9-T*7)*wave*e;p.x+=sin(u*7-T*5.3)*wave*.8*e;p.z+=cos(u*8-T*6.1)*wave*.8*e}}
   let rx=V(1,0,0);t.subVectors(pts[1],pts[0]).normalize();if(abs(t.x)>.8)rx.set(0,0,1);
   for(let i=0;i<=N;i++){const u=i/N,c=pts[i];t.subVectors(pts[min(N,i+1)],pts[max(0,i-1)]).normalize();n.copy(rx).addScaledVector(t,-rx.dot(t)).normalize();rx.copy(n);b.crossVectors(t,n);
    /* drawn out it grows thin in the middle; muscles and veins lie in it lengthwise */const thin=mix(1,cl(2.6/(1.6+L*.28),.42,1),sin(u*PI)),rr=(mix(r,tip*k*size,sm(u))*thin)*(1+.07*sin(u*34-T*5))+(ball>=0?r*.9*Math.exp(-(((u-ball)*9)**2)):0);
    for(let j=0;j<=R;j++){const f=j/R*6.2832,co=cos(f),si=sin(f),e=rr*(1+.13*max(0,sin(f*3+u*5))),z=(i*(R+1)+j)*3,nx=n.x*co+b.x*si,ny=n.y*co+b.y*si,nz=n.z*co+b.z*si;P[z]=c.x+nx*e;P[z+1]=c.y+ny*e;P[z+2]=c.z+nz*e;O[z]=nx;O[z+1]=ny;O[z+2]=nz;At[z]=co*.2;At[z+1]=u*L*.22;At[z+2]=si*.2}}
   pa.needsUpdate=na.needsUpdate=aa.needsUpdate=true;H.position.copy(B);H.scale.setScalar(k*size);a.copy(B).add(db);M.lookAt(a,B,up);H.quaternion.setFromRotationMatrix(M);if(roll)H.rotateZ(roll);J.rotation.x=open*1.2-.6;H.children[0]&&(H.children[0].rotation.x=0);H.rotateX(-open*.32);o.tip.copy(B).addScaledVector(db,.25*k*size);G.visible=true;o.on=1},
  // the shortest way from a point to the arm: [distance, which joint]
  near(x,y,w){let m=1e9,k=0;for(let i=2;i<=N;i++){const c=pts[i],d=hypot(c.x-x,(c.y-y)*.6,c.z-w);if(d<m){m=d;k=i}}return[m,k]},
  hide(){G.visible=false;o.on=0},off(){E.scene.remove(G);g.dispose();o.on=0}};return o}
