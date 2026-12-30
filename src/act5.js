// ===== act five, the second death: the wall at night, the star that is a ship, the ambush, the dark, the Mother of the Deep, the cold hearths.
// tale.js hands the story over here after the fight for Solvik; every scene is a step of its own (S.tale0 20..25), so a saved game goes on from it.
// The stage at the top (films, lamps, black screen, things that are cleared away) serves act six as well.
import {foley,cry} from './foley.js';
import * as THREE from 'three';import {Lamp} from './lamps.js';
import {foeAnim} from './foes.js';
import {aside,heed} from './live.js';import {goal,goalStep,noGoal} from './goal.js';
import {palisade} from './fort.js';import {rock} from './gps.js';
import {boulder} from './rock.js';
import {Kit,B,C,SP,K,T,planar,rockTex,rockN,stoneTex,woodTex,dotTex,flameG,flameM} from './world.js';import {told,N as NARR} from './narr.js';
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},rnd=(a,b)=>a+Math.random()*(b-a),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),mix=(a,b,k)=>a+(b-a)*k;
const {sin,cos,hypot,PI,min,max,atan2,abs,sqrt,random}=Math;
export const std=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.8,...o}),ADD={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false};
export const HANDSUP={w:1,ax:[-.2,-.2],az:[-.1,.1],el:[-.5,-.5],tilt:.12,hx:.2,jaw:.02,soft:1},COWER={w:1,kneel:1,ax:[-1.5,-1.5],az:[.15,-.15],el:[-1.5,-1.5],tilt:.5,hx:.35,jaw:.1,soft:1},WEEP={w:1,kneel:1,ax:[-1.35,-1.3],az:[.2,-.2],el:[-1.7,-1.7],tilt:.45,hx:.5,jaw:.15,soft:1};

// ---- the story of tale.js with the later acts put in front of it: while an act goes on, the game asks the act; what it does not know, the old story answers
export function withActs(T,X,A,acts){const {S}=X;let on=null;const go=n=>{for(const [a,b,k] of acts)if(n>=a&&n<b){on=k;k.start(n);return}on=null;A.end()},R=Object.create(T);A.next=()=>{const i=acts.findIndex(q=>q[2]===on);on=null;/* the last act is opened at its door, never by the act before it */acts[i+1]&&acts[i+1][0]<120?go(acts[i+1][0]):A.end()};A.quit=()=>{on=null;A.end()};
 let lt=0;for(const k of['near','q','at','pick','skip','step','film','cine','bare','rise'])Object.defineProperty(R,k,{get:()=>on?on[k==='cine'?'film':k]:T[k]});
 R.draw=d=>{const n=performance.now(),dt=d??(lt?max(0,min(.05,(n-lt)/1000)):.016);lt=n;on?on.draw(S.paused?0:dt):T.draw()};
 R.bound=()=>on?on.film:T.bound();R.fell=()=>on?on.film:T.fell();R.go=go;Object.defineProperty(R,'armed',{get:()=>!!on&&!!on.armed});Object.defineProperty(R,'arsenal',{get:()=>!!on&&!!on.arsenal});Object.defineProperty(R,'on',{get:()=>on});
 R.clear=()=>{if(on){const o=on;on=null;o.clear()}T.clear()};
 R.tick=dt=>{if(!S.isle)return;T.ring.tick(dt);if(on){goalStep(S,dt,false,on.film);on.tick(dt);return}if(S.tale0>=20&&S.tale0<99){if(X.ready())go(S.tale0);return}T.tick(dt)};return R}

// ---- the stage: what both acts need
export function makeStage(X,A){const {S,hero,scene,cam,FX,fx}=X,H=(x,z)=>X.ISL.H(x,z),v=V(),w=V();let film=null,things=[],later=[],lives=[],calm=[],lamps=null,blk=null;
 const st={H,get film(){return film},
  put(o){scene.add(o);things.push(o);return o},
  lamp(i){if(!lamps)lamps=[0,1].map(()=>{const l=new Lamp(0xff8a3a,0,18,1.6);scene.add(l);return l});return lamps[i]},
  light(i,x,y,z,c,k,d=18){const l=st.lamp(i);l.position.set(x,y,z);l.color.setHex(c);l.intensity=k;l.distance=d},
  dark(){if(lamps)for(const l of lamps)l.intensity=0},
  black(on,s=.4){if(!blk){blk=document.createElement('div');blk.id='actblk';blk.style.cssText='position:fixed;inset:0;background:#000;z-index:4;pointer-events:none;opacity:0';document.body.appendChild(blk);void blk.offsetWidth}blk.style.transition=`opacity ${s}s`;blk.style.opacity=on?1:0},
  // a thing that has to happen a little later: it is lost if the scene is left
  after(s,f){later.push([s,f])},
  tick(dt){for(const q of[...later])if((q[0]-=dt)<=0){later.splice(later.indexOf(q),1);q[1]()}if(calm.length&&!S.talkOn&&!(X.telling&&X.telling())&&(calm[0][0]-=dt)<=0)calm.shift()[1]()},
  // a scene that goes on while he plays: {T, cues, run(T,dt), end, look: what the eye turns to at first, pin(T): [x,y,z,yaw] where he is held for a while}
  live(o){const f={t:0,prev:0,w:0,...o};lives.push(f);return f},
  drop_(f){const i=lives.indexOf(f);if(i<0)return;lives.splice(i,1);if(f.held)S.heavy=0},
  finish(f){if(!lives.includes(f))return;st.drop_(f);S.cheer=0;f.end&&f.end()},
  // for the page of checks: what goes on is over now, and what had to follow it follows
  cut(){for(const f of[...lives])st.finish(f)},
  get busy(){return lives.length>0},get held(){return lives.some(f=>f.held)},
  // what comes when nobody speaks any more
  calm(f,s=.35){calm.push([s,f])},
  lives(dt){for(const f of[...lives]){if(!lives.includes(f))continue;/* the scene waits at its end for the narrator, not for ever */if(f.t+dt>=f.T&&f.t<=f.T&&X.telling&&X.telling()&&(f.w+=dt)<6)f.t=f.T-1e-3;else f.t+=dt;if(f.look&&f.t<(f.lk||2.4)){const p=typeof f.look==='function'?f.look(f.t):f.look;p&&heed(S,hero,p[0],p[1],dt,1.5*(1-f.t/(f.lk||2.4))+.2)}
   aside(cam,hero,S,()=>{for(const [q,go] of f.cues||[])if(f.prev<q&&f.t>=q)go();f.prev=f.t;if(f.run&&lives.includes(f))f.run(f.t,dt)});if(!lives.includes(f))continue;
   const p=f.pin&&f.pin(f.t);if(p){f.held=1;S.heavy=.01;S.pace=0;S.dash=0;S.air=false;S.vy=0;S.slash=0;hero.position.set(p[0],p[1],p[2]);if(p[3]!==undefined){const y=p[3];hero.rotation.y=y;S.face=y}}else if(f.held){f.held=0;S.heavy=0}
   if(f.t>=f.T)st.finish(f)}},
  // a film: cues by the clock, shots, an end that also comes when it is skipped
  play(o){film={t:0,prev:0,...o};X.S.pace=0;return film},
  end(){const f=film;if(!f)return;film=null;S.camL=0;S.ct=null;S.cheer=0;hero.rotation.x=0;hero.rotation.z=0;hero.visible=true;f.end&&f.end()},
  draw(dt){if(dt)st.lives(dt);const f=film;if(!f)return;/* the picture waits at its end for the narrator, not for ever */if(f.t+dt>=f.T&&f.t<=f.T&&X.telling&&X.telling()&&(f.w=(f.w||0)+dt)<5)f.t=f.T-1e-3;else f.t+=dt;for(const [q,go] of f.cues||[])if(f.prev<q&&f.t>=q)go();f.prev=f.t;if(film!==f)return;if(f.shots)st.shot(f.t,f.shots);if(f.run)f.run(f.t,dt);cam.updateMatrixWorld();if(f.t>=f.T)st.end()},
  // [from, to, eye, eye, look, look, how high over the ground at least]
  shot(t,L){let q=L[L.length-1];for(const s of L)if(t<s[1]){q=s;break}const k=cl((t-q[0])/(q[1]-q[0])),e=k*.5+sm(k)*.5;cam.position.copy(v.copy(q[2]).lerp(w.copy(q[3]),e));const g=q[6]??.45;if(g>=0)cam.position.y=max(cam.position.y,H(cam.position.x,cam.position.z)+g);const sh=S.shake*S.shake*.4;cam.position.x+=sin(t*.8)*.015+rnd(-sh,sh);cam.position.y+=sin(t*1.1)*.012+rnd(-sh,sh);cam.lookAt(v.copy(q[4]).lerp(w.copy(q[5]),e));cam.updateMatrixWorld()},
  // where something is seen from: at a turn a from the thing, r away, h over the ground there
  eye:(x,z,a,r,h)=>V(x+sin(a)*r,H(x+sin(a)*r,z+cos(a)*r)+h,z+cos(a)*r),
  over:(x,z,h)=>V(x,H(x,z)+h,z),
  // the king stands here and looks there
  stand(x,z,yaw){hero.position.set(x,H(x,z),z);hero.rotation.y=yaw;S.face=yaw;S.air=false;S.vy=0;S.dash=0;S.pace=0},
  // he stays where he is, if he is near enough: nobody is carried from place to place
  here(x,z,yaw,r=45){if(hypot(hero.position.x-x,hero.position.z-z)>r)st.stand(x,z,yaw);else{S.dash=0;hero.position.y=max(hero.position.y,H(hero.position.x,hero.position.z))}},
  look(x,z){S.camYaw=atan2(x-hero.position.x,z-hero.position.z)},
  smoke(p,n,c=0x14100f,s=.8,sp=1.2){for(let i=0;i<n;i++)fx.push({o:X.puff(V(p.x+rnd(-.4,.4),p.y+rnd(.1,1.9),p.z+rnd(-.4,.4)),c,rnd(.5,1)*s,.7),t:rnd(.5,1.2),s:1.8,mat:1,v:V(rnd(-sp,sp),rnd(.1,.9),rnd(-sp,sp))})},
  dust(p,n,c=0x6a5c4a,s=1){for(let i=0;i<n;i++)fx.push({o:X.puff(V(p.x+rnd(-.8,.8)*s,p.y+rnd(.1,.6),p.z+rnd(-.8,.8)*s),c,rnd(.4,1)*s,.45),t:rnd(.5,1.1),s:2,mat:1,v:V(rnd(-1.6,1.6)*s,rnd(.3,1.6),rnd(-1.6,1.6)*s)})},
  fire(x,y,z,k=1){const g=new THREE.Group();for(const [a,b,q] of[[0,0,1],[.14,.08,.7],[-.12,.05,.75]]){const f=new THREE.Mesh(flameG,flameM);f.position.set(x+a*k,y+.16*k*q,z+b*k);f.scale.setScalar(q*k);f.frustumCulled=false;f.renderOrder=4;g.add(f)}return st.put(g)},
  drop(o){const i=things.indexOf(o);if(i>=0)things.splice(i,1);free(o)},
  wipe(){for(const o of things)free(o);things=[];later=[];calm=[];if(lives.some(f=>f.held))S.heavy=0;if(lives.length)S.cheer=0;lives=[];if(film){film=null;S.cheer=0;hero.rotation.x=hero.rotation.z=0;hero.visible=true}st.dark()},
  gone(){st.wipe();if(lamps){for(const l of lamps)scene.remove(l);lamps=null}if(blk){const b=blk;blk=null;b.style.opacity=0;setTimeout(()=>b.remove(),700)}}};
 function free(o){scene.remove(o);o.traverse(q=>{if(q.geometry&&q.geometry!==flameG&&!q.userData.keep)q.geometry.dispose();if(q.material&&q.material!==flameM&&q.userData.own)q.material.dispose()})}
 return st}
export const own=o=>{o.traverse(q=>{q.userData.own=1});return o};
export const solid=(g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o};
// a foe whose life is kept by its scene: the blows of the king reach it, nothing else in the game moves it. hit(d) says how much a blow takes
export function target(X,x,z,o){const z_=X.foe('brute',x,z,{now:1,keep:12});let hp=o.hp||1000;z_.max=hp;Object.defineProperty(z_,'hp',{configurable:true,get:()=>hp,set(n){const d=hp-n;if(d>0)hp=max(1,hp-o.hit(d));else hp=min(z_.max,n)}});z_.T={...z_.T,n:o.n,size:1,plate:0,shield:0};z_.cine=1;z_.cineKill=1;z_.chief=!!o.n;z_.prey=o.n?X.prey:null;z_.g.visible=false;z_.bar.visible=false;z_.g.scale.setScalar(o.size||1);z_.own1=o;return z_}

// ---- the sword of Ulf: a plain honest blade, and by the guard the mark of its smith, a raven over a hammer
let MARK=null;export function ulfMark(){if(MARK)return MARK;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,256,256);x.fillStyle=x.strokeStyle='#fff';x.lineWidth=7;x.beginPath();x.arc(128,128,112,0,7);x.stroke();
 // the hammer
 x.fillRect(78,158,100,34);x.fillRect(119,186,18,44);
 // the raven with its wings up
 x.beginPath();x.moveTo(128,146);x.quadraticCurveTo(104,140,102,112);x.quadraticCurveTo(74,112,42,62);x.quadraticCurveTo(80,70,104,88);x.quadraticCurveTo(110,70,126,62);x.lineTo(130,46);x.quadraticCurveTo(142,34,154,46);x.lineTo(176,56);x.lineTo(154,60);x.quadraticCurveTo(152,74,150,86);x.quadraticCurveTo(182,66,216,64);x.quadraticCurveTo(184,112,156,114);x.quadraticCurveTo(152,138,128,146);x.fill();x.fillStyle='#000';x.beginPath();x.arc(145,49,3.4,0,7);x.fill();
 MARK=new THREE.CanvasTexture(c);MARK.colorSpace=THREE.SRGBColorSpace;MARK.anisotropy=4;return MARK}
export function makeSword(){const g=new THREE.Group(),bl=new THREE.CylinderGeometry(.062,.05,1.16,4,1);bl.scale(1,1,.2);bl.rotateY(0);const tip=new THREE.ConeGeometry(.05,.2,4);tip.scale(1,1,.2);tip.rotateX(PI);const steel=std(0x20252d,{metalness:.5,roughness:.6,envMapIntensity:.2}),dark=std(0x24262c,{metalness:.8,roughness:.45}),skin=std(0x3a2416,{roughness:.9});
 const a=solid(bl,steel,0,-.62,0),b=solid(tip,steel,0,-1.3,0),c=solid(new Kit().a(B(.44,.055,.07),0xffffff,[0,-.02,0]).a(SP(.045,10,8),0xffffff,[-.23,-.02,0]).a(SP(.045,10,8),0xffffff,[.23,-.02,0]).a(SP(.052,12,9),0xffffff,[0,.32,0],[0,0,0],[1,.8,1]).geo(),dark),d=solid(new THREE.CylinderGeometry(.024,.027,.27,9),skin,0,.15,0);g.add(a,b,c,d);
 const m=new THREE.MeshBasicMaterial({alphaMap:ulfMark(),color:0x0c0605,transparent:true,depthWrite:false,fog:false}),q=[1,-1].map(s=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(.075,.075),m);p.position.set(0,-.13,s*.0145);p.rotation.set(0,s<0?PI:0,PI);p.renderOrder=3;g.add(p);return p});g.userData.mark=m;g.userData.q=q;return own(g)}

// ===== the cave: rooms and passages from one function, which also gives the floor under his feet and stops the camera at the rock
const CX=-380,CZ=640,CY=420,ROOM=[[0,-64,8],[0,8,27]],PASS=[[0,-64,13,-46,3],[13,-46,-4,-27,3.1],[-4,-27,0,-14,3.6]],EXIT=[0,30,9,56,2.8],ALTAR=[0,14];
const seg=(x,z,[a,b,c,d,r])=>{const dx=c-a,dz=d-b,t=cl(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz));return hypot(x-a-dx*t,z-b-dz*t)-r},wob=(x,z)=>.42*sin(x*.61+1.7*sin(z*.33))+.36*sin(z*.72+1.3*sin(x*.41))+.16*sin(x*1.9+z*1.3);
let OPEN=0;const rim=(x,z,open=OPEN)=>{let d=1e9;for(const [a,b,r] of ROOM)d=min(d,hypot(x-a,z-b)-r);for(const q of PASS)d=min(d,seg(x,z,q));if(open)d=min(d,seg(x,z,EXIT));return d+wob(x,z)};
const lev=z=>z<-64?5:z<-14?5*sm((-14-z)/50):z>34?1.6*sm((z-34)/20):0,arch=d=>sqrt(max(0,1-(1-cl(d))**2)),floorL=(x,z,d)=>lev(z)+1.3*(1-arch(-d/2.4))+.07*sin(x*1.3)*sin(z*1.1),roofL=(x,z,d)=>{const big=sm((z+25)/11)*(1-sm((z-31)/5)),m=mix(4.6,14,big);return lev(z)+1.3+(m-1.3)*arch(-d/mix(2.7,13,big))-max(0,sin(x*1.7+z*.9)*sin(z*1.5-x*.4))*.7*cl(-d/2)};
const caveH=(x,z)=>{const u=x-CX,q=z-CZ;if(abs(u)>45||abs(q-4)>84)return undefined;const d=rim(u,q);return d<0?CY+floorL(u,q,d):CY+lev(q)+1.3+min(1,d)*14};
const roofH=(x,z)=>{const u=x-CX,q=z-CZ,d=rim(u,q);return d<0?CY+roofL(u,q,d):CY+lev(q)+2};
// rock with red veins that beat like a pulse; the beat runs towards the stone with the sword and goes down there
const vein={uT:{value:0},uV:{value:1},uC:{value:new THREE.Vector2(CX+ALTAR[0],CZ+ALTAR[1])}};
function veined(m,k,amt=1){m.onBeforeCompile=s=>{Object.assign(s.uniforms,vein);s.vertexShader='varying vec3 vP,vN3;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xyz;vN3=mat3(modelMatrix)*normal;');
 s.fragmentShader='uniform float uT,uV;uniform vec2 uC;varying vec3 vP,vN3;\n'+s.fragmentShader.replace('#include <map_fragment>',`vec3 tw=pow(abs(normalize(vN3)),vec3(4.));tw/=tw.x+tw.y+tw.z;vec3 tq=vP*${k.toFixed(3)};vec3 tc=texture2D(map,tq.zy).rgb*tw.x+texture2D(map,tq.xz).rgb*tw.y+texture2D(map,tq.xy).rgb*tw.z;diffuseColor.rgb*=tc*(.6+.8*texture2D(map,tq.xz*.21+tq.y*.1).g);`)
 .replace('#include <normal_fragment_maps>',`{vec3 a=texture2D(normalMap,tq.zy).xyz*2.-1.,b=texture2D(normalMap,tq.xz).xyz*2.-1.,c=texture2D(normalMap,tq.xy).xyz*2.-1.;vec3 d=vec3(0.,a.y,a.x)*tw.x+vec3(b.x,0.,b.y)*tw.y+vec3(c.x,c.y,0.)*tw.z;normal=normalize(normal+(viewMatrix*vec4(d*.7,0.)).xyz*faceDirection);}`)
 .replace('#include <emissivemap_fragment>',`{vec3 p=vP;float f=abs(sin(p.x*.40+1.4*sin(p.z*.29+p.y*.22))+sin(p.z*.45+1.2*sin(p.x*.34)+p.y*.46)+.22*sin(p.x*1.7+p.z*1.3+p.y*2.1)),e=length(p.xz-uC),b=pow(max(0.,sin(uT*2.1+e*.16)),7.)+.55*pow(max(0.,sin(uT*2.1+e*.16-.75)),9.);float l=smoothstep(.085,.0,f),h=smoothstep(.5,.0,f);totalEmissiveRadiance+=uV*${amt.toFixed(2)}*(vec3(1.5,.10,.03)*l*(.16+1.5*b)+vec3(.16,.008,.003)*h*(.25+b));}`)};m.customProgramCacheKey=()=>'vein'+k+amt;return m}
export const beatAt=e=>max(0,sin(vein.uT.value*2.1+e*.16))**7;
function caveMesh(){const g=new THREE.Group(),S_=.8,X0=-34,Z0=-76,nx=Math.ceil(68/S_)+1,nz=Math.ceil(140/S_)+1,mat=veined(new THREE.MeshStandardMaterial({color:0x8d8078,map:rockTex,normalMap:rockN,roughness:.86,envMapIntensity:.25}),.26);
 // the net of points; those near the wall are drawn onto it, so the foot of the rock is not a saw
 const px=new Float32Array(nx*nz),pz=new Float32Array(nx*nz),pd=new Float32Array(nx*nz);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const n=j*nx+i;let x=X0+i*S_,z=Z0+j*S_,d=rim(x,z,1);if(abs(d)<S_*.72)for(let k=0;k<3;k++){const gx=(rim(x+.05,z,1)-rim(x-.05,z,1))*10,gz=(rim(x,z+.05,1)-rim(x,z-.05,1))*10,l=gx*gx+gz*gz||1;x-=gx*d/l;z-=gz*d/l;d=rim(x,z,1)}px[n]=x;pz[n]=z;pd[n]=abs(d)<.12?0:d}
 for(const up of[0,1]){const id=new Int32Array(nx*nz).fill(-1),P=[],I=[];const at=n=>{if(id[n]<0){id[n]=P.length/3;const d=min(0,pd[n]);P.push(px[n],up?roofL(px[n],pz[n],d):floorL(px[n],pz[n],d),pz[n])}return id[n]};
  for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,b=a+1,c=a+nx,d=c+1;for(const t of[[a,c,b],[b,c,d]])if(t.every(n=>pd[n]<=0)&&t.some(n=>pd[n]<0)){const q=t.map(at);up?I.push(q[0],q[2],q[1]):I.push(...q)}}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));G.setIndex(I);G.computeVertexNormals();const m=new THREE.Mesh(G,mat);m.receiveShadow=true;g.add(m)}
 g.position.set(CX,CY,CZ);return own(g)}

// ===== the Mother of the Deep: a blind thing of plates and legs. Where eyes should be, two fans open when she listens
const NS=12,GAP=1.2;function makeMother(scene){const g=new THREE.Group();scene.add(g);const sh=veined(new THREE.MeshStandardMaterial({color:0x4a3c3a,map:rockTex,normalMap:rockN,roughness:.42,metalness:.25,envMapIntensity:.7}),.55,.55),pale=std(0x8a6a5c,{roughness:.5}),horn=std(0x2a2224,{roughness:.35,metalness:.3}),egg=new THREE.MeshStandardMaterial({color:0x5a120c,roughness:.25,emissive:0xb01808,emissiveIntensity:.5,transparent:true,opacity:.88});
 const M4=new THREE.Object3D(),q=V(),w=V();
 const dome=new THREE.SphereGeometry(1,20,10,0,2*PI,0,PI*.56);{const p=dome.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const r=1+.12*max(0,sin(x*9))*max(0,y)+.16*cl(-z-.5);p.setXYZ(i,x*r,y*(.72+.2*cos(x*3))+(abs(x)<.16?.12*cl(y):0),z*r)}dome.computeVertexNormals()}
 const I=(G,m,n)=>{const o=new THREE.InstancedMesh(G,m,n);o.frustumCulled=false;o.castShadow=o.receiveShadow=true;g.add(o);return o},plates=I(dome,sh,NS),belly=I(new THREE.SphereGeometry(1,14,10),pale,NS);
 const bone=new THREE.CylinderGeometry(.5,1,1,6);bone.translate(0,.5,0);const claw=new THREE.ConeGeometry(1,1,6);claw.translate(0,.5,0);const up=I(bone,horn,NS*2),lo=I(claw,horn,NS*2),spike=I(new THREE.ConeGeometry(.16,.9,6).translate(0,.45,0),horn,NS*3),eggs=I(new THREE.SphereGeometry(1,10,8),egg,14);
 // the head
 const hd=new THREE.Group();g.add(hd);const skull=boulder(1,17,3);{const p=skull.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)*1.15,p.getY(i)*.78,p.getZ(i)*1.45)}skull.computeVertexNormals();hd.add(solid(skull,sh));
 const brow=new Kit();for(let i=0;i<7;i++)brow.a(K(.11,.7+.3*sin(i*2),6),0xffffff,[(i-3)*.24,.62,-.2+.1*abs(i-3)],[-.9,0,-(i-3)*.12]);hd.add(solid(brow.geo(),horn));
 const throat=new THREE.Mesh(new THREE.SphereGeometry(.5,14,10),new THREE.MeshBasicMaterial({color:0x5a0a04}));throat.position.set(0,-.16,1.12);throat.scale.set(1,.72,.6);hd.add(throat);
 const teeth=new THREE.InstancedMesh(new THREE.ConeGeometry(.055,.42,5),std(0xc8b492,{roughness:.4}),26);teeth.frustumCulled=false;hd.add(teeth);
 const jaws=[1,-1].map(s=>{const c=new THREE.CatmullRomCurve3([V(0,0,0),V(s*.5,-.05,.5),V(s*.55,-.1,1.15),V(s*.12,-.16,1.7)]),t=new THREE.TubeGeometry(c,14,.17,7);{const p=t.attributes.position,n=8;for(let i=0;i<p.count;i++){const k=(i/n|0)/14,e=c.getPointAt(min(1,k));p.setXYZ(i,mix(e.x,p.getX(i),1.25-1.2*k),mix(e.y,p.getY(i),1.25-1.2*k),mix(e.z,p.getZ(i),1.25-1.2*k))}t.computeVertexNormals()}const j=new THREE.Group();j.position.set(s*.62,-.25,.75);j.add(solid(t,horn));hd.add(j);return j});
 // the fans: thin skin between ribs
 const fanM=new THREE.MeshStandardMaterial({color:0x7a3026,roughness:.6,side:THREE.DoubleSide,transparent:true,opacity:.9,emissive:0x3a0804}),fans=[1,-1].map(s=>{const G=new THREE.BufferGeometry(),n=9,P=[],Q=[];for(let i=0;i<n;i++){const a=-.5+i/(n-1)*2.1,r=1.5+.28*(i%2?-1:1);P.push(0,0,0,s*sin(a)*r*.55,cos(a)*r*.55,-.1*(i%2),s*sin(a)*r,cos(a)*r,(i%2?.16:-.16));if(i){const o=(i-1)*3;Q.push(o,o+1,o+4,o+1,o+2,o+5,o+1,o+5,o+4)}}G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setIndex(Q);G.computeVertexNormals();const f=new THREE.Group();f.position.set(s*.75,.35,-.1);const m=solid(G,fanM);f.add(m);for(let i=0;i<n;i+=2){const a=-.5+i/(n-1)*2.1,b=solid(new THREE.CylinderGeometry(.012,.04,1.75,5),horn,s*sin(a)*.85,cos(a)*.85,0);b.rotation.z=-s*a;f.add(b)}hd.add(f);return f});
 const N=Array.from({length:NS},(_,i)=>({p:V(0,0,-i*GAP),y:0})),size=i=>i<1?.95:i<5?1.05+.12*i:max(.42,1.5-.155*(i-4)),m={g,hd,N,ear:.2,jaw:.1,glow:.4,fall:0,ph:0,lift:0,size,
  reset(x,z,a){for(let i=0;i<NS;i++){N[i].p.set(x-sin(a)*i*GAP,0,z-cos(a)*i*GAP);N[i].y=0}},
  // head at p, turned to a; the body follows link by link
  pose(p,a,dt,floor,sp){m.ph+=dt*(1.2+sp*1.5);const f0=N[0].p.distanceTo(p);N[0].p.copy(p);for(let i=1;i<NS;i++){const A=N[i-1].p,D=N[i].p;q.subVectors(D,A);const l=q.length()||1;D.copy(A).addScaledVector(q,GAP/l)}
   let e=0,s3=0;for(let i=0;i<NS;i++){const c=N[i],s=size(i),pr=N[max(0,i-1)].p,nx=N[min(NS-1,i+1)].p,yaw=i?atan2(pr.x-nx.x,pr.z-nx.z):a,pit=atan2(pr.y-nx.y,hypot(pr.x-nx.x,pr.z-nx.z)||1),fl=floor(c.p.x,c.p.z),hang=c.p.y>fl+2.4,y=c.p.y+(.62*s+.1*sin(m.ph*2-i*.8)*(1-m.fall))*(1-.45*m.fall),k=1+.04*sin(m.ph*.7+i);
    M4.rotation.order='YXZ';M4.position.set(c.p.x,y,c.p.z);M4.rotation.set(-pit*.8,yaw,m.fall*.5*sin(i*1.7)+(hang?PI:0));M4.scale.set(s*k,s*.92,GAP*.72*max(1,s*.8));M4.updateMatrix();plates.setMatrixAt(i,M4.matrix);M4.scale.set(s*.82,s*.6,GAP*.66);M4.position.y=y-.1*s;M4.updateMatrix();belly.setMatrixAt(i,M4.matrix);
    for(const o of[-.5,0,.5]){M4.position.set(c.p.x+cos(yaw)*o*s,y+s*(.72-.25*abs(o)),c.p.z-sin(yaw)*o*s);M4.rotation.set(-.7,yaw,-o*.9);M4.scale.setScalar(i>9?.5:s*(o?.62:.95));M4.updateMatrix();spike.setMatrixAt(s3++,M4.matrix)}
    if(i>=4&&i<=10)for(const o of[-1,1]){const r=s*.36*(1+.08*sin(m.ph*1.3+i*2+o));M4.position.set(c.p.x+cos(yaw)*o*s*.62,y-s*.1,c.p.z-sin(yaw)*o*s*.62);M4.rotation.set(0,0,0);M4.scale.setScalar(r);M4.updateMatrix();eggs.setMatrixAt(e++,M4.matrix)}
    for(const o of[-1,1]){const n=i*2+(o>0),ph=m.ph*2.6-i*.95+(o>0?PI:0),st=sin(ph)*.55*min(1,.25+sp*.2)*(1-m.fall),li=max(0,cos(ph))*.45*min(1,.2+sp*.2)*(1-m.fall),R=s*1.75,rx=cos(yaw)*o,rz=-sin(yaw)*o,hx=c.p.x+rx*s*.7,hz=c.p.z+rz*s*.7,fx_=c.p.x+rx*R+sin(yaw)*st,fz=c.p.z+rz*R+cos(yaw)*st,fy=hang?c.p.y+.4:floor(fx_,fz)>c.p.y+4?c.p.y:max(floor(fx_,fz),c.p.y-3)+li+(m.fall>.4?.5*m.fall:0);
     const kx=(hx+fx_)/2+rx*.35,kz=(hz+fz)/2+rz*.35,ky=max(y,fy)+s*(.85-.7*m.fall);for(const [A,D,IM,th] of[[V(hx,y,hz),V(kx,ky,kz),up,.13],[V(kx,ky,kz),V(fx_,fy,fz),lo,.11]]){w.subVectors(D,A);const L=w.length()||.01;M4.position.copy(A);M4.quaternion.setFromUnitVectors(UP,w.divideScalar(L));M4.scale.set(th*s,L,th*s);M4.updateMatrix();IM.setMatrixAt(n,M4.matrix)}}}
   eggs.count=e;for(const o of[plates,belly,spike,up,lo,eggs])o.instanceMatrix.needsUpdate=true;
   hd.position.set(p.x+sin(a)*.95,p.y+.75+m.lift-.45*m.fall,p.z+cos(a)*.95);hd.rotation.set(-m.lift*.35+.25*m.fall,a,m.fall*.35+.05*sin(m.ph*1.7),'YXZ');
   jaws[0].rotation.y=.55*m.jaw+.1*sin(m.ph*3);jaws[1].rotation.y=-jaws[0].rotation.y;throat.material.color.setRGB(.25+1.5*m.glow,.03+.12*m.glow,.02);egg.emissiveIntensity=.25+.9*m.glow;const o_=.55+.45*m.jaw;for(let i=0;i<26;i++){const r=i%2,A=i/26*2*PI;M4.position.set(sin(A)*(.5-.12*r)*o_,-.16+cos(A)*(.38-.09*r)*o_,1.28+.1*r);M4.rotation.set(cos(A)*.7+PI/2,0,-sin(A)*.7);M4.scale.setScalar(1);M4.updateMatrix();teeth.setMatrixAt(i,M4.matrix)}teeth.instanceMatrix.needsUpdate=true;
   fans.forEach((f,i)=>{const s=i?-1:1,o=m.ear;f.rotation.set(-.9*(1-o),s*(.2+.5*(1-o)),s*-.35*(1-o)+.05*sin(m.ph*(3+4*o)+i));f.scale.set(.35+.75*o,.6+.5*o,1)})},
  end(){scene.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose()});for(const q of[sh,pale,horn,egg,fanM,throat.material])q.dispose()}};
 return m}
const UP=V(0,1,0);

export function makeAct5(X,A){const mroar=(v,r,g)=>foley('mothr',v,Math.pow(r/.6,.5),g)||X.sfx('roar',v,r,g);const {S,hero,scene,cam,FX,fx}=X,st=makeStage(X,A),H=st.H,v=V();let step=0,Q=null,t=0;
 const flat=(x,z)=>X.ISL.H0(x,z),ground=f=>{X.ISL.HO.f=f||null},gun=on=>{if(X.king&&X.king.carry)X.king.carry(on?S.weapon||0:-1)},say=(...l)=>X.talk(...l),busy=()=>!!S.talkOn||!!st.film;
 const clock=k=>{S.clock=Math.floor(S.clock)+k};
 function clean(){st.wipe();if(Q&&Q.off)Q.off();Q=null;for(const o of[...A.list()])A.drop(o);ground(null);X.world(true);S.cheer=0;S.fightT=0;OPEN=0}
 function go(n){clean();step=n;S.tale0=n;t=0;S.human=0;S.taleNight=1;hero.visible=true;hero.rotation.x=hero.rotation.z=0;S.fists=false;if(S.hp<=0||n===22||n===23||n===24)S.hp=X.maxHp();gun(0);X.fade();st.black(0,.3);({20:wall,21:scout,22:deep,23:mother,24:mother,25:home}[n]||wall)();X.save();X.quest()}
 const man=(k,x,z,s,sl)=>{const o=A.fig(k,x,z);if(s)o.g.scale.setScalar(s);o.sl=sl||1;return o};

 // ===== 20: the wall. The living are afraid of the one who guards them
 function wall(){const c=A.VC(),z0=c[1]+36,P=[];for(let i=-4;i<=4;i++)P.push([c[0]+i*3.25,z0]);clock(.89);noGoal();const y=max(...P.map(p=>flat(...p)))+2.87;
  st.put(palisade(P,flat,{side:-1,h:4.2,seed:9}));const wd=std(0x6a4c30,{map:woodTex,roughness:.95}),plank=new Kit(),x1=c[0]+13;plank.a(B(26.2,.07,.5),0x8a6a48,[c[0],y-.03,z0-1.38]);{const L=8.2,dy=y-flat(x1+8,z0-.8);for(let i=0;i<4;i++)plank.a(B(hypot(L,dy),.07,.36),i%2?0x9a7850:0x84643f,[x1+L/2,y-dy/2-.03,z0-.28-i*.37],[0,0,-atan2(dy,L)]);for(const q of[.1,.45,.75])for(const o of[-.25,-1.4])plank.a(C(.07,.08,y-dy*q-flat(x1+L*q,z0),7),0x6a4c30,[x1+L*q,(y-dy*q+flat(x1+L*q,z0))/2,z0+o])}
  for(let i=0;i<6;i++)plank.a(C(.055,.06,1,6),0x6a4c30,[c[0]-12.5+i*5,y+.45,z0-1.6]);plank.a(C(.04,.04,25.4,6),0x7a5a38,[c[0],y+.92,z0-1.6],[0,0,PI/2]);
  // barrels the children hide behind, a stand for the torch
  const bx=c[0]-8.4,bz=c[1]+28.8;for(const [a,b] of[[0,0],[.95,.2],[.4,.85]])plank.a(C(.38,.34,.95,12),0x7a5a3a,[bx+a,flat(bx+a,bz+b)+.47,bz+b]);const tx=c[0]+4.4,tz=c[1]+28.6;plank.a(C(.05,.06,2,7),0x5a4028,[tx,flat(tx,tz)+1,tz]).a(C(.13,.07,.25,8),0x2a2420,[tx,flat(tx,tz)+2.05,tz]);st.put(own(solid(planar(plank.geo(),.7),Object.assign(wd,{vertexColors:true}))));st.fire(tx,flat(tx,tz)+2.12,tz,.8);
  // the walk on the wall and the way down are ground
  ground((x,z)=>{const n=z0-z,u=x-c[0];if(n<.12||n>1.68||u<-13.1||u>21.2)return undefined;return u<13?y:mix(y,flat(x1+8,z0-.8),cl((u-13)/8.2))});
  const ing=man('ingrid',c[0]+2.6,c[1]+28),tor=man('torstein',c[0]+16.5,c[1]+31.5,.97),arn=man('arne',c[0]-6.6,c[1]+27.4,.72),sol=man('solveig',c[0]-5.4,c[1]+27.8,.7);ing.g.rotation.y=tor.g.rotation.y=arn.g.rotation.y=sol.g.rotation.y=PI*.95;
  Q={c,z0,y,bx,bz,tx,tz,ing,tor,arn,sol,did:{},phase:0,off(){}};st.stand(c[0]-1.5,z0-.8,0);hero.position.y=y;S.camYaw=0;S.camPitch=.16;S.dist=6;
  goal('Спустись к Ингрид',{now:1});st.live({T:9,cues:told(say,'wall',.6,6)})}
 function wallTick(dt){const h=hero.position,q=Q,d=o=>hypot(h.x-o.g.position.x,h.z-o.g.position.z),fl=1+.12*sin(t*9)+.07*sin(t*23);st.light(0,q.tx,flat(q.tx,q.tz)+2.5,q.tz-.3,0xff8a3a,26*fl,17);
  // he does not fall over the points
  if(h.z>q.z0-.42&&abs(h.x-q.c[0])<13.4&&h.z<q.z0+.6)h.z=q.z0-.42;if(h.z>q.z0-.9&&h.z<q.z0+.9&&h.x>q.c[0]+13.2&&h.x<q.c[0]+21&&h.y>flat(h.x,h.z)+.5)h.z=min(h.z,q.z0-.2);
  // the children run behind the barrels as soon as he is near
  const near=min(d(q.arn),d(q.sol))<10||q.kid;if(near&&!q.kid){q.kid=1;X.sfx('breath',.4,1.5,.1)}[q.arn,q.sol].forEach((o,i)=>{if(q.kid){o.tx=q.bx+(i?1:-.2);o.tz=q.bz-1.05-.2*i}const s=hypot(o.tx-o.g.position.x,o.tz-o.g.position.z)<.45&&q.kid;if(s){o.cp={...COWER,hx:-.15+.1*sin(t*2+i)};A.face(o,dt);foeAnim(o,dt,{})}else{o.cp=null;A.walk(o,dt,q.kid?3.4:.8)}});
  // Ingrid wants to come nearer and cannot
  {const o=q.ing,p=o.g.position,D=d(o);if(D<3.3&&!q.cow&&hypot(p.x-q.c[0]-2.6,p.z-q.c[1]-28)<5){const a=atan2(p.x-h.x,p.z-h.z);o.tx=p.x+sin(a)*1.2;o.tz=p.z+cos(a)*1.2;p.x+=sin(a)*dt*1.5;p.z+=cos(a)*dt*1.5;p.y=H(p.x,p.z);A.face(o,dt*2);o.cp={w:1,ax:[-.7,-.7],az:[.1,-.1],el:[-1.4,-1.4],tilt:-.08,hx:.05,jaw:.05,soft:1};foeAnim(o,dt,{})}else{o.cp=q.cow?{...COWER,kneel:.55}:D<9?{w:1,ax:[-.62,-.6],az:[.18,-.16],el:[-1.5,-1.45],tilt:.03,hx:.08+.05*sin(t),jaw:.04+(S.talkOn?.12*max(0,sin(t*8)):0),soft:1}:null;o.tx=p.x;o.tz=p.z;if(D<14)A.face(o,dt);foeAnim(o,dt,{})}}
  {const o=q.tor;o.cp=q.cow?{...COWER,kneel:.55}:null;A.face(o,dt);foeAnim(o,dt,{})}
  if(q.phase===1&&!S.talkOn&&(q.w=(q.w||0)+dt)>1.6){q.phase=2;star()}}
 function star(){const q=Q,c=q.c;
  const D=V(-.427,0,.905),ball=new THREE.Mesh(new THREE.SphereGeometry(9,16,12),new THREE.MeshBasicMaterial({color:new THREE.Color(3,2.3,1.5),fog:false})),halo=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:0xff9a50,...ADD})),tg=new THREE.CylinderGeometry(9,.6,1,12,1,true);tg.translate(0,.5,0);const trail=new THREE.Mesh(tg,new THREE.MeshBasicMaterial({color:0xff7a2a,...ADD,opacity:.5,side:THREE.DoubleSide}));for(const o of[ball,halo,trail]){o.frustumCulled=false;o.renderOrder=3;o.visible=false;st.put(o)}
  const h=V(c[0]-1.5,q.y,q.z0-.8),dir=V(),pr=V();q.kid=1;const pos=u=>{const e=u*u*.55+u*.45,el=mix(.72,.015,e),a=mix(.42,0,e),yw=atan2(D.x,D.z)+a;return dir.set(sin(yw)*cos(el),sin(el),cos(yw)*cos(el)).multiplyScalar(1500).add(h)};
  st.live({T:12.5,lk:8,look:T=>T<1?[h.x+D.x*90+40,h.z+D.z*90]:T<7.8?[hero.position.x+D.x*50,hero.position.z+D.z*50]:null,cues:[[.2,()=>X.beep(52,.7,'sine',.2,.6)],[3.2,()=>X.sfx('wraith',.35,.45,.1)],[5.4,()=>X.sfx('flame',.5,.5,.1)],[7.6,()=>{X.flashAt(V(h.x-3,h.y+5,h.z+9),90,0xffb070)}],[8.9,()=>{X.sfx('cannon',.95,.42,.1);X.thud(1,26);S.shake=1.05;st.dust(V(c[0]+2,q.y-2.6,q.z0-2),16);X.sfx('door',.6,.5,.1)}],[10.4,()=>{S.shake=.5;X.thud(.7,34)}],...told(say,'star',3,10.6)],
   run(T,dt){st.light(0,q.tx,flat(q.tx,q.tz)+2.5,q.tz-.3,0xff8a3a,26*(1+.2*sin(t*13))*(T>8.9&&T<10?.35:1),17);const u=cl((T-2.8)/4.8),on=T>2.8&&T<7.7;for(const o of[ball,halo,trail])o.visible=on;if(on){const p=pos(u);ball.position.copy(p);halo.position.copy(p);halo.scale.setScalar(110+240*u*u+20*sin(T*30));ball.scale.setScalar(.35+.9*u);pr.copy(p);const p2=pos(max(0,u-.16)).clone();dir.subVectors(p2,pr);const L=dir.length()||1;trail.position.copy(pr);trail.quaternion.setFromUnitVectors(UP,dir.divideScalar(L));trail.scale.set(.5+.7*u,max(1,L*1.5),.5+.7*u);if(random()<dt*9)X.flashAt(V(h.x-2,h.y+5,h.z+8),10+34*u,0xffa060)}
    if(T>7.6&&T<12){halo.visible=true;halo.position.copy(pos(1));halo.scale.setScalar(900*sm((T-7.6)*4)*(1-sm((T-8)/3.4))+140);halo.material.opacity=1-sm((T-9)/3)}
    q.cow=T>8.8&&T<12?1:0},
   end(){q.phase=3;for(const o of[ball,halo,trail])o.visible=false;q.cow=0;goal('Узнай, что упало',{now:1,then:()=>{if(step===20&&!S.talkOn)say('За холмами, у вулкана, поднимается свет.')}})}})}
 const gate=()=>[Q.c[0]+22,Q.c[1]+41];

 // ===== 21: alone on the slope of the volcano. What he finds there was never made on this island
 const A0=[-38,702],E1=[59,778],UX=(E1[0]-A0[0])/123.2,UZ=(E1[1]-A0[1])/123.2,pt=(d,o)=>[A0[0]+UX*d-UZ*o,A0[1]+UZ*d+UX*o];
 function scout(){clock(.93);const [x,z]=pt(0,0),q=Q={off(){},seen:[0,0,0],clue:[],phase:0,sh:[],ft:.4};st.stand(x,z,atan2(UX,UZ));S.camYaw=atan2(UX,UZ);S.camPitch=.2;S.dist=6.4;
  // one: trees cut as if by a single stroke of something thin and hot
  {const [cx,cz]=pt(27,-3.5),bark=std(0x3a2e26,{map:woodTex,roughness:1}),cut=std(0x7a5c3c,{roughness:.55}),hot=new THREE.MeshBasicMaterial({color:0xff5a18}),k=new Kit(),d=new Kit(),r=new Kit();q.hot=hot;[[0,0,.52],[2.9,1.4,.42],[-2.4,2.6,.46],[1.2,-3.1,.38],[-3.3,-1.4,.5]].forEach(([a,b,R],i)=>{const X_=cx+a,Z_=cz+b,y=H(X_,Z_),h=.85+.12*(i%3);k.a(C(R,R*1.22,h+.5,14),0xffffff,[X_,y+h/2-.25,Z_]);d.a(C(R*.97,R*.97,.02,18),0xffffff,[X_,y+h+.01,Z_]);r.a(T(R*.98,.016,5,24),0xffffff,[X_,y+h+.015,Z_],[PI/2,0,0]);/* the trunk lies where it fell */const an=.6+i*1.1,L=5.5+i%2*1.4,lx=X_+sin(an)*(L/2+.8),lz=Z_+cos(an)*(L/2+.8),ya=H(X_+sin(an)*.8,Z_+cos(an)*.8),yb=H(X_+sin(an)*(L+.8),Z_+cos(an)*(L+.8)),pit=atan2(ya-yb,L);k.a(C(R*.6,R*.95,L,12),0xffffff,[lx,(ya+yb)/2+R*.8,lz],[PI/2+pit,an,0]);d.a(C(R*.92,R*.92,.02,18),0xffffff,[X_+sin(an)*.79,ya+R*.8,Z_+cos(an)*.79],[PI/2+pit,an,0])});
   const mk=(K_,m,s)=>{const o=solid(planar(K_.geo(),.6),m);if(!s)o.castShadow=false;own(o);return st.put(o)};mk(k,bark,1);mk(d,cut);mk(r,hot);q.clue.push({x:cx,z:cz,r:4.6,t:'Осмотреть срез',l:'Эйрик: «Срез гладкий, как лёд. Топор так не рубит».',h:1})}
  // two: a piece of the hull, still warm
  {const [cx,cz]=pt(58,4),y=H(cx,cz),m=std(0x20242c,{metalness:.95,roughness:.3,emissive:0xff3a08,emissiveIntensity:.35}),k=new Kit().a(B(2.4,.09,1.5),0xffffff,[0,.42,0],[.5,.2,.32]).a(B(1.1,.07,1.2),0xffffff,[1.05,.95,-.2],[.5,.2,1.1]).a(C(.05,.05,2.2,8),0xffffff,[-.1,.5,.1],[.5,.2,1.88]).a(C(.05,.05,1.2,8),0xffffff,[.7,.75,.3],[1.4,.2,.6]);for(let i=0;i<6;i++)k.a(B(.07,.03,.07),0xffffff,[-.9+i*.36,.5+i*.115,.42],[.5,.2,.32]);const o=solid(k.geo(),m,cx,y-.12,cz);o.rotation.y=.7;own(o);st.put(o);q.metal=m;q.mp=V(cx,y,cz);q.clue.push({x:cx,z:cz,r:3.6,t:'Дотронуться до металла',l:'Эйрик: «Тёплый. И это не наше железо».',h:.7})}
  // three: no birds. They lie under their tree, and prints of narrow boots go past them
  {const [cx,cz]=pt(88,-2.5),k=new Kit();for(let i=0;i<5;i++){const a=i*2.3,r=.5+.42*i,X_=cx+sin(a)*r,Z_=cz+cos(a)*r,y=H(X_,Z_)+.07;k.a(SP(.1,8,6),0x15151b,[X_,y,Z_],[0,a,0],[.8,.6,1.6]).a(SP(.055,7,5),0x15151b,[X_+sin(a)*.17,y+.01,Z_+cos(a)*.17]).a(K(.02,.08,5),0x3a3630,[X_+sin(a)*.24,y,Z_+cos(a)*.24],[PI/2,a,0]).a(B(.34,.015,.13),0x101015,[X_+cos(a)*.18,y-.02,Z_-sin(a)*.18],[.1,a+.3,.2]).a(B(.3,.015,.12),0x101015,[X_-cos(a)*.17,y-.02,Z_+sin(a)*.17],[.1,a-.4,-.2])}st.put(own(solid(k.geo(),std(0xffffff,{vertexColors:true,roughness:.7}))));
   const g=new THREE.CircleGeometry(.1,10);g.scale(.62,1.5,1);g.rotateX(-PI/2);const n=26,I=new THREE.InstancedMesh(g,std(0x070607,{transparent:true,opacity:.75,polygonOffset:true,polygonOffsetFactor:-3}),n),M4=new THREE.Object3D();for(let i=0;i<n;i++){const [a,b]=pt(76+i*.72,.3+(i%2?.16:-.16)+.5*sin(i*.2));M4.position.set(a,H(a,b)+.035,b);M4.rotation.set(-atan2(H(a+UX*.4,b+UZ*.4)-H(a-UX*.4,b-UZ*.4),.8),atan2(UX,UZ)+(i%2?.12:-.12),0,'YXZ');M4.updateMatrix();I.setMatrixAt(i,M4.matrix)}I.frustumCulled=false;own(I);st.put(I);q.clue.push({x:cx,z:cz,r:4,t:'Прислушаться',l:'Эйрик: «Ни птиц, ни ветра. Меня ждут».',h:.5})}
  goal('Узнай, что упало');say('К рассвету он не успел: до вулкана целая ночь пути.','Здесь ничего не растёт. Но след чужой, и он свежий.')}
 function clue(i){const q=Q,c=q.clue[i];q.seen[i]=1;const a0=atan2(hero.position.x-c.x,hero.position.z-c.z),y=H(c.x,c.z);if(hypot(hero.position.x-c.x,hero.position.z-c.z)<1.3)st.stand(c.x+sin(a0)*1.7,c.z+cos(a0)*1.7,a0+PI);else st.stand(hero.position.x,hero.position.z,a0+PI);S.face=a0+PI;
st.live({T:.8,look:[c.x,c.z],cues:[[.1,()=>{i===0?X.sfx('drop',.3,.7,.1):i===1?X.sfx('clang',.18,.55,.1):X.sfx('breath',.35,.7,.1)}],[.5,()=>say(c.l)]],end(){if(q.seen.every(Boolean)){q.phase=1}}})}
 // seven dots of red light lie down on the armour, one after another
 function ambush(){const q=Q;q.phase=2;q.t=0;q.n=0;const h=hero.position,a0=atan2(UX,UZ);for(let i=0;i<7;i++){const a=a0+[.1,-.7,.85,-1.6,1.75,-2.5,2.7][i],r=19+3*(i%3);q.sh.push({a,r,x:h.x+sin(a)*r,z:h.z+cos(a)*r,cd:rnd(.2,1.4),kick:0,off:[rnd(-.17,.17),1.15+i*.1],on:0})}
  q.dots=q.sh.map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:new THREE.Color(3,.15,.1),...ADD}));s.scale.setScalar(.12);s.renderOrder=7;s.visible=false;return st.put(s)});const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(new Float32Array(7*6),3));G.setAttribute('color',new THREE.BufferAttribute(new Float32Array(7*6),3));q.beam=new THREE.LineSegments(G,new THREE.LineBasicMaterial({vertexColors:true,...ADD}));q.beam.frustumCulled=false;own(q.beam);st.put(q.beam);
  st.live({T:4.6,cues:[[.4,()=>{q.n=1;X.beep(1500,.05,'sine',.05,1)}],[1.6,()=>{q.n=2;X.beep(1500,.05,'sine',.05,1)}],[2.3,()=>{q.n=4;X.beep(1500,.05,'sine',.05,1)}],[3,()=>{q.n=7;X.beep(1500,.05,'sine',.05,1)}],...told(say,'aim',1)],end(){q.phase=3;q.t=0;goal('Прорвись к обрыву',{now:1})}})}
 function marks(){const q=Q;if(!q.dots)return;const h=hero.position,P=q.beam.geometry.attributes.position,Cc=q.beam.geometry.attributes.color;q.sh.forEach((s,i)=>{const on=i<q.n&&!(s.hide>0),d=q.dots[i];d.visible=on;if(!on){P.setXYZ(i*2,0,-99,0);P.setXYZ(i*2+1,0,-99,0);return}const a=atan2(s.x-h.x,s.z-h.z),j=.03*sin(t*5+i*2),x=h.x+sin(a)*.36+cos(a)*(s.off[0]+j),y=h.y+s.off[1]+.02*sin(t*7+i),z=h.z+cos(a)*.36-sin(a)*(s.off[0]+j);d.position.set(x,y,z);d.scale.setScalar(.1+.03*sin(t*20+i));P.setXYZ(i*2,s.x,H(s.x,s.z)+1.2,s.z);P.setXYZ(i*2+1,x,y,z);Cc.setXYZ(i*2,.02,0,0);Cc.setXYZ(i*2+1,.5,.03,.02)});P.needsUpdate=Cc.needsUpdate=true}
 function gunmen(){const q=Q,h=hero.position;if(!q.sh.length||!X.army)return;X.army.begin();for(const s of q.sh)if(!(s.hide>0)&&q.phase<5)X.army.put(s.x,H(s.x,s.z),s.z,atan2(h.x-s.x,h.z-s.z),0,0,true,0,1.08,.75,s.kick,s);X.army.end()}
 function scoutTick(dt){const q=Q,h=hero.position;if(q.hot)q.hot.color.setRGB(1.6+.5*sin(t*3),.3+.08*sin(t*3),.05);if(q.metal){q.metal.emissiveIntensity=.35+.12*sin(t*2);if(random()<dt*4)fx.push({o:X.puff(V(q.mp.x+rnd(-.7,.7),q.mp.y+.7,q.mp.z+rnd(-.5,.5)),0x8a8078,rnd(.15,.35),.22),t:rnd(.8,1.5),s:.9,mat:1,v:V(rnd(-.1,.1),rnd(.5,.9),rnd(-.1,.1))})}
  const [m0,m1]=[(h.x-A0[0])*UX+(h.z-A0[1])*UZ,(h.x-A0[0])*-UZ+(h.z-A0[1])*UX];
  // he does not leave the trail: this is not yet the island he may walk over
  if(q.phase<4){const o=cl(m1,-26,26),d=cl(m0,-10,q.phase<3?113:119);if(o!==m1||d!==m0){const [x,z]=pt(d,o);h.x=x;h.z=z}}
  if(q.phase===1&&!busy()&&m0>93)ambush();if(q.phase===1&&!busy()&&(q.w=(q.w||0)+dt)>7&&!q.told){q.told=1;say('Следы ведут к обрыву.')}
  if(q.phase===3){q.t+=dt;S.fightT=2;for(const s of q.sh){s.kick=max(0,s.kick-dt*5);if(s.hide>0){s.hide-=dt;if(s.hide<=0){const a=rnd(0,6.28),r=rnd(18,24);s.x=h.x+sin(a)*r;s.z=h.z+cos(a)*r}continue}const D=hypot(s.x-h.x,s.z-h.z);if(D<6.5){st.smoke(V(s.x,H(s.x,s.z),s.z),16,0x1c1a1e,1.1);X.sfx('wraith',.35,1.5,.1);s.hide=1.6;if(!q.hid){q.hid=1;X.banner('Он бросился на врага, а там только дым')}continue}if(D>27){const k=22/D;s.x=h.x+(s.x-h.x)*k;s.z=h.z+(s.z-h.z)*k}
     if((s.cd-=dt)<=0){s.cd=rnd(1.3,2.6);s.kick=1;const a=V(s.x,H(s.x,s.z)+1.35,s.z);X.sfx('shot',.42,rnd(.8,.95),.03);if(random()<.6)X.flashAt(a,16,0xffb060);FX.sparks(a,4,[2.6,1.6,.6],3,.08,.15);const e=V(h.x+rnd(-.25,.25),h.y+rnd(.9,1.7),h.z+rnd(-.25,.25));FX.shoot('tracer',{a,to:()=>e,c:[2.6,.7,.3],hit:p=>{FX.sparks(p,7,[2.6,1.3,.5],5,.07,.3);if(step!==21||q.phase!==3||S.dash>0||hero.position.distanceTo(p)>2.3)return;S.hp=max(X.maxHp()*.1,S.hp-X.maxHp()*.045);S.shake=max(S.shake,.22);X.sfx('clang',.3,rnd(.8,1.1),.05)}})}}
   if(!q.v1&&q.t>4.5){q.v1=1;say('Голос в доспехах: «Беги или стой. Они всё равно попадут».')}
   if(m0>112||q.t>22||S.hp<=X.maxHp()*.14)knock(m0>100)}}
 // the ledge is behind him. Three shots, then something that rolls to his feet
 function knock(near_){const q=Q;q.phase=4;noGoal();const yaw=atan2(-UX,-UZ);let [x,z]=[hero.position.x,hero.position.z];if(!near_){[x,z]=pt(118,0);X.fade();st.stand(x,z,yaw)}q.sh.forEach((s,i)=>{const a=yaw+(i-3)*.32,r=12+3*(i%3);s.x=x+sin(a)*r;s.z=z+cos(a)*r;s.hide=0});const y=H(x,z);let vy=0,back=0,yy=y,blast=0;const hit=()=>{const h=hero.position,a=V(h.x-UX*14,h.y+1.5,h.z-UZ*14);X.sfx('shot',.55,.85,.03);FX.shoot('tracer',{a,to:()=>V(h.x,h.y+1.4,h.z),c:[2.6,.7,.3],hit:p=>{FX.sparks(p,16,[2.8,1.4,.5],6,.09,.4)}});X.sfx('clang',.5,.7,.05);S.shake=max(S.shake,.4)};
  const nade=st.put(own(solid(new THREE.SphereGeometry(.09,10,8),std(0x2a2e26,{metalness:.7,emissive:0xff2010,emissiveIntensity:1.5})))),b0=V();nade.visible=false;
  // something rolls to his feet. He may run from it: it is quick
  st.live({T:9.4,cues:[...told(say,'shot',5.6),[.3,hit],[.8,hit],[1.2,()=>{nade.visible=true;X.sfx('clang',.25,1.8,.05)}],[2.3,()=>{const h=hero.position;blast=1;b0.copy(h);yy=h.y;nade.visible=false;FX.blast(V(h.x-UX*1.1,h.y+.5,h.z-UZ*1.1),3.4);X.sfx('cannon',.95,.8,.05);X.thud(1,30);S.shake=1.1;vy=4.6;q.n=0}],[5,()=>{st.black(1,.12);X.sfx('hit',.9,.5,.05);X.thud(1,38)}]],
   run(T,dt){const h=hero.position;if(nade.visible){const k=cl((T-1.2)/1);nade.position.set(h.x-UX*(5-3.9*k),h.y+.1+.35*abs(sin(k*7))*(1-k),h.z-UZ*(5-3.9*k));nade.material.emissiveIntensity=1+2*(sin(T*26)>0)}if(blast){const s=min(dt,.04);vy-=9.8*s;yy+=vy*s;back+=s*(T<5?10:0);S.hp=max(S.hp,X.maxHp()*.08)}},
   pin(T){if(!blast)return null;hero.rotation.x=-min(2.2,(T-2.3)*1.1);const X_=b0.x+UX*back,Z_=b0.z+UZ*back;return[X_,T<5?max(yy,H(X_,Z_)-(T>3.4?40:0)):yy,Z_,yaw]},
   end(){hero.rotation.x=0;go(22)}})}

 // ===== the cave
 function cave(n){OPEN=0;ground(caveH);const g=st.put(caveMesh()),q=Q={g,cols:[],stones:[],rings:[],noise:0,step:0,off(){if(q.m)q.m.end();if(q.z&&X.zombies.includes(q.z))X.gone(q.z)}};X.world(false);
  // stalagmites and fallen rock
  const rk=veined(new THREE.MeshStandardMaterial({color:0x8a7c74,map:rockTex,normalMap:rockN,roughness:.85,envMapIntensity:.25}),.4,.5),cone=new THREE.ConeGeometry(1,1,9,5);{const p=cone.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),k=1+.2*sin(y*13+p.getX(i)*4)+.12*sin(p.getZ(i)*9);p.setX(i,p.getX(i)*k*(1.15-.3*y));p.setZ(i,p.getZ(i)*k*(1.15-.3*y))}cone.computeVertexNormals()}
  const N=70,I=new THREE.InstancedMesh(cone,rk,N),M4=new THREE.Object3D();let k=0;for(let i=0;i<900&&k<N;i++){const a=i*2.4,x=33*sin(i*12.9898)*cos(i*.37),z=-9+66*sin(i*7.233+1.7),d=rim(x,z,1);if(d>-.35||d<-3.4&&k%6||hypot(x-ALTAR[0],z-ALTAR[1])<6||abs(x)<4.5&&z>-20&&z<4||seg(x,z,EXIT)<1.2||PASS.some(p=>seg(x,z,p)<-1.5))continue;const up=i%2,h=(up?1.3:.9)*(1+1.2*abs(sin(i*3.1))),r=.28+.24*abs(cos(i*1.9)),y=up?roofL(x,z,d)-h/2+.25:floorL(x,z,d)+h/2-.2;M4.position.set(CX+x,CY+y,CZ+z);M4.rotation.set(up?PI:0,a,0);M4.scale.set(r,h,r);M4.updateMatrix();I.setMatrixAt(k++,M4.matrix);if(!up)q.cols.push([CX+x,CZ+z,r*.8])}I.count=k;I.frustumCulled=false;I.castShadow=true;own(I);st.put(I);
  // the way out is closed by fallen stones
  const door=q.door=st.put(new THREE.Group());for(let i=0;i<9;i++){const b=solid(boulder(1.15+.35*(i%3),i+3,2),rk);b.position.set(CX+EXIT[0]+.5+((i%3)-1)*1.9,CY+.7+(i/3|0)*1.5,CZ+34.6+.4*(i%2));b.rotation.set(i,i*2,0);door.add(b)}own(door);
  // the stone with the sword
  const al=st.put(new THREE.Group());for(const [x,y,z,r,s] of[[0,.2,0,1.25,31],[1.1,-.1,.5,.8,32],[-1,-.05,.45,.85,33],[.2,-.2,-1.1,.7,34]]){const b=solid(boulder(r,s,3),rk);b.position.set(CX+ALTAR[0]+x,CY+y,CZ+ALTAR[1]+z);al.add(b)}own(al);q.cols.push([CX+ALTAR[0],CZ+ALTAR[1],1.5]);q.sword=st.put(makeSword());q.sword.scale.setScalar(1.15);q.sword.rotation.set(.08,.4,.1);q.pull=0;q.sy=CY+1.95;q.sword.position.set(CX+ALTAR[0],q.sy,CZ+ALTAR[1]);
  // the ringing stones: a blow makes them sing and shine
  const cr=new THREE.CylinderGeometry(.62,1,1,6);cr.translate(0,.5,0);for(let i=0;i<6;i++){const a=.45+i/6*2*PI,r=18.2+1.3*(i%2),x=CX+sin(a)*r,z=CZ+8+cos(a)*r,g_=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0x5c6c84,roughness:.18,metalness:.05,emissive:0x4a8ad0,emissiveIntensity:.12,flatShading:true});for(const [b,c,h,s,tl] of[[0,0,3.1,.42,.04],[.5,.2,2.1,.28,.2],[-.42,.28,1.7,.26,-.24],[.1,-.5,1.4,.24,.1]]){const o=new THREE.Mesh(cr,m);o.position.set(b,-.1,c);o.scale.set(s,h,s);o.rotation.set(tl*.6,b,-tl);o.castShadow=true;g_.add(o)}g_.position.set(x,caveH(x,z),z);own(g_);g_.children.forEach((o,j)=>{if(j)o.userData.own=0;if(i||j)o.userData.keep=1});st.put(g_);q.stones.push({x,z,m,g:g_,on:0,hurt:0});q.cols.push([x,z,.75])}
  for(let i=0;i<7;i++){const G=new THREE.RingGeometry(.94,1,64);G.rotateX(-PI/2);const o=new THREE.Mesh(G,new THREE.MeshBasicMaterial({color:0x9ac8ff,...ADD,side:THREE.DoubleSide}));o.visible=false;o.renderOrder=5;own(o);st.put(o);q.rings.push({o,t:1,T:1,r:1})}
  S.camPitch=.2;S.dist=5;gloom()}
 // a ring of sound on the floor: what she hears can be seen
 function ring(x,z,r,c=0x9ac8ff,T=.9){const e=Q.rings.find(q=>q.t>=q.T);if(!e)return;e.t=0;e.T=T;e.r=r;e.o.material.color.setHex(c);e.o.position.set(x,caveH(x,z)+.12,z);e.o.visible=true}
 let glo=1;function gloom(){X.world(false);X.sun.intensity=0;X.hemi.intensity=.42*glo;X.hemi.color.setRGB(.55,.45,.5);X.hemi.groundColor.setRGB(.4,.12,.09);scene.fog.color.setRGB(.012,.005,.006);scene.fog.near=8;scene.fog.far=52;const h=hero.position,q=cam.position,r=roofH(q.x,q.z)-.35;if(!st.film&&q.y>r){q.y=max(r,h.y+.7);cam.lookAt(h.x,h.y+1.7,h.z);cam.updateMatrixWorld()}}
 function caveStep(dt){const q=Q,h=hero.position;vein.uT.value+=dt;for(const [x,z,r] of q.cols){const dx=h.x-x,dz=h.z-z,d=hypot(dx,dz),m=r+.42;if(d<m&&d>.001){h.x=x+dx/d*m;h.z=z+dz/d*m}}rock((x,z)=>rim(x-CX,z-CZ)<-.8&&!q.cols.some(c=>hypot(x-c[0],z-c[1])<c[2]+.55));/* the rock itself */{const u=h.x-CX,w=h.z-CZ,d=rim(u,w);if(d>-.55){const gx=rim(u+.1,w)-rim(u-.1,w),gz=rim(u,w+.1)-rim(u,w-.1),l=hypot(gx,gz)||1;h.x-=gx/l*(d+.55);h.z-=gz/l*(d+.55)}}
  for(const e of q.rings)if(e.t<e.T){e.t+=dt;const k=e.t/e.T,s=.3+e.r*sqrt(k);e.o.scale.set(s,1,s);e.o.material.opacity=.55*(1-k);if(k>=1)e.o.visible=false}
  // the red light of the veins beats over the walls round him
  const e=hypot(h.x-vein.uC.value.x,h.z-vein.uC.value.y),b=beatAt(e);st.light(1,h.x+3,h.y+3.4,h.z+2.4,0xff2a14,(5+34*b)*vein.uV.value,20);if(b>.8&&!q.bt){q.bt=1;X.beep(44,.28,'sine',.16+.12*cl(1-e/60),.6)}if(b<.2)q.bt=0;S.regT=1;S.lost=null}

 // ===== 22: three breaths of black, the voice, the eye, and the way down along the veins
 function deep(){cave();const x=CX,z=CZ-64;st.stand(x,z,PI*.15);S.camYaw=.3;st.black(1,0);vein.uV.value=.5;const y=H(x,z);S.camYaw=PI*.15+2.6;S.camPitch=.3;S.dist=3.6;Q.phase=0;S.hp=X.maxHp();
  st.live({T:15,cues:[[.4,()=>X.beep(42,.4,'sine',.3,.6)],...told(say,'deep',.8,12.6),[3.6,()=>X.beep(42,.4,'sine',.4,.6)],[5.4,()=>{st.black(0,2.2)}],[6.6,()=>{X.king.eyes&&X.king.eyes.flare&&X.king.eyes.flare(5);X.sfx('roar',.35,.45,.1)}],[8,()=>{X.sfx('chain',.4,.7,.05);st.dust(V(x,y,z),8)}],[10.4,()=>X.sfx('clang',.3,.6,.05)],[11.2,()=>{S.down=0;Q.phase=1;goal('Найди выход',{now:1})}]],
   // he lies on his back, comes to one knee, stands; then he is free
   run(T,dt){st.light(0,x+1.6,y+2.2,z+1.9,0xff5a30,T>5.4&&T<12?3+13*sm((T-5.6)/3):0,9);vein.uV.value=min(1,.5+.1*max(0,T-8));if(T<11.2)S.hp=X.maxHp()},
   pin(T){if(T>11.2){hero.rotation.x=0;return null}const k=sm((T-7.8)/2.2);S.down=T>7.2&&T<11?3.4:0;hero.rotation.x=-1.5*(1-k);return[x,y+.28*(1-k),z,PI*.15]},
   end(){st.black(0,.3);vein.uV.value=1}})}
 function deepTick(dt){const q=Q,h=hero.position,z=h.z-CZ;caveStep(dt);if(!q.phase)return;if(!q.a&&z>-52&&!S.talkOn){q.a=1;say('Красные жилы в стенах бьются, как пульс. Все они уходят вниз.')}if(z>-19)go(23)}
 function touchVein(){const h=hero.position,q=Q;q.v=1;const f=hero.rotation.y;st.live({T:6,look:[h.x+sin(f)*3,h.z+cos(f)*3],cues:[[.3,()=>X.beep(42,.5,'sine',.4,.6)],[1.4,()=>X.beep(42,.5,'sine',.4,.6)],...told(say,'vein',.8),[2.6,()=>X.beep(42,.5,'sine',.4,.6)]],pin:(p=>T=>T<1.6?p:null)([h.x,h.y,h.z,f])})}

 // ===== 23 and 24: the Mother of the Deep. She has no eyes: she hears. First he has only his hands and a noise; then the sword
 const HC=[CX,CZ+8];
 function mother(){cave();const q=Q,B2=step===24;q.m=makeMother(scene);q.p=V(CX+7,0,CZ+16);q.p.y=H(q.p.x,q.p.z);q.a=PI/2;q.m.reset(q.p.x,q.p.z,q.a);q.s='coil';q.st=0;q.tg=V();q.v=0;q.loud=0;q.an=1;q.last=V(CX,0,CZ-14);q.sil=0;q.hitT=0;q.cycle=0;for(let i=0;i<200;i++)roam(.05,2);
  st.stand(CX-1,CZ-17.5,0);S.camYaw=0;q.hp0=1;if(B2){q.pull=3;q.sword.visible=false;armed(1);noGoal();begin2()}else{X.king.sword.visible=false;goal('Верни меч Ульфа',{now:1});
   st.live({T:12,lk:3,look:[CX,CZ+12],cues:[[.6,()=>X.sfx('chip',.35,.6,.1)],...told(say,'mother',1.4,8),[3,()=>X.sfx('hgrowl',.5,.45,.1)],[7.6,()=>X.sfx('clang',.12,.7,.1)]],end(){if(step===23)st.calm(()=>step===23&&say('Ударь по звонкому камню, и она пойдёт на звук. Потом уходи шагом: бег она слышит далеко.'))}})}}
 const armed=on=>{if(X.king&&X.king.sword)X.king.sword.visible=!!on};
 // she goes round the stone with the sword
 function roam(dt,sp){const q=Q;q.an+=dt*sp/7;const x=CX+ALTAR[0]+sin(q.an)*7.2,z=CZ+ALTAR[1]-1+cos(q.an)*7.2;steer(x,z,sp,dt,3)}
 function steer(x,z,sp,dt,turn){const q=Q,a=atan2(x-q.p.x,z-q.p.z);q.a+=wrap(a-q.a)*min(1,dt*turn);q.v+=(sp-q.v)*min(1,dt*3);q.p.x+=sin(q.a)*q.v*dt;q.p.z+=cos(q.a)*q.v*dt;const dx=q.p.x-HC[0],dz=q.p.z-HC[1],d=hypot(dx,dz);let wall_=0;if(d>23.6){q.p.x=HC[0]+dx/d*23.6;q.p.z=HC[1]+dz/d*23.6;wall_=1}q.p.y=H(q.p.x,q.p.z)+(q.y||0);return wall_}
 function motherPose(dt,sp){const q=Q;q.m.pose(q.p,q.a,dt,(x,z)=>H(x,z),sp)}
 // a sound in the hall: how far it carries
 function noise(x,z,pw,quiet){const q=Q;if(!quiet)ring(x,z,min(24,pw),pw>30?0x9ac8ff:0xc8b8a0,pw>30?1.3:.7);if(!q.m||q.over)return;const d=hypot(x-q.p.x,z-q.p.z);if(d>pw)return;q.last.set(x,0,z);q.sil=0;if(step===24)return;if(q.s==='feed'&&pw<30||q.s==='smash')return;if(q.s==='go'&&pw<q.loud*.5)return;const was=q.s;q.loud=pw;q.tg.set(x,0,z);if(was!=='go'&&was!=='hear'){q.s='hear';q.st=0;X.sfx('hgrowl',.55,.5,.2)}}
 function sing(s){if(s.on>0&&s.on>5)return;s.on=6.5;X.beep(392,2.6,'sine',.16,.98);X.beep(588,2,'sine',.08,.98);X.beep(1180,1.2,'sine',.035,.98);X.sfx('rune',.35,1.5,.1);S.shake=max(S.shake,.15);st.after(.5,()=>noise(s.x,s.z,99))}
 function hurtKing(k,x,z,up=6){const h=hero.position;if(S.dash>0||S.down>0||S.hp<=0||Q.hitT>0)return false;Q.hitT=1.1;S.hp-=X.maxHp()*k;X.hurt&&X.hurt();S.shake=max(S.shake,.8);X.thud(1,38);X.sfx('hit',.8,.6,.05);const a=atan2(h.x-x,h.z-z);S.vy=up;S.air=true;S.airT=0;S.dash=.26;S.dashAll=.26;S.dashDir=a;return true}
 function kingNoise(dt){const q=Q,h=hero.position,run=S.pace>7||S.dash>0;q.nt=(q.nt||0)-dt;if((S.pace>1.6||S.dash>0)&&!S.air&&q.nt<=0){q.nt=run?.34:.55;noise(h.x,h.z,run?27:2.2+S.pace*1.05)}if(q.air&&!S.air)noise(h.x,h.z,15);q.air=S.air;
  // a blow with the fist: by a ringing stone it is a bell
  if(S.hkB&&!q.hk){q.hk=1;const s=q.stones.find(s=>hypot(s.x-h.x,s.z-h.z)<2.7);st.after(.24,()=>{if(s)sing(s);else noise(h.x,h.z,12)})}if(!S.hkB)q.hk=0}
 function motherTick(dt){const q=Q,h=hero.position,m=q.m;caveStep(dt);S.fightT=2;q.hitT-=dt;q.st+=dt;for(const s of q.stones){s.on=max(0,s.on-dt);s.m.emissiveIntensity=.12+2.2*(s.on/6.5)*(.75+.25*sin(t*30));if(s.hurt>0){s.hurt-=dt;s.g.rotation.z=.05*sin(t*40)*s.hurt}}
  if(st.film||!m)return;kingNoise(dt);if(step===24){fight(dt);return}
  // what glows is what rings: the light follows the last bell, otherwise it hangs over her
  const s=q.stones.reduce((b,s)=>s.on>(b?b.on:0)?s:b,null);if(s)st.light(0,s.x,CY+2.6,s.z,0x7ab4ff,70*s.on/6.5,24);else st.light(0,q.p.x,CY+4.6,q.p.z,0xff3a20,13,14);
  const D=hypot(h.x-q.p.x,h.z-q.p.z);let sp=0,ear=.35,jaw=.1,glow=.35;
  if(q.s==='coil'){sp=2.2;roam(dt,sp)}
  else if(q.s==='hear'){ear=1;m.lift+=(.7-m.lift)*min(1,dt*6);if(q.st>.75){q.s='go';q.st=0;mroar(.5,.7,.1)}}
  else if(q.s==='go'){ear=1;jaw=1;glow=1;sp=11;steer(q.tg.x,q.tg.z,sp,dt,7);if(hypot(q.tg.x-q.p.x,q.tg.z-q.p.z)<2.4||q.st>4){q.s='smash';q.st=0;q.done=0}}
  else if(q.s==='smash'){jaw=1;glow=1;ear=.2;m.lift+=((q.st<.4?1.3:0)-m.lift)*min(1,dt*(q.st<.4?8:18));q.v*=.9;if(q.st>.52&&!q.done){q.done=1;X.sfx('cannon',.6,.6,.1);X.thud(1,32);S.shake=max(S.shake,.7);const x=q.p.x+sin(q.a)*2,z=q.p.z+cos(q.a)*2;st.dust(V(x,H(x,z),z),14,0x5a4a44,1.4);if(hypot(h.x-x,h.z-z)<3.5)hurtKing(.3,q.p.x,q.p.z);const c=q.stones.find(s=>hypot(s.x-x,s.z-z)<4);if(c){c.hurt=1;c.on=min(c.on,1);FX.sparks(V(c.x,CY+2,c.z),26,[.8,1.5,2.6],6,.1,.7)}q.bell=!!c}if(q.st>1.1){q.s='feed';q.st=0}}
  else if(q.s==='feed'){jaw=.5+.5*sin(t*9);ear=.15;sp=1;q.a+=.5*sin(t*2.2)*dt;if(q.st>(q.bell?6.5:3)){q.s='coil';q.st=0;q.an=atan2(q.p.x-CX-ALTAR[0],q.p.z-CZ-ALTAR[1]+1)}}
  if(q.s!=='smash'&&q.s!=='hear')m.lift+=(0-m.lift)*min(1,dt*4);m.ear+=(ear-m.ear)*min(1,dt*7);m.jaw+=(jaw-m.jaw)*min(1,dt*7);m.glow+=(glow-m.glow)*min(1,dt*5);motherPose(dt,q.v);
  // to touch her is to be heard; the plates throw him off
  for(let i=0;i<9;i++){const p=m.N[i].p,dx=h.x-p.x,dz=h.z-p.z,d=hypot(dx,dz),r=m.size(i)+.55;if(d<r&&d>.01){h.x=p.x+dx/d*r;h.z=p.z+dz/d*r;if(S.pace>1&&q.s!=='smash'&&q.s!=='go'){q.s='go';q.st=0;q.loud=99;q.tg.copy(h)}}}
  if(D<4.4&&q.s==='go'&&S.pace>1)q.tg.copy(h)}
 function pull(){const q=Q;if(q.pulling||q.pull>=3)return;q.pulling=1;const h=hero.position,sx=CX+ALTAR[0],sz=CZ+ALTAR[1];S.face=hero.rotation.y=atan2(sx-h.x,sz-h.z);q.pull++;if(q.pull>=3){takeSword();return}
  X.sfx('door',.5,1.5,.1);X.sfx('clang',.5,.55,.05);S.shake=max(S.shake,.3);FX.sparks(V(sx,CY+1.5,sz),20,[2.6,1.2,.4],4,.08,.5);noise(sx+sin(hero.rotation.y+PI)*1.8,sz+cos(hero.rotation.y+PI)*1.8,99);X.banner(q.pull===1?'Меч сдвинулся. Она услышала':'Ещё немного');st.after(1,()=>{q.pulling=0})}
 // the blade comes out. She stops, and there is time to read the mark
 // The second half begins in the same breath, nothing is taken from him
 function takeSword(){const q=Q,sx=CX+ALTAR[0],sz=CZ+ALTAR[1],h=hero.position,W=q.sword,p=[h.x,h.y,h.z,atan2(sx-h.x,sz-h.z)];S.hp=X.maxHp();noGoal();
  st.live({T:3.4,cues:[[.1,()=>{X.sfx('door',.6,1.3,.1);X.sfx('sword',.7,.5,.1);S.shake=.5;FX.sparks(V(sx,CY+1.4,sz),46,[2.8,1.3,.4],6,.1,.9);st.dust(V(sx,CY+.6,sz),10)}],[1.3,()=>{W.visible=false;q.arm=1;armed(1);X.sfx('sword',.8,.7,.1)}],...told(say,'sword',1.8)],run(T){S.cheer=T>1.3?1:0;if(T<1.3)W.position.y=q.sy+.75*sm(T/1.3);W.userData.mark.color.setRGB(.03+2*sm(T),.012+.34*sm(T),.01+.06*sm(T))},pin:T=>T<2.2?p:null,
   end(){step=24;S.tale0=24;begin2(1);X.save();X.quest()}})}
 function begin2(soft){const q=Q;q.s='stalk';q.st=soft?-2:0;q.pull=3;q.pulling=0;if(!soft){q.p.set(CX+12,CY,CZ+20);q.a=PI;q.m.reset(q.p.x,q.p.z,q.a);st.stand(CX-1,CZ+2,.7);S.camYaw=.7}S.camPitch=.24;S.dist=7.2;goal('Убей Матку Глубин',{now:1});q.z=target(X,q.p.x,q.p.z,{n:'Матка Глубин',hp:1000,size:1.9,hit:d=>{const o=q.s==='stun';if(q.over)return 0;const n=(o?46:11)*cl(d/90,.7,1.6);if(!o){FX.sparks(X.chest(q.z),8,[2.4,1.4,.6],5,.07,.25);X.sfx('clang',.35,rnd(.6,.8),.08);if(!q.t1){q.t1=1;X.banner('Панцирь держит удар. Пусть она врежется в стену')}}else{X.hammerSnd('flesh',.6);for(let i=0;i<5;i++)fx.push({o:X.puff(X.chest(q.z),0x4a0c06,rnd(.2,.45),.7),t:rnd(.3,.6),s:.8,mat:1,v:V(rnd(-2,2),rnd(.5,3),rnd(-2,2))})}return n}});if(soft){mroar(.7,.55,.1);S.shake=.8;st.calm(()=>step===24&&say(NARR.sword[1]))}else say('Голос в доспехах: «Теперь у тебя есть чем ответить».');if(X.touch())X.banner('Коснись экрана, чтобы ударить мечом')}
 // the second half: she charges at the last thing she heard. The wall stops her, and then the soft side is open
 function fight(dt){const q=Q,h=hero.position,m=q.m,z=q.z,D=hypot(h.x-q.p.x,h.z-q.p.z);if(q.over)return;q.sil+=dt;let ear=.7,jaw=.35,glow=.55,lift=.25,sp=0;const low=z.hp<500,T=q.st;
  if(q.s==='stalk'){sp=low?7.5:6;q.an+=dt*sp/12;const c=q.last;steer(c.x+sin(q.an)*11,c.z+cos(q.an)*11,sp,dt,3.4);if(T>(low?1.6:2.4)){q.cycle++;q.st=0;if(q.cycle%4===0){q.s='climb';X.sfx('chip',.6,.6,.1)}else{q.s='aim';X.sfx('hgrowl',.8,.55,.1)}}}
  else if(q.s==='aim'){ear=1;glow=1;lift=1;const a=atan2(q.last.x-q.p.x,q.last.z-q.p.z);q.a+=wrap(a-q.a)*min(1,dt*6);q.v*=.9;if(T>(low?.75:1)){q.s='charge';q.st=0;mroar(.75,.75,.1);if(q.sil>.8&&!q.t2){q.t2=1;X.banner('Она бьёт туда, где слышала тебя в последний раз')}}}
  else if(q.s==='charge'){jaw=1;glow=1.2;sp=low?23:20;q.v=max(q.v,sp*.7);const hitW=steer(q.p.x+sin(q.a)*9,q.p.z+cos(q.a)*9,sp,dt,.5);if(random()<dt*30)st.dust(V(q.p.x,q.p.y,q.p.z),1,0x5a4a44);if(D<2.7&&!S.air)hurtKing(.2,q.p.x,q.p.z);const s=q.stones.find(s=>hypot(s.x-q.p.x,s.z-q.p.z)<2.6);if(hitW||s||T>2.6){q.v=0;q.st=0;q.s='stun';q.long=s&&s.on>0?4.6:3;S.shake=max(S.shake,.9);X.thud(1,30);X.sfx('cannon',.6,.6,.1);foley('moth_p',.7,1,.1)||X.sfx('hwhine',.6,.45,.1);st.dust(V(q.p.x,q.p.y+.5,q.p.z),16,0x6a5a50,1.5);for(let i=0;i<6;i++){const x=q.p.x+rnd(-3,3),w=q.p.z+rnd(-3,3);fx.push({o:X.puff(V(x,CY+7,w),0x4a4040,rnd(.2,.5),.9),t:.9,s:.1,mat:1,v:V(0,-8,0)})}if(s){s.on=0;s.hurt=1}}}
  else if(q.s==='stun'){ear=.05;lift=-.2;jaw=.6;glow=.9+.4*sin(t*8);if(T>q.long){q.s='stalk';q.st=0;q.an=atan2(q.p.x-q.last.x,q.p.z-q.last.z);m.fall=0}else m.fall=.35*sm(T*4)*(1-sm((T-q.long+.4)/.4))}
  // up the wall and along the roof; stones fall where she hangs
  else if(q.s==='climb'){ear=1;sp=8;const up=sm(T/1.2);q.y=up*8.5;steer(q.last.x,q.last.z,T<1?3:8,dt,4);if(random()<dt*16){fx.push({o:X.puff(V(q.p.x+rnd(-1.5,1.5),q.p.y-.5,q.p.z+rnd(-1.5,1.5)),0x5a4c46,rnd(.12,.3),.9),t:.9,s:.1,mat:1,v:V(0,-8,0)})}if(!q.mk){q.mk=new THREE.Mesh(new THREE.CircleGeometry(1,40).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0x8a1408,transparent:true,opacity:.4,depthWrite:false}));own(q.mk);st.put(q.mk)}q.mk.visible=true;q.mk.position.set(q.p.x,H(q.p.x,q.p.z)+.1,q.p.z);q.mk.scale.setScalar(4.4*sm((T-.8)/1.5)+.01);if(T>3){q.s='drop';q.st=0;mroar(.7,.6,.1)}}
  else if(q.s==='drop'){jaw=1;glow=1.2;q.y=8.5*(1-min(1,(T/.42)**2));q.p.y=H(q.p.x,q.p.z)+q.y;if(T>.42){q.y=0;q.mk.visible=false;q.s='stun';q.st=0;q.long=2.6;S.shake=1;X.thud(1,26);X.sfx('cannon',.8,.5,.1);st.dust(V(q.p.x,q.p.y,q.p.z),24,0x6a5a50,2.4);ring(q.p.x,q.p.z,8,0xff6a3a,.6);if(D<4.6&&!S.air)hurtKing(.24,q.p.x,q.p.z,8)}}
  m.lift+=(lift-m.lift)*min(1,dt*6);m.ear+=(ear-m.ear)*min(1,dt*7);m.jaw+=(jaw-m.jaw)*min(1,dt*7);m.glow+=(glow-m.glow)*min(1,dt*5);motherPose(dt,q.v);if(low&&!q.t3){q.t3=1;mroar(.9,.45,.1);S.shake=.8;say('Голос в доспехах: «Она зовёт детей. Не дай ей закончить».')}
  st.light(0,q.p.x,q.p.y+4.4,q.p.z,q.s==='stun'?0xffb060:0xff3018,q.s==='stun'?60:38,19);
  // the blows reach the nearest part of the long body
  let b=m.N[0].p,bd=1e9;for(let i=0;i<9;i++){const p=m.N[i].p,d=hypot(h.x-p.x,h.z-p.z);if(d<bd){bd=d;b=p}const r=m.size(i)*.9+.4;if(d<r&&q.y<2&&d>.01&&q.s!=='charge'){h.x=p.x+(h.x-p.x)/d*r;h.z=p.z+(h.z-p.z)/d*r}}z.g.position.set(b.x,b.y+(q.y>2?20:0),b.z);z.fy=b.y;if(z.hp<=1)slay()}
 function slay(){const q=Q,h=hero.position;q.over=1;q.y=0;if(q.mk)q.mk.visible=false;const a=atan2(h.x-q.p.x,h.z-q.p.z);if(hypot(q.p.x-HC[0],q.p.z-HC[1])>17){q.p.x=HC[0]+(q.p.x-HC[0])*.7;q.p.z=HC[1]+(q.p.z-HC[1])*.7}q.p.y=H(q.p.x,q.p.z);X.gone(q.z);q.z=null;noGoal();let k=0;
  st.live({T:9.6,cues:[[.1,()=>X.sfx('sword',.8,.6,.1)],[.4,()=>{X.hammerSnd('flesh',.9);cry('moth_d',.9)||mroar(.9,.5,.1);S.shake=1;X.flashAt(V(q.p.x,CY+3,q.p.z),60,0xff4a20);FX.sparks(V(q.p.x,CY+1.6,q.p.z),50,[2.4,.5,.2],8,.13,.9)}],[2.6,()=>{X.thud(1,26);S.shake=.7;st.dust(V(q.p.x,CY,q.p.z),20,0x5a4a44,2)}],...told(say,'slay',3.2),[6.6,()=>{const d=q.door;d.visible=false;OPEN=1;q.free=1;goal('Выйди к свету',{now:1});X.sfx('cannon',.7,.7,.1);X.thud(1,34);S.shake=.8;st.dust(V(CX+.5,CY+1,CZ+34),26,0x7a6c60,2);X.sfx('door',.6,.6,.1)}],[8.2,()=>say('За упавшими камнями тянет холодом. Там утро.')]],
   run(T,dt){const m=q.m;q.a=a+.3*sin(T*5)*(T>.4&&T<2.4);k=sm((T-.4)/2.2);m.fall=k;m.lift=T<.4?1.2:1.2*(1-k);m.jaw=T<3?1:.4;m.glow=(1.2-.0*T)*(1-sm((T-2)/5));m.ear=1-k;motherPose(dt,T<3?3:0);const o=T>6.6;st.light(0,o?CX+2:q.p.x+1,o?CY+4:CY+4.4,o?CZ+38:q.p.z-1,o?0xa8c4ff:0xff6a30,o?90*sm((T-6.6)/1.5):40*(1-.6*k),o?30:18)},end(){st.light(0,CX+2,CY+4,CZ+38,0xa8c4ff,90,30)}})}

 // ===== 25: the grey morning. Two hearths are cold
 const LOST=[['brand','Бранд'],['eyvind','Эйвинд']];
 function home(){noGoal();const c=A.VC();clock(1.035);S.taleNight=0;armed(1);const F=S.folk||(S.folk={gone:[],news:null});for(const [k] of LOST)if(!F.gone.includes(k))F.gone.push(k);const q=Q={c,did:0,heard:{},phase:0,off(){}};
  const cold=(dx,dz)=>{const x=c[0]+dx,z=c[1]+dz,y=H(x,z),k=new Kit();for(let i=0;i<9;i++){const a=i/9*2*PI;k.a(SP(.2,7,5),0x6a655e,[sin(a)*.72,.06,cos(a)*.72],[i,i,0],[1,.75,1.1])}for(let i=0;i<4;i++)k.a(C(.06,.07,.8,7),0x14110f,[.1*sin(i*2),.1+.03*i,.1*cos(i*2)],[1.45,i*1.3,0]);k.a(C(.6,.62,.04,14),0x2a2826,[0,.02,0]);st.put(own(solid(k.geo(),std(0xffffff,{vertexColors:true,roughness:1}),x,y,z)));return[x,z]};
  q.h=[cold(-9,12.6),cold(11.4,8)];const p=(k,dx,dz,s,ry,cp)=>{const o=man(k,c[0]+dx,c[1]+dz,s);o.g.rotation.y=ry;o.cp0=cp;return o};
  q.sig=p('signe',-9.3,13.9,.96,PI-.1,WEEP);q.kar=p('kari',12.6,8.7,.96,-2.1,{w:1,ax:[-.35,-.35],az:[-.1,.1],el:[-.4,-.4],tilt:.18,hx:.4,jaw:.03,soft:1});q.hak=p('hakon',1.6,2.4,1.05,.1);q.tor=p('torstein',-1.2,1.6,.97,.3);q.ing=p('ingrid',4.6,.8,.97,-.3);q.tora=p('tora',-3.6,3.4,.92,.7);q.arn=p('arne',3.1,-.6,.72,0);q.sol=p('solveig',2.4,-.9,.7,0);
  st.stand(c[0]+3,c[1]+27,PI);S.camYaw=PI;S.camPitch=.2;S.dist=6;goal('Подойди к холодным очагам',{now:1});st.live({T:5,cues:[...told(say,'road',.6),[3.4,()=>X.sfx('groan',.3,1.4,.1)]],end(){st.calm(()=>step===25&&!q.heard[0]&&!q.heard[1]&&say('Кто-то плачет у холодного очага.'))}})}
 const weep=(o,dt)=>{o.cp={...WEEP,tilt:.45+.05*sin(t*5),hx:.5+.04*sin(t*7)};foeAnim(o,dt,{})};
 function homeTick(dt){const q=Q,h=hero.position;weep(q.sig,dt);if(random()<dt*2.4)for(const [x,z] of q.h)fx.push({o:X.puff(V(x+rnd(-.2,.2),H(x,z)+.3,z+rnd(-.2,.2)),0x6a6a70,rnd(.15,.3),.22),t:rnd(1.4,2.4),s:.7,mat:1,v:V(rnd(-.15,.25),rnd(.4,.7),rnd(-.1,.1))});
  for(const o of[q.kar,q.hak,q.tor,q.ing,q.tora,q.arn,q.sol]){const d=hypot(h.x-o.g.position.x,h.z-o.g.position.z),talks=q.who===o&&S.talkOn;o.cp=o.cp0?{...o.cp0,hx:o.cp0.hx+.03*sin(t)}:q.mood===o?{w:1,ax:[-.95+.2*sin(t*4),-.25],az:[-.2,.15],el:[-.6,-.5],tilt:.1,hx:-.12,jaw:talks?.05+.22*max(0,sin(t*9)):.04,soft:1}:talks?{w:1,ax:[-.3,-.25],az:[-.1,.1],el:[-.5,-.5],tilt:.03,hx:-.02,jaw:.04+.18*max(0,sin(t*9)),soft:1}:null;if(d<13&&!o.cp0)A.face(o,dt);if(hypot(o.tx-o.g.position.x,o.tz-o.g.position.z)>.35)A.walk(o,dt,o.sp||1);else{o.g.position.y=H(o.g.position.x,o.g.position.z);foeAnim(o,dt,{})}}
  const c=q.c;if(hypot(h.x-c[0],h.z-c[1])>46&&!st.film){st.stand(c[0]+3,c[1]+26,PI);X.fade()}
  if(q.phase===0&&q.heard[0]&&q.heard[1]&&!S.talkOn&&(q.w=(q.w||0)+dt)>.8){q.phase=1;blame()}
  if(q.phase===3&&!S.talkOn&&(q.w2=(q.w2||0)+dt)>1)last()}
 function hearth(i){const q=Q;q.heard[i]=1;const o=i?q.kar:q.sig;q.who=o;say(...(i?['Кари: «Бранд вышел с топором. От него остался только топор».','Кари: «Дракон прилетал дважды, князь. Дважды».']:['Сигне: «Эйвинд чинил лодку. Дракон взял его прямо с берега».','Она гладит холодные угли, как будто они могут загореться.']))}
 // they come to him by themselves and stand before him
 function blame(){const q=Q,h=hero.position,a=atan2(q.c[0]-h.x,q.c[1]-h.z),f=(o,r,d)=>{o.tx=h.x+sin(a+d)*r;o.tz=h.z+cos(a+d)*r;o.cp0=null;o.sp=2.4};f(q.hak,2.3,0);f(q.tor,3.1,.62);f(q.ing,3.9,-.6);f(q.tora,4.4,.95);f(q.arn,4.8,-.85);f(q.sol,4.9,-.68);q.mood=q.who=q.hak;noGoal();
  st.live({T:11,look:()=>[q.hak.g.position.x,q.hak.g.position.z],cues:told(say,'blame',1.4,7),end(){q.phase=2;st.calm(ask)}})}
 function ask(){X.offer('Где ты был, князь?',[{i:'⛰',n:'«Под землёй. Я опоздал»',d:'Сказать правду',f:'',k:1},{i:'🗡',n:'«Дракон заплатит»',d:'Пообещать им',f:'',k:2},{i:'…',n:'Промолчать',d:'Смотреть на холодный очаг',f:'',k:3}],'tale')}
 function answer(k){const q=Q;if(!q||q.phase!==2)return;q.phase=3;q.k=k;q.who=k===2?q.tor:q.hak;say(...[['Эйрик: «Под землёй. Я опоздал».','Хакон: «Опоздал. Скажи это Сигне».'],['Эйрик: «Дракон заплатит».','Торстейн: «Нам не нужна плата, князь. Нам нужны наши люди».'],['Он молчит. Хакон ждёт ответа, потом отворачивается.']][k-1])}
 // one step: that is all she can do today
 function last(){const q=Q;q.phase=4;q.mood=null;q.who=q.ing;const h=hero.position,y=h.y,I=q.ing.g.position,a=atan2(I.x-h.x,I.z-h.z);q.ing.tx=h.x+sin(a)*1.5;q.ing.tz=h.z+cos(a)*1.5;st.live({T:13,look:()=>[I.x,I.z],cues:told(say,'step',1.4,8),end(){leave();A.next()}})}

 // ---- what the rest of the game asks
 function tick(dt){t+=dt;S.human=0;st.tick(dt);if(S.down>0)return;({20:wallTick,21:scoutTick,22:deepTick,23:motherTick,24:motherTick,25:homeTick}[step]||(()=>{}))(dt)}
 function draw(dt){if(step!==24&&step!==25&&!(Q&&Q.arm))armed(0);if(step===21){marks();gunmen()}if(step>=22&&step<=24)gloom();st.draw(dt)}
 function near(h){const q=Q;if(!q||st.film||S.choosing)return null;const L=[],add=(x,z,r,t_,g)=>{const d=hypot(h.x-x,h.z-z);if(d<r)L.push([d,{x,z,r,t:t_,go:g}])},P=o=>[o.g.position.x,o.g.position.z];
  if(step===20){if(q.phase===0)add(...P(q.ing),6.5,'Заговорить с Ингрид',()=>{q.phase=1;q.w=0;say('Ингрид: «Ты опять не спишь».','Эйрик: «Мне это больше не нужно».','Ингрид: «Вчера ты стоял там и звал кого-то. Сигрид. Кто это?»','Эйрик: «Не знаю. Я не помню, чтобы звал».','Ингрид: «Я хочу подойти. И не могу».')});if(q.phase<3){if(!q.did.t)add(...P(q.tor),4.2,'Поговорить с Торстейном',()=>{q.did.t=1;say('Торстейн: «Люди спят, потому что вы стоите там, князь. Они вам этого не скажут».')});if(q.kid&&!q.did.k)add(q.bx+.4,q.bz-1,4.4,'Наклониться к детям',()=>{q.did.k=1;say('Арне: «У него горит один глаз».','Сольвейг: «Тише. Он смотрит».')})}else add(...gate(),6,'Уйти одному',()=>{say('Торстейн: «Я с вами, князь».','Эйрик: «Нет. Береги стену».');q.phase=4;st.after(6,()=>go(21))})}
  if(step===21&&q.phase===0)q.clue.forEach((c,i)=>{if(!q.seen[i])add(c.x,c.z,c.r,c.t,()=>clue(i))});
  if(step===22&&!q.v&&rim(h.x-CX,h.z-CZ)>-1.7&&h.z-CZ>-54)add(h.x,h.z,1,'Приложить ладонь к стене',touchVein);
  if(step===23){q.stones.forEach(s=>{if(s.on<5)add(s.x,s.z,2.6,'Ударить по звонкому камню',()=>{X.strike&&X.strike();q.hk=1;st.after(.24,()=>sing(s))})});if(!q.pulling)add(CX+ALTAR[0],CZ+ALTAR[1],2.9,q.pull?'Тянуть меч дальше':'Тянуть меч из камня',pull)}
  if(step===24&&q.free)add(CX+EXIT[2],CZ+EXIT[3],7,'Выбраться наружу',()=>go(25));
  if(step===25&&q.phase===0){if(!q.heard[0])add(...q.h[0],3.4,'Подойти к холодному очагу',()=>hearth(0));if(!q.heard[1])add(...q.h[1],3.4,'Подойти к холодному очагу',()=>hearth(1))}
  L.sort((a,b)=>a[0]-b[0]);return L[0]?L[0][1]:null}
 function q_(){const q=Q;if(!q)return'<b></b><span></span>';if(step===20)return q.phase>2?'<b>Узнай, что упало</b><span>Выйди за частокол и иди один</span>':q.phase?'<b>Ночь на частоколе</b><span></span>':'<b>Спустись к Ингрид</b><span>Она стоит внизу, у факела</span>';if(step===21)return q.phase<1?`<b>Осмотри чужие следы</b><span>Найдено: ${q.seen.filter(Boolean).length} из 3</span>`:q.phase<3?'<b>Иди по следам к обрыву</b><span></span>':'<b>Прорвись к обрыву</b><span>Они целятся в тебя. Рывок спасает от пуль</span>';if(step===22)return q.phase?'<b>Найди выход</b><span>Иди туда, куда уходят красные жилы</span>':'<b></b><span></span>';if(step===23)return`<b>Вытяни меч Ульфа</b><span>Уведи её звоном и тяни: ${q.pull} из 3</span>`;if(step===24)return q.free?'<b>Выйди к свету</b><span>Матка Глубин мертва</span>':'<b>Убей Матку Глубин</b><span>Уворачивайся, пока она не врежется в стену. Потом бей</span>';return q.phase>2?'<b>Сольвик</b><span></span>':q.phase?'<b>Ответь людям</b><span>Они ждали тебя две ночи</span>':'<b>Подойди к холодным очагам</b><span>В деревне не горят два огня</span>'}
 function at(){const q=Q;if(!q||st.film)return null;if(step===20)return q.phase>2?gate():[q.ing.g.position.x,q.ing.g.position.z];if(step===21){const i=q.seen.indexOf(0);return i>=0?[q.clue[i].x,q.clue[i].z]:pt(q.phase>2?117:105,0)}if(step===22)return[CX,CZ-16];if(step===23)return[CX+ALTAR[0],CZ+ALTAR[1]];if(step===24)return q.free?[CX+EXIT[2],CZ+EXIT[3]]:null;if(step===25){const i=q.heard[0]?1:0;return q.heard[i]?null:q.h[i]}return null}
 function rise(){S.hp=X.maxHp();S.down=0;if(step===24||step===23){const n=Q.pull,s=step;X.fade();go(s);if(s===23&&n){Q.pull=n}if(st.film)st.end();say('Голос в доспехах: «Вставай, Хальвдан. Она ещё здесь».')}else go(step);return true}
 function leave(){clean();st.gone();step=0;gun(1);armed(1);S.taleNight=0}
 return{start:go,tick,draw,near,rise,q:q_,at,pick:answer,skip(){if(st.film){const f=st.film;if(f.keep)return;st.end()}},clear(){if(step){leave();}},cut(){st.cut()},get on(){return step>0},get step(){return step},get film(){return !!st.film},get bare(){return step>0&&step<24&&!st.film},get armed(){return step===24||step===25||!!(Q&&Q.arm)},get Q(){return Q},st}}
