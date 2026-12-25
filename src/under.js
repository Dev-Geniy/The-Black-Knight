// ===== under the cliff: he falls into the old cave, the hound barks at him from the edge, and he crawls through the dark to find
// another way out. The air shows the way: dust drifts with it, pale toadstools grow where it moves. On that way sits the black armour
import * as THREE from 'three';
import {zombieModel,foeAnim} from './foes.js';
import {buildCave,air,floorAt,floorY,NODE,CURVE,HALL,hallOff,creep,groundY,wayNear,wayAhead} from './cave.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},{sin,cos,PI,min,max,hypot,atan2,random,abs}=Math,rnd=(a,b)=>a+random()*(b-a),wrap=a=>atan2(sin(a),cos(a));
// where the cave hangs: its last chamber is the hall with the armour
export const CAVE=V(-2100-HALL[0],620-HALL[2],-2060-HALL[1]);
const LINES={A:['Из темноты тянет холодом. Где воздух движется, там и выход.','Бледные грибы растут как раз там, где он проходит.'],B:['Тупик. Здесь кто-то уже ждал помощи и не дождался.'],C:['Ледяная вода смывает кровь с его рук.'],E:['Каменные гробы без имён. Одна крышка сдвинута изнутри.'],H:['Сквозь щель видно Сольвик. Он горит.','«Мама. Лив».'],I:['Кости людей и зверей. Все они ползли в одну сторону.'],D:['Здесь воздух стоит. Не сюда.'],L:['Воздух стоит. Надо назад.'],J:['Дальше камень тёсаный. Это строили руки.'],K:['Голос из темноты: «Хальвдан…»']};
export function makeUnder(X,A){const {S,cam,fx,scene}=X,v=V(),w=V();let Q=null,gen=null,ready=false,LF=0;const DR=V();
 // ---- the rock is made little by little while he still crawls through the yard
 function begin(){if(Q)return;Q=buildCave();Q.g.position.copy(CAVE);Q.g.visible=false;scene.add(Q.g);gen=Q.cut()}
 function work(ms){if(!gen)return true;const t=performance.now();while(performance.now()-t<ms){if(gen.next().done){gen=null;Q.dress();ready=true;return true}}return false}
 function finish(){begin();while(!work(1000));Q.g.visible=true;hallOff(0)}
 function drop(){hallOff(1);if(Q){Q.drop();Q=null}gen=null;ready=false}
 const near=wayNear,ahead=wayAhead;
 // ---- the scene of the fall
 function fall(){const [px,pz]=A.P('pit'),H=A.H,y0=H(px,pz),c=A.VC(),a=atan2(c[0]-px,c[1]-pz),at=(r,k=0,h=0)=>V(px+sin(a+k)*r,H(px+sin(a+k)*r,pz+cos(a+k)*r)+h,pz+cos(a+k)*r),me=A.me;finish();me.floor=0;
  const hd=zombieModel('hound',null,false);scene.add(hd.g);hd.g.visible=false;const hd2=zombieModel('hound',null,false);hd2.g.position.set(CAVE.x+.15,CAVE.y+8.72,CAVE.z-1.05);hd2.g.rotation.y=0;hd2.g.rotation.x=.32;scene.add(hd2.g);hd2.g.visible=false;hd2.floor=1;A.join(hd,hd2);
  const blk=A.black();blk.style.transition='opacity .18s';let t=0,prev=0;const L0=[X.sun.intensity,X.hemi.intensity],lie=V(.35,0,.25);lie.y=floorY(lie.x,lie.z,floorAt(lie.x,lie.z)+.8);
  const bark=k=>{X.sfx('hound',k,rnd(.85,1),.1);X.shake(.22)},stones=(o,n)=>{for(let i=0;i<n;i++)fx.push({o:X.puff(o.clone().add(V(rnd(-.6,.6),rnd(-.1,.3),rnd(-.6,.6))),0x6a625a,rnd(.05,.16),.85),t:rnd(.5,1),s:.3,mat:1,v:V(rnd(-.6,.6),rnd(-3.4,-1.6),rnd(-.6,.6))})};
  const cues=[[.2,()=>X.talk('Гончая взяла след. До камней у обрыва остаётся несколько метров.')],[2.7,()=>{stones(at(1.4,0,.6),14);X.sfx('door',.5,.6,.1);X.shake(.3)}],[3.45,()=>{blk.style.opacity=1}],[4.0,()=>{X.sfx('hit',.8,.5,.05);X.thud(1,44);X.shake(.7)}],[4.5,()=>{blk.style.opacity=0;stones(w.copy(CAVE).add(V(0,2.6,0)),22)}],[7.4,()=>X.sfx('wraith',.2,1.9,.2)],[10.4,()=>X.sfx('wraith',.25,2,.2)],[12.1,()=>bark(.8)],[12.9,()=>bark(.9)],[13.7,()=>bark(.85)],[14.1,()=>{X.talk('Гончая стоит на краю и смотрит на него. Спуститься она не может.','Подняться он не может тоже.')}],[15.2,()=>bark(.8)],[16.4,()=>bark(.6)],[18.6,()=>bark(.4)]];
  const inside=()=>t>3.7&&t<7.4||t>=11.6,wait=t0=>sm((t-t0)/.8);
  const cn=A.play({men:[me,hd,hd2],T:20,run(dt){if(!X.ready())return;t+=dt;for(const [q,f] of cues)if(prev<q&&t>=q)f();prev=t;const IN=inside();X.world(!IN);Q.g.visible=true;if(IN){X.sun.intensity=0;X.hemi.intensity=.1;scene.fog.color.setRGB(.006,.008,.014);scene.fog.near=5;scene.fog.far=26;Q.step(dt,V(0,0,0),null)}if(A.pit())A.pit().light(.34);{const [l,l2]=A.lamps(),q=hd.g.position;l.color.setHex(0xff7a34);l.distance=15;l2.color.setHex(0x7f9be0);l2.distance=13;if(IN)l.intensity=l2.intensity=0;else{if(t<3.7)l.position.copy(at(7.5,.5,2.6));else l.position.copy(at(4.2,1.5,2.4));l.intensity=20+4*sin(t*9);l2.position.copy(at(3.6,-1.5,3.4));l2.intensity=15}}A.noHammer();me.g.visible=true;
    if(t<3.7){// on the grass: the last metres, the edge gives way under him
     const u=cl(t/2.9),r=5.2-3.5*u,g=sm((t-2.7)/.75),p=at(max(r-1.9*g,0));me.g.position.copy(p);me.g.position.y+=.62*sm((u-.72)/.28)*(1-g)-1.9*g*g;me.g.rotation.set(0,a+PI,0);me.g.rotation.order='YXZ';me.g.rotation.x=.95*g;me.cp={prone:{u:t<2.7?1:.3}};foeAnim(me,dt,{});
     hd.g.visible=true;const q=at(26-5.6*t,.12);hd.g.position.copy(q);hd.g.rotation.y=a+PI;foeAnim(hd,dt,{});const e=sm(t/3.6);cam.position.copy(at(2.75-.35*e,.95-.1*e,.75+.35*e));cam.lookAt(at(1.5+1.9*(1-e),-.06,.62-.4*g))}
    else if(t<7.4){me.floor=1;me.g.rotation.set(0,2.2,0);me.g.position.copy(CAVE).add(lie);me.cp={prone:{u:0}};foeAnim(me,dt,{});const e=sm((t-4)/3.4);cam.position.copy(CAVE).add(v.set(1.9-.5*e,lie.y+.5+.12*e,1.7-.2*e));cam.lookAt(w.copy(CAVE).add(v.set(.2,lie.y+.32+.25*e,.1)));hd.g.visible=false}
    else if(t<11.6){// she runs past, stops, takes the scent and comes back to the hole
     const s=t-7.4,go=s<1.5?sm(s/1.5):1,back=sm((s-2.6)/1.3);hd.g.visible=true;const k0=.78,q=at(9-7.4*go+0*back,k0-.0),q2=at(5.2,3.0),p=s<1.5?v.copy(at(10,.7)).lerp(q2,go):v.copy(q2).lerp(at(1.95,2.6),back);p.y=H(p.x,p.z)+.35*sm((back-.6)/.4);const ox=hd.g.position.x,oz=hd.g.position.z;hd.g.position.copy(p);const mv=hypot(p.x-ox,p.z-oz)>.004;const want=mv?atan2(p.x-ox,p.z-oz):atan2(px-p.x,pz-p.z);hd.g.rotation.y+=wrap(want-hd.g.rotation.y)*min(1,dt*6);foeAnim(hd,dt,{});me.g.visible=false;const e=sm(s/4);cam.position.copy(at(3.4-.5*e,-.55,1.0+.25*e));cam.lookAt(at(1.6,2.75,.75))}
    else{hd.g.visible=false;hd2.g.visible=true;me.g.position.copy(CAVE).add(lie);me.g.rotation.set(0,2.2,0);me.cp={prone:{u:0}};foeAnim(me,dt,{});const b=cues.some(([q])=>q>12&&t>q-.05&&t<q+.3)?1:0;hd2.hit=0;hd2.roar=b?.3:0;hd2.prey=b;foeAnim(hd2,dt,{});
     if(t<16){const e=sm((t-11.6)/4.4);cam.position.copy(CAVE).add(v.set(.5-.2*e,lie.y+.42,.75));cam.lookAt(w.copy(CAVE).add(v.set(.12,8.8,-.32+.1*e)));me.g.visible=false}
     else{const e=sm((t-16)/4);cam.position.copy(CAVE).add(v.set(.25,7.6-.7*e,.55));cam.lookAt(w.copy(CAVE).add(v.set(.3,0,.12)));cam.rotation.z+=.25-.1*e}}
    cam.updateMatrixWorld();if(t>19.4)blk.style.opacity=1;if(t>=20)cn.end()},
   end(){A.stop(cn);A.leave(hd,hd2);scene.remove(hd.g,hd2.g);for(const o of[hd,hd2])o.own.forEach(m=>m.dispose());blk.style.opacity=0;setTimeout(()=>blk.remove(),600);me.g.rotation.set(0,2.2,0);[X.sun.intensity,X.hemi.intensity]=L0;A.enter()}});return cn}
 // ---- the crawl itself. He lives in the cave's own metres
 function crawl(node='S',hall=null){finish();const me=A.me,N=NODE[node]||NODE.S,p=V(N[0]+(node==='S'?.35:0),0,N[1]+(node==='S'?.25:0)),L0=[X.sun.intensity,X.hemi.intensity];p.y=groundY(p.x,p.z,N[2]+.8);const seen={},st=near(p);let t=0,yaw=2.2,mv=0,camL=2,best=st.d,bt=0,node_=node,drip=1,beat=0,over=0,wisp=0,ty=0;S.dist=2.6;S.camPitch=.32;S.camYaw=st.to!==undefined?atan2(ahead(st,3).p[0]-p.x,ahead(st,3).p[2]-p.z):0;yaw=S.camYaw;
  const vg=document.createElement('div');vg.id='taleVig';vg.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:40;background:radial-gradient(ellipse at center,transparent 38%,#000 104%);opacity:.3';document.body.appendChild(vg);
  if(node==='S')X.talk('Он жив. Обратно не подняться: стены гладкие и мокрые.','Надо искать другой выход. Держи шаг, и он поползёт.');me.floor=1;me.g.rotation.set(0,yaw,0);me.g.rotation.order='YXZ';const dir=V(),up=V(0,1,0);
  const cn=A.play({men:[me],T:1e9,free:1,get pos(){return p},get node(){return node_},run(dt){X.world(false);X.sun.intensity=0;X.hemi.intensity=.12;scene.fog.color.setRGB(.006,.008,.013);scene.fog.near=4.5;scene.fog.far=24;A.noHammer();me.g.visible=true;const live=X.ready();if(!live)dt=0;t+=dt;
    const k=over?{x:0,y:0}:X.stick(),len=min(1,hypot(k.x,k.y)),inW=hypot(p.x-NODE.C[0],p.z-NODE.C[1])<4.4;
    if(len>.15&&live){const d=S.camYaw+atan2(-k.x,-k.y),tr=wrap(d-yaw);yaw+=tr*min(1,dt*(abs(tr)>1.6?2.2:3));const sp=(inW?1.05:1.3)*len*max(.25,cos(min(1.5,abs(tr))));creep(p,yaw,sp*dt);mv=.3}else mv=max(0,mv-dt);
    p.y+=(groundY(p.x,p.z,p.y+.6)-p.y)*min(1,dt*9);
    // the body follows the slope of the floor
    const f1=groundY(p.x+sin(yaw)*.6,p.z+cos(yaw)*.6,p.y+.6),f2=groundY(p.x-sin(yaw)*.7,p.z-cos(yaw)*.7,p.y+.6),tl=cl(atan2(f2-f1,1.3),-.5,.5);ty+=(tl-ty)*min(1,dt*5);me.g.position.copy(CAVE).add(p);me.g.rotation.set(ty,yaw,0);me.cp={prone:{u:mv>0?1:0}};foeAnim(me,dt||.001,{});
    // where the air goes, and how far it is still
    const n=near(p),to=ahead(n,2);dir.set(to.p[0]-p.x,0,to.p[2]-p.z).normalize();DR.copy(dir);LF=n.d;Q.step(dt,p,dir);if(n.d<best-1.5){best=n.d;bt=0}else bt+=mv>0?dt:dt*.4;
    if(n.n.length===1&&hypot(n.p[0]-p.x,n.p[2]-p.z)<2.2&&n.n!==node_){node_=n.n;if(!'MN'.includes(n.n)){S.cave=n.n;S.tale0=14;X.save()}if(!seen[n.n]){seen[n.n]=1;if(LINES[n.n])X.talk(...LINES[n.n])}}
    if(bt>55){bt=20;wisp=5;X.sfx('wraith',.16,.5,.2);X.banner('Сквозняк шевелит пыль. Ползи за ним')}
    if(wisp>0){wisp-=dt;if(random()<dt*16){const q=ahead(n,random()*3|0).p,o=V(q[0]+rnd(-.3,.3),q[1]+rnd(.3,.9),q[2]+rnd(-.3,.3)).add(CAVE);fx.push({o:X.puff(o,0x9fd8e0,rnd(.05,.12),.7,true),t:rnd(1,1.8),s:.1,mat:1,v:dir.clone().multiplyScalar(rnd(.7,1.3))})}}
    // the sounds of the place
    if((drip-=dt)<=0){drip=rnd(1.4,4.5);X.beep(rnd(900,1500),.05,'sine',inW||node_==='C'?.05:.025,.5)}if(inW&&mv>0&&random()<dt*2.2){X.sfx('splash',.12,rnd(1.2,1.6),.1);for(let i=0;i<4;i++)fx.push({o:X.puff(V(p.x+rnd(-.4,.4),NODE.C[2]+.22,p.z+rnd(-.4,.4)).add(CAVE),0xa8c4d4,rnd(.04,.1),.5),t:rnd(.3,.6),s:.4,mat:1,v:V(rnd(-.6,.6),rnd(.4,1.2),rnd(-.6,.6))})}
    const E=cl(n.d/62,.1,1);if((beat-=dt)<=0){beat=.75+.9*E;X.beep(50,.16,'sine',.2*(1.15-E),.6)}vg.style.opacity=cl(.95-E*.8,.2,.85);
    // ---- the hall: he passes the armour on his way to the light. A few steps before it his strength is gone
    const hx=p.x-HALL[0],hz=p.z-HALL[1],hr=hypot(hx,hz);if(hr<8.6&&!seen.M){seen.M=1;S.cave='K';X.save();X.sfx('chain',.35,.6,.1);X.talk('Круглый зал. На каменном троне в цепях сидят пустые чёрные доспехи.','А за ними белеет выход.','Голос: «Ты пришёл».')}
    if(hall&&hr<14)hall.idle(dt);if(hall)hall.show(n.d<22);if(!over&&hr<7.4&&(hx>2.4&&hz<-2.2&&hr>4.7||hypot(hx,hz+5.2)<3.05)){over=.001;X.talk('До выхода несколько шагов. Руки больше не слушаются.','Голос: «Наверху твои люди. В этих доспехах ты защитишь их».','Он поворачивает голову к трону.')}
    // the camera behind and above him; rock in the way brings it closer
    const sh=S.shake*S.shake*.4;if(over){over+=dt;const u=sm(over/6.5),q=v.set(sin(yaw+.7-.5*u)*1.7,.42+.35*u,cos(yaw+.7-.5*u)*1.7).add(p);for(let i=0;i<8&&air(q.x,q.y,q.z)>-.15;i++)q.lerp(w.copy(p).add(up),.14);cam.position.copy(q).add(CAVE);const h=V(HALL[0],HALL[2]+1.9,HALL[1]-5.2),tq=w.copy(p);tq.y+=.3;tq.lerp(h,sm((over-3.4)/2.4)*.86);cam.lookAt(tq.add(CAVE));if(over>7){cn.end();return}}
    else{const T=w.copy(p);T.x+=sin(yaw)*.25;T.z+=cos(yaw)*.25;T.y+=.62;const pt=cl(S.camPitch,-.25,1.15),d=v.set(sin(S.camYaw)*cos(pt),-sin(pt),cos(S.camYaw)*cos(pt)),want=cl(S.dist,1.4,3.2);let l=.35;while(l<want){const q=air(T.x-d.x*l,T.y-d.y*l,T.z-d.z*l);if(q>-.16)break;l+=max(.06,min(.3,-q*.6))}l=min(l,want);camL=l<camL?camL+(l-camL)*min(1,dt*14||1):camL+(l-camL)*min(1,dt*2.5);const c=cam.position.copy(T).addScaledVector(d,-camL).add(CAVE);c.x+=rnd(-sh,sh);c.y+=rnd(-sh,sh);cam.lookAt(T.add(CAVE));me.g.visible=camL>.7}
    cam.updateMatrixWorld()},off(){vg.remove();X.world(true);[X.sun.intensity,X.hemi.intensity]=L0;me.g.rotation.set(0,yaw,0);me.floor=0},end(){A.stop(cn);cn.off();A.done()}});return cn}
 return{begin,work,finish,drop,fall,crawl,get Q(){return Q},dir:()=>DR,left:()=>LF}}
