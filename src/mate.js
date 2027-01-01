// ===== the warrior woman goes with the king. He holds R beside her for three seconds and she leaves her place by the throne; holds it again, and she walks home.
// She is not on a string: she has places around him that she likes for a while, words, boredom, a life of her own, and in a fight she picks her own foes.
// The same is true of Olga (who===2): she is called the same way and changes places with him the same way, but she walks and shoots from afar (olga.js). One of the two goes with him at a time.
// Her body is the one of possess.js: an unseen armour moves under her and she answers it with her own movements
import * as THREE from 'three';
import {makeShade} from './possess.js';
import {SWING,MORE} from './kinganim.js';
const {sin,cos,abs,min,max,hypot,PI,exp,atan2,random}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,wr=a=>atan2(sin(a),cos(a)),rnd=(a,b)=>a+random()*(b-a),pickOf=l=>l[random()*l.length|0];
const HOLD=3,TAP=.45,NEAR=4.2,WALK=1.9,LEASH=15,BL=n=>SWING.find(s=>s.n===n)||MORE[n];
const LIGHT=['right','left','cross','rise','thrust'].map(BL).filter(Boolean),HEAVY=['chop','spin','twin','sweep'].map(BL).filter(Boolean);
export function makeMate(X){const {S,hero,room,scene,zombies}=X;
  let mode='off',g=null,k=null,rig=null,sh=null,T=0,hp=1,hold=0,lock=false,tap=false,place='',doorT=0,kv=0,kd=0,lx=0,lz=0,still=0,calm=9,danger=0,flee=0,sp=0,want=0,stuck=0,far=0,spot=null,spotT=0,lat=2,fwd=0,sideT=0,foe=null,foeT=0,cd=0,hitN=0,hurtT=0,down=0,chatT=20,homeT=0,back=false,vis=false,wx=0,wz=0,bias=0,biasT=0,duck=0,face=null,dodT=0,dodA=null,backT=0,combo=0,weak=false,press=0,up=false,hy=0,sw=false,swT=0,swCd=0,wayT=0,wayQ=null,wayK='',det=null,detT=0,scT=12,fin=false,who=1,downT=18;const SH=[],OL=()=>who===2;
  const p=new THREE.Vector3(),kp=hero.position,crumbs=[],f={amp:0,walk:0,slash:0,dash:0,dashAll:.32,swing:null,vk:0,down:0,sit:false,sitPose:1,nuke:null,room:false,cheer:0,slamT:0,throwT:0,rune:[0,0,0],sword:0,dk:0};
  // what the foes see of her: they strike her as they strike a soldier
  const M={unit:true,mate:1,side:0,get hp(){return mode==='with'&&vis&&down<=0&&!up?hp*top():0},get max(){return top()},get x(){return p.x},get z(){return p.z},hit:0,g:{position:p},struck:z=>hurt(X.bite(z),z)};
  const sis=()=>!OL()&&!sw,top=()=>X.baseHp()*(sis()?X.sis.hp():1),D=(x,z)=>hypot(x-p.x,z-p.z),dk=()=>D(kp.x,kp.z);
  const bars=['mate','matei'].map(i=>document.getElementById(i));
  const HIS=['mlow','mdown','mup','mback','mcome','mbye'];const say=(ev,pr=1,c=6)=>{if(sw&&HIS.includes(ev))return false;if(OL())return vis&&X.osay(ev,c);if(vis&&!X.busy())return X.say(ev,pr,c);return false};
  function build(){if(g)return;g=new THREE.Group();g.scale.setScalar(1.2);k=X.buildKing();g.add(k.g);rig=X.makeKing(k);k.carry(0);k.back.visible=false;SH[1]=makeShade({king:k,rig,far:()=>[7,15]});SH[2]=X.olga.body();sh=SH[who];g.position.copy(p)}
  // whose body she has: the armour under Olga is not seen at all
  const take=w=>{who=w;build();if(sh!==SH[w]){sh.set(false);sh=SH[w]}k.g.visible=!OL()||sw};
  const ground=(x,z)=>A.pin?A.pin.y:S.room?room.floorY(x,z,abs(p.y-kp.y)<2.2?p.y:kp.y):up?X.high(hy):X.ground(x,z),N=X.nav;
  const put=(x,z,ry)=>{const fl=S.up&&!S.room?N.floor(x,z,.3):null;up=fl!==null&&abs(fl-S.hy)<1.6;hy=up?fl:0;wayQ=det=null;p.set(x,S.room?kp.y:0,z);p.y=ground(x,z);g.position.copy(p);if(ry!==undefined)g.rotation.y=ry;k.resetCloth&&k.resetCloth();sp=0;stuck=far=0};
  const show=on=>{if(on===vis&&(!on||g.parent))return;vis=on;if(on){if(g.parent!==scene)scene.add(g);g.visible=true}else if(g)scene.remove(g);if(sh)sh.set(on&&!sw)};
  const where=()=>S.room?'room':S.isle?'isle':'yard';
  function off(){if(OL()&&mode!=='off'&&S.started)X.oback(S.room&&vis&&!sw?{x:p.x,y:p.y,z:p.z,ry:g.rotation.y}:null);show(false);mode='off';S.mate=0;sw=up=false;swT=0;foe=null;down=f.down=0;f.slash=f.dash=0;crumbs.length=0;if(room.lady)room.lady.off=S.she===1}
  // ---- called and let go
  const can=()=>mode==='off'&&!!X.can();
  function call(){if(!can())return false;const w=X.can(),L=room.lady,q=X.oat(),P=w===2?[q.x,q.y,q.z,q.ry]:X.POST;take(w);mode='with';S.mate=w;hp=1;down=0;place=where();put(P[0],P[2],P[3]);vis=false;show(true);if(w===2){X.oleave();sh.set(true)}else{sh.set(true,L.O);L.off=true}spot=null;spotT=0;calm=9;danger=0;chatT=rnd(14,24);still=0;
    if(!OL())X.wake();X.sfx('sword',OL()?.12:.3,1.4,.05);say('mcome',3,0);X.banner((OL()?'Ольга с тобой. ':'Она с тобой. ')+(X.touch?'Кнопка ⇄ меняет вас местами':'Поменяться местами: [Ё], отпустить: держи [R] рядом'));X.saved();return true}
  function recall(){mode='with';S.mate=who;spot=null;say('mcome',3,0);X.saved()}
  function release(){if(mode!=='with')return false;if(sw){X.banner(X.touch?'Сначала поменяйся с королём обратно':'Сначала поменяйся с королём обратно: [Ё]');return false}if(OL()&&S.room){say('mbye',3,0);off();X.saved();return true}mode='home';S.mate=0;homeT=0;foe=null;f.dash=0;crumbs.length=0;stuck=0;say('mbye',3,0);X.banner(X.name(who)+' возвращается в замок');X.saved();if(!vis)off();return true}
  // he stands beside the other one: she takes the place of the one who is with him
  const other=()=>{const w=mode!=='off'&&!sw?X.can():0;return w&&w!==who?w:0};
  const ready=()=>other()?true:mode==='with'?vis&&dk()<NEAR&&down<=0:mode==='home'?vis&&dk()<NEAR:can();
  function fire(){lock=true;hold=0;tap=false;if(other()){off();return call()}return mode==='with'?release():mode==='home'?recall():call()}
  let ring=null;function ringOn(v){if(!ring){if(v<=0)return;ring=document.createElement('div');ring.id='matering';ring.innerHTML='<i></i><span></span>';document.body.appendChild(ring)}ring.classList.toggle('on',v>0);if(v>0){ring.firstChild.style.setProperty('--p',(v*100).toFixed(1)+'%');const t=mode==='with'&&!other()?'Отпустить':'Позвать с собой';if(ring.lastChild.textContent!==t)ring.lastChild.textContent=t}}
  function holdStep(dt){const on=(X.keys.KeyR||A.finger)&&!lock&&!S.aim&&!S.cine&&!S.film&&!(S.build>=0)&&!S.shop&&!S.map&&!S.mapI&&S.down<=0&&(hold>0||ready())&&(mode==='off'?can():A.finger||other()||dk()<NEAR+1)&&!sw&&!(mode==='with'&&!other()&&X.war());if(!X.keys.KeyR&&!A.finger)lock=false;
    hold=on?hold+dt:0;if(on&&(mode==='off'||other())&&X.can()===2)X.ostay();ringOn(hold>.35?min(1,hold/HOLD):0);if(hold>=HOLD){fire();ringOn(0)}}
  // ---- her health
  function hurt(n,z){if(mode!=='with'||down>0||!vis||f.dash>0)return;z=z||foe;
    // she sees most blows coming: one light step and they cut the air
    if(!(OL()&&!sw)&&dodT<=0&&random()<(hp<.5?.75:.55)+(sis()?(1-X.sis.dodge())*.5:0)&&dodge(z))return;if(f.slash>0&&z&&z.type!=='boss'&&z.type!=='brute'&&random()<.5){X.clang(p,z);return}
    const was=hp;hp-=min(.28,n*.7/top());hurtT=.3;calm=0;X.wound(p);if(random()<.4&&!sw&&!OL())X.cry(cl(.55-dk()/40,.08,.5));if(hp<=0){hp=0;down=downT=sis()?X.sis.down():18;f.down=1;f.slash=f.dash=0;foe=null;if(!OL())say('mdown',2,20);X.banner(sw?'Король ранен. Аптечка поднимет его сразу':X.name(who)+' ранена. Аптечка поднимет её сразу');X.shake(.2)}else if(was>.35&&hp<=.35)say('mlow',2,25)}
  // a leap out of the blow: to the side of the king if the way is free, never into another foe
  function dodge(z){const q=z&&z.g?z.g.position:p,a0=z?atan2(p.x-q.x,p.z-q.z):g.rotation.y+PI;let b=null,bs=1e9;for(const o of[0,.8,-.8,1.5,-1.5]){const a=a0+o,x=p.x+sin(a)*3,z_=p.z+cos(a)*3;if(!free(p.x+sin(a)*.6,p.z+cos(a)*.6)||!free(x,z_))continue;const s=crowd(x,z_,2.4)*3+hypot(x-kp.x,z_-kp.z)*.5+abs(o)*.3;if(s<bs){bs=s;b=a}}if(b===null)return false;dodA=b;f.dash=f.dashAll=.26;f.slash=0;f.swing=null;dodT=(hp<.5?.8:1.15)*(sis()?X.sis.dodge()**2:1);backT=rnd(.05,.25);X.sfx('sword',.1*cl(1.2-dk()/22),.55,.06);return true}
  const crowd=(x,z,r)=>{let n=0;for(const o of zombies)if(good(o)&&hypot(o.g.position.x-x,o.g.position.z-z)<r)n++;return n};
  function rise(v){down=0;f.down=0;hp=max(hp,v);say('mup',2,10)}
  function heal(){if(mode!=='with')return;const d=down>0,low=hp<.98;hp=1;if(d)rise(1);else if(low)say('mup',2,10);if(vis&&(d||low))X.glow(p)}
  // ---- the step itself: where she may stand
  function free(x,z){if(S.room)return room.free(x,z,p.y);if(up){const y=N.floor(x,z,.3);return y!==null&&abs(y-hy)<.9||hy<1&&y===null&&X.stand(x,z,true)}return X.free(p,x,z)}
  // from the ground to the steps and back: up says that she stands above the ground
  function level(){if(S.room){up=false;return}const y=N.floor(p.x,p.z,.3);if(up){if(y!==null&&abs(y-hy)<1.2){hy=y;if(y<.06&&wayQ&&!(wayK&2)){up=false;hy=0;wayQ=null}}else if(hy<1.2){up=false;hy=0}}else if(y!==null&&y<.75&&wayQ&&wayQ[2]){up=true;hy=y}}
  // in the castle there are stairs and passages: is there a straight way on foot, and with no straight way, which footstep of the king can she walk up to?
  const walk=(x,z,y,X_,Z_,Y)=>{const n=max(1,Math.ceil(hypot(X_-x,Z_-z)/.4));for(let i=1;i<=n;i++){const a=x+(X_-x)*i/n,b=z+(Z_-z)*i/n;if(!room.free(a,b,y))return false;const q=room.floorY(a,b,y);if(abs(q-y)>.75)return false;y=q}return Y===undefined||abs(y-Y)<.8};
  const steps=(x,z)=>{if(walk(p.x,p.z,p.y,x,z,abs(D(x,z)-dk())>6?undefined:hypot(x-kp.x,z-kp.z)<3?kp.y:undefined))return[x,z];for(let i=crumbs.length-1;i>=0;i--){const c=crumbs[i];if(D(c[0],c[1])<10&&walk(p.x,p.z,p.y,c[0],c[1],c[3]))return c}return null};
  function go(dt,x,z,v,near=.25,tup=!S.room&&!!S.up){if(OL()&&!sw)v=min(v,X.olga.Q.WALK);const d0=D(x,z);if(d0<near&&(S.room||up===tup)){want=0;return true}
    let tx=x,tz=z;
    if(!S.room){// the way is counted again a few times in a second: gates, walls, steps
      const k=(up?1:0)+(tup?2:0);if((wayT-=dt)<=0||!wayQ||wayK!==k||hypot(wayQ[0]-p.x,wayQ[1]-p.z)<.3){wayT=rnd(.18,.28);wayK=k;const q=N.way(p.x,p.z,up,x,z,tup);wayQ=[q[0],q[1],up||tup]}tx=wayQ[0];tz=wayQ[1]}
    else if(mode==='with'){if((wayT-=dt)<=0||!wayQ){wayT=rnd(.18,.28);const q=steps(x,z);wayQ=q?[q[0],q[1],q.length>2]:[x,z]}if(wayQ[2]){tx=wayQ[0];tz=wayQ[1];if(D(tx,tz)<.4)wayT=0}}
    /* no straight way: she looks for a free place aside from which it goes on; then the footsteps of the king, a way that surely exists */
    if(det){if((detT-=dt)<=0||D(det[0],det[1])<.4)det=null;else{tx=det[0];tz=det[1]}}
    else if(stuck>.6&&!S.room&&!up&&(detT-=dt)<=-.5){let b=null,bs=1e9;for(const R of[2.2,4])for(let i=0;i<10;i++){const a=i/10*6.283+T,qx=p.x+sin(a)*R,qz=p.z+cos(a)*R;if(!X.stand(qx,qz,true)||!X.stand((p.x+qx)/2,(p.z+qz)/2,true)||!free(qx,qz))continue;const c=hypot(qx-tx,qz-tz)+R*.6+random();if(c<bs){bs=c;b=[qx,qz]}}detT=b?1.1:0;det=b}
    else if(stuck>1.4&&!up&&crumbs.length&&mode==='with'){let b=-1,bd=1e9;for(let i=0;i<crumbs.length;i++){const q=D(crumbs[i][0],crumbs[i][1]);if(q<bd&&!crumbs[i][2]){bd=q;b=i}}const c=crumbs[min(crumbs.length-1,b+(bd<1?2:0))];if(c&&b>=0){tx=c[0];tz=c[1]}}
    want=v*cl(d0/1.1,.35,1);const a0=atan2(tx-p.x,tz-p.z),s=sp*dt;if(s>1e-5){const ox=p.x,oz=p.z;let ok=false;if((biasT-=dt)<=0)bias=0;for(const o of bias?[bias,bias*.5,0,bias*1.6,-bias]:[0,.5,-.5,1,-1,1.6,-1.6]){const a=a0+o,nx=p.x+sin(a)*s,nz=p.z+cos(a)*s;if(!free(p.x+sin(a)*max(s,.3),p.z+cos(a)*max(s,.3)))continue;p.x=nx;p.z=nz;ok=true;if(o&&!bias){bias=o;biasT=.7}break}
      if(!up)X.push(p);level();const m=hypot(p.x-ox,p.z-oz);if(!ok||m<s*.35)stuck+=dt;else if(stuck>0)stuck=max(0,stuck-dt*(stuck>.6?.25:1.5));if(m>.002)turn(dt,atan2(p.x-ox,p.z-oz),10)}
    return false}
  const turn=(dt,a,q=7)=>{const e=wr(a-g.rotation.y);g.rotation.y+=e*min(1,dt*q)};
  // she comes from behind his back, never out of the air before his eyes
  function behind(){const a=S.camYaw;let c=null;for(let i=crumbs.length-1;i>=0;i--){const q=crumbs[i];if(!!q[2]!==!!S.up)continue;const dx=q[0]-kp.x,dz=q[1]-kp.z,d=hypot(dx,dz);if(d>6&&d<16&&dx*sin(a)+dz*cos(a)<-3){c=q;break}}if(!c)for(const r of[9,7,5,3])for(const o of[0,.5,-.5,1])if(!c){const x=kp.x-sin(a+o)*r,z=kp.z-cos(a+o)*r;if(S.room?room.free(x,z,kp.y):X.stand(x,z))c=[x,z]}if(!c)return false;put(c[0],c[1],a);return true}
  // ---- a fight
  const good=z=>!z.dead&&!z.hide&&!(z.alt>0)&&!z.cine&&!(z.born<1)&&!X.boss(z)&&z.g.visible&&(!S.isle||!!z.prey||!!z.hell||z.hp<z.max);
  // whom to take: the dangerous one, the wounded one, the one at the back of the king; never the middle of a crowd where nobody covers her
  const DANGER={spit:3,skel:2.2,shaman:3.5,hound:1.6,run:1,bomber:-1.5,brute:-1.2,boss:-2.5,shield:-1};
  // healthy, she looks for work farther from him and even beyond the gate; a foe with little life left is finished, wherever he goes
  const last=z=>z&&good(z)&&z.hp/z.max<.38&&hp>.4&&press<3;
  function seek(){let b=null,bs=1e9,n=0;press=up?0:crowd(p.x,p.z,3);const R=hp<.55?6:hp>.75?13:9.5;for(const z of zombies){if(!good(z))continue;const q=z.g.position,a=hypot(q.x-kp.x,q.z-kp.z),fi=z===foe&&last(z);if(a>19)continue;if(a<13)n++;if(a>(fi?19:R)||S.isle&&abs(q.y-p.y)>(up?9:6))continue;const d=D(q.x,q.z),c=crowd(q.x,q.z,3.2)-1,lone=a>5,wall=up||S.up||!X.same(p,q);if(lone&&c>3||wall&&(hp<.6||c>1||d>15))continue;
      const s=d+a*(hp>.75?.35:.6)-(DANGER[z.type]||0)-(1-z.hp/z.max)*3.5+c*(lone?1.8:.6)+(wall?5:0)-(z.prey&&z.prey.king&&a<4?2:0)+(z===X.his()&&n>1?2.5:0)-(z===foe?1.8:0)-(fi?5:0);if(s<bs){bs=s;b=z}}danger=n;return b}
  function strike(z){const heavy=random()<(press>1?.5:.2),sw=pickOf(heavy?HEAVY:LIGHT);f.swing=sw;f.slash=sw.T;hitN=0;combo++;cd=rnd(.12,.45)+(heavy?.25:0);X.sfx('sword',.16*cl(1.2-dk()/22),rnd(1.25,1.6),.06)}
  function blows(){const w=f.swing,u=1-f.slash/w.T,n=(hitN===0&&u>w.hit)||(hitN===1&&w.h2&&u>w.h2);if(!n)return;hitN++;const r=1.55+(w.reach||0)*.8;let first=true;const all=w.all||sis()&&X.sis.wide(),L=all?zombies.filter(good):foe&&good(foe)?[foe]:[];for(const z of L){const q=z.g.position,d=D(q.x,q.z);if(d>r+.55*z.g.scale.x||!all&&abs(wr(atan2(q.x-p.x,q.z-p.z)-g.rotation.y))>1.2)continue;X.hit(z,(w.power||1)*(w.all?.75:1),first);first=false;if(z.dead&&random()<.3)X.tease(z,say)}}
  function fight(dt){const q=foe.g.position;if(up||!S.isle&&!X.same(p,q)&&D(q.x,q.z)>2.2){f.slash=0;go(dt,q.x,q.z,max(6.2,kv+1.5),.8,false);return}
    // a word about hell makes even the horde step back
    if((scT-=dt)<=0){scT=rnd(4,8);if(!S.cine&&crowd(p.x,p.z,8)>=2&&X.kin()&&X.sayHell())scT=rnd(26,45)}
    const d=D(q.x,q.z),r=1.35+.5*foe.g.scale.x;
    // two or three blows, then out of reach before they answer
    if(backT>0&&f.slash<=0&&f.dash<=0){backT-=dt;const a=atan2(p.x-q.x,p.z-q.z),x=p.x+sin(a)*2+(kp.x-p.x)*.35,z=p.z+cos(a)*2+(kp.z-p.z)*.35;go(dt,x,z,5.5,.3);return}
    if(f.slash<=0&&dodT<=0&&combo>=(press>2?2:press>1?3:4)){combo=0;if(press>1&&dodge(foe))return;backT=rnd(.15,.3)}
    // the great ones raise their arms for long: she does not wait under them
    if(d<r+1.4&&dodT<=0&&(foe.type==='boss'||foe.type==='brute')&&foe.act&&random()<dt*6&&dodge(foe))return;
    if(f.slash>0){const a=atan2(q.x-p.x,q.z-p.z);turn(dt,a,9);want=0;if(d>r*.8&&free(p.x+sin(a)*.3,p.z+cos(a)*.3)){p.x+=sin(a)*2.4*dt;p.z+=cos(a)*2.4*dt}return}
    if(d<r){turn(dt,atan2(q.x-p.x,q.z-p.z),14);want=0;if(cd<=0)strike(foe);else if(random()<.7)face=1}
    else{if(d>3.4&&d<7.5&&f.dash<=0&&cd<=0&&dodT<=0&&crowd(q.x,q.z,2.6)<3&&random()<dt*2.2){f.dash=f.dashAll=.32}go(dt,q.x,q.z,f.dash>0?14:max(6.2,kv+1.5),r*.85,false)}}
  // ---- peace: a place around him that she keeps for a while, then she wants another one
  function newSpot(){const r=random(),K=S.room?.75:1;const t=r<.34?'close':r<.72?'near':'away',R=t==='close'?rnd(1.6,2.3):t==='near'?rnd(3,4.8):rnd(6,10.5)*K,a0=t==='close'?hero.rotation.y+pickOf([-1,1])*rnd(.5,1.7):rnd(-PI,PI);spot=null;for(let i=0;i<7&&!spot;i++){const a=a0+i*.9,x=kp.x+sin(a)*R,z=kp.z+cos(a)*R;if(S.room?walk(kp.x,kp.z,kp.y,x,z):X.stand(x,z))spot={x,z,t,look:rnd(-PI,PI)}}spotT=t==='close'?rnd(11,24):t==='near'?rnd(8,16):rnd(9,18);if(!spot)spotT=1.5;return t}
  function idle(dt){/* he is on the wall and she is below, or the other way: first of all she comes to him */if(!S.room&&up!==!!S.up){spot=null;go(dt,kp.x,kp.z,D(kp.x,kp.z)>6?5:3,1.2);return}
    if(!spot||(spotT-=dt)<=0){const t=newSpot();if(spot&&t==='away'&&random()<.5)spot.bored=1}
    if(!spot)return;if(hypot(spot.x-kp.x,spot.z-kp.z)>13){spot=null;return}
    if(!go(dt,spot.x,spot.z,D(spot.x,spot.z)>7?4.4:WALK,.35)){if(stuck>2.2)spot=null;return}
    // she has come: close by she looks at him, farther off she looks where she likes
    if(spot.t==='away'){if(random()<dt*.16)spot.look=rnd(-PI,PI);turn(dt,spot.look,2.4);if(!spot.done&&spot.bored){spot.done=1;sh.stand&&sh.stand.do(pickOf(['cross','shoulder']),9)}}else{turn(dt,atan2(kp.x-p.x,kp.z-p.z),3.2);if(!spot.done&&spot.t==='close'){spot.done=1;if(chatT<6)chatT=min(chatT,rnd(.6,2))}}}
  function along(dt){spot=null;if((sideT-=dt)<=0){sideT=rnd(3.5,8);const c=S.room?.6:1;lat=(random()<.75?Math.sign(lat):-Math.sign(lat))*rnd(1.7,5)*c;fwd=rnd(-3,2.2)*c}
    const a=kd,x=kp.x+sin(a)*fwd+cos(a)*lat,z=kp.z+cos(a)*fwd-sin(a)*lat,d=D(x,z),K=dk();const ok=S.room?walk(kp.x,kp.z,kp.y,x,z):X.stand(x,z);go(dt,ok?x:kp.x,ok?z:kp.z,K>9?max(7.5,kv*1.45):d>2.5?max(3,kv*1.25+.4):max(1.4,kv),ok?.4:1.8)}
  function talk(dt){if((chatT-=dt)>0)return;if(OL()){chatT=rnd(26,50);if(dk()<8&&!S.cine&&!S.sit)say('mchat',1,20);return}chatT=rnd(32,65);if(dk()>8||danger||S.cine||S.sit)return;say(X.kin()&&random()<.45?'mkin':'mchat',1,20)}
  // ---- home, by an ordinary walk
  function home(dt){homeT+=dt;f.slash=max(0,f.slash-dt);if(S.room){const P=X.POST,d=D(P[0],P[2]);if(p.z<-17||abs(p.x)>9||homeT>40){if(dk()>7||homeT>40){arrive();return}}
      if(d<2.6){/* the last steps, between the throne and the edge */if(d>.06){const s=min(d,1.5*dt),a=atan2(P[0]-p.x,P[2]-p.z);p.x+=sin(a)*s;p.z+=cos(a)*s;want=1.5;turn(dt,a,8);homeT=min(homeT,30)}else{want=0;const e=wr(P[3]-g.rotation.y);turn(dt,P[3],6);if(abs(e)<.05)arrive()}}else go(dt,P[0],P[2],2.1,.1);if(stuck>4)arrive();return}
    const q=X.door();if(go(dt,q[0],q[1],2.1,.7,false)||dk()>60||stuck>6&&dk()>18){show(false);mode='gone';homeT=0}}
  function arrive(){const L=room.lady;L.off=false;if(vis)L.from(sh.O);L.do('calm',5);show(false);mode='off';S.mate=0}
  // ---- through the doors a little after him
  function move(w){place=w;crumbs.length=0;foe=null;spot=null;stuck=0;f.dash=f.slash=0;show(false);doorT=rnd(.8,1.5);back=true}
  function enter(){back=false;const q=X.door();if(S.room){if(S.zone==='tower'||kp.y>3||hypot(kp.x,kp.z-13.4)>12){if(!behind())put(kp.x,kp.z+1)}else put(rnd(-.6,.6),14.2,PI)}else if(S.up){if(!behind())put(kp.x,kp.z)}else if(dk()>30&&hypot(kp.x-q[0],kp.z-q[1])>25){if(!behind())return void(doorT=1,back=true)}else put(q[0],q[1],q[2]||0);show(true);if(down>0)f.down=1}
  const hidden=()=>S.film||S.human||S.over||!S.started||X.hidden();
  // ---- they change places: his smoke goes into her where she stands, and hers holds his armour. Life stays with the body
  const dress=()=>{k.eyes.set(sw?1:0,X.eyes());k.back.visible=sw;k.g.visible=!OL()||sw;k.resetCloth&&k.resetCloth()};
  const canSwap=()=>mode==='with'&&vis&&down<=0&&S.down<=0&&swT<=0&&swCd<=0&&dk()<40&&!X.busyBody();
  function swap(){if(mode!=='with')return false;if(!canSwap()){if(down>0)X.banner(sw?'Король ещё не поднялся':'Она ещё не поднялась');return false}build();swT=.5;f.slash=f.dash=0;dodA=null;foe=null;X.smoke(kp,p,true);return true}
  function change(){const a=[kp.x,kp.y,kp.z,hero.rotation.y,!!S.up,S.hy||0,S.hp/X.maxHp()],b=[p.x,p.y,p.z,g.rotation.y,up,hy,hp];S.she=sw?0:who;sw=!sw;X.place(b);p.set(a[0],a[1],a[2]);g.position.copy(p);g.rotation.y=a[3];up=a[4];hy=a[5];hp=max(.02,a[6]);S.hp=max(1,b[6]*X.maxHp());dress();sh.set(!sw);
    lx=kp.x;lz=kp.z;kv=0;wx=p.x;wz=p.z;spot=wayQ=det=null;stuck=far=sp=0;crumbs.length=0;swCd=.8;hs='';X.swapped(sw,who);X.saved()}
  // the same without a step and without smoke: a scene calls the king, or lets her go on. Each keeps the place and the wounds
  function flip(){if(mode!=='with')return false;build();sw=!sw;S.she=sw?who:0;swT=0;f.slash=f.dash=0;dodA=foe=null;dress();sh.set(vis&&!sw);swCd=.8;hs='';return true}
  const A={pin:null,/* the king went through a door into a far room: she comes out beside him */jump(){if(mode==='with'&&!sw&&S.room){crumbs.length=0;put(kp.x,kp.z)}},T:M,swap,flip,get sw(){return sw},get high(){return up},call,release,heal,hurt,fire,can,get mode(){return mode},get who(){return mode==='off'?0:who},other,get on(){return mode==='with'},get away(){return mode==='with'||mode==='home'||mode==='gone'},get vis(){return vis},get p(){return p},get hp(){return hp},set hp(v){hp=v},get down(){return down},get foe(){return foe},get spot(){return spot},get body(){return sh},get g(){return g},get fs(){return f},finger:false,
    need:()=>mode==='with'&&(hp<1||down>0),
    // R goes down in the hall: a short press is still the possession, so it waits for the finger to leave
    press(){if(!can()&&!other())return false;tap=true;hold=1e-4;return true},
    up(){if(tap&&hold<TAP&&hold>0&&!lock)X.can()===2?A.into():X.soul();tap=false;hold=0;ringOn(0)},
    // a short press beside Olga: she comes and he is in her at once, his armour stays at her side
    into(){if(other())off();if(mode==='off'&&!call())return false;swT=0;swCd=0;return swap()},
    // a saved game remembers that she was with him
    load(){off();if(!S.mate_||X.net()||S.isle&&S.mate_===2){S.mate_=0;if(S.she===2)S.she=0;return}const w=S.mate_===2?2:1;S.mate_=0;take(w);if(OL())X.oleave();sw=!!S.she;dress();mode='with';S.mate=w;hp=1;place=where();back=true;doorT=.5;chatT=rnd(14,24)},
    reset(){if(mode!=='off')off();hold=0;ringOn(0);hp=1},
    // an enemy of the island chooses between the two
    lure(z){if(mode!=='with'||!vis||down>0||!z.prey||z.type==='spit'||z.type==='skel'||X.boss(z)||z.night||z.act){if(z.lure>0){z.lure=0;z.prey=X.KING}return null}
      if(z.lure>0){z.lure-=X.dt();const d=D(z.g.position.x,z.g.position.z);if(d>(weak?4:11)||z.lure<=0){z.lure=0;z.prey=X.KING;z.luT=rnd(1.5,3);return null}return M}
      if((z.luT=(z.luT??rnd(.2,1))-X.dt())>0)return null;z.luT=rnd(.6,1.2);const q=z.g.position,d=D(q.x,q.z),e=hypot(q.x-kp.x,q.z-kp.z);if(d<7&&(d<e-.6||z===foe)&&random()<.7&&zombies.filter(o=>o.lure>0&&!o.dead).length<(weak?1:3)){z.lure=rnd(3.5,7);return M}return null},
    step(dt){T+=dt;if(mode==='off'){if(S.started)holdStep(dt);hud();return}
      if(!S.started||S.inMenu){if(vis){show(false);back=true;doorT=.6}hud();return}holdStep(dt);if(mode==='off'){hud();return}
      if(mode==='gone'){if((homeT+=dt)>2.5&&(!S.room||dk()>0)){mode='off';if(OL())X.oback(null);else if(S.room){room.lady.off=false}}hud();return}
      const w=where();if(w!==place){if(mode==='home'){place=w;stuck=0;homeT=0;if(w==='room'&&!OL()){put(0,14,PI);show(true)}else{show(false);mode='off';if(OL())X.oback(null);hud();return}}else move(w)}
      // how he moves
      const q=dt>0?hypot(kp.x-lx,kp.z-lz)/dt:0;if(q<40&&dt>0){kv+=(q-kv)*min(1,dt*6);if(q>.6)kd=atan2(kp.x-lx,kp.z-lz)}lx=kp.x;lz=kp.z;still=kv<.7?still+dt:0;const c=crumbs[crumbs.length-1];if(!S.air&&!S.swim&&(!c||hypot(c[0]-kp.x,c[1]-kp.z)>1.1)){crumbs.push([kp.x,kp.z,!!S.up,kp.y]);if(crumbs.length>70)crumbs.shift()}
      if(hidden()){if(vis){show(false);back=true;doorT=.6}hud();return}
      if(back||!vis){if(S.swim){hud();return}if((doorT-=dt)<=0)enter();if(!vis){hud();return}}
      swCd-=dt;if(swT>0){const w=swT;swT-=dt;X.smoke(kp,p,false,1-swT/.5);if(w>.2&&swT<=.2)change()}
      calm+=dt;cd-=dt;hurtT-=dt;M.hit-=dt;face=null;/* a scene holds her where it wants her (owl.js) */if(A.pin){const q=A.pin;p.x=q.x;p.z=q.z;if(abs(p.y-q.y)>.4)p.y=q.y;g.rotation.y=q.ry;want=0;foe=null;rig.st.alert=0;if(q.do&&sh.stand&&sh.stand.name!==q.do)sh.stand.do(q.do,30)}else if(mode==='with')alive(dt);else home(dt);if(mode==='off'||!vis){hud();return}
      pose(dt);hud()}};
  function alive(dt){if(f.slash>0){blows();f.slash=max(0,f.slash-dt)}dodT-=dt;if(f.dash>0){f.dash-=dt;if(dodA!==null){const s=13*dt,x=p.x+sin(dodA)*s,z=p.z+cos(dodA)*s;if(free(x,z)){p.x=x;p.z=z}if(!up)X.push(p);want=0;if(f.dash<=0)dodA=null;return}}
    if(down>0){want=0;if(!S.poss&&(down-=dt)<=0)rise(.4);f.down=down>0?1:0;return}
    /* behind his back she gets her breath again */if(weak&&hurtT<-2&&hp<.6)hp+=dt*.035;
    if(calm>7&&!danger&&hp<1)hp=min(1,hp+dt*(S.isle?.03:S.active?.01:.02));
    if(OL()&&!sw){shooter(dt);return}
    const d=dk();if(d>45||stuck>3.5&&d>7&&!seen()||far>5){if(!S.swim&&behind())far=0}far=d>24&&!foe?far+dt:0;
    if((foeT-=dt)<=0){foeT=.25;const z=S.room||d>LEASH&&!(last(foe)&&d<22)?null:seek();if(z&&!foe&&calm>4)say('mfight',2,14);foe=z}if(foe&&!good(foe))foe=null;if(danger&&d<20)calm=min(calm,1);
    // he runs from them: she does not stay alone with the crowd
    let run=false;if(danger&&foe&&kv>3){let ax=0,az=0,n=0;for(const z of zombies)if(good(z)&&hypot(z.g.position.x-kp.x,z.g.position.z-kp.z)<13){ax+=z.g.position.x;az+=z.g.position.z;n++}if(n){run=cos(wr(atan2(ax/n-kp.x,az/n-kp.z)-kd))<-.25}}
    flee=run?min(1.6,flee+dt):max(0,flee-dt*.7);weak=hp<(weak?.55:.35);fin=last(foe)&&D(foe.g.position.x,foe.g.position.z)<8&&d<22;const retreat=!fin&&(flee>.7||weak&&S.down<=0);if(retreat&&flee>.7&&foe)say('mback',2,18);
    if(foe&&(!retreat||f.slash>0||weak&&flee<=.7&&cd<=0&&press<3&&D(foe.g.position.x,foe.g.position.z)<2.6)){fight(dt);return}
    if(retreat&&foe){/* the king is between her and them, or she runs beside him */let ax=0,az=0,n=0;for(const o of zombies)if(good(o)&&hypot(o.g.position.x-kp.x,o.g.position.z-kp.z)<13){ax+=o.g.position.x;az+=o.g.position.z;n++}const z=n?{x:ax/n,z:az/n}:foe.g.position,a=atan2(kp.x-z.x,kp.z-z.z)+.5*Math.sign(lat);go(dt,kp.x+sin(a)*3.2,kp.z+cos(a)*3.2,max(7,kv*1.2),.5);return}
    if(kv>1&&!S.sit||d>12)along(dt);else if(still>.9||S.sit)idle(dt);else{want=0;if(d>3)turn(dt,atan2(kp.x-p.x,kp.z-p.z),3)}
    talk(dt)}
  // Olga does not go to them. She stands where she sees far, steps back from whoever comes near, and calls her copies when there are many
  function shooter(dt){const d=dk(),O=X.olga;if(d>45||stuck>3.5&&d>7&&!seen()||far>5){if(behind())far=0}far=d>26&&!foe?far+dt:0;
    if((foeT-=dt)<=0){foeT=.3;let z=null,n=0;if(!S.room)[z,n]=O.seek(p,kp);foe=z;danger=n;if(n>7&&!S.cine)O.power()}if(foe&&!good(foe)&&!(foe.alt>0&&!foe.dead))foe=null;weak=hp<(weak?.55:.35);if(danger)calm=min(calm,1);
    let near=null,nd=5;if(danger)for(const z of zombies){if(!good(z))continue;const e=D(z.g.position.x,z.g.position.z);if(e<nd){nd=e;near=z}}
    const ry=g.rotation.y;want=0;if(near){const q=near.g.position,a=atan2(p.x-q.x,p.z-q.z);go(dt,p.x+sin(a)*2.4+(kp.x-p.x)*.3,p.z+cos(a)*2.4+(kp.z-p.z)*.3,2.4,.2);say('mback',1,25)}
    else if(foe){spot=null;if(d>15||up!==!!S.up)go(dt,kp.x,kp.z,2.4,6)}
    else if(kv>1&&!S.sit||d>12)along(dt);else if(still>.9||S.sit)idle(dt);
    if(foe){g.rotation.y=ry}O.side(dt,p,g,foe);if(!foe)talk(dt)}
  const seen=()=>{const dx=p.x-X.cam.position.x,dz=p.z-X.cam.position.z;return dx*sin(S.camYaw)+dz*cos(S.camYaw)>0&&hypot(dx,dz)<40};
  function pose(dt){const v=f.dash>0?14:min(want,15);sp+=(v-sp)*min(1,dt*(v>sp?6:9));if(sp<.05)sp=0;
    // two people do not stand in one place
    const dx=p.x-kp.x,dz=p.z-kp.z,d=hypot(dx,dz);if(d<.95&&d>1e-3&&!A.pin&&mode==='with'&&!S.poss&&up===!!S.up){const s=(.95-d)*min(1,dt*8);const nx=p.x+dx/d*s,nz=p.z+dz/d*s;if(free(nx,nz)){p.x=nx;p.z=nz}}
    const y=ground(p.x,p.z);p.y+=(y-p.y)*min(1,dt*14);if(abs(y-p.y)>2.5)p.y=y;g.position.copy(p);const real=dt>0?min(16,hypot(p.x-wx,p.z-wz)/dt):0;wx=p.x;wz=p.z;const s=want>0||f.dash>0?min(sp,real*1.15+.2):0;
    duck+=((S.dk||0)*(foe?0:1)-duck)*min(1,dt*4);f.dk=duck;f.duck=duck>.5;f.room=!!S.room;
    let look=null;if(foe){const q=foe.g.position;look=wr(atan2(q.x-p.x,q.z-p.z)-g.rotation.y)}else if(d<6&&!(spot&&spot.t==='away'))look=wr(atan2(kp.x-p.x,kp.z-p.z)-g.rotation.y);if(look!==null&&abs(look)>1.7)look=null;
    g.visible=true;if(!sw){sh.set(true);sh.pre()}const ev=rig.update({look,dt,speed:s,yaw:g.rotation.y,S:f,time:T});if(!sw)sh.step(dt,f,{speed:s,look,p,ry:g.rotation.y});g.updateMatrixWorld();if(sw){k.wave(T,0,dt,p.y);X.seep(k,dt)}rig.trail(dt,false,0);if(ev&&ev.step&&s>.5)X.foot(cl(.13-dk()/170,0,.13)*min(1,.5+s/9),p)}
  let hs='';function hud(){const on=mode==='with'&&S.started,t=on?(down>0?'d':'')+Math.round(hp*100)+(vis?'':'h')+(who===1?X.sis.st().lv:''):'';if(t===hs)return;hs=t;for(const b of bars){if(!b)continue;b.classList.toggle('on',on);b.classList.toggle('low',on&&(hp<.35||down>0));b.querySelector('i').style.transform=`scaleX(${down>0?1-down/downT:hp})`;b.querySelector('span').textContent=(sw?'Король':X.name(who)+(who===1&&X.sis.st().lv?' '+X.sis.st().lv:''))+(down>0?' встаёт':X.touch?'':' · '+X.key('Backquote'))}
    if(X.touch){let e=document.getElementById('mswap');if(!e&&on){e=document.createElement('button');e.id='mswap';e.textContent='⇄';e.setAttribute('aria-label','Поменяться местами');e.addEventListener('pointerdown',v=>{v.preventDefault();v.stopPropagation();swap()});document.body.appendChild(e)}if(e){e.classList.toggle('on',on&&vis);const q=bars.find(b=>b&&b.offsetWidth);if(q){const c=q.getBoundingClientRect();e.style.left=c.right+10+'px';e.style.top=c.top+c.height/2+'px'}}}}
  for(const b of bars)if(b){const no=()=>{A.finger=false};b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(mode==='with')A.finger=true});for(const n of['pointerup','pointercancel','pointerleave'])b.addEventListener(n,no)}
  return A}
