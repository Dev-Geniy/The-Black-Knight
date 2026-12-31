// ===== how the hired women of the castle move. The same bones as everybody else on the field (foes.js), but another body on them:
// a foot that carries her stays where it stands in the world until it is lifted, it comes down on the heel, rolls over the sole and leaves from the toes;
// the hip goes out over the leg that carries, the shoulders answer the hips, the head stays quiet. Whichever way she goes (ahead, back, aside,
// round a corner) the foot comes down ahead of the way she has, so nothing slides. In a blow the hips turn first, the chest after them, the hands last,
// the back foot turns on its ball. At rest the weight sits on one leg and the other one plays.
const {sin,cos,min,max,abs,hypot,PI,exp,sqrt,atan2,sign}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=x=>{x=cl(x);return x*x*(3-2*x)},sm5=x=>{x=cl(x);return x*x*x*(x*(x*6-15)+10)},lerp=(a,b,t)=>a+(b-a)*t,wr=a=>atan2(sin(a),cos(a)),ek=(dt,r)=>1-exp(-dt*r);
const [PEL,SPI,CHE,NEC,HEA,JAW,UAL,FAL,HAL,UAR,FAR,HAR,THL,SHL,FTL,THR,SHR,FTR,E0,E1,E2,E3]=Array.from({length:22},(_,i)=>i);
// each has a gait of her own. st: the length of a step, sway: how far the hip goes out, tw: how much the hips turn, arm: the swing of a free arm, line: how near to one line
// the feet are set, w: how wide she stands, gd: how wide in a fight, roll: the shoulders
const WAY={m_spear:{st:1.05,sway:1.25,tw:1.15,arm:1.1,line:.012,w:.088,gd:.13,roll:1},m_shield:{st:.97,sway:1,tw:.95,arm:.85,line:.024,w:.094,gd:.15,roll:.85},m_axe:{st:1.02,sway:1.1,tw:1.05,arm:1,line:.022,w:.1,gd:.165,roll:1.25}};
const FB=.15,HB=.055;// from the ankle ahead to the ball of the foot and back to the heel
// a spring: s has a (where) and v (how fast)
const spr=(s,to,dt,w,z)=>{const n=Math.ceil(min(dt,.1)/.012)||1,h=min(dt,.1)/n;for(let i=0;i<n;i++){s.v+=((to-s.a)*w*w-s.v*2*z*w)*h;s.a+=s.v*h}return s.a};
const sp0=()=>({a:0,v:0}),foot=()=>({x:0,z:0,r:0,ax:0,ay:0,az:0,th:0,sw:0,st:0,T:.3,h:.04,x0:0,y0:0,z0:0,p0:0,r0:0,g:1,bx:0,by:0,bz:0,ps:0,lx:0,lz:0});
const fresh=()=>({ok:0,x:0,z:0,vx:0,vz:0,yw:0,ph:0,go:0,rk:0,mv:0,F:[foot(),foot()],om:0,ac:[sp0(),sp0()],push:[sp0(),sp0()],roll:sp0(),drop:0,ch:{},hd:[null,null],hw:[0,0],D:[0,1,0],tyL:0,fr:[0,0],wt:1,wT:4,air:0,air0:0,ls:0,bk:0,stp:0,dst:0,land:sp0(),hq:0,sp:{},cal:0});
const Qa=[0,0,0,1],Qb=[0,0,0,1],Qc=[0,0,0,1],A=[0,0],B=[0,0];
// half the thickness of what each hand holds: left, right (the fists in foes/mercs.py are closed round just this much)
export const GRIP={m_axe:[.0205,.0205],m_shield:[.0135,.0190],m_spear:[.0142,.0142]};const NZ=[0,0,0];
// a long thing held at C along D, from ext[0] behind the hand to ext[1] ahead of it: where it would go into the body it is turned about the hand, or taken aside with the hand
const BP=[0,0,0],BQ=[0,0,0];
function solid(R,fat){const {PW,QW}=R,cap=(p,a,b,r0,r1,o)=>{const x=PW[b][0]-PW[a][0],y=PW[b][1]-PW[a][1],z=PW[b][2]-PW[a][2],t=cl(((p[0]-PW[a][0])*x+(p[1]-PW[a][1])*y+(p[2]-PW[a][2])*z)/(x*x+y*y+z*z)),dx=p[0]-PW[a][0]-x*t,dy=p[1]-PW[a][1]-y*t,dz=p[2]-PW[a][2]-z*t,l=hypot(dx,dy,dz)||1e-4,r=lerp(r0,r1,t)+fat;if(l<r){const k_=(r-l)/l;o[0]+=dx*k_;o[1]+=dy*k_;o[2]+=dz*k_;return 1}return 0},
  drum=(p,b,cy,h,rx,rz,o)=>{const q=QW[b],a=BP;R.rotv(a,[-q[0],-q[1],-q[2],q[3]],p[0]-PW[b][0],p[1]-PW[b][1],p[2]-PW[b][2]);const y=abs(a[1]-cy)/h;if(y>1)return 0;const f=sqrt(1-y*y*y*y),X=(rx+fat)*f,Z=(rz+fat)*f,e=hypot(a[0]/X,a[2]/Z);if(e<1){const m=1/(e||1e-3)-1;R.rotv(BQ,q,a[0]*m,0,a[2]*m);o[0]+=BQ[0];o[1]+=BQ[1];o[2]+=BQ[2];return 1}return 0};
 return(p,o)=>drum(p,PEL,.02,.15,.176,.140,o)+drum(p,CHE,-.03,.17,.128,.115,o)+cap(p,THL,SHL,.092,.056,o)+cap(p,THR,SHR,.092,.056,o)+cap(p,SHL,FTL,.058,.044,o)+cap(p,SHR,FTR,.058,.044,o)+cap(p,CHE,NEC,.07,.052,o)+cap(p,NEC,HEA,.052,.085,o)+cap(p,UAL,NEC,.058,.05,o)+cap(p,UAR,NEC,.058,.05,o)}
// what of it is still in the body behind the hand: so far the haft slides up through the fist
function slip(R,C,H,ext){const hit=solid(R,(ext[2]||0)+.004);for(let t=-.10;t>ext[0];t-=.03)if(hit([C[0]+H[0]*t,C[1]+H[1]*t,C[2]+H[2]*t],[0,0,0]))return min(.42,t-ext[0]);return 0}
// dk: a shield she wears or holds, a round board in the measures of her body: [cx,cy,cz, nx,ny,nz, radius, half the thickness]. What she holds stays on the side of it where her hand is
function clear(R,k,C,D,ext,dk){const body=solid(R,(ext[2]||0)+.012),th=dk?dk[7]+(ext[2]||0)+.006:0,sd=dk?(C[0]-dk[0])*dk[3]+(C[1]-dk[1])*dk[4]+(C[2]-dk[2])*dk[5]<0?-1:1:1;
 const hit_=!dk?body:(p,o)=>{const a=body(p,o),x=p[0]-dk[0],y=p[1]-dk[1],z=p[2]-dk[2],h=x*dk[3]+y*dk[4]+z*dk[5],e=hypot(x-dk[3]*h,y-dk[4]*h,z-dk[5]*h);if(e>dk[6]||h*sd>=th||h*sd<-.45)return a;const q=min(.16,th-h*sd)*sd;if(!a)o[0]=o[1]=o[2]=0;o[0]+=dk[3]*q;o[1]+=dk[4]*q;o[2]+=dk[5]*q;return true};
 // the fist itself is thicker than the haft: it goes in front of the board, behind it or past its edge, whichever is nearest
 if(dk){const x=C[0]-dk[0],y=C[1]-dk[1],z=C[2]-dk[2],h=x*dk[3]+y*dk[4]+z*dk[5],lx=x-dk[3]*h,ly=y-dk[4]*h,lz=z-dk[5]*h,e=hypot(lx,ly,lz)||1e-4,a=.105-h*sd,b_=dk[6]+.075-e;if(a>0&&b_>0){if(a<b_){C[0]+=dk[3]*a*sd;C[1]+=dk[4]*a*sd;C[2]+=dk[5]*a*sd}else{C[0]+=lx/e*b_;C[1]+=ly/e*b_;C[2]+=lz/e*b_}}}
 for(let it=0;it<8;it++){let hit=0;const tn=[0,0,0],mv=[0,0,0];let bt=0,bm=0;const n=Math.ceil((ext[1]-ext[0])/.055);for(let i=0;i<=n;i++){const t=ext[0]+(ext[1]-ext[0])*i/n;if(abs(t)<.05)continue;const p=[C[0]+D[0]*t,C[1]+D[1]*t,C[2]+D[2]*t],o=[0,0,0],h=hit_(p,o);
   if(h){hit=1;const l=hypot(...o);if(abs(t)<.2){if(l>bm){bm=l;for(let j=0;j<3;j++)mv[j]=o[j]}}else if(l/abs(t)>bt){bt=l/abs(t);for(let j=0;j<3;j++)tn[j]=o[j]/t}}}
  if(!hit)break;for(let j=0;j<3;j++){C[j]+=cl(mv[j],-.05,.05);D[j]+=cl(tn[j],-.5,.5)}const m=1/(hypot(...D)||1);for(let j=0;j<3;j++)D[j]*=m}}
export function womanPose(R,z,dt,o,b,t){const {Q,QW,PW,RT,E,SETQ,qm,qe,carry,reach,after,fr,hOf}=R,k=b.k,W=WAY[k.n],p=z.g.position,s=z.g.scale.x||1,yaw=z.g.rotation.y,cp=z.cp||null,S=b.wm||(b.wm=fresh()),c=cos(yaw),n=sin(yaw),d_=max(dt,.004),soft=!!(cp&&cp.soft),air=(z.air||0)/s;b.quick=1e5;
 const ank=k.J[FTL][1],LL=(k.l1+k.l2)*.996,out=(x,y,O)=>{O[0]=p.x+(x*c+y*n)*s;O[1]=p.z+(-x*n+y*c)*s;return O},inn=(x,y,O)=>{const a=(x-p.x)/s,e=(y-p.z)/s;O[0]=a*c-e*n;O[1]=a*n+e*c;return O};
 // how high the ground is under a place, told from where her own soles are
 const gnd=(X,Z)=>{const h=hOf(X,Z);return h===null?-air:cl((h-(p.y-(z.air||0)))/s,-.32,.4)-air};
 const home=(i,O)=>{const q=i?1:-1,g=S.gd,f=S.fr[i];let x=q*lerp(W.w,W.gd,g),y=(i?-.13:.13)*g+(1-g)*(q*.012);x-=q*.012*f;y+=.075*f;return[out(x+S.push[0].a*.9,y+S.push[1].a*.9,O),q*lerp(.17,i?.62:.12,g)+q*.14*f]};
 S.gd=(S.gd||0)+((cp&&(cp.soft||cp.gd)?1:0)-(S.gd||0))*ek(dt,7);
 // ---- where she goes
 if(!S.ok||hypot(p.x-S.x,p.z-S.z)>1.6*s){S.ok=1;S.x=p.x;S.z=p.z;S.vx=S.vz=0;S.yw=yaw;S.go=S.mv=0;for(const i of[0,1]){const F=S.F[i],[h,a]=home(i,A);F.x=h[0];F.z=h[1];F.r=yaw+a;F.sw=F.st=0;F.th=0;F.g=1}}
 const rx=(p.x-S.x)/d_/s,rz=(p.z-S.z)/d_/s,kv=ek(dt,13),ox=S.vx,oz=S.vz;S.x=p.x;S.z=p.z;S.vx+=(rx-S.vx)*kv;S.vz+=(rz-S.vz)*kv;const v=min(9,hypot(S.vx,S.vz)),vf=S.vx*n+S.vz*c,vr=S.vx*c-S.vz*n,om=wr(yaw-S.yw)/d_;S.yw=yaw;S.om+=(cl(om,-9,9)-S.om)*ek(dt,11);
 const inAir=air>.03;const was=S.mv;S.mv=inAir?0:S.mv?(v>.2?1:0):v>.34?1:0;const fw=v>.05?vf/v:1,lat=v>.05?abs(vr)/v:0;S.go+=((S.mv?cl(v/.95):0)-S.go)*ek(dt,S.mv?7.5:6);S.rk+=((S.mv?sm((v-2.2)/1.35)*cl(fw*1.6):0)-S.rk)*ek(dt,7);S.ls+=((S.mv?lat*lat:0)-S.ls)*ek(dt,7);S.bk+=((S.mv?cl(-fw*1.3):0)-S.bk)*ek(dt,7);
 const go=S.go,rk=S.rk,ls=S.ls,bk=S.bk,hurt=cp&&cp.hurt||0,cat=go*(1-rk)*(1-ls)*(1-bk)*(1-S.gd*.7);// cat: how much of the handsome walk there is
 const stride=max(.45,lerp(.52+.52*v,.95+.46*v,rk)*W.st*(1-.48*ls)*(1-.34*bk)*(1-.2*hurt)),D=lerp(.62,cl(.94/stride,.25,.42),rk),fq=S.mv?v/stride:0;
 if(S.mv&&!was){/* the first step is made by the foot that stands farther behind */const e=[0,1].map(i=>{inn(S.F[i].x,S.F[i].z,A);return A[0]*vr+A[1]*vf}),i=S.F[0].sw||S.F[0].st?0:S.F[1].sw||S.F[1].st?1:e[0]<=e[1]?0:1;S.ph=(D-(i?.5:0)+1)%1}
 S.ph=(S.ph+fq*dt+1)%1;b.ph=S.ph;const f=S.ph*2*PI,cf=cos(f),sf=sin(f-.32);
 // ---- the numbers of the pose: drawn towards what the scene, the blow and the walk want
 const C=S.ch,kc=ek(dt,soft?46:cp&&cp.qk?30:15),N=(q,x)=>C[q]=(C[q]??x)+(x-(C[q]??x))*kc;
 const step=N('step',cp&&cp.step||0),dstep=(step-S.stp)/d_;S.stp=step;S.dst+=(dstep-S.dst)*ek(dt,24);
 let tilt=N('tilt',cp&&cp.tilt||0),ty=N('ty',cp&&cp.ty||0),tz=N('tz',cp&&cp.tz||0),hx=N('hx',cp&&cp.hx||0),tx=N('tx',cp&&cp.tx||0),y=N('y',cp&&cp.y||0),kn=N('kn',cp&&cp.kneel||0),jaw=cp&&cp.jaw!==undefined?cp.jaw:.02;if(z.talk>0)jaw=max(jaw,.05+.09*abs(sin(t*10.5)));
 let RX=0,RZ=0,yh=0;const br=sin(t*(1.45+1.2*rk)),brk=br*.011*(1+.8*rk);
 // ---- the weight answers the ground: she leans into a start, sits back at a stop, leans into a corner
 {const ax=((S.vx-ox)*c-(S.vz-oz)*n)/d_,az=((S.vx-ox)*n+(S.vz-oz)*c)/d_;spr(S.ac[0],cl(ax*.016,-.14,.14),dt,8.5,.5);spr(S.ac[1],cl(az*.021,-.19,.17),dt,8.5,.5);spr(S.roll,cl(-v*S.om*.035,-.2,.2)*go,dt,7,.7)}
 const lz=S.ac[1].a,lx=S.ac[0].a;tilt+=lz+go*(.015*(1-rk)+rk*(.1+.022*v))-bk*.05-cat*.035;tz+=-lx*.8+S.roll.a;yh-=max(0,-lz)*.32+abs(lx)*.12;
 // ---- blows that land on her: the springs of foes.js say how far she is thrown; here the feet answer them with a step of their own
 if(z.hit>(S.hq||0)+.02){const f_=z.hz&&z.hz.f||.8,q=z.hz&&z.hz.s||1;S.push[1].v-=1.15*f_;S.push[0].v-=q*.5*f_;S.land.v-=.5*f_}S.hq=z.hit||0;spr(S.push[0],0,dt,6.2,.62);spr(S.push[1],0,dt,6.2,.62);spr(S.land,0,dt,13,.5);yh+=cl(S.land.a,-.2,.05);RX+=S.push[0].a;RZ+=S.push[1].a;
 b.hzH=null;b.hzY=0;let hzF=null;const jolt=min(1,abs(b.sx)*1.6+abs(b.sz)*1.2),fling=[0,0];
 if(z.hz&&z.hit>(b.hzt||0)+.02){const Hz=z.hz;b.hzk=Hz.p;b.hzs=Hz.s;b.hzv=(b.hzv||0)+(Hz.f||1)*10;z.hz=null}b.hzt=z.hit||0;if(b.hzv||b.hza){const h=min(dt,.033);b.hzv=(b.hzv||0)+(-165*(b.hza||0)-15*(b.hzv||0))*h;b.hza=cl((b.hza||0)+b.hzv*h,-.7,.9);const a=b.hza,q=b.hzs||1,i=q>0?1:0;
  if(abs(a)>.004){if(b.hzk===0){hx-=1.35*a;b.hzY=q*-1.1*a;tz+=q*.25*a;jaw=max(jaw,.5*a);tilt-=.18*a}
   else if(b.hzk===1){tilt-=.5*a;RZ-=.1*a;ty+=q*.35*a;b.hzH=[2,q*.02*a,.05*a,-.12*a];hx+=.3*a}
   else if(b.hzk===2){tilt+=1.0*a;yh-=.12*a;hx+=.5*a;RZ-=.08*a;b.hzH=[2,0,-.1*a,-.1*a];jaw=max(jaw,.6*a)}
   else if(b.hzk===3){ty-=q*.75*a;tz+=q*.2*a;fling[i]=a;b.hzH=[i,q*.18*a,.04*a,-.16*a];hx-=.25*a}
   else{yh-=.17*a;tz-=q*.38*a;tilt+=.2*a;RX+=q*.05*a;hzF=[i,a]}}}
 hx+=b.sx*.6;jaw=max(jaw,jolt>.02?.3+.5*jolt:0);tilt-=b.sx*.5;tz+=b.sz*.55;
 // ---- at rest: the weight on one leg, the other one eased, and after a while the other way round. The scene may say which leg is free
 {const L=cp&&cp.lift,small=L&&L[1]>.002&&L[1]<.045;S.wT-=dt;if(S.wT<0){S.wT=5+4*abs(sin(t*3.7));S.wt=-S.wt}const calm=(1-go)*(1-S.gd)*(1-cl(kn*4))*(inAir?0:1);S.cal+=(calm-S.cal)*ek(dt,4);const want=small?(L[0]?-1:1):S.wt;S.side=(S.side||0)+(want-(S.side||0))*ek(dt,2.6);for(const i of[0,1]){const q=i?1:-1;S.fr[i]=S.cal*sm((-q*S.side+.1)/1.0)}}
 const sd=S.side*S.cal,liftBig=cp&&cp.lift&&cp.lift[1]>=.045?cp.lift:null;RX+=.042*sd*W.sway+.006*sin(t*.6)*S.cal;const list=.085*sd*W.sway;yh-=.008*abs(sd);
 // ---- the walk: the hip over the leg that carries, the hips turn with the leg that goes ahead, the shoulders against them
 const pr=-(.105*W.sway*cat+.05*go*(1-cat)*(1-ls))*sf+list,py=(.13*W.tw*cat+.1*rk*go+.045*go*(1-cat)*(1-rk))*cf*(1-bk*1.7)*(1-ls);
 RX+=-(.036*W.sway*cat+.014*go*(1-cat))*sf*(1-ls);yh+=go*lerp(.012*cos(2*(f-PI*D)),-.036*cos(2*(f-PI*D)),rk)*(1-.5*ls)-go*(.012+.03*rk+.03*ls+.035*bk);if(hurt){const q=cp.ws||1,dip=max(0,sin(f+(q>0?0:PI)))**2*go;yh-=.035*hurt*dip;tz+=q*.1*hurt*dip+q*.04*hurt;tilt+=.12*hurt;hx+=.14*hurt}
 // ---- the blow goes out of the legs: the weight back before it, over the front foot after it
 RZ+=step>0?.17*step*(1-go):.1*step*(1-go);RZ-=.12*max(0,sin(tilt*.6));yh+=y;S.tyL+=(ty-S.tyL)*ek(dt,soft?24:9);const hip=ty*lerp(.12,.36,S.gd);
 // ---- the trunk
 RT.x=RX;RT.z=RZ;RT.y=yh-(k.J[THL][1]-k.l1-.07)*kn;
 const lift_=-.02*rk*go,ch=.03*S.cal+.03*cat;// the chest open, the shoulders back
 E(PEL,tilt*.34+lift_,hip+py+b.tw*.2,pr+tz*.3);E(SPI,tilt*.36+brk+tx-ch*.4,S.tyL*.34-hip*.3+b.tw*.35+(b.sy||0)*.4-py*.75,-pr*.62+tz*.4);
 E(CHE,tilt*.3-b.sx*.45+tx+brk*.8-ch+.012*cos(2*f)*go,S.tyL*.66-hip*.7+b.tw*.45+(b.sy||0)*.6-py*.85*(1+.4*rk),(-pr*.62-sd*.045+.05*W.roll*sf*cat)*1+tz*.4);
 // ---- the head keeps its eyes on what she looks at while the body goes under it; in a turn it goes first
 {const lead=cl(S.om*.09,-.4,.4),hl=cl(b.look+lead*(1-S.gd),-1.25,1.25)-(ty*1.02+py*-.6+b.tw*.6)*.85+(b.hzY||0),rl=-(tz*1.1+pr*-.24)*.42;E(NEC,-tilt*.44+hx*.4+b.lookY*.4+b.sx*.6-.02*cat,hl*.42+((b.sh||0)-(b.sy||0))*.8,rl+sd*.03+b.sz*.4);E(HEA,-tilt*.42+hx*.6+b.lookY*.6+b.sx*.5+.012*sin(t*1.9)+.01*cos(2*(f-.5))*go,hl*.55,rl*.8+.035*sin(t*.57)*(1-go)+sd*.035+b.sz*.5)}
 b.jaw+=(jaw-b.jaw)*ek(dt,16);E(JAW,cl(b.jaw,0,1.1)*.55);
 // ---- an arm that carries nothing swings against its leg from the shoulder, the elbow follows late and the hand last
 for(const i of[0,1]){const q=i?1:-1,g=(i?-1:1),a1=cos(f-.12)*g,a2=cos(f-.75)*g,a3=cos(f-1.3)*g,am=W.arm*(1-ls*.6);let ax=.05-.04*S.gd+go*((.3*am*(1-rk)+.62*rk)*a1-.04-.12*rk),el=-.2-.12*S.gd+go*(-(.16*(1-rk)+.3*rk)*(1-a2)*.9-1.02*rk),az=q*(.13+.02*br*.5+.05*rk+.02*abs(sd)),ay=-q*.12*rk*go,wr_=-.1-.12*a3*go*(1-rk);ax+=lz*-1.2;az+=q*(.75*jolt+1.2*fling[i]);el-=.4*jolt;ax+=.2*jolt+.6*fling[i];
  E(i?UAR:UAL,ax,ay,az+q*.1);E(i?FAR:FAL,el,0,q*-.05);E(i?HAR:HAL,wr_,0,q*-.06)}
 // ---- hair, cloth, fur: each on a spring of its own, pushed by the step, the turn, the blow, a jump and a little wind
 {const h=min(dt,.033),P=S.sp,sp=(key,tg,K,C_)=>{const q=key+'v';P[q]=(P[q]||0)+((tg-(P[key]||0))*K-(P[q]||0)*C_)*h;P[key]=(P[key]||0)+P[q]*h;return P[key]},bob=sin(f*2)*go,sw=abs(sf),tv=cl(((ty-(b.pty??ty))/d_)*.08+S.om*.05,-1.2,1.2),Y=yh+air,vy=cl(((Y-(b.pry??Y))/d_)*.5,-1,1),wind=.05*sin(t*.9+sin(t*.37)*2)+.025*sin(t*2.3+1);b.pty=ty;b.pry=Y;P.tv=(P.tv||0)+(tv-(P.tv||0))*min(1,dt*10);P.vy=(P.vy||0)+(vy-(P.vy||0))*min(1,dt*10);const hq=(b.hza||0)*(b.hzs||1);b.sway=[wind,P.tv,P.vy,go*v];
  {const F_=b.face||(b.face=[0,0,0]);b.bk=(b.bk??(2+Math.random()*3))-dt;if(b.bk<0){b.bkT=.16;b.bk=Math.random()<.2?.32:2+Math.random()*3.5}let bl=0;if(b.bkT>0){b.bkT-=dt;const u=1-b.bkT/.16;bl=u<.35?u/.35:1-(u-.35)/.65}const hz_=abs(b.hza||0);bl=max(bl,cl(hz_*1.6+jolt*.8),hurt*.25,cp&&cp.lids||0,.1+.1*S.cal);const kn_=cl(cp&&cp.knit||0),up=cl(hz_*2+jolt)+.25*max(0,sin(t*.23+b.sd*9))**8;F_[0]+=(bl-F_[0])*min(1,dt*30);F_[1]+=(up-F_[1])*min(1,dt*12);F_[2]+=(kn_-F_[2])*min(1,dt*8)}
  const run=max(0,vf)/6;E(E0,sp('hx',.05+.5*run+tilt*.75+lz*1.4-.1*bob+P.vy*.45+b.sx*.9+wind,70,7),0,sp('hz',-b.tw*1.1+.08*sf*go-P.tv*.9+b.sz*.7+hq*.6+wind*.6,60,6));
  E(E1,sp('fx',-.03-.3*go*sw-lz*.7-P.vy*.25-step*.08+wind*.5-.5*kn,110,9),0,sp('fz',.07*sf*go-P.tv*.35,90,8));E(E2,sp('bx',.04+.26*go*sw+.2*run+lz*.6+P.vy*.3+step*.1+wind*.6,110,9),0,sp('bz',-.07*sf*go-P.tv*.35,90,8));E(E3,sp('ex',.1*bob+lz*.5+P.vy*.3,160,10),0,sp('ez',-b.tw*.4-P.tv*.3,120,9))}
 carry(k);
 // ---- the feet
 const spin=cl((abs(S.om)-4.2)/2)*(1-go),ths=.3*(1-rk)*(1-bk)*(1-ls)+.03,tho=lerp(.74,1.0,rk)*(1-bk*.75)*(1-ls*.5),clr=(th,g)=>(th>0?ank*cos(th)+FB*sin(th):ank*cos(th)-HB*sin(th))+g,off=(th)=>th>0?FB-FB*cos(th)+ank*sin(th):-HB+HB*cos(th)+ank*sin(th);
 const plan=(F,th)=>{/* the ankle over a sole that stands at F and is rolled by th */const e=off(th)*s;F.ax=F.x+sin(F.r)*e;F.az=F.z+cos(F.r)*e;F.ay=clr(th,gnd(F.x,F.z));F.th=th};
 const fly=(F,w,tx,tz,tr,th,lft,side)=>{/* on its way from where it left to where it comes down */const wk=w**.88,k_=sm(wk)*.6+sm5(wk)*.4,e=off(th)*s,sx=F.x0+(tx+sin(tr)*e-F.x0)*k_,sz=F.z0+(tz+cos(tr)*e-F.z0)*k_;F.r=F.r0+wr(tr-F.r0)*sm(w);F.ax=sx+c*side*s;F.az=sz-n*side*s;const g=lerp(F.g0,gnd(tx,tz),sm(w*1.3));F.ay=clr(th,g)+lft;F.th=th;F.lx=tx;F.lz=tz};
 const leave=(F,T)=>{F.x0=F.ax;F.z0=F.az;F.p0=F.th;F.r0=F.r;F.g0=gnd(F.x,F.z);F.g=0;if(T){F.st=.0001;F.T=T}};
 if(inAir){/* both feet off the ground: the legs are drawn up, the front knee higher, and reach for the ground when she comes down */const dn=air<S.air0?1:0,u=cl(air/.3);S.tuck=(S.tuck||0)+((dn?.25:1)*u-(S.tuck||0))*ek(dt,14);for(const i of[0,1]){const F=S.F[i],q=i?1:-1,[h,a]=home(i,A),K_=S.tuck,H=PW[i?THR:THL];inn(h[0],h[1],B);const gx=B[0],gz=B[1]*.7+(i?-.05:.08),hy=H[1];const tx_=lerp(gx,H[0]+q*.02,K_),tz_=lerp(gz,H[2]+(i?-.3:.24),K_),ty_=max(ank-air,lerp(ank-air*(1-.35*K_),hy-LL*(i?.72:.6),K_));out(tx_,tz_,B);const e=ek(dt,18);if(F.g||F.sw||F.st){F.sw=F.st=F.g=0}F.ax+=(B[0]-F.ax)*e;F.az+=(B[1]-F.az)*e;F.ay+=(ty_-F.ay)*ek(dt,22);F.r+=wr(yaw+a*.5-F.r)*e;F.th+=((i?1.0:.55)*(.35+.65*K_)*(dn&&air<.12?.3:1)-F.th)*e;F.x=F.ax;F.z=F.az}S.fl=1}
 else{if(S.fl){S.fl=0;S.tuck=0;S.land.v-=2.1;for(const F of S.F){F.g=1;F.sw=F.st=0;F.x=F.ax-sin(F.r)*off(F.th)*s;F.z=F.az-cos(F.r)*off(F.th)*s;F.lt=F.th}}
 for(const i of[0,1]){const F=S.F[i],e=S.F[1-i],q=i?1:-1,H=PW[i?THR:THL];
  if(S.mv){F.st&&(F.sw=1,F.st=0);const u=(S.ph+(i?.5:0))%1;
   if(u<D){if(F.sw){F.sw=0;F.g=1;F.x=F.lx;F.z=F.lz}const w=u/D;let th=-ths*(1-sm(w/.17))+tho*sm((w-.6)/.4)**1.25+(bk*.32+ls*.14)*(1-sm(w/.3));if(F.lt>.01){F.lt*=exp(-dt*16);th=max(th,F.lt)}plan(F,th)}
   else{const w=(u-D)/(1-D);if(!F.sw){if(!F.ay)plan(F,0);leave(F);F.sw=1}const tr=(1-w)*(1-D)/max(fq,.2),ah=lerp(.5,.36,rk)*D*stride,wd=q*(lerp(lerp(W.w*.8,W.line,cat),.05,rk)+.08*ls+.05*S.gd*(1-rk)+.03*bk);out(wd,0,B);const m=(tr+ah/max(v,.2))*s,tx=B[0]+S.vx*m,tz_=B[1]+S.vz*m;
     const th=lerp(F.p0*(1-sm(w/.7))+.1*sin(PI*cl(w/.4))-ths*sm((w-.48)/.5),F.p0*(1-sm(w/.92))+.42*sin(PI*cl(w/.72))-.03*sm((w-.7)/.3),rk)+(bk*.3+ls*.12)*sm(w);
     fly(F,w,tx,tz_,yaw+S.om*tr*.5+q*lerp(.1,.05,rk),th,sin(PI*w**.86)*lerp(.022,.13+.028*v,rk),q*.035*sin(PI*w)*cat)}}
  else{if(F.sw){F.sw=0;leave(F,.26);F.st=.02}const [h,a]=home(i,A),hx_=h[0],hz_=h[1],hr=yaw+a;
   if(spin>.4&&!F.st){/* a whirl: she turns on the ball of the left foot, the right one sweeps round */if(!i){F.r+=wr(hr-F.r)*ek(dt,30);plan(F,F.th+(.42-F.th)*ek(dt,14))}else{F.x+=(hx_-F.x)*ek(dt,26);F.z+=(hz_-F.z)*ek(dt,26);F.r+=wr(hr-F.r)*ek(dt,26);plan(F,F.th+(.25-F.th)*ek(dt,14));F.ay+=.03}}
   else if(!F.st){const d=hypot(hx_-F.x,hz_-F.z)/s,ra=abs(wr(hr-F.r)),far=d/(S.gd>.5?.105:.075)+ra/(S.gd>.5?.5:.42),oe=(()=>{const [g,y_]=home(1-i,B);return hypot(g[0]-e.x,g[1]-e.z)/s/.09+abs(wr(yaw+y_-e.r))/.45})();home(i,A);
    if(far>1&&(!e.st||e.st>.72)&&(e.st>0||far>=oe*.98)){leave(F,cl((S.cal>.5?.44:.27)-abs(S.om)*.035-d*.08,.16,.44));F.h=min(.13,.022+d*.13)}
    // while it stands: the free leg rests on the ball of its foot, the back foot of a blow lifts its heel and turns, a boot settles after a landing
    const back=i?cl(step)*.55*(1-go)+S.gd*.12:0,fre=.26*S.fr[i];let th=max(back,fre)+(i?0:-.28*cl(-step)*(1-go));if(F.lt>.01){F.lt*=exp(-dt*14);th=max(th,F.lt)}plan(F,F.th+(th-F.th)*ek(dt,soft?30:10));if(i&&step>.05)F.r+=wr(yaw+a+hip*.7*cl(step)-F.r)*ek(dt,12)}
   if(F.st){F.st+=dt/F.T;const w=cl(F.st);fly(F,w,hx_,hz_,hr,F.p0*(1-sm(w/.6))+.42*sin(PI*cl(w/.75))*(1-w*.4)-.1*sin(PI*cl((w-.5)/.5)),sin(PI*w)*F.h,q*.02*sin(PI*w));if(F.st>=1){F.st=0;F.g=1;F.x=hx_;F.z=hz_;plan(F,0)}}}}}
 S.air0=air;
 // ---- the knees and the hips fit themselves to where the feet are
 S.sg=(S.sg??1)+((S.mv||inAir?0:1)-(S.sg??1))*ek(dt,11);let drop=0;const TH=[THL,THR],SK=[SHL,SHR],FT=[FTL,FTR],G=[];
 for(const i of[0,1]){const F=S.F[i],q=i?1:-1,H=PW[TH[i]];inn(F.ax,F.az,A);let x=A[0],y_=F.ay,zz=A[1],th=F.th,r=wr(F.r-yaw);
  if(!i&&S.sg>.01&&step>0){/* the front foot goes with the blow */zz+=.27*step*S.sg;y_+=.055*cl(abs(S.dst)*.14)*sin(PI*cl(step*.8+.1));th-=.22*cl(S.dst*.12)}
  if(liftBig&&liftBig[0]===i&&!S.mv){const w=N('lb'+i,1);y_+=liftBig[1]*w;zz+=liftBig[2]*w;th+=.3*w*cl(liftBig[1]*6)}else C['lb'+i]=0;
  if(hzF&&hzF[0]===i){const a=hzF[1];zz+=.1*a;y_+=.05*max(0,a);th-=.5*a}
  if(kn>.001){/* on one knee: the left foot stands before her, the right knee is down */if(!i){zz=lerp(zz,H[2]+.34,kn);x=lerp(x,H[0]-.03,kn);y_=lerp(y_,ank,kn);r=lerp(r,-.05,kn);th*=1-kn}else{x=lerp(x,H[0]+.05,kn);y_=lerp(y_,.1,kn);zz=lerp(zz,H[2]-k.l2*.97,kn);th=lerp(th,1.35,kn);r=lerp(r,.05,kn)}}
  const dx=x-H[0],dz=zz-H[2],d2=dx*dx+dz*dz,room=y_+sqrt(max(.04,LL*LL-d2)),ex=H[1]-room;
  if(ex>0&&!inAir){/* the leg is too short for the way: behind her the heel comes up more, else the hips go down */const beh=dz*vf+dx*vr<0||!S.mv&&dz<0;let up=0;if(beh&&th>-.05&&F.g){up=min(ex,.11);const e_=up/max(.05,FB*cos(th)-ank*sin(max(0,th)));y_+=up;th+=min(.6,e_);zz+=.3*up*(S.mv?vf>0?1:-1:1)}if(F.g)drop=max(drop,ex-up)}
  G[i]=[x,y_,zz,th,r]}
 S.dp=S.dp||sp0();S.drop=max(0,spr(S.dp,min(.16,drop),dt,drop>S.dp.a?30:15,1));if(S.drop>.0004)for(const P of PW)P[1]-=S.drop;
 for(const i of[0,1]){const [x,y_,zz,th,r]=G[i],q=i?1:-1,fre=S.fr[i],pr_=r*.55+hip*.35+py*.4-q*.12*fre;reach(k,TH[i],SK[i],FT[i],k.l1,k.l2,x,y_,zz,sin(pr_)+q*.03,0,cos(pr_),.9985);qe(Qa,0,r,0);qe(Qb,th,0,0);qm(QW[FT[i]],Qa,Qb)}
 // ---- the hands: each goes to its place on what she holds, and comes there on an arc of its own; while she walks they live with the step.
 // The haft lies in the middle of the closed fist (GRIP) and along it: where the hand is and how it is turned are found together. The right hand carries the thing,
 // the left one, when it holds the same haft, takes it where the haft really is. Before that the thing itself is led clear of the hips, the legs, the trunk and the head
 {const g=cp&&cp.hold,kh=ek(dt,soft?48:cp&&cp.qk?32:16),kD=g&&g.d;if(kD){const l=1/(hypot(...kD)||1);for(let j=0;j<3;j++)S.D[j]+=(kD[j]*l-S.D[j])*kh;const m=1/(hypot(...S.D)||1);for(let j=0;j<3;j++)S.D[j]*=m}
  const am2=S.hw[0]>.4&&S.hw[1]>.4;for(const i of[0,1]){const T=g?i?g.b:g.a:null,Ha=i?HAR:HAL;S.hw[i]+=((T?g.w??1:0)-S.hw[i])*ek(dt,soft?20:T?9:6);if(T){const P=S.hd[i]||(S.hd[i]=(()=>{const o_=PW[Ha];return[o_[0],o_[1],o_[2]]})());for(let j=0;j<3;j++)P[j]+=(T[j]+(j===1?k.up:0)-P[j])*kh}if(S.hw[i]<.01)S.hd[i]=null}
  const sway_=i=>{const q=i?1:-1,two=am2,am=go*(two?.026:.05+.05*rk),cs=cos(f-.35);let z0=(two?-cs:q*cs)*am,y0=(.012*cos(2*(f-PI*D)-.6)*(1-2.4*rk))*go+(two?0:.02*abs(cs)*go*rk)+yh*.35-S.drop*.6+brk*.5,x0=-q*(two?0:.012*cs*go)+RX*.4+(two?0:-pr*.12);if(b.hzH&&(b.hzH[0]===i||b.hzH[0]===2)){x0+=b.hzH[1];y0+=b.hzH[2];z0+=b.hzH[3]}z0+=S.push[1].a*.5;if(kn>0){x0*=1-kn;y0*=1-kn}return[x0,y0,z0]};
  const Gr=GRIP[k.n]||GRIP.m_axe,Dv=[S.D[0],S.D[1],S.D[2]],cor=S.cor||(S.cor=[0,0,0,0,0,0]),P1=S.hd[1],s1=P1?sway_(1):null;
  if(P1&&g&&g.ext&&S.hw[1]>.3){const C=[P1[0]+s1[0],P1[1]+s1[1],P1[2]+s1[2]],D_=Dv.slice();clear(R,k,C,D_,g.ext,g.dk);const e=ek(dt,soft?100:34);for(let j=0;j<3;j++){cor[j]+=(C[j]-P1[j]-s1[j]-cor[j])*e;cor[3+j]+=(D_[j]-Dv[j]-cor[3+j])*e}}else for(let j=0;j<6;j++)cor[j]*=1-ek(dt,8);
  for(let j=0;j<3;j++)Dv[j]+=cor[3+j];{const m=1/(hypot(...Dv)||1);for(let j=0;j<3;j++)Dv[j]*=m}
  if(!P1)S.sl=(S.sl||0)*(1-ek(dt,9));let hr=null;// the middle of the right fist and the way the haft goes through it
  for(const i of[1,0]){const P=S.hd[i],w=S.hw[i];if(!P||w<.01)continue;const q=i?1:-1,U=i?UAR:UAL,Fo=i?FAR:FAL,Ha=i?HAR:HAL,s0=PW[U],o_=PW[Ha],fx=o_[0],fy=o_[1],fz=o_[2],sw=sway_(i),G=[P[0]+sw[0],P[1]+sw[1],P[2]+sw[2]],off=[-q*(.010+Gr[i]),-.068,0];for(let j=0;j<4;j++)Qc[j]=QW[Ha][j];
   let A_=Dv,on=0;if(i)for(let j=0;j<3;j++)G[j]+=cor[j];else{
    if(P1&&hr&&k.n!=='m_shield'){const t0=(P[0]-P1[0])*S.D[0]+(P[1]-P1[1])*S.D[1]+(P[2]-P1[2])*S.D[2],off_=hypot(P[0]-P1[0]-S.D[0]*t0,P[1]-P1[1]-S.D[1]*t0,P[2]-P1[2]-S.D[2]*t0),want=g&&g.on!==undefined?g.on:off_<.115&&g&&g.a?1:0;S.on=(S.on??want)+(want-(S.on??want))*ek(dt,soft?30:10);on=S.on;
     if(on>.01){const [C,H_]=hr,L_=(k.a1+k.a2)*.97;let t=t0;const at=t=>[C[0]+H_[0]*t,C[1]+H_[1]*t,C[2]+H_[2]*t],far=t=>{const a=at(t);return hypot(a[0]-s0[0],a[1]-s0[1],a[2]-s0[2])};if(abs(t)<.13)t=t<0?-.13:.13;if(far(t)>L_){const c_=(s0[0]-C[0])*H_[0]+(s0[1]-C[1])*H_[1]+(s0[2]-C[2])*H_[2],m=sqrt(max(0,L_*L_-far(c_)**2));t=cl(t,c_-m,c_+m);if(abs(t)<.13)t=t<0?-.13:.13}const a=at(t);for(let j=0;j<3;j++)G[j]=lerp(G[j],a[j],on);A_=H_}}else S.on=0;
    if(on<.5){const a=g&&g.da;if(a)A_=a;else if(!(P1&&hr&&on>.01)){R.rotv(NZ,Qc,0,0,1);A_=NZ.slice()}}}
   // the elbow hangs beside the ribs; the higher the hand, the farther out it goes
   const hi=cl((G[1]-s0[1]+.12)/.4),V_=[0,0,0];let tx_=G[0],ty_=G[1]-off[1],tz_=G[2];const lt=1/(hypot(G[0]-s0[0],G[1]-s0[1],G[2]-s0[2])||1);tx_=G[0]-(G[0]-s0[0])*lt*.068;ty_=G[1]-(G[1]-s0[1])*lt*.068;tz_=G[2]-(G[2]-s0[2])*lt*.068;
   // a hand that holds a thing behind the shoulders (a haft across the neck): the elbow hangs under the hand and never goes behind the back; g.el says it outright
   const EL=g&&g.el,bk_=EL?1:sm(cl((s0[2]+.02-G[2])/.09))*sm(cl((G[1]-s0[1]+.10)/.08))*(1-sm(cl((G[1]-s0[1]-.10)/.12)));const po=S.po||(S.po=[[0,-.8,-.3],[0,-.8,-.3]]),pT=[q*lerp(lerp(.62,.98,hi),EL?EL[0]:.42,bk_),lerp(lerp(-.8,-.42,hi),EL?EL[1]:-.90,bk_),lerp(lerp(-.34,.05,hi),EL?EL[2]:.12,bk_)],Po=po[i];{const e=ek(dt,soft?60:12);for(let j=0;j<3;j++)Po[j]+=(pT[j]-Po[j])*e}
   for(let n_=0;n_<4;n_++){reach(k,U,Fo,Ha,k.a1,k.a2,lerp(fx,tx_,w),lerp(fy,ty_,w),lerp(fz,tz_,w),Po[0],Po[1],Po[2]);
    let ax=PW[Ha][0]-PW[Fo][0],ay=PW[Ha][1]-PW[Fo][1],az=PW[Ha][2]-PW[Fo][2];const al=1/(hypot(ax,ay,az)||1),dd=(ax*A_[0]+ay*A_[1]+az*A_[2])*al,e=dd*al**-1*lerp(1,.93,sm((abs(dd)-.75)/.2));ax-=A_[0]*e;ay-=A_[1]*e;az-=A_[2]*e;const m=1/(hypot(ax,ay,az)||1);fr(Qa,ax*m,ay*m,az*m,A_[0],A_[1],A_[2]);
    R.rotv(V_,Qa,off[0],off[1],off[2]);if(n_<3){tx_=G[0]-V_[0];ty_=G[1]-V_[1];tz_=G[2]-V_[2]}}
   // the inner side of the elbow looks away from where the elbow points: so the shoulder is not wrung and what she wears on it stays outside
   {const ex=-Po[0],ey=-Po[1],ez=-Po[2],u=PW[U],e=PW[Fo],h_=PW[Ha],l1=1/k.a1,l2=1/k.a2;fr(QW[U],(e[0]-u[0])*l1,(e[1]-u[1])*l1,(e[2]-u[2])*l1,ex,ey,ez);fr(QW[Fo],(h_[0]-e[0])*l2,(h_[1]-e[1])*l2,(h_[2]-e[2])*l2,ex,ey,ez)}
   const g_=sm((w-.15)/.55),dt_=Qa[0]*Qc[0]+Qa[1]*Qc[1]+Qa[2]*Qc[2]+Qa[3]*Qc[3]<0?-1:1;let L=0;for(let j=0;j<4;j++){Qb[j]=Qc[j]*(1-g_)*dt_+Qa[j]*g_;L+=Qb[j]*Qb[j]}L=1/sqrt(L);for(let j=0;j<4;j++)QW[Ha][j]=Qb[j]*L;after(k,Ha);
   if(i){R.rotv(V_,QW[Ha],off[0],off[1],off[2]);const C=[PW[Ha][0]+V_[0],PW[Ha][1]+V_[1],PW[Ha][2]+V_[2]];R.rotv(V_,QW[Ha],0,0,1);hr=[C,V_.slice()];const to=g&&g.ext&&w>.5&&(soft||am2)?slip(R,C,hr[1],g.ext):0;S.sl=to>(S.sl||0)?to:(S.sl||0)+(to-(S.sl||0))*ek(dt,9)}}
 }
 // what the game asks about the step: dust under the feet
 b.w_=S}
