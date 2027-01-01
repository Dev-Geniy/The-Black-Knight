// ===== the demons of the seventh and the eighth circle. Сшитый comes apart at the seam on his breast. Бесплотный is not seen, only his shadow on the floor, and a shadow needs a fire.
// Панцирник is rock from above and soft underneath: run under him while he is in the air, and he falls on his back. Носильщик limps: strike the bad knee, and all whom he carries fly off.
// Котёл boils; the bung is on his back. Искра runs up and bursts: strike first, and her neighbours get it
import * as THREE from 'three';
import {V,cl,sm,rnd,wrap,mix} from './act5.js';
import {boneAt,boneDir,BONE} from './foes.js';
import {foeAnim} from './limber.js';
const {sin,cos,hypot,PI,min,max,atan2,abs,random}=Math;
export function more3(E,K){const {X,S,h,FX,fx,H}=E,{D,A,face,turn,move,walk,set,steps,spark:clink,tough,blood,P0,bump,list}=K,va=V(),vb=V();
 const T7=()=>E.TXT.c7,T8=()=>E.TXT.c8;
 // the king as the body sees him: x to its right hand, z before it
 const loc=z=>{const p=z.g.position,a=z.g.rotation.y,dx=h.x-p.x,dz=h.z-p.z;return[dx*cos(a)-dz*sin(a),dx*sin(a)+dz*cos(a)]};
 const ground=(z,y=0)=>{const p=z.g.position;p.y=H(p.x,p.z)+y;z.fy=H(p.x,p.z)};

 // ================= Сшитый: a bear's arm that falls like a log, a reaper's arm that goes round. After the log the seam gapes
 function stitched(z,o){z.R=.6;z.cd=rnd(.6,2);z.side=random()<.5?-1:1;z.n=0;set(z,'look');
  return{on:true,step(dt){z.t+=dt;z.cd-=dt;const p=z.g.position,t=z.t,s=z.s,d=D(z),up=E.up();let cp=null;z.open=.55;
    if(s==='look'){turn(z,A(z),dt,4.5);if((z.sw=(z.sw||0)-dt)<0){z.sw=rnd(1.4,3);z.side*=-1}const busy=list().some(q=>q!==z&&q.kind_==='stitched'&&!q.dead&&(q.s==='log'||q.s==='reap'||q.s==='gape')),far=busy?4.6:1.9,a=atan2(p.x-h.x,p.z-h.z)+.5*z.side*(busy?1:.3);if(d<(o.see||19)||z.seen){z.seen=1;walk(z,h.x+sin(a)*far,h.z+cos(a)*far,d>7?4.6:2.8,dt)}E.wall(p,.5);
      for(const q of list())if(q!==z&&!q.dead&&q.R<1){const b=q.g.position,x=p.x-b.x,w=p.z-b.z,l=hypot(x,w);if(l<1.3&&l>.01){p.x+=x/l*(1.3-l)*min(1,dt*6);p.z+=w/l*(1.3-l)*min(1,dt*6)}}
      cp=P0({ax:[-.2+.1*sin(E.t*3+z.side),-.7],az:[-.35,.3],el:[-.25,-.8],tilt:.22,hx:.05,tz:.1*sin(E.t*2.1),jaw:.25});if(up&&z.seen&&z.cd<=0&&face(z)<.5&&!busy){if(d<3.1)set(z,z.n++%2?'reap':'log')}}
    else if(s==='log'){const T=.95;if(t<T*.45){turn(z,A(z),dt,4);z.a=z.g.rotation.y}if(!z.m&&t>=T*.3)z.m=E.disc(p.x+sin(z.a)*1.7,p.z+cos(z.a)*1.7,1.75,T*.7,'shadow');const u=sm(t/(T*.65))*(1-sm((t-T+.11)/.1)),n=sm((t-T+.09)/.11);cp=P0({ax:[-.4-2.35*u-.55*n,-.5],az:[-.3+.25*u,.3],el:[-.5*u-.1,-.7],tilt:.1-.25*u+.7*n,ty:-.35*u+.35*n,y:-.1*n,jaw:.6});
      if(t>=T){const x=p.x+sin(z.a)*1.7,w=p.z+cos(z.a)*1.7;E.quake(x,w,1.7,7,.5);if(up&&E.inDisc(x,w,1.7))E.hit(.12,p.x,p.z,5,.26);set(z,'gape')}}
    // the weight of that arm has drawn him open: the thread shines and gives way
    else if(s==='gape'){z.open=2;const k=1-sm((t-1.5)/.35);cp=P0({ax:[-.95*k,-.3+.6*k],az:[-.5*k-.2,.8*k+.2],el:[-.1,-.3],tilt:.1+.25*k,ty:.35*k+.06*sin(t*17)*k,hx:-.35*k,jaw:.9});z.b.glow=1+1.6*k;if(random()<dt*16){X.chest(z,va);const c=X.chest(z);FX.sparks(c,1,[3,1.4,.4],1.6,.05,.4)}if(t>1.85){z.b.glow=1;set(z,'look');z.cd=rnd(.7,1.5)}}
    else if(s==='reap'){const T=.72;if(!z.m){z.a=z.g.rotation.y;z.m=E.disc(p.x+sin(z.a)*.9,p.z+cos(z.a)*.9,2.5,T,'shadow')}const k=sm(t/(T*.75))*(1-sm((t-T+.07)/.1)),u=bump(t,T-.06,T+.09,T+.25,T+.6);cp=P0({ty:-.85*k+1*u,ax:[-.3,-1.15*k-1.2*u],ay:[0,-.9*k+.9*u],az:[-.3,.6*k-.1],el:[-.3,-.25],tilt:.2+.1*u,jaw:.5});if(t>=T&&!z.k){z.k=1;X.sfx('sword',.5,.9,.08);if(up&&E.inDisc(p.x+sin(z.a)*.9,p.z+cos(z.a)*.9,2.35,1.2))E.hit(.09,p.x,p.z,0,.16)}if(t>T+.55){set(z,'look');z.cd=rnd(.5,1.1)}}
    else{const k=sm(t/.2)*(1-sm((t-1.3)/.4));z.open=1.6;cp=P0({kneel:.7*k,tilt:.4*k,hx:.4*k,ax:[-.6,-.6],jaw:.7});if(t>1.7){set(z,'look');z.cd=.5}}
    ground(z);z.cp=cp;foeAnim(z,dt,{at:[h.x,h.y,h.z]})},
   hurt(n,by){const fr=face(z)<1.25;if(z.s==='gape'&&fr){blood(z);FX.sparks(X.chest(z),12,[3.2,1.5,.4],5,.07,.4);X.sfx('clang',.35,1.7,.1);n*=3;if(z.hp-n<=0){/* the thread is out: every piece goes its own way */z.cutBy=[2,1,cos(z.g.rotation.y),sin(z.g.rotation.y)];if(E.hint('seam'))E.say(T7().seam)}return n}blood(z);return n*(fr?.7:.5)},
   calm(){set(z,'look');z.cd=2;z.b.glow=1},floor(){set(z,'floor')},scald(){z.cutBy=[2,1,1,0];X.kill(z)}}}

 // ================= Бесплотный. o.fires: [{x,z,on,out()}]
 let SHT=null;const shTex=()=>{if(SHT)return SHT;SHT=[0,1].map(up=>{const c=document.createElement('canvas');c.width=256;c.height=512;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,256,512);x.fillStyle=x.strokeStyle='#fff';x.lineCap='round';x.lineJoin='round';x.filter='blur(3px)';
   // head down: the feet are at the lower edge of the picture
   x.beginPath();x.ellipse(128,96,25,38,0,0,7);x.fill();for(let i=-3;i<4;i++){x.lineWidth=6;x.beginPath();x.moveTo(128+i*7,66);x.quadraticCurveTo(128+i*16,44,128+i*(up?26:20),14+abs(i)*9);x.stroke()}
   x.beginPath();x.moveTo(114,120);x.lineTo(142,120);x.lineTo(180,160);x.lineTo(168,290);x.lineTo(182,440);x.lineTo(150,420);x.lineTo(140,500);x.lineTo(116,500);x.lineTo(106,420);x.lineTo(74,440);x.lineTo(88,290);x.lineTo(76,160);x.closePath();x.fill();
   for(const s of[-1,1]){const P=up?[[128+s*46,166],[128+s*88,104],[128+s*72,34]]:[[128+s*46,166],[128+s*78,250],[128+s*74,338]];x.lineWidth=20;x.beginPath();x.moveTo(...P[0]);x.lineTo(...P[1]);x.lineTo(...P[2]);x.stroke();for(let i=-2;i<3;i++){x.lineWidth=5;x.beginPath();x.moveTo(...P[2]);x.lineTo(P[2][0]+i*9,P[2][1]+(up?-34:46));x.stroke()}}
   const t=new THREE.CanvasTexture(c);t.flipY=false;return t});return SHT};
 function bodiless(z,o){z.R=.6;z.cd=2.5;z.side=1;z.lit=1;z.sees=0;set(z,'walk');z.g.visible=false;z.ey=[];
  const G=new THREE.PlaneGeometry(1,1,6,14),mk=i=>{const m=new THREE.Mesh(G,new THREE.MeshBasicMaterial({color:0x020103,alphaMap:shTex()[i],transparent:true,depthWrite:false,opacity:0,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,fog:false,side:2}));m.frustumCulled=false;m.renderOrder=2;E.scene.add(m);return m},SH=[mk(0),mk(1)],uv=G.attributes.uv,P=G.attributes.position;
  const near=()=>{let b=null,bd=1e9;const p=z.g.position;for(const f of o.fires)if(f.on){const l=hypot(f.x-p.x,f.z-p.z);if(l<bd){bd=l;b=f}}return[b,bd]};
  const lay=()=>{const p=z.g.position,[f,l]=near();z.fire=f;const a=f?atan2(p.x-f.x,p.z-f.z):0,L=min(8,3.2+l*.28),W=2.5+l*.07,ux=sin(a),uz=cos(a);for(let i=0;i<P.count;i++){const u=uv.getX(i),v=uv.getY(i),r=L*v,w=(u-.5)*W*(1+.35*v),x=p.x+ux*r+uz*w,y=p.z+uz*r-ux*w;P.setXYZ(i,x,H(x,y)+.035,y)}P.needsUpdate=true;z.lit+=(cl(1.35-l/(o.reach||13))*(f?1:0)-z.lit)*.2};
  const show=T=>{z.sees=max(z.sees,T)};z.show=show;
  return{on:true,keep:0,step(dt){z.t+=dt;z.cd-=dt;z.sees-=dt;const p=z.g.position,t=z.t,s=z.s,d=D(z),up=E.up(),rage=z.hp<z.max*.5;let cp=P0({}),raise=0;z.open=.7;
    if(o.tame&&!z.woke){/* the first shadow goes round the fire alone */const f=o.fires[0];z.aa=(z.aa||0)+dt*.55;p.x=f.x+sin(z.aa)*4.2;p.z=f.z+cos(z.aa)*4.2;z.g.rotation.y=z.aa+PI/2}
    else if(s==='walk'){turn(z,A(z),dt,5);if((z.sw=(z.sw||0)-dt)<0){z.sw=rnd(1.4,3);z.side*=-1}const a=atan2(p.x-h.x,p.z-h.z)+.55*z.side,far=z.cd>.5?5.2:1.7;walk(z,h.x+sin(a)*far,h.z+cos(a)*far,rage?5:4,dt);E.wall(p,.6);if((z.st=(z.st||0)-dt*(z.vv||0))<0){z.st=2;X.sfx('step',.16*E.vol(p.x,p.z,16),.6,.1);E.dust(p.x,p.z,1,.3,0x6a5a4a,.5)}
      if(up&&z.cd<=0&&d<2.7)set(z,'claw')}
    // the shadow lifts its arms: that is all he lets one see
    else if(s==='claw'){const T=rage?.85:1;raise=sm(t/.18);if(t<T*.55)turn(z,A(z),dt,4);if(t>T*.25&&!z.k2){z.k2=1;X.sfx('breath',.4,.5,.05)}cp=P0({ax:[-2.5*sm(t/.5),-2.5*sm(t/.5)],el:[-.3,-.3]});if(t>=T){z.a=z.g.rotation.y;X.sfx('sword',.7,.7,.06);const x=p.x+sin(z.a)*1.3,w=p.z+cos(z.a)*1.3;if(up&&E.inDisc(x,w,2.2,1.8))E.hit(.17,p.x,p.z,5,.3);set(z,'spent')}}
    else if(s==='spent'){z.open=1.3;raise=0;cp=P0({ax:[-.9,-.9],tilt:.7,el:[-.1,-.1]});if(t>(rage?1.15:1.5)){z.n=(z.n||0)+1;set(z,'walk');z.cd=rnd(1,2)*(rage?.7:1);if(rage&&!z.blew&&o.fires.filter(f=>f.on).length>1){z.blew=1;set(z,'blow')}}}
    // he goes to a fire and puts it out
    else if(s==='blow'){const f=z.tf||(z.tf=near()[0]);if(f){const l=walk(z,f.x,f.z,6.5,dt);turn(z,atan2(f.x-p.x,f.z-p.z),dt,6);z.open=1;if(l<1.9){z.bt=(z.bt||0)+dt;raise=1;if(z.bt>.6){f.on=0;f.out&&f.out();X.sfx('breath',.9,.6,.05);set(z,'walk');z.cd=1.4;if(E.hint('blow'))E.say(T7().blow)}}}if(t>6)set(z,'walk')}
    else{show(.2);z.open=1.4;const k=sm(t/.25)*(1-sm((t-2)/.5));cp=P0({kneel:.9*k,tilt:.5*k,hx:.4*k,ax:[-1.2,-1.2],el:[-1.2,-1.2]});if(t>2.6){set(z,'walk');z.cd=.6}}
    ground(z);z.cp=cp;foeAnim(z,dt,{at:[h.x,h.y,h.z]});lay();z.g.visible=z.sees>0;z.rs=(z.rs||0)+(raise-(z.rs||0))*min(1,dt*12);const op=.86*z.lit*(1-.12*max(0,sin(E.t*11)));SH[0].material.opacity=op*(1-z.rs);SH[1].material.opacity=op*z.rs;SH[0].visible=!z.dead;SH[1].visible=!z.dead},
   hurt(n,by){if(o.tame&&!z.woke){z.woke=1;z.cd=.8;set(z,'walk')}show(.55);for(let i=0;i<8;i++)fx.push({o:X.puff(X.chest(z).add(V(rnd(-.5,.5),rnd(-.8,.8),rnd(-.5,.5))),i%3?0x2a2632:0xa8c0ff,rnd(.15,.45),.8),t:rnd(.4,.8),s:1,mat:1,v:V(rnd(-2,2),rnd(.2,2),rnd(-2,2))});X.sfx('groan',.35,1.5,.1);return tough(z,n*z.open*1.1,1)},
   calm(){set(z,'walk');z.cd=2.4},floor(){set(z,'floor')},off(){for(const m of SH){E.scene.remove(m);m.material.dispose()}G.dispose();z.g.visible=true}}}

 // ================= Панцирник. o.lay: he lies on his back and cannot get up
 function shellback(z,o){z.R=1.35;z.cd=1.8;z.hy=0;set(z,o.lay?'back':'crawl');if(o.lay)z.T_=1e9;
  const F=(x={})=>({p:1.34,y:.34,...x});
  return{on:true,step(dt){z.t+=dt;z.cd-=dt;const p=z.g.position,t=z.t,s=z.s,d=D(z),up=E.up(),rage=z.hp<z.max*.5;let cp=null,hy=0;z.open=0;
    if(s==='crawl'){turn(z,A(z),dt,rage?1.7:1.3);if(d>4)walk(z,h.x,h.z,rage?3.6:2.8,dt);else z.vv=0;cp={four:F(),jaw:.2};if(up&&z.cd<=0&&face(z)<.5){if(d<3.6)set(z,'stomp');else if(d<13)set(z,'coil')}}
    // he gathers himself: the place where he comes down is shown, and the way under him is free
    else if(s==='coil'){const T=rage?.85:1.05;if(t<T*.6){turn(z,A(z),dt,3);z.a=z.g.rotation.y}if(!z.m&&t>=T*.35){z.L=cl(d+2.2,6.5,12.5);z.sx=p.x;z.sz=p.z;let L=z.L;while(L>4&&E.sp.rim(p.x+sin(z.a)*L-E.C[0],p.z+cos(z.a)*L-E.C[1])>-1.8)L-=.5;z.L=L;z.tx=p.x+sin(z.a)*L;z.tz=p.z+cos(z.a)*L;z.m=E.disc(z.tx,z.tz,3,T*.65+1.05,'shadow')}if(z.m&&t<T*.6){z.tx=p.x+sin(z.a)*z.L;z.tz=p.z+cos(z.a)*z.L;z.m.position.set(z.tx,H(z.tx,z.tz),z.tz)}const k=sm(t/T);cp={four:F({y:.34+.16*k}),hx:-.2*k,jaw:.6*k,tilt:-.12*k};if(t>=T){set2('fly');X.sfx('roar',.7,.6,.06);E.dust(p.x,p.z,10,1.6)}}
    else if(s==='fly'){const T=1.05,u=cl(t/T);p.x=mix(z.sx,z.tx,u);p.z=mix(z.sz,z.tz,u);hy=sin(u*PI)*4.3;cp={four:F({p:.75-.5*u,y:.0,hl:[-.5,1.15+.1*sin(t*20),.35,1],hr:[.5,1.15+.1*sin(t*20+1),.35,1]}),jaw:1,hx:-.3};
      if(up&&u>.12&&u<.9&&d<2.1){if(!z.under){z.under=1;X.sfx('sword',.3,1.5,.1)}if(E.blow&&!z.cutb){z.cutb=1;X.hitFoe(z,z.max*.09);z.und=1}}
      if(t>=T){const un=z.under;z.under=0;z.cutb=0;if(un){E.quake(p.x,p.z,3,12,.8);X.sfx('groan',.9,.5,.05);set(z,'back');z.T_=rage?3.8:4.6;if(E.hint('belly'))E.say(T7().belly)}else{E.quake(p.x,p.z,3.4,14);if(up&&E.inDisc(p.x,p.z,3,1.7))E.hit(.24,p.x,p.z,8,.4);set(z,'sit')}}}
    else if(s==='sit'){cp={four:F({y:.44}),jaw:.3,hx:.2};if(t>1.1){set(z,'crawl');z.cd=rnd(.5,1.2)}}
    // upside down, soft side to the sky
    else if(s==='back'){z.open=1.15;const T=z.T_,w=T>99?0:sm((t-T+.5)/.5);cp={four:F({back:1-w}),jaw:.7,hx:.15*sin(t*5)};if(random()<dt*6)E.dust(p.x+rnd(-1,1),p.z+rnd(-1,1),1,.5);if(t>T){set(z,'crawl');z.cd=.9;E.dust(p.x,p.z,8,1.6)}}
    else if(s==='stomp'){const T=.85;if(!z.m){z.a=z.g.rotation.y;z.m=E.disc(p.x+sin(z.a)*1.8,p.z+cos(z.a)*1.8,2.7,T,'shadow')}const u=sm(t/(T*.65))*(1-sm((t-T+.1)/.1));cp={four:F({p:1.34-.55*u,y:.34-.25*u,hl:[-.34,.9,.95,u],hr:[.34,.9,.95,u]}),jaw:.6*u,hx:-.3*u};if(t>=T&&!z.k){z.k=1;E.quake(p.x+sin(z.a)*1.8,p.z+cos(z.a)*1.8,2.7,10,.7);if(up&&E.inDisc(p.x+sin(z.a)*1.8,p.z+cos(z.a)*1.8,2.6))E.hit(.17,p.x,p.z,7,.34)}if(t>T+.8){set(z,'crawl');z.cd=rnd(.6,1.2)}}
    else{cp={four:F({y:.5}),hx:.5};if(t>2){set(z,'crawl');z.cd=.6}}
    ground(z,hy);z.hy=hy;z.cp=cp;foeAnim(z,dt,{at:[h.x,h.y,h.z]});steps(z)},
   hurt(n,by){if(z.und){z.und=0;blood(z);return n}if(!z.open){if(by!=='burn'){clink(z,[1.6,1.5,1.4]);z.bad=(z.bad||0)+1;if(z.bad===4)X.banner('Сверху один камень. Пробеги под ним, когда он прыгнет')}return tough(z,n*.05,0)}blood(z);return tough(z,n*1.2,1)},
   calm(){if(!o.lay||z.T_<99){set(z,'crawl');z.cd=2.2}},floor(){z.T_=3.4;set(z,'back')}};
  function set2(s){z.s=s;z.t=0;z.k=0;z.took=0;z.sx=z.g.position.x;z.sz=z.g.position.z}}

 // ================= Искра. o.ride: [who carries her, place]
 function burst(z){if(z.gone)return;z.gone=1;const p=z.g.position,c=V(p.x,p.y+.8,p.z);X.sfx('cannon',.4*E.vol(p.x,p.z,30),1.5,.12);X.sfx('flame',.4*E.vol(p.x,p.z,30),1.2,.1);FX.sparks(c,26,[3.6,1.6,.4],8,.1,.5);X.flashAt(c,26,0xff9040);X.Z.wave(V(p.x,p.y,p.z),2.6,0xff8a40,.3);E.bits(c,7,[0x1a1210,0xff6a20],6,.16);S.shake=max(S.shake,.22*E.vol(p.x,p.z,16));if(E.up()&&hypot(h.x-p.x,h.z-p.z)<2.1&&abs(h.y-p.y)<2)E.hit(.075,p.x,p.z,4,.18);
  for(const q of list()){if(q===z||q.dead||q.gone)continue;const a=q.g.position,l=hypot(a.x-p.x,a.z-p.z);if(q.kind_==='spark'){if(l<3.1&&!q.ride&&!(q.fuse>0)){q.fuse=rnd(.12,.24);q.kv2=[(a.x-p.x)/(l||1)*4,(a.z-p.z)/(l||1)*4]}}else if(l<2.6+(q.R||.5)&&q.hell&&q.hell.blast)q.hell.blast()}X.kill(z)}
 function spark(z,o){z.R=.35;z.ride=o.ride||null;z.fuse=0;z.w=rnd(0,9);z.sp=rnd(5.2,7);z.s='run';z.t=0;z.g.scale.multiplyScalar(rnd(.9,1.12));const s0=z.g.scale.x;
  return{on:true,keep:1,step(dt){z.t+=dt;const p=z.g.position,d=D(z),up=E.up();let cp;z.open=0;z.b.glow=1.1+.3*sin(E.t*9+z.w);
    if(z.ride){cp={w:1,kneel:.9,ax:[-2.4+.5*sin(E.t*7+z.w),-2.4+.5*sin(E.t*7+z.w+2)],az:[-.4,.4],el:[-.3,-.3],tilt:.1,jaw:.6};z.cp=cp;foeAnim(z,dt,{at:[h.x,h.y,h.z]});return}
    if(z.fl){/* thrown: it turns over in the air */const f=z.fl;f.t+=dt;f.v[1]-=15*dt;p.x+=f.v[0]*dt;p.y+=f.v[1]*dt;p.z+=f.v[2]*dt;E.wall(p,.4);cp=P0({ax:[-2.6,-2.6],az:[-.8,.8],el:[-.2,-.2],tilt:.3*sin(f.t*9),jaw:1});const g=H(p.x,p.z);if(p.y<=g){p.y=g;z.fl=null;E.dust(p.x,p.z,3,.5)}z.cp=cp;z.hy=max(0,p.y-g);foeAnim(z,dt,{});return}
    if(z.fuse>0){z.fuse-=dt;if(z.kv2){p.x+=z.kv2[0]*dt;p.z+=z.kv2[1]*dt;E.wall(p,.35)}const k=1+.35*abs(sin(z.fuse*40));z.g.scale.setScalar(s0*k);z.b.glow=3.5;cp=P0({ax:[-.6,-.6],az:[-1.2,1.2],tilt:-.1,jaw:1});ground(z);z.cp=cp;foeAnim(z,dt,{});if(z.fuse<=0)burst(z);return}
    if(up&&z.t>.3){const a=A(z)+.5*sin(E.t*2.3+z.w);z.g.rotation.y+=wrap(a-z.g.rotation.y)*min(1,dt*6);const v=min(z.sp,z.t*9);p.x+=sin(z.g.rotation.y)*v*dt;p.z+=cos(z.g.rotation.y)*v*dt;E.wall(p,.35);for(const q of list())if(q!==z&&!q.dead&&q.kind_==='spark'&&!q.ride){const b=q.g.position,x=p.x-b.x,w=p.z-b.z,l=hypot(x,w);if(l<.8&&l>.01){p.x+=x/l*(.8-l)*.5;p.z+=w/l*(.8-l)*.5}}if(d<1.5){z.fuse=.5;z.kv2=null;X.beep(900,.4,'sine',.05,2)}if(random()<dt*5)fx.push({o:X.puff(V(p.x,p.y+1.2,p.z),0xff8a30,rnd(.05,.14),.9,true),t:rnd(.3,.6),s:.1,mat:1,v:V(rnd(-.4,.4),rnd(.5,1.4),rnd(-.4,.4))})}
    cp=P0({ax:[-1.5+.4*sin(E.t*12+z.w),-1.5-.4*sin(E.t*12+z.w)],az:[-.5,.5],el:[-.2,-.2],tilt:.3,jaw:.8});ground(z);z.cp=cp;foeAnim(z,dt,{at:[h.x,h.y,h.z]})},
   hurt(n,by){if(z.gone)return n;/* struck first: it flies from him and bursts among its own */if(!(z.fuse>0)){const p=z.g.position,a=atan2(p.x-h.x,p.z-h.z);z.ride=null;z.fl=null;z.fuse=.34;z.kv2=[sin(a)*11,cos(a)*11];X.sfx('hit',.5,1.5,.1);if(E.hint('spark'))E.say(T8().spark)}return 0},
   calm(){z.t=-1.5},floor(){}}}

 // ================= Носильщик: o.n small ones on his back
 function carrier(z,o){z.R=1.7;z.cd=2;z.kn=0;set(z,'go');z.rd=[];let call=o.call;const N=o.n??10;
  const load_=()=>{z.rd=[];for(let i=0;i<N;i++){const q=call(z,i);z.rd.push(q)}};const drop=(n,a,v=6)=>{let c=0;for(let i=z.rd.length-1;i>=0&&c<n;i--){const q=z.rd[i];if(!q||q.dead||!q.ride)continue;q.ride=null;const b=a+rnd(-.5,.5),k=v*rnd(.7,1.25);q.fl={t:0,v:[sin(b)*k,rnd(4,7),cos(b)*k]};q.t=0;c++}return c};
  z.left=()=>z.rd.filter(q=>q&&!q.dead&&q.ride).length;
  const knee=out=>{boneAt(z,BONE.FTR,out);out.y+=.4*z.g.scale.x;return out},kv=V();z.knee=()=>knee(V());z.lamp=E.lamp(z.g.position.x,0,z.g.position.z,0,0xff7a30,9,.2);
  return{on:true,step(dt){if(!z.rd.length&&!z.ld){z.ld=1;load_()}z.t+=dt;z.cd-=dt;const p=z.g.position,t=z.t,s=z.s,d=D(z),up=E.up(),rage=z.hp<z.max*.5;let cp=null;z.open=0;const F=(x={})=>({p:1.1,y:.1,limp:1,...x});
    if(s==='go'){turn(z,A(z),dt,rage?1.15:.9);if(d>4.4)walk(z,h.x,h.z,rage?3.4:2.7,dt);else z.vv=0;cp={four:F(),jaw:.2};if(up&&z.cd<=0){const f=face(z);if(z.left()&&d<15&&d>4&&f<.9&&random()<.7)set(z,'buck');else if(d<4.8&&f<.7)set(z,'paw');else if(d<4.2)set(z,'sway');else z.cd=.3}}
    // he throws some of them at the king
    else if(s==='buck'){const T=.95,k=sm(t/.6)*(1-sm((t-T+.1)/.12)),u=bump(t,T-.06,T+.08,T+.3,T+.8);if(t<.5)turn(z,A(z),dt,1.4);cp={four:F({y:.1+.22*k-.12*u,p:1.1+.15*k-.3*u}),hx:.4*k-.5*u,jaw:.9};if(t>=T&&!z.k){z.k=1;X.sfx('roar',.7,.8,.06);drop(rage?4:3,A(z),max(5,d*.85));E.dust(p.x,p.z,8,1.6)}if(t>T+.9){set(z,'go');z.cd=rnd(2.2,3.4)}}
    else if(s==='paw'){const T=1;if(!z.m){z.a=z.g.rotation.y;z.m=E.disc(p.x+sin(z.a)*3.1,p.z+cos(z.a)*3.1,2.8,T,'shadow')}const u=sm(t/(T*.65))*(1-sm((t-T+.11)/.11));cp={four:F({rear:.75*u}),jaw:.7,hx:-.2*u};if(t>=T&&!z.k){z.k=1;const x=p.x+sin(z.a)*3.1,w=p.z+cos(z.a)*3.1;E.quake(x,w,3,12,.9);if(up&&E.inDisc(x,w,2.7))E.hit(.2,p.x,p.z,8,.36)}if(t>T+.9){set(z,'go');z.cd=rnd(.8,1.5)}}
    // whoever stands at his side is pushed away with the hip
    else if(s==='sway'){const T=.9;if(!z.m)z.m=E.disc(p.x,p.z,3.4,T,'earth');const k=sm(t/(T*.7))*(1-sm((t-T+.1)/.1)),u=bump(t,T-.06,T+.08,T+.2,T+.6);cp={four:F({y:.1+.1*k}),tz:.35*k-.45*u,ty:.3*k-.4*u};if(t>=T&&!z.k){z.k=1;X.thud(.8,40);E.dust(p.x,p.z,10,2.6);if(up&&E.inDisc(p.x,p.z,3.3,1.3))E.hit(.12,p.x,p.z,6,.42)}if(t>T+.7){set(z,'go');z.cd=rnd(.8,1.5)}}
    // the knee has given way
    else{z.open=1.15;const T=s==='down'?5.2:3,k=sm(t/.35)*(1-sm((t-T+.7)/.7));cp={four:F({y:.1+.42*k}),tz:-.3*k,hx:.4*k+.1*sin(t*5)*k,jaw:.8};if(t>T){set(z,'go');z.cd=1;z.kn=0}}
    ground(z);z.cp=cp;foeAnim(z,dt,{at:[h.x,h.y,h.z]});steps(z);
    const q=z.g.scale.x;z.rd.forEach((r,i)=>{if(!r||r.dead||!r.ride)return;const row=i/2|0,sd=i%2?1:-1,f=row/4;boneAt(z,BONE.CHE,va);boneAt(z,BONE.PEL,vb);r.g.position.lerpVectors(va,vb,f*1.0);boneDir(z,BONE.SPI,sd*.14,0,-.4,vb);r.g.position.addScaledVector(vb,q);r.g.position.y-=.25;r.g.rotation.y=z.g.rotation.y+sd*.5;r.fy=r.g.position.y});
    knee(kv);z.lamp.x=kv.x;z.lamp.y=kv.y;z.lamp.z=kv.z;z.lamp.k=z.open?2:9+4*sin(E.t*5);if(random()<dt*7&&!z.open)fx.push({o:X.puff(kv.clone().add(V(rnd(-.3,.3),rnd(-.3,.3),rnd(-.3,.3))),0xff8a40,rnd(.08,.2),.9,true),t:.6,s:.3,mat:1,v:V(rnd(-.3,.3),.6,rnd(-.3,.3))})},
   hurt(n,by){if(z.open){blood(z);return tough(z,n*1.2,1)}knee(kv);const nr=hypot(h.x-kv.x,h.z-kv.z)<2.7||E.liv.on&&by==='star'&&0;if(nr){blood(z);FX.sparks(kv.clone(),12,[3.2,1.3,.3],5,.08,.4);X.sfx('hit',.7,.6,.08);z.kn+=S.bareH?n*1.4:n;const m=tough(z,n*.8,1);if(z.kn>z.max*.085&&z.s!=='down'){set(z,'down');z.kn=0;X.sfx('roar',1,.6,.05);S.shake=max(S.shake,.7);S.stop=max(S.stop||0,.1);E.dust(z.g.position.x,z.g.position.z,16,2.4);for(let i=0;i<4;i++)drop(3,rnd(0,6.28),7);if(E.hint('knee'))E.say(T8().knee)}return m}
    if(by!=='burn'){clink(z,[1.4,1.1,.8]);z.bad=(z.bad||0)+1;if(z.bad===4)X.banner('Шкура толстая. Бей хромое колено, сзади справа')}return tough(z,n*.12,0)},
   calm(){set(z,'go');z.cd=2.4;z.kn=0},floor(){set(z,'down')},off(){E.unlamp(z.lamp);drop(99,rnd(0,6.28),6);for(const q of z.rd)if(q&&!q.dead&&!q.ride&&!(q.fuse>0))q.fuse=rnd(.6,2)}}}

 // ================= Котёл
 function cauldron(z,o){z.R=1.35;z.cd=1.6;z.bung=3;z.dry=0;set(z,'go');const pud=[],shots=[];const PG=new THREE.CircleGeometry(1,22).rotateX(-PI/2);let ring=null;
  const bung=(out,l=.45)=>{boneAt(z,BONE.CHE,out);boneDir(z,BONE.CHE,0,.09,-.3-l*.3,vb);return out.addScaledVector(vb,z.g.scale.x)},bv=V(),mouth=out=>{boneAt(z,BONE.HEA,out);boneDir(z,BONE.HEA,0,.03,.16,vb);return out.addScaledVector(vb,z.g.scale.x)};
  const pool=(x,w,r,T)=>{const m=new THREE.Mesh(PG,new THREE.MeshBasicMaterial({color:0xff7a20,transparent:true,opacity:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));m.position.set(x,H(x,w)+.05,w);m.scale.setScalar(r);m.renderOrder=2;E.scene.add(m);pud.push({m,x,z:w,r,t:T,h:0})};
  const lob=(x,w,T)=>{mouth(va);shots.push({a:va.clone(),x,z:w,t:0,T});E.disc(x,w,1.55,T,'shadow')};
  return{on:true,step(dt){z.t+=dt;z.cd-=dt;const p=z.g.position,t=z.t,s=z.s,d=D(z),up=E.up(),rage=z.hp<z.max*.5;let cp=null;z.open=0;
    if(s==='go'){turn(z,A(z),dt,rage?1.45:1.15);if(d>5)walk(z,h.x,h.z,rage?2.6:2,dt);else z.vv=0;cp=P0({ax:[-.2,-.2],az:[-.55,.55],el:[-.5,-.5],tilt:.05,jaw:.1});if(up&&z.cd<=0&&face(z)<.5){if(d<4.2)set(z,'belly');else if(d<17)set(z,'spit')}}
    // he leans back and spits three times; while he spits he stands still
    else if(s==='spit'){const n=rage?4:3,w=sm(t/.5)*(1-sm((t-n*.5-.5)/.4)),pulse=max(0,sin((t-.5)*4*PI));if(t<.5)turn(z,A(z),dt,1.6);cp=P0({tilt:-.28*w+.3*pulse*w,hx:-.3*w,ax:[.35*w,.35*w],az:[-.9*w-.2,.9*w+.2],el:[-.6,-.6],jaw:.8*w,y:-.05*w});if(z.k<n&&t>.55+z.k*.5){z.k++;const a=rnd(0,6.28),r=z.k===1?0:rnd(.6,2.8);lob(h.x+sin(a)*r+sin(E.hero.rotation.y)*(S.pace||0)*.5,h.z+cos(a)*r+cos(E.hero.rotation.y)*(S.pace||0)*.5,1.05);X.sfx('splash',.5,.6,.1);X.sfx('breath',.4,.7,.1)}if(t>n*.5+1.3){set(z,'go');z.cd=rnd(1.4,2.3)}}
    else if(s==='belly'){const T=.85;if(!z.m){z.a=z.g.rotation.y;z.m=E.disc(p.x+sin(z.a)*1.9,p.z+cos(z.a)*1.9,2.7,T,'shadow')}const k=sm(t/(T*.7))*(1-sm((t-T+.1)/.1)),u=bump(t,T-.07,T+.06,T+.25,T+.7);cp=P0({tilt:-.25*k-.05*u,ax:[.3*k,.3*k],az:[-.9,.9],el:[-.5,-.5],y:-.1*k,step:u,jaw:.5});if(t>T-.07&&t<T+.08)move(z,z.a,11,dt);if(t>=T&&!z.k){z.k=1;X.thud(1,36);X.sfx('clang',.6,.4,.05);if(up&&E.inDisc(p.x+sin(z.a)*1.5,p.z+cos(z.a)*1.5,2.6))E.hit(.17,p.x,p.z,7,.45)}if(t>T+.9){set(z,'go');z.cd=rnd(.6,1.2)}}
    // the bung is out
    else{z.open=1.2;const T=s==='dry'?6:3,k=sm(t/.35)*(1-sm((t-T+.8)/.8));cp=P0({kneel:.8*k,tilt:.5*k,hx:.3*k+.1*sin(t*4)*k,ax:[-.9*k,-.9*k],el:[-.3,-.3],jaw:.7});z.dry=k;if(s==='dry'&&t<1.6&&random()<dt*60){bung(bv);fx.push({o:X.puff(bv.clone(),random()<.5?0xffa040:0xe8d8c8,rnd(.3,.8),.7,random()<.5),t:rnd(.4,.9),s:1.6,mat:1,v:V(-sin(z.g.rotation.y)*rnd(2,6)+rnd(-1,1),rnd(1,4),-cos(z.g.rotation.y)*rnd(2,6)+rnd(-1,1))})}if(t>T){set(z,'go');z.cd=.9;z.bung=3;z.dry=0;if(s==='dry')X.sfx('clang',.7,.6,.05)}}
    ground(z);z.cp=cp;z.b.glow=1.2+.3*sin(E.t*4)-1*z.dry;foeAnim(z,dt,{at:[h.x,h.y,h.z]});steps(z);
    // the bung whistles
    if(s!=='dry'){bung(bv);const w=4-z.bung;if(random()<dt*(7+14*w)){const a=z.g.rotation.y+PI;fx.push({o:X.puff(bv.clone(),0xe8e4dc,rnd(.12,.3)*(1+.3*w),.55),t:rnd(.4,.8),s:2,mat:1,v:V(sin(a)*rnd(2,4),rnd(1,2.5),cos(a)*rnd(2,4))})}if((z.wh=(z.wh||0)-dt)<0){z.wh=rnd(1.6,2.6)/w;X.beep(1500+300*w,.35,'sine',.025*E.vol(p.x,p.z,22)*w,1.15)}}
    for(const q of[...shots]){q.t+=dt;const u=q.t/q.T,x=mix(q.a.x,q.x,u),w=mix(q.a.z,q.z,u),y=mix(q.a.y,H(q.x,q.z),u)+sin(u*PI)*3.4;for(let i=0;i<2;i++)fx.push({o:X.puff(V(x+rnd(-.15,.15),y+rnd(-.15,.15),w+rnd(-.15,.15)),i?0xffa040:0xff6a10,rnd(.2,.42),.9,true),t:.22,s:.3,mat:1});if(u>=1){shots.splice(shots.indexOf(q),1);pool(q.x,q.z,1.5,rage?6.5:5);E.bits(V(q.x,H(q.x,q.z)+.2,q.z),9,[0xff8a30,0xffc060],5,.14,1);X.sfx('splash',.4*E.vol(q.x,q.z),.8,.1);if(up&&E.inDisc(q.x,q.z,1.5,1.7))E.hit(.1,q.x,q.z,4,.14);for(const o_ of list())if(!o_.dead&&o_.hell&&o_.hell.scald&&hypot(o_.g.position.x-q.x,o_.g.position.z-q.z)<1.6)o_.hell.scald()}}
    for(const q of[...pud]){q.t-=dt;q.h-=dt;q.m.material.opacity=.62*cl(q.t/1.2)*(.85+.15*sin(E.t*7+q.x));if(random()<dt*5)fx.push({o:X.puff(V(q.x+rnd(-1,1)*q.r*.7,H(q.x,q.z)+.1,q.z+rnd(-1,1)*q.r*.7),0xd8d0c8,rnd(.2,.4),.35),t:.8,s:1.5,mat:1,v:V(0,rnd(.6,1.3),0)});if(up&&q.h<=0&&q.t>.4&&E.inDisc(q.x,q.z,q.r-.35,.35)){q.h=.55;E.hit(.04,q.x,q.z,0,0);X.sfx('flame',.3,1.3,.1)}if(q.t<=0){E.scene.remove(q.m);q.m.material.dispose();pud.splice(pud.indexOf(q),1)}}
    // what was in him runs over the floor
    if(ring){ring.r+=dt*8;for(let i=0;i<ring.r*dt*50;i++){const a=rnd(0,6.28),x=ring.x+sin(a)*ring.r,w=ring.z+cos(a)*ring.r;fx.push({o:X.puff(V(x,H(x,w)+rnd(.05,.4),w),i%3?0xff9a40:0xf0e0d0,rnd(.25,.6),.7,!!(i%3)),t:rnd(.25,.5),s:.6,mat:1,v:V(sin(a)*3,rnd(.5,1.6),cos(a)*3)})}for(const q of list())if(q!==z&&!q.dead&&q.hell&&(q.hell.scald||q.kind_==='spark')&&hypot(q.g.position.x-ring.x,q.g.position.z-ring.z)<ring.r)q.hell.scald?q.hell.scald():(q.fuse=q.fuse||.1);if(ring.r>10)ring=null}},
   hurt(n,by){if(z.open){blood(z);return tough(z,n*1.25,1)}const back=face(z)>1.75;if(back&&by!=='burn'){/* the bung gives a little at every blow */if((z.bk||0)<E.t){z.bk=E.t+.3;z.bung--;bung(bv);FX.sparks(bv.clone(),16,[3,2,.7],6,.08,.4);X.sfx('clang',.9,.9+.2*(3-z.bung),.05);S.stop=max(S.stop||0,.05);if(z.bung<=0){set(z,'dry');ring={x:z.g.position.x,z:z.g.position.z,r:1};X.sfx('cannon',.8,.8,.05);X.sfx('splash',1,.5,.05);X.sfx('roar',.9,.7,.05);S.shake=max(S.shake,.8);FX.sparks(bv.clone(),50,[3.4,1.6,.4],11,.13,.9);if(E.hint('bung'))E.say(T8().bung)}else{/* he feels it and turns */z.cd=min(z.cd,.5)}}return tough(z,n*.35,1)}
    if(by!=='burn'){clink(z,[2,1.2,.6]);z.bad=(z.bad||0)+1;if(z.bad===4)X.banner('Железное брюхо не пробить. Пробка у него на спине')}return tough(z,n*.06,0)},
   blast(){},calm(){set(z,'go');z.cd=2.3;z.bung=3},floor(){z.bung=0;set(z,'dry')},off(){for(const q of pud){E.scene.remove(q.m);q.m.material.dispose()}pud.length=0;shots.length=0;PG.dispose()}}}
 return{stitched,bodiless,shellback,spark,carrier,cauldron}}
