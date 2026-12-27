// ===== the feet of the king stand on the ground itself: a sole that carries him keeps its place in the world until it is lifted,
// and a foot that has to be elsewhere gets there by a step. Nothing slides, whichever way he goes, turns or stops.
const {sin,cos,atan2,hypot,min,max,abs,PI}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},lerp=(a,b,k)=>a+(b-a)*k,wrap=a=>atan2(sin(a),cos(a));
export function makeSteps(king){const F=[0,1].map(()=>({wx:0,wz:0,wy:0,sx:0,sz:0,sy:0,q:-1,st:0,T:.2,h:.05,ok:false,x:0,z:0,yaw:0,y:0,t:0,g:1})),W={x:0,z:0,r:0,G:1.2,ok:false,flat:true,c:1,s:0};
 const out=(x,z,o)=>{o.x=W.x+W.G*(x*W.c+z*W.s);o.z=W.z+W.G*(z*W.c-x*W.s);return o},inn=(x,z,o)=>{const a=(x-W.x)/W.G,b=(z-W.z)/W.G;o.x=a*W.c-b*W.s;o.z=a*W.s+b*W.c;return o},A={x:0,z:0},B={x:0,z:0},L={x:0,z:0};
 return{F,W,drop(){for(const f of F)f.ok=false},
  // where the king stands in this frame. A sudden jump of his place takes the feet along
  frame(yaw){const P=king.g.parent,g=king.g,x=P?P.position.x:0,z=P?P.position.z:0,r=(P&&P.rotation.order==='XYZ'&&P.type!=='Scene'?P.rotation.y:yaw)+g.rotation.y;W.G=P&&P.type!=='Scene'?P.scale.x||1.2:1;W.flat=abs(g.rotation.x)+abs(g.rotation.z)+(P?abs(P.rotation.x)+abs(P.rotation.z):0)<.03;
   const dx=x-W.x,dz=z-W.z;if(!W.ok||hypot(dx,dz)>1.3)for(const f of F)f.ok=false;W.ok=true;W.x=x;W.z=z;W.r=r;W.c=cos(r);W.s=sin(r);if(!W.flat)for(const f of F)f.ok=false},
  // i: which foot, tx,tz,ty: where the pose wants it, go: null or {p: phase of the step, D: part of it on the ground, H: half a stride, v: speed, f: steps in a second, mx,mz: which way, lx}, o:{dt, far: how far it may stand from its place, T: how fast it steps, lift}
  foot(i,tx,tz,ty,go,o){const f=F[i],e=F[1-i],dt=o.dt;if(!f.ok){out(tx,tz,A);f.wx=A.x;f.wz=A.z;f.wy=W.r+ty;f.q=-1;f.st=0;f.ok=true;f.tx=undefined}if(go||f.tx===undefined||!f.on){f.tx=tx;f.tz=tz;f.ty=ty}else{const k=1-Math.exp(-dt*(o.sl||15));tx=f.tx+=(tx-f.tx)*k;tz=f.tz+=(tz-f.tz)*k;ty=f.ty+=wrap(ty-f.ty)*k}f.on=!go;f.y=0;f.k=0;
   if(go){f.st=0;const p=go.p,D=go.D;
    if(p<D){f.q=-1;f.g=1}
    else{const q=(p-D)/(1-D);if(f.q<0){f.sx=f.wx;f.sz=f.wz;f.sy=f.wy}f.q=q;f.g=0;
     // the place where it will come down is ahead of him by the way he still has to go
     const a=go.H+go.v*(1-q)*(1-D)/go.f,k=sm(q)*.55+.45*q*q*q*(q*(q*6-15)+10);out(go.lx+go.mx*a,go.mz*a,B);f.wx=lerp(f.sx,B.x,k);f.wz=lerp(f.sz,B.z,k);f.wy=f.sy+wrap(W.r+ty-f.sy)*k;f.k=q}}
   else{out(tx,tz,B);const wy=W.r+ty;if(f.q>=0){/* he stopped while it was in the air: it still has to come down */f.st=max(.01,.35*f.q);f.T=.24;f.h=.05;f.q=-1;f.sx=f.wx;f.sz=f.wz;f.sy=f.wy}
    if(!f.st){f.g=1;const d=hypot(B.x-f.wx,B.z-f.wz)/W.G,a=abs(wrap(wy-f.wy));if((d>o.far||a>(o.turn||.42))&&(!e.st||e.st>.6||d>.34)){f.st=.001;f.T=o.T;f.h=min(.12,(o.lift||.03)+d*.16);f.sx=f.wx;f.sz=f.wz;f.sy=f.wy}}
    if(f.st){f.st+=dt/f.T;const k=sm(f.st);f.wx=lerp(f.sx,B.x,k);f.wz=lerp(f.sz,B.z,k);f.wy=f.sy+wrap(wy-f.sy)*k;f.y=f.h*sin(PI*cl(f.st)**.85);f.g=f.st>.85?1:0;f.k=cl(f.st);if(f.st>=1){f.st=0;f.g=1}}}
   inn(f.wx,f.wz,L);
   // a leg has an end: what stays too far behind is drawn after him
   {const cx=o.hx,dx=L.x-cx,dz=L.z,d=hypot(dx,dz),m=o.max||.6;if(d>m){L.x=cx+dx/d*m;L.z=dz/d*m;out(L.x,L.z,A);f.wx=A.x;f.wz=A.z;if(f.q>=0&&d>m*1.4){f.sx=A.x;f.sz=A.z}}}
   f.x=L.x;f.z=L.z;f.yaw=wrap(f.wy-W.r);const am=1.15;if(abs(f.yaw)>am){f.yaw=cl(f.yaw,-am,am);f.wy=W.r+f.yaw}return f}}}
// a thing on a spring: it comes a little late, goes a little too far and settles
export const spring=(s,to,dt,K=90,C=12)=>{let h=min(dt,.06);const n=max(1,Math.ceil(h/.017));h/=n;for(let i=0;i<n;i++){s.v+=((to-s.a)*K-s.v*C)*h;s.a+=s.v*h}return s.a};
