// ===== Olga in the field. The king may call her and take her place as he does with Liv (mate.js), and then she shoots: a revolver of six shots, each of them heavy enough to go through three.
// She walks, she never runs, leaps or strikes: all her strength is in the gun and in the two copies of herself that come for a while and shoot beside her.
// Here are her body in the field, her aim and her shots; how she lives in the castle is in consort.js. One body serves both, the companion and the player, for she is never both at once
import * as THREE from 'three';
import {makeBody,makeStand,LADY} from './lady.js';
import {QKIT,QPOSE,QST,QSHUT,QFACE,SC,revolver,gripOf,makeRock} from './consort.js';
import {makeSwirl} from './fitting.js';
import {queenAt} from './arts.js';
const {sin,cos,abs,min,max,hypot,PI,exp,atan2,random}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,wr=a=>atan2(sin(a),cos(a)),rnd=(a,b)=>a+random()*(b-a),pick=l=>l[random()*l.length|0];
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),{B}=LADY;
// ---- the numbers of her strength, measured against the king on the same waves (see the table in src/OLGA.md)
export const Q={WALK:2.4,SEE:36,MAG:6,GAP:.46,LOAD:1.5,DMG:115,MDMG:54,THRU:[1,.75,.6],HEAD:1.6,CLOSE:6,
 // the copies: how long they stay, how long she waits for them again, how fast and how hard they shoot
 STAY:10,REST:38,CGAP:.62,CPOW:.7,
 // the row: two hits in a row on the same one, and the next pull of the trigger gives three bullets at once. SER: how long she may wait between the two and before the third, BURST: the power of each of the three, BGAP: between them (the palm goes over the hammer, as in the arena)
 SER:2.6,BURST:.8,BGAP:.17,
 // the help around the sight with the mouse: how far from the cross (radians) she still takes him, and how close he must be to be shot without aiming
 NUDGE:.075,POINT:2.6,
 // right at the barrel: off the hip, without the sight, harder and with a push; how near, how hard, how long until the next one
 BLANK:2.3,BPOW:1.5,BWAIT:5,
 // walking beside the king she does not hurry
 MGAP:1.15,MPOW:1};

// ===== one body with a revolver. draw(): where it stands and what it does; everything else, the gait, the arm, the skirt, it knows by itself
export function makeGunner(scene){
  const o={far:99,sit:false,look:null,own:true,walk:0,swing:[0,0],sway:0,dy:0,dz:0,step:i=>gait[i]},gait=[[0,0,0,0],[0,0,0,0]],lk=[0,0],bag=['clasp','rest','hip','heart'];
  const O=makeBody(scene,{scale:SC,kit:QKIT,far:()=>[7,15],hung:()=>{O.write(M.pose(0,o));O.gown.step(0,0)}}),M=makeStand(O,{pose:QPOSE,st:QST,long:{heart:7,hip:8},hail:'clasp',bag,first:'clasp',shut:QSHUT,lid:.13,drop:.009}),gun=revolver(),swirl=makeSwirl(O.g),rock=makeRock();
  gripOf(gun.g);O.bones[B.swR].add(gun.g);gun.g.visible=false;O.fin[0]=O.fin[1]=.68;O.hang();O.off=true;
  let ph=0,sp=0,lx=0,lz=0,first=true,wore='';const G={O,M,o,pose:null,sink:0,at:V(),ry:0,kick:0,pit:0,foe:null,aim:0,load:0,shots:Q.MAG,cd:0,gun,swirl,
    get ready(){return O.ready},
    wear(l){const k=JSON.stringify(l);if(k===wore||!O.gown)return;wore=k;O.gown.wear(l)},
    show(v){if(v===!O.off)return;O.off=!v;if(v){first=true;if(O.g.parent!==scene)scene.add(O.g)}},
    tip(out=V()){O.g.updateWorldMatrix(true,true);return gun.g.localToWorld(out.copy(gun.tip))},
    // to: the chest of the one she aims at, or null; look: where the head turns when there is nobody
    draw(dt,x,y,z,ry,to,look,quiet){if(O.off||!O.meshes.length)return;dt=min(dt,.1);if(first){first=false;lx=x;lz=z;sp=0;O.gown.reset()}
      const vx=x-lx,vz=z-lz,real=dt>0?min(4,hypot(vx,vz)/dt):0;lx=x;lz=z;G.at.set(x,y,z);G.ry=ry;sp+=(real-sp)*(1-exp(-dt*9));if(sp<.03)sp=0;
      // the feet go where the body goes, also aside and back while she holds somebody at gunpoint
      const c=cos(ry),s=sin(ry),l=hypot(vx,vz),fz=l>1e-4?(vx*s+vz*c)/l:1,fx=l>1e-4?(vx*c-vz*s)/l:0,LEN=mix(1.02,1.44,cl((sp-1)/1.4));if(l>1e-4){G.fz=mix(G.fz??1,fz,min(1,dt*10));G.fx=mix(G.fx??0,fx,min(1,dt*10))}
      const k=cl(sp/.5);o.walk+=(k-o.walk)*(1-exp(-dt*8));if(o.walk<.004)o.walk=0;ph=(ph+sp*dt/SC/LEN)%1;
      for(let i=0;i<2;i++){const u=(ph+i*.5)%1,A=.29*LEN*cl(sp/1.05,.35,1),q=gait[i],e=u<.6?1-2*u/.6:2*sm((u-.6)/.4)-1,w=u<.6?0:(u-.6)/.4;q[0]=max(-.03,.026+.02*sin(PI*w)+(i?-1:1)*A*e*(G.fx||0)*.6);q[1]=A*e*(G.fz??1);q[2]=sin(PI*w);q[3]=(u<.6?.55*sm((u/.6-.72)/.28):.55*(1-sm(w*1.6)))*max(0,G.fz??1)}
      const arm=to||G.aim>0||G.load>0;o.sway=.74*sin(2*PI*(ph-.05));o.tw=(arm?.03:.105)*cos(2*PI*ph);o.swing[0]=-.088*cos(2*PI*ph)-.018;o.swing[1]=(arm?0:.080)*cos(2*PI*ph)-.018;o.dy=-.008*o.walk*(1-cos(4*PI*ph))-G.sink;o.dz=0;if(G.kick>=1&&!G.kd){rock.hit(G.burst?.62:1);G.kd=1}if(G.kick<1)G.kd=0;rock.step(dt,o);
      const name=G.pose||(G.load>0?'low':to||G.aim>0?'aim':sp>.35?'walk':quiet?null:'low');if(name){if(M.name!==name)M.do(name,99)}else if(!bag.includes(M.name)&&M.name!=='kiss')M.do(pick(bag),rnd(7,11));
      gun.g.visible=!!(name&&name!=='walk')||G.aim>-3;
      o.look=null;if(to){const a=wr(atan2(to.x-x,to.z-z)-ry),d=hypot(to.x-x,to.z-z);G.pit+=(cl(atan2(y+1.40*SC-to.y,d),-.7,1.1)-G.pit)*min(1,dt*14);if(abs(a)<1.7){lk[0]=cl(a,-1.25,1.25);lk[1]=cl(atan2(y+1.62*SC-to.y,d),-.4,.6);o.look=lk}}else{G.pit*=exp(-dt*3);if(look!==null&&look!==undefined){lk[0]=cl(look,-1.1,1.1);lk[1]=.03;o.look=lk}}
      swirl.step(dt);O.g.position.set(x,y,z);O.g.rotation.set(0,ry,0);O.lod();M.mind(dt,o);
      // the arm is one for all who have this pose, so every body sets it just before it is taken
      {const p=QPOSE.aim[1],a=G.pit-rock.arm,c_=cos(a),s_=sin(a);p[1]=.185-.455*s_;p[2]=.455*c_;p[4]=c_;p[5]=s_;p[7]=-s_;p[8]=c_}G.kick=max(0,G.kick-dt*6);
      let b=0;for(let r=dt;r>1e-5;r-=1/60)b=M.pose(min(r,1/60),o);const g_=gun.g.visible;O.fin[1]+=((g_?0:.68)-O.fin[1])*min(1,dt*9);O.write(b);O.gown.step(dt,0)},
    free(){scene.remove(O.g)}};
  return G}

// X: S, hero, scene, zombies, chest(z), hit(z,power,mine,head,dir), swift(), thru(), shot(a,b), trace(), clear(p,q), stand(x,z), ground(x,z), puff(p,gold), say(k,gap), look(), sfx, banner, touch, dt, cam
export function makeOlga(X){const {S,hero,zombies}=X;let rows=0,me=null,two=null,left=0,rest=0,tgt=null,tgtT=0,head=false,sight=false,ser={z:null,n:0,t:0,ready:0},press=false,kills=0,downed=false,user=null,mk=null,nearT=0,tip=0,act=null,bw=0,alt=0,scn=false;const v=V(),w=V();
  const build=()=>{if(!me){me=makeGunner(X.scene);two=[makeGunner(X.scene),makeGunner(X.scene)]}for(const G of[me,...two])G.wear(X.look())};
  const good=z=>!z.dead&&!z.hide&&!z.cine&&!(z.born<1)&&z.g.visible;
  // ---- one shot: it goes on through those who stand behind
  function shoot(G,z,pow,mine,hd,at){const a=G.tip(V()),c=z?X.chest(z):at,d=c.clone().sub(a),L=d.length()||1;d.multiplyScalar(1/L);const l=[];
    if(z){const T=[...Q.THRU,...Array(X.thru()).fill(.5)];l.push([z,1]);if(T.length>1){const more=[];for(const q of zombies){if(q===z||!good(q))continue;v.copy(X.chest(q)).sub(a);const t=v.dot(d);if(t<.5||t>L+14||v.lengthSq()-t*t>(.62*max(1,q.g.scale.x))**2)continue;more.push([t,q])}more.sort((p,q)=>abs(p[0]-L)-abs(q[0]-L));for(let i=1;i<T.length&&more[i-1];i++)l.push([more[i-1][1],T[i]])}}
    G.kick=1;G.gun.dr.rotation.y+=PI/3;X.shot(a,a.clone().addScaledVector(d,l.length>1?max(...l.map(q=>w.copy(X.chest(q[0])).sub(a).dot(d))):L));
    for(const [q,k]of l){if(X.hit(q,pow*k*(hd&&q===z?Q.HEAD:1),mine,hd&&q===z,d)){/* the last shot on a great one has become a scene */G.burst=null;act=null;break}if(mine&&hd&&q===z&&q.dead&&X.finale)X.finale(q,a,d);if(q.dead&&mine&&++kills%5===1)X.say('kill',24)}}
  // ---- her body at a shot: the movements of the queen of the arena (arts.js). They come after the bullet or with it, never before it, so the sight stays where the player put it
  const doAct=(n,T,a=0)=>{act={n,T,t:a}},acted=(G,dt,A_,n,x,y,z,ry,to,still)=>{G.o.kick=A_.leg;G.o.snap=n==='fan'||n==='uolga'?1100:420;G.pose=A_.pose==='aim'?null:A_.pose;if(!G.pose)G.aim=max(G.aim,.1);G.sink=A_.sink;G.draw(dt,x,y+A_.up,z,ry+A_.yaw,to,null,false);G.O.g.rotation.x=A_.lean;G.O.g.rotation.z=A_.roll},
   calm=G=>{G.pose=null;G.sink*=.8;if(G.sink<.004)G.sink=0;G.o.kick=null;G.o.snap=0};
  const loadUp=G=>{if(G.load>0||G.shots>=Q.MAG)return false;G.load=Q.LOAD/X.swift();X.sfx('clang',.10,1.9,.05);return true};
  function drum(G,dt){G.cd-=dt;G.aim-=dt;if(G.blank&&(G.blank.t-=dt)<=0){const b=G.blank;G.blank=null;G.aim=1;if(good(b.z)){const p=b.z.g.position;v.set(p.x-hero.position.x,0,p.z-hero.position.z).normalize();const z=b.z,dx=v.x,dz=v.z;shoot(G,z,Q.BPOW,true,false);if(!z.dead&&!z.cine&&z.type!=='boss'){const k=2.4/max(1,z.T.size);if(!z.in&&z.w<z.way.length){z.kx=(z.kx||0)+dx*k;z.kz=(z.kz||0)+dz*k}z.stun=max(z.stun||0,1)}X.push&&X.push()}}if(G.burst&&(G.burst.t-=dt)<=0){const b=G.burst;b.t=Q.BGAP;G.aim=1.1;shoot(G,b.z&&good(b.z)?b.z:null,Q.BURST,true,b.hd,b.far);if(--b.left<=0){G.burst=null;if(G.shots<=0&&G===me)loadUp(G)}}if(G.load>0&&(G.load-=dt)<=0){G.shots=Q.MAG;X.sfx('clang',.14,1.5,.05)}}
  // ---- whom the player means: the one under the sight, else the one nearest to it, else whoever has come too close
  // with the mouse the cross decides: the one under it, else one very near it, else only one who stands right at her side.
  // On the phone she picks by herself: the one under the sight, else the nearest she faces, else whoever has come too close
  function choose(){const h=hero.position,yaw=S.camYaw,t=X.touch?null:X.trace();head=false;sight=false;if(t&&t.z&&good(t.z)&&X.clear(h,t.z.g.position)){head=t.head;sight=true;return t.z}
    if(!X.touch){const o=X.cam.position,d=X.cam.getWorldDirection(w);let b=null,bs=Q.NUDGE,n=null,nd=Q.CLOSE;for(const z of zombies){if(!good(z))continue;const c=X.chest(z),q=z.g.position;v.copy(c).sub(o);const L=v.length(),k=v.dot(d)/(L||1);if(k>0&&L<Q.SEE+12){const a=Math.acos(min(1,k));if(a<bs&&X.clear(h,q)){bs=a;b=z}}const r=hypot(q.x-h.x,q.z-h.z);if(r<nd&&X.clear(h,q)){nd=r;n=z}}if(b){sight=true;return b}return n}
    let b=null,bs=1e9;for(const z of zombies){if(!good(z))continue;const q=z.g.position,dx=q.x-h.x,dz=q.z-h.z,d=hypot(dx,dz);if(d>Q.SEE)continue;const a=abs(wr(atan2(dx,dz)-yaw));if(d>Q.CLOSE&&a>1.5)continue;if(!X.clear(h,q))continue;const s=(d<Q.CLOSE?d*.35-6:d*.45+a*7)-(z===tgt?1.2:0);if(s<bs){bs=s;b=z}}return b}
  // where a shot with nobody under the cross flies: along the look of the camera
  const ahead=()=>{const d=X.cam.getWorldDirection(V());return X.cam.position.clone().addScaledVector(d,Q.SEE+10)};
  // ---- the copies
  const POS=[[-2.1,1.0],[2.3,1.2]];
  function power(){if(S.she!==2&&user!=='mate')return false;if(left>0)return false;if(rest>0){if(S.she===2){X.beep();X.banner(`Копии вернутся через ${Math.ceil(rest)} с`)}return false}build();if(!me.ready||me.O.off)return false;left=Q.STAY;rest=Q.STAY+Q.REST;
    /* they step out of her, one to each side */two.forEach((G,i)=>{G.at.copy(me.at);G.ry=me.ry;G.shots=99;G.cd=.6+.2*i;G.born=0;G.foe=null;G.aim=1;G.load=0;G.show(true)});X.puff(me.at,true);X.puff(me.at,true);X.sfx('rune',.34,1.35,.05);X.say('copies',8);return true}
  const place=(i,c,s)=>{const p=POS[i];for(const k of[1,.6,.3]){const x=me.at.x+(p[0]*c+p[1]*s)*k,z=me.at.z+(-p[0]*s+p[1]*c)*k;if(X.stand(x,z))return[x,z]}return[me.at.x+(i?.7:-.7)*c,me.at.z-(i?.7:-.7)*s]};
  function away(){left=0;if(two)for(const G of two)if(!G.O.off){X.puff(G.at,true);G.show(false)}}
  function copies(dt){if(rest>0)rest-=dt;if(left<=0)return;if((left-=dt)<=0||me.O.off){away();return}const c=cos(me.ry),s=sin(me.ry),taken=new Set([me.foe]);
    two.forEach((G,i)=>{G.cd-=dt;const [x,z]=place(i,c,s),dx=x-G.at.x,dz=z-G.at.z,d=hypot(dx,dz),m=d>6?d:min(d,((G.born+=dt)<.9?4.2:d>1?2.9:1.4)*dt*(d>.25||G.born<.9?1:0)),nx=G.at.x+(d?dx/d*m:0),nz=G.at.z+(d?dz/d*m:0);
      if(!G.foe||!good(G.foe)||(G.look_=(G.look_||0)-dt)<0){G.look_=.5;let b=null,bs=1e9;for(const q of zombies){if(!good(q))continue;const e=q.g.position,r=hypot(e.x-nx,e.z-nz);if(r>Q.SEE||!X.clear(G.at,e))continue;const k=r+(taken.has(q)?5:0)-(q===G.foe?2:0);if(k<bs){bs=k;b=q}}G.foe=b}taken.add(G.foe);
      let ry=G.ry;if(G.foe){const q=G.foe.g.position,e=wr(atan2(q.x-nx,q.z-nz)-.02-ry);ry+=e*min(1,dt*10);if(G.cd<=0&&abs(e)<.2){G.cd=Q.CGAP/X.swift()*rnd(.9,1.1);G.aim=1;shoot(G,G.foe,Q.CPOW*(user==='mate'?Q.MPOW:1),user!=='mate')}}else ry+=wr(me.ry-ry)*min(1,dt*4);
      G.draw(dt,nx,me.at.y+(X.ground(nx,nz)-X.ground(me.at.x,me.at.z)),nz,ry,G.foe?X.chest(G.foe):null,null,false)})}
  // ---- a thin gold ring under the one she will hit
  function mark(z){if(!mk){mk=new THREE.Mesh(new THREE.RingGeometry(.80,.90,40),new THREE.MeshBasicMaterial({color:0xffc860,transparent:true,opacity:.75,depthWrite:false,side:THREE.DoubleSide}));mk.rotation.x=-PI/2;mk.renderOrder=3;mk.visible=false}if(z&&mk.parent!==X.scene)X.scene.add(mk);mk.visible=!!z;if(z){const p=z.g.position,k=.75*z.g.scale.x;mk.position.set(p.x,p.y+.07,p.z);mk.scale.setScalar(k)}}
  const A={build,power,Q,get me(){return me},get two(){return two},get left(){return left},get rest(){return max(0,rest)},get part(){return left>0?left/Q.STAY:1-cl(rest/Q.REST)},get shots(){return me?me.shots:Q.MAG},get sighted(){return sight&&!!tgt},get row(){return ser.ready>0?2:ser.z?ser.n:0},get loading(){return!!me&&me.load>0},get target(){return tgt},
    // she holds somebody at gunpoint: her face goes to him and not where the feet go
    get aiming(){return!!me&&S.she===2&&me.aim>0},
    trigger(){press=true},reload(){return!!me&&loadUp(me)},
    // the player in her body, called in place of the sword. held: the button is down
    play(dt,held){if(!me)build();user='me';const G=me;if(S.hshot){press=false;return}if(act&&(act.t+=dt)>=act.T)act=null;bw-=dt;drum(G,dt);ser.t-=dt;if(ser.ready>0&&(ser.ready-=dt)<=0){ser.ready=0;ser.z=null;ser.n=0}if(S.room||S.down>0||S.cine){press=false;tgt=null;sight=false;mark(null);return}
      if((tgtT-=dt)<=0||tgt&&!good(tgt)){tgtT=.06;tgt=choose()}const h=hero.position,near=tgt?hypot(tgt.g.position.x-h.x,tgt.g.position.z-h.z):99;
      // with the mouse a pull of the trigger goes where the cross is; the one beside her is shot only when she is not aimed anywhere else
      const pull=press||held,z=!X.touch&&pull&&!sight&&near>Q.POINT?null:tgt;mark(z);G.foe=z;
      if(near<3.2&&(nearT-=dt)<=0){nearT=30;X.say('close',25)}
      // like the sword of the king the revolver answers by itself to whoever is near; on the phone to all she sees
      const want=pull||z&&(X.touch||near<Q.CLOSE);if(!want||G.burst||G.blank)return;if(G.load>0)return void(press=false);if(G.shots<=0){loadUp(G);return}
      const far=z?null:ahead(),a=z?atan2(z.g.position.x-h.x,z.g.position.z-h.z):atan2(far.x-h.x,far.z-h.z),e=wr(a-hero.rotation.y);G.aim=max(G.aim,.7);hero.rotation.y+=e*min(1,dt*16);
      if(G.cd<=0&&abs(e)<.3){press=false;G.cd=Q.GAP/X.swift();G.aim=1.1;
        // he is right at the barrel: from the hip, both hands on the gun, and he flies back
        if(z&&near<Q.BLANK*max(1,z.g.scale.x*.8)&&bw<=0&&!head&&!(ser.ready>0)){bw=Q.BWAIT;G.cd=.78/X.swift();G.blank={z,t:.27};doAct('blank',.8);if(--G.shots<=0)G.shots=0;if(!G.shots)loadUp(G);return}
        // the row: the third pull after two hits on one foe is three bullets
        if(ser.ready>0){ser.ready=0;ser.z=null;ser.n=0;G.burst={z,hd:head,far,left:3,t:.06};doAct('fan',.70,.10);X.award&&X.award('row');X.sfx('clang',.12,2.4,.04);G.shots--;if(G.shots<=0)G.shots=0;return}
        shoot(G,z,1,true,head,far);if(S.cine)return;/* every second one from under the other shoulder; the last one of the field is down: the barrel goes to her lips */if(z&&z.dead&&!X.more())doAct('cool',1.7);else if(++alt%2)doAct('r2',.5,.08);if(z){if(ser.z===z&&ser.t>0)ser.n++;else{ser.z=z;ser.n=1}ser.t=Q.SER;if(ser.n>=2){ser.ready=Q.SER;X.sfx('rune',.2,1.8,.04);if(rows++<3)X.banner('Серия: следующий выстрел даст очередь из трёх пуль')}}else{ser.z=null;ser.n=0}
        if(--G.shots<=0){loadUp(G);if(random()<.3)X.say('load',50)}}},
    // the companion: the same gun with her own mind. foe: whom she has chosen; answers true when she shot
    side(dt,p,g,foe){user='mate';const G=me;drum(G,dt);G.foe=foe;if(!foe||G.load>0)return false;if(G.shots<=0){loadUp(G);return false}const q=foe.g.position,e=wr(atan2(q.x-p.x,q.z-p.z)-.02-g.rotation.y);g.rotation.y+=e*min(1,dt*9);G.aim=max(G.aim,.6);if(G.cd<=0&&abs(e)<.2){G.cd=Q.MGAP*rnd(.9,1.15);G.aim=1.1;shoot(G,foe,Q.MPOW,false);G.shots--;return true}return false},
    seek(p,kp){let b=null,bs=1e9,n=0;for(const z of zombies){if(!good(z)||z.alt>6)continue;const q=z.g.position,d=hypot(q.x-p.x,q.z-p.z);if(d<16)n++;if(d>Q.SEE-4||!X.clear(p,q))continue;const s=d-(z.type==='shaman'||z.type==='spit'||z.type==='skel'?4:0)-(hypot(q.x-kp.x,q.z-kp.z)<4?3:0);if(s<bs){bs=s;b=z}}return[b,n]},
    // the picture. hero: she is where the king's own body would be
    hero(on){if(!on){if(user==='me'){user=null;tgt=null;mark(null);if(me)me.show(false);away()}return}if(!me)build();user='me'},
    after(dt,look){const h=hero.position,dn=S.down>0;if(dn!==downed){downed=dn;X.puff(h,false)}me.show(hero.visible&&!dn&&!S.film);
      const F=S.cine&&S.cine.film,to=F?F.to:me.foe&&(me.aim>0||act)?X.chest(me.foe):null,n=F?F.act:me.load>0&&!S.cine?'load':act?act.n:null,A_=n?queenAt(n,F?F.at:n==='load'?1.2*(1-me.load/(Q.LOAD/X.swift())):act.t):null;
      if(F)me.aim=F.aim?1:0;if(A_)acted(me,dt,A_,n,h.x,h.y,h.z,hero.rotation.y,to);else{calm(me);if(F&&F.pose)me.pose=F.pose;me.draw(dt,h.x,h.y,h.z,hero.rotation.y,to,look,F?true:!X.war())}face(dt);
      if(F&&F.twins)F.twins.forEach((q,i)=>{const G=two[i];if(q&&G.O.off){G.born=0;G.show(true);X.puff(V(q[0],q[1],q[2]),true);X.puff(V(q[0],q[1],q[2]),true)}else if(!q&&!G.O.off){X.puff(G.at,true);G.show(false)}if(q){G.aim=1;G.load=0;G.draw(dt,q[0],q[1],q[2],q[3],to,null,false)}});else if(!S.cine&&scn){scn=false;if(left<=0)away()}if(F&&F.twins)scn=true;copies(dt)},
    // a shot in a scene: the flash, the sound and the trace, the harm is the scene's own. i: which of the three queens
    fire(to,i=-1){const G=i<0?me:two[i],a=G.tip(V());G.kick=1;G.gun.dr.rotation.y+=PI/3;X.shot(a,to.clone());return a},hush(){if(me){me.burst=me.blank=null;me.load=0;me.shots=max(me.shots,1)}act=null},get act(){return act?act.n:''},
    // the same for the companion
    body(){let on=false;return{get on(){return on},stand:null,O:null,pre(){},set(v){if(v===on)return;on=v;if(v){build();user='mate';me.fz=1}else{if(user==='mate'){user=null;/* the copies stay when he goes into her */if(S.she!==2)away()}if(me)me.show(false)}},
      step(dt,f,o){if(!on)return;const p=o.p;me.show(!(f.down>0));me.draw(dt,p.x,p.y,p.z,o.ry,me.foe&&good(me.foe)&&(me.aim>0)?X.chest(me.foe):null,o.look,!X.war());face(dt);copies(dt)}}},
    // she gets up from where she sat behind a swirl of cloth
    cover(){if(me)me.swirl.start(()=>{})},
    // where the words are written
    get spot(){return me&&!me.O.off?me.at:null},
    reset(){left=rest=0;tgt=null;sight=false;ser.z=null;ser.n=ser.ready=0;press=false;if(me)me.burst=null;user=null;downed=false;if(me){me.show(false);me.shots=Q.MAG;me.load=me.cd=0}away();mark(null)}};
  const f3=[.2,0,0];function face(dt){const aim=me.aim>0&&me.foe,t=X.talk()?max(0,.42+.5*sin(performance.now()*.0131)):0;f3[0]+=((aim?-.05:.28)-f3[0])*(1-exp(-dt*3));f3[1]+=((aim?-.45:.05)-f3[1])*(1-exp(-dt*5));f3[2]+=(t-f3[2])*(1-exp(-dt*20));QFACE(f3)}
  return A}
