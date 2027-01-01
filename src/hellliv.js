// ===== she whom hell calls «Та, что внизу». First a stranger with two blades in the white fog, then the one who walks beside him.
// Her body is the one of possess.js: an unseen armour moves under her and she answers it with her own movements.
// The duel has three parts, and each is one thing to see: 1. she runs out of the fog, and only the ash at her feet betrays her; strike as she strikes. 2. before the heavy blow the blades
// cross behind her head: that is the moment. 3. one blade is gone, she is quicker, and after five blows she has no breath left
import * as THREE from 'three';
import {V,cl,sm,rnd,wrap,mix} from './act5.js';
import {makeShade} from './possess.js';
import {LADY} from './lady.js';
import {SWING,MORE} from './kinganim.js';
const {sin,cos,hypot,PI,min,max,atan2,abs,random,floor}=Math,BL=n=>SWING.find(s=>s.n===n)||MORE[n];
const LIGHT=['right','left','cross','rise'].map(BL),CHOP=BL('chop'),THRUST=BL('thrust');
export function makeLiv(E){const {X,S,h,FX,fx,H}=E;let g=null,k=null,rig=null,sh=null,T=0,on=false,mode='off',sp=0,want=0,look=null,wx=0,wz=0,z=null,Q=null,side=1,sideT=0,cd=0,hitN=0,kv=0,lx=0,lz=0,far=0,step_=0,lift=0;
 const p=V(),f={amp:0,walk:0,slash:0,dash:0,dashAll:.3,swing:null,vk:0,down:0,sit:false,sitPose:1,nuke:null,room:false,cheer:0,slamT:0,throwT:0,rune:[0,0,0],sword:0,dk:0};
 const build=()=>{if(g)return;g=new THREE.Group();g.scale.setScalar(1.2);k=X.buildKing();g.add(k.g);rig=X.makeKing(k);k.carry(0);k.back.visible=false;sh=makeShade({king:k,rig,far:()=>[7,15]})};
 const show=v=>{if(v===on)return;build();on=v;if(v){E.scene.add(g);g.visible=true}else E.scene.remove(g);sh.set(v)};
 const D=(x,y)=>hypot(x-p.x,y-p.z),dk=()=>D(h.x,h.z),toK=()=>atan2(h.x-p.x,h.z-p.z),turn=(dt,a,q=8)=>{g.rotation.y+=wrap(a-g.rotation.y)*min(1,dt*q)};
 const put=(x,y,ry)=>{build();p.set(x,H(x,y),y);g.position.copy(p);if(ry!==undefined)g.rotation.y=ry;k.resetCloth&&k.resetCloth();sp=want=0;wx=x;wz=y};
 const puffs=(n,s=1)=>{for(let i=0;i<n;i++)fx.push({o:X.puff(V(p.x+rnd(-.5,.5),p.y+rnd(.1,1.9),p.z+rnd(-.5,.5)),0xd8dade,rnd(.5,1.1)*s,.5),t:rnd(.4,.9),s:1.8,mat:1,v:V(rnd(-1,1),rnd(0,.7),rnd(-1,1))})};
 const snd=(k_,v,r)=>X.sfx(k_,v*E.vol(p.x,p.z,24),r,.06);
 const swing=(w,late=0)=>{f.swing=w;f.slash=w.T+late;hitN=0;snd('sword',.35,rnd(1.25,1.55))};
 // the smoke leaves her and comes back: one blade or two
 const blade=(i,v)=>{const b=sh.O.bones[LADY.SIDE[i].sw];b.scale.setScalar(v?1:.001)};let one=false;
 function pose(dt){const v=f.dash>0?14:min(want,15);sp+=(v-sp)*min(1,dt*(v>sp?7:10));if(sp<.05)sp=0;const y=H(p.x,p.z)+lift;p.y+=(y-p.y)*min(1,dt*16);if(abs(y-p.y)>2)p.y=y;f.air=lift>.05;f.vy=0;g.position.copy(p);const real=dt>0?min(16,hypot(p.x-wx,p.z-wz)/dt):0;wx=p.x;wz=p.z;const s=want>0||f.dash>0?min(sp,real*1.15+.2):0;
  let l=look===null?null:wrap(look-g.rotation.y);if(l!==null&&abs(l)>1.7)l=null;sh.set(true);sh.pre();const ev=rig.update({look:l,dt,speed:s,yaw:g.rotation.y,S:f,time:T});sh.step(dt,f,{speed:s,look:l,p,ry:g.rotation.y});if(one)blade(0,false);g.updateMatrixWorld();rig.trail(dt,false,0);
  if(ev&&ev.step&&s>.5){step_++;if(E.print)E.print(p.x+cos(g.rotation.y)*.12*(step_%2?1:-1),p.z-sin(g.rotation.y)*.12*(step_%2?1:-1),g.rotation.y,.85);if(s>4)E.dust(p.x,p.z,1,.3,0xb8b4ae,.5)}}
 const go=(a,v,dt)=>{p.x+=sin(a)*v*dt;p.z+=cos(a)*v*dt;return E.wall(p,.4)};

 // ================= the duel
 const set=s=>{const q=Q;q.s=s;q.t=0;q.k=0};
 const openUp=(T_,w=1)=>{set('open');Q.T=T_;Q.w=w;z.took=0;f.slash=0;f.dash=0;f.swing=null;z.open=w};
 // the king's own blow is in the air, and he looks at her
 const parry=()=>S.slash>0&&S.swing&&(()=>{const u=1-S.slash/S.swing.T;return u>.12&&u<.86})()&&abs(wrap(atan2(p.x-h.x,p.z-h.z)-E.hero.rotation.y))<1.15||S.bareH&&X.fist()&&X.fist().t<X.fist().Q.T*.85&&abs(wrap(atan2(p.x-h.x,p.z-h.z)-E.hero.rotation.y))<1.3;
 const clang=()=>{const c=V((p.x+h.x)/2,h.y+1.35,(p.z+h.z)/2);FX.sparks(c,22,[3,2.6,2],7,.08,.35);X.flashAt(c,26,0xfff0d0);X.sfx('clang',.9,1.1,.05);S.stop=max(S.stop||0,.08);S.shake=max(S.shake,.3)};
 function blows(dt,pw,onPar){const w=f.swing;if(!w||f.slash<=0)return;const u=1-f.slash/w.T;if(hitN===0&&u>w.hit-.1&&u<=w.hit+.06&&dk()<2.9&&parry()){hitN=9;clang();onPar();return}if(hitN===0&&u>w.hit){hitN=1;if(dk()<2.25+.5*(w.reach||0)&&abs(wrap(toK()-g.rotation.y))<1.1&&E.up()&&h.y-p.y<1.3){if(E.hit(pw,p.x,p.z,w===CHOP?6:0,w===CHOP?.34:.16)){snd('hit',.8,1.2);Q.got=(Q.got||0)+1}}}}
 function vanish(T_){puffs(12);X.sfx('wraith',.25,1.5,.1);show(false);set('gone');Q.T=T_;z.open=0}
 function duel(dt){const q=Q;q.t+=dt;q.cd-=dt;const t=q.t,d=dk(),hpk=z.hp/z.max;look=atan2(h.x-p.x,h.z-p.z);want=0;
  if(hpk<=.045&&q.s!=='kneel'){set('kneel');f.slash=f.dash=0;f.swing=null;f.down=3;z.open=0;X.sfx('breath',.5,1.5,.1);q.done&&q.done();return}
  const s=q.s;if(s==='kneel'){f.down=3;turn(dt,toK(),3);return}
  if(s==='say'){turn(dt,toK(),7);if(d<4)go(toK()+PI,2.4,dt),want=2.4;if(t>1.3){set(q.ph===1?'gone':'walk');q.T=.6;q.cd=.4}return}
  // out of the fog: the ash at her feet runs towards him before she is seen
  if(s==='gone'){if(t>q.T&&E.up()){const a=E.hero.rotation.y+(random()<.55?rnd(1.5,4.7):rnd(-1,1)),r=12.5;let x=h.x+sin(a)*r,y=h.z+cos(a)*r,n=0;while(E.sp.rim(x-E.C[0],y-E.C[1])>-1&&n++<12){const b=a+n*.5;x=h.x+sin(b)*r;y=h.z+cos(b)*r}put(x,y);g.rotation.y=toK();set('run');q.got=0;snd('breath',.5,1.7)}return}
  if(s==='run'){const v=10.5;if(d>2.4)q.a=toK();if(d<6.2)show(true);if(on){turn(dt,q.a,20);want=v}else{wx=p.x;wz=p.z}go(q.a,v,dt);if((q.du=(q.du||0)-dt)<0){q.du=.055;E.dust(p.x,p.z,2,.35,0xc4c0ba,.8);if(random()<.3)snd('step',.3,1.2);if(E.print)E.print(p.x+rnd(-.1,.1),p.z+rnd(-.1,.1),q.a,.85)}
   if(d<2.9){swing(random()<.5?LIGHT[2]:random()<.5?THRUST:LIGHT[0]);set('cut')}if(t>3)vanish(.8);return}
  if(s==='cut'){f.slash=max(0,f.slash-dt*.86);turn(dt,toK(),t<.2?9:2);if(d>1.5&&t<.45)go(toK(),5*(1-t/.45),dt);blows(dt,.2,()=>{openUp(1.9);if(E.hint('parry'))E.say(E.TXT.liv.parry)});if(q.s!=='cut')return;if(f.slash<=0){if(q.got){if(q.got&&t>.6)vanish(rnd(1.1,1.9))}else openUp(1.3,.8)}return}
  // she is open: the blades hang, she breathes
  if(s==='open'){z.open=q.w;turn(dt,toK(),3);if(t<.25)go(toK()+PI,3*(1-t*4),dt);if(random()<dt*9)fx.push({o:X.puff(V(p.x+sin(g.rotation.y)*.25,p.y+1.72,p.z+cos(g.rotation.y)*.25),0xe8ecf0,rnd(.06,.16),.5),t:.7,s:1.6,mat:1,v:V(sin(g.rotation.y)*.8,.2,cos(g.rotation.y)*.8)});if(t>q.T||z.took>z.max*.118){z.open=0;q.n=0;if(q.ph===1&&hpk<.7){q.ph=2;set('say');E.say(E.TXT.liv.two);puffs(8)}else if(q.ph===2&&hpk<.37){q.ph=3;loseBlade();set('say')}else if(q.ph===1)vanish(rnd(.9,1.7));else{set('back');f.dash=f.dashAll=.26}}return}
  if(s==='back'){if(f.dash>0){f.dash-=dt;go(toK()+PI,12,dt);want=10}else{set('walk');q.cd=rnd(.3,.7)}return}
  // round him, never twice the same way; then a row of blows
  if(s==='walk'){turn(dt,toK(),9);if((q.sd=(q.sd||0)-dt)<0){q.sd=rnd(1,2.2);side=random()<.5?-1:1}const a=toK()+side*(d<4?1.9:1.1),v=d>6.5?5.5:2.2;go(d>6.5?toK():a,v,dt);want=v;if(q.cd<=0&&E.up()&&d<8){q.n=0;q.N=q.ph===3?5:2+floor(random()*2);set(d>3.2?'step':'row')}return}
  if(s==='step'){turn(dt,toK(),14);f.dash=.1;want=11;go(toK(),11,dt);if(d<2.3||t>.9){f.dash=0;set('row')}return}
  if(s==='row'){turn(dt,toK(),f.slash>f.swing?.T*.6?10:3);if(f.slash<=0&&t>(q.ph===3?.1:.16)*(q.n?1:0)){if(q.n>=q.N){if(q.ph===3){openUp(2.6);X.sfx('breath',.5,1.6,.1);if(E.hint('tired'))E.say(E.TXT.liv.tired)}else set('cross');return}swing(LIGHT[(q.n+(q.al||0))%4]);q.n++;q.al=(q.al||0)+(q.n===q.N?1:0);q.t=0}
   if(f.slash>0){f.slash=max(0,f.slash-dt*(q.ph===3?1.12:.92));if(d>1.6)go(toK(),q.ph===3?5.2:4,dt);blows(dt,q.ph===3?.12:.13,()=>{/* steel on steel: the row goes on, but she has lost her step */q.t=-.25;f.slash=min(f.slash,.1)});if(f.slash<=0)q.t=0}return}
  // the blades cross behind her head and stand there for a moment
  if(s==='cross'){if(!q.k){q.k=1;f.swing=CHOP;f.slash=CHOP.T;hitN=0;X.sfx('sword',.5,.7,.05);X.beep(1240,.35,'sine',.09,1.3)}turn(dt,toK(),t<.7?8:2);const T0=.95,hold=CHOP.T*(1-.36);if(t<T0){f.slash=max(hold,f.slash-dt*.9);if(t>.28&&!q.gl){q.gl=1;FX.sparks(V(p.x,p.y+2.15,p.z),10,[3,3,3.4],2.4,.07,.3);X.flashAt(V(p.x,p.y+2.2,p.z),12,0xeaf2ff)}if(d>2.6)go(toK(),2.6,dt),want=2}
   else{f.slash=max(0,f.slash-dt*1.05);if(t<T0+.16&&d>1.7)go(toK(),9,dt);blows(dt,.3,()=>openUp(2.4));if(q.s!=='cross')return;if(f.slash<=0){q.gl=0;q.got&&hitN===1&&d<2.6&&t<9?set('back'):openUp(1.5,.8);q.got=0}}return}}
 // she was struck while the blades were crossed: that is how she is beaten
 const mind=()=>({on:true,keep:1,step(dt){z.g.position.set(p.x,p.y,p.z);z.fy=p.y},hurt(n,by){const q=Q;if(!q||mode!=='duel'||q.s==='kneel'||q.s==='gone'||!on)return 0;if(by==='burn')return 0;if(q.s==='cross'&&q.t>.2){clang();q.gl=0;openUp(2.5);if(E.hint('cross'))E.say(E.TXT.liv.cross);return E.demons.tough(z,n,1)}
   if(z.open){for(let i=0;i<5;i++)fx.push({o:X.puff(V(p.x+rnd(-.2,.2),p.y+1.2+rnd(-.3,.3),p.z+rnd(-.2,.2)),i%2?0x1a1214:0x6a1410,rnd(.1,.26),.7),t:rnd(.3,.6),s:1,mat:1,v:V(rnd(-2,2),rnd(.4,2.2),rnd(-2,2))});return min(E.demons.tough(z,n*1.2*z.open,1),max(0,z.hp-z.max*.03))}
   if((z.nk||0)<E.t){z.nk=E.t+.18;const c=V((p.x*2+h.x)/3,p.y+1.35,(p.z*2+h.z)/3);FX.sparks(c,9,[2.4,2.2,2],5,.07,.25);X.sfx('clang',.4,rnd(1.1,1.5),.1);z.bad=(z.bad||0)+1;if(z.bad===6)E.say(E.TXT.liv.guard)}return 0}});
 let bl=null;function loseBlade(){one=true;const m=new THREE.Mesh(new THREE.BoxGeometry(.045,.95,.012),new THREE.MeshStandardMaterial({color:0xaab4c0,metalness:.85,roughness:.3}));m.userData.own=1;const a=toK()+rnd(1.2,2);bl={m,t:0,x:p.x,y:p.y+1.5,z:p.z,vx:sin(a)*4,vz:cos(a)*4,vy:7};E.st.put(m);clang();E.say(E.TXT.liv.one)}
 function bladeStep(dt){if(!bl||bl.in)return;bl.vy-=15*dt;bl.x+=bl.vx*dt;bl.y+=bl.vy*dt;bl.z+=bl.vz*dt;const y=H(bl.x,bl.z);bl.m.position.set(bl.x,bl.y,bl.z);bl.m.rotation.set(bl.t+=dt*13,0,.5);if(bl.vy<0&&bl.y<y+.34){bl.in=1;bl.m.position.y=y+.32;bl.m.rotation.set(.18,0,.22);X.sfx('clang',.5,1.5,.05);E.dust(bl.x,bl.z,5,.5,0xb8b4ae,.6)}}

 // ================= beside him
 const FEAR=new Set(['smolyan','grebun','counter','flyer']);
 function beside(dt){const d=dk();
  // back to back in the wind: what comes from behind is hers
  if(Q&&Q.back){const a=E.hero.rotation.y,x=h.x-sin(a)*.95,y=h.z-cos(a)*.95;p.x+=(x-p.x)*min(1,dt*11);p.z+=(y-p.z)*min(1,dt*11);want=0;look=null;cd-=dt;let b=null,bd=3.6;for(const q of E.demons.alive().concat(E.flock.alive())){const g_=q.g.position,l=hypot(g_.x-p.x,g_.z-p.z);if(l<bd&&abs(g_.y-p.y)<3){bd=l;b=q}}turn(dt,b?atan2(b.g.position.x-p.x,b.g.position.z-p.z):a+PI,b?12:6);if(f.slash>0){f.slash=max(0,f.slash-dt);const u=1-f.slash/f.swing.T;if(hitN===0&&u>f.swing.hit){hitN=1;if(foe&&!foe.dead){X.hitFoe(foe,max(20,foe.max*.55));snd('hit',.4,1.3)}}}else if(b&&cd<=0){foe=b;swing(LIGHT[random()*4|0]);cd=rnd(.5,.9)}return}kv+=((dt>0?min(12,hypot(h.x-lx,h.z-lz)/dt):0)-kv)*min(1,dt*6);lx=h.x;lz=h.z;look=null;want=0;cd-=dt;if(f.slash>0){f.slash=max(0,f.slash-dt);strikeStep()}
  if(d>19||(far=d>11?far+dt:0)>5){const a=S.camYaw+PI;for(const r of[5,4,3]){const x=h.x+sin(a)*r,y=h.z+cos(a)*r;if(E.sp&&E.sp.rim(x-E.C[0],y-E.C[1])<-.6){put(x,y,S.camYaw);far=0;break}}}
  // the small ones know her: who is near loses his courage, and who stays is struck
  let b=null,bd=9;for(const q of E.demons.alive()){if(q.hell||q.cine)continue;const a=q.g.position,l=D(a.x,a.z);if(l<5&&l>.3){q.kx=(q.kx||0)+(a.x-p.x)/l*dt*3.4;q.kz=(q.kz||0)+(a.z-p.z)/l*dt*3.4}if(l<bd&&hypot(a.x-h.x,a.z-h.z)<11){bd=l;b=q}}
  let G=null,gd=16;for(const q of E.demons.alive())if(q.hell&&q.kind_!=='liv'&&(q.open||q.down_)){const l=D(q.g.position.x,q.g.position.z);if(l<gd){gd=l;G=q}}if(!b&&G){b=G;bd=D(G.g.position.x,G.g.position.z)-(G.R||1)*.6}
  if(b&&E.up()){foe=b;const q=b.g.position,a=atan2(q.x-p.x,q.z-p.z);look=a;turn(dt,a,10);if(bd>1.7){if(f.slash<=0){want=6.4;go(a,6.4,dt)}}else if(cd<=0&&f.slash<=0){swing(LIGHT[random()*4|0]);cd=rnd(.7,1.2)}return}foe=null;
  if(Q&&Q.at){/* she has a place of her own in this scene */const a=atan2(Q.at[0]-p.x,Q.at[1]-p.z),l=D(Q.at[0],Q.at[1]);if(l>.35){const v=min(l*2.4,Q.v||(l>6?6.5:2.6));turn(dt,a,8);go(a,v,dt);want=v}else turn(dt,Q.face!==undefined?Q.face:toK(),4);look=Q.face!==undefined&&l<1?Q.face:toK();return}
  if((sideT-=dt)<0){sideT=rnd(5,11);side=random()<.6?side:-side}const a=E.hero.rotation.y,r=kv>1?1.9:2.1,x=h.x+cos(a)*r*side+sin(a)*(kv>1?.5:-.2),y=h.z-sin(a)*r*side+cos(a)*(kv>1?.5:-.2),l=D(x,y),still=kv<.6;
  if(still&&d<3.4&&d>1.3){turn(dt,toK(),3);look=toK()}else if(l>.3){const a2=atan2(x-p.x,y-p.z),v=min(l*2.4,max(kv*1.2+.6,l>4?7:2));turn(dt,a2,9);go(a2,v,dt);want=v}
  if(d<1&&d>.01){p.x+=(p.x-h.x)/d*(1-d)*min(1,dt*6);p.z+=(p.z-h.z)/d*(1-d)*min(1,dt*6)}}
 let foe=null;function strikeStep(){const w=f.swing,u=1-f.slash/w.T;if(hitN===0&&u>w.hit){hitN=1;if(foe&&!foe.dead){const q=foe.g.position;if(D(q.x,q.z)<2.3+(foe.R||.5)*.7){X.hitFoe(foe,foe.hell?foe.max*.006:max(20,foe.max*.3));snd('hit',.5,1.2)}}}}
 return{get on(){return on},get p(){return p},get g(){return g},get mode(){return mode},get z(){return z},get Q(){return Q},put,show,puffs,f,say_:null,ready:()=>LADY.ready(),
  // the stranger comes for him. done: she is on her knee
  fight(done){build();one=false;blade(0,true);const a=E.at(0,0);z=E.demons.add('brute',a.x,a.z,{mind:mind,name:'liv',hp:16});z.g.visible=false;z.g.scale.setScalar(1);z.R=.55;z.fat=.45;z.cap=.12;z.open=0;z.hp=z.max=1650*(1+.22*(S.sword||0));mode='duel';Q={ph:1,s:'gone',t:0,T:1.2,cd:0,n:0,done};show(false);f.down=0;return z},
  // he fell, and she stands over him
  again(){if(mode!=='duel')return;const q=Q;if(z.hp<z.max*.05)return;f.slash=f.dash=0;f.swing=null;f.down=0;puffs(6);put(h.x+sin(S.camYaw)*5,h.z+cos(S.camYaw)*5);g.rotation.y=toK();show(true);z.open=0;set('say');q.t=-1.6;E.say(E.TXT.liv.again)},
  spare(){if(z){z.hell.on=false;z.off_=1;X.gone(z);const i=E.demons.list.indexOf(z);if(i>=0)E.demons.list.splice(i,1)}z=null;mode='rise';Q={t:0}},
  // from here on she goes with him
  join(x,y){build();lift=0;g.rotation.z=0;one=!!(S.hell&&S.hell.one);if(!one)blade(0,true);if(x!==undefined)put(x,y,S.camYaw);f.down=f.slash=f.dash=0;f.swing=null;mode='with';Q=null;show(true);lx=h.x;lz=h.z},
  stand(at,face,v){Q=at?{at,face,v}:null},
  back(v){if(v){if(!Q||!Q.back)Q={back:1}}else if(Q&&Q.back)Q=null},
  // held up by threads (hell7.js); in the wind (hell8.js) she is a little over the ground too
  hang(x,y,l,ry){build();lift=l;put(x,y,ry);p.y+=l;f.down=f.slash=f.dash=0;f.swing=null;mode='hang';Q=null;show(true)},land(){lift=0;f.down=0;mode='rest'},get lift(){return lift},set lift(v){lift=v},set jerk(v){g&&(g.rotation.y+=.5)},
  blow(a){g.rotation.y=a;swing(CHOP);hitN=9},
  tick(dt){T+=dt;if(mode==='off'){if(on)show(false);return}bladeStep(dt);if(mode==='duel')duel(dt);else if(mode==='hang'){want=0;look=toK();turn(dt,toK(),1.5);g.rotation.z=.08*sin(T*1.7)}else if(mode==='rest'){want=0;g.rotation.z=0;turn(dt,toK(),4);look=toK()}else if(mode==='rise'){Q.t+=dt;f.down=Q.t>1.2?0:3;turn(dt,toK(),4);look=toK();want=0}else beside(dt);if(on)pose(dt);if(z&&z.hell)z.hell.step(dt)},
  clear(){mode='off';lift=0;if(g)g.rotation.z=0;if(on)show(false);z=null;Q=null;bl=null;f.down=0}}}
