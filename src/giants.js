// ===== the sons of the Troll King: three giants, one fight. One throws boulders from the hill, one carries a log
// to the palisade, one lifts his fallen brothers. Kill one and the other two go mad; split them up to win.
import * as THREE from 'three';
import {boulder,rockMat,trunk,barkMat} from './rock.js';
import {foeAnim,boneAt,BONE,bring} from './foes.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},rnd=(a,b)=>a+Math.random()*(b-a),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),{sin,cos,hypot,PI,min,max}=Math;
const ROLES={throw:{n:'Метатель',s:3.2},ram:{n:'Таран',s:3.6},lift:{n:'Знахарь',s:3.0}};
const P_UP={w:1,ax:[-2.7,-2.6],az:[-.35,.35],el:[-.4,-.4],tilt:-.32,hx:-.35,jaw:.9,club:.1},P_DN={w:1,ax:[-.45,-.5],az:[-.2,.2],el:[-.3,-.3],tilt:.55,hx:.15,jaw:.5,club:.9},
 P_KNEEL={w:1,kneel:1,ax:[-1.25,-1.2],az:[-.15,.15],el:[-.5,-.5],tilt:.6,hx:.3,jaw:.3,club:.2},P_CARRY={w:.85,ax:[-1.05,-1.05],az:[-.3,.3],el:[-1.0,-1.0],tilt:.18,hx:-.05,jaw:.3,club:.3},P_SWING={w:1,ax:[-1.4,-.9],ay:[1.1,1.1],az:[-.3,.3],el:[-.8,-.8],tilt:.25,hx:-.2,jaw:1,club:.4};
export function makeGiants(X){const {S,hero,scene,FX,fx,ISL}=X,H=(x,z)=>ISL.H(x,z);
 let gs=[],on=false,dead=[],revived={},aims=[],rocks=[],rageT=0,ended=false;const v=V(),w=V();
 const C0=()=>X.isleP('village');
 const hitKing=(n,x,q,up=6,push=.24)=>{if(!X.kingUp()||S.dash>0||S.cine)return false;S.hp-=n*X.DF().d;X.hurt();S.shake=max(S.shake,.7);X.thud(.9,42);const f=Math.atan2(hero.position.x-x,hero.position.z-q);S.vy=up;S.air=true;S.airT=0;S.dash=push;S.dashAll=push;S.dashDir=f;S.dashHit=S.dashHit||new Set();return true};
 const dust=(x,q,n,r)=>{const y=H(x,q);for(let i=0;i<n;i++){const a=i/n*6.283,k=r*rnd(.5,1.1);fx.push({o:X.puff(V(x+sin(a)*k,y+.4,q+cos(a)*k),i%3?0x8a7a62:0x6a5c48,rnd(1,2.2),.5),t:rnd(.6,1.3),s:2.4,mat:1,v:V(sin(a)*2.6,rnd(.4,1.6),cos(a)*2.6)})}};
 const quake=(x,q,r,n=14)=>{const p=V(x,H(x,q),q);S.shake=max(S.shake,cl(1.1-p.distanceTo(hero.position)/55,0,.9));X.thud(1,30);X.sfx('cannon',.4*cl(1.2-p.distanceTo(hero.position)/70),.5,.1);dust(x,q,n,r);FX.sparks(V(x,p.y+.3,q),20,[2.4,1.2,.4],8,.12,.6);X.Z.wave(p,r*1.3,0xffa050,.45)};
 const mark=()=>{let m=aims.find(a=>!a.visible);if(!m){m=X.Z.disc(3,0,0xff8a3a,'shadow');aims.push(m)}return m};
 const rockG=boulder(1,5),rockM=rockMat(),logG=trunk(7,.46),logM=barkMat();
 // where they come from: a dry slope about sixty metres out of the palisade
 function hill(){const c=C0();let best=null;for(let i=0;i<16;i++){const a=i/16*6.283,x=c[0]+sin(a)*62,q=c[1]+cos(a)*62,g=H(x,q);if(ISL.water(x,q)>g-.3)continue;const s=g-H(c[0],c[1]);if(!best||s>best.s)best={a,x,q,s}}return best||{a:0,x:c[0],q:c[1]+62}}
 function make(role,x,q,hp=1){const z=X.foe('giant',x,q,{now:1,keep:11});z.g.scale.setScalar(ROLES[role].s);z.T={...z.T,size:ROLES[role].s};z.b.bare=1;z.role=role;z.hp=z.max*hp;z.st='walk';z.t=0;z.cd=rnd(1,3);z.cp=null;z.rage=0;z.took=0;z.bar.visible=false;z.own[1].color.setRGB(...({throw:[.82,.88,1],ram:[1,.9,.8],lift:[.85,1,.82]}[role]));
  if(role==='ram'){const l=new THREE.Mesh(logG,logM);l.castShadow=true;scene.add(l);z.log=l}gs.push(z);return z}
 function start(){if(on||ended)return;const h=hill(),c=C0();on=true;dead=[];revived={};rageT=0;S.giantsOn=1;const L=['throw','ram','lift'];
  L.forEach((r,i)=>{const a=h.a+(i-1)*.25,d=62+(r==='throw'?10:0);make(r,c[0]+sin(a)*d,c[1]+cos(a)*d)});
  X.roar&&X.sfx('roar',.8,.55);X.banner('Сыновья Тролля');X.talk('Князь! С холмов идут великаны, их трое. Это сыновья Тролля!','Один бросает валуны, второй несёт бревно к частоколу, третий поднимает павших братьев. Разделите их.')}
 function stop(keep){for(const z of gs){if(z.log)scene.remove(z.log);scene.remove(z.g);z.own.forEach(m=>m.dispose());const i=X.zombies.indexOf(z);if(i>=0)X.zombies.splice(i,1)}gs=[];for(const m of aims)m.visible=false;for(const r of rocks)scene.remove(r.o);rocks=[];on=false;S.giantsOn=0}
 // ---- the boulder
 function hurl(z,tx,tq){const p=boneAt(z,BONE.HAR,V()),o=new THREE.Mesh(rockG,rockM);o.scale.setScalar(rnd(.8,1.1));o.castShadow=true;o.position.copy(p);scene.add(o);const m=mark();const T=1.6;m.position.set(tx,H(tx,tq),tq);m.scale.setScalar(3.4);m.T=T;m.t=T;m.visible=true;rocks.push({o,a:p,b:V(tx,H(tx,tq)+.6,tq),t:0,T,m});X.sfx('roar',.25,1.4,.2)}
 function rockStep(dt){for(let i=rocks.length-1;i>=0;i--){const r=rocks[i];r.t+=dt;r.m.t=r.T-r.t;const k=min(1,r.t/r.T);r.o.position.lerpVectors(r.a,r.b,k);r.o.position.y+=sin(k*PI)*14;r.o.rotation.x+=dt*4;r.o.rotation.z+=dt*3;
   if(k>=1){scene.remove(r.o);r.m.visible=false;rocks.splice(i,1);quake(r.b.x,r.b.z,3.4,12);const h=hero.position;if(hypot(h.x-r.b.x,h.z-r.b.z)<3.4&&h.y-r.b.y<2.5)hitKing(22,r.b.x,r.b.z,7,.3)}}}
 // what each of them does, by his trade
 function step(dt,D,z){if(!on||!z||z.dead)return;const p=z.g.position,h=hero.position,c=C0(),dh=hypot(h.x-p.x,h.z-p.z),rg=z.rage?1.35:1;z.t+=dt;z.cd-=dt*rg;let goal=null,sp=(z.role==='ram'?2.2:2.0)*rg,look=h;
  // he comes back from the ground: the hands first, then the knee, then the roar
  if(z.st==='rise'){const u=min(1,z.t/2.6),k=sm(u/.75),y=H(p.x,p.z);z.cp=u<.72?{...P_KNEEL,w:1,tilt:.6+.7*(1-k),hx:.5*(1-k)}:{...P_UP,w:sm((u-.72)/.16)*(1-sm((u-.94)/.06))};foeAnim(z,dt,{at:[h.x,h.y,h.z]});p.y=y-2.6*(1-k)*(1-k);z.g.rotation.x=.9*(1-k);if(Math.random()<dt*24)dust(p.x+rnd(-1.5,1.5),p.z+rnd(-1.5,1.5),1,1.2);if(u>.74&&!z.up){z.up=1;X.banner('Брат поднялся!');X.sfx('roar',.8,.55,.1);S.shake=max(S.shake,.6)}if(u>=1){z.st='walk';z.cd=1;z.cp=null;z.g.rotation.x=0;p.y=y}carry(z);return}
  if(z.st==='act'){act(z,dt);foeAnim(z,dt,{at:[h.x,h.y,h.z]});p.y=H(p.x,p.z);carry(z);return}
  // anyone too close gets the foot
  if(dh<5.5&&z.cd<=0){go(z,'stomp',1.6);return}
  if(z.role==='throw'){const ax=c[0]-p.x,aq=c[1]-p.z,ad=hypot(ax,aq);if(ad<52){goal=[p.x-ax/ad*6,p.z-aq/ad*6]}else if(ad>70)goal=[c[0]-ax/ad*58,c[1]-aq/ad*58];if(z.cd<=0&&dh<90){go(z,'hurl',2.0);return}}
  else if(z.role==='ram'){const ax=p.x-c[0],aq=p.z-c[1],ad=hypot(ax,aq)||1,gx=c[0]+ax/ad*30,gq=c[1]+aq/ad*30;if(dh<11&&z.cd<=0){go(z,'swing',1.9);return}if(dh<14)goal=[h.x,h.z];else{goal=[gx,gq];look=V(gx,0,gq);if(hypot(p.x-gx,p.z-gq)<3.5&&z.cd<=0){go(z,'bash',1.6);return}}}
  else{// the healer: to a fallen brother first, then to a wounded one, else behind the ram
   const fall=dead.find(d=>!revived[d.role]);if(fall){goal=[fall.x,fall.q];if(hypot(p.x-fall.x,p.z-fall.q)<4){go(z,'raise',7,fall);return}}
   else{const hurt=gs.find(q=>q!==z&&!q.dead&&q.hp<q.max*.6);if(hurt){const q=hurt.g.position;goal=[q.x,q.z];if(hypot(p.x-q.x,p.z-q.z)<6&&z.cd<=0){go(z,'mend',5,hurt);return}}else{const r=gs.find(q=>q.role==='ram'&&!q.dead);if(r){const q=r.g.position;goal=[q.x+(p.x-q.x)*.0+sin(z.t*.3)*6,q.z+cos(z.t*.3)*6]}else goal=[h.x,h.z]}}}
  if(goal){const dx=goal[0]-p.x,dq=goal[1]-p.z,d=hypot(dx,dq);if(d>1){const a=Math.atan2(dx,dq);z.g.rotation.y+=wrap(a-z.g.rotation.y)*min(1,dt*3);const s=min(d,sp*dt);const nx=p.x+sin(a)*s,nq=p.z+cos(a)*s;if(ISL.water(nx,nq)<H(nx,nq)+.6){p.x=nx;p.z=nq}}else z.g.rotation.y+=wrap(Math.atan2(look.x-p.x,look.z-p.z)-z.g.rotation.y)*min(1,dt*3)}
  p.y=H(p.x,p.z);z.cp=z.role==='ram'?P_CARRY:null;foeAnim(z,dt,{at:[h.x,h.y,h.z]});carry(z)}
 function carry(z){if(!z.log)return;const a=boneAt(z,BONE.HAL,v),b=boneAt(z,BONE.HAR,w),m=z.log;m.position.copy(a).add(b).multiplyScalar(.5);const yaw=z.g.rotation.y+(z.swing||0);m.rotation.set(PI/2,0,0);m.rotateOnWorldAxis(new THREE.Vector3(0,1,0),yaw);m.position.x+=sin(yaw)*1.5;m.position.z+=cos(yaw)*1.5}
 function go(z,k,T,o){z.st='act';z.a={k,T,t:0,o,hit:0};if(k==='stomp'){const m=mark().as('earth');const p=z.g.position;m.position.set(p.x+sin(z.g.rotation.y)*1.2,p.y,p.z+cos(z.g.rotation.y)*1.2);m.scale.setScalar(5.6);m.T=1;m.t=1;m.visible=true;z.a.m=m;X.sfx('roar',.35,.8,.2)}if(k==='raise'||k==='mend'){z.took=0;X.banner(k==='raise'?'Знахарь поднимает брата! Помешай ему':'Знахарь лечит брата')}}
 function act(z,dt){const a=z.a,u=(a.t+=dt)/a.T,p=z.g.position,h=hero.position;
  if(a.k==='stomp'){z.cp=u<.6?{...P_UP,w:sm(u/.6)}:{...P_DN,w:1};a.m.t=a.T*.62-a.t;if(u>.62&&!a.hit){a.hit=1;a.m.visible=false;const x=a.m.position.x,q=a.m.position.z;quake(x,q,5.6,16);if(hypot(h.x-x,h.z-q)<5.6&&h.y-p.y<2)hitKing(20,x,q,7,.3)}}
  else if(a.k==='hurl'){z.cp=u<.55?{...P_UP,w:sm(u/.55)}:{...P_DN,w:sm((u-.55)/.2)};if(u>.6&&!a.hit){a.hit=1;const lead=.9;let tx=h.x+(S.vx||0)*lead,tq=h.z+(S.vz||0)*lead;if(hypot(h.x-C0()[0],h.z-C0()[1])>80){const c=C0(),r=rnd(4,22),an=rnd(0,6.28);tx=c[0]+sin(an)*r;tq=c[1]+cos(an)*r}hurl(z,tx,tq)}}
  else if(a.k==='swing'){z.cp=P_SWING;z.swing=u<.5?-1.2*sm(u/.5):-1.2+2.6*sm((u-.5)/.2);if(u>.6&&!a.hit){a.hit=1;const f=z.g.rotation.y,dx=h.x-p.x,dq=h.z-p.z,d=hypot(dx,dq);if(d<8.5&&Math.abs(wrap(Math.atan2(dx,dq)-f))<1.2)hitKing(26,p.x,p.z,8,.4);X.sfx('sword',.6,.5,.1);dust(p.x+sin(f)*4,p.z+cos(f)*4,8,2)}}
  else if(a.k==='bash'){z.cp=u<.5?{...P_CARRY,w:1,tilt:-.2}:{...P_CARRY,w:1,tilt:.6};z.swing=0;if(u>.55&&!a.hit){a.hit=1;const f=z.g.rotation.y;quake(p.x+sin(f)*4,p.z+cos(f)*4,3,10);X.sfx('door',.7,.5,.1);S.palisade=(S.palisade||0)+1;if(S.palisade===6)X.banner('Таран ломает частокол!')}}
  else if(a.k==='raise'||a.k==='mend'){z.cp=P_KNEEL;if(Math.random()<dt*14){const q=a.k==='raise'?V(a.o.x,H(a.o.x,a.o.q)+.5,a.o.q):a.o.g.position;fx.push({o:X.puff(V(q.x+rnd(-1.5,1.5),q.y+rnd(0,2),q.z+rnd(-1.5,1.5)),0xd8b060,rnd(.1,.25),.9,true),t:rnd(.6,1.2),s:-.2,mat:1,v:V(0,rnd(1,3),0)})}
   if(z.took>z.max*.06){X.banner('Знахарь сбит');z.cd=4;a.T=0}
   else if(a.k==='mend'&&!a.o.dead)a.o.hp=min(a.o.max,a.o.hp+a.o.max*.035*dt);
   else if(a.k==='raise'&&u>=1){revived[a.o.role]=1;dead=dead.filter(d=>d!==a.o);const b=make(a.o.role,a.o.x,a.o.q,.4);b.born=1;b.st='rise';b.t=0;b.g.rotation.y=Math.atan2(h.x-a.o.x,h.z-a.o.q);quake(a.o.x,a.o.q,3,14)}}
  if(a.t>=a.T){z.st='walk';z.cd=(a.k==='hurl'?rnd(3.2,4.5):a.k==='stomp'?3:a.k==='bash'?2.2:2.6);z.cp=null;z.swing=0;if(a.m)a.m.visible=false}}
 function hurt(n,by,z){if(z&&z.st==='rise')n*=.4;if(z&&z.st==='act'&&z.a&&(z.a.k==='raise'||z.a.k==='mend'))z.took+=n;return n*(z&&z.role==='throw'&&z.st==='act'?1.25:1)}
 // the whole fight, every frame
 let asked=0,late=0;function tick(dt){if(!asked&&S.isle&&!S.giants&&(S.deed===4||S.deed===5)){asked=1;bring('giant').then(()=>late=9)}/* the fight waits for their bodies, but not for long */if(asked&&late<6)late+=dt;const h=hero.position,c=C0(),D=hypot(h.x-c[0],h.z-c[1]);rockStep(dt);
  if(!on&&!ended&&S.isle&&S.deed===5&&!S.giants&&!(X.hold&&X.hold())&&D<95&&!S.ev&&!S.cine&&!S.bossOn&&late>=6)start();
  if(!on)return;if(D>220||!S.isle){stop();return}
  for(let i=gs.length-1;i>=0;i--){const z=gs[i];if(z.dead){if(z.log){scene.remove(z.log);z.log=null}const p=z.g.position;dead.push({role:z.role,x:p.x,q:p.z});gs.splice(i,1);const left=gs.filter(q=>!q.dead);for(const q of left)q.rage=1;if(left.length){X.banner(left.length===2?'Братья в ярости':'Последний в ярости');X.sfx('roar',.9,.5,.1)}}}
  if(!gs.length){on=false;ended=true;S.giantsOn=0;S.giants=1;for(const m of aims)m.visible=false;X.save();X.quest&&X.quest();X.banner('Сыновья Тролля мертвы');X.talk('Три великана мертвы, и камни больше не летят.','Но у них есть отец, князь. Король-Тролль узнает, кто убил его детей.')}}
 return{tick,step,hurt,start,clear(){stop();ended=false},get on(){return on},get list(){return gs},frac(){let a=0,b=0;for(const z of gs){a+=max(0,z.hp);b+=z.max}const rest=dead.filter(d=>!revived[d.role]).length;return b?a/(b+rest*b/max(1,gs.length)):0}}}
