// ===== the Night of Ash, fought for real. The dead walk to the middle of Solvik and hunt whoever is alive and near: the boy, his mother,
// his sister, the smith, the groom, the fisherman. Nobody falls unless a dead man has struck him. Wave comes after wave, each one heavier,
// and at last comes one whom a hammer cannot hurt
import * as THREE from 'three';
import {palmAt,BONE} from './foes.js';
import {fuse} from './work.js';
import {flameG,flameM} from './world.js';
import {HOUSES} from './village.js';
import * as HM from './hammer.js';import {N as NARR} from './narr.js';import {heed} from './live.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),{sin,cos,atan2,hypot,PI,min,max,random}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},rnd=(a,b)=>a+random()*(b-a),wrap=a=>atan2(sin(a),cos(a));
export const FALL={w:1,kneel:1,ax:[-.1,-.1],az:[-.5,.5],el:[-.2,-.2],tilt:1.1,hx:.7,jaw:.6};
const HIT={w:1,ax:[-.9,-.5],az:[-.4,.5],el:[-1,-.8],tilt:-.32,hx:-.3,jaw:.7},COVER={w:1,ax:[-1.55,-1.5],az:[-.55,.55],el:[-.35,-.35],tilt:-.08,hx:-.15,jaw:.6},CLING={w:1,kneel:1,ax:[-1.35,-1.35],az:[.12,-.12],el:[-1.25,-1.25],tilt:.38,hx:.2,jaw:.3};
// who is out tonight: how many blows he can take, whether he fights back
const KIN={asne:{hp:10,kin:1,sp:3.1},liv:{hp:8,kin:1,sp:3.3},sven:{hp:8,sp:3.2,arm:1},orm:{hp:6,sp:3},ulf:{hp:1e9,sp:3,arm:2},leif:{hp:5,sp:0,post:'bell'},tord:{hp:7,sp:0,post:'door'}},LEAVE=['ingrid','arne','solveig','astrid','tora'];
const WAVES=[{n:'Орда с холмов',T:36,l:['walk','walk','walk','walk','walk','walk']},{n:'Вторая волна',T:40,l:['walk','walk','run','brute','walk','run','walk','hound']},{n:'Третья волна',T:44,l:['walk','run','brute','walk','run','walk','brute','hound','walk']}];
// what he looks like when he is down: he lies, he gets on one knee, he is dragged away by the shoulders
export const RISE={w:1,kneel:1,ax:[-.9,-.5],az:[-.2,.25],el:[-.25,-.7],tilt:.75,hx:.25,jaw:.5};
// the people of this morning: [wave, second] after which nothing can save them, and what the boy sees
const FATE={leif:[0,16,'Звонарь Лейф погиб','Колокол обрывается на полузвоне. Лейф больше не звонит.'],tord:[1,14,'Мельник Торд погиб','Торд держит дверь спиной, пока Астрид бежит к погребу. Он и теперь не повышает голоса.'],sven:[1,30,'Конюх Свен погиб','Свен успел отпереть конюшню. Кобыла с новой подковой уходит в темноту.'],orm:[2,14,'Рыбак Орм погиб','Орм падает с крюком в руке. С тем самым, утренним.']};
const VOX=['Лив: «Эйрик!»','Асне: «Эйрик, сюда!»','Асне: «Не трогай её!»','Лив: «Мама!»'];
export function makeNight(X,A){const {S,hero,scene,FX,fx,cam}=X,{H,P,VC,fig,drop,who}=A,c=VC(),g=new THREE.Group();scene.add(g);
 S.hp=X.maxHp();const vg=document.createElement('div');vg.id='taleVig';vg.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:40;background:radial-gradient(ellipse at center,transparent 25%,#1a0204 100%);opacity:0;transition:opacity .5s';document.body.appendChild(vg);
 const N={t:0,wave:-1,rest:7,wt:0,over:0,exec:null,falls:0,dn:0,low:0,mv:0,lx:V(),fires:[],bodies:[],vox:0,st:'run'};S.taleNight=1;
 // ---- the straw burns: fire runs along the ridges of five houses. Two lights are enough for all of them
 const roof=new THREE.InstancedMesh(flameG,flameM,55),RF=[],mk=new THREE.Object3D();roof.frustumCulled=false;roof.renderOrder=4;g.add(roof);[0,1,2,4,5].forEach((k,i)=>{const [hx,hz,ry,w,d,hh]=HOUSES[k],x=c[0]+hx,z=c[1]+hz,y=H(x,z)+hh+d*.62+.2;N.fires.push([x,y+1.4,z]);
  for(let j=0;j<11;j++){const a=(j/10-.5)*w*1.05,b=rnd(-.42,.42)*d,f=V(x+a*cos(ry)+b*sin(ry),y-Math.abs(b)*1.24-.15,z-a*sin(ry)+b*cos(ry));RF.push({p:f,s:rnd(1.5,3.1),t0:1+i*1.6+Math.abs(j-3)*.7})}});
 // ---- sparks go up from every burning roof, grey ash comes down round him, and burnt beams drop from the eaves. Two meshes for all the sparks and the ash, one for the beams
 const EN=90,AN=140,emb=new THREE.InstancedMesh(new THREE.PlaneGeometry(.07,.07),new THREE.MeshBasicMaterial({color:0xff8a30,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}),EN),ash=new THREE.InstancedMesh(new THREE.PlaneGeometry(.06,.05),new THREE.MeshBasicMaterial({color:0x8a8480,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide}),AN);
 emb.frustumCulled=ash.frustumCulled=false;emb.renderOrder=5;g.add(emb,ash);const EP=[],AP=[],newE=e=>{const f=N.fires[(Math.random()*N.fires.length)|0];e.x=f[0]+rnd(-2.5,2.5);e.y=f[1]-rnd(.6,1.6);e.z=f[2]+rnd(-2.5,2.5);e.v=rnd(1.2,3);e.l=rnd(1.5,3.5);e.w=rnd(0,6)},newA=(e,h,top)=>{e.x=h.x+rnd(-9,9);e.z=h.z+rnd(-9,9);e.y=top?h.y+rnd(5,9):h.y+rnd(0,9);e.w=rnd(0,6);e.r=rnd(0,6)};
 for(let i=0;i<EN;i++){const e={};EP.push(e);newE(e);e.l=rnd(0,3.5)}for(let i=0;i<AN;i++){const e={};AP.push(e);newA(e,hero.position,0)}
 const bm=new THREE.MeshStandardMaterial({color:0x1c1410,roughness:1,emissive:0x5a1804,emissiveIntensity:.6}),BEAM=new THREE.InstancedMesh(new THREE.CylinderGeometry(.1,.12,3.2,7),bm,5),BM=[];BEAM.castShadow=true;BEAM.frustumCulled=false;g.add(BEAM);
 [0,1,2,4,5].forEach((k,i)=>{const [hx,hz,ry,w,d]=HOUSES[k],q=d/2+.7,a=(i%2?.6:-.6)*w*.35,x=c[0]+hx+sin(ry)*q+cos(ry)*a,z=c[1]+hz+cos(ry)*q-sin(ry)*a;BM.push({x,z,ry,y0:H(x,z)+2.75,t0:24+i*9,f:0,done:0})});
 const m3=new THREE.Object3D();
 function cinders(dt){const h=hero.position,t=N.t;for(let i=0;i<EN;i++){const e=EP[i];e.l-=dt;e.y+=e.v*dt;e.x+=(.6+.4*sin(t*.7+e.w))*dt;e.z+=.3*sin(t*1.3+e.w)*dt;if(e.l<=0||!N.fires.length)newE(e);m3.position.set(e.x,e.y,e.z);m3.quaternion.copy(cam.quaternion);m3.scale.setScalar(cl(e.l,0,1)*(.7+.3*sin(t*20+e.w)));m3.updateMatrix();emb.setMatrixAt(i,m3.matrix)}emb.instanceMatrix.needsUpdate=true;
  for(let i=0;i<AN;i++){const e=AP[i];e.y-=(.35+.15*sin(e.w))*dt;e.x+=(.5+.3*sin(t*.5+e.w))*dt;e.z+=.25*cos(t*.9+e.r)*dt;e.r+=dt*2;if(e.y<H(e.x,e.z)||Math.abs(e.x-h.x)>10||Math.abs(e.z-h.z)>10)newA(e,h,1);m3.position.set(e.x,e.y,e.z);m3.rotation.set(e.r,e.w+e.r*.7,0);m3.scale.setScalar(1);m3.updateMatrix();ash.setMatrixAt(i,m3.matrix)}ash.instanceMatrix.needsUpdate=true;
  BM.forEach((b,i)=>{if(t>b.t0&&!b.done){b.f=min(1,b.f+dt*(.4+2.4*b.f));if(b.f>=1){b.done=1;const p=V(b.x,H(b.x,b.z)+.2,b.z),v=cl(1-Math.hypot(h.x-b.x,h.z-b.z)/35);X.thud(.6*v,40);X.sfx('door',.4*v,.5,.05);X.shake(.25*v);FX.sparks(p,30,[3,1.4,.4],5,.08,.6)}}const k=b.f*b.f;m3.position.set(b.x,b.y0-k*(b.y0-H(b.x,b.z)-.15),b.z);m3.rotation.set(0,b.ry,PI/2-k*.3+(b.done?.08:0));m3.scale.setScalar(t>b.t0-20?1:.001);m3.updateMatrix();BEAM.setMatrixAt(i,m3.matrix)});BEAM.instanceMatrix.needsUpdate=true;bm.emissiveIntensity=.45+.25*sin(t*6)}
 const L=A.lamps();for(const l of L){l.color.setHex(0xff5a1a);l.distance=30;l.intensity=0}// the lamps of the village are used again: a new light would stop the picture for a second
 const tw=new THREE.MeshStandardMaterial({color:0x4a3422,roughness:1}),stick=new THREE.CylinderGeometry(.025,.032,1.1,6);
 // ---- behind the ones who are here come the ones who are not here yet: a line of torches on the hills, and over it somebody as high as a tower
 const HA=2.885,FN=46,far_=new THREE.InstancedMesh(flameG,flameM,FN),FT=[],dark=new THREE.MeshBasicMaterial({color:0x080306,fog:false});far_.frustumCulled=false;far_.renderOrder=4;g.add(far_);
 for(let i=0;i<FN;i++)FT.push({a:HA+(i/(FN-1)-.5)*1.5+rnd(-.02,.02),r:rnd(0,9),q:rnd(0,6)});const troll=(()=>{const S_=(x)=>new THREE.SphereGeometry(x,12,9),C_=(a,b,l)=>new THREE.CylinderGeometry(a,b,l,9),q=new THREE.Group(),part=(L,x,y,z)=>{const m=fuse(L,dark);m.castShadow=m.receiveShadow=m.frustumCulled=false;m.position.set(x,y,z);q.add(m);return m};
  part([[S_(.42),0,[0,1.1,0],[0,0,0],[1.15,1.05,.95]],[S_(.4),0,[0,1.52,.04],[0,0,0],[1.5,.85,1]],[S_(.17),0,[0,1.83,.3],[0,0,0],[1,1.05,1.1]],[S_(.1),0,[0,1.74,.44],[0,0,0],[1.3,.7,1]],...[-1,1].flatMap(e=>[[new THREE.ConeGeometry(.045,.3,6),0,[e*.15,1.98,.24],[0,0,-e*.55]],[new THREE.ConeGeometry(.025,.13,5),0,[e*.08,1.82,.52]],[S_(.23),0,[e*.56,1.6,0]]]),...[0,1,2,3].map(i=>[new THREE.ConeGeometry(.05,.24,5),0,[(i-1.5)*.17,1.86-.04*Math.abs(i-1.5),-.16],[-.5,0,-(i-1.5)*.2]])],0,0,0);
  const arm=e=>part([[C_(.15,.12,.62),0,[0,-.3,0]],[C_(.14,.17,.6),0,[e*.03,-.8,.06],[-.18,0,0]],[S_(.17),0,[e*.03,-1.12,.12]],...(e>0?[[C_(.05,.16,1.35),0,[.05,-1.3,.62],[1.15,0,0]]]:[])],e*.62,1.58,.02),leg=e=>part([[C_(.2,.16,.5),0,[0,-.22,0]],[C_(.16,.2,.46),0,[0,-.62,.02]],[S_(.2),0,[0,-.86,.1],[0,0,0],[1,.55,1.4]]],e*.24,.9,0);
  return{g:q,a:[arm(-1),arm(1)],l:[leg(-1),leg(1)]}})();troll.g.scale.setScalar(8);g.add(troll.g);
 const hz_=(()=>{const q=document.createElement('canvas');q.width=128;q.height=64;const e=q.getContext('2d'),d=e.createRadialGradient(64,64,2,64,64,62);d.addColorStop(0,'rgba(255,96,30,.95)');d.addColorStop(.4,'rgba(190,40,14,.5)');d.addColorStop(1,'rgba(90,8,4,0)');e.fillStyle=d;e.fillRect(0,0,128,64);const o=new THREE.Mesh(new THREE.PlaneGeometry(150,46),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(q),transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));o.position.set(c[0]+sin(HA)*112,32,c[1]+cos(HA)*112);o.rotation.y=HA+PI;o.renderOrder=-1;g.add(o);return o})();
 function hills(dt){const on=N.st==='run'||N.st==='exec',k=cl(N.t/90);far_.visible=troll.g.visible=hz_.visible=on;hz_.material.opacity=(.8+.2*k)*sm(N.t/4)*(.94+.06*sin(N.t*2.3));if(!on)return;const R=58-14*k;FT.forEach((f,i)=>{const r=R+f.r,x=c[0]+sin(f.a)*r,z=c[1]+cos(f.a)*r;mk.position.set(x,H(x,z)+1.9+.12*Math.abs(sin(N.t*3+f.q)),z);mk.scale.setScalar(1.15+.18*sin(N.t*8+f.q));mk.updateMatrix();far_.setMatrixAt(i,mk.matrix)});far_.instanceMatrix.needsUpdate=true;
  const p=troll.g.position,a=HA+.16*sin(N.t*.035),r=78-9*k;p.set(c[0]+sin(a)*r,0,c[1]+cos(a)*r);p.y=max(H(p.x,p.z),14.5)-1.2+.5*Math.abs(sin(N.t*.9));troll.g.rotation.y=HA+PI+.1*sin(N.t*.45);troll.g.rotation.z=.035*sin(N.t*.9);const w=sin(N.t*.9);troll.a[0].rotation.x=-.12+.3*w;troll.a[1].rotation.x=-.2-.22*w;troll.l[0].rotation.x=-.32*w;troll.l[1].rotation.x=.32*w
  if((N.foot=(N.foot??3)-dt)<=0){N.foot=3.5;X.thud(.22,30)}}
 // ---- the living
 const men=[];const add=(k,o)=>{const D=KIN[k]||{hp:3,sp:3,go:1};if(!o)return;o.nt={k,...D,max:D.hp,cd:0,run:0,tired:0,u:0};o.cp=null;o.hug=0;men.push(o);return o};
 for(const k of Object.keys(KIN))add(k,who(k));
 const jarl=fig('gunnar',c[0]-5+sin(.22)*4.6,c[1]-18+cos(.22)*4.6);jarl.nt={k:'gunnar',gone:1};jarl.g.rotation.y=.22;N.bell=1.6;
 {const [fx_,fz]=P('fire');LEAVE.forEach((k,i)=>{const o=fig(k,fx_+sin(i*1.3)*2.2,fz+cos(i*1.3)*2.2);if(k==='arne'||k==='solveig')o.g.scale.setScalar(.7);o.nt={k,hp:9,max:9,sp:2.9+.1*i,go:1,cd:0};men.push(o)})}
 const door=[c[0]-4.2,c[1]-14.4],live=o=>o&&o.nt&&!o.nt.dead&&!o.nt.gone,kin=()=>men.filter(o=>live(o)&&o.nt.kin),dist=(a,x,z)=>hypot(a.g.position.x-x,a.g.position.z-z);
 const smith=who('ulf'),hs=HM.makeHammer(),hm=HM.hammerMesh();g.add(hm);
 // ---- whom does this dead man want: the nearest living one, the boy among them. Null means the boy himself
 const FULL=2,hunters=(o,z)=>X.zombies.reduce((n,q)=>n+(q!==z&&!q.dead&&q.night&&q.man===o?1:0),0);/* two dead men at most go for one neighbour before his hour: the whole horde fell on them one by one and three were gone in the first half-minute */
 function want(z){const p=z.g.position,h=hero.position;let b=null,bd=S.down>0||N.low||N.dn>0?1e9:hypot(h.x-p.x,h.z-p.z)*(z.boy||1);for(const o of men){if(!live(o)||o.nt.go||FATE[o.nt.k]&&!o.nt.doom&&hunters(o,z)>=FULL)continue;const d=dist(o,p.x,p.z)*(o.nt.doom?.12:o.nt.post?1.1:o.nt.kin?[1.7,1.4,1.05][max(0,N.wave)]:o.nt.arm===2?1.25:1.05)*(o===z.man?.82:1);if(d<bd){bd=d;b=o}}return b}
 function hunt(z,dt){if(z.exec){const q=z.g.position;if(!N.low&&!N.dn&&hypot(hero.position.x-q.x,hero.position.z-q.z)<7){z.man=null;z.prey=X.prey;return null}const k=kin();z.man=k.sort((a,b)=>dist(a,z.g.position.x,z.g.position.z)-dist(b,z.g.position.x,z.g.position.z))[0]||null}else if(!z.man||!live(z.man)||(z.wn=(z.wn||0)-dt)<=0){z.wn=rnd(.5,.9);z.man=want(z)}if(!z.man)z.prey=X.prey;return z.man}
 // a blow of the dead lands on a living one
 function struck(z,o){const n=o.nt;if(!live(o)||n.go)return;const p=o.g.position,q=z.g.position,d=hypot(p.x-q.x,p.z-q.z)||1;n.hp-=z.type==='brute'?2:1;if(FATE[n.k]&&!n.doom)n.hp=max(1,n.hp);/* he holds until his hour comes */n.hurt=.5;o.hit=.12;n.kx=(p.x-q.x)/d*2.6;n.kz=(p.z-q.z)/d*2.6;X.sfx('hit',cl(.6-dist(o,hero.position.x,hero.position.z)/60),.7,.1);for(let i=0;i<5;i++)fx.push({o:X.puff(V(p.x,p.y+1.1,p.z),0x5a0c08,rnd(.1,.24),.8),t:rnd(.25,.5),s:.3,mat:1,v:V(rnd(-1,1),rnd(.3,1.6),rnd(-1,1))});
  if(n.kin&&N.vox<=0){N.vox=6;X.talk(n.k==='liv'?VOX[random()<.5?0:3]:VOX[1+(random()*2|0)])}if(n.hp<=0)die(o,z)}
 function die(o,z){const n=o.nt;n.dead=1;o.cp=FALL;o.fall=0;N.bodies.push(o);X.sfx('hit',.7,.55,.1);const f=FATE[n.k];X.banner(f?f[2]:{asne:'Мать погибла',liv:'Лив погибла'}[n.k]||'');if(f)X.talk(f[3]);if(n.kin&&!kin().length&&N.st!=='blow')toLoss()}
 // when his own are gone, the silence waits for the rest of those whose hour has come: a dead man goes to each of them and strikes them down where he can see it
 const fated=()=>Object.keys(FATE).map(who).filter(live);function toLoss(){if(N.st==='loss')return;if(!fated().length)return loss();if(!N.pend){N.pend=1;N.pw=0;N.ps=0}}
 // ---- those who stay at their place: Leif rings while he can, Tord keeps his door shut with his back
 function posts(dt){const F=foes();jarl.cp={w:.7,ax:[-.15,-.2],az:[-.05,.06],el:[-.3,-.3],tilt:-.02,hx:.02+.06*sin(N.t*.5),jaw:.02,soft:1};jarl.g.position.y=H(jarl.g.position.x,jarl.g.position.z);A.anim(jarl,dt);if(!N.jarl&&N.wave===1&&N.wt>5&&!S.talkOn){N.jarl=1;X.talk('Ярл Гуннар стоит на своём пороге с пустыми руками. Мёртвые проходят мимо него.')}
  const l=who('leif');if(live(l)){if((N.bell-=dt)<=0){N.bell=1.5;const d=dist(l,hero.position.x,hero.position.z);X.sfx('clang',cl(.75-d/90,.2,.7),.32,.1)}const k=sin(N.bell/1.5*PI*2);l.g.rotation.y=.9;l.cp={w:1,ax:[-2.2-.5*k,-2.3-.5*k],az:[.1,-.1],el:[-.5+.3*k,-.5+.3*k],tilt:.12-.14*k,hx:-.2,jaw:.15};A.anim(l,dt)}
  const m=who('tord');if(live(m)){m.g.rotation.y=-.75;m.cp=m.nt.hurt>.2?HIT:{w:1,ax:[-.35,-.35],az:[-.95,.95],el:[-.15,-.15],tilt:-.1,hx:.05,jaw:.2+.1*sin(N.t*7)};A.anim(m,dt)}
  if(N.pend&&N.st!=='loss'){N.pw+=dt;const L=fated();for(const o of L){o.nt.doom=1;o.nt.hp=min(o.nt.hp,1)}if(!L.length){if(!N.lw){N.lw=1;X.after(1.6,loss)}}else{if(!foes().length&&(N.ps-=dt)<=0){N.ps=8;const o=L[0],an=atan2(o.g.position.x-c[0],o.g.position.z-c[1]);spawn('walk',an,24)}if(N.pw>60)for(const o of L)die(o)}}
  // nobody can be saved for ever: the dead find each of them in his hour
  for(const k in FATE){const o=who(k),[w_,s_]=FATE[k];if(live(o)&&!o.nt.doom&&(N.wave>w_||N.wave===w_&&N.wt>s_)&&!A.busy()&&!S.talkOn){o.nt.doom=1;o.nt.hp=min(o.nt.hp,2)}if(live(o)&&o.nt.doom){const z=F.sort((a,b)=>dist(o,a.g.position.x,a.g.position.z)-dist(o,b.g.position.x,b.g.position.z))[0];if(z&&!z.exec){z.man=o;z.wn=1}}}}
 // ---- how it begins: the bell, the hills on fire with torches. Mother and sister run home by themselves, he may already go where he wants
 function prelude(){X.talk(...NARR.bell);X.sfx('horn',.5,.5,.1);N.rest=max(N.rest,6.5);N.look=1.8}
 // ---- a wave
 function spawn(ty,a,r,o={}){const x=c[0]+sin(a)*r,z=c[1]+cos(a)*r,m=X.foe(ty,x,z,{now:1,keep:12,...o});m.night=1;m.boy=rnd(.6,1.05);m.g.rotation.y=a+PI;if(o.torch){const t=new THREE.Group(),s=new THREE.Mesh(stick,tw),f=new THREE.Mesh(flameG,flameM);f.position.y=.52;f.scale.setScalar(.4);f.frustumCulled=false;f.renderOrder=4;t.add(s,f);t.position.set(-.42,1.55,.34);t.rotation.x=.25;m.g.add(t);m.torch=t}return m}
 function wave(i){const W=WAVES[i];N.wave=i;N.wt=0;X.banner(W.n);/* the eye turns for a breath to the hills the horde comes from, then it is his again */if(!N.low&&!N.dn)N.look=1.4;X.sfx('horn',.5,.6,.1);const a0=2.885;W.l.forEach((ty,j)=>spawn(ty,a0+[0,2.2,-2.1][i?j%(i+1):0]+rnd(-.5,.5),rnd(30,40)+j*.7,{torch:ty==='walk'&&j%2===0}))}
 const foes=()=>X.zombies.filter(z=>z.night&&!z.dead);
 // the last one: iron from head to foot. He does not look at the boy
 function executioner(r0=34){N.st='exec';N.wt=0;X.sfx('roar',.9,.5,.1);X.shake(.6);X.banner('Палач Орды');if(N.low)X.talk('Земля дрожит. Сквозь дым идёт Палач Орды. Ему больше никто не мешает.');else X.talk('Земля дрожит. Через частокол огня идёт Палач Орды.','Ульф: «Эйрик! Его молотом не взять! Уводи их!»');const a0=2.885,z=spawn('brute',a0,r0,{hp:40});z.exec=1;z.iron=1;z.T={...z.T,size:z.T.size*1.45};z.g.scale.setScalar(z.T.size);z.sp*=1.45;N.exec=z;for(let i=0;i<5;i++)spawn(i%2?'run':'walk',a0+rnd(-.8,.8),rnd(34,42),{torch:i%2===0})}
 // ---- he is seventeen and has only a hammer: the Horde beats him to the ground. Twice he gets up, the third time he cannot
 function fell(){if(['flee','warn','loss','blow'].includes(N.st)||N.low||N.dn>0||A.busy()){S.hp=max(S.hp,N.st==='flee'?X.maxHp()*.3:1);return true}
  N.falls++;S.hp=1;S.dash=0;S.air=false;N.lx.copy(hero.position);X.thud(.8,45);X.sfx('hit',.8,.5,.05);X.shake(.7);
  if(N.falls>2||N.st==='exec'){lie();return true}
  N.dn=3.6;X.banner(['Эйрика сбили с ног','Он снова на земле'][N.falls-1]);X.talk(['Ульф: «Вставай, мальчик! Вставай! Они идут к твоей матери!»','Лив кричит: «Эйрик!» В глазах темно, молот тяжелее, чем утром.'][N.falls-1]);return true}
 function lie(){N.low=1;N.lowT=0;N.lx.copy(hero.position);S.hp=1;X.banner('Он больше не может встать');X.talk('Удар сбивает его в грязь. Молот остаётся лежать в траве.','Он видит их сквозь дым. Подняться он не может, может только ползти.');if(N.st==='run')executioner(20)}
 // ---- the blow falls before his eyes: the executioner does not hurry, nobody can reach them in time. If the boy stands in the way, one sweep throws him down
 function blow(){N.st='blow';const z=N.exec,K=kin(),a=K.find(o=>o.nt.k==='asne'),l=K.find(o=>o.nt.k==='liv'),v0=a||l;if(!v0||!z)return loss();const p=v0.g.position,q=z.g.position,an=atan2(p.x-q.x,p.z-q.z),nx=sin(an),nz=cos(an),h=hero.position;z.cine=1;for(const o of[a,l])if(o)o.nt.held=1;N.spot=[p.x,p.z];
  if(l&&l!==v0){l.g.position.set(p.x+nx*.75-nz*.2,0,p.z+nz*.75+nx*.2);l.g.position.y=H(l.g.position.x,l.g.position.z)}
  const from=q.clone(),to=V(p.x-nx*2.5,0,p.z-nz*2.5),far=hypot(to.x-from.x,to.z-from.z),come=cl(far/6,.15,1.6);let t=-come,b1=0,b0=0;X.talk(a?'Асне закрывает Лив собой.':'Лив закрывает лицо руками.');
  const cn=A.scene({men:[a,l,z].filter(Boolean),run(dt){t+=dt;if(t<.6)N.look=.4;
    if(t<0){const k=1+t/come;q.lerpVectors(from,to,k);q.y=H(q.x,q.z);z.g.rotation.y=an;z.hitCd=1;X.pose(z,dt,{x:p.x,z:p.z,king:1})}else{q.set(to.x,H(to.x,to.z),to.z);z.g.rotation.y=an;z.hitCd=max(.02,1.02-t*.55);X.pose(z,dt,{x:p.x,z:p.z,king:1})}
    if(!b0&&!N.low&&hypot(h.x-q.x,h.z-q.z)<3.6){b0=1;N.low=1;N.lx.copy(h);S.hp=1;X.sfx('hit',1,.45,.05);X.thud(1,38);X.shake(1);X.banner('Удар сбивает его в грязь')}
    if(a){a.g.rotation.y=an+PI;a.cp=COVER;A.anim(a,dt)}if(l){l.g.rotation.y=an+PI;l.cp=a?CLING:COVER;A.anim(l,dt)}
    if(!b1&&t>1.75){b1=1;X.sfx('hit',.9,.45,.05);X.thud(1,40);X.shake(.9);S.hush=1;const b=A.black();b.style.opacity=1;setTimeout(()=>{b.style.transition='opacity 1.4s';b.style.opacity=0;setTimeout(()=>b.remove(),1500)},140);for(const o of[a,l])if(o&&!o.nt.dead){o.nt.dead=1;o.nt.held=0;o.cp=FALL;o.fall=0;N.bodies.push(o)}}
    if(t>2.7){A.unscene(cn);z.cine=0;z.hp=0;X.gone(z);toLoss()}}})}
 // ---- silence. The dead have gone on. He gets up and goes to them, slowly; then the smith comes for him
 function loss(){if(N.st==='loss')return;N.st='loss';N.wt=0;S.hush=1;for(const z of foes())X.gone(z);N.exec=null;const B=N.bodies.filter(o=>o.nt.kin),b=B[B.length-1]||who('asne')||A.me,p=b.g.position.clone(),h=hero.position,toy=A.toy(),u=smith;N.spot=[p.x,p.z];
  if(toy){const x=p.x+.85,z=p.z+.45;toy.position.set(x,H(x,z)+.06,z);toy.rotation.set(.1,1.1,1.35);toy.visible=true}
  if(N.low||N.dn>0){N.low=0;N.dn=0}S.hp=max(S.hp,X.maxHp()*.45);S.heavy=.42;X.talk(NARR.loss[0]);let t=0,near=0,said=0;
  if(u)u.nt.held=1;const cn=A.scene({men:[u].filter(Boolean),off(){S.heavy=0;if(u&&u.nt)u.nt.held=0},run(dt){t+=dt;if(t<1.2)N.look=.4;if(hypot(h.x-p.x,h.z-p.z)<3.2)near+=dt;if(random()<dt*14)fx.push({o:X.puff(V(h.x+rnd(-2,2),h.y+rnd(1.5,3),h.z+rnd(-2,2)),0x6a625c,rnd(.02,.05),.8),t:rnd(1.6,2.6),s:.02,mat:1,v:V(rnd(-.2,.2),rnd(-.7,-.35),rnd(-.2,.2))});
    if(near>3.4||t>11){/* he is not left here: the smith runs up and takes him by the shoulder */if(!u||u.fall){A.unscene(cn);done();return}const q=u.g.position,d=hypot(q.x-h.x,q.z-h.z);if(!said){said=1;if(d>16){const a=S.camYaw+PI*.8;q.set(h.x+sin(a)*13,0,h.z+cos(a)*13);X.push(q,.5)}}u.tx=h.x;u.tz=h.z;u.cp=null;if(d>1.5)A.walk(u,dt,min(6,2+d));else{A.unscene(cn);done()}}
    else if(u)A.anim(u,dt)}});
  function done(){X.sfx('hit',.3,.6,.1);X.talk(NARR.loss[1]);S.hush=0;N.st='flee';N.wt=0;A.lost()}}
 // ---- every frame
 function people(dt){const F=foes(),h=hero.position,K=kin();for(const o of men){const n=o.nt,p=o.g.position;if(!n||n.dead||n.gone||n.held)continue;n.cd-=dt;if(n.post){n.hurt=max(0,(n.hurt||0)-dt);continue}n.hurt=max(0,(n.hurt||0)-dt);if(n.kx||n.kz){p.x+=n.kx*dt;p.z+=n.kz*dt;n.kx*=1-min(1,dt*5);n.kz*=1-min(1,dt*5)}
   if(n.go){o.tx=door[0];o.tz=door[1];o.fear=1;if(dist(o,...door)<1.5){n.gone=1;o.g.visible=false;X.sfx('door',.2,1,.1)}else A.walk(o,dt,n.sp);continue}
   let f=null,fd=1e9;for(const z of F){const d=dist(o,z.g.position.x,z.g.position.z)-.4*(z.g.scale.x-1);if(d<fd){fd=d;f=z}}
   let tx=p.x,tz=p.z,sp=0;const [mx,mz]=P('home');
   if(n.arm){// the smith and the groom stand and strike
    const post=n.arm===2?[c[0]-3,c[1]+2]:[c[0]+4,c[1]+3];if(n.arm===2&&N.dn>0&&near_(p,h)>3.2){tx=h.x;tz=h.z;sp=4.6}else if(f&&fd<11&&(!n.hurt||n.arm===2)){const q=f.g.position,rs=1.15+.4*f.g.scale.x;if(fd>rs){tx=q.x;tz=q.z;sp=n.sp}else{o.g.rotation.y+=wrap(atan2(q.x-p.x,q.z-p.z)-o.g.rotation.y)*min(1,dt*9);if(n.cd<=0){n.cd=n.arm===2?1.35:1.7;n.u=.45;if(n.arm===2)HM.strike(hs,['side','back','over'][n.i=((n.i||0)+1)%3]);n.f=f}}}else if(dist(o,...post)>2){tx=post[0];tz=post[1];sp=2.4}
    if(n.arm===2&&N.st==='flee'){const[px,pz]=P('pit'),dh=hypot(h.x-p.x,h.z-p.z);if(hypot(px-p.x,pz-p.z)>3){tx=px;tz=pz;sp=dh>13?1.1:dh>7?3.2:5.6}else{tx=p.x;tz=p.z;sp=0}n.u=0}
    if(n.u>0&&(n.u-=dt)<=0&&n.f&&!n.f.dead&&dist(o,n.f.g.position.x,n.f.g.position.z)<2.4+.4*n.f.g.scale.x){if(n.f.iron){FX.sparks(X.chest(n.f),10,[2,1.2,.4],4,.1,.3);X.sfx('clang',.3,.8,.1)}else{X.hitFoe(n.f,n.arm===2?26:16);const q=n.f.g.position,d=hypot(q.x-p.x,q.z-p.z)||1;q.x+=(q.x-p.x)/d*.5;q.z+=(q.z-p.z)/d*.5;n.f.stun=max(n.f.stun||0,.35)}}}
   else{// the others run from the nearest one, towards the boy and his hammer; out of breath they stop
    const ex=N.exec&&n.kin,near=hypot(h.x-p.x,h.z-p.z);if(n.k==='liv'&&K.length>1){const a=K.find(q=>q.nt.k==='asne');if(a){const q=a.g.position;tx=q.x-sin(a.g.rotation.y)*.9;tz=q.z-cos(a.g.rotation.y)*.9;if(hypot(tx-p.x,tz-p.z)>.7)sp=n.sp+.3}}
    else if(f&&fd<(ex?9:6.5)&&n.tired<=0){const q=f.g.position,ax=(p.x-q.x)/fd,az=(p.z-q.z)/fd;let bx=h.x-p.x,bz=h.z-p.z;const bl=hypot(bx,bz)||1;bx/=bl;bz/=bl;const k=near<3?.0:near<26?.75:.2,cx=(c[0]-p.x)/40,cz=(c[1]-p.z)/40;tx=p.x+(ax+bx*k+cx)*4;tz=p.z+(az+bz*k+cz)*4;sp=n.sp*(ex?.72:1);n.run+=dt;if(n.run>3.6){n.run=0;n.tired=ex?2.2:1.5}}
    else if(n.tired>0){n.tired-=dt}else if(near<16&&near>3.2&&F.length){tx=h.x;tz=h.z;sp=2.6}else if(!F.length||N.wave<0){const t_=n.kin?(near<18&&N.wave>=0?[h.x,h.z]:[mx+(n.k==='liv'?1.2:0),mz+1.2]):[c[0]+3,c[1]+6];if(hypot(t_[0]-p.x,t_[1]-p.z)>2.4){tx=t_[0];tz=t_[1];sp=N.wave<0?n.sp:2}}
    n.run=max(0,n.run-(sp?0:dt));o.fear=f&&fd<9?1:0}
   if(n.hurt>.25)sp=0;o.tx=tx;o.tz=tz;const x0=p.x,z0=p.z;
   if(n.arm===2){o.cp=HM.hold(hs,dt,{ready:!!f&&fd<9,sp:o.b.v||0,ph:o.b.ph})}else o.cp=n.hurt>.2?HIT:n.arm&&n.cd>1.2?{w:1,ax:[-.5,-2.7+4.2*(1.7-n.cd)],az:[-.2,.2],el:[-.7,-.4],tilt:.1+.5*(1.7-n.cd),hx:.1,jaw:.3}:null;
   A.walk(o,dt,sp);X.push(p,.35);p.y=H(p.x,p.z);
   // round the corner of a house
   if(sp>.5){const m=hypot(p.x-x0,p.z-z0);n.st=(n.st||0)+(m<sp*dt*.3?dt:-dt);if(n.st<0)n.st=0;if(n.st>.35){n.st=0;const a=atan2(tx-p.x,tz-p.z)+(n.sd=-(n.sd||1))*1.5;p.x+=sin(a)*.4;p.z+=cos(a)*.4}}
   if(n.arm===2){HM.place(hm,hs,p,o.g.rotation.y,o.g.scale.x,palmAt(o,BONE.HAR,V()))}}
  hm.visible=live(smith)&&smith.g.visible}
 const near_=(p,h)=>hypot(p.x-h.x,p.z-h.z);
 function step(dt){N.t+=dt;N.wt+=dt;N.vox-=dt;S.clock=Math.floor(S.clock)+.88;/* the night does not end by itself */const h=hero.position;if(N.look>0){N.look-=dt;const e=N.spot||[c[0]+sin(HA)*60,c[1]+cos(HA)*60];heed(S,hero,...e,dt,2)}
  RF.forEach((f,i)=>{mk.position.copy(f.p);mk.scale.setScalar(max(.01,f.s*sm((N.t-f.t0)/3)*(1+.1*sin(N.t*7+f.p.x))));mk.updateMatrix();roof.setMatrixAt(i,mk.matrix)});roof.instanceMatrix.needsUpdate=true;hills(dt);cinders(dt);
  if((N.lt=(N.lt||0)-dt)<=0){N.lt=.5;N.fires.sort((a,b)=>hypot(a[0]-h.x,a[2]-h.z)-hypot(b[0]-h.x,b[2]-h.z))}L.forEach((l,i)=>{const f=N.fires[i];l.position.lerp(w.set(...f),i||l.intensity<1?1:min(1,dt*2));l.intensity=(24+7*sin(N.t*9+i*2))*sm(N.t/6)});
  for(const f of N.fires)if(random()<dt*4.5)fx.push({o:X.puff(V(f[0]+rnd(-1.5,1.5),f[1]+rnd(0,2),f[2]+rnd(-1.5,1.5)),random()<.4?0xff6a1a:0x1a1412,rnd(.8,2),.7,random()<.4),t:rnd(.8,1.6),s:1.6,mat:1,v:V(rnd(-.5,.5),rnd(2,4),rnd(-.5,.5))});
  if(N.st==='flee'&&S.hp<X.maxHp()*.3)S.hp=X.maxHp()*.3;const F=foes();vg.style.opacity=A.busy()||N.st==='flee'?0:N.low?.95:N.dn>0?.85:cl(.75-S.hp/X.maxHp()*1.5);
  // on the ground: he does not move, then crawls at most
  if(N.dn>0||N.low){S.dash=0;S.slash=0;if(S.air){S.air=false;S.vy=0}const dx=h.x-N.lx.x,dz=h.z-N.lx.z,d=hypot(dx,dz),mx=N.low?.95*dt:0;if(d>mx){h.x=N.lx.x+(d?dx/d*mx:0);h.z=N.lx.z+(d?dz/d*mx:0)}h.y=H(h.x,h.z);N.mv=N.low&&hypot(h.x-N.lx.x,h.z-N.lx.z)>.002?.35:max(0,N.mv-dt);N.lx.copy(h);S.hp=max(1,min(S.hp,X.maxHp()*.05))}
  if(N.dn>0&&(N.dn-=dt)<=0){N.dn=0;S.hp=X.maxHp()*[.6,.45][min(1,N.falls-1)];for(const z of F){const q=z.g.position,ax=q.x-h.x,az=q.z-h.z,l=hypot(ax,az)||1;if(l<3.4){q.x+=ax/l*.9;q.z+=az/l*.9;z.stun=max(z.stun||0,.7)}}}
  if(N.low&&!A.busy()&&N.st==='exec'&&(N.lowT+=dt)>12)return blow();
  for(const z of F)z.keep=12;if(!A.busy()){people(dt);posts(dt)}
  if(N.st==='run'){if(!F.length&&N.wave>=0&&!N.clear){N.clear=1;N.rest=N.wave<2?8:6;const k=kin();for(const o of men)if(live(o)&&o.nt.hp<99)o.nt.hp=min(o.nt.max,o.nt.hp+2);X.banner(k.length?N.wave<2?'Волна отбита. Мать и Лив живы':'Тишина. Слишком долгая':'Волна отбита');if(k.length>1)X.talk(['Лив выглядывает из-за матери: «Они ушли?»','Асне гладит её по голове и смотрит на холмы: «Рядом со мной, Лив».','На холмах снова загораются факелы. Их больше, чем было.'][N.wave])}
   else if((N.rest-=dt)<=0&&(!F.length||N.wt>(N.wave<0?0:WAVES[N.wave].T))){if(N.wave+1<WAVES.length){wave(N.wave+1);N.rest=3;N.clear=0}else executioner()}}
  if(N.st==='exec'){const z=N.exec,k=kin();if(!k.length)toLoss();else if(z&&!z.dead){const d=min(...k.map(o=>dist(o,z.g.position.x,z.g.position.z)));if(d<2.9||N.wt>40)blow()}else blow()}
  // they come after him while he runs to the cliff
  if(N.st==='flee'&&F.length<5&&N.wt>2){N.wt=0;const a=atan2(h.x-c[0],h.z-c[1])+PI+rnd(-.7,.7),r=rnd(14,20),m=X.foe(random()<.3?'run':'walk',h.x+sin(a)*r,h.z+cos(a)*r,{now:1,keep:12});m.night=1;m.prey=X.prey}
  if(S.hush&&(N.beat=(N.beat||0)-dt)<=0){N.beat=.95;X.beep(52,.18,'sine',.35,.6);setTimeout(()=>X.beep(46,.16,'sine',.28,.6),180)}}
 const w=V(),w_=V();
 // a saved game from the way to the barrow: the blow has fallen, the roofs burn, Ulf is beside him
 function flee(){N.t=30;N.wave=WAVES.length-1;for(const o of men){const n=o.nt;if(!n||n.k==='ulf'||o===smith)continue;if(n.kin||FATE[n.k]){n.dead=1;n.go=0;o.cp=FALL;o.fall=6;N.bodies.push(o)}else{n.gone=1;o.g.visible=false}}const h=hero.position;if(smith){smith.g.position.set(h.x+1.6,H(h.x+1.6,h.z+.8),h.z+.8)}A.toy();S.hp=X.maxHp();N.st='flee';N.wt=0;A.lost()}
 return{prelude,flee,step,hunt,struck,fell,get low(){return N.low||N.dn>0},get st(){return N.st},N,men,kin,
  // the words of the quest: who is alive, how many are left
  text(){if(N.st==='flee')return null;if(N.st==='loss')return'<b>Подойди к ним</b><span></span>';const F=foes().length,k=kin(),nm={asne:'мать',liv:'Лив'};return`<b>${N.st==='exec'||N.st==='blow'?'Палач идёт к матери и Лив':N.low?'Ползи к ним':'Защити мать и Лив'}</b><span>${N.st==='run'&&!N.low?'Продержись, сколько сможешь. ':''}${k.length?'Живы: '+k.map(o=>nm[o.nt.k]).join(' и '):''}${F?'. Врагов рядом: '+F:''}</span>`},
  at(){if(N.st==='loss'||N.st==='blow')return N.spot;const k=kin();if(!k.length)return P('home');const p=k[0].g.position;return[p.x,p.z]},
  // the fires go on, the dead are gone: for the talk at the cliff
  hold(){N.st='warn';vg.style.opacity=0;for(const z of [...X.zombies])if(z.night)X.gone(z)},
  end(){S.heavy=0;vg.remove();dark.dispose();hz_.material.map.dispose();hz_.material.dispose();A.lampsBack();scene.remove(g);for(const z of [...X.zombies])if(z.night)X.gone(z);for(const o of men){const n=o.nt;o.nt=null;o.fear=0;if(n&&(LEAVE.includes(n.k)||n.post))drop(o)}drop(jarl);S.taleNight=0;S.hush=0}}}
