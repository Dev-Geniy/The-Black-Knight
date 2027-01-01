// ===== the things a wounded boy can hide behind: a cart turned over, a trough cut out of one log, beams that still smoulder,
// and what the fight left in the grass. Each says from afar what it is for
import * as THREE from 'three';
import {Kit,B,C,SP,T,K,woodTex,woodB} from './world.js';
import {fade,sheet} from './burnt.js';
const {sin,cos,PI,min,max,hypot}=Math,Hf=PI/2;let sd=11;const r=()=>(sd=sd*16807%2147483647)/2147483647,rr=(a,b)=>a+r()*(b-a);
const wood=()=>new THREE.MeshStandardMaterial({vertexColors:true,map:woodTex,normalMap:woodB,roughness:.95,envMapIntensity:.25}),tone=(c,k)=>new THREE.Color(c).multiplyScalar(k).getHex();
const mesh=(k,m)=>{const o=new THREE.Mesh(k.geo(),m);o.castShadow=o.receiveShadow=true;return o};
// it leans on one wheel and the edge of its bed: under it there is just room enough for him. w: how far it is seen through
export function tipCart(){const k=new Kit(),g=new THREE.Group(),n=new THREE.Group();
 for(let i=0;i<6;i++)k.a(B(2.5,.05,.2),tone(0x8a6844,.7+.1*(i%3)),[i%2?.03:-.04,0,(i-2.5)*.215]);for(const q of[-1,1]){k.a(B(2.5,.13,.045),0x7a5836,[0,.12,q*.64]).a(B(2.5,.13,.045),0x6c4c2e,[0,.29,q*.64]);for(const e of[-1.1,0,1.1])k.a(B(.07,.4,.06),0x5c4228,[e,.17,q*.69]);k.a(C(.045,.055,1.9,7),0x6a4c30,[2.1,-.06,q*.36],[0,0,Hf-.05]);
  const w=[-.15,-.22,q*.86];k.a(T(.6,.055,6,24),0x5c4228,w).a(T(.648,.016,4,24),0x3c3a3c,w).a(C(.1,.1,.24,9),0x4c3620,w,[Hf,0,0]);for(let i=0;i<8;i++)if(q<0||i!==3)k.a(C(.022,.028,.56,5),0x7a5836,[w[0]+sin(i*PI/4)*.32,w[1]+cos(i*PI/4)*.32,w[2]],[0,0,-i*PI/4])}
 k.a(C(.05,.05,1.9,7),0x4a3522,[-.15,-.22,0],[Hf,0,0]);for(const e of[-1.22,1.22])k.a(B(.05,.36,1.3),0x7a5836,[e,.18,0]);for(const q of[-1,1])k.a(B(2.4,.09,.09),0x5c4228,[0,-.07,q*.4]);
 const m=wood();m.transparent=true;const o=mesh(k,m);o.rotation.x=PI-.62;o.position.y=.98;n.add(o);
 // the hay that fell out of it
 const h=new Kit();for(let i=0;i<90;i++){const a=rr(0,6.28),d=rr(.3,1);h.a(new THREE.ConeGeometry(.014,rr(.3,.7),3),tone(0xb09a58,rr(.5,1)),[sin(a)*d*1.5,.03+r()*.07,1.05+cos(a)*d*.6],[Hf+rr(-.25,.25),0,rr(0,6.28)])}const hm=new THREE.Mesh(h.geo(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));hm.receiveShadow=true;g.add(n,hm);g.userData.see=v=>{m.opacity+=(v-m.opacity)*.12;m.depthWrite=m.opacity>.9};g.userData.rock=v=>{n.rotation.x=v};/* 0 as it fell, 1 on its wheels */g.userData.right=k=>{n.rotation.x=0;m.opacity=1;o.rotation.x=PI-.62+(PI+.62)*k;o.position.y=.98-.11*k+.9*sin(PI*min(1,k))};return g}
// a log split in two and hollowed with an adze; it stands on two blocks, and the water in it lives
export function trough(){const k=new Kit(),g=new THREE.Group(),L=2.3,R=.42,n=12;const P=[],C_=[],I=[],U=[];const ring=(x,a,q,c)=>{P.push(x,.62-cos(a)*q,sin(a)*q);C_.push(...c);U.push(x*.6,a*.5)};
 const O=[.30,.21,.13],N=[.15,.10,.065];for(const s of[1,-1])for(const [q,c,f] of[[R,O,1],[R*.74,N,-1]]){const b=P.length/3;if(s<0&&f<0)continue;if(s<0)continue;for(let i=0;i<=8;i++)for(let j=0;j<=n;j++){const a=(j/n-.5)*PI*.98,w=1+.03*sin(a*7+i)+.03*sin(i*2.1);ring((i/8-.5)*(f>0?L:L*.84),a,q*w,c.map(v=>v*(.8+.3*sin(a*5+i*.3)**2)))}for(let i=0;i<8;i++)for(let j=0;j<n;j++){const A=b+i*(n+1)+j,D=A+n+1;f>0?I.push(A,A+1,D,D,A+1,D+1):I.push(A,D,A+1,D,D+1,A+1)}}
 // the ends and the rim
 for(const e of[-1,1]){const b=P.length/3;P.push(e*L/2,.62,0);C_.push(.5,.36,.22);U.push(0,0);for(let j=0;j<=n;j++)ring(e*L/2,(j/n-.5)*PI*.98,R*(1+.03*sin((j/n-.5)*PI*6.9)),[.42,.30,.18]);for(let j=0;j<n;j++)e>0?I.push(b,b+1+j,b+2+j):I.push(b,b+2+j,b+1+j);const c=P.length/3;P.push(e*L*.42,.62,0);C_.push(...N);U.push(0,0);for(let j=0;j<=n;j++)ring(e*L*.42,(j/n-.5)*PI*.98,R*.74,N);for(let j=0;j<n;j++)e>0?I.push(c,c+2+j,c+1+j):I.push(c,c+1+j,c+2+j)}
 const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('color',new THREE.Float32BufferAttribute(C_,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));q.setIndex(I);q.computeVertexNormals();const m=wood();m.side=THREE.DoubleSide;const body=new THREE.Mesh(q,m);body.castShadow=body.receiveShadow=true;
 for(const e of[-1,1]){k.a(B(L,.05,.11),0x8a6a44,[0,.63,e*.37],[0,0,0]).a(B(.13,.05,.72),0x8a6a44,[e*(L/2-.1),.63,0]);k.a(B(.22,.3,.8),0x4e3822,[e*.72,.14,0])}
 const w=new THREE.Mesh(new THREE.PlaneGeometry(L*.84,R*1.36,18,6),new THREE.MeshStandardMaterial({color:0x16384e,roughness:.08,metalness:.1,envMapIntensity:1.4,emissive:0x0c2434,emissiveIntensity:.8}));w.rotation.x=-Hf;w.position.y=.55;
 // the wet ground round it
 const wp=[],wc=[],wi=[],M=24;wp.push(0,.03,0);wc.push(.02,.018,.016,.75);for(let i=0;i<M;i++){const a=i/M*2*PI,q=1+.18*sin(a*3)+.1*sin(a*5+1);wp.push(cos(a)*1.9*q,.03,sin(a)*1.25*q);wc.push(.02,.018,.016,0);wi.push(0,i+1,(i+1)%M+1)}const wet=new THREE.Mesh(sheet(wp,wc,wi),fade());
 g.add(body,mesh(k,wood()),w,wet);const p=w.geometry.attributes.position;g.userData.live=(t,near)=>{for(let i=0;i<p.count;i++)p.setZ(i,(.006+.016*near)*sin(p.getX(i)*7+t*(1.6+near*4))*cos(p.getY(i)*9-t*1.3));p.needsUpdate=true;w.geometry.computeVertexNormals()};return g}
// what is left of a shed: beams across one another, burnt thin, red in the cracks
export function embers(){const k=new Kit(),g=new THREE.Group(),h=new Kit();for(let i=0;i<11;i++){const a=i*2.4,l=rr(1.6,3.4),t=rr(.07,.12),y=.12+.1*(i%4),x=sin(a)*rr(.2,1.1),z=cos(a)*rr(.2,1.1),e=[Hf-rr(.02,.3),a+rr(-.5,.5),0],c=tone(0x1c1612,rr(.6,1.2));k.a(new THREE.CylinderGeometry(t*.7,t,l,7,4),c,[x,y,z],e);if(i%2)h.a(B(t*.5,l*.35,t*2.06),0xffffff,[x,y,z],e)}
 for(let i=0;i<26;i++){const a=rr(0,6.28),d=rr(.2,2);k.a(SP(rr(.06,.16),5,4),tone(0x2a2420,rr(.4,1.1)),[sin(a)*d,.02,cos(a)*d],[0,r()*6,0],[1,.5,1])}const hot=new THREE.MeshBasicMaterial({color:0xff5a18});g.add(mesh(k,wood()),new THREE.Mesh(h.geo(),hot));g.userData.live=t=>hot.color.setRGB(1.1+.35*sin(t*2.1)+.15*sin(t*7),.22+.1*sin(t*2.1+.6),.03);return g}
// shields, a broken spear, an axe in the turf, a helmet: the last stand of whoever lies here. H: the land, x,z: where
export function stand(H,x,z,n){sd=71+n*37;const k=new Kit(),m=new Kit(),put=(a,d)=>{const px=sin(a)*d,pz=cos(a)*d;return[px,H(x+px,z+pz)-H(x,z),pz]},PT=[0x7a2a22,0x2c4a5e,0x6a5a2a];
 for(let i=0;i<2+n%2;i++){const a=rr(0,6.28),[px,y,pz]=put(a,rr(.9,1.6)),c=PT[(i+n)%3],e=i?[rr(-.1,.1),0,rr(-.12,.12)]:[1.15,a,0],q=i?.05:.3;k.a(C(.42,.42,.035,18),tone(c,.8),[px,y+q,pz],e);m.a(SP(.09,9,6),0x77767a,[px,y+q+.03,pz],e,[1,.6,1]).a(T(.42,.014,4,22),0x55545a,[px,y+q,pz],i?[Hf,0,0]:[1.15+Hf,a,0])}
 for(let i=0;i<3;i++){const a=rr(0,6.28),[px,y,pz]=put(a,rr(.8,1.9)),l=rr(.7,1.5),up=i===0,e=up?[rr(.1,.35),a,rr(-.2,.2)]:[Hf-.03,a,0];k.a(C(.016,.018,l,6),0x7a5c38,[px,y+(up?l*.42:.04),pz],e);if(i)m.a(K(.035,.2,4),0x86868c,[px+sin(a)*(l/2+.08),y+.04,pz+cos(a)*(l/2+.08)],[Hf,0,-a,'ZYX'])}
 {const [px,y,pz]=put(rr(0,6.28),1.3);m.a(new THREE.SphereGeometry(.14,12,7,0,6.3,0,1.7),0x6c6c72,[px,y+.03,pz],[.4,1,.3]).a(B(.02,.11,.02),0x6c6c72,[px,y+.05,pz+.14])}
 const g=new THREE.Group();g.add(mesh(k,wood()),mesh(m,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.75})));return g}
export const wipe=(scene,g)=>{scene.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})};
