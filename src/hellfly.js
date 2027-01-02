// ===== the flocks of hell. They go round the king out of his reach and come down on him one after another, two at the most, and climb back.
// Whoever aims at them drives them: a bird slips out from under the sight, and the flock grows thick on the other side. A leap or a dash straight at them is quicker than they are:
// those in his way hang in the air for half a second, and one blow takes them all. A great flock flies in two or three rings, one over another;
// however many they are, two of them come down and no more. Three who fall at one blow frighten the rest: they fly apart, and for two seconds nobody dives
import {V,cl,sm,rnd,wrap,mix} from './act5.js';
import {foeAnim} from './limber.js';
const {sin,cos,hypot,PI,min,max,atan2,abs,random}=Math;
export function makeFlock(E){const {X,S,h,FX,fx,H}=E;let L=[],F=null,cd=0,last=0,fell=0,fellT=0,fear=0,vx=0,vz=0,lx=0,lz=0;const v=V();
 const roof=(x,z)=>{const s=E.sp;if(!s||!s.roof)return 1e9;const u=x-E.C[0],w=z-E.C[1],d=s.rim(u,w);return d<0?E.CY+s.roof(u,w,d)-1.1:-1e9};
 /* a place may be wider for wings than for feet: sp.fly is the edge for them */const near_=p=>{const f=E.sp&&E.sp.fly;if(!f){E.wall(p,.8);return}const u=p.x-E.C[0],w=p.z-E.C[1],d=f(u,w);if(d>-.8){const l=hypot(u,w)||1;p.x-=u/l*(d+.8);p.z-=w/l*(d+.8)}};
 const cry=(p,a,b)=>X.sfx('wraith',a*E.vol(p.x,p.z,30),b,.09);
 function mind(z){return{on:false,step(dt){const p=z.g.position,q=z.q;q.t+=dt;q.hit=max(0,(q.hit||0)-dt);const up=E.up(),low=S.low,cx=h.x,cz=h.z,fl=H(p.x,p.z);let tx,ty,tz,sp=9,k=5,tilt=0,cp=null;
   const dx=p.x-h.x,dy=p.y+.6-(h.y+1.4),dz=p.z-h.z,d2=hypot(dx,dz),d3=hypot(d2,dy);
   // under the sight: it slips to the side it is already leaning to, and never comes under it by itself
   if(S.aim&&q.s==='ring'){const w=wrap(atan2(dx,dz)-S.yaw);if(abs(w)<.62){q.a+=(w>=0?1:-1)*(1.9-2.2*abs(w))*dt*1.5;q.sl=.3}}q.sl=max(0,(q.sl||0)-dt);
   // the leap: those before him are late
   const rush=S.dash>0?S.dashDir:S.air&&hypot(vx,vz)>4?atan2(vx,vz):null;
   if(rush!==null&&q.s!=='caught'&&q.s!=='dive'&&d3<7.4&&abs(wrap(atan2(dx,dz)-rush))<.62&&up){q.s='caught';q.t=0;if(random()<.3)cry(p,.2,1.9)}
   if(q.s==='ring'){q.a+=(F.w*(1+.25*sin(q.t*.7+q.i))*(q.i%5===0?-1:1))*dt;const r=F.r+q.dr+q.lay*1.9+3.4*fear+.7*sin(q.t*1.3+q.i*2);tx=cx+sin(q.a)*r;tz=cz+cos(q.a)*r;ty=H(tx,tz)+F.y+q.dy+(F.low&&q.lay===2?-1.5:q.lay*.95)+1.2*fear+.45*sin(q.t*1.9+q.i)}
   // it draws itself up and calls: now it will come
   else if(q.s==='call'){tx=p.x;tz=p.z;ty=q.y0+.8*sm(q.t/.4);k=3;tilt=-.6*sm(q.t/.3);z.b.glow=2.6;if(q.t>q.T){q.s='dive';q.t=0;q.got=0;const T=cl(d2/17,.3,.7);q.p0=p.clone();q.to=[h.x+vx*T*.55,h.y+1,h.z+vz*T*.55];const a=atan2(q.to[0]-p.x,q.to[2]-p.z);q.da=a;q.T2=T;X.sfx('sword',.3*E.vol(p.x,p.z,30),1.5,.1)}}
   else if(q.s==='dive'){const u=q.t/q.T2,o=u-1;if(u<1){const e=u*u*.35+u*.65;tx=mix(q.p0.x,q.to[0],e);tz=mix(q.p0.z,q.to[2],e);ty=mix(q.p0.y,q.to[1],sm(u*1.05))}else{const r=o*q.T2*15;tx=q.to[0]+sin(q.da)*r;tz=q.to[2]+cos(q.da)*r;ty=q.to[1]+o*o*3.4}p.set(tx,max(ty,H(tx,tz)+.7),tz);tilt=.75-.9*cl(o*2);if(!q.got&&d3<1.35&&up){q.got=1;if(S.slash>0&&S.dash<=0&&0)0;if(E.hit(F.k,p.x-sin(q.da)*2,p.z-cos(q.da)*2,0,.08))X.sfx('hit',.4,1.5,.1)}if(u>1+.75/q.T2*.62||E.sp&&(E.sp.fly||E.sp.rim)(p.x-E.C[0],p.z-E.C[1])>-.9){q.s='ring';q.t=rnd(0,9);q.a=atan2(p.x-cx,p.z-cz);z.b.glow=1.2}}
   // caught in the air by his leap
   else if(q.s==='caught'){tx=p.x+dx/(d2||1)*.6;tz=p.z+dz/(d2||1)*.6;ty=min(p.y,h.y+2.1);k=2.2;tilt=.35*sin(q.t*30);if(q.t>.75){q.s='ring';q.t=rnd(0,9);q.a=atan2(dx,dz)}}
   else{/* thrown aside by a blow */tx=p.x+q.kx*.2;tz=p.z+q.kz*.2;ty=p.y;k=3;if(q.t>.35)q.s='ring'}
   if(q.s!=='dive'){ty=min(ty,roof(tx,tz));if(q.s==='ring')for(const o of L)if(o!==z&&!o.dead){const b=o.g.position,a=p.x-b.x,c=p.z-b.z,e=p.y-b.y,l=hypot(a,c,e);if(l<1.15&&l>.01){tx+=a/l*(1.15-l)*1.6;tz+=c/l*(1.15-l)*1.6;ty+=e/l*(1.15-l)}}
    const m=min(1,dt*k),ax=(tx-p.x)*m,ay=(ty-p.y)*m,az=(tz-p.z)*m,l=hypot(ax,az),M=(q.sl>0?17:13)*dt,f=l>M?M/l:1;p.x+=ax*f;p.y+=ay;p.z+=az*f;p.y=max(p.y,H(p.x,p.z)+.5);near_(p)}
   const fa=q.s==='ring'?atan2(h.x-p.x,h.z-p.z)+.5*(q.i%5===0?-1:1):atan2(h.x-p.x,h.z-p.z);z.g.rotation.y+=wrap((q.s==='dive'?q.da:fa)-z.g.rotation.y)*min(1,dt*9);
   // the sword reaches only what is not far over his head
   z.alt=p.y+.4-h.y>3.1&&q.s!=='caught'?.001:0;z.hy=max(0,p.y-fl);z.fy=fl;
   z.cp=tilt?{w:.8,ax:[.2,.2],az:[-.5,.5],el:[-.4,-.4],tilt:.6+tilt,hx:-.3,jaw:q.s==='dive'||q.s==='call'?.9:.3}:null;foeAnim(z,dt,{at:[h.x,h.y,h.z]})},
  hurt(n){if(z.q.s!=='dive'){const p=z.g.position,x=p.x-h.x,w=p.z-h.z,l=hypot(x,w)||1;z.q.s='hurt';z.q.t=0;z.q.kx=x/l*9;z.q.kz=w/l*9}return n}}}
 return{get list(){return L},alive:()=>L.filter(z=>!z.dead),get n(){return F?F.left+L.filter(z=>!z.dead).length:0},
  // n: how many come in all, m: how many at once, r and y: how far and how high they circle, k: what a bite takes, every: the pause between two dives, low: one of the rings flies under him
  call(o){const K=E.X.lite&&E.X.lite()?.62:1;F={r:8.6,y:3.7,w:.75,k:.045,every:1.25,m:12,at:null,...o};F.left=F.n;F.m=Math.max(3,Math.round(F.m*K));F.L=F.m>14?3:F.m>8?2:1;cd=2.2;F.sp=0;fell=fear=0},
  add(x,y,z){const q=X.foe('flyer',x,z,{now:1,keep:12});q.max=q.hp=Math.round(46*(1+.1*(S.sword||0)));q.bar.visible=false;q.g.position.y=y;q.q={s:'ring',t:rnd(0,9),i:L.length,lay:L.length%(F?F.L:1),a:atan2(x-h.x,z-h.z),dr:rnd(-1.1,1.4),dy:rnd(-.5,.9)};q.hell=mind(q);q.small=1;L.push(q);return q},
  tick(dt){if(dt>0){vx=(h.x-lx)/dt;vz=(h.z-lz)/dt;lx=h.x;lz=h.z;const l=hypot(vx,vz);if(l>30)vx=vz=0}if(!F)return;/* one that crosses the very lens is not drawn: a leg over the whole screen hides the fight */for(const z of L){const p=z.g.position,c=E.cam.position;z.g.visible=hypot(p.x-c.x,p.y+.9-c.y,p.z-c.z)>2.7}const A=L.filter(z=>!z.dead);fear=max(0,fear-dt*.5);if((fellT-=dt)<=0)fell=0;
   for(const z of L)if(z.dead&&!z.q.rip){z.q.rip=1;fell++;fellT=.45;if(fell===3&&A.length){fear=1;cd=max(cd,2);cry(z.g.position,.5,2.1);for(const o of A)if(o.q.s==='call')o.q.s='ring'}}
   if(F.left>0&&A.length<F.m&&(F.sp-=dt)<=0){F.sp=F.m>14?.09:.16;F.left--;const a=rnd(0,6.28),f=F.at?F.at():[h.x+sin(a)*17,h.z+cos(a)*17],y=F.at&&f[2]!==undefined?f[2]:min(H(f[0],f[1])+7,roof(f[0],f[1]));this.add(f[0]+rnd(-1,1),y,f[1]+rnd(-1,1))}
   L=L.filter(z=>!z.dead||X.zombies.includes(z));
   if(!E.up())return;const busy=A.filter(z=>z.q.s==='dive'||z.q.s==='call').length;if((cd-=dt)<=0&&busy<2&&A.length){const C=A.filter(z=>z.q.s==='ring'&&!(z.q.sl>0)&&hypot(z.g.position.x-h.x,z.g.position.z-h.z)<F.r+6.5&&z.q.i!==last);if(C.length){const z=C[random()*C.length|0];last=z.q.i;z.q.s='call';z.q.t=0;z.q.y0=z.g.position.y;z.q.T=rnd(.45,.6);cry(z.g.position,.34,1.7);cd=F.every*rnd(.75,1.3)*(A.length>8?.8:1)}else cd=.2}},
  calm(){cd=3;for(const z of L)if(!z.dead&&z.q){z.q.s='ring';z.q.t=0;z.q.a=rnd(0,6.28)}},
  clear(){for(const z of L)if(X.zombies.includes(z))X.gone(z);L=[];F=null}}}
