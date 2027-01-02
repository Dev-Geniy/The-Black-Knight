// ===== under the cliff: he falls into the old cave, the hounds look for him from the edge, and he crawls through the dark to find
// another way out. Under the highest vault he gets up and limps on, until the bats fall off the rock on him and the floor gives way a little later: from the pit he crawls
// with his hands alone. The air shows the way: dust drifts with it, pale toadstools grow where it moves. On that way sits the black armour
import * as THREE from 'three';
import {zombieModel,foeAnim} from './foes.js';
import {goal} from './goal.js';import {Lamp} from './lamps.js';
import {buildCave,air,floorAt,floorY,NODE,CURVE,HALL,hallOff,creep,eyeAir,groundY,wayNear,wayAhead} from './cave.js';import {N as NARR} from './narr.js';import {PIT} from './cave.js';
import {makeBats} from './batcave.js';import {rise,limp,tumble,stagger,makeHand} from './cavewalk.js';import {bats as batSnd,squeak,bodySnd} from './sound.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},{sin,cos,PI,min,max,hypot,atan2,random,abs}=Math,rnd=(a,b)=>a+random()*(b-a),wrap=a=>atan2(sin(a),cos(a)),mix=(a,b,k)=>a+(b-a)*k;
// where the cave hangs: its last chamber is the hall with the armour
const EYE=new THREE.Vector3(),LOOK=new THREE.Vector3(0,0,1);export const CAVE=V(-2100-HALL[0],620-HALL[2],-2060-HALL[1]);
const LINES={A:['Бледные грибы растут там, где тянет воздухом.'],B:['Тупик. Здесь кто-то уже ждал помощи и не дождался.'],C:['Ледяная вода смывает кровь с его рук.'],E:['Каменные гробы без имён. Одна крышка сдвинута изнутри.'],H:['Сквозь щель видно Сольвик. Он горит.','«Мама. Лив».'],I:['Кости людей и зверей. Все они ползли в одну сторону.'],D:['Здесь воздух стоит. Не сюда.'],L:['Воздух стоит. Надо назад.'],J:['Дальше камень тёсаный. Это строили руки.'],O:['Нога его больше не слушается. Остались руки.'],K:['Голос из темноты: «Хальвдан…»']};
export function makeUnder(X,A){const {S,cam,fx,scene}=X,v=V(),w=V();let Q=null,gen=null,ready=false,LF=99;const DR=V();
 // ---- the rock is made little by little while he still crawls through the yard
 function begin(){if(Q)return;Q=buildCave();Q.g.position.copy(CAVE);Q.g.visible=false;scene.add(Q.g);gen=Q.cut()}
 function work(ms){if(!gen)return true;const t=performance.now();while(performance.now()-t<ms){if(gen.next().done){gen=null;Q.dress();ready=true;return true}}return false}
 function finish(){begin();while(!work(1000));Q.g.visible=true;hallOff(0)}
 function drop(){hallOff(1);if(Q){Q.drop();Q=null}gen=null;ready=false}
 const near=wayNear,ahead=wayAhead;
 // ---- he falls: the edge gives way, it is dark, and he already lies on the bottom and may crawl. The hounds stay above
 function fall(){finish();X.sfx('door',.5,.6,.1);X.sfx('hit',.8,.5,.05);X.thud(1,44);X.shake(.8);A.enter()}
 // round the hole over him: [side, size, height of the voice, comes, goes, how fast her head goes, how wide]. They come, lean over, look for him, bark and leave
 function hounds(){let t=0,prev=0;const pack=[[0,1.35,.8,.8,15,.55,.75],[1.75,1.12,1.12,2.8,12.4,.9,.5],[-1.6,1.24,.92,4.3,13.4,.42,.95],[3.05,1.02,1.32,5.6,11.4,1.15,.6]].map(([k,z,v_,on,off,sp,wd],i)=>{const o=zombieModel('hound',null,false);o.g.scale.multiplyScalar(z);o.g.rotation.order='YXZ';o.g.visible=false;o.floor=1;scene.add(o.g);return Object.assign(o,{k,z,v_,on,off,sp,wd,i,op:0})});
  const watch=(o,dt)=>{const come=sm((t-o.on)/1.1),go=sm((t-o.off)/1.3),r=1.52+.07*o.i+1.9*(1-come)+2.3*go,a=o.k+PI+.05*sin(t*.31+o.i*2);o.g.visible=t>o.on&&go<1;if(!o.g.visible)return;o.g.position.set(CAVE.x+.1+sin(a)*r,CAVE.y+8.55+.05*sin(t*.7+o.i)-.25*(1-come),CAVE.z+cos(a)*r);const lean=1.02-.16*(o.i%2)+.05*sin(t*(.4+.13*o.i)+o.i);o.g.rotation.set(lean*come*(1-.7*go),a+PI+(o.i%2?1:-1)*1.5*go,0);o.op=max(0,o.op-dt*3.2);
   const s=t*o.sp+o.i*1.9,look=o.wd*(sin(s)+.35*sin(s*2.3+1));o.b.look+=(look-o.b.look)*min(1,dt*4);o.b.lookY=.18*sin(s*.7+2)+(o.i===2?.25*max(0,sin(t*1.3)):0);o.b.jaw=.12+.34*sm(o.op);const lk=o.b.look,ly=o.b.lookY,jw=o.b.jaw;foeAnim(o,dt,{});o.b.look=lk;o.b.lookY=ly;o.b.jaw=jw};
  const pan=i=>cl(-sin(pack[i].k+PI)*.8,-.8,.8),bark=(i,k)=>{const o=pack[i];o.op=1;X.sfx('hound',k,o.v_*rnd(.96,1.04),.02,pan(i))},voice=(k,i,v_,r)=>X.sfx(k,v_,r,.05,pan(i));
  const cues=[[.6,()=>X.talk(NARR.fall[1])],[1.2,()=>voice('hsniff',0,.6,.8)],[2.1,()=>bark(0,.8)],[3.5,()=>voice('hgrowl',1,.5,1.15)],[4.2,()=>bark(1,.6)],[5.1,()=>bark(0,.7)],[5.9,()=>bark(2,.75)],[7.4,()=>bark(3,.5)],[8.1,()=>voice('hgrowl',0,.5,.75)],[9.8,()=>voice('hwhine',3,.45,1.2)],[11.5,()=>bark(2,.35)],[12,()=>X.talk(NARR.fall[2],NARR.fall[3])],[13.2,()=>voice('hsniff',0,.35,.8)]];
  return{step(dt){t+=dt;for(const [q,f] of cues)if(prev<q&&t>=q)f();prev=t;for(const o of pack)watch(o,dt);if(t<16.4){Q.sky.position.y=11.6;Q.sky.scale.setScalar(1.9);const l=Q.PL[2];l.lamp=null;l.position.set(.35,7.7,.75);l.color.setHex(0xffb080);l.distance=6;l.intensity=9*(1-sm((t-15)/1.2))}else{this.off();return false}return true},off(){if(Q){Q.sky.position.y=9.05;Q.sky.scale.setScalar(1)}for(const o of pack){scene.remove(o.g);o.own.forEach(m=>m.dispose())}pack.length=0}}}
 // ---- the crawl itself. He lives in the cave's own metres
 function crawl(node='S',hall=null,fresh=0){finish();let pk=fresh?hounds():null;const me=A.me,N=NODE[node]||NODE.S,p=V(N[0]+(node==='S'?.35:0),0,N[1]+(node==='S'?.25:0)),L0=[X.sun.intensity,X.hemi.intensity];p.y=groundY(p.x,p.z,N[2]+.8);const seen={},st=near(p);LF=st.d;let t=0,yaw=2.2,mv=0,camL=2,crT=0,best=st.d,bt=0,node_=node,drip=1,beat=0,wisp=0,ty=0,LN=st.n;
  // ---- what he can do. crawl, up (he gets to his feet), walk, lie (down again), fall (the pit), out (he lies without sense)
  let mode=node==='J'?'walk':'crawl',mt=0,hurt='OKLM'.includes(node)?1:0,run_=0,tired=0,slip=0,slipCd=3,idle=0,c0=0,f0=0,stoop=0,cover=0,up=0,jolt=0,side=1,TH=mode==='walk'?1.4:.62,vy=0,turn=0,wallT=0,ask=0,C0=V(),lowP=0,lowT=mode==='walk'?.5:0,F0=null,bats=null,batS=hurt||mode==='walk'?3:0,bt_=0,sq_=3,lookUp=0,blk=null;const hand=makeHand(),I_=NODE.I,lay=Q.lid;lay.set(!hurt);me.b.cph=0;
  const clear=()=>{let h=.5;while(h<2.3&&air(p.x,p.y+h,p.z)<-.06)h+=.12;return/J/.test(LN)?min(h,1.44):h},high=()=>/^(I|IJ\d*|J|JO\d*)$/.test(LN)||hypot(p.x-I_[0],p.z-I_[1])<4.9,gap=(a,h)=>{for(let d=.25;d<1;d+=.07)if(air(p.x+sin(a)*d,p.y+h,p.z+cos(a)*d)>-.03)return d;return null},stand=()=>{if(mode!=='crawl'||hurt)return;mode='up';mt=0;side=(gap(yaw+1.3,.9)??2)<=(gap(yaw-1.3,.9)??2)?1:-1;X.sfx('breath',.6,.8,.1);X.after(.9,()=>X.sfx('boypain',.45,.85,.1))};
  const dust=(x,z,n,c=0x6a6258,y=.06)=>{for(let i=0;i<n;i++)fx.push({o:X.puff(V(x+rnd(-.12,.12),p.y+y,z+rnd(-.12,.12)).add(CAVE),c,rnd(.05,.13),.45),t:rnd(.4,.9),s:.7,mat:1,v:V(rnd(-.25,.25),rnd(.1,.4),rnd(-.25,.25))})},drops=(x,z,n)=>{for(let i=0;i<n;i++)fx.push({o:X.puff(V(x+rnd(-.1,.1),NODE.C[2]+.22,z+rnd(-.1,.1)).add(CAVE),0xa8c4d4,rnd(.03,.08),.5),t:rnd(.3,.6),s:.4,mat:1,v:V(rnd(-.7,.7),rnd(.5,1.4),rnd(-.7,.7))})};S.dist=2.6;S.camPitch=.32;S.camYaw=st.to!==undefined?atan2(ahead(st,3).p[0]-p.x,ahead(st,3).p[2]-p.z):0;yaw=S.camYaw;
  const vg=document.createElement('div');vg.id='taleVig';vg.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:40;background:radial-gradient(ellipse at center,transparent 38%,#000 104%);opacity:.3';document.body.appendChild(vg);
  goal('Найди выход',{now:1});me.floor=1;
  // ---- three shafts stand in his back: in the narrowest place they catch on the vault. And a stub of a candle that somebody did not need any more
  A.stab('GHIJKLMO'.includes(node)?.4:1);const NP=CURVE.FG[6],BX=NODE.B,cup=new THREE.Group(),lamp=new Lamp(0xffb060,0,8,1.7);let stuck='GHIJKLMO'.includes(node)?3:0,pain=0,lit=!!S.candle,al=0;
  {const b=new THREE.Mesh(new THREE.CylinderGeometry(.1,.07,.05,12),new THREE.MeshStandardMaterial({color:0x6a4a34,roughness:.9})),w_=new THREE.Mesh(new THREE.CylinderGeometry(.03,.036,.09,9),new THREE.MeshStandardMaterial({color:0xd8cca8,roughness:.6})),f=new THREE.Mesh(new THREE.ConeGeometry(.018,.08,7),new THREE.MeshBasicMaterial({color:0xffc060}));b.position.y=.025;w_.position.y=.085;f.position.y=.17;f.visible=lit;cup.add(b,w_,f);lamp.position.y=.35;cup.add(lamp);cup.f=f;cup.position.set(BX[0]+.7,groundY(BX[0]+.7,BX[1]+.5,BX[2]+.5),BX[1]+.5);Q.g.add(cup)}
  let wallAsk=0,climb=node==='O'?1:0;const shove=()=>{if(stuck===1){stuck=2;pain=.7;X.shake(.45);X.sfx('boypain',.7,1,.05);X.sfx('creak',.6,.7,.1);for(let i=0;i<14;i++)fx.push({o:X.puff(V(p.x+rnd(-.5,.5),p.y+rnd(.7,1),p.z+rnd(-.5,.5)).add(CAVE),0x6a6258,rnd(.06,.2),.6),t:rnd(.5,1.1),s:.6,mat:1,v:V(rnd(-.3,.3),rnd(-1.6,-.4),rnd(-.3,.3))});X.banner('Не пускает. Древки надо обломать')}else if(stuck===2){stuck=3;pain=1.1;X.shake(.6);X.sfx('crack',.9,1.1,.05)||X.sfx('st_wood',1,.7,.1);X.sfx('boypain',.9,.9,.05);A.stab(.4);X.after(1.2,()=>X.talk('Древки остались в камне, наконечники в нём. Он ползёт дальше.'))}};me.g.rotation.set(0,yaw,0);me.g.rotation.order='YXZ';const dir=V();
  const hero=()=>X.hero.position,cn=A.play({men:[me],T:1e9,free:1,get pos(){return p},get node(){return node_},get mode(){return mode},get bats(){return bats},aim:()=>hypot(p.x-HALL[0],p.z-HALL[1])<8.4?V(HALL[0]-p.x,0,HALL[1]-5.2-p.z):DR,near(){if(stuck===1||stuck===2)return{x:hero().x,z:hero().z,r:9,t:stuck===1?'Рвануться вперёд':'Обломать древки',go:shove};if(ask>0&&mode==='crawl')return{x:hero().x,z:hero().z,r:9,t:'Встать',go:stand};if(!lit&&hypot(p.x-BX[0],p.z-BX[1])<2.1)return{x:hero().x,z:hero().z,r:9,t:'Зажечь огарок свечи',go(){lit=true;S.candle=1;cup.f.visible=true;X.sfx('spark',.6,1,.1);X.talk('Огарок ещё горит. Он толкает плошку перед собой.')}};return null},run(dt){X.world(false);X.sun.intensity=0;X.hemi.intensity=.12+(batS===1?.75*sm((bt_-1)/.8)*(1-sm((bt_-6.8)/1.6)):0);scene.fog.color.setRGB(.006,.008,.013);scene.fog.near=4.5;scene.fog.far=24;A.noHammer();me.g.visible=true;const live=X.ready();pain=max(0,pain-dt);if(!live)dt=0;t+=dt;
    const k=X.stick(),len=min(1,hypot(k.x,k.y)),inW=hypot(p.x-NODE.C[0],p.z-NODE.C[1])<4.4;
    if(!stuck&&hypot(p.x-NP[0],p.z-NP[2])<.75){stuck=1;X.banner('Древки копий застряли в своде');X.sfx('creak',.5,.9,.1);X.shake(.2)}
    mt+=dt;const hc=clear();stoop+=(cl((1.92-hc)/.55)-stoop)*min(1,dt*3);const head=-ty,can=live&&stuck!==1&&stuck!==2&&pain<=0&&(mode==='crawl'||mode==='walk')&&!(batS===1&&bt_>.55&&bt_<2.7);let sp=0;
    if(len>.15&&can){const d=S.camYaw+atan2(-k.x,-k.y),tr=wrap(d-yaw),wk=mode==='walk',q=tr*min(1,dt*(wk?3.6:(abs(tr)>1.6?2.2:3)*(hurt?.75:1)));yaw+=q;turn=cl(tr*1.2,-1,1);const cs=max(.25,cos(min(1.5,abs(tr))));
     if(wk){const u=(me.b.ph+.5)%1;/* long on the good leg, short on the bad one */sp=1.28*(u<.62?.62:1.3)*(1-.25*stoop)*(1-.6*cover)*len*cs}
     else{/* he goes as the arms pull: fast while they pull, slow while they reach out */const c=me.b.cph||0,hv=hurt?1:cl(head*2.4)*.7,pl=(.5-.5*cos(c*4*PI-.6))*(1-hv)+(c<.6?sin(PI*c/.6):0)*hv*1.25;sp=(hurt?1.16:inW?1.14:1.42)*(.5+1.1*pl)*(1-.5*cl(head*1.5))*(tired>0?.4:1)*len*cs;
      // on a steep place the fingers lose their hold, and he slides back a little
      if(head>.2&&(slipCd-=dt)<=0){slipCd=rnd(3.4,6.5);slip=.55;X.sfx('crawl',.7,.7,.05);X.sfx('boypain',.35,1.1,.1);for(let i=0;i<3;i++)X.after(i*.13,()=>X.sfx('chip',.3,rnd(.7,1.2),.02));dust(p.x+sin(yaw)*.4,p.z+cos(yaw)*.4,6)}}
     if(slip>0){slip-=dt;creep(p,yaw+PI,.55*dt);sp=0}else creep(p,yaw,sp*dt);mv=.3;idle=0;run_+=dt*(1+head*1.5+hurt*.5)}
    else{mv=max(0,mv-dt);turn*=1-min(1,dt*5);idle+=dt;run_=max(0,run_-dt*2.5);slip=max(0,slip-dt)}
    // out of breath: for a second the forehead lies on the stone
    if(mode==='crawl'&&run_>(hurt?8:12)){run_=0;tired=1.5;X.sfx('breath',.75,.85,.1)}tired=max(0,tired-dt);
    if(mode!=='fall')p.y+=(groundY(p.x,p.z,p.y+.6)-p.y)*min(1,dt*9);
    // the body follows the slope of the floor
    const f1=groundY(p.x+sin(yaw)*.6,p.z+cos(yaw)*.6,p.y+.6),f2=groundY(p.x-sin(yaw)*.7,p.z-cos(yaw)*.7,p.y+.6),lying=mode==='crawl'||mode==='out',tl=cl(atan2(f2-f1,1.3),-.6,.6);ty+=((lying?tl:0)-ty)*min(1,dt*5);body(dt,inW);me.g.position.copy(CAVE).add(p);me.g.rotation.set(ty,yaw,0);foeAnim(me,dt||.001,{});A.thorn();beats(dt,inW);
    if(Q.lid)lay.step(dt);batStep(dt);
    if(lit){al+=(1-al)*min(1,dt*2);const fx_=p.x+sin(yaw)*.95,fz_=p.z+cos(yaw)*.95,o=air(fx_,p.y+.3,fz_)<-.05?[fx_,fz_]:[p.x+sin(yaw+.9)*.5,p.z+cos(yaw+.9)*.5],q=cup.position;q.x+=(o[0]-q.x)*min(1,dt*5);q.z+=(o[1]-q.z)*min(1,dt*5);q.y=groundY(q.x,q.z,p.y+.6);lamp.intensity=al*(5.2+.5*sin(t*11)+.4*sin(t*23));cup.f.scale.set(1,1+.16*sin(t*13),1);scene.fog.far=24+8*al}
    // where the air goes, and how far it is still
    const n=near(p),to=ahead(n,2);LN=n.n;pitStep(dt);dir.set(to.p[0]-p.x,0,to.p[2]-p.z).normalize();DR.copy(dir);LF=n.d;Q.step(dt,p,dir);if(pk&&dt&&!pk.step(dt))pk=null;if(n.d<best-1.5){best=n.d;bt=0}else bt+=mv>0?dt:dt*.4;
    if(n.n.length===1&&hypot(n.p[0]-p.x,n.p[2]-p.z)<2.2&&n.n!==node_){node_=n.n;if(!'MN'.includes(n.n)){S.cave=n.n;S.tale0=14;X.save()}if(!seen[n.n]){seen[n.n]=1;if(LINES[n.n])X.talk(...LINES[n.n]);/* the air does not move here: it is felt at once which way is back */if(n.n==='K'&&climb){climb=0;goal('Найди выход',{now:1})}if('BDEHL'.includes(n.n)&&n.n!==node)X.after(5,()=>{wisp=6;X.sfx('wraith',.14,.5,.2)})}}
    if(hypot(p.x-HALL[0],p.z-HALL[1])<8.6)bt=0;if(bt>30){bt=8;wisp=5;X.sfx('wraith',.16,.5,.2);X.banner(mode==='walk'?'Сквозняк шевелит пыль. Иди за ним':'Сквозняк шевелит пыль. Ползи за ним')}
    if(wisp>0){wisp-=dt;if(random()<dt*16){const q=ahead(n,random()*3|0).p,o=V(q[0]+rnd(-.3,.3),q[1]+rnd(.3,.9),q[2]+rnd(-.3,.3)).add(CAVE);fx.push({o:X.puff(o,0x9fd8e0,rnd(.05,.12),.7,true),t:rnd(1,1.8),s:.1,mat:1,v:dir.clone().multiplyScalar(rnd(.7,1.3))})}}
    // the sounds of the place
    if((drip-=dt)<=0){drip=rnd(1.4,4.5);X.sfx('drop',inW||node_==='C'?.6:.35,1,.1)||X.beep(rnd(900,1500),.05,'sine',.03,.5)}
    const E=cl(n.d/62,.1,1);if((beat-=dt)<=0){beat=batS===1&&bt_>0?.42:.75+.9*E;X.sfx('heart',.8*(1.15-E),1,.1)||X.beep(50,.16,'sine',.2*(1.15-E),.6);if(random()<.4)X.sfx('breath',.45,1,1.6)}vg.style.opacity=cl(.95-E*.8+.12*hurt+.25*sm(tired)*(.6+.4*sin(t*5)),.2,.92);
    // ---- the hall: he passes the armour on his way to the light. A few steps before it his strength is gone
    const hx=p.x-HALL[0],hz=p.z-HALL[1],hr=hypot(hx,hz);if(hr<8.6&&!seen.M){seen.M=1;S.cave='K';X.save();X.sfx('chain',.35,.6,.1);X.talk(NARR.hall[0],'Голос: «Ты пришёл».');goal('Доползи до трона',{now:1})}
    if(hall&&hr<14)hall.idle(dt);if(hall)hall.show(n.d<22);if(hr<7.4&&!seen.M2){seen.M2=1;X.talk(NARR.hall[1])}
    // the way out lies behind the seat, but he has no strength left for it; the armour is nearer
    if(hr<7.4&&hx>2.4&&hz<-2.2&&hr>4.7){p.x-=sin(yaw)*1.4*len*dt;p.z-=cos(yaw)*1.4*len*dt;if(!seen.X){seen.X=1;X.banner('До выхода не хватит сил. Трон ближе')}}
    if(hr<8.6){const e=sm((8.6-hr)/3.5);Q.PL.forEach((l,i)=>{l.lamp=null;l.position.set(HALL[0]+[2.2,-1.9,.6][i],HALL[2]+[3.6,1.5,.5][i],HALL[1]+[-6,-3.2,-3.6][i]);l.color.setHex([0x8fa6ff,0xff3a18,0xff6a30][i]);l.distance=9;l.intensity=[26,11+3*sin(t*2.4),2][i]*e})}
    if(hypot(hx,hz+5.2)<3.05&&mode==='crawl'){cn.end();return}
    // the camera behind and above him; rock in the way brings it closer
    const sh=S.shake*S.shake*.4;{const T=w.copy(p);T.x+=sin(yaw)*.25;T.z+=cos(yaw)*.25;{const to=mode==='walk'?1.42-.42*stoop-.35*cover:mode==='up'?mix(.62,1.4,sm(mt/2.6)):mode==='fall'?.9:.62;TH+=(to-TH)*min(1,dt*4)}{/* under a low vault the eye stoops with him */let q=0;if(mode!=='crawl'&&mode!=='out')while(q<.75&&eyeAir(T.x,T.y+TH-q,T.z)>-.3)q+=.07;lowT+=(q-lowT)*min(1,dt*7)}T.y+=TH-lowT;/* his pulls and his limp are felt in the camera */T.y+=mv>0?mode==='walk'?-.03*max(0,sin(((me.b.ph+.5)%1)/.62*PI)):.018*sin((me.b.cph||0)*4*PI):0;if(lookUp>0){const q=sm(lookUp);S.camPitch+=(-.62-S.camPitch)*min(1,dt*3.2*q)}const pt=cl(S.camPitch,mode==='walk'?-.75:-.25,1.15),d=v.set(sin(S.camYaw)*cos(pt),-sin(pt),cos(S.camYaw)*cos(pt)),want=cl(S.dist+(mode==='walk'?.35:0),1.4,3.6),free_=a=>{d.set(sin(S.camYaw)*cos(a),-sin(a),cos(S.camYaw)*cos(a));let l=.35;while(l<want){const q=eyeAir(T.x-d.x*l,T.y-d.y*l,T.z-d.z*l);if(q>-.16)break;l+=max(.06,min(.3,-q*.6))}return min(l,want)};
     // on his feet under a low vault: where the eye has no room above him it goes down behind his back
     let l=free_(pt),a_=pt;if((mode==='walk'||mode==='up'||mode==='fall')&&l<min(want,1.9)&&lookUp<=0)for(const q of[pt*.6,pt*.3,.02,-.12]){const m=free_(q);if(m>l+.1){l=m;a_=q}if(l>=min(want,1.9))break}
     lowP+=(a_-pt-lowP)*min(1,dt*6);if(abs(lowP)>.01)l=min(l+.05,free_(pt+lowP));else free_(pt);camL=l<camL?l:camL+(l-camL)*min(1,dt*2.5);const c=cam.position;
     if(mode==='fall'&&C0.lengthSq()){/* from the moment the slab shakes the eye stays over the hole and looks after him */if(!F0)F0=C0.clone();c.copy(F0);c.y-=.5*max(0,mt)**2;T.copy(p);T.y+=.7}else{F0=null;c.copy(T).addScaledVector(d,-camL).add(CAVE);if(camL>1.1)C0.copy(c)}c.x+=rnd(-sh,sh);c.y+=rnd(-sh,sh);cam.lookAt(T.add(CAVE));me.g.visible=camL>.55||mode==='fall';if(!me.g.visible)A.thorn()}
    cam.updateMatrixWorld();EYE.copy(cam.position);cam.getWorldDirection(LOOK)},off(){vg.remove();if(bats){bats.drop();bats=null}if(blk){blk.remove();blk=null}A.stab(0);Q&&Q.g.remove(cup);cup.traverse(o=>{if(o.geometry){o.geometry.dispose();o.material.dispose()}});if(pk){pk.off();pk=null}X.world(true);[X.sun.intensity,X.hemi.intensity]=L0;me.g.rotation.set(0,yaw,0);me.floor=0},end(){A.stop(cn);cn.off();A.done()}});
  // ---- what his body does in every state
  function body(dt,inW){const r=-air(p.x,p.y+.32,p.z,.25);jolt=max(0,jolt-dt*1.6);
   if(mode==='up'){const k=mt/2.7;me.cp=rise(cl(k),side,t);if(k>=1){mode='walk';mt=0;X.banner('Он стоит. Нога почти не держит')}}
   else if(mode==='walk'){if(!high()||hc_()<1.3){mode='lie';mt=0;return body(dt,inW)}
    // the nearer wall is the one he holds on to; in the open the hand feels the air
    if((wallT-=dt)<=0){wallT=.8;const R=gap(yaw+1.3,1.1),L=gap(yaw-1.3,1.1);if((side>0?R:L)===null&&(side>0?L:R)!==null)side=-side}
    me.cp=limp({ph:me.b.ph||0,go:me.b.go||0,stoop,side,hand:hand.step(dt,p,yaw,side,1.2-.3*stoop,gap),cover,up,jolt,t})}
   else if(mode==='lie'){const k=1-mt/1.3;me.cp=rise(cl(k*.62),side,t);if(k<=0){mode='crawl';mt=0}}
   else if(mode==='fall')me.cp=mt<0?stagger(t):tumble(cl(mt/.7),t);
   else if(mode==='out')me.cp={prone:{u:0,heave:1}};
   else me.cp={prone:{u:mv>0&&slip<=0?1:slip>0?1:0,heave:hurt?1:cl(-ty*2.4)*.7,turn,sq:cl((.52-r)/.22),wet:inW?1:0,feel:lit?.25:.9,slip:slip>0?1:0,look:idle>.5&&idle<11&&tired<=0?1:0,tired:max(cl(tired),hurt*.45),lg:.45}}}
  function hc_(){return clear()}
  // ---- hands and feet touch the rock: each touch is heard and leaves dust or drops
  function beats(dt,inW){if(!dt)return;if(mode==='crawl'&&mv>0){const c=me.b.cph||0,hv=hurt||-ty>.3,hit=(a)=>c0<a&&c>=a||c0>c&&(a>c0||a<=c);for(const i of hv?[2]:[0,1]){if(!hit(i===1?.5:.02))continue;const q=i===2?0:i?1:-1,x=p.x+sin(yaw)*.75+cos(yaw)*q*.24,z=p.z+cos(yaw)*.75-sin(yaw)*q*.24;if(inW){X.sfx('wade',.4,rnd(.9,1.25),.05);drops(x,z,5)}else{X.sfx('crawl',hv?.65:.48,rnd(.88,1.12)*(hv?.85:1),.08);dust(x,z,hv?4:2);if(random()<.22)X.after(.18,()=>X.sfx('chip',.16,rnd(1.1,1.7),.02));if(hv&&random()<.45)X.sfx('breath',.4,1.15,.5)}}c0=c}
   if(mode==='walk'&&mv>0){const f=me.b.ph||0;if(f<f0){X.sfx('st_stone',.34,.9,.05)}if(f0<.5&&f>=.5){X.sfx('st_stone',.2,.8,.05);X.after(.3,()=>X.sfx('crawl',.3,1.25,.05));dust(p.x-sin(yaw)*.2,p.z-cos(yaw)*.2,2)}f0=f}}
  // ---- the big cave: he gets up there, sees what hangs over him, and it falls on him
  function batStep(dt){const d=hypot(p.x-I_[0],p.z-I_[1]);if(!bats&&batS<3&&n_()){bats=makeBats({air},Q.g,I_,[28.3,3.75,-24.2],X.phone||X.lite&&X.lite())}
   ask=max(0,ask-dt);if(batS===0&&mode==='crawl'&&stuck===3&&d<4.2&&!S.talkOn){if(!wallAsk){wallAsk=1;ask=5;X.banner('Свод высоко. Здесь можно встать')}else if(ask<=0)stand()}
   if(!bats)return;if(batS<1&&(sq_-=dt)<=0&&d<9){sq_=rnd(1.6,4);squeak(.16*cl(1.3-d/9));if(random()<.4)X.sfx('drop',.2,1.3,.1)}
   if(batS===0&&mode==='walk'&&(d<1.9||mt>5.5||d>5.2)){batS=1;bt_=0;squeak(.5);X.sfx('breath',.7,1.3,.1)}
   if(batS===1){const q=bt_;bt_+=dt;const at=a=>q<a&&bt_>=a;
    // a squeak over his head. He looks up, and the vault is alive
    up=sm(bt_/.5)*(1-sm((bt_-1.5)/.25))+.7*sm((bt_-7.2)/.8)*(1-sm((bt_-9)/.8));lookUp=bt_<1.9?cl(bt_*2):0;
    if(at(.7)){bodySnd('air',.3);squeak(.7)}if(at(1.25)){jolt=1;X.shake(.35);X.sfx('boypain',.7,1.25,.05);X.sfx('heart',1,1.2,.1);bats.burst(p);batSnd(.62,6.6);X.sfx('wing',.7,1.2,.05)}if(at(2.2))X.sfx('wing',.6,1.4,.05);if(at(3))X.sfx('wing',.5,.9,.05);
    if(bt_>1.25&&bt_<1.75)creep(p,yaw+PI,1.1*dt);cover=sm((bt_-1.45)/.35)*(1-sm((bt_-6.6)/1.1));
    if(bt_>1.4&&bt_<6.5){if(bats.near>2&&random()<dt*5)X.shake(.1);if(random()<dt*14)dust(p.x+rnd(-1.6,1.6),p.z+rnd(-1.6,1.6),1,0x3a3430,rnd(.6,2.2))}
    if(at(8.4)){X.talk('Летучие мыши ушли в щель под сводом. Там ночь и воздух.')}if(bt_>9.8){batS=2;cover=up=lookUp=0;S.cave='I'}}
   /* the eye as it was drawn last: at this moment the camera may still stand where the game has put it */w.copy(EYE).sub(CAVE);const go=bats.step(dt,w,LOOK,cl(1.5-d/5)*(batS===1?1:.7));
   // their wings nearly blow the candle out
   if(batS===1&&bt_>1.5&&bt_<6.5)al=max(.25,al-dt*(1.5+2.5*random()));if(!go){bats.drop();bats=null}}
  function n_(){return/^(I|GI[4-9]|GI1\d|IJ[1-4])$/.test(LN)}
  // ---- the slabs over the pit hold until he stands on them
  function pitStep(dt){const r=hypot(p.x-PIT[0],p.z-PIT[1]);if(!hurt&&mode!=='fall'&&r<.95&&p.y>PIT[3]-.6){mode='fall';mt=-.62;hurt=1;seen.O=1;cover=up=0;X.sfx('crack',.9,.8,.05)||X.sfx('rockfall',.5,1.3,.05);X.sfx('creak',.5,.6,.05);X.shake(.3);X.banner('Плита уходит из-под ног')}
   if(mode!=='fall'&&mode!=='out')return;
   if(mode==='fall'){if(mt<0){lay.shake(cl(1+mt/.62));p.x+=rnd(-.01,.01);if(random()<dt*30)dust(p.x+rnd(-.9,.9),p.z+rnd(-.9,.9),1)}
    else{if(!vy){vy=.6;lay.fall();X.sfx('rockfall',.9,1,.05);X.sfx('boypain',.9,1.15,.05);X.shake(.4)}vy+=9.8*dt;p.y-=vy*dt;p.x+=(PIT[0]-p.x)*min(1,dt*3);p.z+=(PIT[1]-p.z)*min(1,dt*3);const g=NODE.O[2]+.02;
     if(p.y<=g){p.y=g;mode='out';mt=0;mv=0;X.shake(1);bodySnd('heavy',.9);bodySnd('bone',.9);X.sfx('fallbody',.9,.8,.05);X.thud(1,40);dust(p.x,p.z,18,0x7a7268,.2);blk=A.black();blk.style.transition='opacity .07s';void blk.offsetWidth;blk.style.opacity=1;S.cave='O';S.tale0=14;X.save()}}}
   else{/* dark; the heart; then the pit, blue with toadstools, and he under it */const q=mt-dt,at=a=>q<a&&mt>=a;if(at(.5)){const o=ahead(near(p),4).p;yaw=atan2(o[0]-p.x,o[2]-p.z);S.camYaw=yaw+.5;S.camPitch=.5;best=1e9}if(at(1.1))X.sfx('chip',.35,.8,.05);if(at(2.3)&&blk){blk.style.transition='opacity 1.9s';blk.style.opacity=0;X.sfx('breath',.8,.7,.1)}if(at(3.6)){X.sfx('boypain',.6,.75,.1)}if(mt>4.6){mode='crawl';mt=0;idle=.4;if(blk){blk.remove();blk=null}goal('Выберись из ямы',{now:1});X.talk(...LINES.O);climb=1}}}
  return cn}
 return{begin,work,finish,drop,fall,crawl,get Q(){return Q},dir:()=>DR,left:()=>LF}}
