// ===== past the steps: the king leaps at the edge of the wall, hangs on it for a moment, throws himself up and lands with all his weight. Down again: a leap.
// The movement of the body is in hands.js (WALL), here is the way he goes and the edge his palms hold.
import * as THREE from 'three';
import {wallPose,wallMove,wallT} from './hands.js';
const {sin,cos,atan2,hypot,min,max,PI}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=k=>{k=cl(k);return k*k*(3-2*k)},wrap=a=>atan2(sin(a),cos(a)),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),rnd=(a,b)=>a+Math.random()*(b-a);
const ez={s:sm,i:u=>u*u,o:u=>1-(1-u)*(1-u),l:u=>u},way=(t,K)=>{let i=0;while(i<K.length-1&&t>=K[i+1][0])i++;const a=K[i],b=K[i+1];return b&&t>a[0]?a[1]+(b[1]-a[1])*ez[b[2]||'s']((t-a[0])/(b[0]-a[0])):a[1]};
// X: S, hero, king, edge(p) -> {s,u,v,top} beside a wall or null, at(s,u,v) -> [x,z], E: where the edge is, D: how high it is
export function makeClimb(X){const {S,hero,king,E,D}=X,K={},P=V(),Q=V();let c=null;
 // the height above the yard and the distance to the edge, as shares of the whole time
 const Y=[[0,0],[.14,0],[.25,.72,'o'],[.34,.54,'s'],[.43,.42],[.6,1.5,'s'],[.76,D-.02,'o'],[.83,D+.13,'o'],[.89,D,'i'],[1,D]],F=[[.13,-.72],[.25,-.52],[.43,-.55],[.6,-.36],[.8,.24],[.9,.6],[1,.74]];
 const toRoot=(w,o)=>{const y=hero.rotation.y,h=hero.position,x=w.x-h.x,z=w.z-h.z;o[0]=(x*cos(y)-z*sin(y))/1.2;o[1]=(w.y-h.y)/1.2;o[2]=(x*sin(y)+z*cos(y))/1.2;return o},tmp=[0,0,0];
 const mix=(a,b,k)=>{for(let i=0;i<3;i++)a[i]+=(b[i]-a[i])*k};
 function start(n,e,fast){const h=hero.position,[ax,az]=X.at(e.s,e.u,E),[bx,bz]=X.at(e.s,e.u,E+1);c=S.clb={n,s:e.s,u:e.u,t:0,T:wallT(n)*(fast?.8:1),v0:e.v,y0:h.y,f:atan2(bx-ax,bz-az)+(n==='hop'?PI:0),e:0,ax,az};S.dash=0;S.slash=S.slamT=0;S.want=S.cut=false;S.swing=null;S.pace=0;
  if(n==='climb')X.snd('air',.35);else{X.snd('air',.22);X.dust(h,3,.4)}king.jolt=1}
 // what is heard and seen on the way
 const EV={climb:[[.14,()=>{X.thud(.4,62);X.dust(hero.position,5,.5)}],[.26,()=>{X.thud(.7,52);X.clang(.16,.55);X.shake(.24);for(const q of[-1,1]){edge(q,P);X.chips(P,5)}king.jolt=1}],[.44,()=>X.roar(.2,.8)],[.62,()=>X.snd('air',.3)],[.88,()=>{X.thud(1,40);X.clang(.12,.42);X.shake(.4);X.land(hero.position);king.jolt=1}]],
  hop:[[.72,()=>{X.thud(1,38);X.clang(.12,.45);X.shake(.45);X.land(hero.position,1);king.jolt=1}]]};
 const edge=(q,o)=>{const [x,z]=X.at(c.s,c.u,E+.05),r=q*.32;return o.set(x+cos(c.f)*r,D+.05,z-sin(c.f)*r)};
 return{K,start,get on(){return !!c},off(){c=S.clb=null},
  // after the king has moved: did he come against the edge from below, or step off it? p0: where he was before
  look(p0,busy){const h=hero.position;if(c||S.up)return;const a=X.edge(p0.x,p0.z),b=X.edge(h.x,h.z);
   // the handrails of the steps: nobody walks through them from the side
   if(a&&b&&a.s===b.s&&!a.top&&!b.top&&a.step!==b.step&&(b.step?X.y(h)>h.y+.9:h.y>1)){const [x,z]=X.at(a.s,a.u,b.v);h.x=x;h.z=z;return}
   if(b&&b.top&&h.y<D-.9&&!(a&&(a.top||a.step))){if(S.aim)return;const fr=a||b;
     // from the side of the gate, or with full hands, the wall lets nobody up
     if(busy||fr.v>E){h.x=p0.x;h.z=p0.z;return}start('climb',{...b,v:fr.v},S.dash>0||X.run());return}
   if(a&&a.top&&h.y>D-.5&&!(b&&(b.top||b.step))&&!busy&&!S.aim){const e=b||a;if(e.v<E+.4)start('hop',{s:e.s,u:cl(a.u,-30,30),v:e.v},S.dash>0)}},
  step(dt){if(!c)return;if(S.down>0){c=S.clb=null;return}const h=hero.position;c.t+=dt;const u=min(1,c.t/c.T);let v;
   if(c.n==='climb'){v=u<.13?c.v0-E+(-.72-(c.v0-E))*sm(u/.13):way(u,F);h.y=u<.14?c.y0*(1-sm(u/.14)):way(u,Y)}
   else{const k=cl((u-.1)/.62);v=.1-1.75*(1-(1-k)*(1-k)*.35-(1-k)*.65)-.12*sm((u-.72)/.2);h.y=u<.72?D+1.5*k-(D+1.5)*k*k:0;if(u<.72)h.y=max(0,h.y)}
   const [x,z]=X.at(c.s,c.u,E+v);h.x=x;h.z=z;hero.rotation.y+=wrap(c.f-hero.rotation.y)*min(1,dt*(c.n==='climb'?16:9));
   while(c.e<EV[c.n].length&&u>=EV[c.n][c.e][0])EV[c.n][c.e++][1]();
   // the sword hangs on his back meanwhile
   king.shk=min(1,(king.shk||0)+dt*(u<.8?14:0));
   wallPose(c.n,u,K);if(c.n==='climb'){const w=sm((u-.19)/.06)*(1-sm((u-.6)/.07));if(w>0)for(const [k,q] of[['R',-1],['L',1]]){edge(q,Q);Q.y-=.02;mix(K[k],toRoot(Q,tmp),w)}
     // the right foot stands on the edge and carries him
     const f=sm((u-.5)/.08);if(f>0){const [a,b]=X.at(c.s,c.u,E+.42);toRoot(Q.set(a,D+.02,b),tmp);K.kick[2]+=(max(0,tmp[1])-K.kick[2])*f;K.kick[3]+=(cl(tmp[2],-.1,.62)-K.kick[3])*f}}
   S.hk=K;if(u>=1){c=S.clb=null;S.hk=null;S.pace=2.5}},
  now:()=>c?[wallMove(c.n),min(1,c.t/c.T)]:null}}
