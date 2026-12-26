// ===== the arena of the duel: a floor of separate stones, a wall round it, two gates whose grates fall when the fight begins.
// Every arena is built from arenakinds.js by the same hands: arenakit.js cuts the stones, arenamat.js gives them moss, snow or fire.
// Its middle is the middle of the world, the tops of the stones lie at 0. The wall between the eye and the kings falls apart into points.
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {phone,tx,flameG,flameM,dotTex,flagT,clothMat,dropG,Kit,B,C,K,T,SP,metalTex,metalN} from './world.js';
import {boulder,rockMat} from './rock.js';
import {propMesh,propMat} from './props.js';
import {Stones,seeded,cl,sm,fbm,vn,flat,rect,wedge,flags,courses} from './arenakit.js';
import {AU,stoneMat,cutMat,mossMat} from './arenamat.js';
import {arenaBy} from './arenakinds.js';
const {sin,cos,hypot,PI,min,max,abs,random,atan2,floor,round,sqrt}=Math,rnd=(a,b)=>a+random()*(b-a),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const RI=14.2,GW=3.45,GH=7.1,OP=1.5,SPR=2.3,GZ=RI-.62;// the inner face of the wall; half of the gatehouse, its height; half of the way in, where its arch begins; where its face stands
// the ground: even inside, beyond the wall it rises a little
export const H=(x,z)=>{const r=hypot(x,z);return r<16?0:sm(16,26,r)*1.6};
const UP=2.95,wrap=a=>atan2(sin(a),cos(a));
// what is carved into the middle of the floor: a crown in a ring of runes. White is deep
function carving(n){const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),k=n/14;x.fillStyle='#000';x.fillRect(0,0,n,n);x.translate(n/2,n/2);x.strokeStyle='#fff';x.lineCap='round';x.lineJoin='round';x.filter=`blur(${n/900}px)`;
 const ring=(r,w)=>{x.lineWidth=w*k;x.beginPath();x.arc(0,0,r*k,0,7);x.stroke()};ring(6.12,.045);ring(6.68,.045);ring(2.7,.05);ring(2.86,.03);
 const G=[[0,-1,0,1,0,-1,.6,-.4],[0,-1,0,1,0,-.3,.6,.2,0,.5],[-.4,-1,-.4,1,.4,-1,.4,1,-.4,-.3,.4,.3],[0,-1,0,1,-.6,-.4,.6,.4],[-.5,1,0,-1,.5,1],[0,1,0,-1,.6,-.5,0,0,.6,.5]];
 for(let i=0;i<44;i++){x.save();x.rotate(i/44*2*PI);x.translate(0,-6.4*k);x.scale(.2*k,.2*k);x.lineWidth=.24;const g=G[(i*5+(i*i)%7)%6];x.beginPath();for(let j=0;j<g.length;j+=2)j===0||j===4&&g.length!==6?x.moveTo(g[j],g[j+1]):x.lineTo(g[j],g[j+1]);x.stroke();x.restore()}
 x.lineWidth=.06*k;for(let i=0;i<8;i++){x.save();x.rotate(i*PI/4);x.beginPath();x.moveTo(0,-2.95*k);x.lineTo(0,-(i%2?4.4:5.6)*k);x.stroke();x.beginPath();x.moveTo(-.22*k,-3.5*k);x.lineTo(0,-3.15*k);x.lineTo(.22*k,-3.5*k);x.stroke();x.restore()}
 // the crown
 x.lineWidth=.085*k;x.beginPath();const P=[[-1.5,.9],[-1.75,-.75],[-.85,.0],[0,-1.45],[.85,.0],[1.75,-.75],[1.5,.9]];P.forEach(([a,b],i)=>i?x.lineTo(a*k,b*k):x.moveTo(a*k,b*k));x.closePath();x.stroke();x.beginPath();x.moveTo(-1.42*k,.5*k);x.lineTo(1.42*k,.5*k);x.stroke();for(const [a,b] of[[-1.75,-.98],[0,-1.7],[1.75,-.98]]){x.beginPath();x.arc(a*k,b*k,.13*k,0,7);x.stroke()}
 const t=new THREE.CanvasTexture(c);t.anisotropy=2;t.generateMipmaps=true;return t}
const SKYF=`uniform float uB,uT,uDisc,uStars,uCloud,uAur;uniform vec3 uTop,uHor,uGlowC,uHill,uM,uMc;varying vec3 d;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(vec2(i,1.)),h(vec2(i+1.,1.)),f);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n2(p)*.5+n2(p*2.1+3.)*.28+n2(p*4.3+7.)*.14+n2(p*8.9)*.08;}
void main(){vec3 v=normalize(d);float y=v.y,a=atan(v.x,v.z);vec3 c=mix(uHor,uTop,smoothstep(0.,.62,y));c+=uGlowC*exp(-max(y,0.)*9.);
vec3 m=normalize(uM);float q=dot(v,m);c+=uMc*(.22*pow(max(q,0.),40.)+.05*pow(max(q,0.),6.));
vec2 s=vec2(a*70.,asin(clamp(y,-1.,1.))*90.),i=floor(s);float r=h(i);c+=vec3(.8,.86,1.)*uStars*step(.985,r)*smoothstep(.32,.0,length(fract(s)-.5))*smoothstep(.05,.3,y)*(.3+.7*h(i+3.));
c+=uMc*smoothstep(uDisc,uDisc+.00018,q)*(.75+.25*n2(v.xy*46.));
if(uAur>0.){float w=fb(vec2(a*2.2+uT*.02,1.)),b=sin(a*2.+w*5.+uT*.05)*.5+.5,z=smoothstep(.12+.12*w,.2+.12*w,y)*exp(-(y-.16-.12*w)*5.);c+=uAur*z*b*(.55+.45*n(a*60.+w*20.+uT*.4))*mix(vec3(.08,.85,.48),vec3(.42,.16,.75),smoothstep(.2,.62,y));}
if(uCloud>0.&&y>0.){vec2 p=v.xz/(y+.12)*1.1;float f=fb(p+uT*.006);float k=smoothstep(.46,.78,f)*uCloud*smoothstep(.0,.16,y);c=mix(c,mix(uHor*1.15+uMc*.10*pow(max(q,0.),5.),uTop*1.6,smoothstep(.5,.9,f)),k);}
float e=.055+.12*n(a*3.+2.)+.05*n(a*9.)+.018*n(a*31.)+.012*n(a*90.);c=mix(mix(uHill,uHor*.7,.35*smoothstep(0.,.14,y)),c,smoothstep(e,e+.005,y));c=mix(c,c*vec3(1.9,.5,.42)+vec3(.05,.004,.003)*exp(-max(y,0.)*4.),uB);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`;
let carve=null,GT=null;const glowTex=()=>{if(GT)return GT;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=12;i++){const k=i/12;g.addColorStop(k,`rgba(255,255,255,${(Math.exp(-k*k*5)*(1-k)).toFixed(3)})`)}x.fillStyle=g;x.fillRect(0,0,128,128);return GT=new THREE.CanvasTexture(c)};
// q: 0 the fastest level and phones, 1 standard, 2 high, 3 ultra
function build(kind,q,lite){const D=kind,g=new THREE.Group(),rn=seeded(D.id.length*31+D.id.charCodeAt(0)),pick=(a,b)=>a+rn()*(b-a),near=[],swing=[];
 const put=(ge,m,p=g,cast=false)=>{const o=new THREE.Mesh(ge,m);o.castShadow=cast;o.receiveShadow=true;p.add(o);return o};
 const seg=phone?.32:[.34,.2,.13,.09][q],rich=q>0&&!phone;
 // where moss (or snow) lies thick: 0..1
 const E=D.id.charCodeAt(1),mask=(x,z)=>{const r=hypot(x,z),a=fbm(x*.24+E,z*.24),b=fbm(x*.8,z*.8+E),gate=sm(3.4,1.4,abs(x))*sm(7,12,abs(z));return cl((a*.62+b*.38+.20*sm(8.5,14,r)-.12*sm(6.5,3.5,r)*sm(0,1,r)-.18*gate-(1-D.lay))*3.6+.45)};
 // ---- the floor
 {const S=new Stones(seg,rich),col=D.stone,o=(x={})=>({map:flat,col,gap:.035,bev:.035,rough:.02,chip:.2,tilt:.012,lift:-.012-rn()*.022,dep:.13,...x}),sunk=()=>rn()<.1?-.03:0;
  if(D.floor==='rings'){const cs=[[0,1.05,1,.2],[1.05,2.6,7,.1],[2.6,4.4,12,.4],[4.4,6.04,18,.1]];for(const [a,b,n,s] of cs)for(let i=0;i<n;i++){const w=2*PI/n;S.add(n>1?wedge(a,b,s+i*w,s+(i+1)*w):Array.from({length:26},(_,j)=>[sin(j/13*PI)*b,cos(j/13*PI)*b]),o({lift:-.012-rn()*.012+sunk()*.5}),rn)}
   for(let i=0;i<22;i++){const w=2*PI/22;S.add(wedge(6.04,6.76,i*w,(i+1)*w),o({lift:-.04,tone:.08,col:col.map(v=>v*.82),gap:.022,chip:.05}),rn)}
   for(const L of flags(6.8,14.5,1.32,rn,.62))S.add(L,o({lift:-.014-rn()*.03+sunk(),gap:.05,rough:.035,chip:.3,tilt:.02}),rn)}
  if(!carve)carve=carving(lite?1024:2048);
  const m=stoneMat({low:q<1||phone,mid:q<2,moss:D.moss&&[D.moss[0],D.moss[1],D.mossOn[0],D.mossOn[1]],carve,carveR:7,pool:D.pool&&q>0,rune:D.rune,rough:.9});
  // the way in lies on stones as well
  for(const s of[-1,1])for(const b of courses(-1.55,1.55,14.3,18.6,rn,{h:.8,w:.8}))S.add(b.L,{...o({lift:-.02-rn()*.02}),map:(u,v,h)=>[u,h,s*v]},rn);
  const ge=S.geo(),e=ge.attributes.aE,p=ge.attributes.position,a=new Float32Array(e.count*2);for(let i=0;i<e.count;i++){a[i*2]=e.getX(i);const x=p.getX(i),z=p.getZ(i),k=mask(x,z);a[i*2+1]=D.pool&&q&&k<.3?-sm(.565,.66,fbm(x*.42+31,z*.42+7))*sm(.3,.1,k):k*.95}ge.setAttribute('aE',new THREE.BufferAttribute(a,2));const f=put(ge,m);f.name='floor';
  const dirt=put(new THREE.CircleGeometry(19,48),new THREE.MeshLambertMaterial({color:D.dirt}));dirt.rotation.x=-PI/2;dirt.position.y=-.1;dirt.renderOrder=2}
 // ---- moss: a soft sheet that fills the joints first and climbs the stones where it is thick
 if(D.moss){const st=[.42,.28,.2,.16][q],n=Math.ceil(14.4/st),id=new Map(),P=[],M=[],I=[],at=(i,j)=>{const k=i*4096+j+2048;if(!id.has(k)){const x=i*st+(vn(i*7.7,j*3.3)-.5)*st*.5,z=j*st+(vn(i*2.9,j*9.1)-.5)*st*.5,m=mask(x,z);id.set(k,P.length/3);P.push(x,-.085+.083*sm(.1,.72,m)+.055*sm(.55,1,m)*(vn(x*1.9,z*1.9)*.65+vn(x*5.3,z*5.3)*.35),z);M.push(m)}return id.get(k)};
  for(let i=-n;i<n;i++)for(let j=-n;j<n;j++){const x=(i+.5)*st,z=(j+.5)*st;if(hypot(x,z)>14.25||max(mask(x,z),mask(x+st/2,z+st/2),mask(x-st/2,z-st/2))<.12)continue;const a=at(i,j),b=at(i+1,j),c=at(i,j+1),d=at(i+1,j+1);I.push(a,c,b,b,c,d)}
  const ge=new THREE.InstancedBufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(P,3));ge.setAttribute('aM',new THREE.Float32BufferAttribute(M,1));ge.setIndex(I);ge.computeVertexNormals();const L=[1,2,7,12][q];ge.setAttribute('aL',new THREE.InstancedBufferAttribute(new Float32Array(L).map((_,i)=>L>1?i/(L-1):0),1));ge.instanceCount=L;
  const o=put(ge,mossMat({c0:D.moss[0],c1:D.moss[1],c2:D.moss[2],len:.05,hair:q>2?95:70,base:[1,.72,.32,.3][q]}));o.frustumCulled=false;o.name='moss'}
 // ---- the wall
 const PA=[1,2,3,4,6,7,8,9].map(k=>k*PI/5),segs=[];/* how high each stretch still stands */{const all=[0,...PA.slice(0,4),PI,...PA.slice(4),2*PI];for(let i=0;i<all.length-1;i++)segs.push([all[i],all[i+1],D.ruin===0?4:pick(3.5,4.35),i%3===1&&D.ruin!==0])}
 const topAt=a=>{a=(a%(2*PI)+2*PI)%(2*PI);const s=segs.find(s=>a>=s[0]&&a<=s[1])||segs[0];return s[2]-(s[3]?1.25*sm(.35,.8,fbm(a*3.1,5))*sm(0,.3,min(a-s[0],s[1]-a)/(s[1]-s[0])*2):0)};
 const ga=Math.asin(GW/RI),wm=stoneMat({low:q<1||phone,mid:q<2,moss:D.moss&&[D.moss[0],D.moss[1],.95,D.mossOn[1]*.6],cut:true,rough:.93,bump:.95}),W=new Stones(seg*1.25,rich);
 const wall=(u,v,h)=>{const a=u/RI,r=RI-h+.035*v;return[sin(a)*r,v,cos(a)*r]};
 for(const s of[0,1]){const a0=s*PI+ga*.96,a1=(s+1)*PI-ga*.96;for(const b of courses(a0*RI,a1*RI,-.12,4.5,rn,{h:.5,w:1.05})){const T=topAt(b.u/RI);if(b.v+b.h*.35>T)continue;const base=b.j<1;if(rn()<.012&&!base)continue;W.add(b.L,{map:wall,col:D.wall,gap:.035,bev:.045,rough:.03,chip:.3,dep:.24,lift:(base?.13:.03)+(rn()-.5)*.07,tilt:.05,dome:.02,wave:.014},rn)}
  // its crown: broad stones laid across
  let a=a0;while(a<a1-.01){const w=min(a1-a,pick(.07,.115)),T=topAt(a+w/2),whole=!segs.some(q=>q[3]&&a+w/2>q[0]&&a+w/2<q[1]);if(whole||rn()<.35)W.add(rect(a*RI,-.12,w*RI,1.3),{map:(u,v,h)=>{const t=u/RI,r=RI+v+.1;return[sin(t)*r,T+.12+h,cos(t)*r]},col:D.wall,gap:.05,bev:.05,rough:.03,chip:.35,dep:.24,lift:(rn()-.5)*.04,tilt:.05,dome:.02},rn);a+=w}}
 // the heart of the wall: seen in the joints, from above and through the holes
 const CP=[],CI=[],ring=(a,T)=>{const k=CP.length/3;for(const [r,y] of[[RI+.12,-.4],[RI+.16,T-.1],[RI+1.15,T-.16],[RI+1.35,-.4]])CP.push(sin(a)*r,y,cos(a)*r);return k};
 for(const s of[0,1]){const a0=s*PI+ga*.9,a1=(s+1)*PI-ga*.9,n=q?110:56;let p=-1;for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,k=ring(a,topAt(a)+(vn(a*40,2)-.5)*.12);if(p>=0)for(let j=0;j<3;j++)CI.push(p+j,p+j+1,k+j,k+j,p+j+1,k+j+1);p=k}}
 const plain=ge=>{ge=ge.index?ge.toNonIndexed():ge;ge.computeVertexNormals();const p=ge.attributes.position,n=ge.attributes.normal,u=new Float32Array(p.count*2),c=new Float32Array(p.count*3).fill(1),e=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),nx=abs(n.getX(i)),up=abs(n.getY(i))>.7;u[i*2]=up?X*.5:nx>.7?Z*.5:nx<.2?X*.5:atan2(X,Z)*7;u[i*2+1]=up?Z*.5:Y*.5;e[i*2]=.35}const o=new THREE.BufferGeometry();o.setAttribute('position',p);o.setAttribute('normal',n);o.setAttribute('uv',new THREE.BufferAttribute(u,2));o.setAttribute('color',new THREE.BufferAttribute(c,3));o.setAttribute('aE',new THREE.BufferAttribute(e,2));return o};
 const cm=stoneMat({low:q<1||phone,mid:q<2,color:D.core,moss:D.moss&&[D.moss[0],D.moss[1],1,D.mossOn[1]],cut:true,rough:1});const cores=[];{const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(CP,3));ge.setIndex(CI);cores.push(plain(ge))}
 // ---- pillars that carry the fires
 const frame=(a,r)=>{const n=V(-sin(a),0,-cos(a)),t=V(cos(a),0,-sin(a)),c=V(sin(a)*r,0,cos(a)*r);return(u,v,h)=>[c.x+t.x*u+n.x*h,v,c.z+t.z*u+n.z*h]},PW=.62,PH=PA.map(a=>max(topAt(a-.05),topAt(a+.05))+pick(.55,.8));
 PA.forEach((a,i)=>{const F=frame(a,RI-.12),h=PH[i];for(const b of courses(-PW,PW,-.12,h,rn,{h:.56,w:1.3})){const f=b.j<2?.1:0,L=b.L.map(([u,v])=>[u*(1+f/PW),v]);W.add(L,{map:F,col:D.wall.map(v=>v*1.06),gap:.03,bev:.05,rough:.022,chip:.25,dep:.75,lift:.34+f+(rn()-.5)*.03,tilt:.03,dome:.02},rn)}
  W.add(rect(-PW-.14,-.3,PW*2+.28,.95),{map:(u,v,k)=>F(u,h+.16+k,v),col:D.wall,gap:.02,bev:.05,chip:.4,dep:.2},rn)});
 // ---- the two gatehouses
 const arch=(r,y)=>{const s=new THREE.Shape();s.moveTo(-GW+.08,-.6);s.lineTo(GW-.08,-.6);s.lineTo(GW-.08,GH-.95);s.lineTo(-GW+.08,GH-.95);s.closePath();const h=new THREE.Path();h.moveTo(r,-.5);h.lineTo(r,y);h.absarc(0,y,r,0,PI,false);h.lineTo(-r,-.5);h.closePath();s.holes.push(h);return s};
 for(const s of[1,-1]){const F=(u,v,h)=>[u*s,v,s*(GZ-h)],o=(x={})=>({map:F,col:D.wall,gap:.035,bev:.045,rough:.025,chip:.25,dep:.3,lift:(rn()-.5)*.05+.02,tilt:.035,dome:.02,wave:.012,...x}),R1=OP+.5,hole=(a,b)=>a<SPR?[-OP,OP]:a<SPR+R1-.1?(w=>[-w,w])(sqrt(max(0,R1*R1-(a-SPR)**2))-.04):null;
  for(const b of courses(-GW,GW,-.12,5.1,rn,{h:.52,w:1,hole}))W.add(b.L,o({lift:(b.j<1?.12:.02)+(rn()-.5)*.05}),rn);
  // the arch: wedges that lean on one another, the middle one larger
  for(let i=0;i<11;i++){const a=-PI/2+i*PI/11,b=a+PI/11,k=i===5;W.add(wedge(OP-.03,k?R1+.3:R1,a,b,.3).map(([x,y])=>[x,y+SPR]),o({lift:k?.3:.15,dep:.62,gap:.03,tilt:.01}),rn)}
  // corner piers, a ledge, teeth on top
  for(const q of[-1,1])for(const b of courses(-.42,.42,-.12,GH+.1,rn,{h:.6,w:1.2}))W.add(b.L.map(([u,v])=>[u+q*(GW-.3),v]),o({lift:.36+(rn()-.5)*.03,dep:.6,col:D.wall.map(v=>v*1.05)}),rn);
  for(let u=-GW;u<GW-.1;){const w=min(GW-u,pick(.9,1.3));W.add(rect(u,5.1,w,.3),o({lift:.2,dep:.45}),rn);u+=w}
  for(const b of courses(-GW+.7,GW-.7,5.4,GH-.72,rn,{h:.4,w:.9}))W.add(b.L,o({lift:.06}),rn);
  for(let i=0;i<4;i++)if(!(D.ruin!==0&&i===(s>0?2:0)))W.add(rect(-2.45+i*1.32,GH-.74,.86,.78),o({lift:.06,dep:.6}),rn);
  const ge=new THREE.ExtrudeGeometry(arch(OP,SPR),{depth:4.6,bevelEnabled:false,curveSegments:q?14:8});if(s>0)ge.translate(0,0,GZ+.12);else{ge.rotateY(PI);ge.translate(0,0,-GZ-.12)}cores.push(plain(ge));
  const end=put(new THREE.PlaneGeometry(3.4,4.4),new THREE.MeshBasicMaterial({color:0x020203}));end.position.set(0,2,s*(GZ+4.65));end.rotation.y=s>0?PI:0;end.receiveShadow=false}
 {const ge=W.geo(),e=ge.attributes.aE,p=ge.attributes.position,a=new Float32Array(e.count*2);for(let i=0;i<e.count;i++){a[i*2]=e.getX(i);a[i*2+1]=0}ge.setAttribute('aE',new THREE.BufferAttribute(a,2));put(ge,wm).name='wall'}
 {const o=put(mergeGeometries(cores),cm,g,true);o.name='core';o.renderOrder=1}
 // ---- the grates: bars, bands, rivets, teeth. They hang inside the gatehouse and fall into the way
 const iron=cutMat(new THREE.MeshStandardMaterial({color:0x6a625c,map:metalTex,normalMap:metalN,vertexColors:true,roughness:.58,metalness:.75,envMapIntensity:.8})),gk=new Kit();
 {const N=7,w=OP*2+.16,h=3.7;for(let i=0;i<N;i++){const x=-w/2+w*(i+.5)/N;gk.a(B(.1,h,.07),i%2?0x5a4a40:0x6a5a4e,[x,h/2+.22,0]).a(K(.085,.3,4),0x8a8078,[x,.1,0],[PI,PI/4,0])}for(let j=0;j<6;j++){const y=.5+j*.62;gk.a(B(w,.085,.05),j%2?0x5e4c40:0x54463c,[0,y,-.055]);for(let i=0;i<N;i++)gk.a(q?new THREE.SphereGeometry(.036,6,4):B(.05,.05,.05),0x9a8c80,[-w/2+w*(i+.5)/N,y,-.09])}for(const q of[-1,1])gk.a(T(.1,.026,6,14),0x7a6e64,[q*.7,h+.2,0])}
 const gg=gk.geo(),grates=[1,-1].map(s=>{const o=put(gg,iron,g,true);o.position.set(0,UP,s*(GZ+.62));o.rotation.y=s>0?0:PI;return o});
 // ---- fires in iron bowls, held out by the pillars
 const dark=cutMat(new THREE.MeshStandardMaterial({color:0x3a322e,map:metalTex,normalMap:metalN,vertexColors:true,roughness:.55,metalness:.8,envMapIntensity:.8,side:THREE.DoubleSide})),coal=new THREE.MeshBasicMaterial({color:new THREE.Color(D.fire).multiplyScalar(2.2)}),halo=new THREE.SpriteMaterial({map:glowTex(),color:D.fire,transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending}),flames=[],spots=[];
 const bowl=new Kit();bowl.a(new THREE.CylinderGeometry(.46,.2,.32,q?16:9,1,true),0xffffff,[0,0,0]).a(T(.46,.035,6,q?22:10),0xe0d0c0,[0,.16,0],[PI/2,0,0]).a(C(.05,.05,.75,7),0xb0a8a0,[0,-.32,-.36],[.85,0,0]).a(B(.3,.62,.07),0xb0a8a0,[0,-.42,-.68]).a(SP(.075,8,6),0xffffff,[0,-.2,0]);for(let i=0;i<8;i++){const a=i*PI/4;bowl.a(K(.035,.22,4),0xc0b4a8,[sin(a)*.47,.24,cos(a)*.47],[cos(a)*.25,0,-sin(a)*.25])}const bg=bowl.geo(),lid=new THREE.CircleGeometry(.41,14);
 PA.forEach((a,i)=>{const r=RI-1.13,o=new THREE.Group();o.position.set(sin(a)*r,2.55,cos(a)*r);o.rotation.y=a+PI;g.add(o);near.push(o);spots.push([o.position.x,2.8,o.position.z]);put(bg,dark,o,q>0);const c=put(lid,coal,o);c.rotation.x=-PI/2;c.position.y=.1;c.receiveShadow=false;
  for(const [u,v,s] of[[0,0,1.05],[.18,.1,.75],[-.16,.06,.8]]){const f=new THREE.Mesh(flameG,flameM);f.position.set(u,.06,v);f.scale.setScalar(s);f.s=s;f.renderOrder=4;f.frustumCulled=false;o.add(f);flames.push(f)}const h=new THREE.Sprite(halo);h.scale.setScalar(6.5);h.position.y=.6;o.add(h)});
 // ---- banners of the two kings over the gates
 const cloths=[];for(const s of[1,-1]){const m=clothMat(true);cloths.push(m);for(const q of[-1,1]){const o=put(dropG,m,g);o.scale.set(1.05,1.5,1.2);o.position.set(q*2.3,4.95,s*(GZ-.5));o.rotation.y=s>0?PI:0;near.push(o);const r=put(C(.035,.035,1.2,6),dark.clone(),g);r.geometry.setAttribute('color',new THREE.BufferAttribute(new Float32Array(r.geometry.attributes.position.count*3).fill(1),3));r.material=dark;r.position.set(q*2.3,4.97,s*(GZ-.5));r.rotation.z=PI/2}}
 // ---- skulls: one over each arch, some in heaps under the wall, and broken stones
 {const L=[];for(const s of[1,-1])L.push([0,SPR+R1y(),s*(GZ-.42),s>0?PI:0,1.5,0xa89c84]);const heap=(a,r,n)=>{for(let i=0;i<n;i++)L.push([sin(a)*r+pick(-.5,.5),i>n*.75?.1:-.02,cos(a)*r+pick(-.3,.3),[pick(-.3,1.2),pick(0,6),pick(-.9,.9)],pick(.62,.78),0x8c8068])};if(D.bones!==0)for(const a of[.55,1.6,2.35,3.75,4.9,5.7])heap(a,13.45,q?7:3);const o=propMesh('skull',L,cutMat(propMat.clone()),q<2);o.frustumCulled=false;g.add(o)}
 if(D.rubble!==0){const l=[],M=new THREE.Matrix4(),Q=new THREE.Quaternion(),e=new THREE.Euler(),R=[1,2,3,4].map(s=>boulder(1,s+6,q?2:1));for(let i=0;i<(q?64:26);i++){let a=rn()*2*PI;if(abs(wrap(a))<.28||abs(wrap(a-PI))<.28)continue;const s=pick(.07,rn()<.2?.42:.2),r=13.95-s*.6-rn()*rn()*1.5,x=R[i%4].clone();x.applyMatrix4(M.compose(V(sin(a)*r,s*.25,cos(a)*r),Q.setFromEuler(e.set(rn()*6,rn()*6,rn()*6)),V(s*1.25,s*.85,s)));const n=x.attributes.position.count,k=new Float32Array(n*2);x.setAttribute('aE',new THREE.BufferAttribute(k,2));l.push(x)}
  put(mergeGeometries(l),stoneMat({low:q<1||phone,mid:q<2,color:new THREE.Color(...D.wall).multiplyScalar(1.1),moss:D.moss&&[D.moss[0],D.moss[1],1,D.mossOn[1]],cut:true}),g,q>0)}
 // ---- ivy: thin stems down the wall with a leaf at every step, and tufts of grass at its foot
 if(D.ivy){const leaf=[],LN=[420,1500,2800,4200][q],n=q?34:16,dm=new THREE.Object3D(),lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,.1,0,0,0,.5,0,.1,-.5,1,.02,0,1,-.1,.5,1,.02],3));lg.setAttribute('uv',new THREE.Float32BufferAttribute([.005,.755,.125,.755,.245,.755,.005,.995,.125,.995,.245,.995],2));lg.setIndex([0,1,3,1,4,3,1,2,4,2,5,4]);lg.computeVertexNormals();
  for(let i=0;i<n;i++){let a=rn()*2*PI;const gate=abs(wrap(a))<ga?0:abs(wrap(a-PI))<ga?1:-1;if(gate>=0&&rn()<.4)continue;let y=gate>=0?5.3:topAt(a)+.2,len=pick(1.2,3.6),dx=0;const per=Math.ceil(LN/n);for(let j=0;j<per;j++){const t=j/per,v=(gate<0?min(y,topAt((a*RI+dx)/RI)+.1):y)-len*t;dx+=(rn()-.5)*.07;const sp=(.42*(1-t)+.10)*(rn()-.5)*2;if(v<.05)break;const u=a*RI+dx+sp,p=gate<0?wall(u,v,.1+rn()*.13):[(gate?-1:1)*clampGate(wrap(a-gate*PI)*RI+dx+sp),v,(gate?-1:1)*(GZ-.14-rn()*.12)];if(gate>=0&&abs(p[0])<OP+.1&&v<SPR+OP)continue;dm.position.set(...p);const f=gate<0?atan2(-p[0],-p[2]):gate?0:PI;dm.rotation.set(PI+pick(-.5,.35),f+pick(-.7,.7),pick(-.9,.9),'YXZ');dm.scale.setScalar(pick(.10,.2));dm.updateMatrix();leaf.push([dm.matrix.clone(),rn()])}}
  const m=cutMat(new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide})),o=new THREE.InstancedMesh(lg,cutMat(new THREE.MeshLambertMaterial({map:tx('leaves',1),alphaTest:.4,side:THREE.DoubleSide})),leaf.length),c=new THREE.Color(),c0=new THREE.Color(D.moss[0]),c1=new THREE.Color(D.moss[1]);leaf.forEach(([M,r],i)=>{o.setMatrixAt(i,M);o.setColorAt(i,r>.93?c.set(0xb06a3a):c.set(0xffffff).multiplyScalar(.45+.75*r))});o.receiveShadow=true;o.frustumCulled=false;g.add(o);
  const bl=new THREE.BufferGeometry(),bp=[],bi=[];for(let k=0;k<5;k++){const a=k*1.3,w=.022,x=sin(a),z=cos(a),o=bp.length/3,h=.7+.3*((k*3)%5)/5;for(let j=0;j<=3;j++){const t=j/3,b=t*t*.35,ww=w*(1-t*.95);bp.push(x*(.05+b)-z*ww,h*t,z*(.05+b)+x*ww,x*(.05+b)+z*ww,h*t,z*(.05+b)-x*ww)}for(let j=0;j<3;j++){const q=o+j*2;bi.push(q,q+1,q+2,q+2,q+1,q+3)}}bl.setAttribute('position',new THREE.Float32BufferAttribute(bp,3));bl.setIndex(bi);bl.computeVertexNormals();
  const GN=[120,420,900,1400][q],go=new THREE.InstancedMesh(bl,m,GN);let k=0;for(let i=0;i<GN*6&&k<GN;i++){const a=rn()*2*PI,r=14.1-rn()**1.7*6.5,x=sin(a)*r,z=cos(a)*r;if(abs(x)<1.7&&abs(z)>11||mask(x,z)<(r>13?.25:.62))continue;dm.position.set(x,-.05,z);dm.rotation.set(pick(-.15,.15),rn()*6,pick(-.15,.15));const s=pick(.10,.2)*(r>13?1.7:.9);dm.scale.set(s*1.4,s,s*1.4);dm.updateMatrix();go.setMatrixAt(k,dm.matrix);go.setColorAt(k++,c.copy(c0).lerp(c1,.4+rn()*.6).multiplyScalar(1.1+rn()*.6))}go.count=k;go.receiveShadow=true;go.frustumCulled=false;g.add(go)}
 // ---- the land behind the wall
 {const A=72,Bn=10,p=[],u=[],c=[],e=[],ix=[];for(let j=0;j<=Bn;j++){const r=15+(j/Bn)**1.6*60;for(let i=0;i<=A;i++){const a=i/A*2*PI,x=sin(a)*r,z=cos(a)*r;p.push(x,H(x,z)-.05,z);u.push(x*.2,z*.2);const k=.5+.25*sin(x*.7+z*.4);c.push(k,k,k);e.push(.2,0)}}for(let j=0;j<Bn;j++)for(let i=0;i<A;i++){const q=j*(A+1)+i;ix.push(q,q+A+1,q+1,q+1,q+A+1,q+A+2)}const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(p,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));ge.setAttribute('color',new THREE.Float32BufferAttribute(c,3));ge.setAttribute('aE',new THREE.Float32BufferAttribute(e,2));ge.setIndex(ix);ge.computeVertexNormals();put(ge,stoneMat({low:q<1||phone,mid:q<2,color:new THREE.Color(D.core).multiplyScalar(1.1),moss:D.moss&&[D.moss[0],D.moss[1],.9,.9],rough:1}))}
 // dead trees that look over the wall
 if(D.trees==='dead'){const l=[],bark=new THREE.MeshStandardMaterial({color:0x1c1a1a,roughness:1,envMapIntensity:.2}),br=(p,d,len,r,k)=>{const e=p.clone().addScaledVector(d,len),c=new THREE.CylinderGeometry(r*.62,r,len,k>2?6:4,1);c.translate(0,len/2,0);c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d));c.translate(p.x,p.y,p.z);l.push(c);if(k>0)for(let i=0;i<(k>2?3:2+(rn()<.4?1:0));i++)br(e,d.clone().add(V(pick(-.75,.75),pick(-.1,.55),pick(-.75,.75))).normalize(),len*pick(.6,.82),r*.6,k-1)};
  for(let i=0;i<(q?13:7);i++){const a=(i+.5+pick(-.3,.3))/(q?13:7)*2*PI,r=pick(19,25);br(V(sin(a)*r,-.2,cos(a)*r),V(pick(-.15,.15),1,pick(-.15,.15)).normalize(),pick(2.4,3.6),pick(.22,.36),q>1?5:4)}put(mergeGeometries(l),bark).receiveShadow=false}
 // ---- the sky
 const K_=D.sky,v3=a=>({value:new THREE.Vector3(...a)}),su={uB:AU.uRed,uT:AU.uTime,uDisc:{value:K_.disc},uStars:{value:K_.stars},uCloud:{value:lite?0:K_.cloud},uAur:{value:K_.aurora},uTop:v3(K_.top),uHor:v3(K_.hor),uGlowC:v3(K_.glow),uHill:v3(K_.hill),uM:v3(K_.moon),uMc:v3(K_.mc)},sky=new THREE.Mesh(new THREE.SphereGeometry(200,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:su,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SKYF}));sky.frustumCulled=false;sky.renderOrder=3;g.add(sky);
 // ---- what flies in the air: sparks over the fires, fireflies over the moss
 const swarm=(N,col,size,f)=>{const p=new Float32Array(N*3),ge=new THREE.BufferGeometry(),s=[];for(let i=0;i<N;i++)s.push([random(),random(),random(),random()]);ge.setAttribute('position',new THREE.BufferAttribute(p,3));const o=new THREE.Points(ge,new THREE.PointsMaterial({map:dotTex,color:new THREE.Color(...col),size,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));o.frustumCulled=false;g.add(o);swing.push((dt,t)=>{for(let i=0;i<N;i++)f(s[i],p,i*3,dt,t,i);ge.attributes.position.needsUpdate=true})};
 if(D.fly.includes('ember'))swarm(lite?40:110,[2.4,.8,.2],.085,(q,p,j,dt,t,i)=>{const c=spots[i%spots.length];q[0]+=dt*(.09+.16*q[1])*(1+AU.uRed.value*.6+AU.uPulse.value*2);if(q[0]>1){q[0]=0;q[2]=random()}const y=q[0]*6,w=.14+.15*y;p[j]=c[0]*(1-.02*y)+sin(q[2]*6.3+t*1.3+y)*w;p[j+1]=c[1]+y;p[j+2]=c[2]*(1-.02*y)+cos(q[3]*6.3+t+y)*w});
 if(D.fly.includes('glow'))swarm(lite?14:46,[.75,1.5,.25],.075,(q,p,j,dt,t)=>{const a=q[0]*6.283+sin(t*.13+q[1]*9)*.5,r=7+6.6*q[1]+sin(t*.31+q[2]*20)*.7;p[j]=sin(a)*r;p[j+2]=cos(a)*r;p[j+1]=sin(t*1.7+q[2]*40)>-.2?.35+1.9*q[2]+.35*sin(t*.7+q[3]*30):-3});
 // a thin mist that creeps under the wall
 if(q>1){const m=new THREE.SpriteMaterial({map:dotTex,color:D.fog[2],transparent:true,opacity:.34,depthWrite:false}),l=[];m.color.multiplyScalar(3.2);for(let i=0;i<16;i++){const o=new THREE.Sprite(m);o.scale.set(9,2.1,1);g.add(o);l.push([o,rn()*6.28,pick(11.5,13.4)])}swing.push((dt,t)=>{for(const [o,a,r] of l){const b=a+t*.02;o.position.set(sin(b)*r,.45,cos(b)*r)}})}
 return{g,D,q,near,flames,grates,cloths,halo,swing,sky}}
const R1y=()=>OP+.48,clampGate=u=>max(-GW+.1,min(GW-.1,u));

export function makeArena(X){const {scene,lite}=X,lvl=()=>min(X.gfx(),phone?1:3),A={};let cur=null,blood=0,open=1,fall=0,vel=0,down=false,t=0,pulse=0;const c1=new THREE.Color(),c2=new THREE.Color(),red=new THREE.Color(.95,.36,.28);
 // the two moving lamps are the same in every arena, or every material of the game would be made anew
 const lamps=(lite?[0]:[1,-1]).map(()=>{const l=new THREE.PointLight(0xff8a3a,0,34,1.5);l.position.set(0,4.6,0);scene.add(l);l.visible=false;return l});
 const drop=()=>{if(!cur)return;scene.remove(cur.g);cur.g.traverse(o=>{if(o.geometry&&o.geometry!==flameG&&o.geometry!==dropG&&!o.isSprite&&!(o.isInstancedMesh&&o.material.map===propMat.map))o.geometry.dispose();const m=o.material;if(m&&m!==flameM&&m.dispose)m.dispose()});cur=null};
 Object.defineProperties(A,Object.getOwnPropertyDescriptors({H,crowd:[],own:[],get kind(){return cur&&cur.D},get g(){return cur&&cur.g},get red(){return AU.uRed.value},
  // builds the arena, or takes the one that stands already
  set(id){const D=arenaBy(id),q=lvl();if(!cur||cur.D!==D||cur.q!==q){drop();cur=build(D,q,q<1);scene.add(cur.g)}for(const l of lamps)l.color.set(D.fire);return D},
  show(on){if(cur)cur.g.visible=on;for(const l of lamps)l.visible=on},
  colors(a,b){cur.cloths.forEach((m,i)=>m.color.set(i?b:a).multiplyScalar(2.4))},
  mood(k,now){blood=k;if(now)AU.uRed.value=k},
  // the light of the sky for this moment: the last round is fought under a red moon
  light(sun,fog){const k=AU.uRed.value,D=cur.D;sun.color.copy(c1.set(D.sun[0]).lerp(red,k*.85));sun.intensity=D.sun[1]*(1-.1*k);fog.color.copy(c1.set(D.fog[2]).lerp(c2.setRGB(.022,.004,.003),k))},
  // the grates: raised for the way in, let go when the fight begins. hit(z) is called when one strikes the ground
  raise(){open=1;vel=0;down=false},fall(hit){if(down)return;down=true;A.hit=hit},shut(){open=0;down=true;A.hit=null},
  // the fires leap up when something great happens
  roar(k){pulse=max(pulse,k)},
  // c: the eye, p, q: the kings
  part(c,p,q,at){const o=AU.uSee.value.set((p.x+q.x)/2,1.3,(p.z+q.z)/2);if(at)o.copy(at);AU.uCone.value.set(at?2.6:min(4.2,2.3+hypot(p.x-q.x,p.z-q.z)*.45),A.way?0:sm(RI-1,RI-.2,hypot(c.x,c.z)));AU.uK0.value.copy(p);AU.uK1.value.copy(q);
   const x=o.x-c.x,z=o.z-c.z,L=x*x+z*z||1,out=AU.uCone.value.y>.2;for(const b of cur.near){const a=b.position.x-c.x,d=b.position.z-c.z,k=cl((a*x+d*z)/L);b.visible=hypot(a,d)>(out?4.6:2.6)&&!(out&&k>0&&k<.9&&hypot(a-x*k,d-z*k)<2.4)}},
  step(dt,x,z,walk){t+=dt;A.way=walk;AU.uTime.value=t;flagT.value=t;pulse*=Math.exp(-dt*1.6);AU.uPulse.value=pulse;AU.uRed.value+=(blood-AU.uRed.value)*min(1,dt*.8);const k=AU.uRed.value,f=.82+.1*sin(t*9.1)+.08*sin(t*13.7+1);
   // the lamps stand at the gates while the kings come in, then at the sides
   lamps.forEach((l,i)=>{const s=i?-1:1;l.position.set(s*(walk?1.2:12),walk?3.1:4.4,walk?s*12.6:0);if(lite)l.position.set(0,4.6,0);l.intensity=(lite?95:walk?46:84)*(f+.06*sin(t*17+i*2)+pulse*.7)});
   cur.halo.opacity=.22+.08*f+.08*k+.25*pulse;for(const q of cur.flames)q.scale.setScalar(q.s*(1+pulse*.8));for(const w of cur.swing)w(dt,t);
   if(down&&open>0){vel+=dt*17;open=max(0,open-vel*dt/UP);if(!open&&A.hit){fall=1;A.hit(GZ);A.hit=null}}fall*=Math.exp(-dt*9);for(const o of cur.grates){o.position.y=UP*open+.05*fall*abs(sin(t*46));o.visible=true}}}));
 return A}
