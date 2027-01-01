// ===== the secret door to hell. An owl sits on a stone of the drowned graveyard and speaks in riddles, only to him who wears the armour. No mark, no goal: he has to find it himself.
// Behind the volcano, on a shelf of basalt over the northern slope, lies a quiet pool of lava. In the crater the lava throws the king out; this one holds him like water.
// OPEN: the door is shut for the players until hell can be walked to its end; the page of test links opens it for itself (S.hell.test)
import * as THREE from 'three';
import {V,cl,sm,rnd,wrap,mix,std,own,solid} from './act5.js';
import {hellRock} from './hell.js';
import {Lamp} from './lamps.js';
import {TXT} from './helltalk.js';
import {bring,zombieModel,foeAnim} from './foes.js';
export const OPEN=false;
const {sin,cos,hypot,PI,min,max,atan2,abs,random,floor}=Math;
const PX=-300,PZ=1006,PR=4.3,SH=9.4;
export function makeOwl(X,{go,on,join,leave}){const {S,hero,scene,cam,FX,fx}=X,h=hero.position,say=(...l)=>X.talk(...l);let lt=0,t=0,g=null,pool=null,sink=null,fly=null,far=1e9,hot=null,warm=0;
 const can=()=>S.isle&&S.tale0>=99&&(OPEN||!!(S.hell&&S.hell.test))&&!S.room&&!S.human,free=()=>can()&&!on()&&!S.bossOn&&!S.giantsOn&&!S.ev&&!S.campOn&&!S.cine&&!S.film&&!S.poss&&!S.raid&&S.down<=0,HL=()=>S.hell||(S.hell={});
 // ---- the owl
 let seat=null;const place=()=>{if(seat)return seat;const p=X.ISL.placeOf('grave');let b=null;for(let i=0;i<60;i++){const a=i*2.4,r=2+i*.17,x=-p.e+sin(a)*r,z=p.n+cos(a)*r,y=X.ISL.H0(x,z),d=y-X.ISL.water(x,z);if(!b||d>b.d+.25)b={x,z,y,d}}return seat=b};
 const nest=()=>{const x=PX+7.4,z=PZ-5.4;return{x,z,y:shelf(x,z)}};
 // the wing in flight: three rows of quills on an arm, each feather cut out of a drawn sheet
 const FE=()=>{const c=document.createElement('canvas');c.width=64;c.height=256;const x=c.getContext('2d');x.beginPath();x.moveTo(32,254);x.bezierCurveTo(4,210,0,90,24,8);x.quadraticCurveTo(32,-4,40,8);x.bezierCurveTo(62,90,60,210,32,254);x.closePath();x.clip();const g=x.createLinearGradient(0,0,64,0);g.addColorStop(0,'#a5825a');g.addColorStop(.5,'#7e5e3e');g.addColorStop(1,'#5b422b');x.fillStyle=g;x.fillRect(0,0,64,256);for(let i=0;i<9;i++){x.fillStyle='rgba(38,26,17,.72)';x.beginPath();const y=14+i*27;x.moveTo(0,y+8);x.quadraticCurveTo(32,y-8,64,y+8);x.lineTo(64,y+17);x.quadraticCurveTo(32,y+3,0,y+17);x.fill()}for(let i=0;i<90;i++){x.strokeStyle=`rgba(${i%2?230:20},${i%2?205:14},${i%2?165:8},.13)`;x.lineWidth=1;const y=i*3;x.beginPath();x.moveTo(32,y);x.lineTo(i%4<2?0:64,y-20);x.stroke()}x.strokeStyle='#e0cda6';x.lineWidth=2.4;x.beginPath();x.moveTo(32,256);x.lineTo(32,14);x.stroke();const T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=4;return T};
 function owl(){const o=new THREE.Group(),z=zombieModel('owl',null,false),K=.66,LEG=.38;z.g.scale.setScalar(K);const I=new THREE.Group();I.position.y=(.62-LEG)*K;o.add(I);for(const m of z.own)m.color.setRGB(.86,.93,1.02);
  const mat=new THREE.MeshStandardMaterial({map:FE(),side:2,alphaTest:.4,roughness:.95,envMapIntensity:.3}),quill=new THREE.PlaneGeometry(1,1,2,4);quill.translate(0,.5,0);{const P=quill.attributes.position;for(let i=0;i<P.count;i++)P.setZ(i,-.09*P.getY(i)**2-.25*abs(P.getX(i))**2)}
  const wing=s=>{const w=new THREE.Group(),tip=new THREE.Group();w.position.set(s*.13*K*1.4,.36*K,.02);const put=(p,x,z,a,L,b,y)=>{const q=solid(quill,mat);q.scale.set(b,L,1);q.rotation.set(-PI/2,0,-s*a,'YXZ');q.position.set(s*x,y,z);p.add(q)};
   // the arm: secondaries and their coverts; the hand: primaries fanned out like fingers
   for(let i=0;i<7;i++){put(w,.03+i*.062,-.02,PI-.1-.03*i,.34,.1,0);put(w,.03+i*.062,.05,PI-.1,.2,.1,.014);put(w,.03+i*.062,.09,PI-.1,.12,.09,.024)}tip.position.set(s*.44,0,.02);for(let i=0;i<8;i++){const a=PI-.3-i*.2;put(tip,.01+i*.018,.05-.0*i,a,.36+.05*sin(i*.45),.088,-.004*i);if(i<6)put(tip,.01+i*.02,.07,a,.2,.085,.014)}w.add(tip);w.visible=false;I.add(w);return{w,tip}};const W=[wing(-1),wing(1)];
  const tail=new THREE.Group();tail.position.set(0,0,-.12);for(let i=-3;i<4;i++){const q=solid(quill,mat);q.scale.set(.09,.34,1);q.rotation.set(-PI/2,0,PI+i*.13,'YXZ');q.position.set(i*.018,-.004*abs(i),0);tail.add(q)}tail.visible=false;I.add(tail);own(o);own(z.g);z.c3=1;o.traverse(m=>{m.castShadow=m.isMesh||m.castShadow});return{o,I,z,W,tail,y:0,bl:0,pose(dt,cp){/* the bones are laid straight into the world: the body stands beside the wings and not inside them */const p=o.position;z.g.position.set(p.x,p.y-LEG*K,p.z);z.g.rotation.y=o.rotation.y;z.cp=cp;foeAnim(z,dt,{})}}}
 // the wings beat: the arm first, the hand a little later, the downstroke is quicker than the upstroke
 function beat(O,T){const a=T*8.2,f=sin(a+.35*sin(a)),g=sin(a-.9);O.W.forEach((w,i)=>{const s=i?1:-1;w.w.visible=true;w.w.rotation.z=s*(.16+.72*f);w.w.rotation.x=.18*cos(a);w.tip.rotation.z=s*(.1+.62*g)});O.tail.visible=true}
 let O=null,ready=0;const tomb=()=>{const q=place(),b=solid(new THREE.BoxGeometry(.9,1.7,.34,4,8,2),hellRock(.6,{color:0xb8bcb4,env:.5}));const P=b.geometry.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i),x=P.getX(i);P.setY(i,y-(y>.6?x*x*.5:0));P.setZ(i,P.getZ(i)+.03*sin(x*9+y*7))}b.geometry.computeVertexNormals();b.position.set(q.x,q.y+.7,q.z);b.rotation.set(.06,.4,-.05);scene.add(b);return own(b)};
 let stone=null;const show=v=>{if(v&&!O){if(ready<2){if(!ready){ready=1;bring('owl',1024).then(()=>ready=2).catch(()=>ready=0)}return}O=owl();scene.add(O.o,O.z.g);join(O.z);stone=tomb();O.o.visible=O.z.g.visible=false}if(!v&&O){scene.remove(O.o);scene.remove(O.z.g);leave(O.z);scene.remove(stone);O=stone=null}};
 const at=()=>(HL().owl||0)>=4?{...nest(),y:nest().y+2.86}:{...place(),y:place().y+1.52};
 function owlStep(dt){const q=at(),d=hypot(h.x-q.x,h.z-q.z);far=d;if(!fly&&d>230){show(false);return}show(true);if(!O)return;O.o.visible=O.z.g.visible=true;const p=O.o.position;
  if(fly){fly.t+=dt;const T=fly.t,k=sm((T-.5)/1);p.x=fly.x+sin(fly.a)*max(0,T-.5)*7*k;p.z=fly.z+cos(fly.a)*max(0,T-.5)*7*k;p.y=fly.y+max(0,T-.4)**1.35*1.7;O.o.rotation.y=fly.a;O.I.rotation.x=.9*k;O.pose(dt,{fly:k>.03,tilt:.9*k,hx:-.75*k});beat(O,T);if((fly.w=(fly.w||0)-dt)<0){fly.w=.7;X.sfx('breath',.12*cl(1.2-T/6),1.7,.1)}if(T>8){fly=null;O.W.forEach(w=>{w.w.visible=false});O.tail.visible=false;show(false)}return}
  // it sits, and only its head follows him, all the way round
  p.set(q.x,q.y,q.z);O.o.rotation.y=.4;const a=wrap(atan2(h.x-q.x,h.z-q.z)-.4),b=d<30?a:.8*sin(t*.23);O.y+=wrap(b-O.y)*min(1,dt*(d<30?5:1.5));O.ruf=max(0,(O.ruf||0)-dt*.8);if(random()<dt*.05)O.ruf=1;O.pose(dt,{hy:O.y,hx:d<30?cl((q.y-h.y-1)*.12,-.3,.35):.05,hr:d<9?.28*sm(sin(t*.45)*2-1):0,ruf:.1*sin(O.ruf*PI)+.02*sin(O.ruf*40)*O.ruf});if((hoot-=dt)<0&&d<42){hoot=rnd(9,16);const v=.1*cl(1.2-d/42);X.beep(330,.22,'sine',v,.94);setTimeout(()=>X.beep(300,.5,'sine',v,.8),330)}}
 let hoot=3;
 function talk(){const H_=HL(),n=H_.owl||0;if(n>3)return;say(...TXT.owl[n]);H_.owl=n+1;H_.away=0;X.sfx('rune',.12,.7,.1);if(n===3){H_.owl=3.5;setTimeout(()=>{if(!S.isle||!O)return;const p=O.o.position;H_.owl=4;fly={t:0,x:p.x,y:p.y,z:p.z,a:atan2(PX-p.x,PZ-p.z)};X.save()},7000)}X.save()}

 // ---- the shelf of basalt with the pool
 const TOP=()=>top_??(top_=max(...[-.5,-.25,0,.25,.5].map(a=>X.ISL.H0(PX+sin(PI+a)*SH,PZ+cos(PI+a)*SH)))+.15);let top_=null;
 const shelf=(x,z)=>{const r=hypot(x-PX,z-PZ),y=TOP();return r<PR?y-.2-2.9*sm((PR-r)/6.6):y+.06*sin(x*2.1)*sin(z*1.7)};
 const inShelf=(x,z)=>hypot(x-PX,z-PZ)<SH;
 // from the western slope a stair of broken columns leads up to the gap in the ridge
 const RA=[-6,-6],RB=[-16,-19.2],RL=hypot(RB[0]-RA[0],RB[1]-RA[1]);let rb=null;const ramp=(x,z)=>{const u=x-PX-RA[0],w=z-PZ-RA[1],ux=(RB[0]-RA[0])/RL,uz=(RB[1]-RA[1])/RL,k=u*ux+w*uz,o=abs(u*uz-w*ux);if(k<0||k>RL||o>2.3)return null;rb??(rb=X.ISL.H0(PX+RB[0],PZ+RB[1]));return mix(TOP(),rb+.1,k/RL)-.5*sm((o-1.5)/.8)};
 const ground=(x,z)=>{if(inShelf(x,z))return max(shelf(x,z),hypot(x-PX,z-PZ)>PR+.6?X.ISL.H0(x,z):-99);const r=ramp(x,z);return r===null?undefined:max(r,X.ISL.H0(x,z))};
 const COL=[],RID=[];// the columns that stand round it, and those of the ridge: they go down when they shut out the view
 function make(){const G=new THREE.Group(),y=TOP(),mat=hellRock(.4,{color:0x86868e,rough:.8,env:.4}),hex=new THREE.CylinderGeometry(1,1,1,6);hex.translate(0,-.5,0);const L=[];COL.length=RID.length=0;
  for(let i=-14;i<15;i++)for(let j=-14;j<15;j++){const s=.86,x=PX+(i+(j%2?.5:0))*s*1.75,z=PZ+j*s*1.52,r=hypot(x-PX,z-PZ),g=X.ISL.H0(x,z),k=.5+.5*sin(i*12.9+j*78.2),a=atan2(x-PX,z-PZ);if(r>SH+4.5)continue;
   // the ridge goes round the side of the mountain and leaves a gap; towards the sea the shelf is open
   const ridge=r>SH-1.3&&abs(wrap(a-PI))<2.15&&!(abs(wrap(a+2.35))<.3);let tp=r<PR-.1?shelf(x,z)-.25:y-.03-.07*k;if(ridge)tp=max(y,g)+1.3+2.6*k*(1-.35*max(0,r-SH)/3);else if(r>SH-.4)tp=y-(r-SH+.6)*(1.6+2.4*k);if(tp<g-.3)continue;const b=min(g-1.2,tp-1.2);L.push([x,z,tp,tp-b,s*1.005,k]);if(ridge&&r<SH+1.4)COL.push([x,z,s*.92]);if(ridge)RID.push([L.length-1,x,z,tp,tp-b,s*1.005,1])}
  for(let i=-44;i<4;i++)for(let j=-60;j<4;j++){const s=.4,x=PX+(i+(j%2?.5:0))*s*1.75,z=PZ+j*s*1.52,r=hypot(x-PX,z-PZ);if(r<SH-.3)continue;const q=ramp(x,z);if(q===null)continue;const g=X.ISL.H0(x,z),k=.5+.5*sin(i*9.7+j*51.3);if(q<g-.1)continue;L.push([x,z,q+.05*k,max(.8,q-g+1.4),s*1.01,k])}
  const I=new THREE.InstancedMesh(hex,mat,L.length),o=new THREE.Object3D(),c=new THREE.Color();L.forEach(([x,z,q,l,s,k],i)=>{o.position.set(x,q,z);o.scale.set(s,l,s);o.rotation.set(0,PI/6*0,0);o.updateMatrix();I.setMatrixAt(i,o.matrix);c.setScalar(.7+.5*k);I.setColorAt(i,c)});I.castShadow=I.receiveShadow=true;I.frustumCulled=false;G.add(I);G.I=I;
  const lava=new THREE.Mesh(new THREE.CircleGeometry(PR+.55,40).rotateX(-PI/2),new THREE.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float t;varying vec2 p;float h(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float f(vec2 q){return n(q)*.55+n(q*2.1+3.)*.3+n(q*4.3)*.15;}
  void main(){float a=t*.03;vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*p*.7;float k=f(q+f(q*1.3+t*.05)*1.4),c=smoothstep(.66,.3,k);vec3 e=mix(vec3(.2,.03,.008),vec3(1.9,.5,.07),c)+vec3(1.2,.8,.3)*smoothstep(.36,.2,k);e*=.85+.15*sin(t*.8);gl_FragColor=vec4(e,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));lava.position.set(PX,y-.12,PZ);G.add(lava);G.lava=lava;
  // a dry tree by the pool: there the owl waits
  const bark=std(0x2a2420,{roughness:1}),tw=(a,b,r0,r1)=>{const d=b.clone().sub(a),l=d.length(),m=solid(new THREE.CylinderGeometry(r1,r0,l,7),bark);m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());G.add(m)};
  {const n=nest(),b=V(n.x+.5,n.y-.3,n.z-.3),k=b.clone().add(V(-.1,2.6,.1)),top=k.clone().add(V(.5,2,-.4));tw(b,k,.3,.2);tw(k,top,.2,.09);tw(k,V(n.x-.5,n.y+2.75,n.z+.6),.13,.06);tw(V(n.x-.5,n.y+2.75,n.z+.6),V(n.x-1.7,n.y+3.4,n.z+1.2),.06,.015);tw(top,top.clone().add(V(-.9,1.1,.5)),.08,.012);tw(top,top.clone().add(V(.7,1.3,-.5)),.08,.012);tw(k.clone().lerp(top,.5),k.clone().add(V(1.7,1.6,.5)),.09,.012);COL.push([b.x,b.z,.35])}
  own(G);scene.add(G);return G}
 const drop=()=>{if(!pool)return;scene.remove(pool);pool.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});pool=null;if(X.ISL.HO.f===ground)X.ISL.HO.f=null;if(light){light.intensity=0}};
 const RO=new THREE.Object3D();function clearView(dt){const c=cam.position,hx=h.x-c.x,hz=h.z-c.z,l2=hx*hx+hz*hz||1,lo=TOP()+.05;let ch=false;for(const q of RID){const k=cl(((q[1]-c.x)*hx+(q[2]-c.z)*hz)/l2),d=hypot(q[1]-c.x-hx*k,q[2]-c.z-hz*k),y=mix(c.y,h.y+1,k)-.35,to=k<.97&&d<1.9+.5*(1-k)&&q[3]>y?cl((max(lo,min(q[3],y-.5))-lo)/(q[3]-lo)):1,n=q[6]+(to-q[6])*min(1,dt*6);if(abs(n-q[6])<.002)continue;q[6]=n;const tp=mix(lo,q[3],n);RO.position.set(q[1],tp,q[2]);RO.scale.set(q[5],q[4]-(q[3]-tp),q[5]);RO.updateMatrix();pool.I.setMatrixAt(q[0],RO.matrix);ch=true}if(ch)pool.I.instanceMatrix.needsUpdate=true}
 let light=null;
 // the armour takes the heat: all his plates go red
 function heat(k){if(k<=.001){if(hot){for(const [m,c,i] of hot){m.emissive.setHex(c);m.emissiveIntensity=i}hot=null}return}if(!hot){hot=[];const seen=new Set();hero.traverse(o=>{for(const m of[].concat(o.material||[]))if(m.emissive&&!seen.has(m)){seen.add(m);hot.push([m,m.emissive.getHex(),m.emissiveIntensity])}})}for(const [m,c] of hot){m.emissive.setHex(c).lerp(HOT,k);m.emissiveIntensity=1}}
 const HOT=new THREE.Color(1.1,.22,.03);
 function poolStep(dt){const d=hypot(h.x-PX,h.z-PZ);if(d>300||on()&&!sink){if(pool)drop();return}if(!pool){pool=make()}pool.lava.material.uniforms.t.value+=dt;
  if(!light){light=new Lamp(0xff6a20,0,16,1.6);scene.add(light)}light.position.set(PX,TOP()+1.6,PZ);light.intensity=d<70?20+3*sin(t*1.3):0;
  if(!X.ISL.HO.f&&d<60)X.ISL.HO.f=ground;else if(d>=60&&X.ISL.HO.f===ground)X.ISL.HO.f=null;
  if(d<SH+22)clearView(dt);if(d<SH+5)for(const [x,z,r] of COL){const a=h.x-x,b=h.z-z,l=hypot(a,b),m=r+.4;if(l<m&&l>.001&&h.y<TOP()+3){h.x=x+a/l*m;h.z=z+b/l*m}}
  if(sink)return;const s=TOP()-.12,dp=d<PR+.5?s-h.y:0;if(dp>.05&&!S.air){S.dash=0;const k=cl(dp/1.35);S.heavy=mix(.42,.14,k);S.swet=1;if(!HL().p0&&free()){HL().p0=1;say(TXT.pool[0])}if(dp>.55&&!HL().p1){HL().p1=1;say(TXT.pool[1])}warm=min(1,warm+dt*(.25+.6*k));
    // up to the breast he may still come back: a third of his life stays
    const lo=X.maxHp()*.3;if(S.hp>lo)S.hp=max(lo,S.hp-X.maxHp()*(.06+.2*k)*dt);if((S.hT=(S.hT||0)-dt)<0){S.hT=1.1;X.hurt()}if(random()<dt*26)fx.push({o:X.puff(V(h.x+rnd(-.5,.5),s+.1,h.z+rnd(-.5,.5)),random()<.5?0x2a2224:0xff8030,rnd(.15,.4),.6,random()<.4),t:rnd(.6,1.3),s:1,mat:1,v:V(rnd(-.2,.2),rnd(.7,1.8),rnd(-.2,.2))});
    if(dp>1.38&&free())drown()}
  else{if(warm>0||S.pw){warm=max(0,warm-dt*.35);S.pw=warm>0?1:0;if(S.swet){S.swet=0;S.heavy=0}}}heat(sm(warm)*.85)}
 // ---- it takes him: slowly, and nobody hurries. Then the words of defeat, and they burn too
 function drown(){const x=h.x,z=h.z,y=h.y,a=hero.rotation.y,s=TOP()-.12;sink={t:0,x,y,z,a,s};S.pace=0;S.want=false;X.sfx('flame',.5,.5,.05);const o=atan2(x-PX,z-PZ);HL().x=PX+sin(o)*(PR+2);HL().z=PZ+cos(o)*(PR+2)}
 function sinkStep(dt){const q=sink;q.t+=dt;const T=q.t,k=sm(T/7);S.heavy=.01;S.pace=0;S.dash=0;S.air=false;S.vy=0;h.set(q.x,q.y-1.3*k,q.z);hero.rotation.y=q.a+.25*sin(T*.5)*k;warm=min(1,warm+dt*.4);heat(.85+.15*k);S.hp=max(1,X.maxHp()*.3*(1-T/6));S.fightT=0;
  if(random()<dt*50&&T<8)fx.push({o:X.puff(V(q.x+rnd(-.6,.6),q.s+.1,q.z+rnd(-.6,.6)),random()<.5?0xff8a30:0x241c1e,rnd(.2,.5),.75,random()<.5),t:rnd(.7,1.5),s:1,mat:1,v:V(rnd(-.3,.3),rnd(.8,2.2),rnd(-.3,.3))});if(T>2&&!q.a1){q.a1=1;X.sfx('groan',.3,.5,.05)}if(T>4.6&&!q.a2){q.a2=1;X.sfx('breath',.5,.45,.05)}
  S.camPitch+=(.34-S.camPitch)*min(1,dt);
  if(T>6.6&&!q.b){q.b=1;hero.visible=false;X.thud(.8,34);const e=document.getElementById('isledead');if(!document.getElementById('burncss')){const c=document.createElement('style');c.id='burncss';c.textContent='@keyframes lburn{0%{color:#e8d9b8;text-shadow:0 0 0 #0000;opacity:1;filter:none}22%{color:#ffd27a;text-shadow:0 -2px 12px #ff7a20,0 -8px 26px #ff4a10}55%{color:#ff6a1c;text-shadow:0 -5px 16px #ff5a10,0 -18px 40px #c02808}80%{color:#3a1208;text-shadow:0 -10px 22px #6a1a08;opacity:.9;filter:blur(1px)}100%{color:#0a0504;text-shadow:none;opacity:0;filter:blur(5px);transform:translateY(-22px) rotate(var(--r))}}#isledead.burn i{display:inline-block;font-style:normal;white-space:pre;animation:lburn 2.6s ease-in forwards}';document.head.appendChild(c)}
   e.innerHTML=`<b>${[...'Король пал'].map((c,i)=>`<i style="--r:${rnd(-14,14).toFixed(0)}deg;animation-delay:${(1.5+rnd(0,.9)+i*.05).toFixed(2)}s">${c}</i>`).join('')}</b><span></span>`;e.classList.add('on','burn');X.sfx('roar',.25,.6,1)}
  if(q.b)hero.visible=false;if(T>9&&!q.c){q.c=1;X.sfx('flame',.5,.8,.1)}
  if(T>12){const e=document.getElementById('isledead');e.classList.remove('on','burn');const H_=HL();warm=0;heat(0);hero.visible=true;S.heavy=0;H_.fresh=1;H_.clock=S.clock;H_.falls=0;H_.row=0;H_.said=[];sink=null;drop();go(210)}}
 return{tick(dt){t+=dt;if(!can()&&!sink){if(O)show(false);if(pool)drop();if(warm){warm=0;heat(0);S.heavy=0}return}const H_=S.hell;if(H_&&(H_.owl||0)>=3&&!H_.away&&far>45&&far<1e8)H_.away=1;if(!on())owlStep(dt);poolStep(dt)},
  // after the moves of the game, before the picture
  draw(){const n=performance.now(),dt=min(.05,max(0,(n-lt)/1000));lt=n;if(sink&&!S.paused)sinkStep(dt)},
  get sinking(){return !!sink},pool:(x,z)=>can()&&hypot(x-PX,z-PZ)<PR+.4,
  near(p){if(!free()||fly||sink||S.talkOn)return null;const H_=S.hell||{},n=H_.owl||0,q=at(),d=hypot(p.x-q.x,p.z-q.z);if(d>4.6||n>3||n===3&&!H_.away)return null;return{x:q.x,z:q.z,r:4.6,t:TXT.owlAsk[floor(n)],go:talk}},
  clear(){show(false);drop();sink=null;fly=null;warm=0;heat(0);if(light){scene.remove(light);light=null}},
  at:()=>({owl:place(),pool:[PX,PZ],top:TOP()}),__sink:()=>{h.set(PX+1,0,PZ);h.y=shelf(h.x,h.z);drown()}}}
