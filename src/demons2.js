// ===== the demons of the fifth and sixth circles. Шестирукий covers himself and strikes with one arm at a time: meet the blow with a blow, and that hand hangs open; every hand he loses
// is a blow less. The brothers on a chain: one holds, the other strikes, and light runs along the chain to the one who is wounded; drawn tight, it can be cut.
// Терзатель is chained to a soul, and the soul feels his wounds. Вчерашний strikes the same blow at the same place for ever
import * as THREE from 'three';
import {V,cl,sm,rnd,wrap,mix} from './act5.js';
import {boneAt,boneDir,BONE} from './foes.js';
import {foeAnim} from './limber.js';
const {sin,cos,hypot,PI,min,max,atan2,abs,random}=Math,NIL=[0,0,0,0,0,0,0,0,0];
export function more(E,K){const {X,S,h,FX,fx,H}=E,{D,A,face,turn,move,walk,set,steps,spark,tough,blood,P0,bump}=K,va=V(),vb=V();
 const scrap=(p,a,len=1.1,c=0x6a6866)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.05,len,.24),new THREE.MeshStandardMaterial({color:c,metalness:.8,roughness:.4}));m.userData.own=1;m.castShadow=true;E.st.put(m);const q={m,x:p.x,y:p.y,z:p.z,vx:sin(a)*rnd(2,4),vz:cos(a)*rnd(2,4),vy:rnd(5,7),t:rnd(0,3)};scraps.push(q);if(scraps.length>12)E.st.drop(scraps.shift().m)};let scraps=[];
 const scrapStep=dt=>{for(const q of scraps){if(q.in)continue;q.vy-=15*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.t+=dt*9;const y=H(q.x,q.z);q.m.position.set(q.x,q.y,q.z);q.m.rotation.set(q.t,0,.4);if(q.vy<0&&q.y<y+.35){q.in=1;q.m.position.y=y+.3;q.m.rotation.set(rnd(-.4,.4),rnd(0,3),rnd(-.5,.5));X.sfx('clang',.45*E.vol(q.x,q.z),.8,.1);E.dust(q.x,q.z,4,.5)}}};
 // ================= Шестирукий
 const ARM=[{T:1.1,r:2.6,at:2.6,k:.21,b:[BONE.FAR,BONE.HAR],hand:BONE.HAR},{T:1,r:3.2,at:1.4,k:.18,b:[BONE.FAL,BONE.HAL],hand:BONE.HAL},{T:.95,r:2.1,at:2.5,k:.16,b:[19],hand:19},{T:.95,r:2.9,at:1.7,k:.15,b:[21],hand:21},{T:.85,L:7,k:.16,b:[BONE.JAW],hand:BONE.JAW}];
 function sixarm(z){z.R=1.15;z.cd=1.7;z.arms=[0,1,2,3,4];z.b.mold=[];set(z,'guard');let last=-1,left=0;
  const near=()=>z.arms.length,pick=()=>{const l=z.arms.filter(i=>i!==last&&(D(z)<5.2?1:i===4));return l.length?l[random()*l.length|0]:z.arms[random()*z.arms.length|0]};
  const lose=i=>{z.arms=z.arms.filter(q=>q!==i);for(const b of ARM[i].b)z.b.mold[b]=NIL;boneAt(z,ARM[i].b[0],va);E.bits(va,16,[0x5a0a06,0x1a0605],5,.2);FX.sparks(va.clone(),14,[3.4,1.1,.2],5,.09,.6);scrap(va,rnd(0,6.28),i===4?1.5:1.1);z.emb=z.emb||[];z.emb.push(ARM[i].b[0]);X.sfx('roar',.9,.7,.05);X.sfx('hit',.9,.5,.05);S.shake=max(S.shake,.55);S.stop=max(S.stop||0,.1);if(E.hint('arm'))E.say(E.TXT.c5.arm)};
  const start=i=>{set(z,'hit');z.i=i;last=i;z.a=z.g.rotation.y;z.par=0;z.gl=0;z.T=ARM[i].T*(.8+.05*near())*(z.again?.82:1)};
  // u how far the arm is drawn back, n how far the blow has gone
  const pose=(i,u,n,o={})=>{const br=.05*sin(E.t*2),g=1-max(u,n)*.55,c=P0({ax:[-1.25*g-.25+br,-1.25*g-.25-br],ay:[.35*g,-.35*g],az:[.28*g-.15,-.28*g+.15],el:[-1.25*g-.2,-1.25*g-.2],tilt:.12,hx:.05,ex:[[-.55+br,0,.25],[-.5,.3,0],[-.55-br,0,-.25],[-.5,-.3,0],[-.25+br,-.2,-.1]],...o});
   if(i===0){c.ax[1]=-.4-2.3*u+.05*n;c.ay[1]=0;c.az[1]=.12-.25*n;c.el[1]=-.15-.55*u;c.tilt+=-.28*u+.62*n;c.y=-.1*n;c.hx=-.2*n;c.ty=.2*u-.15*n}
   else if(i===1){c.ax[0]=-1.1*u-.65*n;c.ay[0]=-.95*u+.9*n;c.az[0]=.6*u-.1+.25*n;c.el[0]=-.15-.35*u;c.ty=-.8*u+.85*n;c.tilt+=.14*n}
   else if(i===2){c.ex[0]=[-2.1*u+.1*n,0,-.25*u+.3*n];c.ex[1]=[-.9*u+.25*n,0,0];c.ty=-.3*u+.35*n;c.tilt+=.55*n-.1*u;c.y=-.06*n}
   else if(i===3){c.ex[2]=[-.9*u-.5*n,-.9*u+1.1*n,.7*u-.5*n];c.ex[3]=[-.3,0,.3*u];c.ty=.65*u-.7*n;c.tilt+=.16*n}
   else if(i===4){c.ex[4]=[.75*u-.35*n,0,.25*u];c.ty=.4*u-.35*n;c.tilt+=.35*n-.05*u;c.lift=[1,0,.3*n]}return c};
  return{on:true,step(dt){z.t+=dt;z.cd-=dt;scrapStep(dt);const p=z.g.position,t=z.t,s=z.s,d=D(z),up=E.up();let cp=null;z.open=0;
    if(s==='guard'){turn(z,A(z),dt,2.3);if(d>3.3)walk(z,h.x,h.z,d>9?4:2.7,dt);else{z.vv=0;if(d<2)move(z,z.g.rotation.y+PI,1.2,dt)}cp=pose(-1,0,0);
      if(up&&z.cd<=0&&face(z)<.4&&d<8){const n=near();left=n>4?0:n>3?(random()<.5?1:0):n>2?1:2;z.again=0;const i=pick();if(ARM[i].L||d<4.8)start(i);else z.cd=.2}}
    else if(s==='hit'){const a=ARM[z.i],T=z.T;if(t<T*.55){turn(z,A(z),dt,2.8);z.a=z.g.rotation.y}if(!z.m&&t>=T*.25){z.m=a.L?E.lane(p.x,p.z,z.a,1.5,a.L,T*.75,'earth'):E.disc(p.x+sin(z.a)*a.at,p.z+cos(z.a)*a.at,a.r,T*.75,'shadow')}if(z.m&&t<T*.55){if(a.L)z.m.lay(p.x+sin(z.a)*a.L/2,p.z+cos(z.a)*a.L/2,sin(z.a),cos(z.a),1.5,a.L);else z.m.position.set(p.x+sin(z.a)*a.at,H(p.x,p.z),p.z+cos(z.a)*a.at)}
      const u=sm(t/(T*.62))*(1-sm((t-T+.13)/.12)),n=sm((t-T+.1)/.12);cp=pose(z.i,u,n);
      // the iron flashes: this is when to strike against it
      if(!z.gl&&t>T-.42){z.gl=1;boneAt(z,a.hand,va);boneDir(z,a.hand,0,0,.5,vb);va.addScaledVector(vb,z.g.scale.x);FX.sparks(va.clone(),8,[3,2.8,2.4],2,.07,.25);X.flashAt(va.clone(),14,0xfff0d0);X.beep(1180,.2,'sine',.07,1.25)}
      if(a.L&&t>T-.08&&t<T+.06)move(z,z.a,13,dt);
      if(!z.par&&t>T-.28&&t<T+.05&&(E.swinging||E.blowAt>E.t-.2)&&d<4.9&&E.looks(p.x,p.z,1.25)){z.par=1;z.t=max(z.t,T-.02)}
      if(t>=T){const hitNow=!z.par&&up&&(a.L?E.inLane(z.m):E.inDisc(p.x+sin(z.a)*a.at,p.z+cos(z.a)*a.at,a.r-.1,1.5));const i=z.i;if(z.par){boneAt(z,a.hand,va);const c=V((va.x+h.x)/2,h.y+1.5,(va.z+h.z)/2);FX.sparks(c,26,[3,2.5,1.9],8,.08,.4);X.flashAt(c,30,0xffe8c0);X.sfx('clang',1,.8,.05);S.stop=max(S.stop||0,.1);S.shake=max(S.shake,.4);if(E.hint('parry6'))E.say(E.TXT.c5.parry)}else{X.sfx('sword',.7,.5,.08);if(!a.L&&z.i!==3)E.quake(p.x+sin(z.a)*a.at,p.z+cos(z.a)*a.at,1.9,6,.5);if(hitNow&&E.hit(a.k,p.x,p.z,6,.3))z.got=E.t}
       const par=z.par,got=hitNow;set(z,'out');z.i=i;z.W=par?2.5:got?.45:1.15;z.op=par?1.25:got?.5:.9;z.par=0;if(par)left=0}}
    // the hand hangs there with its iron in the ground
    else if(s==='out'){z.open=z.op;const k=1-sm((t-z.W+.25)/.25);cp=pose(z.i,0,k,{jaw:0});cp.tilt+=.06*sin(t*16)*(z.op>1?1:.3);if(z.op>1&&random()<dt*12){boneAt(z,ARM[z.i].hand,va);FX.sparks(va.clone(),1,[2.4,1.6,.8],2,.05,.3)}if(t>z.W){if(left>0&&up){left--;z.again=1;start(pick())}else{set(z,'guard');z.cd=rnd(.5,1)*(.5+.1*near())}}}
    else{/* howl or the floor */const T=s==='howl'?1.5:3,k=sm(t/.25)*(1-sm((t-T+.5)/.5));z.open=1;cp=pose(-1,0,0,{tilt:s==='howl'?-.25*k:.5*k,hx:s==='howl'?-.5*k:.4*k,kneel:s==='howl'?0:.9*k});cp.ty=.3*sin(t*9)*k*(s==='howl');if(t>T){set(z,'guard');z.cd=.5}}
    for(const b of z.emb||[])if(random()<dt*5){boneAt(z,b,va);fx.push({o:X.puff(va.clone(),random()<.5?0xff6a20:0x1a1210,rnd(.08,.2),.8,random()<.5),t:rnd(.4,.9),s:.8,mat:1,v:V(rnd(-.3,.3),rnd(.4,1.1),rnd(-.3,.3))})}
    p.y=H(p.x,p.z);z.cp=cp;foeAnim(z,dt,{at:[h.x,h.y,h.z]});steps(z)},
   hurt(n,by){const o=z.open;if(!o){if(by!=='burn'){spark(z);z.bad=(z.bad||0)+1;if(z.bad===4)X.banner('Закрылся руками. Бей навстречу его удару')}return tough(z,n*.07,0)}blood(z);const m=tough(z,n*1.1*o,1);/* every fifth part of his life is a hand */const k=z.arms.length,low=z.max*.2*(k-1);if(z.hp-m>low)return m;if(z.s!=='out'||!z.arms.includes(z.i))return max(0,z.hp-low-z.max*.01);if(k===1)return z.hp+9;lose(z.i);set(z,'howl');return max(0,z.hp-low)},
   calm(){set(z,'guard');z.cd=2.2},floor(){set(z,'floor')},off(){scraps=[]}}}

 // ================= Терзатель. o.soul: {p: where the soul kneels, cry(): it was hurt, free(): it is free}
 function terz(z,o){z.R=.45;z.cd=rnd(1,2.2);z.side=random()<.5?-1:1;set(z,'look');const sl=o.soul;z.ch=sl?1:0;const wh=E.chain({link:.2,n:44,thick:1.1,c:0x2a1612,hot:0xff3a10}),tip=V();let out=0;
  return{on:true,step(dt){z.t+=dt;z.cd-=dt;const p=z.g.position,t=z.t,s=z.s,d=D(z),up=E.up();let cp=null,want=0;z.open=z.ch?0:1;
    if(s==='look'){turn(z,A(z),dt,6);if((z.sw=(z.sw||0)-dt)<0){z.sw=rnd(1.5,3);z.side*=-1}const far=z.ch?6.2:2.2,a=atan2(p.x-h.x,p.z-h.z)+.35*z.side;let gx=h.x+sin(a)*far,gz=h.z+cos(a)*far;if(sl&&z.ch){const dx=gx-sl.p.x,dz=gz-sl.p.z,l=hypot(dx,dz);if(l>6){gx=sl.p.x+dx/l*6;gz=sl.p.z+dz/l*6}}if(d<26||z.seen){z.seen=1;walk(z,gx,gz,z.ch?3.4:4.6,dt)}
      E.wall(p,.45);cp=P0({ax:[-.5,-.9],az:[-.3,.35],el:[-.7,-.5],tilt:.22,hx:-.05,jaw:.25+.2*max(0,sin(E.t*5))});if(up&&z.cd<=0&&face(z)<.5&&z.seen){if(d<2.5)set(z,'claw');else if(d<9)set(z,'whip')}}
    else if(s==='whip'){const T=.85;if(t<T*.5){turn(z,A(z),dt,5);z.a=z.g.rotation.y}if(!z.m&&t>=T*.5){z.L=min(9.5,d+2);z.m=E.lane(p.x,p.z,z.a,1.15,z.L,T*.5,'earth')}const u=sm(t/(T*.7))*(1-sm((t-T+.1)/.1)),n=sm((t-T+.08)/.1)*(1-sm((t-T-.3)/.3));out=n;cp=P0({ax:[-.4,-.7-2*u-.5*n],ay:[0,.3*u],az:[-.4,.4*u],el:[-.6,-.9*u-.05],tilt:.1-.25*u+.45*n,ty:.35*u-.35*n,jaw:.5*n+.1});
      if(t>=T&&!z.k){z.k=1;X.sfx('sword',.55*E.vol(p.x,p.z,26),1.7,.08);X.sfx('clang',.3*E.vol(p.x,p.z,26),2.1,.08);tip.set(p.x+sin(z.a)*z.L,0,p.z+cos(z.a)*z.L);tip.y=H(tip.x,tip.z)+.2;E.dust(tip.x,tip.z,3,.4,0x6a4a42,.6);if(up&&E.inLane(z.m,.35,1.4))E.hit(.085,p.x,p.z,0,.1)}if(t>T+.65){set(z,'look');z.cd=rnd(1.3,2.5)}}
    else if(s==='claw'){const T=.6;if(!z.m){z.a=z.g.rotation.y;z.m=E.disc(p.x+sin(z.a)*1.1,p.z+cos(z.a)*1.1,1.5,T,'shadow')}const u=sm(t/(T*.7))*(1-sm((t-T+.1)/.1)),n=bump(t,T-.08,T+.04,T+.15,T+.45);cp=P0({ax:[-.5-1.5*u-.6*n,-.5-1.3*u-.6*n],az:[-.5*u,.5*u],el:[-.6,-.6],tilt:.15+.45*n-.1*u,jaw:.8});if(t>=T&&!z.k){z.k=1;X.sfx('sword',.4,1.3,.1);if(up&&E.inDisc(p.x+sin(z.a)*1.1,p.z+cos(z.a)*1.1,1.45))E.hit(.08,p.x,p.z,0,.14)}if(t>T+.5){set(z,'look');z.cd=rnd(.8,1.6)}}
    // the chain is gone: what he did to another comes back to him
    else{const k=sm(t/.2)*(1-sm((t-1.7)/.4));cp=P0({kneel:.7*k,tilt:.45*k,hx:.4*k+.15*sin(t*9)*k,ax:[-1.8*k,-1.8*k],az:[.3*k,-.3*k],el:[-1.5*k,-1.5*k],jaw:.9});if(t>2.1){set(z,'look');z.cd=.6}}
    p.y=H(p.x,p.z);z.cp=cp;foeAnim(z,dt,{at:[h.x,h.y,h.z]});
    boneAt(z,BONE.HAR,va);if(out>.05){vb.set(mix(va.x,tip.x||va.x,out),mix(va.y,tip.y||va.y,out),mix(va.z,tip.z||va.z,out));wh.lay(va,vb,.25*(1-out),.3*(1-out));wh.glow(1.3*out)}else{const a=z.g.rotation.y;vb.set(va.x-sin(a)*1.2+.3*sin(E.t*2),H(va.x,va.z)+.06,va.z-cos(a)*1.2);wh.lay(va,vb,.35,.04,1);wh.glow(0)}if(out&&s!=='whip')out=max(0,out-dt*5)},
   hurt(n,by){if(z.ch){if(by==='burn')return 0;sl.cry();if((z.nk||0)<E.t){z.nk=E.t+.2;X.sfx('hit',.4,.8,.1);z.cd=min(z.cd,.2)}return 0}blood(z);return n*(z.s==='shock'?1.5:1.1)},
   calm(){set(z,'look');z.cd=2},loose(){z.ch=0;set(z,'shock');X.sfx('roar',.5,1.5,.1)},floor(){set(z,'shock')},off(){wh.hide()}}}

 // ================= Вчерашний. o.a where he comes from, o.b where he strikes: [x, z]
 function yester(z,o){z.R=.5;const a0=o.a,b0=o.b,dir=atan2(b0[0]-a0[0],b0[1]-a0[1]),L=hypot(b0[0]-a0[0],b0[1]-a0[1]),RUN=L/7,T=1.0,W=1.9,BACK=L/3.4,ALL=.9+RUN+T+W+BACK;let c=o.off||0;z.cd=9;set(z,'run');z.s='loop';
  return{on:true,keep:1,step(dt){const p=z.g.position,c0=c;if(E.up()||c%ALL>1)c+=dt;const t=c%ALL;if(t<(c0%ALL)){z.k=0;z.k2=0;z.took=0}let cp=null;z.open=0;const u0=.9+RUN,at=k=>{p.x=mix(a0[0],b0[0],k);p.z=mix(a0[1],b0[1],k)};
    if(t<.9){at(0);z.g.rotation.y+=wrap(dir-z.g.rotation.y)*min(1,dt*8);cp=P0({ax:[-.3,-.5],az:[-.1,.1],el:[-.4,-.6],tilt:.05})}
    else if(t<u0){at((t-.9)/RUN);z.g.rotation.y=dir;cp=P0({ax:[-.6,-2.5*sm((t-.9)/RUN*1.5)],az:[-.2,.1],el:[-.7,-.7],tilt:.35,jaw:.8})}
    else if(t<u0+T+W){at(1);const q=t-u0;if(!z.k){z.k=1;z.m=E.disc(b0[0]+sin(dir)*1.3,b0[1]+cos(dir)*1.3,1.9,T*.55,'shadow')}const n=sm((q-T*.45)/.12);cp=P0({ax:[-.4-.2*n,-2.6*(1-n)-.35*n],az:[-.2,.05],el:[-.5,-.6*(1-n)-.05],tilt:-.1*(1-n)+.72*n,hx:.1*n,jaw:.5,step:n,y:-.08*n});
      if(q>=T*.55&&!z.k2){z.k2=1;const x=b0[0]+sin(dir)*1.3,w=b0[1]+cos(dir)*1.3;X.sfx('hit',.5*E.vol(x,w,26),.6,.08);X.sfx('clang',.3*E.vol(x,w,26),1.9,.1);E.bits(V(x,H(x,w)+.1,w),10,[0xbfe6ff,0x8ac8e8],4,.14,1);if(E.up()&&E.inDisc(x,w,1.8))E.hit(.15,p.x,p.z,5,.25)}
      // the blade has frozen into the ground: for a while he cannot pull it out
      if(q>T*.55){z.open=1;cp.tilt+=.04*sin(q*18);if(random()<dt*8)E.bits(V(b0[0]+sin(dir)*1.2,H(b0[0],b0[1])+.2,b0[1]+cos(dir)*1.2),1,[0xdff4ff],2,.07,1)}}
    else{const q=(t-u0-T-W)/BACK;at(1-q);z.g.rotation.y+=wrap(dir+PI-z.g.rotation.y)*min(1,dt*6);cp=P0({ax:[-.3,-.3],az:[-.1,.1],el:[-.3,-.3],tilt:.1,hx:.2})}
    p.y=H(p.x,p.z);z.cp=cp;foeAnim(z,dt,{})},
   hurt(n,by){if(z.open){E.bits(X.chest(z),8,[0xbfe6ff,0x6a8ca0],4,.13);X.sfx('clang',.3,1.7,.1);return min(n*1.2,z.max*.6)}if(by!=='burn'){spark(z,[1.2,1.8,2.4]);z.bad=(z.bad||0)+1;if(z.bad===3&&E.hint('yest'))E.say(E.TXT.c6.ice)}return 0},floor(){},calm(){}}}

 // ================= the brothers. o.P is what they share: the chain
 const LEN=9.5;
 const P1=()=>({hp:3,taut:0,rest:0,cut:0,heal:0,hc:2,a:null,b:null,ch:null,hold:0,fall:0,hx:V(),hk:0}),ring=(z,o)=>{boneAt(z,BONE.CHE,va);boneDir(z,BONE.CHE,0,.16,.2,vb);return o.copy(va).addScaledVector(vb,z.g.scale.x)};
 const e1=V(),e2=V(),e3=V();
 const alive=z=>z&&!z.dead;
 // the chain: it hangs, it is drawn tight, it carries the light to the wounded one
 function chainStep(P,dt){if(!P.ch){P.ch=E.chain({link:.42,n:64,thick:1.25,c:0x5a524c,hot:0xffa040});P.hkc=E.chain({link:.26,n:60,c:0x4a4642})}const {a,b}=P;
  if(P.cut){P.fall=min(1,P.fall+dt*2.2);if(!P.g1){P.g1=V(mix(P.m1.x,a.g.position.x,.25),0,mix(P.m1.z,a.g.position.z,.25));P.ch2=E.chain({link:.42,n:30,thick:1.25,c:0x5a524c})}if(alive(a)){ring(a,e1);e2.set(a.g.position.x-sin(a.g.rotation.y)*1.7,0,a.g.position.z-cos(a.g.rotation.y)*1.7);e2.y=mix(P.m1.y,H(e2.x,e2.z)+.08,P.fall);P.ch.lay(e1,e2,.5,.05,1)}else P.ch.hide();if(alive(b)){ring(b,e1);e2.set(b.g.position.x-sin(b.g.rotation.y)*1.7,0,b.g.position.z-cos(b.g.rotation.y)*1.7);e2.y=mix(P.m1.y,H(e2.x,e2.z)+.08,P.fall);P.ch2.lay(e1,e2,.5,.05,1)}else P.ch2.hide();P.ch.glow(0);return}
  ring(a,e1);ring(b,e2);const pa=a.g.position,pb=b.g.position,d=hypot(pa.x-pb.x,pa.z-pb.z);P.d=d;const tight=P.taut>0;P.ch.lay(e1,e2,tight?.04:max(0,(LEN-d)*.24),tight?.05:0,1);P.ch.glow(tight?.9+.5*sin(E.t*22):P.heal>0?.5:0);
  if(tight){P.taut-=dt;if(random()<dt*26){const k=random();FX.sparks(e3.lerpVectors(e1,e2,k).clone(),1,[3,1.5,.5],2,.05,.3)}if((P.cr=(P.cr||0)-dt)<0){P.cr=.5;X.sfx('groan',.3,1.7,.1);X.sfx('clang',.18,.5,.1)}
   if(P.taut<=0){P.rest=2.2;const a1=atan2(pa.x-pb.x,pa.z-pb.z);b.hell.yank(a1)}}
  else P.rest-=dt;
  // light runs to whoever has lost more
  const fa=a.hp/a.max,fb=b.hp/b.max;if(P.heal>0){P.heal-=dt*1.1;const k=1-max(0,P.heal),q=P.to===a?1-k:k;e3.lerpVectors(e1,e2,q);e3.y-=tight?0:max(0,(LEN-d)*.24)*4*q*(1-q);for(let i=0;i<2;i++)if(random()<dt*60)fx.push({o:X.puff(V(e3.x+rnd(-.1,.1),e3.y+rnd(-.1,.1),e3.z+rnd(-.1,.1)),0xffd070,rnd(.15,.34),.9,true),t:.35,s:.1,mat:1});if(P.heal<=0){const z=P.to;if(alive(z)){z.hp=min(z.max,z.hp+z.max*.07);X.sfx('rune',.25,1.3,.1);FX.sparks(X.chest(z),10,[3,2.2,.9],3,.07,.5)}}}
  else if((P.hc-=dt)<0&&abs(fa-fb)>.05&&min(fa,fb)<.97){P.hc=1.9;P.heal=1;P.to=fa<fb?a:b;if(E.hint('heal'))E.say(E.TXT.c6.heal)}}
 // somebody's blow falls on the chain: his own, or the one of his shadow
 function hitChain(P,x,z,q=1){if(P.cut||P.taut<=0||!P.a)return false;const s=E.seg(P.a.g.position,P.b.g.position,x,z);if(s[2]>2.1||s[3]<.08||s[3]>.95)return false;P.hp-=q;const c=V(s[0],H(s[0],s[1])+1.9,s[1]);FX.sparks(c,24,[3.4,2,.8],8,.08,.45);X.flashAt(c,24,0xffc080);X.sfx('clang',1,.55,.05);S.stop=max(S.stop||0,.07);S.shake=max(S.shake,.35);
  if(P.hp<=0){P.cut=1;P.taut=0;P.heal=0;P.m1=c.clone();X.sfx('cannon',.7,.9,.05);X.thud(1,34);E.bits(c,22,[0x5a524c,0xffa040],7,.16);S.shake=max(S.shake,.8);S.stop=max(S.stop||0,.14);for(const z of[P.a,P.b])if(alive(z)){set(z,'daze');z.cd=1}E.say(E.TXT.c6.cut);S.hell.broC=1}return true}
 function brother(z,o,el){const P=o.P||(o.P=P1());P[el?'a':'b']=z;z.R=el?1.15:.95;z.cd=el?2.6:1.3;z.P=P;set(z,'look');const other=()=>el?P.b:P.a,free=()=>P.cut||!alive(other());
  const hook=V();
  return{on:true,step(dt){z.t+=dt;z.cd-=dt;const p=z.g.position,t=z.t,s=z.s,d=D(z),up=E.up(),O=other();let cp=null;z.open=P.cut?.9:.75;
    if(el&&P.a&&P.b){chainStep(P,dt);if(E.blow&&up)hitChain(P,h.x+sin(E.hero.rotation.y)*.9,h.z+cos(E.hero.rotation.y)*.9)}
    const tight=!P.cut&&P.taut>0;
    if(s==='look'){turn(z,A(z),dt,el?1.9:2.8);const lone=free();
      if(el){/* he stays behind: the brother is his hand */const keep=lone?3.2:8.5;if(tight)cp=P0({ax:[-1.4,-1.4],az:[.2,-.2],el:[-.4,-.4],tilt:-.22,ty:.1*sin(t*14),y:-.08});else{if(d>keep+1)walk(z,h.x,h.z,lone?2.8:2,dt);else if(!lone&&d<5)move(z,z.g.rotation.y+PI,1,dt);cp=P0({ax:[-.35,-.6],az:[-.2,.2],el:[-.5,-.8],tilt:.14,jaw:.2})}
        if(up&&z.cd<=0&&face(z)<.35&&!tight){if(d<4)set(z,'slam');else if(d<13)set(z,'throw')}}
      else{const od=O&&!P.cut?P.d||0:0;
       if(!lone&&od>LEN){/* the chain is out */const a=atan2(O.g.position.x-p.x,O.g.position.z-p.z),q=od-LEN;p.x+=sin(a)*q*min(1,dt*8);p.z+=cos(a)*q*min(1,dt*8);const away=hypot(h.x-O.g.position.x,h.z-O.g.position.z)>LEN+.6;if(away&&!tight&&P.rest<=0){P.taut=3.2;X.sfx('clang',.9,.45,.05);X.thud(.6,40);if(E.hint('taut'))E.say(E.TXT.c6.taut);else X.banner('Цепь натянулась. Руби!')}}
       if(tight){cp=P0({ax:[-1.7,-1.9],az:[-.5,.5],el:[-.2,-.3],tilt:.62,hx:-.4,jaw:.6,ty:.14*sin(t*13)});if(random()<dt*10)E.dust(p.x,p.z,2,.6)}
       else{if(d>2.7)walk(z,h.x,h.z,S.hooked?5.4:lone?4.6:4,dt);else z.vv=0;cp=P0({ax:[-.45,-1.1],az:[-.2,.35],el:[-.6,-.9],tilt:.24});if(up&&z.cd<=0&&face(z)<.45){if(d<3.5)set(z,random()<.55?'chop':'sweep');else if(d<8&&d>4.6&&random()<dt*2)set(z,'leap')}}}}
    // ---- the elder
    else if(s==='throw'){const T=1;if(t<T*.55){turn(z,A(z),dt,2.6);z.a=z.g.rotation.y}if(!z.m&&t>=T*.55){z.L=min(13,d+2.4);z.m=E.lane(p.x,p.z,z.a,1.25,z.L,T*.45,'earth')}const u=sm(t/(T*.75))*(1-sm((t-T+.1)/.1)),n=sm((t-T+.08)/.12)*(1-sm((t-T-.5)/.4));cp=P0({ax:[-.6,-.5-2.2*u-.9*n],az:[-.3,.25*u],el:[-.5,-.7*u-.1],tilt:.1-.25*u+.45*n,ty:.4*u-.35*n,jaw:.5});
      if(t>=T&&!z.k){z.k=1;X.sfx('sword',.7,.5,.05);X.sfx('clang',.5,.8,.05);hook.set(p.x+sin(z.a)*z.L,0,p.z+cos(z.a)*z.L);hook.y=H(hook.x,hook.z)+.3;if(up&&E.inLane(z.m,.4,1.7)&&E.hit(.05,p.x,p.z,0,0)){P.hold=1.7;P.n=0;S.hooked=1;hook.set(h.x,h.y+1.1,h.z);if(alive(P.b))P.b.cd=min(P.b.cd,.25);X.sfx('clang',.8,.7,.05);if(E.hint('held'))E.say(E.TXT.c6.held)}}
      if(z.k){boneAt(z,BONE.HAR,va);if(P.hold>0){P.hold-=dt;S.hooked=1;S.heavy=.01;S.pace=0;hook.set(h.x,h.y+1.1,h.z);P.hkc.lay(va,hook,.05,.05);z.t=min(z.t,T+.3);if(E.blow){P.n++;X.sfx('clang',.6,1.2,.05);FX.sparks(hook.clone(),10,[3,2,1],5,.06,.3)}const lv=E.liv;if(P.hold<.9&&lv.on&&!P.lv){P.lv=1;P.hold=0;E.say(E.TXT.c6.liv)}if(P.n>=2||P.hold<=0||!up){P.hold=0;S.hooked=0;S.heavy=0;X.sfx('clang',.7,1.5,.05);E.bits(hook,8,[0x5a524c],4,.1)}}else if(n>.05){vb.lerpVectors(va,hook,n);P.hkc.lay(va,vb,.3*(1-n),.2*(1-n))}else P.hkc.hide()}if(t>T+1){P.hkc.hide();set(z,'look');z.cd=free()?rnd(1,2):rnd(2.6,4)}}
    else if(s==='slam'){const T=1.05;if(!z.m){z.a=z.g.rotation.y;z.m=E.disc(p.x+sin(z.a)*2.2,p.z+cos(z.a)*2.2,2.6,T,'shadow')}const u=sm(t/(T*.65))*(1-sm((t-T+.12)/.12)),n=sm((t-T+.1)/.12)*(1-sm((t-T-.5)/.4));cp=P0({ax:[-.5-2.2*u-.5*n,-.5-2.2*u-.5*n],az:[-.15,.15],el:[-.6*u-.15,-.6*u-.15],tilt:.1-.28*u+.72*n,y:-.1*n,jaw:.7});if(t>=T&&!z.k){z.k=1;const x=p.x+sin(z.a)*2.2,q=p.z+cos(z.a)*2.2;E.quake(x,q,2.7,10,.8);if(up&&E.inDisc(x,q,2.5))E.hit(.19,p.x,p.z,7,.34)}if(t>T+1){set(z,'look');z.cd=rnd(.7,1.4)}}
    // ---- the younger
    else if(s==='chop'||s==='leap'){const lp=s==='leap',T=lp?.95:.85;if(t<T*.5)turn(z,A(z),dt,4);if(!z.m&&t>T*.3){z.a=z.g.rotation.y;const r=lp?max(2.4,min(d-.6,7.5)):2.1;z.tx=p.x+sin(z.a)*r;z.tz=p.z+cos(z.a)*r;z.sx=p.x;z.sz=p.z;z.m=E.disc(z.tx,z.tz,2.1,T*.7,'shadow')}const u=sm(t/(T*.6))*(1-sm((t-T+.12)/.12)),n=sm((t-T+.1)/.12)*(1-sm((t-T-.45)/.35));cp=P0({ax:[-.6-1*u,-.4-2.4*u+.05*n],az:[-.2,.1-.15*n],el:[-.7,-.6*u-.08],tilt:.12-.25*u+.72*n,y:-.1*n,ty:.3*u-.2*n,jaw:.6});if(lp&&z.m&&t<T){const k=cl((t-T*.4)/(T*.6));if(k>0){p.x=mix(z.sx,z.tx-sin(z.a)*1.5,k);p.z=mix(z.sz,z.tz-cos(z.a)*1.5,k);z.hy2=sin(k*PI)*2;E.wall(p,z.R)}}
      if(t>=T&&!z.k){z.k=1;z.hy2=0;E.quake(z.tx,z.tz,1.9,7,.5);X.sfx('clang',.5,.7,.1);if(up&&E.inDisc(z.tx,z.tz,2))E.hit(.17,p.x,p.z,6,.3)}if(t>T+.75){set(z,'look');z.cd=rnd(.5,1.1)*(free()?.8:1)}}
    else if(s==='sweep'){const T=.75;if(!z.m){z.a=z.g.rotation.y;z.m=E.disc(p.x+sin(z.a)*1.1,p.z+cos(z.a)*1.1,3,T,'shadow')}const k=sm(t/(T*.8))*(1-sm((t-T+.06)/.12)),u=bump(t,T-.05,T+.1,T+.3,T+.7);cp=P0({ty:.85*k-1*u,ax:[-.5,-1.1*k-1.2*u],ay:[0,.9*k-.9*u],az:[-.3,-.6*k+.1],el:[-.6,-.25],tilt:.2+.12*u});if(t>=T&&!z.k){z.k=1;X.sfx('sword',.7,.6,.06);if(up&&E.inDisc(p.x+sin(z.a)*1.1,p.z+cos(z.a)*1.1,2.8,1.3))E.hit(.14,p.x,p.z,6,.3)}if(t>T+.7){set(z,'look');z.cd=rnd(.5,1)}}
    else if(s==='yank'){const k=1-sm(t/.7);move(z,z.a,9*k,dt);z.open=1;cp=P0({tilt:-.5*k+.3*(1-k),ax:[-1.8*k,-1.8*k],az:[-.6,.6],el:[-.3,-.3],hx:-.4*k,jaw:.8});if(random()<dt*20*k)E.dust(p.x,p.z,2,.6);if(t>1.5){set(z,'look');z.cd=.4}}
    else{z.open=1.2;const T=s==='daze'?3.4:2.6,k=sm(t/.3)*(1-sm((t-T+.5)/.5));cp=P0({kneel:.9*k,tilt:.45*k,hx:.35*k+.1*sin(t*4)*k,ax:[-.5,-.5],az:[-.3,.3],el:[-.5,-.5],jaw:.6});if(t>T){set(z,'look');z.cd=.5}}
    if(z.hp<=0)0;p.y=H(p.x,p.z)+(z.hy2||0);z.cp=cp;foeAnim(z,dt,{at:[h.x,h.y,h.z]});steps(z)},
   hurt(n,by){blood(z);return tough(z,n*z.open,1)},yank(a){if(z.dead||z.s==='daze')return;set(z,'yank');z.a=a},
   calm(){P.hold=0;S.hooked=0;P.taut=0;z.hy2=0;set(z,'look');z.cd=2.2;P.hkc&&P.hkc.hide()},floor(){set(z,'floor')},off(){S.hooked=0;if(S.heavy&&P.hold>0)S.heavy=0;P.hold=0;P.hkc&&P.hkc.hide();if(!P.cut&&P.ch&&alive(other())){P.cut=1;P.m1=X.chest(z).clone()}}}}
 E.hitChain=hitChain;return{sixarm,terz,yester,brota:(z,o)=>brother(z,o,1),brotb:(z,o)=>brother(z,o,0)}}
