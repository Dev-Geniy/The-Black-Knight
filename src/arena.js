// ===== the arena of the dead: a round floor of old stone on the island, tall stones about it, fires, and the dead who came to look.
// It is built once, when the first duel begins, and hidden after it. Its middle is the middle of the world, the floor lies at 0.
import * as THREE from 'three';
import {flameG,flameM,rockTex,rockN,dotTex} from './world.js';
import {boulder,rockMat} from './rock.js';
import {zombieModel,foeAnim,ACTS} from './foes.js';
const {sin,cos,hypot,PI,min,max,abs,random}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,rnd=(a,b)=>a+random()*(b-a),sm=k=>{k=cl(k);return k*k*(3-2*k)};
const EDGE=13.2;
// the ground: even inside, behind the stones it rises in a low bank, so that those behind see over those in front
export const H=(x,z)=>{const r=hypot(x,z);if(r<EDGE)return 0;const a=Math.atan2(x,z);return sm((r-EDGE)/11)*(2.5+.35*sin(a*5+1)+.2*sin(a*11))+.1*sin(x*.9)*sin(z*.8)*sm((r-EDGE)/3)};
// the paving: rings of slabs with joints, a channel for the blood, and a crown of runes in it
function paving(n){const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),k=n/2/EDGE,arc=(r0,r1,a0,a1)=>{x.beginPath();x.arc(n/2,n/2,r1*k,a0,a1);x.arc(n/2,n/2,r0*k,a1,a0,true);x.closePath()};x.fillStyle='#17151a';x.fillRect(0,0,n,n);
 const R=[0,1.5,3.1,4.7,6.1,6.7,8.3,9.9,11.5,EDGE];for(let i=0;i<R.length-1;i++){if(i===4)continue;const m=i?Math.round(2*PI*(R[i]+R[i+1])/2/1.75):1,s=random()*6;for(let j=0;j<m;j++){const g=.02/((R[i]+R[i+1])/2),v=58+random()*34|0;x.fillStyle=`rgb(${v+4},${v},${v+2})`;arc(R[i]+(i?.025:0),R[i+1]-.025,s+j/m*2*PI+g,s+(j+1)/m*2*PI-(m>1?g:0));x.fill();if(random()<.3){x.fillStyle='#0004';x.fill()}}}
 // cracks and old stains
 x.lineCap='round';for(let i=0;i<46;i++){let a=random()*6.28,r=random()*EDGE*k,px=n/2+sin(a)*r,py=n/2+cos(a)*r,d=random()*6.28;x.strokeStyle='#0009';x.lineWidth=rnd(.6,2)*n/1024;x.beginPath();x.moveTo(px,py);for(let j=0;j<6;j++){d+=rnd(-.7,.7);px+=sin(d)*n*.012;py+=cos(d)*n*.012;x.lineTo(px,py)}x.stroke()}
 for(let i=0;i<26;i++){const a=random()*6.28,r=Math.sqrt(random())*10*k,px=n/2+sin(a)*r,py=n/2+cos(a)*r,q=rnd(.3,1.3)*k,g=x.createRadialGradient(px,py,0,px,py,q);g.addColorStop(0,i%3?'#1a050599':'#0008');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(px-q,py-q,q*2,q*2)}
 x.strokeStyle='#8a2414';x.lineWidth=n*.0028;for(let i=0;i<48;i++){x.save();x.translate(n/2,n/2);x.rotate(i/48*2*PI);x.translate(0,-6.4*k);const h=.2*k;x.beginPath();x.moveTo(0,-h);x.lineTo(0,h);const t=i*7%5;if(t!==1){x.moveTo(0,-h);x.lineTo(h*.7,-h*.3)}if(t>1){x.moveTo(0,0);x.lineTo(-h*.7,h*.5)}if(t===4){x.moveTo(0,-h*.2);x.lineTo(h*.7,h*.5)}x.stroke();x.restore()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
export function makeArena(X){const {scene,lite,TYPES}=X,g=new THREE.Group(),edge=[];scene.add(g);
 const add=(ge,m,x=0,y=0,z=0,p=g)=>{const o=new THREE.Mesh(ge,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
 // ---- the floor and the land round it
 const pv=paving(lite?1024:2048),floor=add(new THREE.CircleGeometry(EDGE,72),new THREE.MeshStandardMaterial({map:pv,bumpMap:pv,bumpScale:3,roughness:.82,metalness:.05,envMapIntensity:.5}),0,.012,0);floor.rotation.x=-PI/2;floor.castShadow=false;
 {const A=96,B=26,p=[],u=[],c=[],ix=[];for(let j=0;j<=B;j++){const r=EDGE-.3+(j/B)**1.7*60;for(let i=0;i<=A;i++){const a=i/A*2*PI,x=sin(a)*r,z=cos(a)*r;p.push(x,H(x,z)-(j?0:.05),z);u.push(x*.16,z*.16);const k=.55+.25*sin(x*.7+z*.4)*sin(z*.6);c.push(k,k*.98,k*.94)}}for(let j=0;j<B;j++)for(let i=0;i<A;i++){const q=j*(A+1)+i;ix.push(q,q+A+1,q+1,q+1,q+A+1,q+A+2)}
  const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(p,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));ge.setAttribute('color',new THREE.Float32BufferAttribute(c,3));ge.setIndex(ix);ge.computeVertexNormals();add(ge,new THREE.MeshStandardMaterial({map:rockTex,normalMap:rockN,color:0x6c6660,vertexColors:true,roughness:.97,envMapIntensity:.3,side:THREE.DoubleSide})).castShadow=false}
 // ---- tall stones, some leaning, one pair higher than the others: the gate through which the kings come
 const rk=[1,2,3].map(s=>boulder(1,s+3,lite?2:3)),rm=rockMat().clone();rm.color.setHex(0x8a837c);for(let i=0;i<14;i++){const a=(i+.5)/14*2*PI,gate=i===0||i===13||i===6||i===7,r=EDGE+1.5,x=sin(a)*r,z=cos(a)*r,h=gate?3.5:rnd(2,2.9),o=add(rk[i%3],rm,x,H(x,z)+h*.55,z);o.scale.set(rnd(.75,.95),h,rnd(.45,.6));o.rotation.set(rnd(-.07,.07),a+rnd(-.2,.2),rnd(-.09,.09));edge.push(o)}
 // ---- bowls of fire
 const iron=new THREE.MeshStandardMaterial({color:0x2a2422,roughness:.6,metalness:.7}),coal=new THREE.MeshBasicMaterial({color:new THREE.Color(1.7,.42,.07)}),halo=new THREE.SpriteMaterial({map:dotTex,color:0xff7a28,transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending}),bowl=new THREE.CylinderGeometry(.5,.26,.34,12,1,true),leg=new THREE.CylinderGeometry(.03,.045,1.3,5),lid=new THREE.CircleGeometry(.44,12);iron.side=THREE.DoubleSide;const halos=[];
 for(let i=0;i<8;i++){const a=i/8*2*PI+PI/8,x=sin(a)*(EDGE-.5),z=cos(a)*(EDGE-.5),q=new THREE.Group();q.position.set(x,H(x,z),z);g.add(q);edge.push(q);add(bowl,iron,0,1.3,0,q);const c=add(lid,coal,0,1.4,0,q);c.rotation.x=-PI/2;c.castShadow=false;for(let j=0;j<3;j++){const b=j*2.094,l=add(leg,iron,sin(b)*.26,.62,cos(b)*.26,q);l.rotation.set(-cos(b)*.2,0,sin(b)*.2)}
  for(const [u,v,s] of[[0,0,.95],[.17,.1,.7],[-.15,.06,.75]]){const f=new THREE.Mesh(flameG,flameM);f.position.set(u,1.36,v);f.scale.setScalar(s);f.renderOrder=4;f.frustumCulled=false;q.add(f)}const s=new THREE.Sprite(halo);s.scale.setScalar(4.4);s.position.y=1.9;q.add(s);halos.push(s)}
 const lamps=(lite?[[0,0]]:[[EDGE-2,0],[-EDGE+2,0]]).map(([x,z])=>{const l=new THREE.PointLight(0xff8a3a,0,34,1.5);l.position.set(x,4.6,z);g.add(l);return l});
 // ---- the night: stars, a big moon over the sea, black hills of the island
 const bm={value:0};let blood=0;/* the last round is fought under a red moon */const sky=new THREE.Mesh(new THREE.SphereGeometry(200,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{uB:bm},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float uB;varying vec3 d;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(vec2(i,1.)),h(vec2(i+1.,1.)),f);}
void main(){vec3 v=normalize(d);float y=v.y,a=atan(v.x,v.z);vec3 c=mix(vec3(.050,.062,.098),vec3(.006,.009,.022),smoothstep(0.,.62,y));c+=vec3(.16,.045,.015)*exp(-max(y,0.)*13.);
vec3 m=normalize(vec3(-.42,.40,-.81));float q=dot(v,m);c+=vec3(.20,.24,.32)*pow(max(q,0.),40.)*.55+vec3(.9,.92,.86)*smoothstep(.99835,.9985,q)*(.75+.25*sin(v.x*90.)*sin(v.y*70.));
vec2 s=vec2(a*70.,asin(clamp(y,-1.,1.))*90.),i=floor(s);float r=h(i);c+=vec3(.8,.86,1.)*step(.985,r)*smoothstep(.32,.0,length(fract(s)-.5))*smoothstep(.05,.3,y)*(.3+.7*h(i+3.));
float e=.045+.10*n(a*4.+2.)+.05*n(a*11.)+.02*n(a*37.);c=mix(vec3(.010,.011,.017),c,smoothstep(e,e+.006,y));c=mix(c,c*vec3(1.75,.5,.42)+vec3(.045,.004,.003)*exp(-max(y,0.)*4.),uB);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));sky.frustumCulled=false;sky.renderOrder=-10;g.add(sky);
 // ---- sparks of the fires go up into the night
 const EN=lite?36:90,ep=new Float32Array(EN*3),ev=[],eg=new THREE.BufferGeometry();for(let i=0;i<EN;i++){const a=(i%8)/8*2*PI+PI/8,r=EDGE-.5;ev.push([sin(a)*r,cos(a)*r,random()*6,rnd(.5,1.3),rnd(0,6.28)]);ep[i*3+1]=-5}eg.setAttribute('position',new THREE.BufferAttribute(ep,3));const emb=new THREE.Points(eg,new THREE.PointsMaterial({map:dotTex,color:new THREE.Color(2.4,.8,.2),size:.09,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));emb.frustumCulled=false;g.add(emb);
 // ---- the dead who look on. They sway, turn their heads after the fight, and howl when blood is spilled
 const KIND=['walk','run','skel','walk','armor','skel','brute'].filter(k=>TYPES[k]),crowd=[],N=lite?34:78;for(let i=0;i<N;i++){const row=i%3,a=(i+.4*random())/N*2*PI*1.0,r=EDGE+3.4+row*2.4+rnd(-.4,.4),type=KIND[random()*KIND.length|0],T=TYPES[type],q=zombieModel(type,T,false),x=sin(a)*r,z=cos(a)*r;q.g.position.set(x,H(x,z),z);q.g.rotation.y=a+PI+rnd(-.25,.25);q.g.scale.setScalar((T.size||1)*rnd(.95,1.08));scene.add(q.g);crowd.push({...q,type,T,hp:1,max:1,hit:0,hitCd:1,stun:0,arms:q.arms,kv:[0,0]})}
 let tick=0,t=0,heat=0;const own=[g,...crowd.map(z=>z.g)],at=[0,1,0];
 return{g,own,crowd,H,sky,
  show(on){for(const o of own)o.visible=on},
  mood(k,now){blood=k;if(now)bm.value=k},get red(){return bm.value},
  // a stone or a bowl that would stand before the eye steps aside. c: the eye, x,z: where the fight is
  part(c,x,z){const X=x-c.x,Z=z-c.z,L=X*X+Z*Z||1;for(const o of edge){const p=o.position,a=p.x-c.x,b=p.z-c.z,k=cl((a*X+b*Z)/L);o.visible=hypot(a,b)>2.6&&(k>.86||hypot(a-X*k,b-Z*k)>1.7)}},
  // k: how loud, all: everyone at once
  roar(k){heat=max(heat,k);for(const z of crowd)if(!z.act&&random()<k)z.act={k:'roar',t:-random()*.35,T:ACTS.roar}},
  step(dt,x,z){t+=dt;heat*=Math.exp(-dt);at[0]=x;at[2]=z;const f=.82+.1*sin(t*9.1)+.08*sin(t*13.7+1);for(let i=0;i<lamps.length;i++)lamps[i].intensity=(lite?120:95)*(f+.06*sin(t*17+i*2));halo.opacity=.24+.08*f+.08*bm.value;bm.value+=(blood-bm.value)*min(1,dt*.8);
   for(let i=0;i<EN;i++){const q=ev[i],j=i*3;q[2]+=dt*q[3]*(1+bm.value*.6);if(q[2]>6){q[2]=0;q[4]=random()*6.28}const w=.12+.16*q[2];ep[j]=q[0]*(1-.02*q[2])+sin(q[4]+t*1.3+q[2])*w;ep[j+1]=1.5+q[2];ep[j+2]=q[1]*(1-.02*q[2])+cos(q[4]*2+t+q[2])*w}eg.attributes.position.needsUpdate=true;
   // a third of them moves in each frame, the eye does not see it
   const m=lite?4:3;tick=(tick+1)%m;for(let i=tick;i<crowd.length;i+=m)foeAnim(crowd[i],min(.1,dt*m),{at})}}}
