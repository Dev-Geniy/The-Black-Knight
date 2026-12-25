// ===== the Ash King. Below the last door the lava of the crater cools into a black floor, and in the middle of it
// stands Harald, the king's father, in the same black armour. He fights with the seven gifts his son took from the
// seven kings: stones, mirrors, ravens, sand, water, roots, fire. In the middle of the fight comes a memory of
// Solvik before the Night of Ash. Beaten, he kneels among the trophies, and the son chooses how it ends.
import {credits} from './credits.js';
import * as THREE from 'three';
import {PEOPLE} from './folk.js';
import {trophyModel,trophyLive,TROPHY} from './trophy.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},rnd=(a,b)=>a+Math.random()*(b-a),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),{sin,cos,hypot,PI,min,max,abs}=Math;
const C=[-300,770],Y=182.5,R=58,GIFTS=['troll','queen','raven','sand','siren','root','dragon'];
const SAY=['Ты носишь мои доспехи, сын. Я узнал их шаг ещё наверху.','Я сделал это, чтобы никто больше не умер.','Каждый из семи служил мне, любил меня или был мною проклят.','Посмотри, сколько умерло. И всё равно ты пришёл.','Твоя мать звала меня по имени. Я его забыл.','Земля держит меня крепче корней. Отпусти, сын.','Огонь. Это последнее, что у меня осталось.'];
export function makeAshKing(X){const {S,hero,scene,FX,fx}=X,H=(x,z)=>X.ISL.H(x,z);
 // ---- the floor: a disc of black crust over the lava, glowing in its cracks, and the ground under it made level
 const crustM=new THREE.MeshStandardMaterial({color:0x17110f,roughness:.95,emissive:0xffffff});crustM.onBeforeCompile=s=>{s.uniforms.uHeat={value:0};crustM.userData.u=s.uniforms;
  s.vertexShader='varying vec3 vWP;\n'+s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader='uniform float uHeat;varying vec3 vWP;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {vec2 p=vWP.xz*.21;float n=sin(p.x*2.3+sin(p.y*1.7)*1.6)+sin(p.y*2.1+sin(p.x*1.9)*1.4)+.7*sin((p.x+p.y)*1.3);float cr=smoothstep(.16,0.,abs(n));float r=length(vWP.xz-vec2(-300.,770.));
    totalEmissiveRadiance=vec3(1.5,.38,.06)*cr*(.55+uHeat*2.)+vec3(.9,.25,.04)*smoothstep(52.,62.,r)*.6;diffuseColor.rgb*=1.-.5*cr;}`)};
 const crust=new THREE.Mesh(new THREE.CircleGeometry(70,72),crustM);crust.rotation.x=-PI/2;crust.position.set(C[0],Y-.02,C[1]);crust.receiveShadow=true;crust.visible=false;scene.add(crust);
 const ground=on=>{X.HO.f=on?(x,z)=>{const d=hypot(x-C[0],z-C[1]);if(d<60)return Y;if(d<67)return max(Y,X.ISL.H0(x,z))}:null};
 // ---- the father: the same armour as his son, taller, with an ember cape and a crown of ash
 let K=null,g=null,rig=null;const f={amp:0,walk:0,slash:0,dash:0,dashAll:.4,swing:null,vk:0,down:0,sit:false,sitPose:0,nuke:null,room:false,cheer:0,slamT:0,throwT:0,rune:[0,0,0],sword:0,air:false};
 function body(){if(K)return;K=X.buildKing();rig=X.makeKing(K);K.carry(0);g=new THREE.Group();g.add(K.g);g.scale.setScalar(1.85);g.visible=false;scene.add(g);
  for(const m of[K.cape,K.tab])if(m&&m.material){m.material.color.setHex(0x3a0a04);m.material.emissive&&m.material.emissive.setHex(0x4a0c02)}for(const e of K.eyes||[])e.material.color.setRGB(2.4,.7,.1);
  const cr=new THREE.Group(),cm=new THREE.MeshStandardMaterial({color:0x1a1412,roughness:.6,metalness:.5,emissive:0x5a1404,flatShading:true});for(let i=0;i<9;i++){const a=i/9*2*PI,s=new THREE.Mesh(new THREE.ConeGeometry(.028,.14+(i%2)*.07,4),cm);s.position.set(sin(a)*.11,.25,cos(a)*.11);s.rotation.set(cos(a)*.18,0,-sin(a)*.18);cr.add(s)}const ring=new THREE.Mesh(new THREE.TorusGeometry(.115,.018,5,18),cm);ring.rotation.x=PI/2;ring.position.y=.2;cr.add(ring);(K.head||K.g).add(cr)}
 const lamp=new THREE.PointLight(0xff6a20,0,30,1.6);scene.add(lamp);
 // ---- helpers
 const hitKing=(n,x,q,up=7,push=.3)=>{if(!X.kingUp()||S.dash>0||S.cine||st==='memory')return false;S.hp-=n*X.DF().d;X.hurt();S.shake=max(S.shake,.7);X.thud(1,40);const a=Math.atan2(hero.position.x-x,hero.position.z-q);S.vy=up;S.air=true;S.airT=0;S.dash=push;S.dashAll=push;S.dashDir=a;S.dashHit=S.dashHit||new Set();return true};
 const dust=(x,z,n,col=0x2a2220)=>{for(let i=0;i<n;i++){const a=rnd(0,6.28),r=rnd(0,2);fx.push({o:X.puff(V(x+sin(a)*r,Y+rnd(.2,1.2),z+cos(a)*r),col,rnd(.8,1.8),.6),t:rnd(.6,1.3),s:1.6,mat:1,v:V(sin(a)*2.5,rnd(.6,2.5),cos(a)*2.5)})}};
 const marks=[];const mark=()=>{let m=marks.find(q=>!q.visible);if(!m){m=X.Z.disc(3,0,0,'shadow');marks.push(m)}return m};
 let act=[];// things that live a while: boulders, mirrors, crows, rings, thorns, fire
 // ---- state
 let st='idle',t=0,z=null,ph=-1,sp=5,cd=2,mem=0,troph=[],copies=[],fog0=null,seq=null,ended=false,talked=0;const v=V(),tmp=V();
 const P=()=>g.position,dirTo=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
 function begin(){body();st='intro';t=0;ph=-1;mem=0;S.crust=1;S.ashOn=1;S.bossOn=1;ground(true);crust.visible=true;g.visible=true;const u=[hero.position.x-C[0],hero.position.z-C[1]],l=hypot(...u)||1;
  g.position.set(C[0],Y,C[1]);g.rotation.y=Math.atan2(u[0],u[1]);hero.position.set(C[0]+u[0]/l*30,Y+.1,C[1]+u[1]/l*30);S.air=false;S.vy=0;X.fade();K.resetCloth&&K.resetCloth();
  z=X.foe('harald',C[0],C[1],{now:1,keep:11});z.g.visible=false;z.bar.visible=false;z.hp=z.max;X.sfx('door',.8,.4,.2);X.banner('Король пепла');
  X.talk('Лава застыла у вас под ногами, князь. Это его воля: он хочет говорить.','«Хальвдан. Сын. Ты пришёл в моих доспехах и с моими дарами».','Это король Харальд, ваш отец. Он будет биться всем, что вы забрали у семи королей.')}
 function stop(){st='idle';S.ashOn=0;S.bossOn=0;if(z){const i=X.zombies.indexOf(z);if(i>=0)X.zombies.splice(i,1);scene.remove(z.g);z.own.forEach(m=>m.dispose());z=null}for(const a of act)a.gone&&a.gone();act=[];for(const c of copies)scene.remove(c);copies=[];for(const m of marks)m.visible=false;if(fog0){scene.fog.near=fog0[0];scene.fog.far=fog0[1];fog0=null}if(g){g.visible=false;f.down=0}lamp.intensity=0;if(!S.ending){ground(false);crust.visible=false;S.crust=0}}
 // ---- his sword
 function swing(k){const W=X.SWING[k??Math.floor(rnd(0,X.SWING.length))];f.slash=W.T;f.swing=W;act.push({t:0,step(dt){this.t+=dt;if(this.t>=W.T*W.hit&&!this.d){this.d=1;const p=P(),h=hero.position,d=hypot(h.x-p.x,h.z-p.z),a=abs(wrap(dirTo(p,h)-g.rotation.y));X.sfx('sword',.6,.6,.1);if(d<6.2&&(a<1.4||W.all))hitKing(24,p.x,p.z,7,.35)}return this.t<W.T}})}
 // ---- the seven gifts
 const rockG=new THREE.DodecahedronGeometry(1.3,1),rockM=new THREE.MeshStandardMaterial({color:0x5a524a,roughness:1,flatShading:true});
 function troll(){f.slash=X.SLAM.T;f.swing=X.SLAM;act.push({t:0,step(dt){this.t+=dt;if(this.t>.32&&!this.d){this.d=1;const p=P();X.Z.wave(V(p.x,Y,p.z),12,0xff8a3a,.6);S.shake=1;X.thud(1,30);dust(p.x,p.z,18);const h=hero.position;if(hypot(h.x-p.x,h.z-p.z)<7&&h.y-Y<1.5)hitKing(22,p.x,p.z,9,.3);
   for(let i=0;i<6;i++){const tx=h.x+rnd(-7,7),tz=h.z+rnd(-7,7);if(hypot(tx-C[0],tz-C[1])>R-2)continue;const m=mark();m.position.set(tx,Y,tz);m.scale.setScalar(3);m.T=1.4+i*.18;m.t=m.T;m.visible=true;const o=new THREE.Mesh(rockG,rockM);o.castShadow=true;o.position.set(tx,Y+40,tz);scene.add(o);
    act.push({t:0,T:m.T,o,m,tx,tz,step(dt){this.t+=dt;this.m.t=this.T-this.t;const k=min(1,this.t/this.T);this.o.position.y=Y+40*(1-k*k)+1;this.o.rotation.x+=dt*3;if(k>=1){this.gone();const hh=hero.position;X.Z.wave(V(this.tx,Y,this.tz),3.5,0xffa050,.4);dust(this.tx,this.tz,8,0x6a5a4a);X.thud(.7,40);if(hypot(hh.x-this.tx,hh.z-this.tz)<3.2&&hh.y-Y<2.4)hitKing(20,this.tx,this.tz,6,.25);return false}return true},gone(){scene.remove(this.o);this.m.visible=false}})}}return this.t<1}})}
 function queen(){// three of him glide round the king; only one of them is real, the others burst into bog water
  for(let i=0;i<3;i++){const c=K.g.clone(true);c.scale.setScalar(1.85);scene.add(c);copies.push(c);c.userData={an:i/3*2*PI,t:0,lunge:1.2+i*1.3}}X.sfx('wraith',.6,.6,.2);X.banner('Золотое зеркальце: он не один')}
 function crow(){const o=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0x0c0a10,roughness:.7});const b=new THREE.Mesh(new THREE.ConeGeometry(.22,1,5),m);b.rotation.x=PI/2;o.add(b);const w=[-1,1].map(q=>{const p=new THREE.Mesh(new THREE.BoxGeometry(1.1,.04,.45),m);p.position.x=q*.55;const pv=new THREE.Group();pv.add(p);o.add(pv);return pv});o.userData.w=w;scene.add(o);return o}
 function raven(){const h=hero.position;for(let i=0;i<16;i++){const o=crow(),a0=i/16*2*PI;act.push({o,i,t:0,a0,step(dt){this.t+=dt;const h=hero.position,o=this.o,w=o.userData.w;w[0].rotation.z=sin(this.t*18+this.i)*.7;w[1].rotation.z=-w[0].rotation.z;
    if(this.t<1.6+this.i*.22){const a=this.a0+this.t*1.6;tmp.set(h.x+sin(a)*9,Y+12+sin(this.t*3+this.i),h.z+cos(a)*9);o.position.lerp(tmp,min(1,dt*3));o.lookAt(h.x,Y+12,h.z)}
    else{if(!this.d){this.d=V(h.x,h.y+1,h.z).sub(o.position).normalize();X.sfx('wraith',.15,1.6,.2)}o.position.addScaledVector(this.d,26*dt);o.lookAt(tmp.copy(o.position).add(this.d));if(!this.hit&&o.position.distanceTo(tmp.set(h.x,h.y+1,h.z))<1.5){this.hit=1;hitKing(8,o.position.x,o.position.z,3,.12)}if(o.position.y<Y-1||this.t>7){this.gone();return false}}return true},gone(){scene.remove(this.o)}})
   act[act.length-1].o.position.set(C[0]+sin(a0)*R,Y+30,C[1]+cos(a0)*R)}X.banner('Железная маска: вороны слушают его')}
 function sand(){if(act.some(a=>a.storm))return;fog0=fog0||[scene.fog.near,scene.fog.far];X.banner('Скипетр: песок застилает глаза');act.push({storm:1,t:0,n:0,step(dt){this.t+=dt;if(!fog0)fog0=[scene.fog.near,scene.fog.far];const k=sm(this.t/1.2)*(1-sm((this.t-8)/1.2));scene.fog.near=fog0[0]+(4-fog0[0])*k;scene.fog.far=fog0[1]+(34-fog0[1])*k;const h=hero.position;
   if(Math.random()<dt*40)fx.push({o:X.puff(V(h.x+rnd(-14,14),Y+rnd(.3,4),h.z+rnd(-14,14)),0xc8a060,rnd(.5,1.4),.5),t:rnd(.6,1.2),s:1,mat:1,v:V(rnd(4,8),rnd(-.2,.6),rnd(-2,2))});
   g.visible=f.slash>0||this.t>9;if(this.t>1.2+this.n*2.4&&this.t<8.5){this.n++;const a=(S.camYaw||0)+PI+rnd(-.6,.6);g.position.set(h.x+sin(a)*3.6,Y,h.z+cos(a)*3.6);g.rotation.y=dirTo(g.position,h);dust(g.position.x,g.position.z,10,0xc8a060);swing()}
   if(this.t>9.4){this.gone();return false}return true},gone(){g.visible=true;if(fog0){scene.fog.near=fog0[0];scene.fog.far=fog0[1];fog0=null}}})}
 const ringG=new THREE.TorusGeometry(1,.6,8,72),ringM=new THREE.MeshStandardMaterial({color:0x2a9ab8,roughness:.2,metalness:.1,transparent:true,opacity:.8,emissive:0x0a3040});
 function siren(){X.banner('Кольцо: море поднимается в кратере');for(let i=0;i<3;i++){const o=new THREE.Mesh(ringG,ringM);o.rotation.x=PI/2;o.visible=false;scene.add(o);act.push({o,t:-i*1.9,step(dt){this.t+=dt;if(this.t<0)return true;const r=3+14*this.t,o=this.o;o.visible=true;o.position.set(C[0],Y+.4,C[1]);o.scale.set(r,r,1.6+sin(this.t*7)*.2);if(Math.random()<dt*40){const a=rnd(0,6.28);FX.sparks(V(C[0]+sin(a)*r,Y+1,C[1]+cos(a)*r),2,[.8,1.6,2.2],4,.1,.5)}
   const h=hero.position,d=hypot(h.x-C[0],h.z-C[1]);if(!this.hit&&abs(d-r)<1.1&&h.y-Y<1.1){this.hit=1;hitKing(18,C[0],C[1],6,.35);X.sfx('splash',.5,.8,.1)}if(r>R+4){this.gone();return false}return true},gone(){scene.remove(this.o)}})}}
 const thornG=new THREE.ConeGeometry(.55,3.4,6),thornM=new THREE.MeshStandardMaterial({color:0x3a1a10,roughness:.8,flatShading:true,emissive:0x400804});
 function root(){X.banner('Сердце-семя: корни идут к тебе');const p=P(),a0=dirTo(p,hero.position);for(const da of[-.32,0,.32]){const a=a0+da;for(let i=1;i<22;i++){const x=p.x+sin(a)*i*1.6,q=p.z+cos(a)*i*1.6;if(hypot(x-C[0],q-C[1])>R)break;const o=new THREE.Mesh(thornG,thornM);o.visible=false;o.position.set(x,Y-2,q);o.rotation.set(rnd(-.2,.2),0,rnd(-.2,.2));scene.add(o);
   act.push({o,x,q,t:-i*.09-.5,step(dt){this.t+=dt;if(this.t<0)return true;const o=this.o;o.visible=true;const k=this.t<.15?sm(this.t/.15):1-sm((this.t-1.2)/.5);o.position.y=Y-1.9+3.4*k;if(!this.d){this.d=1;dust(this.x,this.q,3,0x3a2a1a);const h=hero.position;if(hypot(h.x-this.x,h.z-this.q)<1.4&&h.y-Y<2)hitKing(16,this.x,this.q,10,.15)}if(this.t>1.8){this.gone();return false}return true},gone(){scene.remove(this.o)}})}}}
 function dragon(){X.banner('Рог с короной: огонь');X.sfx('roar',1,.6,.1);const a0=dirTo(P(),hero.position),dir=Math.random()<.5?1:-1;act.push({t:0,step(dt){this.t+=dt;const p=P(),a=a0-dir*.9+dir*1.5*max(0,this.t-.6);g.rotation.y=a;f.slash=0;if(this.t<.6)return true;
   const mx=p.x+sin(a)*1.6,mz=p.z+cos(a)*1.6;for(let i=0;i<3;i++){const s=rnd(10,22),sp=rnd(-.12,.12);fx.push({o:X.puff(V(mx,Y+3.2,mz),Math.random()<.5?0xff6a10:0xffb040,rnd(.6,1.4),.9,true),t:rnd(.6,1),s:2.2,mat:1,v:V(sin(a+sp)*s,rnd(-2.4,-.5),cos(a+sp)*s)})}
   const h=hero.position,d=hypot(h.x-p.x,h.z-p.z),da=abs(wrap(dirTo(p,h)-a));if(d<20&&da<.28&&(this.cd=(this.cd||0)-dt)<=0){this.cd=.5;hitKing(14,p.x,p.z,4,.15)}return this.t<4.6}})}
 const SPEC={troll,queen,raven,sand,siren,root,dragon};
 // ---- a gift is shown before it is used: the trophy flares in his hand and he says something to his son
 function gift(k){st='gift';t=0;f.slash=0;const T=TROPHY[GIFTS[k]];X.flashAt(V(P().x,Y+4,P().z),50,T.glow);X.sfx('rune',.6,.6,.1);X.talk('«'+SAY[k]+'»');FX.sparks(V(P().x,Y+3.5,P().z),40,[2.4,1.4,.6],7,.12,.9)}
 // ---- the memory: Solvik before the Night of Ash, the morning with Liv, the forge, Ingrid's song
 function memory(){st='memory';t=0;mem=1;X.fade();X.banner('Воспоминание');S.hp=Math.max(S.hp,X.maxHp?X.maxHp():S.hp);X.talk('Утро в Сольвике. Ещё нет никакого пепла, только дым из кузницы.','Лив смеётся у колодца и зовёт его по имени. По его настоящему имени.','Ульф протягивает ему молот: «Подкова должна звенеть, Эйрик, а не стучать».','Вечером у костра Ингрид поёт. Он не помнит слов, только мелодию.','Пепел. Кратер. Отец ждёт.')}
 // ---- the hits he takes: none while he shows a gift, while the memory lasts, or once he is down
 function hurt(n,by,q){if(st!=='fight')return 0;if(z.hp-n<=1){z.hp=1;kneel();return 0}return n}
 function kneel(){st='kneel';t=0;f.slash=0;f.down=1;X.sfx('roar',.6,.4,.1);X.banner('Король пепла повержен');S.shake=.8;for(const a of act)a.gone&&a.gone();act=[];for(const c of copies)scene.remove(c);copies=[];
  const p=P();troph=GIFTS.map((id,i)=>{const o=trophyModel(id),a=g.rotation.y+PI/7+i/7*2*PI;o.position.set(p.x+sin(a)*6,Y+.6,p.z+cos(a)*6);o.scale.setScalar(1.4);scene.add(o);FX.sparks(o.position.clone(),20,[2.4,1.4,.6],5,.12,.7);return o});
  X.talk('Он стоит на коленях, и семь трофеев лежат вокруг него на чёрном камне.','«Решай, сын. Я решал за тебя слишком долго»')}
 const CH=[{i:'👑',n:'Поглотить отца',d:'Забрать его силу. Корона из семи трофеев срастётся на твоей голове',k:1},{i:'⚔',n:'Уничтожить отца',d:'Убить его и вернуть трофеи туда, откуда ты их взял',k:2},{i:'🔥',n:'Уничтожить доспехи вместе с собой',d:'Шагнуть в лаву в доспехах. Тьма уйдёт с острова',k:3}];
 function ask(){X.offer('Выбор',CH.map(c=>({i:c.i,n:c.n,d:c.d,f:'',k:c.k})))}
 // ---- the three ends
 function end(k){S.ending=k;st='end';t=0;seq=k;X.save();X.quest&&X.quest()}
 function endStep(dt){t+=dt;const p=P(),h=hero.position,k=seq;
  if(k===1){// his strength flows into the son, the trophies fly to the son's head and grow into a crown
   if(Math.random()<dt*50){const s=V(p.x+rnd(-1,1),Y+rnd(.5,4),p.z+rnd(-1,1));fx.push({o:X.puff(s,0x100608,rnd(.5,1.2),.8),t:1,s:.3,mat:1,v:V(h.x-s.x,h.y+2-s.y,h.z-s.z).multiplyScalar(1.1)})}
   for(const o of troph){o.position.lerp(tmp.set(h.x,h.y+2.6,h.z),min(1,dt*.8*sm(t/2)));o.scale.setScalar(max(.25,1.4-t*.3))}if(t>3)g.visible=false;if(t>3&&t<3.1){X.flashAt(V(h.x,h.y+3,h.z),70,0xff4010);S.shake=1;X.thud(1,30);X.sfx('roar',.8,.4,.1)}}
  if(k===2){// one blow, tears, and the trophies fly away home in seven directions
   if(t<.1){S.slash=0}if(t>.6&&!this_.blow){this_.blow=1;X.flashAt(V(p.x,Y+3,p.z),70,0xffffff);S.shake=1;X.thud(1,30);X.sfx('sword',.8,.6,.1);dust(p.x,p.z,30,0x777070)}if(t>.6){g.position.y-=dt*.6;K.g.traverse(m=>{if(m.material&&m.material.color&&!m.userData.ash){m.material=m.material.clone();m.userData.ash=1}if(m.material&&m.material.color&&t<4)m.material.color.lerp(tmp.set(.5,.48,.46),dt*.5)})}if(t>3.5)g.visible=false;
   troph.forEach((o,i)=>{if(t>1.6){const a=i/7*2*PI;o.position.x+=sin(a)*dt*30*sm((t-1.6)/2);o.position.z+=cos(a)*dt*30*sm((t-1.6)/2);o.position.y+=dt*16*sm((t-1.6)/2)}})}
  if(k===3){// he walks into the lava in the armour; the floor breaks, white light, then the crater cools and grows green
   const u=crustM.userData.u;if(u)u.uHeat.value=sm(t/3);if(t<4){const a=dirTo(h,p);h.x+=sin(a)*dt*1.4;h.z+=cos(a)*dt*1.4}if(t>3.2){hero.visible=t<4.6&&Math.random()<.9;if(t>4.6)hero.visible=false}if(t>4.6&&t<4.7){X.flashAt(V(h.x,Y+4,h.z),90,0xffffff);S.shake=1;X.thud(1,26);X.fade()}
   if(t>4.6){g.visible=false;troph.forEach((o,i)=>{if(GIFTS[i]!=='root')o.visible=false})}}
  for(const o of troph)if(o.visible)trophyLive(o,performance.now()/1000);
  if(t>7&&!talked){talked=1;epilogue(k)}}
 const this_={};
 // ---- the epilogue: who lived, who did not, what became of Solvik
 function people(k){const st_=S.folk||{gone:[],dead:[]},gone=st_.gone||[],dead=st_.dead||[],nm=id=>(PEOPLE.find(p=>p.id===id)||{}).n,L=[];const alive=PEOPLE.filter(p=>!gone.includes(p.id)&&!dead.includes(p.id));
  if(gone.length)L.push('Их унёс Дракон, и они не вернулись: '+gone.map(nm).filter(Boolean).join(', ')+'.');if(dead.length)L.push('Сгорели во дворе драконоборцев: '+dead.map(nm).filter(Boolean).join(', ')+'. Их кости похоронены у кузницы.');
  if(S.druids)L.push('Сольвейг вернулась домой. Арне больше не отходит от сестры ни на шаг.');if(S.memory)L.push('Имена на камне памяти никто больше не стирает.');if(S.walked)L.push('Рыбаки спят спокойно: море больше никого не зовёт.');
  if(alive.find(p=>p.id==='ingrid'))L.push(k===3?'Ингрид напевает ту самую песню. Слова она вспомнила.':'Ингрид поёт у костра. Её слушают молча.');
  L.push(k===1?'В Сольвике его по-прежнему зовут князем. Только тише.':k===2?'Жители отстроили Сольвик, и князь работает в кузнице вместе с ними.':'В Сольвике рассказывают о князе, который ушёл в огонь, чтобы тьма ушла с ним.');return L}
 function epilogue(k){const A={1:['Эйрик забрал силу отца. Семь трофеев срослись в корону у него на голове.','Он стал девятым чудовищем острова. Орда склонилась перед ним.','В тронном зале, на подлокотнике, лежит деревянная игрушка дракона.'],
   2:['Эйрик убил отца и плакал над ним.','Кольцо вернулось в море, фонарь в болото, семечко в землю. Каждый трофей вернулся туда, откуда его взяли.','Он стал князем крестьян и Лиги Теней. Дракончик спит у кузницы.'],
   3:['Эйрик шагнул в лаву вместе с доспехами. Тьма ушла с острова, и земля зацвела.','Из всех трофеев осталось только сердце-семя. Из него вырос сад Сигрид.']}[k],Z={1:'Тора, много лет спустя: «Когда-то он ковал подковы».',2:'Конец. Князь Сольвика жив.',3:'У кузницы в Сольвике стоят Ульф, Асне и Лив. То ли это мир без проклятия, то ли то, что Эйрик видел, уходя.'}[k];
  const lines=[...A,...people(k),Z],el=document.createElement('div');el.id='epilog';el.style.cssText='position:fixed;inset:0;z-index:60;background:rgba(6,3,2,.94);color:#e8dcc8;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:6vh 8vw;font:18px/1.5 Georgia,serif;text-align:center;opacity:0;transition:opacity 1.6s';
  el.innerHTML=`<div style="font-size:13px;letter-spacing:.3em;color:#c8783a">${['','ТЁМНЫЙ КОРОЛЬ','КНЯЗЬ СОЛЬВИКА','САД СИГРИД'][k]}</div>`+lines.map((l,i)=>`<p style="margin:0;max-width:720px;opacity:0;transition:opacity 1.4s ${1+i*1.8}s">${l}</p>`).join('')+`<button style="margin-top:18px;padding:10px 26px;font:16px Georgia,serif;background:#2a120a;color:#f0d8b8;border:1px solid #8a4a2a;border-radius:6px;cursor:pointer;opacity:0;transition:opacity 1s ${1.5+lines.length*1.8}s">Продолжить</button>`;
  document.body.appendChild(el);requestAnimationFrame(()=>{el.style.opacity=1;el.querySelectorAll('p,button').forEach(q=>q.style.opacity=1)});el.querySelector('button').onclick=()=>{el.remove();credits(finish)};X.exitLock&&X.exitLock()}
 function finish(){st='done';ended=true;for(const o of troph)scene.remove(o);troph=[];hero.visible=true;g.visible=false;f.down=0;if(z){const i=X.zombies.indexOf(z);if(i>=0)X.zombies.splice(i,1);scene.remove(z.g);z=null}S.ashOn=0;S.bossOn=0;ground(false);crust.visible=false;S.crust=0;lamp.intensity=0;
  const u=crustM.userData.u;if(u)u.uHeat.value=0;X.home();X.save();X.quest&&X.quest()}
 // ---- every frame
 function tick(dt){if(!S.isle)return;const h=hero.position;if(st==='idle'||st==='done')return;t+=dt;
  if(st==='end'){endStep(dt);animate(dt,0);return}
  if(st!=='kneel'&&(hypot(h.x-C[0],h.z-C[1])>R+14||S.down>0&&S.hp<=0)){X.banner('Отец ждёт в кратере');stop();return}
  if(!z||!X.zombies.includes(z)){stop();return}
  for(let i=act.length-1;i>=0;i--)if(!act[i].step(dt))act.splice(i,1);
  // the mirrors
  for(let i=copies.length-1;i>=0;i--){const c=copies[i],u=c.userData;u.t+=dt;u.an+=dt*.8;if(u.t<u.lunge){tmp.set(h.x+sin(u.an)*8,Y,h.z+cos(u.an)*8);c.position.lerp(tmp,min(1,dt*3))}else{const a=dirTo(c.position,h);c.position.x+=sin(a)*dt*14;c.position.z+=cos(a)*dt*14;if(hypot(h.x-c.position.x,h.z-c.position.z)<1.8){hitKing(14,c.position.x,c.position.z,5,.25);u.t=0;u.lunge=rnd(1.5,3)}}c.rotation.y=dirTo(c.position,h);
   const shot=S.slash>0&&hypot(h.x-c.position.x,h.z-c.position.z)<4.2&&abs(wrap(dirTo(h,c.position)-hero.rotation.y))<1.4;if(shot||u.t>14){scene.remove(c);copies.splice(i,1);for(let k=0;k<14;k++)fx.push({o:X.puff(V(c.position.x+rnd(-1,1),Y+rnd(.5,3.5),c.position.z+rnd(-1,1)),k%2?0x3a5a1a:0x6a8a2a,rnd(.5,1.2),.7),t:rnd(.5,1),s:1,mat:1,v:V(rnd(-3,3),rnd(-1,2),rnd(-3,3))});X.sfx('splash',.4,1,.1)}}
  if(st==='intro'){g.rotation.y=dirTo(P(),h);if(t>6){st='fight';t=0;sp=3;cd=1.5}}
  else if(st==='gift'){g.rotation.y=dirTo(P(),h);if(t>1.8){st='fight';t=0;SPEC[GIFTS[ph]]();sp=rnd(7,9)}}
  else if(st==='memory'){if(t>12){st='gift';t=0;gift(ph)}}
  else if(st==='fight'){const n=min(6,Math.floor((1-z.hp/z.max)*7));if(n>ph){ph=n;if(ph===3&&!mem){memory();return}gift(ph);return}
   cd-=dt;sp-=dt;const p=P(),d=hypot(h.x-p.x,h.z-p.z);if(g.visible&&f.slash<=0){const a=dirTo(p,h);g.rotation.y+=wrap(a-g.rotation.y)*min(1,dt*5);if(d>4.2){const s=min(d-4,(d>14?6.4:3.8)*dt);p.x+=sin(a)*s;p.z+=cos(a)*s;f.walk=1}else f.walk=0;if(d<5.4&&cd<=0){cd=rnd(1.4,2.2);swing()}}
   if(sp<=0){sp=rnd(7,9.5);SPEC[GIFTS[max(0,ph)]]()}
   const rr=hypot(p.x-C[0],p.z-C[1]);if(rr>R-3){p.x=C[0]+(p.x-C[0])*(R-3)/rr;p.z=C[1]+(p.z-C[1])*(R-3)/rr}}
  else if(st==='kneel'){g.rotation.y+=wrap(dirTo(P(),h)-g.rotation.y)*min(1,dt*2);for(const o of troph)trophyLive(o,performance.now()/1000);if(t>4.5&&!S.choosing&&!seq){seq=-1;ask()}}
  animate(dt,f.walk);
  if(z){z.g.position.set(P().x,Y,P().z);z.g.visible=false;z.bar.visible=false;z.g.scale.setScalar(2.4)}}
 function animate(dt,walk){if(!g||!g.visible&&st!=='end')return;f.slash=max(0,f.slash-dt);const p=P();p.y=Y;rig.update({look:null,dt,speed:walk?4.5:0,yaw:g.rotation.y,S:f,time:performance.now()/1000});g.updateMatrixWorld();K.wave&&K.wave(performance.now()/1000,0,dt,p.y);rig.trail(dt,f.slash>0,1);lamp.position.set(p.x,Y+5,p.z);lamp.intensity=st==='end'?max(0,12-t*2):12}
 function step(dt,D,q){if(q){q.g.visible=false;q.bar.visible=false}}
 // ---- the door: the steps go down, to the father
 function near(h){if(!S.isle||S.ending||st!=='idle'||S.deed!==41||!X.door)return null;const d=X.door();return{x:d[0],z:d[1],r:5.5,t:'Спуститься к отцу',go:begin}}
 function clear(){stop();seq=null;talked=0;st='idle';troph.forEach(o=>scene.remove(o));troph=[];const e=document.getElementById('epilog');if(e)e.remove()}
 return{tick,step,hurt,near,end,clear,begin,get on(){return st==='fight'||st==='gift'||st==='intro'||st==='memory'},get st(){return st},get ph(){return ph},get z(){return z},frac(){return z?z.hp/z.max:0}}}
