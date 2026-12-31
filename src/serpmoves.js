// ===== how the Fire Serpent lies. He crawls the way a snake does: every part of him goes over the very place where the head went. When he rears, the front of him
// leaves the ground and bends into an S that is always as long as his neck is; the tail strikes as a whip, each joint a little later than the one before it.
// Between two ways of lying nothing jumps: the difference melts away
import * as THREE from 'three';import {N,SP,thick} from './serpbody.js';
const {sin,cos,min,max,hypot,exp,atan2}=Math,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)};
export const KN=17,KT=40;const L0=KN*SP,gr=Array.from({length:N},(_,i)=>thick(i/(N-1))*.70);
export function makeSpine(H){const D=Array.from({length:N},()=>V()),T=Array.from({length:N},()=>V()),off=Array.from({length:N},()=>V());let tr=[],way='',clock=0;const up=new Float32Array(N),lf=new Float32Array(N);
 const b={x:0,z:0,rel:0,raise:0,hd:0,run:0};// the place under the head, how high over the ground, how far the head is lifted, where he crawls
 const pt=(x,z,rel)=>({x,z,rel,y:H(x,z)+rel});
 function reset(x,z,rel,hd){tr=[];for(let i=N+6;i>=0;i--)tr.push(pt(x-sin(hd)*i*SP*.12,z-cos(hd)*i*SP*.12,rel-i*SP*.97));Object.assign(b,{x,z,rel,raise:0,hd,run:0});way='';}
 // the line of the body as it lies now becomes the way he came
 function take(){tr=[];for(let i=N-1;i>=0;i--){const p=D[i];tr.push({x:p.x,z:p.z,y:p.y-gr[i],rel:p.y-gr[i]-H(p.x,p.z)})}const p=tr[tr.length-1];b.x=p.x;b.z=p.z;b.rel=p.rel;b.raise=0;way='~'}
 function note(){const l=tr[tr.length-1];if(!l||hypot(b.x-l.x,b.z-l.z,b.rel-l.rel)>.42)tr.push(pt(b.x,b.z,b.rel));if(tr.length>420)tr.splice(0,tr.length-300)}
 // what hung in the air after a leap falls down, unless he still flies
 function sag(dt){for(const p of tr)if(p.rel>0){p.v=(p.v||0)+22*dt;const d=min(p.rel,p.v*dt);p.rel-=d;p.y-=d}else p.v=0}
 function crawl(dt,tx,tz,sp,turn,wave=.52){const want=atan2(tx-b.x,tz-b.z),d=atan2(sin(want-b.hd),cos(want-b.hd));b.hd+=cl(d,-turn*dt,turn*dt);b.run+=sp*dt;const a=b.hd+wave*cos(b.run*.40);b.x+=sin(a)*sp*dt;b.z+=cos(a)*sp*dt;return a}
 function along(){// the body on the way the head went
  let j=tr.length-1,x=b.x,z=b.z,rel=b.rel,y=H(x,z)+rel,left=0;T[0].set(x,y,z);T[0].r=rel;for(let i=1;i<N;i++){let need=SP;while(j>=0){const q=tr[j],l=hypot(q.x-x,q.y-y,q.z-z);if(l>=need){const k=need/l;x+=(q.x-x)*k;z+=(q.z-z)*k;rel+=(q.rel-rel)*k;y+=(q.y-y)*k;need=0;break}need-=l;x=q.x;z=q.z;rel=q.rel;y=q.y;j--}if(need>0){left+=need;y-=need*.2}T[i].set(x,y,z);T[i].r=rel}
  for(let i=0;i<N;i++){const p=T[i];p.y=H(p.x,p.z)+p.r+gr[i]+b.raise*(1-sm(i/10))}}
 const A=V(),B=V(),c1=V(),c2=V(),q0=V(),q1=V(),bez=(t,o)=>{const s=1-t;return o.set(0,0,0).addScaledVector(B,s*s*s).addScaledVector(c1,3*s*s*t).addScaledVector(c2,3*s*t*t).addScaledVector(A,t*t*t)};
 function neck(n){B.copy(T[KN]);A.copy(n.p);q0.subVectors(T[KN],T[KN+1]).normalize();q0.multiplyScalar(.55);q0.y+=n.up??1;q0.normalize();q1.copy(n.dir).normalize();const set=h=>{c1.copy(B).addScaledVector(q0,h);c2.copy(A).addScaledVector(q1,-h*.85);c2.y+=h*.12},len=()=>{let l=0;q2.copy(B);for(let i=1;i<=14;i++){bez(i/14,q3);l+=q3.distanceTo(q2);q2.copy(q3)}return l};
  let lo=.2,hi=26;for(let i=0;i<11;i++){const m=(lo+hi)/2;set(m);len()<L0?lo=m:hi=m}set(lo);
  // even steps along the bow
  const M=40;let l=0,i=KN-1;q2.copy(B);const full=max(.1,len()),st=full/KN;q2.copy(B);for(let k=1;k<=M&&i>=0;k++){bez(k/M,q3);const d=q3.distanceTo(q2);while(i>=0&&l+d>=st*(KN-i)-1e-4){T[i].copy(q2).lerp(q3,cl((st*(KN-i)-l)/(d||1)));i--}l+=d;q2.copy(q3)}while(i>=0)T[i--].copy(A);T[0].copy(A);
  if(B.y>H(B.x,B.z)-.5)for(let i=1;i<KN;i++){const p=T[i];p.y=max(p.y,H(p.x,p.z)+gr[i]*.95)}}
 const q2=V(),q3=V();
 // o: neck {p,dir,up}, tail {yaw(j),pitch(j)}, ring {x,z,k,n}, rest (places), shake 0..1, melt: how fast the difference goes
 function solve(dt,o){clock+=dt;const w=(o.rest?'r':'')+(o.neck?'n':'')+(o.tail?'t':'')+(o.ring?'o':'');if(o.rest)for(let i=0;i<N;i++)T[i].copy(o.rest[i]);else{note();along();if(o.neck)neck(o.neck);
   if(o.tail)for(let i=KT+1;i<N;i++){const j=i-KT,y=o.tail.yaw(j),p=o.tail.pitch(j),c=cos(p)*SP;T[i].copy(T[i-1]);T[i].x+=sin(y)*c;T[i].z+=cos(y)*c;T[i].y+=sin(p)*SP;T[i].y=max(T[i].y,H(T[i].x,T[i].z)+gr[i])}
   if(o.ring){const r=o.ring;for(let i=0;i<r.n;i++){const e=1-(1-r.k)*sm((r.n-i)/6);T[i].x=r.x+(T[i].x-r.x)*e;T[i].z=r.z+(T[i].z-r.z)*e;T[i].y=H(T[i].x,T[i].z)+gr[i]+T[i].r+b.raise*(1-sm(i/10))}}}
  // where he crosses himself, the front of him lies over what was there before, and does not go through it
  for(let i=N-1;i>=0;i--){let u=0;if(!o.rest&&!o.tail&&!(o.neck&&i<KN)&&T[i].r>-1)for(let j=i+6;j<N;j++){const q=T[j];if(q.r<-1)continue;const R=(gr[i]+gr[j])*1.3,l=hypot(T[i].x-q.x,T[i].z-q.z);if(l<R)u=max(u,q.y+up[j]+R*.95*Math.sqrt(1-l*l/(R*R))-T[i].y)}up[i]=u}
  for(let i=1;i<N;i++)up[i]=max(up[i],up[i-1]*.80-.05);for(let i=N-2;i>=0;i--)up[i]=max(up[i],up[i+1]*.80-.05);for(let i=0;i<N;i++){lf[i]+=(up[i]-lf[i])*(1-exp(-dt*9));T[i].y+=lf[i]}
  if(w!==way){if(way!==''||o.rest)for(let i=0;i<N;i++)off[i].subVectors(D[i],T[i]);else off.forEach(v=>v.set(0,0,0));way=w||'-';if(!o.rest)off[0].set(0,0,0)}
  const f=exp(-dt*(o.melt||4.5));for(let i=0;i<N;i++){off[i].multiplyScalar(f);D[i].copy(T[i]).add(off[i])}if(o.neck)D[0].copy(o.neck.p);
  if(o.shake>.01)for(let i=1;i<N-1;i++){const p=D[i-1],q=D[i+1],dx=p.x-q.x,dz=p.z-q.z,l=hypot(dx,dz)||1,a=o.shake*sin(i*.62-clock*17)*min(1,i/6)*.75;D[i].x+=dz/l*a;D[i].z-=dx/l*a;D[i].y+=o.shake*.5*max(0,sin(i*.4-clock*13))}
  return D}
 return{b,D,reset,take,crawl,sag,soft(){way='~'},solve,out:i=>T[i].r>-.6&&T[i].r<1.2,gr,reach:L0,root:()=>D[KN]}}
// where he lies for ever: along the edge of the grove, away from the door
export function restLine(H,GR,DR,hx,hz){const a0=atan2(hx-GR[0],hz-GR[1]),r0=hypot(hx-GR[0],hz-GR[1]),dA=atan2(DR[0]-GR[0],DR[1]-GR[1]),d=atan2(sin(a0-dA),cos(a0-dA))>=0?1:-1,L=[];let a=a0;for(let i=0;i<N;i++){const r=r0+(19.5-r0)*sm(i/16)+1.5*sin(i*.42)*sm(i/8),x=GR[0]+sin(a)*r,z=GR[1]+cos(a)*r,p=V(x,H(x,z)+gr[i]*(i<2?1.35:i<4?1.1:.92),z);L.push(p);a+=d*SP/max(6,r)}return L}
