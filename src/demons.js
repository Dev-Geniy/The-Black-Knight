// ===== the great demons. Each is one simple trade that the eye can read, and one weak moment that comes out of it.
// Рогач runs with his horns down and cannot turn: the back is bare when he has rushed past. Горнило is cold iron; after his own blow he glows, and glowing iron can be struck.
// foes.js moves their bones from the poses told here (K); the small ones (Счётчик, Гребун) live by the common mind of the island in game.js
import {V,cl,sm,rnd,wrap,mix} from './act5.js';
import * as THREE from 'three';
import {boneAt,boneDir,BONE} from './foes.js';
import {foeAnim} from './limber.js';
import {more} from './demons2.js';
import {more3} from './demons3.js';
import {more4} from './demons4.js';
import {makePowers} from './powers.js';
const {sin,cos,hypot,PI,min,max,atan2,abs,random}=Math;
const P0=o=>({w:1,ax:[-.3,-.3],ay:[0,0],az:[-.25,.25],el:[-.55,-.55],tilt:.18,ty:0,tz:0,hx:0,jaw:.15,y:0,...o}),bump=(t,a,b,c,d)=>sm((t-a)/(b-a))*(1-sm((t-c)/(d-c)));
export const NAMES={rogach:'Рогач',gornilo:'Горнило',twoface:'Двуликий',degot:'Дёготь',weeper:'Плакальщица',liv:'Незнакомка',sixarm:'Шестирукий',brota:'Старший брат',brotb:'Младший брат',terz:'Терзатель',yester:'Вчерашний',zlorada:'Злорада',clockeater:'Часоед',stitched:'Сшитый',bodiless:'Бесплотный',shellback:'Панцирник',carrier:'Носильщик',cauldron:'Котёл',spark:'Искра',tailor:'Портной',maw:'Глоть',imp:'Чёрный бес'};
const HINT={maw:'Отскочи с дорожки: рука воткнётся в землю. Руби саму руку, и он раскроется. Схватил: бей по шее дважды.',rogach:'Спереди только рога. Отскочи в последний миг и бей в спину: на бегу он не поворачивает.',gornilo:'Холодное железо не взять. Дай ему ударить по земле: пока он светится, бей.',twoface:'Бей ту морду, что спит. Обойди его, пока он замахивается. После рёва они меняются.',degot:'Мечом озеро не зарубить. Подожги его с трёх берегов и беги на камень посередине.',weeper:'Подними камень и бросай ей в рот, когда свет дойдёт до горла. Упала: бей.',sixarm:'Незнакомка: «Бей навстречу, когда блеснёт железо. Рука повиснет, по ней и руби».',brota:'Незнакомка: «Один лечит другого по цепи. Уведи младшего подальше, цепь натянется, и руби её».',brotb:'Незнакомка: «Один лечит другого по цепи. Уведи младшего подальше, цепь натянется, и руби её».',terz:'Незнакомка: «Сначала цепь. Потом он».',yester:'Незнакомка: «Он не умеет иначе. Встань там, где он застрянет».',zlorada:'Незнакомка: «Не бей её. Рви цепи, все девять».',stitched:'Незнакомка: «Дай ему ударить медвежьей лапой. Потом бей в шов на груди».',bodiless:'Незнакомка: «Смотри на пол. Тень падает от огня, он стоит там, откуда она начинается. Держись у костра».',shellback:'Незнакомка: «Сверху камень, снизу брюхо. Прыгнет, беги ему навстречу, под него».',carrier:'Незнакомка: «Он хромает. Правое колено сзади, где горит. Бей туда».',cauldron:'Незнакомка: «Пробка у него на спине. Обойди, пока он плюётся, и выбей».',spark:'Незнакомка: «Бей первым. Пусть взрываются у своих».',tailor:'Незнакомка: «Это твои удары. Ты знаешь, когда после них устают».',clockeater:'Незнакомка: «Раны зарастают, если бить одному. Бей вместе со своей тенью».',liv:'Бей в тот миг, когда бьёт она. Клинки скрестились над головой: это и есть миг.'};
const NICK={rogach:'Рога держат удар. Спина голая',gornilo:'Железо холодное: удар не берёт',twoface:'Бодрая морда держит удар. Бей спящую'};
export function makeDemons(E){const {X,S,h,FX,fx,H}=E,va=V(),vb=V();let L=[],rings=[];
 const D=z=>hypot(z.g.position.x-h.x,z.g.position.z-h.z),A=z=>atan2(h.x-z.g.position.x,h.z-z.g.position.z),face=z=>abs(wrap(A(z)-z.g.rotation.y));
 const turn=(z,a,dt,k)=>{z.g.rotation.y+=cl(wrap(a-z.g.rotation.y)*min(1,dt*k*1.7),-dt*k,dt*k)};
 const move=(z,a,v,dt)=>{const p=z.g.position;p.x+=sin(a)*v*dt;p.z+=cos(a)*v*dt;return E.wall(p,z.R)};
 const walk=(z,gx,gz,sp,dt)=>{const p=z.g.position,d=hypot(gx-p.x,gz-p.z);z.vv=(z.vv||0)+((d>.6?min(d*2,sp):0)-(z.vv||0))*min(1,dt*3);if(z.vv>.02)move(z,atan2(gx-p.x,gz-p.z),z.vv,dt);return d};
 const set=(z,s)=>{if(z.m){z.m.visible=false;z.m=null}z.s=s;z.t=0;z.k=0;z.vv=0;z.took=0};
 // the ground shakes under heavy feet
 const steps=(z,c=0x5a4a44)=>{const g=z.b.go,ph=z.b.ph*2%1;if(g>.35&&z.ph0!==undefined&&ph<z.ph0-.5){const p=z.g.position;boneAt(z,z.b.ph<.5?BONE.FTL:BONE.FTR,va);const k=cl(1.15-D(z)/30);X.thud(.6*k,42);S.shake=max(S.shake,.2*k);E.dust(va.x,va.z,3,.6,c,.6)}z.ph0=ph};
 const spark=(z,c)=>{if((z.nk||0)>E.t)return;z.nk=E.t+.16;FX.sparks(X.chest(z),9,c||[2.2,1.4,.7],5,.07,.25);X.sfx('clang',.34,rnd(.55,.8),.08)};

 // ================= Рогач
 function rogach(z,o){z.R=1.25;const c=o.c||[z.g.position.x,z.g.position.z,20];z.cd=o.cd??1.4;set(z,'look');let combo=0;
  const end=()=>{set(z,'blind');E.dust(z.g.position.x,z.g.position.z,12,1.6);X.sfx('roar',.35,.8,.1)};
  return{on:true,step(dt){z.t+=dt;z.cd-=dt;const p=z.g.position,t=z.t,s=z.s,d=D(z),up=E.up(),rage=z.hp<z.max*.5;let cp=null;z.open=0;
    if(s==='look'){turn(z,A(z),dt,rage?2.4:1.7);const f=face(z);if(d>8.5)walk(z,h.x,h.z,2.4,dt);else if(d<6&&f<1)move(z,z.g.rotation.y+PI,1.5,dt);
      if(up&&z.cd<=0){if(d<4.6&&f<.7)set(z,'toss');else if(d<3.8&&f>2)set(z,'buck');else if(f<.16)set(z,'paw')}cp=P0({tilt:.3,hx:.1+.05*sin(E.t*2),jaw:.2})}
    // he paws the ground: the furrow shows where he will run
    else if(s==='paw'){const T=rage?.85:1.15;if(t<T*.6){turn(z,A(z),dt,2.6);z.a=z.g.rotation.y}z.g.rotation.y=z.a;if(!z.m&&t>=T*.6){z.L=min(34,max(22,d+15));z.m=E.lane(p.x,p.z,z.a,2.9,z.L,T*.4,'earth')}
      const q=max(0,sin(t*11));if(q>.95&&(z.k||0)<t){z.k=t+.3;X.thud(.5,60);E.dust(p.x-sin(z.a)*1.2,p.z-cos(z.a)*1.2,5,.5);X.sfx('groan',.25,.6,.1)}
      cp=P0({tilt:.3+.65*sm(t/T),hx:.15,ax:[.25,.25],az:[-.45,.45],el:[-.9,-.9],jaw:.5,lift:[0,.22*q,.1*q],y:-.05*sm(t/T)});if(t>=T){set(z,'run');z.d=0;z.got=0;z.near=9;X.sfx('roar',.75,.75,.1)}}
    else if(s==='run'){const v=21*sm(t/.35+.15);z.g.rotation.y=z.a;const w=move(z,z.a,v,dt);z.d+=v*dt;if(random()<dt*40)E.dust(p.x,p.z,2,.8);cp=P0({tilt:.98,hx:.12,ax:[.75,.75],az:[-.5,.5],el:[-.8,-.8],jaw:.6});
      const dx=h.x-p.x,dz=h.z-p.z,al=dx*sin(z.a)+dz*cos(z.a),ac=abs(dx*cos(z.a)-dz*sin(z.a));if(up&&!z.got&&al>-1&&al<3&&ac<1.7&&h.y-p.y<2.6){if(E.hit(.27,p.x-sin(z.a)*2,p.z-cos(z.a)*2,8,.45)){z.got=1;X.sfx('hit',.8,.6,.1)}}
      z.near=min(z.near,hypot(dx,dz));if(w){if(typeof w==='object'&&w[3]){w[3](w)}E.quake(p.x+sin(z.a)*1.8,p.z+cos(z.a)*1.8,3.4,14);X.sfx('groan',.6,.5,.1);set(z,'daze');if(E.hint('wall'))X.banner('Рогач оглушён! Бей')}
      else if(z.d>=z.L){if(rage&&!combo&&random()<.5&&!z.got){combo=1;set(z,'paw');z.t=-.25;z.cd=0}else{combo=0;end()}}
      // the other demon in his way is thrown down: the king may use it
      for(const q of L)if(q!==z&&!q.dead&&q.hell&&q.hell.on&&hypot(q.g.position.x-p.x-sin(z.a)*2,q.g.position.z-p.z-cos(z.a)*2)<2.4&&!q.ram){q.ram=1;setTimeout(()=>q.ram=0,1500);q.hell.floor&&q.hell.floor();X.hitFoe&&0;q.hp=max(q.max*.05,q.hp-q.max*.12);X.sfx('clang',.8,.5,.05);S.shake=.8}}
    // he has run past and cannot turn at once: the bare back
    else if(s==='blind'){const T=z.got?1.3:rage?2.3:2.9,q=max(0,1-t*3);if(q)move(z,z.a,14*q,dt);z.open=z.got?.6:1;cp=P0({tilt:.42+.1*sin(t*6),hx:.35+.08*sin(t*6),ax:[-.55,-.55],az:[-.3,.3],el:[-.35,-.35],jaw:.55+.2*sin(t*6),y:-.05});if(t>T){set(z,'look');z.cd=.5}}
    else if(s==='daze'){z.open=1.15;const k=sm(t/.3)*(1-sm((t-3.4)/.6));cp=P0({kneel:.9*k,tilt:.5*k+.1,hx:.4*k+.2*sin(t*4)*k,tz:.12*sin(t*3)*k,ax:[-.4,-.4],el:[-.4,-.4],jaw:.7});if(random()<dt*14)FX.sparks(boneAt(z,BONE.HEA,va),1,[2,1.6,.8],2,.05,.4);if(t>4){set(z,'look');z.cd=.8}}
    // horns up, close to him
    else if(s==='toss'){if(!z.m){z.a=z.g.rotation.y;z.m=E.disc(p.x+sin(z.a)*2.6,p.z+cos(z.a)*2.6,2.9,.72,'shadow')}const k=sm(t/.55)*(1-sm((t-.7)/.1)),u=bump(t,.68,.8,1.05,1.5);cp=P0({tilt:.2+.75*k-.5*u,hx:.3*k-.75*u,ax:[.3*k-.3,.3*k-.3],el:[-.7,-.7],jaw:.5});if(t>=.74&&!z.k){z.k=1;X.sfx('sword',.6,.5,.1);if(up&&E.inDisc(p.x+sin(z.a)*2.6,p.z+cos(z.a)*2.6,2.8))E.hit(.17,p.x,p.z,9,.3)}if(t>1.5){set(z,'look');z.cd=.45}}
    // whoever hangs on his back too long is kicked off
    else{if(!z.m)z.m=E.disc(p.x,p.z,3.7,.7,'earth');const k=sm(t/.55)*(1-sm((t-.68)/.08)),u=bump(t,.66,.74,1,1.3);cp=P0({tilt:.35*k+.6*u,lift:[0,.4*k,0],y:-.16*u,ax:[-.8*k-.2,-.8*k-.2],az:[-.6,.6],jaw:.5});if(t>=.72&&!z.k){z.k=1;E.quake(p.x,p.z,3.6,12,.8);if(up&&E.inDisc(p.x,p.z,3.6,1.1))E.hit(.15,p.x,p.z,8,.36)}if(t>1.3){set(z,'look');z.cd=.3}}
    p.y=H(p.x,p.z);z.cp=cp;foeAnim(z,dt,{at:[h.x,h.y,h.z]});steps(z)},
   hurt(n,by){const back=face(z)>1.7,o=z.open;let m=o?back?1.5*min(1,o+.2):.7*o:back?.75:.16;if(m<.3&&by!=='burn'){spark(z);z.bad=(z.bad||0)+1;if(z.bad===4)X.banner(NICK.rogach)}else if(o)blood(z);return tough(z,n*m,o)},
   floor(){set(z,'daze')}}}

 // ================= Горнило
 function gornilo(z){z.R=1.3;z.heat=0;z.cd=1.6;set(z,'walk');let hits=0;z.lamp=E.lamp(z.g.position.x,0,z.g.position.z,0,0xff5a18,16,.12);
  const wave=(x,q,s=1)=>{rings.push({x,q,r:1,v:9.5,R:15,s,got:0});E.quake(x,q,3.4,12);X.sfx('flame',.7*E.vol(x,q),.5,.05);FX.sparks(V(x,H(x,q)+.4,q),44,[3.4,1.3,.3],9,.12,.7);X.flashAt(V(x,H(x,q)+1.5,q),40,0xff7a30)};
  return{on:true,step(dt){z.t+=dt;z.cd-=dt;const p=z.g.position,t=z.t,s=z.s,d=D(z),up=E.up(),rage=z.hp<z.max*.5;let cp=null;
    if(s==='walk'){turn(z,A(z),dt,1.9);if(d>3.6)walk(z,h.x,h.z,rage?3.1:2.5,dt);else z.vv=0;cp=P0({tilt:.12,ax:[-.25,-.35],el:[-.3,-.7],hx:.05});if(up&&z.cd<=0&&face(z)<.45){if(d<3.4&&random()<.45)set(z,'swing');else if(d<8.5){set(z,'slam');z.n=rage?2:1}else if(d<17&&random()<dt*1.4)set(z,'leap')}}
    // the hammer goes up, stands for a moment and comes down
    else if(s==='slam'||s==='leap'){const lp=s==='leap',T=lp?1.15:z.n===1&&z.again?.62:1.05;if(t<T*.55){turn(z,A(z),dt,2.6)}if(!z.m&&t>T*.3){z.a=z.g.rotation.y;const r=lp?max(2,min(d-1.6,13)):2.4;z.tx=p.x+sin(z.a)*r;z.tz=p.z+cos(z.a)*r;z.sx=p.x;z.sz=p.z;z.m=E.disc(z.tx,z.tz,3.1,T*.7,'shadow')}
      const u=sm(t/(T*.6))*(1-sm((t-T+.13)/.13)),dn=sm((t-T+.1)/.12);cp=P0({ax:[-.4-2.3*u-.6*dn,-.5-1.5*u-.3*dn],az:[-.1,.2],el:[-.35-.4*u,-.8],tilt:.12-.32*u+.75*dn,hx:.3*u-.2*dn,jaw:.3,y:-.16*dn});
      if(lp&&z.m&&t<T){const k=cl((t-T*.45)/(T*.55));if(k>0){p.x=mix(z.sx,z.tx-sin(z.a)*1.6,k);p.z=mix(z.sz,z.tz-cos(z.a)*1.6,k);z.hy2=sin(k*PI)*3.2;E.wall(p,z.R)}}
      if(t>=T){z.hy2=0;const x=z.tx,q=z.tz;if(up&&E.inDisc(x,q,3))E.hit(.24,p.x,p.z,8,.3);wave(x,q);z.again=0;if(z.n>1&&!lp){z.n--;set(z,'slam');z.again=1}else{set(z,'hot');z.heat=1;if(!z.h1){z.h1=1;X.sfx('rune',.4,.8,.1);if(E.hint('hot'))E.say(E.TXT.hot)}}}}
    // his own blow has heated him: three seconds
    else if(s==='hot'){const T=rage?3.6:3.1;cp=P0({ax:[-.95,-.7],az:[-.1,.25],el:[-.2,-.5],tilt:.62+.04*sin(t*7),hx:.25+.05*sin(t*7),jaw:.6,y:-.14*(1-sm((t-T+.5)/.5))});z.heat=min(1,1.15-.25*t/T);if(random()<dt*20)FX.sparks(boneAt(z,BONE.CHE,va),1,[3,1.1,.2],2.4,.07,.7);if(t>T){set(z,'cool');X.sfx('breath',.6,.7,.1)}}
    // the steam goes out of him, and he is iron again
    else if(s==='cool'){z.heat=max(0,1-t*2);cp=P0({tilt:.3*(1-sm(t/.8)),hx:-.3*bump(t,.1,.4,.6,.9),jaw:.8});if(random()<dt*60){boneAt(z,BONE.CHE,va);fx.push({o:X.puff(va.clone().add(V(rnd(-1,1),rnd(-.5,1),rnd(-1,1))),0xb8b0a8,rnd(.5,1.1),.4),t:.9,s:1.8,mat:1,v:V(rnd(-1.4,1.4),rnd(1,2.6),rnd(-1.4,1.4))})}if(t>.9){set(z,'walk');z.cd=.9;hits=0}}
    // the hammer goes round him: a jump or a step back
    else if(s==='swing'){if(!z.m){z.a=z.g.rotation.y;z.m=E.disc(p.x+sin(z.a)*1.2,p.z+cos(z.a)*1.2,3.9,.8,'shadow')}const k=sm(t/.6)*(1-sm((t-.74)/.12)),u=bump(t,.72,.86,1.1,1.6);cp=P0({ty:.85*k-1*u,ax:[-1.1*k-1.2*u,-.4],ay:[.9*k-.9*u,0],az:[-.7*k,.3],el:[-.25,-.6],tilt:.2+.12*u});if(t>=.8&&!z.k){z.k=1;X.sfx('sword',.7,.4,.06);if(up&&E.inDisc(p.x+sin(z.a)*1.2,p.z+cos(z.a)*1.2,3.7,1.3))E.hit(.19,p.x,p.z,7,.4)}if(t>1.6){set(z,'walk');z.cd=.35}}
    else{const k=sm(t/.3)*(1-sm((t-2.6)/.5));cp=P0({kneel:.9*k,tilt:.5*k,hx:.4*k});z.heat=max(z.heat,.75*k);if(t>3.1){set(z,'cool')}}
    p.y=H(p.x,p.z)+(z.hy2||0);z.cp=cp;const g=z.heat;z.b.glow=1+3*g;z.own[1].color.setRGB(mix(1,3.4,g),mix(1,1.15,g),mix(1,.6,g));z.lamp.x=p.x;z.lamp.y=p.y+2.6;z.lamp.z=p.z;z.lamp.k=5+55*g;foeAnim(z,dt,{at:[h.x,h.y,h.z]});steps(z,0x4a4440)},
   hurt(n,by){const g=z.heat;if(g<.35){if(by!=='burn'){spark(z,[1.6,1.8,2.2]);z.bad=(z.bad||0)+1;if(z.bad===4)X.banner(NICK.gornilo)}return tough(z,n*.05,0)}X.hammerSnd&&X.hammerSnd('anvil',.5);FX.sparks(X.chest(z),16,[3.4,1.5,.4],6,.09,.4);return tough(z,n*1.35,1)},
   floor(){set(z,'floor')},off(){E.unlamp(z.lamp)}}}

 // ================= Двуликий: two faces on one skull and no back. One is awake, looks and strikes; the other sleeps, and only the sleeping one is weak. After a roar they change
 let dotT=null;const dot=()=>{if(dotT)return dotT;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.25,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return dotT=new THREE.CanvasTexture(c)};
 function eyesOf(n){return Array.from({length:n},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dot(),color:0xffffff,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));E.scene.add(s);return s})}
 function twoface(z){z.R=1.2;z.sd=1;z.cd=1.5;z.n=0;set(z,'walk');z.ey=eyesOf(4);let sn=0;const yawTo=()=>A(z)+(z.sd>0?0:PI),off=()=>abs(wrap(yawTo()-z.g.rotation.y));
  // arms of the side that is awake: u how high, o how wide, b the bend; the others hang asleep
  const pose=(u,o,b,more={})=>{const s=z.sd,br=.06*sin(E.t*1.7);return P0({ax:s>0?[-u,-u]:[-.1,-.1],az:s>0?[-o,o]:[-.3,.3],el:s>0?[-b,-b]:[-.25,-.25],ex:s<0?[[u,0,-o],[b,0,0],[u,0,o],[b,0,0]]:[[.15+br,0,-.1],[.2,0,0],[.15-br,0,.1],[.2,0,0]],...more,tilt:(more.tilt??.1)*s,hx:(more.hx||0)*s})};
  return{on:true,step(dt){z.t+=dt;z.cd-=dt;const p=z.g.position,t=z.t,s=z.s,d=D(z),up=E.up(),rage=z.hp<z.max*.5,fa=z.g.rotation.y+(z.sd>0?0:PI);let cp=null;z.daze=0;
    if(s==='walk'){/* who runs round him long enough makes him giddy, and he falls behind */z.gd=off()>.6?(z.gd||0)+dt:max(0,(z.gd||0)-dt*2);turn(z,yawTo(),dt,(rage?1.35:1.2)*(z.gd>1.9?.35:1));if(d>3.5){const a=fa;z.vv=(z.vv||0)+((rage?3.2:2.5)*(off()<1?1:.3)-(z.vv||0))*min(1,dt*3);move(z,a,z.vv,dt)}else z.vv=0;cp=pose(.45+.1*sin(E.t*3),.25,.7,{tilt:.16});
      if(up&&z.cd<=0&&off()<.5){if(z.n>=(rage?2:3))set(z,'roar');else{z.n++;if(d<3.9)set(z,random()<.5?'slam':'sweep');else if(d<11&&d>4.6||z.n>1)set(z,'rush')}}}
    // both fists come down before the face that is awake
    else if(s==='slam'){const T=rage?.85:1;if(!z.m){z.a=fa;z.m=E.disc(p.x+sin(fa)*2.5,p.z+cos(fa)*2.5,2.7,T,'shadow')}const u=sm(t/(T*.65))*(1-sm((t-T+.12)/.12)),dn=sm((t-T+.1)/.12)*(1-sm((t-T-.7)/.5));cp=pose(.5+2.2*u+.5*dn,.15,.6*u+.15,{tilt:.1-.3*u+.75*dn,y:-.12*dn});
      if(t>=T&&!z.k){z.k=1;const x=p.x+sin(z.a)*2.5,q=p.z+cos(z.a)*2.5;E.quake(x,q,2.8,10,.8);if(up&&E.inDisc(x,q,2.6))E.hit(.2,p.x,p.z,7,.3)}if(t>T+1.1){set(z,'walk');z.cd=.35}}
    // the arms go round before him: step in and get behind, or back out of it
    else if(s==='sweep'){const T=rage?.7:.85;if(!z.m){z.a=fa;z.m=E.disc(p.x+sin(fa)*1.5,p.z+cos(fa)*1.5,3.5,T,'shadow')}const k=sm(t/(T*.8))*(1-sm((t-T+.06)/.12)),u=bump(t,T-.05,T+.12,T+.35,T+.9);cp=pose(1.15,1.05*k-.45*u+.2,.2,{tilt:.25+.15*u,ty:(.55*k-.75*u)});
      if(t>=T&&!z.k){z.k=1;X.sfx('sword',.7,.45,.06);const a=atan2(h.x-p.x,h.z-p.z);if(up&&E.inDisc(p.x+sin(z.a)*1.5,p.z+cos(z.a)*1.5,3.3,1.4)&&abs(wrap(a-z.a))<1.75)E.hit(.17,p.x,p.z,6,.4)}if(t>T+1){set(z,'walk');z.cd=.3}}
    // a short run with the arms spread
    else if(s==='rush'){const T=.75;if(t<T*.6){turn(z,yawTo(),dt,2.4);z.a=z.g.rotation.y+(z.sd>0?0:PI)}if(!z.m&&t>=T*.6){z.L=min(13,d+4);z.m=E.lane(p.x,p.z,z.a,2.7,z.L,T*.4,'earth');z.d=0;z.got=0}
      if(t<T)cp=pose(.9,.8*sm(t/T),.3,{tilt:-.15*sm(t/T),lift:[0,.3*max(0,sin(t*14)),.1]});else if(z.d<z.L){const v=13;z.d+=v*dt;const w=move(z,z.a,v,dt);cp=pose(1.3,.55,.35,{tilt:.55});if(random()<dt*30)E.dust(p.x,p.z,2,.7);const dx=h.x-p.x,dz=h.z-p.z;if(up&&!z.got&&dx*sin(z.a)+dz*cos(z.a)>-.6&&hypot(dx,dz)<2.1&&h.y-p.y<2){if(E.hit(.18,p.x,p.z,7,.35))z.got=1}if(w)z.d=99;z.e=t}else{cp=pose(.5,.3,.5,{tilt:.35});if(t>z.e+.9){set(z,'walk');z.cd=.3}}}
    // the roar: the one that slept opens its eyes, the other shuts them
    else if(s==='roar'){const u=sin(min(1,t/1.5)*PI);if(!z.k){z.k=1;X.sfx('roar',.8,.62,.05);S.shake=max(S.shake,.35*cl(1.2-d/26))}if(t>.75&&z.k===1){z.k=2;z.sd*=-1;z.took=0;X.sfx('roar',.6,1.05,.05);X.Z.wave(p,5,0xb8c8ff,.5);if(up&&d<4.6&&h.y-p.y<1.6){E.hit(.07,p.x,p.z,5,.4)}if(E.hint('swap'))E.say(E.TXT.c3.swap)}cp=P0({ax:[-.9*u,-.9*u],az:[-.9*u,.9*u],el:[-.5,-.5],ex:[[.9*u,0,-.9*u],[.4,0,0],[.9*u,0,.9*u],[.4,0,0]],tilt:0,hx:-.3*u*z.sd,ty:.25*sin(t*30)*u*.2,jaw:u});if(t>1.6){set(z,'walk');z.cd=.8;z.n=0}}
    // fire under his feet, or a wall: both faces squint
    else{z.daze=1;const k=sm(t/.3)*(1-sm((t-2.5)/.5));cp=P0({kneel:.8*k,tilt:.3*k*sin(t*3),hx:.3*k,ax:[-1.9*k,-1.9*k],az:[.3*k,-.3*k],el:[-1.5*k,-1.5*k],ex:[[1.5*k,0,.2*k],[1.2*k,0,0],[1.5*k,0,-.2*k],[1.2*k,0,0]],jaw:.8});if(t>3){set(z,'walk');z.cd=.5}}
    p.y=H(p.x,p.z);z.cp=cp;z.b.ex2=1;foeAnim(z,dt,{});steps(z);
    // the eyes: gold on the one that looks, a cold breath on the one that sleeps
    const q=z.g.scale.x,bl=sin(E.t*2.3+1)>.985?.1:1;boneAt(z,BONE.HEA,va);for(let i=0;i<4;i++){const e=z.ey[i],sd=i<2?1:-1,aw=sd===z.sd&&!z.daze;boneDir(z,BONE.HEA,(i%2?1:-1)*.062,.1,.19*sd,vb);e.position.copy(va).addScaledVector(vb,q);e.scale.setScalar((aw?.15*bl:.1)*q/2.7);if(aw)e.material.color.setRGB(1.5,.8,.18);else e.material.color.setRGB(.25,.45,.7).multiplyScalar(.5+.5*sin(E.t*1.6));e.visible=z.g.visible}
    if((sn-=dt)<0&&!z.daze&&s!=='roar'){sn=1.9;X.sfx('groan',.2*E.vol(p.x,p.z,18),.45,.05);boneDir(z,BONE.HEA,0,-.02,-.3*z.sd,vb);for(let i=0;i<4;i++)fx.push({o:X.puff(V(va.x+vb.x*q,va.y+vb.y*q,va.z+vb.z*q),0x9ab8d8,rnd(.1,.22),.5,true),t:rnd(.7,1.2),s:1.4,mat:1,v:V(vb.x*1.2+rnd(-.2,.2),rnd(.2,.7),vb.z*1.2+rnd(-.2,.2))})}},
   // a blow from the side of the sleeping face goes in; the face that is awake rings like a bell
   hurt(n,by){const back=abs(wrap(A(z)-(z.g.rotation.y+(z.sd>0?0:PI))))>1.65;if(z.daze)return tough(z,n*1.2,1);if(!back){if(by!=='burn'){spark(z,[1.9,1.6,.9]);z.bad=(z.bad||0)+1;if(z.bad===4)X.banner(NICK.twoface)}return tough(z,n*.1,0)}blood(z);const m=tough(z,n*1.3,1);/* struck long enough, it wakes before its time */if(z.took>z.max*.2&&z.s!=='roar'){set(z,'roar')}return m},
   floor(){set(z,'floor')},off(){for(const e of z.ey){E.scene.remove(e);e.material.dispose()}z.ey=[]}}}

 // ================= Плакальщица: she hangs in chains of her own tears, out of reach. Before the scream a light climbs up her throat; whatever flies into the open mouth chokes her, and she falls
 function weeper(z,o){z.R=.9;z.cd=2.2;z.n=0;z.hgt=0;set(z,'float');z.ey=eyesOf(1);z.drops=[];const c=o.c,AN=[[-5,-4],[5,-4.5],[-6,4],[6,3.5],[0,7]];const cm=new THREE.MeshStandardMaterial({color:0x9fb4c0,metalness:.6,roughness:.3,emissive:0x304858,emissiveIntensity:.5,bumpMap:chainT(),bumpScale:6,alphaMap:chainT(),alphaTest:.3,side:2}),cg=new THREE.CylinderGeometry(.06,.06,1,6,1,true);cg.translate(0,.5,0);
  z.ch=AN.map(()=>{const m=new THREE.Mesh(cg,cm);m.frustumCulled=false;E.scene.add(m);return m});const mouth=(out=vb)=>{boneAt(z,BONE.HEA,va);boneDir(z,BONE.HEA,0,.02,.16,out);return out.multiplyScalar(z.g.scale.x).add(va)},UPV=V(0,1,0),dir=V();let lx=0,lz=0;
  const open=()=>z.s==='inhale'&&z.t>1.55;z.mouth=()=>mouth(V());z.openNow=open;
  // true if the thing went in
  z.choke=()=>{if(!open())return false;X.sfx('clang',.5,.6,.05);X.sfx('groan',.9,1.3,.05);E.bits(mouth(),18,[0xbfe6ff,0xffffff],6,.16,1);set(z,'fall');S.shake=max(S.shake,.5);S.stop=max(S.stop||0,.1);return true};
  const shade=()=>{/* is there a stone between them? */for(const q of E.sp.cols||[]){if(!q.pil)continue;const p=z.g.position,dx=h.x-p.x,dz=h.z-p.z,l=hypot(dx,dz)||1,k=((q[0]-p.x)*dx+(q[1]-p.z)*dz)/(l*l);if(k>.1&&k<1&&hypot(p.x+dx*k-q[0],p.z+dz*k-q[1])<q[2]+.35)return true}return false};
  return{on:true,step(dt){z.t+=dt;z.cd-=dt;const p=z.g.position,t=z.t,s=z.s,d=D(z),up=E.up(),rage=z.hp<z.max*.5;let cp=null,hy=2.5,lit=0,ly=.95;z.open=0;const sw=.12*sin(E.t*1.4),P1=o=>({...P0({ax:[-.9+sw,-.9-sw],az:[-1.1,1.1],el:[-.5,-.5],tilt:.12,hx:.25+.1*sin(E.t*.9),jaw:.25}),...o});turn(z,A(z),dt,2);
    if(s==='float'){const a=atan2(p.x-h.x,p.z-h.z)+.25*sin(E.t*.3),gx=h.x+sin(a)*7.5,gz=h.z+cos(a)*7.5,l=hypot(gx-p.x,gz-p.z);if(l>.4){const v=min(2.4,l)*dt;p.x+=(gx-p.x)/l*v;p.z+=(gz-p.z)/l*v;E.wall(p,3)}cp=P1({});
      if(up&&z.cd<=0){if(z.n>=2){z.n=0;set(z,'inhale')}else{z.n++;set(z,d<11&&random()<.45?'lash':'rain')}}}
    // tears fall where he will be
    else if(s==='rain'){const n=rage?8:6;cp=P1({hx:.55,jaw:.5,ax:[-1.5,-1.5]});if(z.k<n&&t>.25+z.k*.2){z.k++;const a=rnd(0,6.28),r=z.k%2?0:rnd(1.5,4.5),x=h.x+sin(a)*r+sin(E.hero.rotation.y)*(S.pace||0)*.45,q=h.z+cos(a)*r+cos(E.hero.rotation.y)*(S.pace||0)*.45;E.disc(x,q,1.25,.95,'shadow');z.drops.push({x,z:q,t:.95})}if(t>.25+n*.2+.9){set(z,'float');z.cd=rage?.7:1.2}}
    // she pulls a chain out of the sky and lays it along the ground
    else if(s==='lash'){const T=.95;if(!z.m){z.a=A(z);z.m=E.lane(p.x,p.z,z.a,1.9,15,T,'earth')}const k=sm(t/(T*.75))*(1-sm((t-T+.1)/.1)),u=bump(t,T-.06,T+.08,T+.3,T+.8);cp=P1({ax:[-.9,-1-2*k+.6*u],az:[-.9,.4],el:[-.4,-.3],tilt:.1-.3*k+.6*u,jaw:.5});if(t>=T&&!z.k){z.k=1;X.sfx('clang',.7,.5,.05);X.thud(.8,40);for(let i=1;i<9;i++)E.dust(p.x+sin(z.a)*i*1.7,p.z+cos(z.a)*i*1.7,2,.5,0xc4c0ba,.8);if(up){const dx=h.x-p.x,dz=h.z-p.z,al=dx*sin(z.a)+dz*cos(z.a),ac=abs(dx*cos(z.a)-dz*sin(z.a));if(al>0&&al<15&&ac<1.25&&h.y-H(h.x,h.z)<.7)E.hit(.15,p.x,p.z,5,.3)}}if(t>T+.9){set(z,'float');z.cd=rage?.6:1}}
    // the light climbs from the belly to the throat; then the mouth is open for a moment
    else if(s==='inhale'){const T=2.5,k=sm(t/1.6);lit=.5+.7*k;ly=mix(.95,1.6,k);cp=P1({tilt:-.25*k,hx:-.45*k,jaw:t>1.5?1.1*sm((t-1.5)/.2):.1,ax:[-.9+.9*k,-.9+.9*k],az:[-1.1-.35*k,1.1+.35*k]});if(!z.k){z.k=1;X.sfx('breath',.9,.55,.03);X.beep(220,2.3,'sine',.12,3.2);if(E.hint('inhale'))E.say(E.TXT.c4.inhale)}if(random()<dt*40){const a=rnd(0,6.28),r=rnd(2,5);fx.push({o:X.puff(V(p.x+sin(a)*r,p.y+rnd(.5,4.5),p.z+cos(a)*r),0xe8f2ff,rnd(.1,.3),.5,true),t:.5,s:-.5,mat:1,v:V(-sin(a)*r*1.8,0,-cos(a)*r*1.8)})}
      if(t>T){set(z,'scream');X.sfx('wraith',1,.9,.02);X.sfx('roar',.8,1.9,.03);S.shake=1;const q=p.clone();q.y=H(p.x,p.z);X.Z.wave(q,22,0xdcecff,.9);z.got=0;z.rr=1}}
    else if(s==='scream'){cp=P1({tilt:.35,hx:.1,jaw:1.2,ax:[.2,.2],az:[-1.3,1.3]});z.rr+=dt*22;S.shake=max(S.shake,.4);if(!z.got&&d<z.rr&&d<24){z.got=1;if(E.liv.on&&!shade())E.liv.f.down=2;if(up){if(shade()){if(E.hint('hid'))E.say(E.TXT.c4.hid)}else E.hit(.22,p.x,p.z,8,.6)}}if(t>1.3){if(E.liv.on)E.liv.f.down=0;set(z,'float');z.cd=1.1}}
    else if(s==='fall'){hy=0;z.open=t>.35?1:0;const T=rage?4.6:5,k=sm((t-T+.6)/.6);cp=P1({kneel:.95*(1-k),tilt:.55*(1-k)+.1*sin(t*8)*(1-k),hx:.45,ax:[-.5,-.5],az:[-.35,.35],el:[-.5,-.5],jaw:.7});if(t>T){set(z,'float');z.cd=1.3;z.n=0}}
    z.hgt+=(hy-z.hgt)*min(1,dt*(hy?1.8:6));p.y=H(p.x,p.z)+z.hgt+.16*sin(E.t*1.1)*(hy?1:0);z.fy=p.y;z.cp=cp;foeAnim(z,dt,{at:[h.x,h.y,h.z]});
    for(const q of[...z.drops]){q.t-=dt;if(random()<dt*40)fx.push({o:X.puff(V(q.x+rnd(-.1,.1),H(q.x,q.z)+.3+max(0,q.t)*13,q.z+rnd(-.1,.1)),0xa8d8ff,rnd(.12,.26),.8,true),t:.18,s:.2,mat:1,v:V(0,-6,0)});if(q.t<=0){z.drops.splice(z.drops.indexOf(q),1);E.bits(V(q.x,H(q.x,q.z)+.15,q.z),8,[0xa8d8ff,0xe8f6ff],4,.1,1);X.sfx('splash',.25*E.vol(q.x,q.z),1.3,.1);if(up&&E.inDisc(q.x,q.z,1.2,1.7))E.hit(.085,q.x,q.z,0,0)}}
    // chains from her wrists and shoulders up into the white
    const B=[BONE.HAL,BONE.HAR,BONE.UAL,BONE.UAR,BONE.CHE];z.ch.forEach((m,i)=>{boneAt(z,B[i],va);const a=AN[i];dir.set(p.x+a[0]-va.x,H(p.x,p.z)+15-va.y,p.z+a[1]-va.z);if(s==='fall')dir.x+=1.5*sin(E.t*3+i);const l=dir.length();m.position.copy(va);m.quaternion.setFromUnitVectors(UPV,dir.multiplyScalar(1/l));m.scale.set(1,l,1);m.visible=z.g.visible});cm.alphaMap.repeat.y=26;
    const e=z.ey[0];e.visible=lit>0;if(lit>0){const a=z.g.rotation.y,q=z.g.scale.x;if(t>1.55)e.position.copy(mouth());else e.position.set(p.x+sin(a)*.2*q,p.y+ly*q,p.z+cos(a)*.2*q);e.scale.setScalar((.5+.5*lit)*(t>1.55?1.35:1));e.material.color.setRGB(1.3*lit,1.5*lit,1.9*lit)}},
   hurt(n,by){if(z.open){blood(z);return tough(z,n*1.25,1)}if(by!=='burn'&&open()){z.choke();return min(n,z.max*.03)}spark(z,[1.4,1.8,2.2]);return tough(z,n*.12,0)},
   floor(){},off(){for(const e of z.ey){E.scene.remove(e);e.material.dispose()}z.ey=[];for(const m of z.ch){E.scene.remove(m)}cg.dispose();cm.dispose();z.ch=[]}}}
 let chT=null;const chainT=()=>{if(chT)return chT;const c=document.createElement('canvas');c.width=64;c.height=64;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,64,64);x.strokeStyle='#fff';x.lineWidth=9;x.beginPath();x.ellipse(32,22,13,20,0,0,7);x.stroke();x.lineWidth=12;x.beginPath();x.moveTo(32,40);x.lineTo(32,66);x.stroke();chT=new THREE.CanvasTexture(c);chT.wrapS=chT.wrapT=THREE.RepeatWrapping;chT.repeat.set(2,26);return chT};E.chainT=chainT;

 // one weak moment never ends the fight: beyond a quarter of his life the blows go shallow
 function tough(z,n,open){n=+n||0;if(!open)return min(n,z.max*.02);if(S.bareH)n*=1.35+.2*(S.sword||0);z.took+=n;const c=z.max*(z.cap||.21);return z.took>c?n*.12:n}
 function blood(z){const p=X.chest(z);for(let i=0;i<5;i++)fx.push({o:X.puff(p.clone(),i%2?0x5a0a06:0x1a0605,rnd(.15,.4),.8),t:rnd(.3,.6),s:.8,mat:1,v:V(rnd(-2.4,2.4),rnd(.5,3),rnd(-2.4,2.4))})}
 // the heat runs over the ground in a ring: a leap over it
 function ringStep(dt){for(const r of[...rings]){r.r+=r.v*dt;const d=hypot(h.x-r.x,h.z-r.q),n=ceil(r.r*2.4);for(let i=0;i<n*dt*14;i++){const a=rnd(0,6.28),x=r.x+sin(a)*r.r,q=r.q+cos(a)*r.r;if(E.sp&&E.sp.rim(x-E.C[0],q-E.C[1])>-.3)continue;fx.push({o:X.puff(V(x,H(x,q)+rnd(.1,.7),q),i%3?0xff6a20:0xffc060,rnd(.25,.6),.8,true),t:rnd(.2,.4),s:-.4,mat:1,v:V(sin(a)*4,rnd(.6,2),cos(a)*4)})}
   if(!r.got&&abs(d-r.r)<.75&&h.y-H(h.x,h.z)<.55&&E.up()){r.got=1;E.hit(.13*r.s,r.x,r.q,4,.16);X.sfx('flame',.5,1,.1)}if(r.r>r.R)rings.splice(rings.indexOf(r),1)}}
 const KT={D,A,face,turn,move,walk,set:(...a)=>set(...a),steps,spark,tough:(...a)=>tough(...a),blood:(...a)=>blood(...a),eyesOf,P0,bump,list:()=>L},PW=makePowers(E,KT);
 const kinds=K=>({...more(E,K),...more3(E,K),...more4(E,K)}),ceil=Math.ceil,MIND={rogach,gornilo,twoface,weeper,...kinds(KT)};
 return{
  // x, z in the world. o: hp, c: where he lives
  add(k,x,z,o={}){const q=X.foe(k,x,z,{now:1,keep:12});q.max=q.hp=Math.round(q.max*(o.hp||1)*(1+.22*(S.sword||0)));q.bar.visible=false;q.cap=o.cap;q.kind_=o.mind?o.name:k;q.hell=(o.mind||MIND[k])(q,o);/* a wide body: the fist reaches it from further off */q.fat=max(0,(q.R||.5)-.55);L.push(q);PW.wrap(q,o.mind?o.name:k);return q},
  // a small one: it lives by the common mind, only it never forgets the king
  set,tough,small(k,x,z,o={}){const q=X.foe(k,x,z,{now:o.now??1,keep:13,sight:o.sight||30});q.max=q.hp=Math.round(q.max*(o.hp||1));if(o.prey!==0)q.prey=X.prey;q.small=1;q.lead=o.lead;L.push(q);return q},
  get list(){return L},alive:k=>L.filter(z=>!z.dead&&X.zombies.includes(z)&&(!k||z.tt===k)),
  get great(){return L.find(z=>z.hell&&!z.dead)},
  heal(k){for(const z of L)if(!z.dead){PW.stop(z);z.hp=min(z.max,z.hp+z.max*k);if(z.hell&&!z.hell.keep){if(z.hell.calm)z.hell.calm();else set(z,z.kind_==='weeper'?'float':z.kind_==='gornilo'||z.kind_==='twoface'?'walk':'look');z.cd=2.4;z.heat=0;z.hy2=0}}rings=[]},
  // the straight word after two falls
  direct(){const z=L.find(z=>z.hell&&!z.dead);return z?HINT[z.kind_]:null},
  fire:(...a)=>PW.fire(...a),thorn:(...a)=>PW.thorn(...a),powers:PW,
  tick(dt){ringStep(dt);PW.tick(dt);for(const z of L)if(z.small&&!z.dead){const f=z.b.face||(z.b.face=[0,0,0]);f[0]=1-z.hp/(z.max||z.hp||1)}for(const z of L)if(z.dead&&z.hell&&!z.off_){z.off_=1;if(z.m)z.m.visible=false;z.hell.on=false;if(z.hell.off)z.hell.off();z.b.glow=1;X.sfx('roar',.8,.5,.1);S.stop=max(S.stop||0,.12);S.hell.row=0}
   for(const z of L)if(z.small&&!z.dead&&!z.cine)E.wall(z.g.position,.35)},
  clear(){PW.clear();for(const z of L){if(z.m)z.m.visible=false;if(z.hell&&!z.off_&&z.ey)z.hell.off();if(X.zombies.includes(z))X.gone(z)}L=[];rings=[]}}}
