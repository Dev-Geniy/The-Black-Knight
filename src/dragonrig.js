// ===== the body of the dragon. Nothing here is a recorded animation: every part has a mass, a spring and a reason to move
//  spine   the chest leads into a turn, the loins follow
//  neck    a rod of constant length: the head goes where it wants, the rest of the length has to bend into an S
//  head    kept level, like the head of a bird, and turned to what he looks at
//  tail    a tapering rod: thick and stiff at the root, light and late at the tip; commands run down it as a wave
//  legs    a foot stands where it was put until the body has gone too far from it; the weight moves over the feet that stand
//  wings   the shoulder pulls, the elbow, the wrist and the fingers come after it, each one later; the skin between them holds the air
import * as THREE from 'three';
import {beast} from './foes.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),{sin,cos,PI,hypot,abs,min,max,exp,sqrt}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},mixn=(a,b,k)=>a+(b-a)*k,wrap=a=>Math.atan2(sin(a),cos(a));
const NN=8,NT=14,UP=V(0,1,0);
// a value that follows another one like a weight on a spring: f how quick, z how fast it calms down, r how eagerly it starts
export class Sp{constructor(f,z,r=0,x=0){this.set(f,z,r);this.y=x;this.v=0;this.x=x}
 set(f,z,r=0){this.k1=z/(PI*f);this.k2=1/(4*PI*PI*f*f);this.k3=r*z/(2*PI*f)}
 to(x,dt){const xd=(x-this.x)/dt;this.x=x;const k2=max(this.k2,dt*dt/2+dt*this.k1/2,dt*this.k1);this.y+=dt*this.v;this.v+=dt*(x+this.k3*xd-this.y-this.k1*this.v)/k2;return this.y}
 jump(x){this.y=this.x=x;this.v=0}}
class Sp3{constructor(f,z,r=0){this.a=[0,1,2].map(()=>new Sp(f,z,r))}set(f,z,r=0){this.a.forEach(a=>a.set(f,z,r))}to(p,dt,o){o.x=this.a[0].to(p.x,dt);o.y=this.a[1].to(p.y,dt);o.z=this.a[2].to(p.z,dt);return o}jump(p){this.a[0].jump(p.x);this.a[1].jump(p.y);this.a[2].jump(p.z)}shift(x,y,z){[x,y,z].forEach((q,i)=>{this.a[i].y+=q;this.a[i].x+=q})}kick(x,y,z){this.a[0].v+=x;this.a[1].v+=y;this.a[2].v+=z}}
// the same for a turn
const e0=V(),q9=Q(),q8=Q();
class SpQ{constructor(f,z){this.f=f;this.z=z;this.q=Q();this.w=V()}
 to(t,dt,f=this.f,z=this.z){q9.copy(this.q).invert().premultiply(t);if(q9.w<0)q9.set(-q9.x,-q9.y,-q9.z,-q9.w);const s=sqrt(max(0,1-q9.w*q9.w)),a=2*Math.acos(min(1,q9.w)),k=s<1e-4?2:a/s,o=2*PI*f,h=1/(1+2*z*o*dt+o*o*dt*dt);e0.set(q9.x*k,q9.y*k,q9.z*k);this.w.addScaledVector(e0,o*o*dt).multiplyScalar(h);const l=this.w.length()*dt;if(l>1e-7){q8.setFromAxisAngle(e0.copy(this.w).normalize(),l);this.q.premultiply(q8).normalize()}return this.q}
 jump(t){this.q.copy(t);this.w.set(0,0,0)}}
const m4=new THREE.Matrix4(),bx=V(),by=V(),bz=V();
// a frame: y along the bone, z as near to the pole as it can be
const frame=(o,dir,pole)=>{by.copy(dir).normalize();bz.copy(pole).addScaledVector(by,-pole.dot(by));if(bz.lengthSq()<1e-8)bz.set(by.y,by.z,by.x).addScaledVector(by,-(by.y*by.x+by.z*by.y+by.x*by.z));bz.normalize();bx.crossVectors(by,bz);m4.makeBasis(bx,by,bz);return o.setFromRotationMatrix(m4)};
const mirror=q=>q.set(q.x,-q.y,-q.z,q.w);

export function makeRig(scene,ISLU,opt={}){
 const phone=!!opt.phone,B={b:beast('dragonb'),h:beast('dragonh'),w:beast('dragonw')},J=B.b.J.map(q=>V(...q)),N=B.b.names,I=Object.fromEntries(N.map((n,i)=>[n,i])),NB=N.length;
 const group=new THREE.Group();scene.add(group);
 for(const k of['b','h'])for(const m of B[k].meshes)group.add(m);
 // the left wing is the right one in a mirror
 const WG=[0,1].map(s=>{const o=s?B.w:B.w.twin();for(const m of o.meshes)group.add(m);return o});B.wings=WG;
 const P=Array.from({length:NB},()=>V()),R=Array.from({length:NB},()=>Q()),SC=new Float32Array(NB).fill(1);
 const WP=[0,1].map(()=>Array.from({length:NB},()=>V())),WR=[0,1].map(()=>Array.from({length:NB},()=>Q()));
 const S=4.3,rig={s:S,P,R,I,J,group,vis:true};
 // ---- what he is told to do. Everything else he works out himself
 const C=rig.c={x:0,z:0,yaw:0,alt:0,fly:0,crouch:0,rear:0,pitch:0,roll:0,head:[3.6,3.1,0],look:V(),lookK:1,tilt:0,jaw:0,heat:.12,hz:0,hk:0,neckF:1,coil:0,sway:1,tail:0,tailUp:0,tailF:1,open:0,flap:0,flapA:0,spread:0,wingUp:0,wfold:0,limp:0,paw:null,ground:(x,z)=>0,step:null,breath:1,blink:0,hit:0};
 const body={p:V(),y:new Sp(1.7,.42,.4),pi:new Sp(1.5,.45),ro:new Sp(1.3,.42),sx:new Sp(1.6,.6),sz:new Sp(1.6,.6),bend:new Sp(1.4,.5),q:Q(),qc:Q(),qp:Q(),yaw:0,v:V(),a:V(),px:0,pz:0,wy:0,first:1};
 let T=0,phase=0;const t0=V(),t1=V(),t2=V(),t3=V(),t4=V(),qa=Q(),qb=Q(),qc=Q(),eu=new THREE.Euler(0,0,0,'YXZ');
 // ---- legs: 0 left hind, 1 left front, 2 right hind, 3 right front
 const LEG=[['h','L'],['f','L'],['h','R'],['f','R']].map(([k,n],i)=>{const id=['a','b','c','d'].map(q=>I[k+q+n]),j=id.map(q=>J[q]);const pole=k==='h'?V(0,0,1):V(0,0,-1);return{i,id,k,s:n==='L'?-1:1,home:V(j[3].x,0,j[3].z),l1:j[0].distanceTo(j[1])*S,l2:j[1].distanceTo(j[2])*S,mt:j[2].clone().sub(j[3]).multiplyScalar(S),pole,ref:[frame(Q(),j[1].clone().sub(j[0]),pole).invert(),frame(Q(),j[2].clone().sub(j[1]),pole).invert(),frame(Q(),j[3].clone().sub(j[2]),V(0,0,1)).invert()],F:V(),F0:V(),G:V(),yaw:0,yaw0:0,sw:0,u:0,T:.4,pitch:0,down:1,sp:new Sp3(2.4,.55),spP:new Sp(3,.5),air:0,slide:new Sp(3,.6)}});
 const footH=J[I.fdL].y*S,stand=.85*S;
 const homeOf=(l,o,lead=0)=>{const c=cos(body.yaw),n=sin(body.yaw),k=1+.12*C.crouch,x=l.home.x*S*k*(1+.25*C.spread),z=l.home.z*S+(l.k==='f'?.35:-.2)*C.crouch;o.set(C.x+x*c+z*n+body.v.x*lead,0,C.z-x*n+z*c+body.v.z*lead);return o};
 const lift=(l,Tm)=>{l.sw=1;l.u=0;l.T=Tm;l.F0.copy(l.F);l.yaw0=l.yaw;l.down=0};
 function legs(dt){const v=hypot(body.v.x,body.v.z),turn=abs(body.wy)*1.6,go=v+turn,fast=sm((v-5)/3),duty=mixn(.7,.52,fast),stride=mixn(2.5,5.4,sm(v/9)),fr=cl(go/stride,.0,2.4);phase=(phase+fr*dt)%1;const off=mixn(1,0,fast),PH=[0,.25*off+.5*(1-off),.5,.75*off];const g=C.ground;
  let busy=0;for(const l of LEG)busy+=l.sw;
  for(const l of LEG){const Ts=cl((1-duty)/max(.01,fr),.2,.62);homeOf(l,l.G,duty/max(.4,fr)*.5*min(1,go));l.G.y=g(l.G.x,l.G.z);
   if(C.fly>.35||C.paw&&C.paw.i===l.i&&C.paw.k>.01||C.rear>.3&&l.k==='f'){l.air=min(1,l.air+dt*5);l.sw=0;continue}
   if(l.air>0){// he comes down: the foot reaches for the ground first
    l.air=0;l.sw=1;l.u=.55;l.T=.42;l.F0.copy(l.F);l.yaw0=l.yaw;l.down=0}
   if(!l.sw){const far=hypot(l.F.x-l.G.x,l.F.z-l.G.z),ph=(phase+PH[l.i])%1;if(go>.5?ph<.12&&far>.3||far>stride*.82:far>.42&&busy<1||abs(wrap(l.yaw-body.yaw))>.5&&busy<1){lift(l,go>.5?Ts:.42);busy++}}
   if(l.sw){l.u+=dt/l.T;const u=min(1,l.u),k=u*u*u*(u*(6*u-15)+10),H=(.42+.06*v)*(1-.35*C.crouch);l.F.x=mixn(l.F0.x,l.G.x,k);l.F.z=mixn(l.F0.z,l.G.z,k);l.yaw=l.yaw0+wrap(body.yaw-l.yaw0)*k;const gy=g(l.F.x,l.F.z);l.F.y=max(gy,mixn(l.F0.y,l.G.y,k))+H*Math.pow(sin(PI*u),.85);
    // the heel goes up first, the toes hang behind, and open before they touch
    l.pitch=u<.3?.95*sm(u/.3):u<.8?mixn(.95,-.28,sm((u-.3)/.5)):mixn(-.28,0,sm((u-.8)/.2));if(l.u>=1){l.sw=0;l.down=1;l.F.y=gy;l.pitch=0;body.y.v-=.35+.05*v;C.step&&C.step(l,cl(.35+v*.09))}}
   else{l.F.y=g(l.F.x,l.F.z);l.pitch*=exp(-dt*12)}}}
 function legPose(l,dt){const fr=l.k==='f',qh=fr?body.qc:body.qp,H=P[l.id[0]],a=J[l.id[0]],o=fr?J[I.CH]:J[I.PE],op=P[fr?I.CH:I.PE];
  // the shoulder blade slides along the ribs after the foot
  const rel=t0.set(l.F.x-op.x,0,l.F.z-op.z),fw=rel.dot(t1.set(sin(body.yaw),0,cos(body.yaw))),sl=l.slide.to(l.air?0:cl((fw-(l.home.z*S-o.z*S))*.16,-.3,.3),dt);H.copy(a).sub(o).multiplyScalar(S);H.z+=sl;H.y+=abs(sl)*.25+(l.sw?.1*sin(PI*cl(l.u)):0);H.applyQuaternion(qh).add(op);
  const c=t2;let yaw=l.yaw,pit=l.pitch;
  if(l.air){// in the air the legs hang back, tucked to the belly, and swing a little late
   const pw=C.paw&&C.paw.i===l.i?C.paw:null;if(pw){t0.copy(pw.p);pit=pw.pitch||0;yaw=body.yaw+(pw.yaw||0);l.sp.set(5.5,.55,.6)}else{const rr=fr&&C.rear>.3;t0.set(l.home.x*S*(rr?1.05:.8),rr?(-.48+.05*sin(T*2.3+l.i))*S:(-.36+.02*sin(T*3.1+l.i*1.7))*S,(rr?.33:fr?-.16:-.62)*S+(rr?0:fr?.32*S:-.1*S));t0.applyQuaternion(qh).add(t3.copy(op));if(!rr)t0.y=max(t0.y,C.ground(t0.x,t0.z)+.2);pit=rr?1.1+.15*sin(T*2+l.i):1.35;l.sp.set(2.2,.5,0)}
   if(l.air<.25){l.sp.jump(l.F);l.air=.25}l.sp.to(t0,dt,l.F);l.pitch=l.spP.to(pit,dt);pit=l.pitch;l.yaw=body.yaw+wrap(yaw-body.yaw)}
  else l.spP.jump(l.pitch);
  // the ankle: as the leg gets longer, the heel comes off the ground
  let hp=pit;for(let n=0;n<4;n++){eu.set(hp,yaw,0);qa.setFromEuler(eu);c.copy(l.mt).applyQuaternion(qa);c.x+=l.F.x;c.z+=l.F.z;c.y+=l.F.y+footH;const D=c.distanceTo(H),L=(l.l1+l.l2)*.985;if(D<=L||hp>1.2||l.air)break;hp+=cl((D-L)*.55,.02,.4)}
  P[l.id[3]].set(l.F.x,l.F.y+footH,l.F.z);R[l.id[3]].copy(qa);
  if(hp>pit+.01&&!l.air){eu.set(pit,yaw,0);R[l.id[3]].setFromEuler(eu)}
  let D=t3.subVectors(c,H).length();const L=(l.l1+l.l2)*.997;if(D>L){H.addScaledVector(t3,(D-L)/D);D=L}D=max(D,abs(l.l1-l.l2)*1.05+.05);const d=t3.subVectors(c,H).normalize();
  const pl=t4.copy(l.pole);pl.x+=.28*l.s;pl.applyQuaternion(qh);pl.addScaledVector(d,-pl.dot(d)).normalize();const ca=cl((l.l1*l.l1+D*D-l.l2*l.l2)/(2*l.l1*D),-1,1),sa=sqrt(1-ca*ca),K=P[l.id[1]].copy(H).addScaledVector(d,l.l1*ca).addScaledVector(pl,l.l1*sa);P[l.id[2]].copy(c);
  frame(R[l.id[0]],t0.subVectors(K,H),pl).multiply(l.ref[0]);frame(R[l.id[1]],t0.subVectors(c,K),pl).multiply(l.ref[1]);frame(R[l.id[2]],t0.subVectors(P[l.id[3]],c),t1.set(sin(yaw),0,cos(yaw))).multiply(l.ref[2])}
 // ---- the trunk
 const spring3=(n,f,z)=>Array.from({length:n},()=>new Sp3(f,z));
 function trunk(dt){const g=C.ground,b=body;if(b.first){b.px=C.x;b.pz=C.z;b.yaw=C.yaw;b.y.jump(g(C.x,C.z)+stand+C.alt);for(const l of LEG){homeOf(l,l.F);l.F.y=g(l.F.x,l.F.z);l.yaw=C.yaw}}
  const vx=(C.x-b.px)/dt,vz=(C.z-b.pz)/dt,k=min(1,dt*9);const ax=(vx-b.v.x)*k/dt,az=(vz-b.v.z)*k/dt;b.v.x+=(vx-b.v.x)*k;b.v.z+=(vz-b.v.z)*k;b.a.x+=(ax-b.a.x)*k;b.a.z+=(az-b.a.z)*k;b.px=C.x;b.pz=C.z;const w=wrap(C.yaw-b.yaw)/dt;b.wy+=(w-b.wy)*min(1,dt*7);b.yaw=C.yaw;
  if(b.first){b.v.set(0,0,0);b.a.set(0,0,0);b.wy=0}const n=sin(b.yaw),c=cos(b.yaw),fv=b.v.x*n+b.v.z*c,fa=b.a.x*n+b.a.z*c;
  legs(dt);
  // where the standing feet are, there goes the weight
  let sx=0,sz=0,m=0,hf=0,hb=0,hl=0,hr=0,nf=0,nb=0;for(const l of LEG){if(l.down&&!l.air){homeOf(l,t0);sx+=l.F.x-t0.x;sz+=l.F.z-t0.z;m++;if(LEG.filter(q=>q.down&&!q.air).length<4){sx+=(t0.x-C.x)*.34;sz+=(t0.z-C.z)*.2}}const y=l.air?g(l.F.x,l.F.z):l.sw?l.G.y:l.F.y;l.k==='f'?(hf+=y,nf++):(hb+=y,nb++);l.s>0?hr+=y:hl+=y}
  const gr=1-C.fly;sx=b.sx.to(m?cl(sx/m*.55,-.55,.55)*gr:0,dt);sz=b.sz.to(m?cl(sz/m*.5,-.6,.6)*gr:0,dt);hf/=nf||1;hb/=nb||1;
  const gy=mixn((hf+hb)/2,g(C.x,C.z),C.fly),br=.018*S*sin(T*1.5)*C.breath,bob=.05*sin(phase*4*PI)*min(1,abs(fv)*.2)*gr;const y=b.y.to(gy+C.alt+stand*(1-.36*C.crouch)*gr+stand*.92*C.fly+br+bob+.42*S*C.rear*.62,dt);
  const slope=-Math.atan2(hf-hb,.98*S)*gr,pi=b.pi.to(slope-C.rear*.92+C.pitch-cl(fa*.011,-.2,.2)+.035*C.crouch,dt),ro=b.ro.to(C.roll+Math.atan2(hl-hr,.62*S)*-.6*gr+cl(b.wy*fv*.02,-.35,.35)*(gr*.6+C.fly*1.6)-sx*.09,dt);
  b.p.set(C.x+sx,y,C.z+sz);eu.set(pi,b.yaw,-ro);b.q.setFromEuler(eu);
  // the chest goes first, the loins later
  const be=b.bend.to(cl(b.wy*.2+C.tail*.05,-.34,.34),dt),cp=-.10*C.rear+.05*sin(phase*4*PI)*min(1,abs(fv)*.12);eu.set(cp-.02*sin(T*1.5),be,.02*sin(phase*2*PI)*min(1,abs(fv)*.4));b.qc.setFromEuler(eu).premultiply(b.q);eu.set(-cp*.6+.18*C.rear,-be,-.03*sin(phase*2*PI)*min(1,abs(fv)*.4));b.qp.setFromEuler(eu).premultiply(b.q);
  const o=J[I.SP];P[I.SP].set(0,0,o.z).multiplyScalar(S).applyQuaternion(b.q).add(b.p);R[I.SP].copy(b.q);
  P[I.CH].copy(J[I.CH]).sub(o).multiplyScalar(S).applyQuaternion(qa.copy(b.q).slerp(b.qc,.5)).add(P[I.SP]);R[I.CH].copy(b.qc);P[I.PE].copy(J[I.PE]).sub(o).multiplyScalar(S).applyQuaternion(qa.copy(b.q).slerp(b.qp,.5)).add(P[I.SP]);R[I.PE].copy(b.qp);SC[I.CH]=1+.018*sin(T*1.5+.3)*C.breath+.05*C.hk;SC[I.SP]=1+.01*sin(T*1.5)*C.breath;b.first=0}
 // ---- the neck and the head
 const LN=J[I.N1].distanceTo(J[I.N0])*S,NL=LN*NN,nd=Array.from({length:NN+1},()=>V()),nt=Array.from({length:NN+1},()=>V()),ns=spring3(NN+1,4,.5),nv=Array.from({length:NN+1},()=>V()),hs=new Sp3(2.5,.52,.5),hq=new SpQ(3.0,.62),jaw=new Sp(5.5,.42),hp=V(),BZ=Array.from({length:4},()=>V()),SM=24,sp_=Array.from({length:SM+1},()=>V()),sl=new Float32Array(SM+1);let nfirst=1;
 const bez=m=>{const [a,b,c,d]=BZ;b.copy(a).addScaledVector(t0,m);c.copy(d).addScaledVector(t1,-m*.72);let L=0;for(let i=0;i<=SM;i++){const u=i/SM,w=1-u,A=w*w*w,B_=3*w*w*u,C_=3*w*u*u,D=u*u*u;sp_[i].set(a.x*A+b.x*B_+c.x*C_+d.x*D,a.y*A+b.y*B_+c.y*C_+d.y*D,a.z*A+b.z*B_+c.z*C_+d.z*D);if(i)L+=sp_[i].distanceTo(sp_[i-1]);sl[i]=L}return L};
 function neck(dt){const base=nd[0].copy(J[I.N0]).sub(J[I.CH]).multiplyScalar(S).applyQuaternion(body.qc).add(P[I.CH]),n=sin(body.yaw),c=cos(body.yaw),h=C.head;
  hp.set(base.x+h[0]*n+h[2]*c,base.y+h[1],base.z+h[0]*c-h[2]*n);if(C.headW)hp.lerp(C.headW,C.headK??1);
  // the head swings a little against the step, and it is never below the ground
  hp.y=max(hp.y,C.ground(hp.x,hp.z)+.42);const lp=C.limp;
  if(nfirst){hs.jump(hp);nd[NN].copy(hp)}hs.set(2.3*C.neckF,.52,.55);
  if(lp<.02)hs.to(hp,dt,nd[NN]);else{const p=nd[NN],w=nv[NN],f=(1-lp)*(1-lp)*200;w.x+=(hp.x-p.x)*f*dt;w.y+=(hp.y-p.y)*f*dt-19*lp*dt;w.z+=(hp.z-p.z)*f*dt;w.multiplyScalar(exp(-dt*1.4));p.addScaledVector(w,dt);const g=C.ground(p.x,p.z)+.36;if(p.y<g){p.y=g;if(w.y<-1.5&&C.fallen)C.fallen(p,-w.y);w.y*=-.22;w.x*=.6;w.z*=.6}hs.jump(p)}
  const end=nd[NN],D=t3.subVectors(end,base).length();if(D>NL*.985)end.copy(base).addScaledVector(t3,NL*.985/D);
  // what he looks at; he cannot break his neck for it
  const ne=t2.subVectors(end,nd[NN-1]);if(nfirst)ne.set(n,0,c);ne.normalize();const look=t4.copy(C.look).sub(end);look.y-=.0;if(look.lengthSq()<.01)look.set(n,0,c);look.normalize().lerp(t3.set(n,.0,c),1-C.lookK).normalize();if(lp>.02)look.lerp(ne,lp*.9).normalize();const ang=Math.acos(cl(look.dot(ne),-1,1)),mx=1.5;if(ang>mx)look.lerp(ne,1-mx/ang).normalize();
  const side=t3.set(cos(Math.atan2(look.x,look.z)),0,-sin(Math.atan2(look.x,look.z))),up=e0.crossVectors(look,side).normalize();m4.makeBasis(side,up,look);qa.setFromRotationMatrix(m4);qb.setFromAxisAngle(bx.set(0,0,1),C.tilt+.04*sin(T*.7)+lp*.9);qa.multiply(qb);if(nfirst)hq.jump(qa);hq.to(qa,dt,2.7*C.neckF*(1-lp*.6));
  if(lp<.98){BZ[0].copy(base);BZ[3].copy(end);t0.set(0,.78+.5*C.coil,.62-.75*C.coil).normalize().applyQuaternion(body.qc);t1.set(0,0,1).applyQuaternion(hq.q).lerp(t3.subVectors(end,base).normalize(),.35).normalize();let lo=.02*NL,hi=1.7*NL;for(let i=0;i<9;i++){const m=(lo+hi)/2;bez(m)>NL?hi=m:lo=m}const L=bez((lo+hi)/2);let j=0;for(let i=1;i<NN;i++){const s=L*i/NN;while(j<SM-1&&sl[j+1]<s)j++;nt[i].lerpVectors(sp_[j],sp_[j+1],(s-sl[j])/max(1e-4,sl[j+1]-sl[j]))}}
  for(let i=1;i<NN;i++){const p=nd[i];if(nfirst){p.copy(nt[i]);ns[i].jump(p);nv[i].set(0,0,0);continue}if(lp<.02){ns[i].set(mixn(5.6,3.3,i/NN)*C.neckF,.5);t3.copy(p);ns[i].to(nt[i],dt,p);nv[i].subVectors(p,t3).divideScalar(dt)}else{const w=nv[i],f=(1-lp)*(1-lp)*240+3*(1-i/NN);w.x+=(nt[i].x-p.x)*f*dt;w.y+=(nt[i].y-p.y)*f*dt-19*lp*dt;w.z+=(nt[i].z-p.z)*f*dt;w.multiplyScalar(exp(-dt*1.6));t3.copy(p);p.addScaledVector(w,dt);const g=C.ground(p.x,p.z)+.44;if(p.y<g){p.y=g;w.y*=-.15;w.x*=.6;w.z*=.6}ns[i].jump(p)}}
  if(lp>=.02)nv[NN].multiplyScalar(1);t4.copy(base);const pre=lp>.02?nd.map(p=>p.clone()):null;for(let it=0;it<(lp>.02?6:3);it++){for(let i=NN-1;i>0;i--){t3.subVectors(nd[i],nd[i+1]).setLength(LN);nd[i].copy(nd[i+1]).add(t3)}nd[0].copy(t4);for(let i=1;i<=NN;i++){t3.subVectors(nd[i],nd[i-1]).setLength(LN);nd[i].copy(nd[i-1]).add(t3)}}
  if(pre){for(let i=1;i<=NN;i++)nv[i].addScaledVector(t3.subVectors(nd[i],pre[i]),min(1/dt,30)*.6);hs.jump(nd[NN])}nfirst=0;
  // turns run from the chest to the head and are shared out along the way
  let q=qb.copy(body.qc);t0.set(0,0,1).applyQuaternion(q);for(let i=0;i<NN;i++){t1.subVectors(nd[i+1],nd[i]).normalize();qc.setFromUnitVectors(t0,t1);q.premultiply(qc);R[I['N'+i]].copy(q);t0.copy(t1);P[I['N'+i]].copy(nd[i])}
  t1.set(0,1,0).applyQuaternion(q);t2.set(0,1,0).applyQuaternion(hq.q);t2.addScaledVector(t0,-t2.dot(t0)).normalize();let tw=Math.atan2(t3.crossVectors(t1,t2).dot(t0),t1.dot(t2));if(!isFinite(tw))tw=0;for(let i=0;i<NN;i++){const r=R[I['N'+i]];t3.set(0,0,1).applyQuaternion(r);qc.setFromAxisAngle(t3,tw*sm((i+1)/NN));r.premultiply(qc)}
  P[I.HD].copy(nd[NN]);R[I.HD].copy(hq.q);const ja=jaw.to(C.jaw*.72+.018*sin(T*1.5),dt);qc.setFromAxisAngle(bx.set(1,0,0),max(-.02,ja));R[I.JW].copy(hq.q).multiply(qc);P[I.JW].copy(J[I.JW]).sub(J[I.HD]).multiplyScalar(S).applyQuaternion(hq.q).add(P[I.HD])}
 // ---- the tail
 const t2_=V(),LT=J[I.T0].distanceTo(J[I.T1])*S,tp=Array.from({length:NT+1},()=>V()),tv=Array.from({length:NT+1},()=>V()),HI=new Float32Array(128);let hi_=0,tfirst=1,ht=0;
 function tail(dt){const base=tp[0];t4.copy(base);base.copy(J[I.T0]).sub(J[I.PE]).multiplyScalar(S).applyQuaternion(body.qp).add(P[I.PE]);const bvx=tfirst?0:(base.x-t4.x)/dt*kT,bvy=tfirst?0:(base.y-t4.y)/dt*kT,bvz=tfirst?0:(base.z-t4.z)/dt*kT;ht+=dt;while(ht>.01){ht-=.01;hi_=(hi_+1)&127;HI[hi_]=C.tail}
  // the command goes down the tail as a wave: the tip hears it last
  const say=i=>HI[(hi_-min(120,Math.round(i*3.1/C.tailF)))&127];t0.set(0,-.06+.2*C.tailUp,-1).normalize().applyQuaternion(body.qp);const sd=t1.set(1,0,0).applyQuaternion(body.qp).setY(0).normalize(),lp=C.limp;
  for(let i=1;i<=NT;i++){const u=i/NT,p=tp[i],w=tv[i],sw=C.sway*(.05+.07*u)*sin(T*1.15-i*.42)+C.sway*.03*sin(T*2.7-i*.7),yawb=sw+say(i)*(.55+.9*u)/NT*1.35-cl(body.wy,-2,2)*.05*(1-u),pb=((i<5?-.055:i<9?.0:i<12?.05:-.01)*(1-C.fly*.7)+.05*C.tailUp*(1-u)-.04*C.fly*sin(T*2.1-i*.5));
   qa.setFromAxisAngle(UP,yawb);t0.applyQuaternion(qa);qa.setFromAxisAngle(t2.crossVectors(t0,UP).normalize(),pb);t0.applyQuaternion(qa).normalize();t3.copy(tp[i-1]).addScaledVector(t0,LT);
   if(tfirst){p.copy(t3);w.set(0,0,0);continue}
   const f=mixn(4.6,2.15,Math.pow(u,.8))*C.tailF*(1-lp*.75),o=2*PI*f,z=.62-.12*u,k=o*o*(1-lp*.6),h=1/(1+2*z*o*dt+k*dt*dt),q=.72*(1-u*.45);
   w.x=(w.x+(k*(t3.x-p.x)+2*z*o*bvx*q)*dt)*h;w.y=(w.y+(k*(t3.y-p.y)+2*z*o*bvy*q-7*lp)*dt)*h;w.z=(w.z+(k*(t3.z-p.z)+2*z*o*bvz*q)*dt)*h;t2.copy(p);p.addScaledVector(w,dt);
   t3.subVectors(p,tp[i-1]).normalize();// bones let it bend only so far, more at the thin end
   if(i>1){t2_.subVectors(tp[i-1],tp[i-2]).normalize();const d_=t3.dot(t2_),mx=.16+.26*u,co=cos(mx);if(d_<co){t3.addScaledVector(t2_,-d_);if(t3.lengthSq()<1e-6)t3.copy(sd);t3.normalize().multiplyScalar(sin(mx)).addScaledVector(t2_,co)}}
   p.copy(tp[i-1]).addScaledVector(t3,LT);const r=.6*(1-u)+.1,g=C.ground(p.x,p.z)+r;if(p.y<g){p.y=g;w.x*=.96;w.z*=.96}w.x=mixn(w.x,(p.x-t2.x)/dt,.5);w.y=mixn(w.y,(p.y-t2.y)/dt,.8);w.z=mixn(w.z,(p.z-t2.z)/dt,.5);const l=w.length();if(l>46)w.multiplyScalar(46/l);
   // the next piece starts from where this one really looks, but remembers a little of what was wanted
   t0.lerp(t3.subVectors(p,tp[i-1]).normalize(),.5).normalize()}
  tfirst=0;let q=qb.copy(body.qp);t0.set(0,0,-1).applyQuaternion(q);for(let i=0;i<NT;i++){t1.subVectors(tp[i+1],tp[i]).normalize();qc.setFromUnitVectors(t0,t1);q.premultiply(qc);R[I['T'+i]].copy(q);t0.copy(t1);P[I['T'+i]].copy(tp[i])}rig.tip=tp[NT]}
 // ---- wings. All is worked out for the right one; the left is its mirror
 const WN=['W0','W1','W2','F0a','F1a','F2a','F3a','F0b','F1b','F2b','F3b'],WI=WN.map(n=>I[n]),TIPS=B.b.tips.map(q=>V(...q)),jw=n=>J[I[n]],bd=[jw('W1').clone().sub(jw('W0')),jw('W2').clone().sub(jw('W1')),V(.2,0,.05),...[0,1,2,3].map(i=>jw('F'+i+'b').clone().sub(jw('W2'))),...[0,1,2,3].map(i=>TIPS[i].clone().sub(jw('F'+i+'b')))],WPAR=[-1,0,1,2,2,2,2,3,4,5,6];
 const bref=bd.map(d_=>frame(Q(),d_,UP).invert()),key=(L)=>L.map(([d_,n_],i)=>frame(Q(),V(...d_),V(...n_)).multiply(bref[i]));
 // folded: the elbow up behind the shoulder, the wrist by the neck, the fingers back along the ribs
 const FOLD=key([[[.34,.50,-.80],[.75,.45,.25]],[[.10,-.13,.98],[.95,.25,.0]],[[.3,-.2,-.5],[.95,.2,0]],[[.13,.05,-1],[.96,.28,.1]],[[.10,-.055,-1],[.97,.22,.08]],[[.07,-.16,-1],[.98,.16,.06]],[[.04,-.27,-1],[.99,.1,.05]],[[-.02,.0,-1],[.97,.25,0]],[[-.03,-.05,-1],[.98,.2,0]],[[-.05,-.12,-1],[.98,.15,0]],[[-.06,-.2,-1],[.99,.1,0]]]);
 const OPEN=key(bd.map((d_,i)=>[[d_.x,d_.y+(i<1?.05:i<3?.02:0),d_.z],[0,1,0]]));
 // half open and raised: a threat
 const MANT=key([[[.62,.72,-.32],[-.3,.6,.7]],[[.55,.72,.30],[-.4,.45,.8]],[[.5,.1,-.2],[-.3,.5,.8]],[[.80,.52,-.42],[-.3,.75,.5]],[[.74,.10,-.68],[0,.85,.4]],[[.56,-.24,-.82],[.3,.85,.3]],[[.34,-.48,-.84],[.55,.7,.2]],[[.86,.02,-.55],[0,.9,.3]],[[.70,-.36,-.68],[.3,.85,.2]],[[.42,-.60,-.72],[.55,.75,.1]],[[.18,-.74,-.70],[.75,.6,0]]]);
 const ws=[0,1].map(()=>({q:WN.map((_,i)=>new SpQ([4.2,3.5,2.9,2.5,2.35,2.2,2.1,1.9,1.8,1.7,1.65][i],[.6,.55,.52,.46,.44,.44,.44,.38,.36,.36,.36][i])),o:WN.map((_,i)=>new Sp([2.6,2.2,1.9,1.5,1.45,1.4,1.35,1.3,1.25,1.2,1.2][i],.7)),b:new Sp(3.2,.32),b2:new Sp(2.3,.3),pm:V(),first:1}));
 const zA=V(0,0,1),wq=Q(),wq2=Q();
 function wing(s,dt){const W=ws[s],p=WP[s],r=WR[s],side=s?1:-1,asym=side*cl(C.roll*.5+body.wy*.12*C.fly,-.4,.4),op=cl(C.open),mt=C.wingUp;
  // the beat: down with the whole hand spread, up with the wrist folded
  const a=C.flapA*sin(C.flap)+asym,da=cos(C.flap),up=cl(da)*C.flapA*op;
  for(let i=0;i<WN.length;i++){const o=W.o[i].to(op,dt),late=i<1?0:i<2?.22:i<3?.42:i<7?.62:.9,ai=C.flapA*sin(C.flap-late)*(i<1?1:i<3?1.05:i<7?1.12:1.22)+asym;wq.copy(FOLD[i]).slerp(OPEN[i],o);if(mt>.01)wq.slerp(MANT[i],mt*(1-o*.4));
   if(i>0&&up>.02){// the way up: the elbow and the fingers give in, so the air passes by
    const k=up*(i<3?.32:i<7?.26:.2);wq.slerp(FOLD[i],k*.75)}
   wq2.setFromAxisAngle(zA,ai*sm(op*1.4));wq.premultiply(wq2);if(C.wfold)wq.slerp(FOLD[i],C.wfold*(i<1?.35:.6));
   if(C.limp>.02){wq2.setFromAxisAngle(zA,-.55*C.limp);wq.premultiply(wq2)}
   if(W.first)W.q[i].jump(wq);W.q[i].to(wq,dt);const q=r[WI[i]].copy(W.q[i].q);if(!s)mirror(q);q.premultiply(body.qc)}
  W.first=0;const at=(o,j,k)=>{t0.copy(j).sub(k).multiplyScalar(S);if(!s)t0.x*=-1;return t0};
  p[WI[0]].copy(at(0,jw('W0'),J[I.CH])).applyQuaternion(body.qc).add(P[I.CH]);for(let i=1;i<WN.length;i++){const k=WPAR[i];p[WI[i]].copy(at(0,J[WI[i]],J[WI[k]])).applyQuaternion(r[WI[k]]).add(p[WI[k]])}
  // no finger goes through the ground: the wing gives way instead
  let deep=0;for(let i=0;i<4;i++){t1.copy(at(0,TIPS[i],J[WI[7+i]])).applyQuaternion(r[WI[7+i]]).add(p[WI[7+i]]);W['t'+i]=(W['t'+i]||V()).copy(t1);const g=C.ground(t1.x,t1.z)+.12;if(t1.y<g)deep=max(deep,g-t1.y)}
  if(deep>.02){const L=9;qa.setFromAxisAngle(t2.set(sin(body.yaw),0,cos(body.yaw)),side*min(.9,deep/L));for(let i=1;i<WN.length;i++){p[WI[i]].sub(p[WI[0]]).applyQuaternion(qa).add(p[WI[0]]);r[WI[i]].premultiply(qa)}r[WI[0]].premultiply(qa);for(let i=0;i<4;i++)W['t'+i].sub(p[WI[0]]).applyQuaternion(qa).add(p[WI[0]])}}
 // the skin between the fingers
 const NU=phone?8:11,NVV=phone?5:7,PAN=[[0,1],[1,2],[2,3],[3,4]],pv=(NU+1)*(NVV+1),VN=pv*4+(6+1)*(4+1);
 const memG=()=>{const g=new THREE.BufferGeometry(),p=new Float32Array(VN*3),n=new Float32Array(VN*3),u=new Float32Array(VN*2),I_=[];for(let k=0;k<4;k++)for(let i=0;i<=NU;i++)for(let j=0;j<=NVV;j++){const o=k*pv+i*(NVV+1)+j;u[o*2]=i/NU;u[o*2+1]=(k+j/NVV)/4;if(i<NU&&j<NVV)I_.push(o,o+1,o+NVV+1,o+1,o+NVV+2,o+NVV+1)}const b=pv*4;for(let i=0;i<=6;i++)for(let j=0;j<=4;j++){const o=b+i*5+j;u[o*2]=.15+.5*i/6;u[o*2+1]=.05+.2*j/4;if(i<6&&j<4)I_.push(o,o+1,o+5,o+1,o+6,o+5)}g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,3));g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setIndex(I_);return g};
 const memT=(()=>{const Sx=1024,Sy=1024,c=document.createElement('canvas');c.width=Sx;c.height=Sy;const x=c.getContext('2d');x.fillStyle='#4a1410';x.fillRect(0,0,Sx,Sy);let sd=5;const r=()=>(sd=sd*16807%2147483647)/2147483647;for(let i=0;i<900;i++){const a=r()*Sx,b=r()*Sy,q=20+r()*90;const g=x.createRadialGradient(a,b,0,a,b,q);const k=r();g.addColorStop(0,k<.5?'rgba(20,5,8,.16)':'rgba(150,50,28,.12)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(a-q,b-q,q*2,q*2)}
  // vessels run from the wrist to the edge and branch
  const ve=(px,py,a,w,L,d)=>{let X=px,Y=py;x.lineWidth=w;x.strokeStyle=`rgba(${20+d*12},6,8,${.75-.13*d})`;x.beginPath();x.moveTo(X,Y);for(let i=0;i<L;i++){a+=(r()-.5)*.28;X+=cos(a)*13;Y+=sin(a)*13;x.lineTo(X,Y);if(d<3&&r()<.17){x.stroke();ve(X,Y,a+(r()<.5?-1:1)*(.35+r()*.5),w*.62,L*.55|0,d+1);x.lineWidth=w;x.strokeStyle=`rgba(${20+d*12},6,8,${.75-.13*d})`;x.beginPath();x.moveTo(X,Y)}}x.stroke()};for(let k=0;k<4;k++)for(let i=0;i<4;i++)ve(0,Sy*(k+.16+.23*i)/4,(r()-.5)*.1,4.2,86,0);
  // folds across, old tears at the edge
  for(let i=0;i<120;i++){const a=r()*Sx,b=r()*Sy;x.strokeStyle='rgba(210,110,70,.07)';x.lineWidth=1+r()*2;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+20,b+30,a+(r()-.5)*40,b+60+r()*60);x.stroke()}
  x.globalCompositeOperation='destination-out';for(let i=0;i<34;i++){const b=r()*Sy,l=18+r()*r()*150;x.beginPath();x.moveTo(Sx+4,b-4-r()*8);x.quadraticCurveTo(Sx-l*.6,b+r()*6,Sx-l,b+r()*8);x.quadraticCurveTo(Sx-l*.5,b+10,Sx+4,b+8+r()*14);x.fill()}for(let i=0;i<9;i++){x.beginPath();x.ellipse(Sx*(.4+.5*r()),r()*Sy,6+r()*14,3+r()*6,r()*3,0,7);x.fill()}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t})();
 const memM=new THREE.MeshStandardMaterial({map:memT,alphaTest:.5,side:THREE.DoubleSide,roughness:.58,metalness:0,envMapIntensity:.5});memM.onBeforeCompile=s=>{s.uniforms.uSun=ISLU.uSun;s.uniforms.uSunC=ISLU.uSunC;s.uniforms.uN=ISLU.uNight;s.fragmentShader='uniform vec3 uSun,uSunC;uniform float uN;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','{vec3 L=normalize((viewMatrix*vec4(uSun,0.)).xyz);float b=max(0.,dot(normal,-L)),e=pow(max(0.,dot(normalize(-vViewPosition)*-1.,-L)),3.);totalEmissiveRadiance+=pow(diffuseColor.rgb,vec3(.8))*vec3(1.9,.62,.34)*uSunC*(b*.55+b*e*.9)*(1.-uN);}')};
 const mem=[0,1].map(()=>{const m=new THREE.Mesh(memG(),memM);m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;group.add(m);return m}),ca=Array.from({length:5},()=>Array.from({length:NU+1},()=>V()));
 function skin(s,dt){const W=ws[s],p=WP[s],g=mem[s].geometry,A=g.attributes.position.array,w2=p[I.W2],side=s?1:-1;
  for(let k=0;k<4;k++){const b=p[I['F'+k+'b']],t=W['t'+k];for(let i=0;i<=NU;i++){const u=i/NU,o=ca[k][i],h=.44;if(u<h){const q=u/h;o.lerpVectors(w2,b,q)}else o.lerpVectors(b,t,(u-h)/(1-h));// a finger is a bow, not a stick
    const e=sin(PI*u)*.0;o.y+=e}}
  // the last field goes from the elbow to the hip
  t3.set(.17*side,1.0,-.42).sub(J[I.PE]).multiplyScalar(S).applyQuaternion(body.qp).add(P[I.PE]);t4.set(.2*side,1.0,.0).sub(J[I.SP]).multiplyScalar(S).applyQuaternion(body.q).add(P[I.SP]);const el=p[I.W1];for(let i=0;i<=NU;i++){const u=i/NU,w=1-u;ca[4][i].set(w*w*el.x+2*w*u*t4.x+u*u*t3.x,w*w*el.y+2*w*u*t4.y+u*u*t3.y,w*w*el.z+2*w*u*t4.z+u*u*t3.z)}
  // the air: the middle of the hand moves, the skin is pushed the other way and springs back
  t0.copy(ca[1][NU>>1]).add(ca[3][NU>>1]).multiplyScalar(.5);t1.subVectors(ca[0][NU],w2).cross(t2.subVectors(ca[3][NU],w2)).normalize();if(!s)t1.negate();if(W.f2===undefined){W.pm.copy(t0);W.f2=1}const vn=cl(t2.subVectors(t0,W.pm).divideScalar(dt).dot(t1),-30,30);W.pm.copy(t0);const op=W.o[4].y,bl=W.b.to(-vn*.030*op+.16*op*(1-C.fly)+.32*C.fly*op-.05,dt),b2=W.b2.to(-vn*.02*op,dt);W.vn=vn;
  let o=0;for(let k=0;k<4;k++){const L=ca[k],M=ca[k+1];for(let i=0;i<=NU;i++){const u=i/NU;for(let j=0;j<=NVV;j++){const v=j/NVV,sc=sin(PI*v),ue=u*(1-(k===3?.24:.15)*sc*sm(u*1.6))*NU,a=min(NU-1,ue|0),f=ue-a,x1=L[a],x2=L[a+1],y1=M[a],y2=M[a+1];let X=(x1.x+(x2.x-x1.x)*f)*(1-v)+(y1.x+(y2.x-y1.x)*f)*v,Y=(x1.y+(x2.y-x1.y)*f)*(1-v)+(y1.y+(y2.y-y1.y)*f)*v,Z=(x1.z+(x2.z-x1.z)*f)*(1-v)+(y1.z+(y2.z-y1.z)*f)*v;const wd=min(3.4,hypot(x2.x-y2.x,x2.y-y2.y,x2.z-y2.z)),q=sc*sin(PI*min(1,u*.72+.1))*wd*(bl+b2*(u-.4))+sc*u*u*u*wd*.05*sin(T*13+v*7+k*2+u*4)*min(1,abs(vn)*.1+.25*op);X+=t1.x*q;Y+=t1.y*q-.10*sc*wd*(1-op)*u;Z+=t1.z*q;A[o++]=X;A[o++]=Y;A[o++]=Z}}}
  const a0=p[I.W0],a1=p[I.W1];for(let i=0;i<=6;i++){const u=i/6;for(let j=0;j<=4;j++){const v=j/4,w=1-u,bx_=u<.5?a0.x+(a1.x-a0.x)*u*2:a1.x+(w2.x-a1.x)*(u-.5)*2,by_=u<.5?a0.y+(a1.y-a0.y)*u*2:a1.y+(w2.y-a1.y)*(u-.5)*2,bz_=u<.5?a0.z+(a1.z-a0.z)*u*2:a1.z+(w2.z-a1.z)*(u-.5)*2,k=v*(1-.22*sin(PI*u)*0),ex=a0.x*w+w2.x*u,ey=a0.y*w+w2.y*u,ez=a0.z*w+w2.z*u,m=k*.86,q=sin(PI*u)*sin(PI*v)*.5*bl;A[o++]=bx_+(ex-bx_)*m+t1.x*q;A[o++]=by_+(ey-by_)*m+t1.y*q;A[o++]=bz_+(ez-bz_)*m+t1.z*q}}
  g.attributes.position.needsUpdate=true;normals(g)}
 function normals(g){const p=g.attributes.position.array,n=g.attributes.normal.array,I_=g.index.array;n.fill(0);for(let i=0;i<I_.length;i+=3){const a=I_[i]*3,b=I_[i+1]*3,c=I_[i+2]*3,x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],u=p[c]-p[a],v=p[c+1]-p[a+1],w=p[c+2]-p[a+2],X=y*w-z*v,Y=z*u-x*w,Z=x*v-y*u;for(const q of[a,b,c]){n[q]+=X;n[q+1]+=Y;n[q+2]+=Z}}for(let i=0;i<n.length;i+=3){const l=hypot(n[i],n[i+1],n[i+2])||1;n[i]/=l;n[i+1]/=l;n[i+2]/=l}g.attributes.normal.needsUpdate=true}
 // ---- everything goes to the card
 function put(o,Pp,Rr,mir){const b=o.buf;for(let i=0;i<NB;i++){const p=Pp[i],q=Rr[i],j=J[i],s=S*SC[i],x=q.x,y=q.y,z=q.z,w=q.w,jx=mir?-j.x:j.x;const a=[(1-2*(y*y+z*z))*s,2*(x*y-z*w)*s,2*(x*z+y*w)*s,2*(x*y+z*w)*s,(1-2*(x*x+z*z))*s,2*(y*z-x*w)*s,2*(x*z-y*w)*s,2*(y*z+x*w)*s,(1-2*(x*x+y*y))*s],k=i*12;for(let r=0;r<3;r++){b[k+r*4]=a[r*3];b[k+r*4+1]=a[r*3+1];b[k+r*4+2]=a[r*3+2];b[k+r*4+3]=(r?r>1?p.z:p.y:p.x)-(a[r*3]*jx+a[r*3+1]*j.y+a[r*3+2]*j.z)}}
  const h=C.hit;b[NB*12]=h*.24;b[NB*12+1]=h*.07;b[NB*12+2]=h*.02;b[NB*12+3]=0;b[NB*12+4]=.62;b[NB*12+5]=.46;b[NB*12+6]=.42;b[NB*12+7]=1;o.tex.needsUpdate=true}
 rig.reset=()=>{hc=0;body.first=1;nfirst=tfirst=1;for(const w of ws){w.first=1;w.f2=undefined}for(const l of LEG){l.air=0;l.sw=0;l.down=1;l.pitch=0}HI.fill(0)};
 // what hangs on a flying body flies with it: the springs feel the changes of the speed, not the speed
 const pc=V(),dp_=V();let hc=0;function carry(){const c=P[I.CH];if(!hc){hc=1;pc.copy(c);return}dp_.subVectors(c,pc);pc.copy(c);const k=mixn(.35,.94,C.fly),x=dp_.x*k,y=dp_.y*k,z=dp_.z*k;hs.shift(x,y,z);nd[NN].x+=x;nd[NN].y+=y;nd[NN].z+=z;for(let i=1;i<NN;i++){ns[i].shift(x,y,z);nd[i].x+=x;nd[i].y+=y;nd[i].z+=z}for(const l of LEG)if(l.air){l.sp.shift(x,y,z);l.F.x+=x;l.F.y+=y;l.F.z+=z}
  const q=mixn(.2,.9,C.fly);kT=1-q;for(let i=1;i<=NT;i++){tp[i].x+=dp_.x*q;tp[i].y+=dp_.y*q;tp[i].z+=dp_.z*q}}
 let kT=1;
 function solve(dt){T+=dt;trunk(dt);carry();for(const l of LEG)legPose(l,dt);neck(dt);tail(dt);wing(0,dt);wing(1,dt)}
 rig.step=dt=>{if(dt<=0)return;const n=dt>.02?2:1,d=min(.05,dt)/n;for(let i=0;i<n;i++)solve(d);skin(0,min(.05,dt));skin(1,min(.05,dt));C.hit=max(0,C.hit-dt*6);
  put(B.b,P,R);put(B.h,P,R);put(WG[1],WP[1],WR[1]);put(WG[0],WP[0],WR[0],1);const bk=max(0,1-abs((T%4.7)-.1)*11)+C.blink;B.h.heat.value.set(max(0,1-bk),0,0,1);B.h.gul.value=C.hk;B.b.heat.value.set(C.heat,C.hk*2.6,C.hz,.3)};
 rig.lod=d=>{const k=d<(phone?20:34)?0:d<95?1:2;for(const o of[B.b,B.h,...WG])o.meshes.forEach((m,i)=>m.visible=i===k)};
 rig.show=v=>{group.visible=rig.vis=v};
 // places on him, for the blade of the king and for the eye of the camera
 const spots={HEA:[I.HD,0,.09,.1],CROWN:[I.HD,-.142,.165,-.16],MOUTH:[I.HD,0,-.03,.42],EYE:[I.HD,.07,.05,.166],NEC:[I.N4,0,0,0],CHE:[I.CH,0,-.19,.3],HEART:[I.CH,0,-.06,.36],BACK:[I.SP,0,.3,.1],PEL:[I.PE,0,0,0],NAPE:[I.N7,0,.13,.02],WINGR:[I.CH,.16,.3,.0],HORNR:[I.HD,.115,.15,-.075],THROAT:[I.N3,0,-.10,.06],HAL:[I.fdL,0,0,.1],HAR:[I.fdR,0,0,.1]};
 rig.at=(n,o)=>{const q=spots[n]||spots.CHE;return o.set(q[1],q[2],q[3]).multiplyScalar(S).applyQuaternion(R[q[0]]).add(P[q[0]])};
 rig.dir=(n,x,y,z,o)=>o.set(x,y,z).applyQuaternion(R[(spots[n]||spots.HEA)[0]]);
 rig.onNeck=(k,o,up=0)=>{const i=min(NN-1,k*NN|0),f=k*NN-i;o.lerpVectors(nd[i],nd[i+1],f);if(up){t0.set(0,1,0).applyQuaternion(R[I['N'+i]]);o.addScaledVector(t0,up)}return o};
 rig.onTail=(k,o)=>{const i=min(NT-1,k*NT|0),f=k*NT-i;return o.lerpVectors(tp[i],tp[i+1],f)};rig.tailV=k=>tv[min(NT,Math.round(k*NT))].length();
 // a blow: the body answers with its own springs
 rig.kick=(d_,n=1)=>{hs.kick(d_.x*9*n,d_.y*9*n,d_.z*9*n);for(let i=2;i<NN;i++)ns[i].kick(d_.x*6*n*i/NN,d_.y*5*n*i/NN,d_.z*6*n*i/NN);hq.w.x+=(Math.random()-.5)*6*n;hq.w.z+=(Math.random()-.5)*7*n;body.ro.v+=(Math.random()-.5)*.8*n;body.y.v-=1.2*n;for(let i=6;i<=NT;i++)tv[i].y+=3*n*Math.random()};
 rig.body=body;rig.legs=LEG;rig.nd=nd;rig.tp=tp;rig.hq=hq;rig.ws=ws;rig.WP=WP;rig.B=B;rig.nv=nv;rig.memM=memM;rig.get=()=>({phase,T});
 rig.dispose=()=>{scene.remove(group)};rig.show(false);return rig}
