// ===== the Fire Serpent under the volcano. It bursts out of the slope by the rim and chases the king down the red
// veins, diving through the mountain and leaping out of it. At the last door it circles a grove of basalt pillars:
// it rears, then lunges in a straight line. Lure it into a pillar and it lies stunned. Three times, and it turns to
// stone; its fang is the key to the last door, and behind the door lies the letter Sigrid never sent.
import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},rnd=(a,b)=>a+Math.random()*(b-a),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),{sin,cos,hypot,PI,min,max,abs}=Math;
const C=[-300,770],N=44,SP=1.6,R0=2.25;
const rad=i=>R0*(1-.8*Math.pow(i/(N-1),1.3));
// basalt with lava in its cracks; the cooled part of the body (from the head back) goes grey and dark
function hot(mat,inst,U){mat.onBeforeCompile=s=>{s.uniforms.uT=U.uT;s.uniforms.uHot=U.uHot;s.uniforms.uCool=U.uCool;
  s.vertexShader=(inst?'attribute float aI;\n':'')+'varying float vI;varying vec3 vOP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=position;vI='+(inst?'aI':'0.')+';');
  s.fragmentShader='uniform float uT,uHot,uCool;varying float vI;varying vec3 vOP;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {vec3 p=vOP*2.3+vI*13.;float n=sin(p.x*2.9+sin(p.y*3.7+p.z*1.3)*1.7)+sin(p.z*3.1+sin(p.x*2.3-p.y*1.9)*1.6)+.8*sin(p.y*2.6+p.x*1.1);
    float cr=smoothstep(.22,.0,abs(n)),cold=smoothstep(uCool-.04,uCool+.04,vI);float pulse=.75+.25*sin(uT*3.1-vI*24.);
    totalEmissiveRadiance=vec3(1.7,.46,.07)*cr*uHot*pulse*cold+vec3(.12,.02,0.)*uHot*cold;diffuseColor.rgb=mix(vec3(.2,.19,.18),diffuseColor.rgb,cold);}`)};mat.customProgramCacheKey=()=>'serp'+(inst?1:0);return mat}
export function makeSerpent(X){const {S,hero,scene,FX,fx,ISL}=X,H=(x,z)=>ISL.H(x,z);
 const U={uT:{value:0},uHot:{value:1},uCool:{value:-.1}};
 // where things are: the rim, the grove of pillars on the gentle shoulder below it, the last door uphill of the grove
 let RIM=null,GR=null,DR=null,UX=0,UZ=0;function where(){if(GR)return;const p=ISL.placeOf('rim');RIM=[-p.e,p.n];const dx=RIM[0]-C[0],dz=RIM[1]-C[1],l=hypot(dx,dz);UX=dx/l;UZ=dz/l;GR=[C[0]+UX*315,C[1]+UZ*315];DR=[GR[0]-UX*25,GR[1]-UZ*25]}
 // ---- the body
 const G=new THREE.Group();G.visible=false;scene.add(G);
 const segG=new THREE.IcosahedronGeometry(1,2);{const a=segG.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=1+.09*sin(x*7.1+z*3.3)*sin(y*6.3)+.05*sin(z*11+x*5);a.setXYZ(i,x*k,y*k*.92,z*k)}segG.computeVertexNormals()}
 const segM=hot(new THREE.MeshStandardMaterial({color:0x1c130f,roughness:.95,metalness:.05,flatShading:true,emissive:0xffffff}),1,U);
 const body=new THREE.InstancedMesh(segG,segM,N);body.castShadow=true;body.frustumCulled=false;{const a=new Float32Array(N);for(let i=0;i<N;i++)a[i]=i/(N-1);segG.setAttribute('aI',new THREE.InstancedBufferAttribute(a,1))}G.add(body);
 const spG=new THREE.ConeGeometry(.42,2.1,5);spG.translate(0,1.05,0);const spM=new THREE.MeshStandardMaterial({color:0x140c0a,roughness:.8,flatShading:true});const SPN=Math.floor(N/2);const spikes=new THREE.InstancedMesh(spG,spM,SPN);spikes.frustumCulled=false;spikes.castShadow=true;G.add(spikes);
 // ---- the head: a long skull, horns, a hanging jaw with a glowing throat, two great fangs
 const head=new THREE.Group();G.add(head);const hm=hot(new THREE.MeshStandardMaterial({color:0x1e1410,roughness:.9,flatShading:true,emissive:0xffffff}),0,U),dk=new THREE.MeshStandardMaterial({color:0x120a08,roughness:.7,flatShading:true}),bone=new THREE.MeshStandardMaterial({color:0xd8c8a8,roughness:.6,emissive:0x4a1a04});
 const mk=(g,m,p,s,r)=>{const o=new THREE.Mesh(g,m);o.position.set(...p);if(s)o.scale.set(...s);if(r)o.rotation.set(...r);o.castShadow=true;return o};
 const skull=mk(new THREE.DodecahedronGeometry(1.5,1),hm,[0,.35,.4],[1.15,.78,1.75]);head.add(skull);
 head.add(mk(new THREE.BoxGeometry(2.1,.9,3.2),hm,[0,.25,2.2],[1,1,1],[.12,0,0]));// the snout
 for(const q of[-1,1]){head.add(mk(new THREE.BoxGeometry(.7,.5,1.8),dk,[q*.95,1.05,.9],null,[.25,q*.25,q*.15]));// the brows
  const h1=mk(new THREE.ConeGeometry(.42,3.2,6),dk,[q*1.05,1.35,-.9],null,[-1.05,0,q*-.35]);head.add(h1);const h2=mk(new THREE.ConeGeometry(.28,2.0,6),dk,[q*1.55,.65,-.6],null,[-1.3,0,q*-.9]);head.add(h2);
  head.add(mk(new THREE.SphereGeometry(.2,10,8),new THREE.MeshBasicMaterial({color:0xffd060}),[q*.82,.78,1.45]))}
 const fangs=[];for(const q of[-1,1]){const f=mk(new THREE.ConeGeometry(.2,1.5,6),bone,[q*.62,-.55,3.35],null,[PI,0,0]);head.add(f);fangs.push(f);for(const k of[.25,.45])head.add(mk(new THREE.ConeGeometry(.09,.55,5),bone,[q*k*1.7,-.3,2.7+k],null,[PI,0,0]))}
 const jaw=new THREE.Group();jaw.position.set(0,-.25,-.2);head.add(jaw);jaw.add(mk(new THREE.BoxGeometry(1.8,.5,3.4),hm,[0,-.2,2.1],null,[-.05,0,0]));for(const q of[-1,1])jaw.add(mk(new THREE.ConeGeometry(.13,.7,5),bone,[q*.7,.2,3.4],null,[0,0,0]));
 const throat=mk(new THREE.SphereGeometry(.85,14,10),new THREE.MeshBasicMaterial({color:0xffb040,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}),[0,-.15,1.4],[1,.6,1.6]);throat.castShadow=false;head.add(throat);
 const lamp=new THREE.PointLight(0xff6020,0,38,1.5);lamp.position.set(0,.5,2);head.add(lamp);
 // ---- the pillars of the grove, the vein that leads there, the door, the fang
 const colG=new THREE.CylinderGeometry(1,1.12,1,6);colG.translate(0,.5,0);const colM=new THREE.MeshStandardMaterial({color:0x2b2a2e,roughness:.9,flatShading:true});
 let marks=[],cols=[],shards=[],pools=[],globs=[],built=false,vein=null,door=null,fangO=null,letter=null;
 function pillar(x,z,h=rnd(9,13)){const g=H(x,z),o=new THREE.Mesh(colG,colM);o.scale.set(1.5,h+4,1.5);o.position.set(x,g-4,z);o.rotation.y=rnd(0,1);o.castShadow=o.receiveShadow=true;scene.add(o);const c={o,x,z,r:1.6,up:1};cols.push(c);return c}
 function ribbon(pts,w,col){const n=pts.length,P=new Float32Array(n*2*3),I=[];for(let i=0;i<n;i++){const a=pts[max(0,i-1)],b=pts[min(n-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz)||1,nx=-dz/l*w*(.6+.4*sin(i*.7)),nz=dx/l*w*(.6+.4*sin(i*.7));for(let s=0;s<2;s++){const q=s?1:-1,x=pts[i][0]+nx*q,z=pts[i][1]+nz*q;P.set([x,H(x,z)+.12,z],(i*2+s)*3)}if(i<n-1)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setIndex(I);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));scene.add(m);return m}
 function build(){if(built)return;built=true;where();
  // red veins from the rim down to the grove, with a few side cracks
  const V2=new THREE.Group();const main=[];for(let i=0;i<=90;i++){const k=i/90,x=RIM[0]+(GR[0]-RIM[0])*k,z=RIM[1]+(GR[1]-RIM[1])*k,w=sin(k*PI*5.3)*6*sin(k*PI);main.push([x-UZ*w,z+UX*w])}V2.add(ribbon(main,.55,0xff4a12));
  for(let j=0;j<7;j++){const s=main[8+j*11],a=rnd(-1.4,1.4),L=rnd(12,26),br=[];for(let i=0;i<=14;i++){const k=i/14;br.push([s[0]+(UX*cos(a)-UZ*sin(a))*L*k+sin(k*7+j)*1.2,s[1]+(UZ*cos(a)+UX*sin(a))*L*k+cos(k*6+j)*1.2])}V2.add(ribbon(br,.28,0xff3a0a))}vein=V2;
  // six pillars round the grove, the door's side left free
  for(let i=0;i<7;i++){const a=Math.atan2(-UX,-UZ)+.9+i*(2*PI-1.8)/6;pillar(GR[0]+sin(a)*rnd(13,17),GR[1]+cos(a)*rnd(13,17))}
  // the last door: a basalt face with an iron door in it, a fang-shaped keyhole glowing
  const d=new THREE.Group(),f=Math.atan2(UX,UZ),g0=H(...DR);d.position.set(DR[0],g0,DR[1]);d.rotation.y=f;scene.add(d);
  const rock=new THREE.MeshStandardMaterial({color:0x26221f,roughness:1,flatShading:true});for(let i=0;i<9;i++){const o=new THREE.Mesh(new THREE.DodecahedronGeometry(rnd(3,5),0),rock);o.position.set(rnd(-8,8),rnd(1,7),rnd(-5,-2));o.castShadow=o.receiveShadow=true;d.add(o)}
  for(const q of[-1,1])d.add(mk(new THREE.BoxGeometry(1.3,7,1.3),colM,[q*2.6,3.5,0]));d.add(mk(new THREE.BoxGeometry(6.8,1.2,1.6),colM,[0,7.4,0]));
  const slab=mk(new THREE.BoxGeometry(4,6.2,.5),new THREE.MeshStandardMaterial({color:0x3a3230,roughness:.5,metalness:.6}),[0,3.1,0]);d.add(slab);const key=mk(new THREE.ConeGeometry(.22,1.1,5),new THREE.MeshBasicMaterial({color:0xff7a2a}),[0,3.2,.27],null,[PI,0,0]);slab.add(key);key.position.set(0,.1,.27);
  const nook=mk(new THREE.BoxGeometry(3.8,6,3),new THREE.MeshBasicMaterial({color:0x0a0606}),[0,3.05,-1.6]);d.add(nook);const st=mk(new THREE.BoxGeometry(1.2,.9,.9),colM,[0,.45,-2.2]);d.add(st);
  letter=mk(new THREE.PlaneGeometry(.6,.8),new THREE.MeshBasicMaterial({color:0xe8dcc0,side:THREE.DoubleSide}),[0,.92,-2.2],null,[-PI/2,0,.3]);d.add(letter);const glow=new THREE.PointLight(0xffb060,0,9,1.6);glow.position.set(0,2,-1.6);d.add(glow);
  door={g:d,slab,key,glow,open:S.letter?1:0,t:0};slab.position.y=3.1-6.5*door.open;
  fangO=mk(new THREE.ConeGeometry(.26,1.9,6),bone,[0,0,0]);fangO.visible=false;scene.add(fangO)}
 // ---- hurting the king
 const hitKing=(n,x,q,up=7,push=.3)=>{if(!X.kingUp()||S.dash>0||S.cine)return false;S.hp-=n*X.DF().d;X.hurt();S.shake=max(S.shake,.8);X.thud(1,40);const f=Math.atan2(hero.position.x-x,hero.position.z-q);S.vy=up;S.air=true;S.airT=0;S.dash=push;S.dashAll=push;S.dashDir=f;S.dashHit=S.dashHit||new Set();return true};
 const burst=(x,z,n=1)=>{const y=H(x,z),p=V(x,y+.5,z);FX.sparks(p,Math.round(30*n),[3.6,1.2,.25],10*n,.16,1);for(let i=0;i<10*n;i++){const a=rnd(0,6.28);fx.push({o:X.puff(V(x+sin(a)*rnd(0,3),y+rnd(.3,1.5),z+cos(a)*rnd(0,3)),i%3?0x2a2422:0x5a4a40,rnd(1.2,2.6),.6),t:rnd(.8,1.6),s:2,mat:1,v:V(sin(a)*2.4,rnd(1,4),cos(a)*2.4)})}const d=p.distanceTo(hero.position);S.shake=max(S.shake,cl(1-d/60,0,.8));X.thud(.9*cl(1.2-d/80),36);X.sfx('cannon',.35*cl(1.2-d/90),.45,.1)};
 const poolG=new THREE.CircleGeometry(1,22);poolG.rotateX(-PI/2);
 function pool(x,z,r=3.4,T=7){const o=new THREE.Mesh(poolG,new THREE.MeshBasicMaterial({color:0xff5a14,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));o.position.set(x,H(x,z)+.15,z);o.scale.setScalar(r);scene.add(o);pools.push({o,x,z,r,t:T,T})}
 // ---- state
 let st='sleep',t=0,z=null,ended=false,stage=0,lp=null,a=null,cdHit=0,cdBody=0,cdPool=0,lunges=0,quiet=0,deadT=0,story=0;const P=[];for(let i=0;i<N;i++)P.push(V());const hp_=V(),hv=V(0,0,1),lk=V(0,0,1),dm=new THREE.Object3D(),tmp=V();
 const place=(x,y,q)=>{hp_.set(x,y,q)};
 function lay(x,z,a0){const y=H(x,z)-8;for(let i=0;i<N;i++)P[i].set(x-sin(a0)*i*SP*.3,y-i*.4,z-cos(a0)*i*SP*.3);hp_.set(x,y,z)}
 function start(at){if(st!=='sleep'||ended)return;build();z=X.foe('serp',hero.position.x,hero.position.z,{now:1,keep:11});z.g.visible=false;z.bar.visible=false;z.hp=z.max;stage=0;
  const h=hero.position,ax=h.x-C[0],az=h.z-C[1],l=hypot(ax,az)||1;const sx=at==='grove'?GR[0]-UX*4:h.x-ax/l*26,sz=at==='grove'?GR[1]-UZ*4:h.z-az/l*26;lay(sx,sz,Math.atan2(ax,az));G.visible=true;U.uCool.value=-.1;U.uHot.value=1;
  st='quake';t=0;S.serpOn=1;S.bossOn=1;a={x:sx,z:sz,at};X.banner('Земля горит');X.sfx('roar',.5,.35,.3)}
 function stop(){G.visible=false;st='sleep';S.serpOn=0;S.bossOn=0;if(z){const i=X.zombies.indexOf(z);if(i>=0)X.zombies.splice(i,1);scene.remove(z.g);z.own.forEach(m=>m.dispose());z=null}for(const p of pools)scene.remove(p.o);pools=[];for(const g of globs){scene.remove(g.o);g.m&&(g.m.visible=false)}globs=[];lamp.intensity=0}
 // a leap out of the mountain and back into it
 function leap(ax,az,bx,bz,T,hi){lp={ax,az,bx,bz,T,t:0,hi,out:0,inn:0};st='leap';t=0}
 function nextLeap(){const h=hero.position,p=hp_,lead=.9,tx=h.x+(S.vx||0)*lead,tz=h.z+(S.vz||0)*lead,dx=tx-p.x,dz=tz-p.z,d=hypot(dx,dz)||1,o=4;leap(p.x,p.z,tx+dx/d*o,tz+dz/d*o,cl(d/16,1.5,2.6),cl(8+d*.18,9,16))}
 // under the ground towards a place behind the king, the earth swelling over it
 function burrow(){const h=hero.position,f=Math.atan2(h.x-GR[0],h.z-GR[1])+rnd(-.8,.8),r=rnd(20,28);a={x:h.x+sin(f)*r,z:h.z+cos(f)*r};st='under';t=0}
 const rear=()=>{st='rear';t=0;X.sfx('wraith',.55,.45,.2);X.sfx('roar',.35,1.6,.2)};
 function crash(c){c.up=0;st='stun';t=0;stage++;const p=hp_;burst(c.x,c.z,1.6);X.sfx('door',.9,.4,.1);X.sfx('roar',.9,.5,.1);X.flashAt&&X.flashAt(V(c.x,H(c.x,c.z)+4,c.z),50,0xff7a2a);S.shake=1;
  for(let i=0;i<9;i++){const o=new THREE.Mesh(new THREE.DodecahedronGeometry(rnd(.7,1.4),0),colM);o.position.set(c.x+rnd(-1,1),H(c.x,c.z)+rnd(2,9),c.z+rnd(-1,1));o.castShadow=true;scene.add(o);shards.push({o,v:V(rnd(-6,6),rnd(4,10),rnd(-6,6)),w:V(rnd(-5,5),rnd(-5,5),rnd(-5,5)),t:4})}
  c.o.scale.y=rnd(2.5,4);X.banner(stage<3?'Змей разбил голову о камень! Бей':'Змей оглушён в последний раз');if(stage===1)X.talk('Он ослеп от удара, князь! Бейте по голове, пока он не поднялся.')}
 function stand(){// when the grove runs out of pillars, the lava under it cools into new ones
  const up=cols.filter(c=>c.up);if(up.length>=2)return;for(let i=0;i<3;i++){const an=rnd(0,6.28),c=pillar(GR[0]+sin(an)*rnd(8,15),GR[1]+cos(an)*rnd(8,15));c.rise=0;c.o.scale.y=.1;burst(c.x,c.z,.6)}X.banner('Лава застывает новыми столбами')}
 // ---- the hits it takes: only on the stunned head, and never more than a third of its life per stun
 function hurt(n,by,q){if(st!=='stun'){if(by==='star'&&Math.random()<.4&&hp_.distanceTo(hero.position)<6){FX.sparks(hp_.clone(),10,[3,1,.3],6,.1,.4);X.sfx('clang',.3,.6,.05)}return 0}const floor=z.max*(1-stage/3);const m=min(n,z.hp-floor);if(m<=0)return 0;if(z.hp-m<=floor+.5){if(stage<3){z.hp=floor+1;wake(true);return 0}}FX.sparks(hp_.clone().add(V(0,1,0)),16,[3.6,1.3,.3],7,.13,.6);return m}
 function wake(full){st='dive';t=0;X.sfx('roar',.8,.45,.1);if(full)X.banner('Змей поднимается');a={x:hp_.x,z:hp_.z}}
 function step(dt,D,q){if(q){q.g.visible=false;q.bar.visible=false;q.g.position.copy(hp_);q.g.position.y=st==='stun'?H(hp_.x,hp_.z):hp_.y-40;q.g.scale.setScalar(st==='stun'?3.2:.5)}}
 // ---- every frame
 function tick(dt){U.uT.value+=dt;if(!S.isle)return;where();const h=hero.position;if(!built&&S.deed>=40&&hypot(h.x-GR[0],h.z-GR[1])<520)build();
  if(vein)vein.children.forEach((m,i)=>m.material.opacity=.55+.35*sin(U.uT.value*2.2+i));
  if(door){const k=door.open;door.slab.position.y=3.1-6.5*k;door.glow.intensity=k*8;door.key.material.color.setHex(S.fang&&!k?0xffc060:0xff5a1a);letter.visible=!S.letter}
  if(fangO){fangO.visible=!!S.serpDead&&!S.fang;if(fangO.visible){const f=S.fangAt||GR;fangO.position.set(f[0],H(f[0],f[1])+.9+.2*sin(U.uT.value*2),f[1]);fangO.rotation.set(.4,U.uT.value*1.4,PI)}}
  if(door&&door.t>0){door.t+=dt;door.open=sm(door.t/2.4);if(Math.random()<dt*20)fx.push({o:X.puff(V(DR[0]+rnd(-2,2),H(...DR)+rnd(.2,1),DR[1]+rnd(-.5,.5)),0x6a5a4a,rnd(.6,1.2),.5),t:rnd(.6,1.2),s:1,mat:1,v:V(rnd(-1,1),rnd(.3,1),rnd(-1,1))});if(door.t>2.4&&!story){story=1;door.t=0;X.thud(.8,40);readLetter()}}
  for(let i=shards.length-1;i>=0;i--){const s=shards[i];s.t-=dt;s.v.y-=20*dt;s.o.position.addScaledVector(s.v,dt);s.o.rotation.x+=s.w.x*dt;s.o.rotation.y+=s.w.y*dt;const g=H(s.o.position.x,s.o.position.z);if(s.o.position.y<g+.4){s.o.position.y=g+.4;s.v.multiplyScalar(.3);s.v.y=abs(s.v.y)}if(s.t<0){scene.remove(s.o);shards.splice(i,1)}}
  for(const c of cols){if(c.rise!==undefined&&c.rise<1){c.rise=min(1,c.rise+dt*.6);c.o.scale.y=.1+(11+4)*sm(c.rise)}if(!c.up&&c.o.scale.y>2.5)c.o.scale.y=max(2.5,c.o.scale.y-dt*8)}
  for(let i=pools.length-1;i>=0;i--){const p=pools[i];p.t-=dt;const k=p.t/p.T;p.o.material.opacity=.95*cl(k*2);p.o.material.color.setRGB(1,.25+.25*k,.06*k);if(p.t<=0){scene.remove(p.o);pools.splice(i,1);continue}if(k>.25&&hypot(h.x-p.x,h.z-p.z)<p.r*.9&&h.y-H(p.x,p.z)<1&&X.kingUp()&&S.dash<=0){S.hp-=16*dt*X.DF().d;if((cdPool-=dt)<=0){cdPool=.45;X.hurt();FX.sparks(V(h.x,h.y+.2,h.z),8,[3,1,.2],4,.1,.4)}}}
  for(let i=globs.length-1;i>=0;i--){const g=globs[i];g.t+=dt;const k=min(1,g.t/g.T);g.o.position.lerpVectors(g.a,g.b,k);g.o.position.y+=sin(k*PI)*g.hi;if(g.m){g.m.t=g.T-g.t}if(Math.random()<dt*30)FX.sparks(g.o.position.clone(),1,[3,1,.2],1,.12,.5);if(k>=1){scene.remove(g.o);if(g.m)g.m.visible=false;globs.splice(i,1);burst(g.b.x,g.b.z,.7);pool(g.b.x,g.b.z,3.2,6);if(hypot(h.x-g.b.x,h.z-g.b.z)<3.4&&h.y-g.b.y<2.5)hitKing(22,g.b.x,g.b.z,6,.25)}}
  if(st==='sleep'){if(!ended&&S.deed===40&&!S.serpDead&&!S.ev&&!S.cine&&!S.bossOn){if(hypot(h.x-RIM[0],h.z-RIM[1])<46||hypot(h.x-C[0],h.z-C[1])<130)start('rim');else if(hypot(h.x-GR[0],h.z-GR[1])<42)start('grove')}return}
  if(st==='dead'){deadStep(dt);return}
  if(hypot(h.x-GR[0],h.z-GR[1])>330&&hypot(h.x-C[0],h.z-C[1])>260||S.down>0&&S.hp<=0){X.banner('Змей ушёл в гору');stop();return}
  if(z&&z.dead){die();return}
  if(!z||!X.zombies.includes(z)){stop();return}
  t+=dt;cdHit-=dt;cdBody-=dt;const inGrove=hypot(h.x-GR[0],h.z-GR[1])<30;
  // ---- the head moves by the state
  if(st==='quake'){const k=t/2.2;S.shake=max(S.shake,.5*k);if(Math.random()<dt*30){const an=rnd(0,6.28),r=rnd(0,7);fx.push({o:X.puff(V(a.x+sin(an)*r,H(a.x,a.z)+.4,a.z+cos(an)*r),0x3a2a22,rnd(.8,1.8),.6),t:rnd(.6,1.2),s:1.6,mat:1,v:V(0,rnd(1,3),0)});FX.sparks(V(a.x+sin(an)*r,H(a.x,a.z)+.3,a.z+cos(an)*r),2,[3,1,.2],5,.12,.5)}
   if(t>2.2){burst(a.x,a.z,2);pool(a.x,a.z,5,9);X.sfx('roar',1,.42,.1);X.banner('Огненный змей');st='tower';t=0}}
  else if(st==='tower'){// it stands out of the slope, taller than a tower, and looks at the king
   const g=H(a.x,a.z),k=sm(t/1.6);place(a.x+sin(t*1.3)*1.5,g-8+k*30,a.z+cos(t*1.1)*1.5);jaw.rotation.x=t>1.6&&t<3.2?.75:.15;if(t>1.7&&t<1.75)X.sfx('roar',1,.5,.05);
   if(t>3.6){if(!S.serpTold){S.serpTold=1;X.talk(a.at==='grove'?'Змей! Князь, к столбам: он бьётся головой о камень, если промахнётся.':'Огненный змей! Он стережёт последнюю дверь. Бегите вниз по красным жилам, к базальтовым столбам!','Не стойте там, где он ныряет: земля под ним горит.')}if(a.at==='grove')circle0();else nextLeap()}}
  else if(st==='leap'){const L=lp;L.t+=dt;const u=min(1,L.t/L.T),x=L.ax+(L.bx-L.ax)*u,q=L.az+(L.bz-L.az)*u,y=H(x,q)+(-7+(L.hi+7)*sin(PI*u));place(x,y,q);jaw.rotation.x=u>.3&&u<.8?.7:.2;
   if(!L.out&&y>H(x,q)){L.out=1;burst(x,q,1.1);pool(x,q,3.6,7)}if(L.out&&!L.inn&&u>.5&&y<H(x,q)){L.inn=1;burst(x,q,1.3);pool(x,q,3.8,7)}
   if(u>.6&&cdHit<=0&&hp_.distanceTo(tmp.set(h.x,h.y+1,h.z))<4.2){cdHit=1.2;hitKing(26,x,q,9,.35);X.sfx('roar',.6,.8,.1)}
   if(u>=1){if(inGrove)circle0();else if(++quiet%3===0)burrow();else nextLeap()}}
  else if(st==='under'){const dx=a.x-hp_.x,dz=a.z-hp_.z,d=hypot(dx,dz),s=min(d,24*dt);if(d>.5){hp_.x+=dx/d*s;hp_.z+=dz/d*s}hp_.y=H(hp_.x,hp_.z)-6;
   if(Math.random()<dt*24){const r=rnd(0,1.6),an=rnd(0,6.28);fx.push({o:X.puff(V(hp_.x+sin(an)*r,H(hp_.x,hp_.z)+.3,hp_.z+cos(an)*r),0x4a3a30,rnd(.6,1.3),.55),t:rnd(.5,1),s:1.2,mat:1,v:V(0,rnd(1,2.6),0)});if(Math.random()<.4)FX.sparks(V(hp_.x,H(hp_.x,hp_.z)+.2,hp_.z),2,[3,1,.2],4,.1,.4)}
   S.shake=max(S.shake,cl(.4-hypot(h.x-hp_.x,h.z-hp_.z)/80,0,.3));if(d<1||t>3){if(inGrove)circle0();else nextLeap()}}
  else if(st==='circle'){a.an+=dt*.55*a.dir;const r=24+3*sin(t*.7),x=GR[0]+sin(a.an)*r,q=GR[1]+cos(a.an)*r;place(x,H(x,q)+1.6+2.2*sin(t*2.3),q);jaw.rotation.x=.2;
   if(!inGrove&&t>2){nextLeap();return}if(t>a.wait){if(lunges>=2&&Math.random()<.5){lunges=0;spit()}else rear()}}
  else if(st==='rear'){const g=H(hp_.x,hp_.z);hp_.y+=(g+9-hp_.y)*min(1,dt*3);jaw.rotation.x=.25+.65*sm(t/1.2);U.uHot.value=1+1.2*sm(t/1.3);if(Math.random()<dt*20)FX.sparks(hp_.clone().add(hv.clone().multiplyScalar(2.6)),2,[3.4,1.2,.2],3,.1,.4);
   if(t>1.35){U.uHot.value=1;const dx=h.x-hp_.x,dz=h.z-hp_.z,d=hypot(dx,dz)||1;a={dx:dx/d,dz:dz/d,go:0,max:min(62,d+16)};st='lunge';t=0;lunges++;X.sfx('roar',.9,.7,.05);X.sfx('wraith',.5,.9,.1)}}
  else if(st==='lunge'){const s=36*dt;a.go+=s;hp_.x+=a.dx*s;hp_.z+=a.dz*s;const g=H(hp_.x,hp_.z);hp_.y+=(g+1.8-hp_.y)*min(1,dt*9);jaw.rotation.x=.85;if(Math.random()<dt*40)fx.push({o:X.puff(V(hp_.x+rnd(-1,1),g+.3,hp_.z+rnd(-1,1)),0x3a2a22,rnd(.7,1.4),.5),t:.8,s:1.5,mat:1,v:V(rnd(-2,2),rnd(.5,2),rnd(-2,2))});
   if(cdHit<=0&&hypot(h.x-hp_.x,h.z-hp_.z)<3.4&&h.y-g<3.2){cdHit=1.5;hitKing(34,hp_.x-a.dx*3,hp_.z-a.dz*3,10,.45)}
   for(const c of cols)if(c.up&&(c.rise===undefined||c.rise>=1)&&hypot(c.x-hp_.x,c.z-hp_.z)<c.r+1.9){crash(c);return}
   if(a.go>=a.max){st='dive';t=0;a={x:hp_.x,z:hp_.z}}}
  else if(st==='stun'){const g=H(hp_.x,hp_.z);hp_.y+=(g+1.1-hp_.y)*min(1,dt*6);jaw.rotation.x=.35+.08*sin(t*3);U.uHot.value=.45+.15*sin(t*5);if(Math.random()<dt*14)fx.push({o:X.puff(V(hp_.x+rnd(-2,2),g+rnd(1,2.5),hp_.z+rnd(-2,2)),0xbab0a8,rnd(.6,1.2),.45),t:rnd(.8,1.5),s:1.4,mat:1,v:V(0,rnd(1,2),0)});if(t>6.5){U.uHot.value=1;wake(true)}}
  else if(st==='dive'){hp_.y-=dt*9;jaw.rotation.x=.3;if(t<.05){burst(hp_.x,hp_.z,1);pool(hp_.x,hp_.z,3.6,7)}if(hp_.y<H(hp_.x,hp_.z)-6){stand();if(inGrove)circle0();else burrow()}}
  else if(st==='spitT'){jaw.rotation.x=.3+.6*sm(t/.5);const g=H(hp_.x,hp_.z);hp_.y+=(g+12-hp_.y)*min(1,dt*2.5);if(t>.7&&a.n<3&&t>.7+a.n*.45){a.n++;glob()}if(t>2.4)circle0()}
  // ---- the body follows the head like a rope
  hv.subVectors(hp_,P[0]);if(hv.lengthSq()>1e-4)hv.normalize();else hv.set(sin(a&&a.an||0),0,cos(a&&a.an||0));P[0].copy(hp_);for(let i=1;i<N;i++){tmp.subVectors(P[i],P[i-1]);const l=tmp.length();if(l>SP)P[i].copy(P[i-1]).addScaledVector(tmp,SP/l)}
  for(let i=0;i<N;i++){const r=rad(i);dm.position.copy(P[i]);dm.lookAt(i?P[i-1]:tmp.copy(P[0]).add(hv));dm.scale.set(r,r*.9,r*1.15);dm.updateMatrix();body.setMatrixAt(i,dm.matrix)}body.instanceMatrix.needsUpdate=true;
  for(let j=0;j<SPN;j++){const i=j*2+1,r=rad(i);dm.position.copy(P[i]);dm.lookAt(P[i-1]);dm.translateY(r*.78);dm.rotateX(-.5);dm.scale.setScalar(r*.55);dm.updateMatrix();spikes.setMatrixAt(j,dm.matrix)}spikes.instanceMatrix.needsUpdate=true;
  head.position.copy(hp_);if(st==='stun'){head.rotation.set(0,head.rotation.y,0);head.rotateZ(.5)}else{if(st==='rear'||st==='tower'||st==='spitT')lk.set(h.x-hp_.x,(h.y+1.5-hp_.y)*.5,h.z-hp_.z).normalize();else lk.copy(hv);head.lookAt(tmp.copy(hp_).add(lk))}head.scale.setScalar(1.6);
  lamp.intensity=(st==="stun"?5:13)*U.uHot.value;throat.material.opacity=.35+.6*jaw.rotation.x;
  // the hot body hurts too, where it lies above ground
  if(cdBody<=0)for(let i=3;i<N;i+=2){const p=P[i],g=H(p.x,p.z);if(p.y>g-.5&&hypot(h.x-p.x,h.z-p.z)<rad(i)+.9&&abs(h.y+1-p.y)<rad(i)+1.2){cdBody=1;hitKing(10,p.x,p.z,5,.2);break}}
  // where the body breaks the surface, the ground spits
  if(Math.random()<dt*10){const i=1+Math.floor(Math.random()*(N-2)),p=P[i],q=P[i+1],g1=H(p.x,p.z),g2=H(q.x,q.z);if((p.y-g1)*(q.y-g2)<0){FX.sparks(V(p.x,g1+.3,p.z),3,[3,1,.2],5,.1,.5);fx.push({o:X.puff(V(p.x,g1+.5,p.z),0x3a2c24,rnd(.8,1.5),.5),t:1,s:1.4,mat:1,v:V(0,rnd(1,2.5),0)})}}}
 function circle0(){st='circle';t=0;a={an:Math.atan2(hp_.x-GR[0],hp_.z-GR[1]),dir:Math.random()<.5?1:-1,wait:rnd(2.4,4)}}
 // three blobs of lava spat high over the king, their shadows on the ground before them
 function spit(){st='spitT';t=0;a={n:0};X.sfx('roar',.6,1.1,.1)}
 const globG=new THREE.IcosahedronGeometry(.9,1),globM=new THREE.MeshBasicMaterial({color:0xffa040});
 function glob(){const h=hero.position,o=new THREE.Mesh(globG,globM);const s=head.localToWorld(V(0,0,3));o.position.copy(s);scene.add(o);const tx=h.x+(S.vx||0)*1+rnd(-3,3),tz=h.z+(S.vz||0)*1+rnd(-3,3);let m=marks.find(q=>!q.visible);if(!m){m=X.Z.disc(3,0,0x000000,'shadow');marks.push(m)}m.position.set(tx,H(tx,tz),tz);m.scale.setScalar(3.2);m.T=1.5;m.t=1.5;m.visible=true;globs.push({o,a:s,b:V(tx,H(tx,tz)+.3,tz),t:0,T:1.5,hi:12,m});X.sfx('cannon',.25,1.5,.1)}
 // ---- its end: it thrashes, rises a last time, falls, and cools to stone from the head back
 function die(){st='dead';deadT=0;S.serpOn=0;S.bossOn=0;if(z){const i=X.zombies.indexOf(z);z=null}X.sfx('roar',1,.4,.05);X.banner('Огненный змей повержен');S.shake=1}
 function deadStep(dt){deadT+=dt;const g=H(hp_.x,hp_.z),k=deadT;
  if(k<1.6){hp_.y+=(g+14-hp_.y)*min(1,dt*2.2);hp_.x+=sin(k*9)*dt*3;jaw.rotation.x=.9}else if(k<2.3){hp_.y+=(g+.6-hp_.y)*min(1,dt*9);if(!S.serpFell){S.serpFell=1;burst(hp_.x,hp_.z,2.4);X.flashAt&&X.flashAt(V(hp_.x,g+3,hp_.z),70,0xff6a20)}}else{hp_.y=g+.6;jaw.rotation.x=max(.05,jaw.rotation.x-dt*.3)}
  U.uCool.value=-.1+1.25*sm((k-2.3)/4.5);if(k>2.3&&Math.random()<dt*18){const i=Math.floor(cl(U.uCool.value,0,.999)*(N-1)),p=P[i];fx.push({o:X.puff(V(p.x+rnd(-1,1),p.y+rad(i),p.z+rnd(-1,1)),0xcfc8c0,rnd(.8,1.6),.5),t:rnd(1,2),s:1.6,mat:1,v:V(0,rnd(1.5,3),0)});X.sfx&&Math.random()<.1&&X.sfx('clang',.2,.4,.1)}
  head.position.copy(hp_);lamp.intensity=max(0,18*(1-k/5));throat.material.opacity=max(0,.8-k*.15);
  if(k>2.3&&!S.fangAt){S.fangAt=[hp_.x+hv.x*3,hp_.z+hv.z*3];fangs[0].visible=false;FX.sparks(V(S.fangAt[0],g+1,S.fangAt[1]),30,[3,1.3,.4],6,.12,.8);X.sfx('clang',.6,.7,.05)}
  if(k>7&&!ended){ended=true;S.serpDead=1;S.serpFell=0;X.save();X.quest&&X.quest();X.talk('Он стал камнем, князь. Весь, от головы до хвоста.','Один клык у него откололся и светится. Это ключ: возьмите его, дверь у столбов ждёт.')}}
 function readLetter(){S.letter=1;X.save();X.quest&&X.quest();X.sfx('rune',.5,.6,.2);X.talk('За дверью на камне лежит письмо. Печать не сломана, почерк женский.','«Ульф, если он когда-нибудь найдёт доспехи, скажи ему: я любила его отца до того, как тьма его забрала. Сигрид».','Сигрид. Так звали вашу мать, князь. Письмо не дошло до кузнеца. Под дверью ступени ведут вниз, к отцу.')}
 // what the king can do here with K
 function near(h){if(!S.isle)return null;where();if(S.serpDead&&!S.fang){const f=S.fangAt||GR;return{x:f[0],z:f[1],r:3.6,t:'Взять клык змея',go(){S.fang=1;X.save();X.quest&&X.quest();X.sfx('rune',.6,.8,.1);X.banner('Клык-ключ');FX.sparks(V(h.x,h.y+1.3,h.z),40,[3,1.2,.3],6,.12,.9);X.talk('Клык ещё горячий. На нём старые зарубки, как бородка ключа.')}}}
  if(S.fang&&!S.letter&&door&&!door.t&&!door.open)return{x:DR[0],z:DR[1],r:5.5,t:'Открыть дверь клыком',go(){door.t=.01;story=0;X.sfx('door',1,.45,.2);S.shake=.4;X.banner('Последняя дверь')}};return null}
 function at(){where();if(S.letter)return DR;if(S.fang)return DR;if(S.serpDead)return S.fangAt||GR;if(st!=='sleep')return GR;return RIM}
 function prog(){if(S.letter)return'';if(S.fang)return'Открой клыком дверь у столбов';if(S.serpDead)return'Возьми клык змея';if(st==='sleep')return'Поднимись к кратеру: змей проснётся';if(hypot(hero.position.x-GR[0],hero.position.z-GR[1])>32)return'Беги вниз по красным жилам к базальтовым столбам';return`Заставь змея промахнуться и врезаться в столб: ${stage} из 3`}
 function load(){where();if(S.letter||S.serpDead)build()}
 return{tick,step,hurt,near,at,prog,load,clear(){stop();ended=!!S.serpDead},start,get on(){return st!=='sleep'&&st!=='dead'},get z(){return z},get st(){return st},get stage(){return stage},get head(){return hp_},get grove(){where();return GR},get door(){where();return DR},get cols(){return cols},frac(){return z?z.hp/z.max:0}}}
