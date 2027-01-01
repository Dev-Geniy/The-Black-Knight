// ===== the great demons. Each is one simple trade that the eye can read, and one weak moment that comes out of it.
// Рогач runs with his horns down and cannot turn: the back is bare when he has rushed past. Горнило is cold iron; after his own blow he glows, and glowing iron can be struck.
// foes.js moves their bones from the poses told here (K); the small ones (Счётчик, Гребун) live by the common mind of the island in game.js
import {V,cl,sm,rnd,wrap,mix} from './act5.js';
import {boneAt,BONE,foeAnim} from './foes.js';
const {sin,cos,hypot,PI,min,max,atan2,abs,random}=Math;
const P0=o=>({w:1,ax:[-.3,-.3],ay:[0,0],az:[-.25,.25],el:[-.55,-.55],tilt:.18,ty:0,tz:0,hx:0,jaw:.15,y:0,...o}),bump=(t,a,b,c,d)=>sm((t-a)/(b-a))*(1-sm((t-c)/(d-c)));
export const NAMES={rogach:'Рогач',gornilo:'Горнило'};
const HINT={rogach:'Спереди только рога. Отскочи в последний миг и бей в спину: на бегу он не поворачивает.',gornilo:'Холодное железо не взять. Дай ему ударить по земле: пока он светится, бей.'};
const NICK={rogach:'Рога держат удар. Спина голая',gornilo:'Железо холодное: удар не берёт'};
export function makeDemons(E){const {X,S,h,FX,fx,H}=E,va=V();let L=[],rings=[];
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
      for(const q of L)if(q!==z&&!q.dead&&q.hell.on&&hypot(q.g.position.x-p.x-sin(z.a)*2,q.g.position.z-p.z-cos(z.a)*2)<2.4&&!q.ram){q.ram=1;setTimeout(()=>q.ram=0,1500);q.hell.floor&&q.hell.floor();X.hitFoe&&0;q.hp=max(q.max*.05,q.hp-q.max*.12);X.sfx('clang',.8,.5,.05);S.shake=.8}}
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

 // one weak moment never ends the fight: beyond a quarter of his life the blows go shallow
 function tough(z,n,open){if(!open)return min(n,z.max*.02);if(S.bareH)n*=1.35+.2*(S.sword||0);z.took+=n;const c=z.max*(z.cap||.21);return z.took>c?n*.12:n}
 function blood(z){const p=X.chest(z);for(let i=0;i<5;i++)fx.push({o:X.puff(p.clone(),i%2?0x5a0a06:0x1a0605,rnd(.15,.4),.8),t:rnd(.3,.6),s:.8,mat:1,v:V(rnd(-2.4,2.4),rnd(.5,3),rnd(-2.4,2.4))})}
 // the heat runs over the ground in a ring: a leap over it
 function ringStep(dt){for(const r of[...rings]){r.r+=r.v*dt;const d=hypot(h.x-r.x,h.z-r.q),n=ceil(r.r*2.4);for(let i=0;i<n*dt*14;i++){const a=rnd(0,6.28),x=r.x+sin(a)*r.r,q=r.q+cos(a)*r.r;if(E.sp&&E.sp.rim(x-E.C[0],q-E.C[1])>-.3)continue;fx.push({o:X.puff(V(x,H(x,q)+rnd(.1,.7),q),i%3?0xff6a20:0xffc060,rnd(.25,.6),.8,true),t:rnd(.2,.4),s:-.4,mat:1,v:V(sin(a)*4,rnd(.6,2),cos(a)*4)})}
   if(!r.got&&abs(d-r.r)<.75&&h.y-H(h.x,h.z)<.55&&E.up()){r.got=1;E.hit(.13*r.s,r.x,r.q,4,.16);X.sfx('flame',.5,1,.1)}if(r.r>r.R)rings.splice(rings.indexOf(r),1)}}
 const ceil=Math.ceil,MIND={rogach,gornilo};
 return{
  // x, z in the world. o: hp, c: where he lives
  add(k,x,z,o={}){const q=X.foe(k,x,z,{now:1,keep:12});q.max=q.hp=Math.round(q.max*(o.hp||1)*(1+.22*(S.sword||0)));q.bar.visible=false;q.cap=o.cap;q.kind_=k;q.hell=MIND[k](q,o);/* a wide body: the fist reaches it from further off */q.fat=max(0,(q.R||.5)-.55);L.push(q);return q},
  // a small one: it lives by the common mind, only it never forgets the king
  small(k,x,z,o={}){const q=X.foe(k,x,z,{now:o.now??1,keep:13,sight:o.sight||30});q.max=q.hp=Math.round(q.max*(o.hp||1));if(o.prey!==0)q.prey=X.prey;q.small=1;q.lead=o.lead;L.push(q);return q},
  get list(){return L},alive:k=>L.filter(z=>!z.dead&&X.zombies.includes(z)&&(!k||z.tt===k)),
  get great(){return L.find(z=>z.hell&&!z.dead)},
  heal(k){for(const z of L)if(!z.dead){z.hp=min(z.max,z.hp+z.max*k);if(z.hell){set(z,z.kind_==='gornilo'?'walk':'look');z.cd=2.4;z.heat=0;z.hy2=0}}rings=[]},
  // the straight word after two falls
  direct(){const z=L.find(z=>z.hell&&!z.dead);return z?HINT[z.kind_]:null},
  tick(dt){ringStep(dt);for(const z of L)if(z.dead&&z.hell&&!z.off_){z.off_=1;if(z.m)z.m.visible=false;z.hell.on=false;if(z.hell.off)z.hell.off();z.b.glow=1;X.sfx('roar',.8,.5,.1);S.stop=max(S.stop||0,.12);S.hell.row=0}
   for(const z of L)if(z.small&&!z.dead&&!z.cine)E.wall(z.g.position,.35)},
  clear(){for(const z of L){if(z.m)z.m.visible=false;if(X.zombies.includes(z))X.gone(z)}L=[];rings=[]}}}
