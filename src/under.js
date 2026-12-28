// ===== under the cliff: he falls into the old cave, the hounds look for him from the edge, and he crawls through the dark to find
// another way out. The air shows the way: dust drifts with it, pale toadstools grow where it moves. On that way sits the black armour
import * as THREE from 'three';
import {zombieModel,foeAnim} from './foes.js';
import {goal} from './goal.js';
import {buildCave,air,floorAt,floorY,NODE,CURVE,HALL,hallOff,creep,eyeAir,groundY,wayNear,wayAhead} from './cave.js';import {N as NARR} from './narr.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},{sin,cos,PI,min,max,hypot,atan2,random,abs}=Math,rnd=(a,b)=>a+random()*(b-a),wrap=a=>atan2(sin(a),cos(a));
// where the cave hangs: its last chamber is the hall with the armour
export const CAVE=V(-2100-HALL[0],620-HALL[2],-2060-HALL[1]);
const LINES={A:['Бледные грибы растут там, где тянет воздухом.'],B:['Тупик. Здесь кто-то уже ждал помощи и не дождался.'],C:['Ледяная вода смывает кровь с его рук.'],E:['Каменные гробы без имён. Одна крышка сдвинута изнутри.'],H:['Сквозь щель видно Сольвик. Он горит.','«Мама. Лив».'],I:['Кости людей и зверей. Все они ползли в одну сторону.'],D:['Здесь воздух стоит. Не сюда.'],L:['Воздух стоит. Надо назад.'],J:['Дальше камень тёсаный. Это строили руки.'],K:['Голос из темноты: «Хальвдан…»']};
export function makeUnder(X,A){const {S,cam,fx,scene}=X,v=V(),w=V();let Q=null,gen=null,ready=false,LF=0;const DR=V();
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
 function crawl(node='S',hall=null,fresh=0){finish();let pk=fresh?hounds():null;const me=A.me,N=NODE[node]||NODE.S,p=V(N[0]+(node==='S'?.35:0),0,N[1]+(node==='S'?.25:0)),L0=[X.sun.intensity,X.hemi.intensity];p.y=groundY(p.x,p.z,N[2]+.8);const seen={},st=near(p);let t=0,yaw=2.2,mv=0,camL=2,crT=0,best=st.d,bt=0,node_=node,drip=1,beat=0,wisp=0,ty=0;S.dist=2.6;S.camPitch=.32;S.camYaw=st.to!==undefined?atan2(ahead(st,3).p[0]-p.x,ahead(st,3).p[2]-p.z):0;yaw=S.camYaw;
  const vg=document.createElement('div');vg.id='taleVig';vg.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:40;background:radial-gradient(ellipse at center,transparent 38%,#000 104%);opacity:.3';document.body.appendChild(vg);
  goal('Найди выход',{now:1});me.floor=1;me.g.rotation.set(0,yaw,0);me.g.rotation.order='YXZ';const dir=V(),up=V(0,1,0);
  const cn=A.play({men:[me],T:1e9,free:1,get pos(){return p},get node(){return node_},run(dt){X.world(false);X.sun.intensity=0;X.hemi.intensity=.12;scene.fog.color.setRGB(.006,.008,.013);scene.fog.near=4.5;scene.fog.far=24;A.noHammer();me.g.visible=true;const live=X.ready();if(!live)dt=0;t+=dt;
    const k=X.stick(),len=min(1,hypot(k.x,k.y)),inW=hypot(p.x-NODE.C[0],p.z-NODE.C[1])<4.4;
    if(len>.15&&live){const d=S.camYaw+atan2(-k.x,-k.y),tr=wrap(d-yaw);yaw+=tr*min(1,dt*(abs(tr)>1.6?2.2:3));const sp=(inW?1.05:1.3)*len*max(.25,cos(min(1.5,abs(tr))));creep(p,yaw,sp*dt);mv=.3}else mv=max(0,mv-dt);
    p.y+=(groundY(p.x,p.z,p.y+.6)-p.y)*min(1,dt*9);
    // the body follows the slope of the floor
    const f1=groundY(p.x+sin(yaw)*.6,p.z+cos(yaw)*.6,p.y+.6),f2=groundY(p.x-sin(yaw)*.7,p.z-cos(yaw)*.7,p.y+.6),tl=cl(atan2(f2-f1,1.3),-.5,.5);ty+=(tl-ty)*min(1,dt*5);me.g.position.copy(CAVE).add(p);me.g.rotation.set(ty,yaw,0);me.cp={prone:{u:mv>0?1:0}};foeAnim(me,dt||.001,{});
    // where the air goes, and how far it is still
    const n=near(p),to=ahead(n,2);dir.set(to.p[0]-p.x,0,to.p[2]-p.z).normalize();DR.copy(dir);LF=n.d;Q.step(dt,p,dir);if(pk&&dt&&!pk.step(dt))pk=null;if(n.d<best-1.5){best=n.d;bt=0}else bt+=mv>0?dt:dt*.4;
    if(n.n.length===1&&hypot(n.p[0]-p.x,n.p[2]-p.z)<2.2&&n.n!==node_){node_=n.n;if(!'MN'.includes(n.n)){S.cave=n.n;S.tale0=14;X.save()}if(!seen[n.n]){seen[n.n]=1;if(LINES[n.n])X.talk(...LINES[n.n])}}
    if(bt>55){bt=20;wisp=5;X.sfx('wraith',.16,.5,.2);X.banner('Сквозняк шевелит пыль. Ползи за ним')}
    if(wisp>0){wisp-=dt;if(random()<dt*16){const q=ahead(n,random()*3|0).p,o=V(q[0]+rnd(-.3,.3),q[1]+rnd(.3,.9),q[2]+rnd(-.3,.3)).add(CAVE);fx.push({o:X.puff(o,0x9fd8e0,rnd(.05,.12),.7,true),t:rnd(1,1.8),s:.1,mat:1,v:dir.clone().multiplyScalar(rnd(.7,1.3))})}}
    // the sounds of the place
    if((drip-=dt)<=0){drip=rnd(1.4,4.5);X.sfx('drop',inW||node_==='C'?.6:.35,1,.1)||X.beep(rnd(900,1500),.05,'sine',.03,.5)}if(!inW&&mv>0&&(crT-=dt)<=0){crT=rnd(.6,.9);X.sfx('crawl',.5,1,.2)}if(inW&&mv>0&&random()<dt*2.2){X.sfx('wade',.4,rnd(.9,1.2),.1);for(let i=0;i<4;i++)fx.push({o:X.puff(V(p.x+rnd(-.4,.4),NODE.C[2]+.22,p.z+rnd(-.4,.4)).add(CAVE),0xa8c4d4,rnd(.04,.1),.5),t:rnd(.3,.6),s:.4,mat:1,v:V(rnd(-.6,.6),rnd(.4,1.2),rnd(-.6,.6))})}
    const E=cl(n.d/62,.1,1);if((beat-=dt)<=0){beat=.75+.9*E;X.sfx('heart',.8*(1.15-E),1,.1)||X.beep(50,.16,'sine',.2*(1.15-E),.6);if(random()<.4)X.sfx('breath',.45,1,1.6)}vg.style.opacity=cl(.95-E*.8,.2,.85);
    // ---- the hall: he passes the armour on his way to the light. A few steps before it his strength is gone
    const hx=p.x-HALL[0],hz=p.z-HALL[1],hr=hypot(hx,hz);if(hr<8.6&&!seen.M){seen.M=1;S.cave='K';X.save();X.sfx('chain',.35,.6,.1);X.talk(NARR.hall[0],'Голос: «Ты пришёл».');goal('Доползи до трона',{now:1})}
    if(hall&&hr<14)hall.idle(dt);if(hall)hall.show(n.d<22);if(hr<7.4&&!seen.M2){seen.M2=1;X.talk(NARR.hall[1])}
    // the way out lies behind the seat, but he has no strength left for it; the armour is nearer
    if(hr<7.4&&hx>2.4&&hz<-2.2&&hr>4.7){p.x-=sin(yaw)*1.4*len*dt;p.z-=cos(yaw)*1.4*len*dt;if(!seen.X){seen.X=1;X.banner('До выхода не хватит сил. Трон ближе')}}
    if(hr<8.6){const e=sm((8.6-hr)/3.5);Q.PL.forEach((l,i)=>{l.lamp=null;l.position.set(HALL[0]+[2.2,-1.9,.6][i],HALL[2]+[3.6,1.5,.5][i],HALL[1]+[-6,-3.2,-3.6][i]);l.color.setHex([0x8fa6ff,0xff3a18,0xff6a30][i]);l.distance=9;l.intensity=[26,11+3*sin(t*2.4),2][i]*e})}
    if(hypot(hx,hz+5.2)<3.05){cn.end();return}
    // the camera behind and above him; rock in the way brings it closer
    const sh=S.shake*S.shake*.4;{const T=w.copy(p);T.x+=sin(yaw)*.25;T.z+=cos(yaw)*.25;T.y+=.62;const pt=cl(S.camPitch,-.25,1.15),d=v.set(sin(S.camYaw)*cos(pt),-sin(pt),cos(S.camYaw)*cos(pt)),want=cl(S.dist,1.4,3.2);let l=.35;while(l<want){const q=eyeAir(T.x-d.x*l,T.y-d.y*l,T.z-d.z*l);if(q>-.16)break;l+=max(.06,min(.3,-q*.6))}l=min(l,want);camL=l<camL?l:camL+(l-camL)*min(1,dt*2.5);const c=cam.position.copy(T).addScaledVector(d,-camL).add(CAVE);c.x+=rnd(-sh,sh);c.y+=rnd(-sh,sh);cam.lookAt(T.add(CAVE));me.g.visible=camL>.7}
    cam.updateMatrixWorld()},off(){vg.remove();if(pk){pk.off();pk=null}X.world(true);[X.sun.intensity,X.hemi.intensity]=L0;me.g.rotation.set(0,yaw,0);me.floor=0},end(){A.stop(cn);cn.off();A.done()}});return cn}
 return{begin,work,finish,drop,fall,crawl,get Q(){return Q},dir:()=>DR,left:()=>LF}}
