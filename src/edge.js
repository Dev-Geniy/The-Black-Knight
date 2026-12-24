// ===== the edge of a boss's ground. No wall and no drawn line: the land itself holds the king in.
// Near the edge the ground shows it (falling stones, sucking mire, a wall of crows, a sand storm, the tide, thorns).
// The king can still break through, but it costs him blood and the edge pushes back. Run far enough and the fight is over.
import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),rnd=(a,b)=>a+Math.random()*(b-a);
// what each edge looks like: colours of what rises, how hard it pushes back, how it sounds, what the king hears once
const KIND={
 rocks:{c:[0x5a5048,0x6e655a,0x3c3632],up:[-6,-2],lift:[4,9],s:[.25,.7],push:2.2,hp:3.5,sfx:['cannon',.35,.6],say:'Скалы рушатся! Назад, мой король.'},
 mire:{c:[0x4a5a34,0x5a6a48,0x2f3a22],up:[.4,1.2],lift:[0,.3],s:[.4,1.1],push:3.2,hp:2.5,sfx:['wraith',.25,.5],say:'Топь держит за ноги.'},
 crows:{c:[0x0c0a10,0x14101f,0x221a2e],up:[-1,2],lift:[.5,4],s:[.18,.4],push:2.6,hp:3.5,sfx:['wraith',.3,1.6],say:'Стая не выпускает!',spin:9},
 storm:{c:[0xc8a46c,0xb8925a,0xd8b880],up:[-.5,1.5],lift:[0,3],s:[.8,1.8],push:3.6,hp:3,sfx:null,say:'Буря гонит назад!',spin:12},
 tide:{c:[0xcfe6ea,0x9fd0dc,0xe8f4f6],up:[.5,2],lift:[0,.4],s:[.4,1.2],push:4,hp:3,sfx:null,say:'Прилив тянет назад!'},
 thorns:{c:[0x3a2018,0x4a2a1c,0x6a1418],up:[1,3],lift:[0,.2],s:[.15,.35],push:2.4,hp:4,sfx:['hit',.3,.5],say:'Терновник не пускает.'}};
export function makeEdge(X,o){const {S,hero}=X,K=KIND[o.kind],H=o.H||(()=>0);let told=0,tick=0,amb=0;
 // on: the fight is on. Returns how deep in the edge the king is (0 inside, 1 at the far side)
 function step(dt,on){if(!on||S.cine||S.down>0||dt<=0){told=on?told:0;return 0}
  const [cx,cz]=o.c(),h=hero.position,dx=h.x-cx,dz=h.z-cz,d=Math.hypot(dx,dz),R=o.R,W=o.W||10,a=Math.atan2(dx,dz);
  if(d<R-9||d>R+W+4)return 0;
  // the edge is seen before it is reached: it lives in front of the king, where he is heading
  const near=Math.min(1,(d-(R-9))/9),n=Math.min(40,(8+30*near)*(X.touch&&X.touch()?.5:1));
  if(Math.random()<dt*n){const b=a+rnd(-.6,.6),r=R+rnd(0,W*.8),x=cx+Math.sin(b)*r,z=cz+Math.cos(b)*r,y=H(x,z),sp=K.spin?(Math.random()<.5?-1:1)*K.spin:0,c=K.c[Math.random()*K.c.length|0];
   if(o.spawn&&Math.random()<.5)o.spawn(x,z,b);
   else X.fx.push({o:X.puff(V(x,y+rnd(...K.lift),z),c,rnd(...K.s),.75,false),t:rnd(.6,1.3),s:o.kind==='crows'?.2:1,mat:1,v:V(Math.cos(b)*sp+rnd(-.5,.5),rnd(...K.up),-Math.sin(b)*sp+rnd(-.5,.5))})}
  if(d<R)return 0;
  // in the edge: it pushes back and hurts
  const k=Math.min(1,(d-R)/W);if(d<R+W){const f=K.push*(1-.4*k)*dt;h.x-=dx/d*f;h.z-=dz/d*f}
  if((tick-=dt)<=0&&d<R+W){tick=.5;if(X.kingUp()&&S.dash<=0){S.hp-=K.hp*(X.DF?X.DF().d:1);X.hurt();S.shake=Math.max(S.shake,.25);if(K.sfx)X.sfx(K.sfx[0],K.sfx[1],K.sfx[2],.2);else if(X.rush)X.rush(.4,.6,o.kind==='storm'?1400:260)}}
  if(!told){told=1;X.banner(K.say)}
  return d<R+W?k:1}
 return{step,get R(){return o.R}}}
