// ===== the druids of the Horde: five masks of bark round a girl from Solvik. Five who are one: one shields,
// one heals, one raises roots, one wakes the stumps, one sings the girl to the Root King. Each one killed puts out
// his gift. Little Arne, who led his sister into the wood, now leads the king there.
import * as THREE from 'three';
import {zombieModel,foeAnim} from './foes.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,rnd=(a,b)=>a+Math.random()*(b-a),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),{sin,cos,hypot,PI,min,max}=Math;
const ROLE=['ward','mend','roots','stumps','rite'],GONE={ward:'Щит друидов погас',mend:'Лекарь круга мёртв',roots:'Корни утихли',stumps:'Пни замерли',rite:'Ритуал прерван'};
const FEAR={w:1,ax:[-.9,-.9],az:[-.3,.3],el:[-1.1,-1.1],tilt:.3,hx:-.2,jaw:.3,y:0},KNEEL={w:1,kneel:1,ax:[.3,.3],ay:[.4,-.4],az:[.2,-.2],el:[-1.4,-1.4],tilt:.25,hx:.35,jaw:.1};
export function makeDruids(X){const {S,hero,scene,FX,fx,ISL}=X,H=(x,z)=>ISL.H(x,z);
 let st='off',spot=null,arne=null,girl=null,ds=[],stones=null,aims=[],spikes=[],amb=0,rite=0,lost=0,said=0,doneT=0,t=0;
 const kidModel=(k,s,tint)=>{const z=zombieModel(k,null,false);z.g.scale.setScalar(s);scene.add(z.g);z.own[1].color.setRGB(...tint);return z};
 const drop=z=>{if(!z)return;scene.remove(z.g);z.own.forEach(m=>m.dispose())};
 const hitKing=(n,x,q,up=6,push=.2)=>{if(!X.kingUp()||S.dash>0||S.cine)return false;S.hp-=n*X.DF().d;X.hurt();S.shake=max(S.shake,.6);X.thud(.9,42);const f=Math.atan2(hero.position.x-x,hero.position.z-q);S.vy=up;S.air=true;S.airT=0;S.dash=push;S.dashAll=push;S.dashDir=f;S.dashHit=S.dashHit||new Set();return true};
 const mark=()=>{let m=aims.find(a=>!a.visible);if(!m){m=X.Z.disc(3,0,0x9cff5a,'earth');aims.push(m)}return m};
 // the place: a flat dry clearing on the way from Solvik to the World Tree
 function find(){if(spot)return spot;const T=[-360,-300],Vg=X.isleP('village');let dx=Vg[0]-T[0],dz=Vg[1]-T[1];const l=hypot(dx,dz);dx/=l;dz/=l;let best=null;
  for(let d=110;d<=200;d+=10)for(const o of[-30,-15,0,15,30]){const x=T[0]+dx*d+dz*o,q=T[1]+dz*d-dx*o,g=H(x,q);if(ISL.water(x,q)>g-.4)continue;let sl=0;for(let i=0;i<8;i++){const a=i*.785;sl+=Math.abs(H(x+sin(a)*11,q+cos(a)*11)-g)}if(!best||sl<best.sl)best={x,q,sl}}
  best=best||{x:T[0]+dx*140,q:T[1]+dz*140};spot={x:best.x,q:best.q,ax:best.x+dx*85,aq:best.q+dz*85,dx,dz};return spot}
 function build(){if(stones)return;const s=find(),g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0x6a6660,roughness:1,flatShading:true}),dollM=new THREE.MeshStandardMaterial({color:0x4a3624,roughness:1});
  for(let i=0;i<5;i++){const a=i/5*6.283,x=s.x+sin(a)*9,q=s.q+cos(a)*9,o=new THREE.Mesh(new THREE.BoxGeometry(1,2.6,.7),m);o.position.set(x,H(x,q)+1.1,q);o.rotation.set(rnd(-.08,.08),a,rnd(-.08,.08));o.castShadow=true;g.add(o)}
  // dolls of twigs on poles round the clearing: a gift being made ready
  for(let i=0;i<9;i++){const a=i/9*6.283+.3,x=s.x+sin(a)*15,q=s.q+cos(a)*15,y=H(x,q),p=new THREE.Mesh(new THREE.CylinderGeometry(.05,.06,2.4,5),dollM);p.position.set(x,y+1.2,q);g.add(p);const b=new THREE.Mesh(new THREE.CylinderGeometry(.04,.07,.7,5),dollM);b.position.set(x,y+2.1,q);g.add(b);const arm=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.7,4),dollM);arm.rotation.z=PI/2;arm.position.set(x,y+2.25,q);g.add(arm);const hd=new THREE.Mesh(new THREE.SphereGeometry(.13,6,5),dollM);hd.position.set(x,y+2.55,q);g.add(hd)}
  scene.add(g);stones=g}
 // ---- the circle
 function start(){const s=find();st='fight';rite=0;said=0;girl=girl||kidModel('p_solveig',.7,[1,1,1]);girl.g.position.set(s.x,H(s.x,s.q),s.q);girl.cp=KNEEL;
  ds=ROLE.map((r,i)=>{const a=i/5*6.283,x=s.x+sin(a)*6.5,q=s.q+cos(a)*6.5,z=X.foe('druid',x,q,{now:1,keep:12});z.g.scale.setScalar(1.25);z.role=r;z.home=[x,q];z.cd=rnd(1,3);z.blink=0;z.bar.visible=false;z.own[1].color.setRGB(...({ward:[.7,.8,1.1],mend:[.8,1.1,.8],roots:[.9,.8,.6],stumps:[.7,.9,.6],rite:[1.1,.8,1.1]}[r]));return z});
  X.banner('Круг друидов');X.sfx('wraith',.7,.6,.2);X.talk('Пятеро в масках из коры. Один держит щит над остальными, второй лечит, третий поднимает корни.','Четвёртый будит пни, а пятый поёт над Сольвейг. Пока он поёт, её забирает земля. Убейте его, пока не поздно!')}
 function stopFight(){for(const z of ds){if(z.dead)continue;scene.remove(z.g);z.own.forEach(m=>m.dispose());const i=X.zombies.indexOf(z);if(i>=0)X.zombies.splice(i,1)}ds=[];for(const m of aims)m.visible=false;for(const o of spikes)scene.remove(o.o);spikes=[];for(const z of X.zombies)if(z.drd&&!z.dead){z.hp=0;X.kill(z,'tower')}}
 function cast(z){z.act={k:'cast',t:0,T:.9}}
 function roots(z){const h=hero.position,m=mark();m.as('earth');m.position.set(h.x,H(h.x,h.z),h.z);m.scale.setScalar(3);m.T=1.15;m.t=1.15;m.visible=true;cast(z);X.sfx('wraith',.25,.7,.2);spikes.push({m,t:0,o:null})}
 const sg=new THREE.ConeGeometry(.22,2.2,5),sm_=new THREE.MeshStandardMaterial({color:0x4a3422,roughness:1});
 function spikeStep(dt){for(let i=spikes.length-1;i>=0;i--){const s=spikes[i];s.t+=dt;if(s.m){s.m.t=s.m.T-s.t;if(s.t>=s.m.T&&!s.o){const p=s.m.position;s.m.visible=false;s.o=new THREE.Group();for(let k=0;k<7;k++){const c=new THREE.Mesh(sg,sm_),a=k*.9,r=k?rnd(.6,2.4):0;c.position.set(p.x+sin(a)*r,H(p.x+sin(a)*r,p.z+cos(a)*r)+.6,p.z+cos(a)*r);c.rotation.set(rnd(-.3,.3),0,rnd(-.3,.3));c.castShadow=true;s.o.add(c)}scene.add(s.o);X.thud(.9,34);S.shake=max(S.shake,.4);FX.sparks(V(p.x,p.y+.5,p.z),18,[1.2,.9,.4],7,.1,.6);const h=hero.position;if(hypot(h.x-p.x,h.z-p.z)<3)hitKing(16,p.x,p.z,7,.2)}}
   if(s.o){const k=s.t-s.m.T;s.o.position.y=-2.4*cl((k-1.2)/.8);if(k>2.1){scene.remove(s.o);spikes.splice(i,1)}}}}
 function step(dt,D,z){if(st!=='fight'||!z||z.dead)return;const p=z.g.position,h=hero.position,dh=hypot(h.x-p.x,h.z-p.z);z.cd-=dt;z.blink-=dt;const alive=ds.filter(q=>!q.dead);
  // too close: he steps away through the bark and comes back from another side
  if(dh<3.6&&z.blink<=0){z.blink=6;for(let i=0;i<10;i++)fx.push({o:X.puff(V(p.x+rnd(-.6,.6),p.y+rnd(.3,2),p.z+rnd(-.6,.6)),0x3a2c1c,rnd(.3,.7),.7),t:rnd(.5,1),s:1,mat:1,v:V(rnd(-1,1),rnd(.5,2),rnd(-1,1))});const a=Math.atan2(p.x-spot.x,p.z-spot.q)+rnd(1.6,2.6);p.x=spot.x+sin(a)*7;p.z=spot.q+cos(a)*7;X.sfx('wraith',.3,1.3,.1)}
  else{const dx=z.home[0]-p.x,dq=z.home[1]-p.z,d=hypot(dx,dq);if(d>.6){const a=Math.atan2(dx,dq),s=min(d,1.6*dt);p.x+=sin(a)*s;p.z+=cos(a)*s}}
  p.y=H(p.x,p.z);z.g.rotation.y+=wrap(Math.atan2(h.x-p.x,h.z-p.z)-z.g.rotation.y)*min(1,dt*4);
  if(z.cd<=0){if(z.role==='ward'){const o=alive.filter(q=>q!==z).sort((a,b)=>(a.ward||0)-(b.ward||0))[0];if(o){o.ward=o.max*.22;cast(z);X.ringAt(V(o.g.position.x,o.g.position.y+.2,o.g.position.z),2.4,0x80b0ff,.5);FX.sparks(V(o.g.position.x,o.g.position.y+1.6,o.g.position.z),20,[.6,.9,2.4],5,.08,.6)}z.cd=7}
   else if(z.role==='mend'){const o=alive.filter(q=>q.hp<q.max).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];if(o){o.hp=min(o.max,o.hp+o.max*.12);cast(z);FX.sparks(V(o.g.position.x,o.g.position.y+1.5,o.g.position.z),24,[.6,2.2,.6],5,.09,.7)}z.cd=5}
   else if(z.role==='roots'){if(hypot(h.x-spot.x,h.z-spot.q)<30)roots(z);z.cd=4.5}
   else if(z.role==='stumps'){const n=X.zombies.filter(q=>q.drd&&!q.dead).length;if(n<4&&hypot(h.x-spot.x,h.z-spot.q)<35){for(let i=0;i<2;i++){const a=rnd(0,6.28),x=spot.x+sin(a)*12,q=spot.q+cos(a)*12,s=X.foe('stump',x,q,{now:1});s.drd=1}cast(z);if(!z.told2){z.told2=1;X.banner('Друид будит пни')}}z.cd=12}
   else z.cd=9}
  foeAnim(z,dt,{at:[h.x,h.y,h.z]})}
 function hurt(n,by,z){return n}
 // ---- Arne leads the way
 function arneStep(dt){const s=find(),h=hero.position,a=arne,p=a.g.position;
  if(st==='wait'){p.set(s.ax,H(s.ax,s.aq),s.aq);a.g.rotation.y=Math.atan2(h.x-p.x,h.z-p.z);a.cp=null;if(hypot(h.x-p.x,h.z-p.z)<7&&!S.cine){st='lead';amb=0;X.talk('Арне: «Это я уговорил её пойти за ягодами. Я убежал, а её забрали люди в масках из коры».','«Я знаю дорогу. Только не отставайте, князь. В лесу пни хватают за ноги».')}foeAnim(a,dt,{at:[h.x,h.y,h.z]});return}
  const tx=s.x+s.dx*24,tq=s.q+s.dz*24,dx=tx-p.x,dq=tq-p.z,d=hypot(dx,dq),prog=1-d/hypot(s.ax-tx,s.aq-tq);
  // the wood fights for its gift: stumps come for the boy twice on the way
  if(st==='lead'&&amb<2&&prog>(amb?.66:.33)){amb++;for(let i=0;i<2;i++){const an=Math.atan2(dx,dq)+(i?1.2:-1.2),x=p.x+sin(an)*9,q=p.z+cos(an)*9,o=X.foe('stump',x,q,{now:1});o.drd=1}X.banner('Пни тянутся к Арне!')}
  const foes=X.zombies.filter(q=>q.drd&&!q.dead),grab=foes.find(q=>q.g.position.distanceTo(p)<1.5),near=foes.some(q=>q.g.position.distanceTo(p)<12);let go=null,sp=2.3;
  if(grab){const g=grab.g.position,a2=Math.atan2(p.x-g.x,p.z-g.z);go=[s.ax,s.aq];sp=1.3;a.cp=FEAR;if(!a.grabbed){a.grabbed=1;X.banner('Арне схватили!');X.sfx('wraith',.4,1.8,.2)}}
  else{a.grabbed=0;if(near){const f=hero.rotation.y;go=[h.x-sin(f)*1.6,h.z-cos(f)*1.6];sp=3.2;a.cp=FEAR}else{a.cp=null;if(hypot(h.x-p.x,h.z-p.z)<11&&st==='lead')go=[tx,tq]}}
  if(go){const gx=go[0]-p.x,gq=go[1]-p.z,gd=hypot(gx,gq);if(gd>.3){const an=Math.atan2(gx,gq);a.g.rotation.y+=wrap(an-a.g.rotation.y)*min(1,dt*6);const k=min(gd,sp*dt);p.x+=sin(an)*k;p.z+=cos(an)*k}}
  p.y=H(p.x,p.z);if(st==='lead'&&d<1.2)start();foeAnim(a,dt,near||st==='fight'?{}:{at:[h.x,h.y,h.z]})}
 function tick(dt){t+=dt;spikeStep(dt);const h=hero.position;
  const want=S.isle&&S.deed===30&&!S.druids;if(!want&&st!=='done'){if(st!=='off'){stopFight();drop(arne);drop(girl);arne=girl=null;st='off'}return}
  const s=find(),D=hypot(h.x-s.x,h.z-s.q);
  if(st==='off'){if(D<420){build();arne=kidModel('p_arne',.72,[1,1,1]);st='wait'}return}
  if(D>480&&st!=='done'){stopFight();drop(arne);drop(girl);arne=girl=null;st='off';return}
  if(arne)arneStep(dt);
  if(st==='fight'){if(girl){girl.cp=KNEEL;girl.b&&(girl.b.glow=1);foeAnim(girl,dt,{})}
   const alive=ds.filter(q=>!q.dead);for(const r of ROLE){const z=ds.find(q=>q.role===r);if(z&&z.dead&&!z.told){z.told=1;if(alive.length)X.banner(GONE[r]);X.sfx('wraith',.6,.5,.1)}}
   if(alive.some(q=>q.role==='rite')){rite+=dt/95;if(Math.random()<dt*6&&girl){const g=girl.g.position;fx.push({o:X.puff(V(g.x+rnd(-1,1),g.y+rnd(0,1.4),g.z+rnd(-1,1)),0x6cff3a,rnd(.08,.2),.9,true),t:rnd(.6,1.2),s:-.2,mat:1,v:V(0,rnd(-1.5,-.4),0)})}
    if(rite>=1){X.banner('Ритуал завершён');X.talk('Земля забрала её силу, князь. Друиды начнут снова, но теперь вы знаете, кого бить первым.');stopFight();rite=0;lost++;setTimeout(()=>{if(st==='fight'&&!S.druids)start()},4000);return}}
   if(!alive.length&&ds.length){st='done';doneT=0;S.druids=1;X.save();X.banner('Сольвейг спасена');X.talk('Последний друид хрипит: «Жертва не нужна. Он уже под вами».','Сольвейг жива, князь! Арне отведёт её домой.');if(girl)girl.cp=null}}
  if(st==='done'){doneT+=dt;if(girl&&arne){const g=girl.g.position,a=arne.g.position,k=min(1,dt*1.6);g.lerp(V(a.x+.8,g.y,a.z+.8),k*.4);g.y=H(g.x,g.z);foeAnim(girl,dt,{});arne.cp=null;foeAnim(arne,dt,{at:[g.x,g.y,g.z]})}if(doneT>14){drop(arne);drop(girl);arne=girl=null;st='over'}}}
 function prog(){if(st==='wait'||st==='off')return'Арне ждёт у леса под Древом мира';if(st==='lead')return'Иди за Арне. Не дай пням его утащить';if(st==='fight'){const n=ds.filter(q=>!q.dead).length;return`Друидов осталось: ${n} из 5. Ритуал: ${Math.round(rite*100)}%`}return''}
 function at(){const s=find();if(st==='wait'||st==='off')return[s.ax,s.aq];if(st==='lead'&&arne)return[arne.g.position.x,arne.g.position.z];return[s.x,s.q]}
 return{tick,step,hurt,prog,at,get kids(){return[arne,girl].filter(Boolean)},get on(){return st==='fight'},get list(){return ds},get st(){return st},get rite(){return rite},get arne(){return arne},spot:find,
  frac(){let a=0;for(const z of ds)a+=z.dead?0:max(0,z.hp)/z.max;return ds.length?a/ds.length:0},clear(){stopFight();drop(arne);drop(girl);arne=girl=null;st='off';rite=0}}}
