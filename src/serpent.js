// ===== the Fire Serpent under the volcano. It bursts out of the slope by the rim and chases the king down the red
// veins, diving through the mountain and leaping out of it. At the last door it circles a grove of basalt pillars:
// it rears, then lunges in a straight line. Lure it into a pillar and it lies stunned. Three times, and it turns to
// stone, from the tail to the head; its fang is the key to the last door, and behind the door lies the letter Sigrid never sent.
import * as THREE from 'three';
import {rockTex,rockN} from './world.js';import {Lamp} from './lamps.js';
import {makeSerpBody,join,N,SP,thick} from './serpbody.js';import {makeSpine,restLine,KN,KT} from './serpmoves.js';import {tk} from './finish.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},rnd=(a,b)=>a+Math.random()*(b-a),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),{sin,cos,hypot,PI,min,max,abs}=Math;
const C=[-300,770];
export function makeSerpent(X){const {S,hero,scene,FX,fx,ISL}=X,H=(x,z)=>ISL.H(x,z);
 let BD=null,U=null;const LEN=6.4;// the skin is made when he is first needed; LEN from the nape to the nose
 // where things are: the rim, the grove of pillars on the gentle shoulder below it, the last door uphill of the grove
 let RIM=null,GR=null,DR=null,UX=0,UZ=0;function where(){if(GR)return;const p=ISL.placeOf('rim');RIM=[-p.e,p.n];const dx=RIM[0]-C[0],dz=RIM[1]-C[1],l=hypot(dx,dz);UX=dx/l;UZ=dz/l;GR=[C[0]+UX*315,C[1]+UZ*315];DR=[GR[0]-UX*25,GR[1]-UZ*25]}
 const bone=new THREE.MeshStandardMaterial({color:0xd8c8a8,roughness:.6,emissive:0x4a1a04}),mk=(g,m,p,s,r)=>{const o=new THREE.Mesh(g,m);o.position.set(...p);if(s)o.scale.set(...s);if(r)o.rotation.set(...r);o.castShadow=true;return o};
 // ---- the pillars of the grove, the vein that leads there, the door, the fang
 const colG=join([[0,0,1,.46],[.74,.05,.86,.42],[.35,.68,.93,.42],[-.40,.66,.78,.42],[-.76,.02,.90,.42],[-.38,-.66,.97,.42],[.40,-.66,.70,.42]].map(([x,z,h,r])=>{const g=new THREE.CylinderGeometry(r,r*1.05,h,6);g.translate(x,h/2,z);return g}));const colM=new THREE.MeshStandardMaterial({color:0x68666c,map:rockTex,normalMap:rockN,roughness:.95,flatShading:true});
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
  const rock=new THREE.MeshStandardMaterial({color:0x5c524a,map:rockTex,normalMap:rockN,roughness:1,flatShading:true});for(let i=0;i<9;i++){const o=new THREE.Mesh(new THREE.DodecahedronGeometry(rnd(3,5),0),rock);o.position.set(rnd(-8,8),rnd(1,7),rnd(-5,-2));o.castShadow=o.receiveShadow=true;d.add(o)}
  for(const q of[-1,1])d.add(mk(new THREE.BoxGeometry(1.3,7,1.3),colM,[q*2.6,3.5,0]));d.add(mk(new THREE.BoxGeometry(6.8,1.2,1.6),colM,[0,7.4,0]));
  const slab=mk(new THREE.BoxGeometry(4,6.2,.5),new THREE.MeshStandardMaterial({color:0x3a3230,roughness:.5,metalness:.6}),[0,3.1,0]);d.add(slab);const key=mk(new THREE.ConeGeometry(.22,1.1,5),new THREE.MeshBasicMaterial({color:0xff7a2a}),[0,3.2,.27],null,[PI,0,0]);slab.add(key);key.position.set(0,.1,.27);
  const nook=mk(new THREE.BoxGeometry(3.8,6,3),new THREE.MeshBasicMaterial({color:0x0a0606}),[0,3.05,-1.6]);d.add(nook);const st=mk(new THREE.BoxGeometry(1.2,.9,.9),colM,[0,.45,-2.2]);d.add(st);
  letter=mk(new THREE.PlaneGeometry(.6,.8),new THREE.MeshBasicMaterial({color:0xe8dcc0,side:THREE.DoubleSide}),[0,.92,-2.2],null,[-PI/2,0,.3]);d.add(letter);const glow=new Lamp(0xffb060,0,9,1.6);glow.position.set(0,2,-1.6);d.add(glow);
  door={g:d,slab,key,glow,open:S.letter?1:0,t:0};slab.position.y=3.1-6.5*door.open;
  fangO=mk(new THREE.ConeGeometry(.26,1.9,6),bone,[0,0,0]);fangO.visible=false;scene.add(fangO)}
 // ---- hurting the king
 const hitKing=(n,x,q,up=7,push=.3)=>{if(!X.kingUp()||S.dash>0||S.cine)return false;S.hp-=n*X.DF().d;X.hurt();S.shake=max(S.shake,.8);X.thud(1,40);const f=Math.atan2(hero.position.x-x,hero.position.z-q);S.vy=up;S.air=true;S.airT=0;S.dash=push;S.dashAll=push;S.dashDir=f;S.dashHit=S.dashHit||new Set();return true};
 const burst=(x,z,n=1)=>{const y=H(x,z),p=V(x,y+.5,z);FX.sparks(p,Math.round(30*n),[3.6,1.2,.25],10*n,.16,1);for(let i=0;i<10*n;i++){const a=rnd(0,6.28);fx.push({o:X.puff(V(x+sin(a)*rnd(0,3),y+rnd(.3,1.5),z+cos(a)*rnd(0,3)),i%3?0x2a2422:0x5a4a40,rnd(1.2,2.6),.6),t:rnd(.8,1.6),s:2,mat:1,v:V(sin(a)*2.4,rnd(1,4),cos(a)*2.4)})}const d=p.distanceTo(hero.position);S.shake=max(S.shake,cl(1-d/60,0,.8));X.thud(.9*cl(1.2-d/80),36);X.sfx('cannon',.35*cl(1.2-d/90),.45,.1)};
 // a pool of lava: a skin of dark plates that drift, fire between them, a ragged rim
 const poolG=new THREE.CircleGeometry(1,26);poolG.rotateX(-PI/2);let poolT=null;const poolTex=()=>{if(poolT)return poolT;const W=192,c=document.createElement('canvas');c.width=c.height=W;const g=c.getContext('2d'),d=g.createImageData(W,W),q=[];for(let i=0;i<34;i++)q.push([rnd(0,W),rnd(0,W),rnd(.55,1.2)]);for(let y=0;y<W;y++)for(let x=0;x<W;x++){let m=1e9,n=1e9,w=1;for(const p of q){const e=hypot(x-p[0],y-p[1])*p[2];if(e<m){n=m;m=e;w=p[2]}else if(e<n)n=e}const r=hypot(x-W/2,y-W/2)/(W/2),an=Math.atan2(y-W/2,x-W/2),rim=.80+.09*sin(an*3+1)+.06*sin(an*7+2)+.04*sin(an*13),k=cl(1-(n-m)/7),hot=cl(k*k*1.15+cl(.5-r)*.9*w),o=(y*W+x)*4,al=cl((rim-r)*9),edge=cl(1-(rim-r)*7)*al;d.data[o]=255*cl(.10+hot*1.1+edge*.5);d.data[o+1]=255*cl(.035+hot*hot*.62+edge*.12);d.data[o+2]=255*cl(.02+hot*hot*hot*.18);d.data[o+3]=255*al}g.putImageData(d,0,0);poolT=new THREE.CanvasTexture(c);poolT.colorSpace=THREE.SRGBColorSpace;return poolT};
 function pool(x,z,r=3.4,T=7){const o=new THREE.Mesh(poolG,new THREE.MeshBasicMaterial({map:poolTex(),transparent:true,opacity:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));o.position.set(x,H(x,z)+.15,z);o.scale.setScalar(r*1.15);o.rotation.y=rnd(0,6.28);scene.add(o);pools.push({o,x,z,r,t:T,T})}
 // ---- state. hp_ is the nape of the neck, P the line of the body, look the way the face is turned
 let st='sleep',t=0,z=null,ended=false,stage=0,a=null,lp=null,cdHit=0,cdBody=0,cdPool=0,deadT=0,story=0,now=0,last='',missed=0,since=0,quiet=0,lick=2,flinch=0,shake=0,stone=0,speed=0;
 const sp=makeSpine(H),P=sp.D,B=sp.b,hp_=V(),lk=V(0,0,1),want=V(0,0,1),tmp=V(),nose=V(),nk={p:V(),dir:V(0,0,1),up:1},dm=new THREE.Object3D(),q4=new THREE.Quaternion();
 // what the body shows: each value goes to where the state wants it
 const M={hood:0,rise:0,hot:1,mus:1,gape:.15,tongue:0,lid:0,mad:0,roll:0},A={...M};let neck=false,cracks=null,lane=null,disc=null;
 const kin=k=>cl(k),yawTo=(x,q)=>Math.atan2(hero.position.x-x,hero.position.z-q),tipOf=(o,k=LEN)=>o.copy(hp_).addScaledVector(lk,k);
 function skinOn(){if(BD)return;BD=makeSerpBody(Lamp);U=BD.U;scene.add(BD.G)}
 const roar=(v=.9,r=.5)=>{X.sfx('roar',v,r,.08);BD&&0},hiss=(v=.5,r=1.7)=>X.sfx('roar',v,r,.1);
 const mark=(x,q,r,T)=>{let m=marks.find(e=>!e.visible&&!e.L);if(!m){m=X.Z.disc(0,0);marks.push(m)}m.position.set(x,H(x,q),q);m.scale.setScalar(r);m.T=m.t=T;m.k=0;m.material.opacity=1;m.visible=true;return m};
 const strip=(x,q,ux,uz,w,L,T)=>{if(!lane)lane=X.Z.lane(0);lane.lay(x+ux*L/2,q+uz*L/2,ux,uz,w,L);lane.material.opacity=1;lane.T=lane.t=T;return lane};
 const hush=()=>{for(const m of marks)m.visible=false;if(lane)lane.visible=false};
 function start(at){if(st!=='sleep'||ended)return;build();skinOn();BD.open();z=X.foe('serp',hero.position.x,hero.position.z,{now:1,keep:11});z.g.visible=false;z.bar.visible=false;z.hp=z.max;stage=0;missed=since=quiet=0;last='';neck=false;speed=0;shake=flinch=0;
  const h=hero.position,ax=h.x-C[0],az=h.z-C[1],l=hypot(ax,az)||1,sx=at==='grove'?GR[0]-UX*4:h.x-ax/l*26,sz=at==='grove'?GR[1]-UZ*4:h.z-az/l*26;sp.reset(sx,sz,-9,Math.atan2(h.x-sx,h.z-sz));lk.set(0,1,0);hp_.set(sx,H(sx,sz)-9,sz);
  Object.assign(A,{hood:0,rise:0,hot:1,mus:1,gape:.1,tongue:0,lid:0,mad:0,roll:0});U.uStone.value=-.1;U.uWound.value=0;U.uHot.value=1;U.uWave.value=U.uGulp.value=-2;BD.G.visible=true;
  st='quake';t=0;S.serpOn=1;S.bossOn=1;a={x:sx,z:sz,at,f:0};X.banner('Земля горит');roar(.5,.35);split(sx,sz)}
 // the slope cracks open: rays of fire run out from the place where he will come up
 function split(x,q){cracks=new THREE.Group();for(let i=0;i<9;i++){const an=i/9*6.283+rnd(-.25,.25),L=rnd(9,17),b=[];for(let j=0;j<=16;j++){const k=j/16,w=sin(k*9+i)*1.1*k;b.push([x+sin(an)*L*k+cos(an)*w,q+cos(an)*L*k-sin(an)*w])}const m=ribbon(b,.42,0xff5a14);m.geometry.setDrawRange(0,0);m.n=16*6;cracks.add(m)}scene.add(cracks);cracks.t=0}
 function stop(){if(BD&&!ended)BD.G.visible=false;st='sleep';S.serpOn=0;S.bossOn=0;hush();if(cracks){scene.remove(cracks);cracks=null}if(z){const i=X.zombies.indexOf(z);if(i>=0)X.zombies.splice(i,1);scene.remove(z.g);z.own.forEach(m=>m.dispose());z=null}for(const p of pools)scene.remove(p.o);pools=[];for(const g of globs){scene.remove(g.o);g.m&&(g.m.visible=false)}globs=[]}
 // ---- the ways of moving
 const crawlOn=()=>{if(neck){sp.take();neck=false}},rearUp=()=>{if(!neck){neck=true;nk.p.copy(hp_);nk.dir.copy(lk)}};
 function leap(bx,bz,T,hi){crawlOn();if(B.raise){B.rel+=B.raise;B.raise=0;sp.soft()}lp={ax:B.x,az:B.z,r0:B.rel,bx,bz,T,t:0,hi,out:B.rel>0?1:0,inn:0};st='leap';t=0}
 function nextLeap(){const h=hero.position,l=.9,tx=h.x+(S.vx||0)*l,tz=h.z+(S.vz||0)*l,dx=tx-B.x,dz=tz-B.z,d=hypot(dx,dz)||1;leap(tx+dx/d*4,tz+dz/d*4,cl(d/16,1.5,2.6),cl(8+d*.18,9,16))}
 function burrow(next){crawlOn();const h=hero.position,f=Math.atan2(h.x-GR[0],h.z-GR[1])+rnd(-.8,.8),r=rnd(20,28);a={x:h.x+sin(f)*r,z:h.z+cos(f)*r,next};st='under';t=0}
 function circle0(w){crawlOn();const an=Math.atan2(B.x-GR[0],B.z-GR[1]),dir=Math.abs(wrap(an+1.57-B.hd))<Math.abs(wrap(an-1.57-B.hd))?1:-1;st='circle';t=0;a={an,dir,wait:w??rnd(2.2,3.6)-.35*stage}}
 function rear(quick){rearUp();st='rear';t=0;a={T:quick?.95:[1.55,1.4,1.25][min(2,stage)],lock:0,q:quick,p:V().copy(hp_)};hiss(.6,1.5);X.sfx('wraith',.5,.5,.15)}
 // what he does next: by where the hero stands and by what he has just done. He has to try the lunge again and again, that is how he is beaten
 function choose(){const h=hero.position,L=[],dT=hypot(h.x-P[KT].x,h.z-P[KT].z),dC=hypot(h.x-GR[0],h.z-GR[1]);since++;
  const behind=cols.some(c=>{if(!c.up)return 0;const x=h.x-hp_.x,q=h.z-hp_.z,l=hypot(x,q)||1,k=((c.x-hp_.x)*x+(c.z-hp_.z)*q)/l;return k>4&&k<l+15&&Math.abs((c.x-hp_.x)*q-(c.z-hp_.z)*x)/l<3});
  L.push('rear','rear');if(behind)L.push('rear','rear');if(dT<25&&dT>4&&sp.out(KT)&&sp.out(N-2))L.push('tail','tail');L.push('spit');if(stage>0){L.push('mole');if(dC<20&&!cols.some(c=>c.up&&Math.abs(hypot(c.x-h.x,c.z-h.z)-8.5)<2.6))L.push('ring','ring','ring')}if(stage>1)L.push('breath','breath');
  let n=L[Math.random()*L.length|0];if(n===last&&n!=='rear')n='rear';if(since>=(stage?3:2))n='rear';if(n==='rear')since=0;last=n;go(n)}
 function go(n){const h=hero.position;if(n==='rear')return rear();
  if(n==='tail'){rearUp();const y0=Math.atan2(P[KT+2].x-P[KT].x,P[KT+2].z-P[KT].z);st='tail';t=0;a={y0,y:yawTo(P[KT].x,P[KT].z),k:stage>0&&Math.random()<.5?'sweep':'slam',f:0,dir:Math.random()<.5?1:-1,p:V().copy(hp_)};if(a.k==='sweep'){a.d0=wrap(a.y-a.y0);a.dir=a.d0>=0?1:-1}X.sfx('clang',.35,.35,.1);hiss(.4,2);return}
  if(n==='spit'){rearUp();st='spitT';t=0;a={n:0,N:3+stage,p:V().copy(hp_)};roar(.6,1.1);return}
  if(n==='breath'){rearUp();st='breath';t=0;const y=yawTo(hp_.x,hp_.z),v=(S.vx||0)*cos(y)-(S.vz||0)*sin(y);a={y,dir:v>0?-1:1,p:V().copy(hp_),f:0,tick:0};roar(.7,.7);X.banner('Он вдыхает пламя: за столб!');return}
  if(n==='ring'){crawlOn();st='ring';t=0;a={x:h.x,z:h.z,sum:0,an:null,sq:0};hiss(.7,1.3);return}
  if(n==='mole'){wake(false,'mole')}}
 function stand(){// when the grove runs out of pillars, the lava under it cools into new ones
  const up=cols.filter(c=>c.up);if(up.length>=2)return;for(let i=0;i<3;i++){const an=rnd(0,6.28),c=pillar(GR[0]+sin(an)*rnd(8,15),GR[1]+cos(an)*rnd(8,15));c.rise=0;c.o.scale.y=.1;burst(c.x,c.z,.6)}X.banner('Лава застывает новыми столбами')}
 // ---- the hits it takes: only on the stunned head, and never more than a third of its life per stun
 function hurt(n,by,q){if(st!=='stun'){if(by==='star'&&Math.random()<.4&&hp_.distanceTo(hero.position)<6){FX.sparks(hp_.clone(),10,[3,1,.3],6,.1,.4);X.sfx('clang',.3,.6,.05)}return 0}const floor=z.max*(1-stage/3);const m=min(n,z.hp-floor);if(m<=0)return 0;if(z.hp-m<=floor+.5){if(stage<3){z.hp=floor+1;wake(true);return 0}}flinch=min(1,flinch+.6);tipOf(nose,3.4);FX.sparks(nose.clone().add(V(0,1,0)),16,[3.6,1.3,.3],7,.13,.6);return m}
 function wake(full,next){crawlOn();st='dive';t=0;roar(.8,.45);if(full)X.banner('Змей поднимается');a={next,f:0,full}}
 function step(dt,D,q){if(q){q.g.visible=false;q.bar.visible=false;tipOf(nose,st==='stun'?3:2);q.g.position.copy(nose);q.g.position.y=st==='stun'?H(nose.x,nose.z):hp_.y-40;q.g.scale.setScalar(st==='stun'?3.2:.5)}}
 // the face is as long as a cart: a blow of it lands anywhere from the nape to the nose
 const faceHits=(r,up)=>{const h=hero.position;for(let k=1;k<=LEN;k+=1.7){tipOf(tmp,k);if(hypot(h.x-tmp.x,h.z-tmp.z)<r&&Math.abs(h.y+1-tmp.y)<up)return true}return false};
 const dirt=(x,q,n,up=2.5,c=0x3a2a22)=>{for(let i=0;i<n;i++)fx.push({o:X.puff(V(x+rnd(-1.4,1.4),H(x,q)+.3,q+rnd(-1.4,1.4)),c,rnd(.7,1.5),.55),t:rnd(.6,1.1),s:1.5,mat:1,v:V(rnd(-2,2),rnd(.5,up),rnd(-2,2))})};
 // ---- every frame
 function tick(dt){now+=dt;if(!S.isle)return;where();const h=hero.position;if(!built&&S.deed>=40&&hypot(h.x-GR[0],h.z-GR[1])<520)build();
  if(vein)vein.children.forEach((m,i)=>m.material.opacity=.55+.35*sin(now*2.2+i));
  if(door){const k=door.open;door.slab.position.y=3.1-6.5*k;door.glow.intensity=k*8;door.key.material.color.setHex(S.fang&&!k?0xffc060:0xff5a1a);letter.visible=!S.letter}
  if(fangO){fangO.visible=!!S.serpDead&&!S.fang;if(fangO.visible){const f=S.fangAt||GR;fangO.position.set(f[0],H(f[0],f[1])+.9+.2*sin(now*2),f[1]);fangO.rotation.set(.4,now*1.4,PI)}}
  if(door&&door.t>0){door.t+=dt;door.open=sm(door.t/2.4);if(Math.random()<dt*20)fx.push({o:X.puff(V(DR[0]+rnd(-2,2),H(...DR)+rnd(.2,1),DR[1]+rnd(-.5,.5)),0x6a5a4a,rnd(.6,1.2),.5),t:rnd(.6,1.2),s:1,mat:1,v:V(rnd(-1,1),rnd(.3,1),rnd(-1,1))});if(door.t>2.4&&!story){story=1;door.t=0;X.thud(.8,40);readLetter()}}
  for(let i=shards.length-1;i>=0;i--){const s=shards[i];s.t-=dt;s.v.y-=20*dt;s.o.position.addScaledVector(s.v,dt);s.o.rotation.x+=s.w.x*dt;s.o.rotation.y+=s.w.y*dt;const g=H(s.o.position.x,s.o.position.z);if(s.o.position.y<g+.4){s.o.position.y=g+.4;s.v.multiplyScalar(.3);s.v.y=abs(s.v.y)}if(s.t<0){scene.remove(s.o);shards.splice(i,1)}}
  for(const c of cols){if(c.rise!==undefined&&c.rise<1){c.rise=min(1,c.rise+dt*.6);c.o.scale.y=.1+(11+4)*sm(c.rise)}}
  for(let i=pools.length-1;i>=0;i--){const p=pools[i];p.t-=dt;const k=p.t/p.T;p.o.material.opacity=cl(k*3);const e=(.35+1.9*k)*(.88+.12*sin(now*4+p.x));p.o.material.color.setRGB(e,e*(.55+.5*k),e*(.5+.5*k));if(p.t<=0){scene.remove(p.o);pools.splice(i,1);continue}if(k>.25&&hypot(h.x-p.x,h.z-p.z)<p.r*.9&&h.y-H(p.x,p.z)<1&&X.kingUp()&&S.dash<=0){S.hp-=16*dt*X.DF().d;if((cdPool-=dt)<=0){cdPool=.45;X.hurt();FX.sparks(V(h.x,h.y+.2,h.z),8,[3,1,.2],4,.1,.4)}}}
  for(let i=globs.length-1;i>=0;i--){const g=globs[i];g.t+=dt;const k=min(1,g.t/g.T);g.o.position.lerpVectors(g.a,g.b,k);g.o.position.y+=sin(k*PI)*g.hi;if(g.m){g.m.t=g.T-g.t}if(Math.random()<dt*30)FX.sparks(g.o.position.clone(),1,[3,1,.2],1,.12,.5);if(k>=1){scene.remove(g.o);if(g.m)g.m.visible=false;globs.splice(i,1);burst(g.b.x,g.b.z,.7);pool(g.b.x,g.b.z,3.2,6);if(hypot(h.x-g.b.x,h.z-g.b.z)<3.4&&h.y-g.b.y<2.5)hitKing(22,g.b.x,g.b.z,6,.25)}}
  if(cracks){cracks.t+=dt;const k=cl(cracks.t/2.3),o=cl((16-cracks.t)/4);cracks.children.forEach((m,i)=>{m.geometry.setDrawRange(0,Math.floor(cl(k*1.25-i%3*.1)*m.n/6)*6);m.material.opacity=o*(.6+.3*sin(now*5+i))});if(o<=0){scene.remove(cracks);cracks=null}}
  if(lane&&lane.visible){lane.t-=dt;if(lane.t<-.12)lane.visible=false}for(const m of marks)if(m.visible&&!m.held){m.t-=dt;if(m.t<=0)m.visible=false}
  if(BD&&ended&&BD.G.visible)hold();
  if(ended&&S.serpDead&&!(BD&&BD.G.visible)&&built&&hypot(h.x-GR[0],h.z-GR[1])<300)statue();
  if(st==='sleep'){if(!ended&&S.deed===40&&!S.serpDead&&!S.ev&&!S.cine&&!S.bossOn){if(hypot(h.x-RIM[0],h.z-RIM[1])<46||hypot(h.x-C[0],h.z-C[1])<130)start('rim');else if(hypot(h.x-GR[0],h.z-GR[1])<42)start('grove')}return}
  U.uT.value+=dt;if(st==='dead'){deadStep(dt);return}
  if(hypot(h.x-GR[0],h.z-GR[1])>330&&hypot(h.x-C[0],h.z-C[1])>260||S.down>0&&S.hp<=0){X.banner('Змей ушёл в гору');stop();return}
  if(z&&z.dead){die();return}
  if(!z||!X.zombies.includes(z)){stop();return}
  t+=dt;cdHit-=dt;cdBody-=dt;const inGrove=hypot(h.x-GR[0],h.z-GR[1])<30,o={},yH=yawTo(hp_.x,hp_.z);let lookK=5,face=0,tail=null,ring=null,melt=4.5;
  Object.assign(A,{hood:.05,rise:.15,hot:1,mus:1,gape:.12,tongue:0,lid:0,mad:.2,roll:0});
  const sway=(p,y,k,f=0)=>{nk.p.x+=(p.x-nk.p.x)*min(1,dt*k);nk.p.z+=(p.z-nk.p.z)*min(1,dt*k);const g=H(nk.p.x,nk.p.z);nk.p.y+=(g+y+f-nk.p.y)*min(1,dt*k)};
  // the place over his own coils where he stands up: a neck's length is all he has
  const over=(k=.42,o=tmp)=>{const r=P[KN];o.set(r.x+(hp_.x-r.x)*k,0,r.z+(hp_.z-r.z)*k);const d=hypot(h.x-r.x,h.z-r.z)||1;o.x=r.x+(h.x-r.x)/d*5;o.z=r.z+(h.z-r.z)/d*5;return o};
  if(st!=='leap'&&st!=='tower')sp.sag(dt);
  // ---- the head moves by the state
  if(st==='quake'){const k=t/2.4;S.shake=max(S.shake,.55*k);if(Math.random()<dt*40){const an=rnd(0,6.28),r=rnd(0,9)*k+1,x=a.x+sin(an)*r,q=a.z+cos(an)*r;fx.push({o:X.puff(V(x,H(x,q)+.4,q),0x3a2a22,rnd(.8,1.8),.6),t:rnd(.6,1.2),s:1.6,mat:1,v:V(0,rnd(1,3.5),0)});FX.sparks(V(x,H(x,q)+.3,q),3,[3,1,.2],6,.12,.5)}
   if(t>2.4){burst(a.x,a.z,2.4);pool(a.x,a.z,5,9);X.Z.wave(V(a.x,H(a.x,a.z)+.2,a.z),17,0xff7a2a,.7);X.Z.crack(V(a.x,H(a.x,a.z),a.z),7.5,{hot:1,T:9});roar(1,.42);X.banner('Огненный змей');rocks(a.x,a.z,14,17);st='tower';t=0}}
  else if(st==='tower'){// out of the slope, taller than a tower; there he spreads his hood and roars at the hero
   if(t<1.05){const k=sm(t/1.05);B.rel=-9+29*k;want.set(sin(yH)*k*.4,1,cos(yH)*k*.4);if(Math.random()<dt*30)dirt(a.x,a.z,1,6);FX.sparks(V(a.x+rnd(-2,2),H(a.x,a.z)+.5,a.z+rnd(-2,2)),2,[3.4,1.2,.2],9,.13,.8)}
   else{rearUp();const s=t-1.05,g=H(a.x,a.z);tmp.set(a.x+sin(yH)*(4+1.2*sin(s*1.1))+cos(yH)*sin(s*1.5)*2.2,0,a.z+cos(yH)*(4+1.2*sin(s*1.1))-sin(yH)*sin(s*1.5)*2.2);nk.p.x+=(tmp.x-nk.p.x)*min(1,dt*3);nk.p.z+=(tmp.z-nk.p.z)*min(1,dt*3);nk.p.y+=(g+17.5+sin(s*1.9)*.7-1.5*sm((s-.7)*4)*sm((2.4-s)*3)-nk.p.y)*min(1,dt*4);nk.up=1;face=1;const r=sm((s-.65)*6)*sm((2.5-s)*4);A.hood=sm((s-.3)*3);A.rise=1;A.gape=.15+1.05*r;A.hot=1+.9*r;A.tongue=r;A.mad=1;if(s>.7&&!a.f){a.f=1;roar(1,.5);S.shake=.9;U.uWave.value=1.1;X.Z.wave(V(a.x,g+.2,a.z),26,0xff8a3a,1)}shake=max(shake,.35*r)}
   if(t>4.1){if(!S.serpTold){S.serpTold=1;X.talk(a.at==='grove'?'Змей! Князь, к столбам: он бьётся головой о камень, если промахнётся.':'Огненный змей! Он стережёт последнюю дверь. Бегите вниз по красным жилам, к базальтовым столбам!','Не стойте там, где он ныряет: земля под ним горит.')}if(a.at==='grove'&&inGrove){const f=yH;leap(GR[0]+sin(f+2)*22,GR[1]+cos(f+2)*22,2.0,6)}else nextLeap()}}
  else if(st==='leap'){const L=lp;L.t+=dt;const u=min(1,L.t/L.T),x0=B.x,z0=B.z,r0=B.rel;B.x=L.ax+(L.bx-L.ax)*u;B.z=L.az+(L.bz-L.az)*u;B.rel=L.r0*(1-u)-7.5*u+max(6,L.hi+3.7-L.r0/2)*sin(PI*u);want.set(B.x-x0,H(B.x,B.z)-H(x0,z0)+B.rel-r0,B.z-z0);lookK=12;A.gape=u>.35&&u<.85?.95:.2;A.hood=.35*sin(PI*u);A.rise=.7;A.mad=1;A.mus=.4;
   if(!L.out&&B.rel>0){L.out=1;burst(B.x,B.z,1.1);pool(B.x,B.z,3.6,7);if(L.geyser){roar(1,.6);rocks(B.x,B.z,8,14);X.Z.wave(V(B.x,H(B.x,B.z)+.2,B.z),10,0xff7a2a,.5);if(hypot(h.x-B.x,h.z-B.z)<4.8&&h.y-H(h.x,h.z)<3)hitKing(28,B.x,B.z,13,.35)}}
   if(L.out&&!L.inn&&u>.5&&B.rel<0){L.inn=1;burst(B.x,B.z,1.3);pool(B.x,B.z,3.8,7)}
   if(u>.55&&cdHit<=0&&faceHits(2.7,2.9)){cdHit=1.2;hitKing(26,hp_.x,hp_.z,9,.35);roar(.6,.8)}
   if(u>=1){B.hd=Math.atan2(L.bx-L.ax,L.bz-L.az);if(inGrove)circle0();else if(++quiet%3===0)burrow();else nextLeap()}}
  else if(st==='under'||st==='mole'){// only the swelling of the earth shows where he goes
   B.raise*=1-min(1,dt*4);B.rel+=(-7-B.rel)*min(1,dt*3);const M_=st==='mole',tx=M_?h.x:a.x,tz=M_?h.z:a.z,d=hypot(tx-B.x,tz-B.z);if(!a.lock){if(d>.6)sp.crawl(dt,tx,tz,min(M_?17:24,d/dt),M_?6:4,.2)}
   if(Math.random()<dt*30){const r=rnd(0,1.6),an=rnd(0,6.28),x=B.x+sin(an)*r,q=B.z+cos(an)*r;fx.push({o:X.puff(V(x,H(x,q)+.3,q),0x4a3a30,rnd(.6,1.3),.55),t:rnd(.5,1),s:1.2,mat:1,v:V(0,rnd(1,2.6),0)});if(Math.random()<.4)FX.sparks(V(B.x,H(B.x,B.z)+.2,B.z),2,[3,1,.2],4,.1,.4)}
   S.shake=max(S.shake,cl(.4-hypot(h.x-B.x,h.z-B.z)/80,0,.3));
   if(M_){if(!a.lock&&(t>1.1&&d<2.5||t>3)){a.lock=t;mark(B.x,B.z,4.8,.85);roar(.4,.35)}if(a.lock&&t>a.lock+.85){const f=rnd(0,6.28);leap(B.x+sin(f)*13,B.z+cos(f)*13,2.1,15);lp.geyser=1}}
   else if(d<1||t>3){if(inGrove)circle0();else nextLeap()}}
  else if(st==='circle'){// he crawls round the grove, never takes his eyes off the hero, and tastes the air
   a.an=Math.atan2(B.x-GR[0],B.z-GR[1]);const r=24+2*sin(now*.5);speed+=((B.rel<-1?17:11+1.2*stage)-speed)*min(1,dt*2);const was=B.rel,th=sp.crawl(dt,GR[0]+sin(a.an+a.dir*.42)*r,GR[1]+cos(a.an+a.dir*.42)*r,speed,2.3);B.rel=B.rel>0?max(0,B.rel*Math.exp(-dt*3.2)-dt):min(0,B.rel+dt*7);if(was<-1&&B.rel>=-1){burst(B.x,B.z,.9);pool(B.x,B.z,3,6)}B.raise+=(2.7+.5*sin(now*1.7)-B.raise)*min(1,dt*1.8);
   const g=cl(wrap(yH-th),-1.15,1.15)*(B.rel<-1?0:.75);want.set(sin(th+g),-.06,cos(th+g));lick-=dt;if(lick<.9)A.tongue=sin(PI*cl(lick/.9));if(lick<0)lick=rnd(1.6,3.2);A.hood=.15*stage;A.rise=.25+.15*stage;
   if(!inGrove&&t>2){nextLeap();return}if(t>a.wait&&B.rel>-.2&&sp.out(KN))choose()}
  else if(st==='rear'){// he stands up over his coils, the hood opens, the fire runs from the tail to the head; at the last moment he draws back
   const k=t/a.T,back=sm((k-.55)*4);over(0,a.p);const d=hypot(h.x-a.p.x,h.z-a.p.z)||1;a.p.x-=(h.x-a.p.x)/d*2.6*back;a.p.z-=(h.z-a.p.z)/d*2.6*back;sway(a.p,8.2+stage*.6+1.6*back,a.q?7:4.2,.35*sin(t*5));nk.up=1;face=1;lookK=8;A.hood=sm(k*2.2);A.rise=1;A.gape=.18+.85*sm((k-.5)*3);A.hot=1+1.1*sm(k);A.mad=1;A.tongue=k<.45?.8:0;U.uWave.value=1.1-1.15*sm(k*1.02);if(k>.6)shake=max(shake,.18);
   if(Math.random()<dt*24)FX.sparks(tipOf(nose,5),2,[3.4,1.2,.2],3,.1,.4);
   const TL=.36;if(!a.lock&&t>a.T-TL){a.lock=1;const l=.12+.05*stage,x=h.x+(S.vx||0)*l-hp_.x,q=h.z+(S.vz||0)*l-hp_.z,e=hypot(x,q)||1;a.dx=x/e;a.dz=q/e;a.max=min(64,e+17);strip(hp_.x,hp_.z,a.dx,a.dz,5,a.max,TL+.3);hiss(.5,2.2)}
   if(t>a.T){a={dx:a.dx,dz:a.dz,go:0,max:a.max,v:16,q:a.q};st='lunge';t=0;roar(.95,.7);X.sfx('wraith',.5,.9,.1);S.shake=max(S.shake,.3)}}
  else if(st==='lunge'){a.v=min(46,a.v+150*dt);const s=a.v*dt;a.go+=s;if(stage&&a.go<a.max*.55){const f=Math.atan2(a.dx,a.dz),w=wrap(yH-f);if(Math.abs(w)<1){const e=f+cl(w,-1,1)*min(1,dt*.9*stage);a.dx=sin(e);a.dz=cos(e)}}
   A.gape=1.12;A.hood=.35;A.rise=.5;A.hot=1.8;A.mad=1;A.mus=0;lookK=16;want.set(a.dx,0,a.dz);
   if(neck){nk.p.x+=a.dx*s;nk.p.z+=a.dz*s;const g=H(nk.p.x,nk.p.z);nk.p.y+=(g+1.9-nk.p.y)*min(1,dt*8.5);nk.up=.3;want.y=cl((g+1.9-nk.p.y)*.12,-.7,.2);if(nk.p.distanceTo(P[KN])>sp.reach*.93){crawlOn();B.hd=Math.atan2(a.dx,a.dz)}}
   else{B.x+=a.dx*s;B.z+=a.dz*s;B.hd=Math.atan2(a.dx,a.dz);B.rel+=(.45-B.rel)*min(1,dt*8)}
   if(Math.random()<dt*50&&hp_.y-H(hp_.x,hp_.z)<4){tipOf(nose,2);dirt(nose.x,nose.z,1,3);FX.sparks(V(nose.x,H(nose.x,nose.z)+.3,nose.z),2,[3,1,.2],5,.1,.4)}
   if(cdHit<=0&&faceHits(2.6,2.7)){cdHit=1.5;hitKing(34,hp_.x-a.dx*3,hp_.z-a.dz*3,10,.45)}
   if(hp_.y-H(hp_.x,hp_.z)<7)for(const c of cols)if(c.up&&(c.rise===undefined||c.rise>=1)){for(let k=2;k<=LEN;k+=1.4)if(hypot(c.x-hp_.x-a.dx*k,c.z-hp_.z-a.dz*k)<c.r+1.2){crash(c,k);return}}
   if(a.go>=a.max){missed++;crawlOn();B.hd=Math.atan2(a.dx,a.dz);const f=hypot(h.x-hp_.x,h.z-hp_.z);speed=26;st='slide';t=0;a={q:!a.q&&stage>1&&f<34&&Math.random()<.6}}}
  else if(st==='slide'){// past him: the long body brakes and turns
   speed+=((a.q?6:11)-speed)*min(1,dt*2.6);const x=GR[0]+sin(yH)*0,th=sp.crawl(dt,a.q?h.x:GR[0]+sin(Math.atan2(B.x-GR[0],B.z-GR[1])+.5)*24,a.q?h.z:GR[1]+cos(Math.atan2(B.x-GR[0],B.z-GR[1])+.5)*24,speed,a.q?3.4:2.2,.3);B.rel+=(0-B.rel)*min(1,dt*4);B.raise+=(1.6-B.raise)*min(1,dt*3);want.set(sin(th),0,cos(th));A.gape=.5*(1-kin(t));A.rise=.5;if(Math.random()<dt*20)dirt(B.x,B.z,1);
   if(a.q?t>.7:t>1)a.q?rear(1):circle0(rnd(1.2,2.4))}
  else if(st==='tail'){// the tail: a whip from above, or a scythe over the ground
   over(.5,a.p);sway(a.p,5.5,3.5,.5*sin(t*2.4));face=1;A.hood=.5;A.rise=1;A.gape=.25;A.tongue=.5+.5*sin(t*9);A.mad=.7;const k0=P[KT];U.uWave.value=t<1.3?1.1:-2;
   const w=a;if(a.k==='slam'){const l=x=>tk(x,[[0,0],[.75,1],[1.08,1.12],[1.3,0,'i'],[9,0]]),tw=x=>w.y0+wrap(w.y-w.y0)*sm(x/.7);tail={yaw:j=>tw(t-j*.006),pitch:j=>{const e=l(t-j*.004);return e*(.35+j*.085)+.03*sin(t*30+j)*e}};melt=t>2?2.5:9;
    if(!a.f&&t>.42){a.f=1;a.y=yawTo(k0.x,k0.z);strip(k0.x,k0.z,sin(a.y),cos(a.y),4.6,27,.9);X.sfx('wraith',.4,1.5,.1)}
    if(a.f===1&&t>1.31){a.f=2;S.shake=max(S.shake,.7);X.sfx('door',.8,.5,.1);for(let i=0;i<4;i++){const e=8+i*5.5,x=k0.x+sin(a.y)*e,q=k0.z+cos(a.y)*e;burst(x,q,.55);if(i%2)pool(x,q,2.4,4)}X.Z.wave(V(k0.x+sin(a.y)*20,H(k0.x+sin(a.y)*20,k0.z+cos(a.y)*20)+.2,k0.z+cos(a.y)*20),8,0xff7a2a,.4);const x=h.x-k0.x,q=h.z-k0.z,e=x*sin(a.y)+q*cos(a.y),c=Math.abs(x*cos(a.y)-q*sin(a.y));if(e>0&&e<27&&c<2.6&&h.y-H(h.x,h.z)<2.4)hitKing(28,h.x-sin(a.y),h.z-cos(a.y),8,.3)}
    if(t>2.1){circle0(rnd(.9,1.8))}}
   else{const full=a.d0+a.dir*1.0,e0=a.dir,y=x=>w.y0+tk(x,[[0,0],[.95,-e0*.9],[1.1,-e0*.95],[1.75,full,'i'],[2.1,full+e0*.2,'o'],[9,full+e0*.2]]);tail={yaw:j=>y(t-j*.010),pitch:j=>(t<1.15?.10*sm(t*2)*j/10:.035)};melt=t>2?2.5:9;if(!a.f&&t>.5){a.f=1;hiss(.7,1.2)}
    if(a.f===1&&t>1.12){a.f=2;X.sfx('sword',.7,.35,.1);S.shake=max(S.shake,.4)}
    if(t>1.15&&t<2.05){for(let i=KT+4;i<N;i+=2){const p=P[i];if(Math.random()<dt*10)dirt(p.x,p.z,1,3);if(cdHit<=0&&hypot(h.x-p.x,h.z-p.z)<2.0&&h.y-H(p.x,p.z)<1.5){cdHit=1.2;hitKing(24,p.x,p.z,9,.4)}}}
    if(t>2.4)circle0(rnd(.9,1.8))}}
  else if(st==='ring'){// he lays himself round the hero; the way out is the gap before the ring closes, a dash or a jump over his back
   B.rel+=(0-B.rel)*min(1,dt*5);A.rise=.8;A.hot=1.3+.6*a.sq;A.gape=.3+.5*a.sq;A.hood=.4*a.sq;const dx=B.x-a.x,dz=B.z-a.z,r=hypot(dx,dz),an=Math.atan2(dx,dz),out=hypot(h.x-a.x,h.z-a.z);if(a.an===null){a.an=an;a.dir=Math.sin(B.hd-an)>=0?1:-1}
   if(!a.sq){const w=wrap(an-a.an)*a.dir;a.an=an;if(r<11.5)a.sum+=max(0,w);const e=an+a.dir*(r>12?Math.acos(cl(8.5/r)):.55),th=sp.crawl(dt,a.x+sin(e)*8.5,a.z+cos(e)*8.5,25,5,0);B.raise+=(1.5-B.raise)*min(1,dt*4);want.set(sin(th),0,cos(th));lookK=9;if(Math.random()<dt*24)dirt(B.x,B.z,1);
    if(a.sum>5.5){a.sq=.001;a.t=t;a.n=min(N,Math.ceil(52/SP));mark(a.x,a.z,5.5,.95);hiss(.8,1);roar(.5,1.2)}else if(t>7||a.sum>2&&out>12){circle0(.8);}}
   if(a.sq){const e=t-a.t;a.sq=max(.001,cl(e/.95));ring={x:a.x,z:a.z,k:1-.50*Math.pow(sm(a.sq),2)+(e>1.2?(e-1.2)*.5:0),n:a.n};melt=9;want.set(a.x-B.x,.1,a.z-B.z);U.uWave.value=1-a.sq*1.1;if(e>.95&&!a.hit){a.hit=1;S.shake=max(S.shake,.8);burst(a.x,a.z,1.1);X.sfx('door',.7,.35,.1);if(out<5.2&&h.y-H(h.x,h.z)<3)hitKing(32,a.x+.01,a.z,14,.5)}if(e>1.7)circle0(rnd(1.2,2.2))}}
  else if(st==='crashed'){}
  else if(st==='stun'){B.rel+=(-.25-B.rel)*min(1,dt*7);B.raise*=1-min(1,dt*7);lookK=6;want.set(a.dx,-.03,a.dz);const wk=sm((t-5.4)/1);A.gape=.42+.07*sin(t*3)+.5*flinch;A.tongue=.95;o.slack=1;A.lid=.72+.2*sin(t*2.1)-.7*wk;A.hot=.38+.12*sin(t*5)+.6*wk;A.mus=.15;A.roll=a.roll*(1-wk*.6);A.rise=0;A.mad=0;shake=max(shake,t<1.2?1-t/1.2:.05+.4*wk+.5*flinch);
   if(Math.random()<dt*14){tipOf(nose,rnd(0,5));fx.push({o:X.puff(V(nose.x+rnd(-1.5,1.5),H(nose.x,nose.z)+rnd(1.5,3),nose.z+rnd(-1.5,1.5)),0xbab0a8,rnd(.6,1.2),.45),t:rnd(.8,1.5),s:1.4,mat:1,v:V(0,rnd(1,2),0)})}if(t>6.5)wake(true)}
  else if(st==='dive'){const u=t-.7;if(u<0){B.raise+=(5.5-B.raise)*min(1,dt*5);want.set(sin(B.hd)*.6+sin(yH)*.5,.35,cos(B.hd)*.6+cos(yH)*.5);A.gape=1.05;A.hood=1;A.rise=1;A.hot=1.7;A.mad=1;shake=max(shake,.4);if(!a.f){a.f=1;U.uWave.value=1.1}}
   else{B.raise*=1-min(1,dt*5);const v=13;B.x+=sin(B.hd)*v*dt;B.z+=cos(B.hd)*v*dt;const r=B.rel;B.rel=max(-7.5,3.2*sin(min(1,u/.55)*PI)*(u<.55?1:0)-(u>.4?(u-.4)*14:0));want.set(sin(B.hd)*v,(B.rel-r)/max(dt,.004),cos(B.hd)*v);lookK=12;A.gape=.5;if(a.f<2&&B.rel<.2&&u>.35){a.f=2;burst(B.x,B.z,1.1);pool(B.x,B.z,3.6,7)}if(B.rel<=-7.4){stand();const n=a.next;if(n==='mole'){st='mole';t=0;a={}}else if(inGrove)circle0();else burrow()}}}
  else if(st==='spitT'){// a lump of fire climbs the neck, then flies
   over(.5,a.p);sway(a.p,10.5,3,.6*sin(t*2));face=1;A.hood=.75;A.rise=1;A.hot=1.4;A.mad=.6;const T0=.75,TT=.55,u=t-T0-a.n*TT;if(a.n<a.N){U.uGulp.value=.24-.25*cl(u/.5+.35);if(u>.35){a.n++;glob();nk.p.addScaledVector(lk,.9);a.k=1}}else U.uGulp.value=-2;a.k=max(0,(a.k||0)-dt*3);A.gape=.25+.9*a.k;if(t>T0+a.N*TT+.7)circle0()}
  else if(st==='breath'){const T0=1.35,T1=3.0,u=(t-T0)/T1,y=a.y+a.dir*(-.95+1.9*sm(cl(u)));over(.5,a.p);sway(a.p,t<T0?8.5:4.6,3.2);A.hood=1;A.rise=1;A.mad=1;lookK=t<T0?6:14;const D=22;want.set(sin(y),-(hp_.y-H(hp_.x,hp_.z)-1)/D,cos(y));
   if(t<T0){U.uGulp.value=.34-.36*sm(t/T0);U.uWave.value=1.1-1.15*sm(t/T0);A.gape=.2+.3*sm(t/T0);A.hot=1+1.2*sm(t/T0);if(Math.random()<dt*40){tipOf(nose,6);const e=V(rnd(-5,5),rnd(-2,4),rnd(-5,5));fx.push({o:X.puff(nose.clone().add(e),0xff8a30,.25,.9,true),t:.4,s:-.3,mat:1,v:e.multiplyScalar(-2.4)})}}
   else if(u<1){U.uGulp.value=-2;A.gape=1.1;A.hot=2;S.shake=max(S.shake,.22);tipOf(nose,5.2);if(!a.f){a.f=1;roar(1,.6);X.sfx('cannon',.7,.4,.1)}if((a.s=(a.s||0)-dt)<0){a.s=.32;X.sfx('cannon',.28,.5+.2*Math.random(),.1)}
    // how far the fire goes: to the first pillar in its way
    let far=30;for(const c of cols)if(c.up){const x=c.x-nose.x,q=c.z-nose.z,e=x*sin(y)+q*cos(y),w=Math.abs(x*cos(y)-q*sin(y));if(e>0&&e<far&&w<c.r+.5)far=e}a.far=far;
    const n=Math.min(12,Math.ceil(dt*270));for(let i=0;i<n;i++){const s=rnd(.02,.10),v=rnd(38,50),e=V(lk.x+rnd(-s,s),lk.y+rnd(-s,s)*.7+.02,lk.z+rnd(-s,s)).multiplyScalar(v),hot=Math.random();fx.push({o:X.puff(nose.clone().addScaledVector(e,rnd(0,.02)),hot<.35?0xffe08a:hot<.75?0xff8a22:0xd83a08,rnd(.6,1.2),.85,true),t:min(.66,far/v)*rnd(.85,1),s:4.6,mat:1,v:e})}
    if(Math.random()<dt*12){const e=rnd(9,far-1);if(e<far)FX.sparks(V(nose.x+sin(y)*e,H(nose.x+sin(y)*e,nose.z+cos(y)*e)+.3,nose.z+cos(y)*e),4,[3.4,1.2,.2],5,.12,.6)}if(far<29&&Math.random()<dt*30)FX.sparks(V(nose.x+sin(y)*(far-1.6),H(h.x,h.z)+rnd(.5,3),nose.z+cos(y)*(far-1.6)),5,[3.4,1.3,.3],8,.12,.4);
    a.tick-=dt;const x=h.x-nose.x,q=h.z-nose.z,e=x*sin(y)+q*cos(y),w=Math.abs(x*cos(y)-q*sin(y));if(a.tick<=0&&e>-1&&e<far&&w<1.2+e*.085&&X.kingUp()&&S.dash<=0&&!S.cine){a.tick=.28;S.hp-=11*X.DF().d;X.hurt();S.shake=max(S.shake,.4);FX.sparks(V(h.x,h.y+1,h.z),14,[3.4,1.2,.2],6,.13,.5)}}
   else{A.gape=.4;A.hot=.7;A.tongue=.8;if(u>1.25)circle0(rnd(1.4,2.4))}}
  // ---- the body
  if(st==='sleep'||!z)return;flinch=max(0,flinch-dt*3);shake=max(0,shake-dt*1.6);
  if(face){want.set(h.x-hp_.x,(h.y+1.2-hp_.y)*.62,h.z-hp_.z)}
  want.normalize();lk.lerp(want,min(1,dt*lookK));if(lk.lengthSq()<.01)lk.copy(want);lk.normalize();if(!neck){/* the skull turns only as far as the neck lets it */tmp.subVectors(P[0],P[3]).normalize();const c=lk.dot(tmp);if(c<.74){lk.addScaledVector(tmp,-c);if(lk.lengthSq()<1e-6)lk.set(tmp.z,0,-tmp.x);lk.normalize().multiplyScalar(.673).addScaledVector(tmp,.74)}}if(neck)nk.dir.copy(lk).setY(lk.y*.5);
  sp.solve(dt,{neck:neck?nk:null,tail,ring,shake,melt});hp_.copy(P[0]);show(dt,o);
  // the hot body hurts too, where it lies above ground
  if(cdBody<=0&&st!=='stun'&&st!=='tail'&&!(st==='ring'&&a.sq))for(let i=3;i<N;i+=2){const p=P[i],g=H(p.x,p.z),r=thick(i/(N-1));if(p.y>g-.5&&hypot(h.x-p.x,h.z-p.z)<r+.5&&h.y<p.y+r*.8&&h.y+1.8>p.y-r){cdBody=1;hitKing(10,p.x,p.z,5,.2);break}}
  // where the body breaks the surface, the ground spits
  if(Math.random()<dt*16){const i=1+Math.floor(Math.random()*(N-2)),p=P[i],q=P[i+1],g1=H(p.x,p.z),g2=H(q.x,q.z);if((p.y-g1)*(q.y-g2)<0){FX.sparks(V(p.x,g1+.3,p.z),3,[3,1,.2],5,.1,.5);fx.push({o:X.puff(V(p.x,g1+.5,p.z),0x3a2c24,rnd(.8,1.5),.5),t:1,s:1.4,mat:1,v:V(0,rnd(1,2.5),0)})}else if(p.y>g1&&Math.random()<.4)FX.sparks(V(p.x,p.y+thick(i/N),p.z),1,[3.2,1,.2],1.4,.08,1)}}
 // the values run to where the state wants them, then the skin and the face take them
 function show(dt,o={}){const k=n=>1-Math.exp(-dt*n);M.hood+=(A.hood-M.hood)*k(6);M.rise+=(A.rise-M.rise)*k(5);M.hot+=(A.hot-M.hot)*k(5);M.mus+=(A.mus-M.mus)*k(4);M.gape+=(A.gape-M.gape)*k(13);M.tongue+=(A.tongue-M.tongue)*k(10);M.lid+=(A.lid-M.lid)*k(9);M.mad+=(A.mad-M.mad)*k(5);M.roll+=(A.roll-M.roll)*k(6);
  U.uHood.value=M.hood;U.uRise.value=M.rise;U.uHot.value=M.hot;U.uMus.value=M.mus;U.uWound.value+=(stage-U.uWound.value)*k(3);
  BD.lay(P,lk);const f=BD.head;f.position.copy(hp_);f.lookAt(tmp.copy(hp_).add(lk));f.rotateZ(M.roll+.10*shake*sin(now*37));f.rotateX(-.45*M.gape*(st==='stun'?.2:1)+.12*shake*sin(now*29));tmp.copy(hero.position).y+=1.4;BD.face(dt,{gape:M.gape+.03*sin(now*1.7),tongue:M.tongue,lid:M.lid,mad:M.mad,gaze:tmp,slack:o.slack,light:st==='stun'?6:15})}
 // stones that fly out of the ground
 function rocks(x,q,n,v){for(let i=0;i<n;i++){const o=new THREE.Mesh(shardG,colM);o.scale.setScalar(rnd(.5,1.5));const an=rnd(0,6.28);o.position.set(x+sin(an)*rnd(0,3),H(x,q)+.5,q+cos(an)*rnd(0,3));o.castShadow=true;scene.add(o);shards.push({o,v:V(sin(an)*rnd(2,8),rnd(.5,1)*v,cos(an)*rnd(2,8)),w:V(rnd(-5,5),rnd(-5,5),rnd(-5,5)),t:3.6})}}
 const shardG=new THREE.DodecahedronGeometry(.8,0);
 function crash(c,k=LEN){c.up=0;const f=[a.dx,a.dz];crawlOn();st='stun';t=0;stage=min(3,stage+1);missed=0;tipOf(nose,k);a={dx:f[0],dz:f[1],roll:(Math.random()<.5?-1:1)*.55};B.hd=Math.atan2(f[0],f[1]);shake=1.2;B.x-=f[0]*1.2;B.z-=f[1]*1.2;burst(c.x,c.z,1.8);X.sfx('door',.9,.4,.1);roar(.9,.5);X.flashAt&&X.flashAt(V(c.x,H(c.x,c.z)+4,c.z),50,0xff7a2a);S.shake=1;rocks(c.x,c.z,14,11);X.Z.wave(V(c.x,H(c.x,c.z)+.2,c.z),12,0xffa060,.5);
  // each time the stone costs him a part of his crown
  const hn=BD.horns[stage-1];if(hn&&hn.visible){hn.visible=false;const o=new THREE.Mesh(hn.geometry,BD.ob);o.scale.setScalar(1.6);BD.head.updateMatrixWorld(true);BD.head.matrixWorld.decompose(o.position,o.quaternion,tmp);o.castShadow=true;scene.add(o);shards.push({o,v:V(rnd(-5,5),11,rnd(-5,5)),w:V(rnd(-3,3),rnd(-3,3),rnd(-3,3)),t:9})}
  c.o.scale.y=rnd(4.6,6);X.banner(stage<3?'Змей разбил голову о камень! Бей':'Змей оглушён в последний раз');if(stage===1)X.talk('Он ослеп от удара, князь! Бейте по голове, пока он не поднялся.')}
 // three to five lumps of lava spat high over the king, their shadows on the ground before them
 const globG=new THREE.IcosahedronGeometry(.9,1),globM=new THREE.MeshBasicMaterial({color:0xffa040});
 function glob(){const h=hero.position,o=new THREE.Mesh(globG,globM),s=tipOf(V(),5.5);o.position.copy(s);scene.add(o);const w=a.n===1?0:3.4,tx=h.x+(S.vx||0)*1+rnd(-w,w),tz=h.z+(S.vz||0)*1+rnd(-w,w);let m=shades.find(q=>!q.visible);if(!m){m=X.Z.disc(3,0,0x000000,'shadow');shades.push(m)}m.position.set(tx,H(tx,tz),tz);m.scale.setScalar(3.2);m.T=1.5;m.t=1.5;m.visible=true;globs.push({o,a:s,b:V(tx,H(tx,tz)+.3,tz),t:0,T:1.5,hi:12,m});X.sfx('cannon',.25,1.5,.1);FX.sparks(s.clone(),14,[3.4,1.2,.2],7,.13,.5)}
 const shades=[];
 // ---- its end: he rises once more, writhes, falls round the grove, and turns to stone from the tail to the head. He lies there for ever
 let rest=null;
 function die(){hush();st='dead';deadT=0;S.serpOn=0;S.bossOn=0;z=null;roar(1,.4);X.banner('Огненный змей повержен');S.shake=1;stage=3;rearUp();a={p:V().copy(hp_)}}
 const fangSpot=(x,q)=>{const r=hypot(x-GR[0],q-GR[1])||1,k=min(5,r-1);return[x-(x-GR[0])/r*k,q-(q-GR[1])/r*k]};
 function deadStep(dt){deadT+=dt;const k=deadT;now+=0;Object.assign(A,{hood:0,rise:0,hot:1,mus:.2,gape:.3,tongue:0,lid:0,mad:0,roll:0});
  if(k<3){const r=P[KN],s=sm(k),u=k*2.6;tmp.set(r.x+sin(u)*5*s+sin(u*2.7)*1.6,0,r.z+cos(u*.9)*5*s+cos(u*2.3)*1.6);nk.p.x+=(tmp.x-nk.p.x)*min(1,dt*3.5);nk.p.z+=(tmp.z-nk.p.z)*min(1,dt*3.5);nk.p.y+=(H(nk.p.x,nk.p.z)+13.5+1.5*sin(u*2)-nk.p.y)*min(1,dt*2.4);nk.up=1;want.set(sin(u*1.4)*.7,.75+.3*sin(u*2.2),cos(u*1.2)*.7);A.gape=1.15;A.hood=1;A.rise=1;A.hot=1.7+.6*sin(k*23);A.mad=1;A.tongue=.8;shake=.55;U.uWave.value=1-((k*1.3)%1)*1.2;
   if(Math.random()<dt*26){const i=2+Math.floor(Math.random()*30),p=P[i];FX.sparks(p.clone(),6,[3.6,1.3,.3],7,.13,.7)}if(!a.r&&k>1.5){a.r=1;roar(1,.55)}if(k>2.95||!a.rest&&k>2.9){const x=nk.p.x-GR[0],q=nk.p.z-GR[1],l=hypot(x,q)||1,R=cl(l,10,19);a.rest=[GR[0]+x/l*R,GR[1]+q/l*R]}lk.lerp(want.normalize(),min(1,dt*5)).normalize();nk.dir.copy(lk);sp.solve(dt,{neck:nk,shake})}
  else{if(!rest){a.rest=a.rest||[hp_.x,hp_.z];rest=restLine(H,GR,DR,...a.rest);neck=false}const u=k-3;sp.solve(dt,{rest,melt:u<.9?1.2+5*u*u:3,shake:max(0,.5-u*.3)});want.subVectors(rest[0],rest[2]);want.y*=.5;want.normalize();lk.lerp(want,min(1,dt*(1.5+3*u))).normalize();A.gape=max(.16,.8-u*.25);A.lid=sm((u-5)/2);A.roll=.2*sm(u);A.hot=max(.25,1-u*.12);A.tongue=max(0,.8-u*.3);U.uWave.value=-2;
   if(u>1.05&&!a.fell){a.fell=1;S.shake=1;for(const i of[0,9,20,33])burst(P[i].x,P[i].z,1.2);X.flashAt&&X.flashAt(V(hp_.x,hp_.y+3,hp_.z),70,0xff6a20);X.Z.wave(V(hp_.x,H(hp_.x,hp_.z)+.2,hp_.z),20,0xff8a3a,.8);X.Z.crack(V(hp_.x,H(hp_.x,hp_.z),hp_.z),7,{hot:.8,T:9})}
   stone=-.1+1.25*cl((u-1.6)/6);U.uStone.value=stone;if(u>1.6&&stone<1.05){const i=Math.floor(cl(1-stone,0,.999)*(N-1)),p=P[i];if(Math.random()<dt*22)fx.push({o:X.puff(V(p.x+rnd(-1.5,1.5),p.y+thick(i/N)*.8,p.z+rnd(-1.5,1.5)),0xcfc8c0,rnd(.8,1.7),.5),t:rnd(1,2),s:1.7,mat:1,v:V(0,rnd(1.5,3),0)});if(Math.random()<dt*2.4)X.sfx('clang',.22,.35+.2*Math.random(),.1)}
   if(u>1.5&&!S.fangAt){S.fangAt=fangSpot(...a.rest);BD.fangs[0].visible=false;FX.sparks(V(S.fangAt[0],H(...S.fangAt)+1,S.fangAt[1]),30,[3,1.3,.4],6,.12,.8);X.sfx('clang',.6,.7,.05)}
   if(u>8&&!ended){ended=true;S.serpDead=1;X.save();X.quest&&X.quest();X.talk('Он стал камнем, князь. Весь, от хвоста до головы.','Один клык у него откололся и светится. Это ключ: возьмите его, дверь у столбов ждёт.');show(dt);BD.shut();st='sleep';rest=null;return}}
  hp_.copy(P[0]);show(dt)}
 // the stone serpent of a saved game
 function statue(){skinOn();const f=S.fangAt||(()=>{const an=Math.atan2(DR[0]-GR[0],DR[1]-GR[1])+2.1;return[GR[0]+sin(an)*8,GR[1]+cos(an)*8]})(),x=f[0]-GR[0],q=f[1]-GR[1],r=hypot(x,q)||1,L=restLine(H,GR,DR,f[0]+x/r*5,f[1]+q/r*5);stage=3;L.forEach((p,i)=>P[i].copy(p));Object.assign(A,{hood:0,rise:0,hot:.25,mus:0,gape:.16,tongue:0,lid:1,mad:0,roll:.2});Object.assign(M,A);U.uStone.value=1.15;U.uWound.value=3;U.uGulp.value=U.uWave.value=-2;BD.horns.forEach((e,i)=>e.visible=false);BD.fangs[0].visible=false;hp_.copy(P[0]);lk.subVectors(P[0],P[2]);lk.y*=.5;lk.normalize();shake=0;show(9);BD.G.visible=true;BD.shut()}
 // it is stone: nobody walks through it
 function hold(){const h=hero.position;if(hypot(h.x-GR[0],h.z-GR[1])>340){BD.G.visible=false;return}if(S.air&&S.vy>0)return;for(let i=0;i<N;i++){const p=P[i],r=thick(i/(N-1))*.9+.35,x=h.x-p.x,q=h.z-p.z,d=hypot(x,q);if(d<r&&h.y<p.y+r*.5){h.x=p.x+x/(d||1)*r;h.z=p.z+q/(d||1)*r}}}
 function readLetter(){S.letter=1;X.save();X.quest&&X.quest();X.sfx('rune',.5,.6,.2)}/* what is in it is told by the first scene of act eight */
 // what the king can do here with K
 function near(h){if(!S.isle)return null;where();if(S.serpDead&&!S.fang){const f=S.fangAt||GR;return{x:f[0],z:f[1],r:3.6,t:'Взять клык змея',go(){S.fang=1;X.save();X.quest&&X.quest();X.sfx('rune',.6,.8,.1);X.banner('Клык-ключ');FX.sparks(V(h.x,h.y+1.3,h.z),40,[3,1.2,.3],6,.12,.9);X.talk('Клык ещё горячий. На нём старые зарубки, как бородка ключа.')}}}
  if(S.fang&&!S.letter&&door&&!door.t&&!door.open)return{x:DR[0],z:DR[1],r:5.5,t:'Открыть дверь клыком',go(){door.t=.01;story=0;X.sfx('door',1,.45,.2);S.shake=.4;X.banner('Последняя дверь')}};return null}
 function at(){where();if(S.letter)return DR;if(S.fang)return DR;if(S.serpDead)return S.fangAt||GR;if(st!=='sleep')return GR;return RIM}
 function prog(){if(S.letter)return'';if(S.fang)return'Открой клыком дверь у столбов';if(S.serpDead)return'Возьми клык змея';if(st==='sleep')return'Поднимись к кратеру: змей проснётся';if(hypot(hero.position.x-GR[0],hero.position.z-GR[1])>32)return'Беги вниз по красным жилам к базальтовым столбам';return`Заставь змея промахнуться и врезаться в столб: ${stage} из 3`}
 function load(){where();ended=!!S.serpDead;if(S.letter||S.serpDead)build()}
 return{get doorA(){where();return Math.atan2(UX,UZ)},tick,step,hurt,near,at,prog,load,clear(){if(BD)BD.G.visible=false;rest=null;stop();ended=!!S.serpDead},start,get on(){return st!=='sleep'&&st!=='dead'},get z(){return z},get st(){return st},get stage(){return stage},get head(){return hp_},get body(){return P},go(n){last=n;go(n)},get skin(){return BD},get grove(){where();return GR},get door(){where();return DR},get cols(){return cols},frac(){return z?z.hp/z.max:0}}}
