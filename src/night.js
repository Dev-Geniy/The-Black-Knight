// ===== the Night of Ash, fought for real. The dead walk to the middle of Solvik and hunt whoever is alive and near: the boy, his mother,
// his sister, the smith, the groom, the fisherman. Nobody falls unless a dead man has struck him. Wave comes after wave, each one heavier,
// and at last comes one whom a hammer cannot hurt
import * as THREE from 'three';
import {palmAt,BONE} from './foes.js';
import {flameG,flameM} from './world.js';
import {HOUSES} from './village.js';
import * as HM from './hammer.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),{sin,cos,atan2,hypot,PI,min,max,random}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},rnd=(a,b)=>a+random()*(b-a),wrap=a=>atan2(sin(a),cos(a));
export const FALL={w:1,kneel:1,ax:[-.1,-.1],az:[-.5,.5],el:[-.2,-.2],tilt:1.1,hx:.7,jaw:.6};
const HIT={w:1,ax:[-.9,-.5],az:[-.4,.5],el:[-1,-.8],tilt:-.32,hx:-.3,jaw:.7},COVER={w:1,ax:[-1.55,-1.5],az:[-.55,.55],el:[-.35,-.35],tilt:-.08,hx:-.15,jaw:.6},CLING={w:1,kneel:1,ax:[-1.35,-1.35],az:[.12,-.12],el:[-1.25,-1.25],tilt:.38,hx:.2,jaw:.3},BROKEN={w:1,kneel:1,ax:[-.25,-.2],az:[-.12,.12],el:[-.35,-.3],tilt:.42,hx:.5,jaw:.25};
// who is out tonight: how many blows he can take, whether he fights back
const KIN={asne:{hp:10,kin:1,sp:3.1},liv:{hp:8,kin:1,sp:3.3},sven:{hp:8,sp:3.2,arm:1},orm:{hp:6,sp:3},ulf:{hp:1e9,sp:3,arm:2}},LEAVE=['ingrid','arne','solveig','astrid','tora'];
const WAVES=[{n:'Орда с холмов',l:['walk','walk','walk','walk','walk','walk']},{n:'Вторая волна',l:['walk','walk','run','walk','run','walk','walk','hound']},{n:'Третья волна',l:['walk','run','walk','brute','walk','run','walk','hound','run','walk']}];
const VOX=['Лив: «Эйрик!»','Асне: «Эйрик, сюда!»','Асне: «Не трогай её!»','Лив: «Мама!»'];
export function makeNight(X,A){const {S,hero,scene,FX,fx,cam}=X,{H,P,VC,fig,drop,who}=A,c=VC(),g=new THREE.Group();scene.add(g);
 const N={t:0,wave:-1,rest:7,wt:0,over:0,exec:null,fires:[],bodies:[],vox:0,st:'run'};S.taleNight=1;
 // ---- the straw burns: fire runs along the ridges of five houses. Two lights are enough for all of them
 const roof=new THREE.InstancedMesh(flameG,flameM,55),RF=[],mk=new THREE.Object3D();roof.frustumCulled=false;roof.renderOrder=4;g.add(roof);[0,1,2,4,5].forEach((k,i)=>{const [hx,hz,ry,w,d,hh]=HOUSES[k],x=c[0]+hx,z=c[1]+hz,y=H(x,z)+hh+d*.62+.2;N.fires.push([x,y+1.4,z]);
  for(let j=0;j<11;j++){const a=(j/10-.5)*w*1.05,b=rnd(-.42,.42)*d,f=V(x+a*cos(ry)+b*sin(ry),y-Math.abs(b)*1.24-.15,z-a*sin(ry)+b*cos(ry));RF.push({p:f,s:rnd(1.5,3.1),t0:1+i*1.6+Math.abs(j-3)*.7})}});
 const L=A.lamps();for(const l of L){l.color.setHex(0xff5a1a);l.distance=30;l.intensity=0}// the lamps of the village are used again: a new light would stop the picture for a second
 const tw=new THREE.MeshStandardMaterial({color:0x4a3422,roughness:1}),stick=new THREE.CylinderGeometry(.025,.032,1.1,6);
 // ---- the living
 const men=[];const add=(k,o)=>{const D=KIN[k]||{hp:3,sp:3,go:1};if(!o)return;o.nt={k,...D,max:D.hp,cd:0,run:0,tired:0,u:0};o.cp=null;o.hug=0;men.push(o);return o};
 for(const k of Object.keys(KIN))add(k,who(k));
 {const [fx_,fz]=P('fire');LEAVE.forEach((k,i)=>{const o=fig(k,fx_+sin(i*1.3)*2.2,fz+cos(i*1.3)*2.2);if(k==='arne'||k==='solveig')o.g.scale.setScalar(.7);o.nt={k,hp:9,max:9,sp:2.9+.1*i,go:1,cd:0};men.push(o)})}
 const door=[c[0]-4.2,c[1]-14.4],live=o=>o&&o.nt&&!o.nt.dead&&!o.nt.gone,kin=()=>men.filter(o=>live(o)&&o.nt.kin),dist=(a,x,z)=>hypot(a.g.position.x-x,a.g.position.z-z);
 const smith=who('ulf'),hs=HM.makeHammer(),hm=HM.hammerMesh();g.add(hm);
 // ---- whom does this dead man want: the nearest living one, the boy among them. Null means the boy himself
 function want(z){const p=z.g.position,h=hero.position;let b=null,bd=S.down>0?1e9:hypot(h.x-p.x,h.z-p.z)*(z.boy||1);for(const o of men){if(!live(o)||o.nt.go)continue;const d=dist(o,p.x,p.z)*(o.nt.kin?[1.7,1.4,1.05][max(0,N.wave)]:o.nt.arm===2?1.25:1.05)*(o===z.man?.82:1);if(d<bd){bd=d;b=o}}return b}
 function hunt(z,dt){if(z.exec){const k=kin();z.man=k.sort((a,b)=>dist(a,z.g.position.x,z.g.position.z)-dist(b,z.g.position.x,z.g.position.z))[0]||null}else if(!z.man||!live(z.man)||(z.wn=(z.wn||0)-dt)<=0){z.wn=rnd(.5,.9);z.man=want(z)}if(!z.man)z.prey=X.prey;return z.man}
 // a blow of the dead lands on a living one
 function struck(z,o){const n=o.nt;if(!live(o)||n.go)return;const p=o.g.position,q=z.g.position,d=hypot(p.x-q.x,p.z-q.z)||1;n.hp-=z.type==='brute'?2:1;n.hurt=.5;o.hit=.12;n.kx=(p.x-q.x)/d*2.6;n.kz=(p.z-q.z)/d*2.6;X.sfx('hit',cl(.6-dist(o,hero.position.x,hero.position.z)/60),.7,.1);for(let i=0;i<5;i++)fx.push({o:X.puff(V(p.x,p.y+1.1,p.z),0x5a0c08,rnd(.1,.24),.8),t:rnd(.25,.5),s:.3,mat:1,v:V(rnd(-1,1),rnd(.3,1.6),rnd(-1,1))});
  if(n.kin&&N.vox<=0){N.vox=6;X.talk(n.k==='liv'?VOX[random()<.5?0:3]:VOX[1+(random()*2|0)])}if(n.hp<=0)die(o,z)}
 function die(o,z){const n=o.nt;n.dead=1;o.cp=FALL;o.fall=0;N.bodies.push(o);X.sfx('hit',.7,.55,.1);X.banner({sven:'Конюх Свен погиб',orm:'Рыбак Орм погиб',asne:'Мать погибла',liv:'Лив погибла'}[n.k]||'');if(n.kin&&!kin().length&&N.st!=='blow')loss()}
 // ---- a wave
 function spawn(ty,a,r,o={}){const x=c[0]+sin(a)*r,z=c[1]+cos(a)*r,m=X.foe(ty,x,z,{now:1,keep:12,...o});m.night=1;m.boy=rnd(.8,1.25);m.g.rotation.y=a+PI;if(o.torch){const t=new THREE.Group(),s=new THREE.Mesh(stick,tw),f=new THREE.Mesh(flameG,flameM);f.position.y=.52;f.scale.setScalar(.4);f.frustumCulled=false;f.renderOrder=4;t.add(s,f);t.position.set(-.42,1.55,.34);t.rotation.x=.25;m.g.add(t);m.torch=t}return m}
 function wave(i){const W=WAVES[i];N.wave=i;N.wt=0;X.banner(W.n);X.sfx('horn',.5,.6,.1);const a0=2.885;W.l.forEach((ty,j)=>spawn(ty,a0+[0,2.2,-2.1][i?j%(i+1):0]+rnd(-.5,.5),rnd(30,40)+j*.7,{torch:ty==='walk'&&j%2===0}))}
 const foes=()=>X.zombies.filter(z=>z.night&&!z.dead);
 // the last one: iron from head to foot. He does not look at the boy
 function executioner(){N.st='exec';N.wt=0;X.sfx('roar',.9,.5,.1);X.shake(.6);X.banner('Палач Орды');X.talk('Земля дрожит. Через частокол огня идёт Палач Орды.','Ульф: «Эйрик! Его молотом не взять! Уводи их!»');const a0=2.885,z=spawn('brute',a0,34,{hp:40});z.exec=1;z.iron=1;z.T={...z.T,size:z.T.size*1.45};z.g.scale.setScalar(z.T.size);z.sp*=1.45;N.exec=z;for(let i=0;i<5;i++)spawn(i%2?'run':'walk',a0+rnd(-.8,.8),rnd(34,42),{torch:i%2===0})}
 // ---- the blow, seen from two metres
 function blow(){N.st='blow';const z=N.exec,K=kin(),a=K.find(o=>o.nt.k==='asne'),l=K.find(o=>o.nt.k==='liv'),v0=a||l;if(!v0)return loss();const p=v0.g.position,q=z.g.position,an=atan2(p.x-q.x,p.z-q.z),nx=sin(an),nz=cos(an);z.cine=1;z.torch&&(z.torch.visible=false);q.set(p.x-nx*2.5,0,p.z-nz*2.5);q.y=H(q.x,q.z);z.g.rotation.y=an;if(l&&l!==v0){l.g.position.set(p.x+nx*.75-nz*.2,0,p.z+nz*.75+nx*.2);l.g.position.y=H(l.g.position.x,l.g.position.z)}
  const h=hero.position,hd=hypot(h.x-p.x,h.z-p.z);if(hd>6){h.x=p.x+nx*4.4+nz*3.2;h.z=p.z+nz*4.4-nx*3.2;X.push(h,.4);h.y=H(h.x,h.z)}for(const f of foes())if(f!==z&&hypot(f.g.position.x-p.x,f.g.position.z-p.z)<5){f.g.position.x-=nx*6;f.g.position.z-=nz*6}
  // nobody else stands between the eye and them
  men.forEach((o,i)=>{if(!live(o)||o.nt.kin||o.nt.go||dist(o,p.x,p.z)>7)return;const g_=o.g.position,k=5.5+i*.9;g_.set(p.x-nz*k-nx*2,0,p.z+nx*k-nz*2);X.push(g_,.4);g_.y=H(g_.x,g_.z)});
  let t=0,b1=0;const blk=A.black();const cn=A.play({men:[A.me,a,l].filter(Boolean),T:3.4,run(dt){t+=dt;{const m=A.me.g;m.visible=true;m.position.copy(h);m.rotation.y=atan2(q.x-h.x,q.z-h.z);A.me.cp={w:1,ax:[-1.1,-.3],az:[-.2,.2],el:[-.3,-.4],tilt:.3,hx:-.1,jaw:.7};A.anim(A.me,dt);A.noHammer()}const far=1.1+1.5*sm(t/2.6),sd=1.15;const hy=H(p.x,p.z);cam.position.set(p.x+nx*far+nz*sd,hy+.95+.12*t,p.z+nz*far-nx*sd);cam.lookAt(V(q.x+nx*.7,hy+1.75-.25*sm((t-1.4)/.6),q.z+nz*.7));cam.updateMatrixWorld();
    z.hitCd=max(.02,1.02-t*.55);X.pose(z,dt,{x:p.x,z:p.z,king:1});if(a){a.g.rotation.y=an+PI;a.cp=COVER;A.anim(a,dt)}if(l){l.g.rotation.y=an+PI;l.cp=a?CLING:COVER;A.anim(l,dt)}
    if(!b1&&t>1.75){b1=1;X.sfx('hit',.9,.45,.05);X.thud(1,40);X.shake(.9);blk.style.transition='opacity .06s';blk.style.opacity=1;S.hush=1}if(t>3.4){for(const o of[a,l])if(o){o.nt.dead=1;o.cp=FALL;o.fall=2.4;N.bodies.push(o)}z.cine=0;z.hp=0;X.gone(z);cn.end()}},end(){A.stop(cn);loss(blk)}})}
 // ---- silence: the boy on his knees, the wooden dragon in the ash
 function loss(blk=A.black()){if(N.st==='loss')return;N.st='loss';S.hush=1;for(const z of foes()){X.gone(z)}N.exec=null;
  const B=N.bodies.filter(o=>o.nt.kin),b=B[B.length-1]||who('asne')||A.me,p=b.g.position.clone(),h=hero.position;let a=atan2(h.x-p.x,h.z-p.z);const at=r=>[p.x+sin(a)*r,p.z+cos(a)*r];h.set(at(1.35)[0],0,at(1.35)[1]);h.y=H(h.x,h.z);const me=A.me,toy=A.toy();if(toy){const [x,z]=[p.x+sin(a+.7)*.95,p.z+cos(a+.7)*.95];toy.position.set(x,H(x,z)+.06,z);toy.rotation.set(.1,1.1,1.35);toy.visible=true}
  X.talk('Мать и Лив лежат у порога. Звук пропадает. Слышно только сердце.');let t=0;const cn=A.play({men:[me],T:9,run(dt){t+=dt;blk.style.transition='opacity 1.6s';blk.style.opacity=t<.1?1:t>7.8?1:0;me.g.visible=true;me.g.position.copy(h);me.g.rotation.y=a+PI;me.cp=BROKEN;A.anim(me,dt);A.noHammer();
    const e=sm(t/8),r=2.6-1.5*e,ang=a+PI+.75-.5*e,hy=H(p.x,p.z);cam.position.set(h.x+sin(ang)*r,hy+.55+.5*e,h.z+cos(ang)*r);cam.lookAt(V(h.x,hy+.62+.35*e,h.z));cam.updateMatrixWorld();if(random()<dt*14)fx.push({o:X.puff(V(h.x+rnd(-2,2),hy+rnd(1.5,3),h.z+rnd(-2,2)),0x6a625c,rnd(.02,.05),.8),t:rnd(1.6,2.6),s:.02,mat:1,v:V(rnd(-.2,.2),rnd(-.7,-.35),rnd(-.2,.2))});if(t>9)cn.end()},end(){A.stop(cn);blk.style.opacity=0;setTimeout(()=>blk.remove(),1800);S.hush=0;me.cp=null;N.st='flee';N.wt=0;A.lost()}})}
 // ---- every frame
 function people(dt){const F=foes(),h=hero.position,K=kin();for(const o of men){const n=o.nt,p=o.g.position;if(!n||n.dead||n.gone)continue;n.cd-=dt;n.hurt=max(0,(n.hurt||0)-dt);if(n.kx||n.kz){p.x+=n.kx*dt;p.z+=n.kz*dt;n.kx*=1-min(1,dt*5);n.kz*=1-min(1,dt*5)}
   if(n.go){o.tx=door[0];o.tz=door[1];o.fear=1;if(dist(o,...door)<1.5){n.gone=1;o.g.visible=false;X.sfx('door',.2,1,.1)}else A.walk(o,dt,n.sp);continue}
   let f=null,fd=1e9;for(const z of F){const d=dist(o,z.g.position.x,z.g.position.z)-.4*(z.g.scale.x-1);if(d<fd){fd=d;f=z}}
   let tx=p.x,tz=p.z,sp=0;const [mx,mz]=P('home');
   if(n.arm){// the smith and the groom stand and strike
    const post=n.arm===2?[c[0]-3,c[1]+2]:[c[0]+4,c[1]+3];if(f&&fd<11&&(!n.hurt||n.arm===2)){const q=f.g.position,rs=1.15+.4*f.g.scale.x;if(fd>rs){tx=q.x;tz=q.z;sp=n.sp}else{o.g.rotation.y+=wrap(atan2(q.x-p.x,q.z-p.z)-o.g.rotation.y)*min(1,dt*9);if(n.cd<=0){n.cd=n.arm===2?1.35:1.7;n.u=.45;if(n.arm===2)HM.strike(hs,['side','back','over'][n.i=((n.i||0)+1)%3]);n.f=f}}}else if(dist(o,...post)>2){tx=post[0];tz=post[1];sp=2.4}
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
 function step(dt){N.t+=dt;N.wt+=dt;N.vox-=dt;S.clock=Math.floor(S.clock)+.88;/* the night does not end by itself */const h=hero.position;
  RF.forEach((f,i)=>{mk.position.copy(f.p);mk.scale.setScalar(max(.01,f.s*sm((N.t-f.t0)/3)*(1+.1*sin(N.t*7+f.p.x))));mk.updateMatrix();roof.setMatrixAt(i,mk.matrix)});roof.instanceMatrix.needsUpdate=true;
  if((N.lt=(N.lt||0)-dt)<=0){N.lt=.5;N.fires.sort((a,b)=>hypot(a[0]-h.x,a[2]-h.z)-hypot(b[0]-h.x,b[2]-h.z))}L.forEach((l,i)=>{const f=N.fires[i];l.position.lerp(w.set(...f),i||l.intensity<1?1:min(1,dt*2));l.intensity=(24+7*sin(N.t*9+i*2))*sm(N.t/6)});
  for(const f of N.fires)if(random()<dt*4.5)fx.push({o:X.puff(V(f[0]+rnd(-1.5,1.5),f[1]+rnd(0,2),f[2]+rnd(-1.5,1.5)),random()<.4?0xff6a1a:0x1a1412,rnd(.8,2),.7,random()<.4),t:rnd(.8,1.6),s:1.6,mat:1,v:V(rnd(-.5,.5),rnd(2,4),rnd(-.5,.5))});
  if(S.hp<X.maxHp()*.35)S.hp=X.maxHp()*.35;const F=foes();
  for(const z of F)z.keep=12;if(!A.busy())people(dt);
  if(N.st==='run'){if(!F.length&&N.wave>=0&&!N.clear){N.clear=1;N.rest=N.wave<2?8:6;const k=kin();for(const o of men)if(live(o)&&o.nt.hp<99)o.nt.hp=min(o.nt.max,o.nt.hp+3);X.banner(k.length?N.wave<2?'Волна отбита. Мать и Лив живы':'Тишина. Слишком долгая':'Волна отбита');if(k.length>1)X.talk(['Лив выглядывает из-за матери: «Они ушли?»','Асне гладит её по голове и смотрит на холмы: «Рядом со мной, Лив».','На холмах снова загораются факелы. Их больше, чем было.'][N.wave])}
   else if((N.rest-=dt)<=0&&(!F.length||N.wt>(N.wave<0?0:55))){if(N.wave+1<WAVES.length){wave(N.wave+1);N.rest=3;N.clear=0}else executioner()}}
  if(N.st==='exec'){const z=N.exec,k=kin();if(!k.length)loss();else if(z&&!z.dead){const d=min(...k.map(o=>dist(o,z.g.position.x,z.g.position.z)));if(d<2.9||N.wt>40)blow()}else blow()}
  // they come after him while he runs to the cliff
  if(N.st==='flee'&&F.length<5&&N.wt>2){N.wt=0;const a=atan2(h.x-c[0],h.z-c[1])+PI+rnd(-.7,.7),r=rnd(14,20),m=X.foe(random()<.3?'run':'walk',h.x+sin(a)*r,h.z+cos(a)*r,{now:1,keep:12});m.night=1;m.prey=X.prey}
  if(S.hush&&(N.beat=(N.beat||0)-dt)<=0){N.beat=.95;X.beep(52,.18,'sine',.35,.6);setTimeout(()=>X.beep(46,.16,'sine',.28,.6),180)}}
 const w=V();
 return{step,hunt,struck,get st(){return N.st},N,men,kin,
  // the words of the quest: who is alive, how many are left
  text(){if(N.st==='flee'||N.st==='loss')return null;const F=foes().length,k=kin(),nm={asne:'мать',liv:'Лив'};return`<b>${N.st==='exec'||N.st==='blow'?'Палач идёт к ним':'Защити мать и Лив'}</b><span>${k.length?'Живы: '+k.map(o=>nm[o.nt.k]).join(' и '):''}${F?'. Врагов рядом: '+F:''}</span>`},
  at(){const k=kin();if(!k.length)return P('home');const p=k[0].g.position;return[p.x,p.z]},
  // the fires go on, the dead are gone: for the talk at the cliff
  hold(){N.st='warn';for(const z of [...X.zombies])if(z.night)X.gone(z)},
  end(){A.lampsBack();scene.remove(g);for(const z of [...X.zombies])if(z.night)X.gone(z);for(const o of men){const n=o.nt;o.nt=null;o.fear=0;if(n&&LEAVE.includes(n.k))drop(o)}S.taleNight=0;S.hush=0}}}
