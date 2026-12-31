// ===== the three great rooms of the castle stand where their arches lead: Liv's to the west over the dungeon, the king's to the north under the tower, the treasury to the east and down,
// under the hall of war. Nothing is loaded and nobody is carried over: a vaulted passage of stone goes from the hall of stairs to each of them, and the king simply walks through it.
// A room is measured in its own metres: its door is at 0,0 in the south wall, the room goes to -z and the passage to +z, as long as len; r turns it into its place in the castle
import * as THREE from 'three';import {archway} from './archway.js';import {B,T,O,C,H,cam} from './world.js';
const PI=Math.PI,{sin,cos,abs,min,max,sqrt,hypot}=Math;
// w: half of the passage, s and h: where its arch begins and how much it rises; y0: how high the threshold of the room lies over its floor; W, D: the size of the room
export const AT={
  vault:{x:.55,y:-4.2,z:-29.3,r:-H,len:6.21,cut:.3,col:.12,w:1.15,s:2.0,h:.92,y0:2.1,W:22,D:30,n:12},
  king:{x:-8.4,y:-3.1,z:-37,r:0,len:5.5,cut:.78,w:1.40,s:2.6,h:1.25,y0:0,W:26,D:23,n:17},
  liv:{x:-17.1,y:.36,z:-28.9,r:H,len:3.4,cut:.78,w:1.25,s:2.3,h:1.10,y0:0,W:16,D:14,n:2}};
// the marble doorway in the room: a little narrower and lower than the vault behind it, so no stone of the passage hangs down into it
export const doorOf=n=>{const q=AT[n];return{a:q.w-.05,h:q.s,e:q.h-.06}};
for(const n in AT){const q=AT[n];q.c=cos(q.r);q.q=sin(q.r);
  // the steps: from the hall (a) to the room (b), a flat stone at both ends
  q.b=.35;q.a=n==='vault'?q.len-.02:n==='king'?q.len-.45:1.75;q.n0=-q.y}
export const local=(q,x,z)=>{x-=q.x;z-=q.z;return[x*q.c-z*q.q,x*q.q+z*q.c]},world=(q,u,v)=>[q.x+u*q.c+v*q.q,q.z-u*q.q+v*q.c];
// the floor of the passage in the metres of the room: y0 at the threshold, the floor of the hall at the mouth
export const wayY=(q,v)=>q.y0+(q.n0-q.y0)*min(1,max(0,(v-q.b)/(q.a-q.b)));
// the very step under a paw, not the slope over all of them
export const wayTread=(q,v)=>{if(v<=q.b)return q.y0;if(v>=q.a)return q.n0;const up=(q.n0-q.y0)/q.n;return q.y0+up*(min(q.n-1,Math.floor((v-q.b)/(q.a-q.b)*q.n))+(up<0?0:1))};
const archY=(q,u)=>q.s+q.h*sqrt(max(0,1-(u/q.w)**2));
export const inWay=(q,u,v,m=0)=>v>-.5&&v<q.len+.7&&abs(u)<q.w+m;
export const wayFree=(q,u,v)=>inWay(q,u,v)&&abs(u)<q.w-.30;
export const waySees=(q,u,y,v)=>v>-.6&&v<q.len+.5&&abs(u)<q.w-.2&&y>wayY(q,v)+.3&&y<wayY(q,v)+archY(q,u)-.2;
// does the eye see through both ends of the passage? From the hall into the room, or from the room out into the hall
export function through(q){const p=cam.position,[u,v]=local(q,p.x,p.z);if(v>-.6&&v<q.len+.6)return true;const e=cam.matrixWorld.elements,[mx,mz]=world(q,0,v>0?q.len:0),dx=mx-p.x,dz=mz-p.z,d=hypot(dx,dz);if(d>3&&(-e[8]*dx-e[10]*dz)/d<.25*hypot(e[8],e[10]))return false;
  const w=q.w+.12,a=v>0?v-q.len:-v,b=v>0?v:q.len-v,lo=max((-w-u)/a,(-w-u)/b),hi=min((w-u)/a,(w-u)/b);return lo<hi}

// ---- the passage itself, built of the kits of hall.js in the metres of the room and then turned into its place
// style: {wall, rib, step, edge, cloth, trim: colours}; F: the flames; candle(k,x,y,z,h)
export function buildWay(n,k,st,flame,candle){const q=AT[n],{w,s,h,len}=q,M4=new THREE.Matrix4().makeRotationY(q.r).setPosition(q.x,q.y,q.z),mark={};for(const i in k)mark[i]=k[i].l.length;
  const N=20,prof=[[-w,-.25],[-w,s*.5],[-w,s]];for(let i=1;i<N;i++)prof.push([-cos(i/N*PI)*w,s+sin(i/N*PI)*h]);prof.push([w,s],[w,s*.5],[w,-.25]);
  // walls and vault: one skin that follows the steps down
  {const E_=len-q.cut,Z=[-.06,q.b,...(q.a<E_-.02?[q.a]:[]),E_],P=[],NN=[],U=[],V3=(p,z)=>[p[0],wayY(q,z)+p[1],z],add=(a,b,c)=>{const x1=b[0]-a[0],y1=b[1]-a[1],z1=b[2]-a[2],x2=c[0]-a[0],y2=c[1]-a[1],z2=c[2]-a[2],m=[y1*z2-z1*y2,z1*x2-x1*z2,x1*y2-y1*x2],l=hypot(...m)||1;for(const e of[a,b,c]){P.push(...e);NN.push(m[0]/l,m[1]/l,m[2]/l);U.push(0,0)}};
   for(let j=0;j<Z.length-1;j++)for(let i=0;i<prof.length-1;i++){const a=V3(prof[i],Z[j]),b=V3(prof[i+1],Z[j]),c=V3(prof[i],Z[j+1]),d=V3(prof[i+1],Z[j+1]);add(a,b,c);add(b,d,c)}
   // a collar of stone between the arch of the hall and the vault, so nothing shines in over it
   {const y=wayY(q,E_),col=q.col||.42,out=p=>{const u=p[0],v=p[1];if(v<=s)return[u+Math.sign(u)*col,v];const l=hypot(u/(w*w),(v-s)/(h*h))||1;return[u+u/(w*w)/l*col,v+(v-s)/(h*h)/l*col]};for(let i=0;i<prof.length-1;i++){const a=prof[i],b=prof[i+1],c=out(a),d=out(b),f=e=>[e[0],e[1]+y,E_];add(f(a),f(b),f(c));add(f(b),f(d),f(c))}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(NN,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
   // rounded: the vault is smooth, the walls are flat
   {const p=g.attributes.position,m=g.attributes.normal;for(let i=0;i<p.count;i++){const u=p.getX(i),y=p.getY(i)-wayY(q,p.getZ(i))-s;if(y>.001&&(p.getZ(i)<E_-1e-4||abs(m.getZ(i))<.5)){const a=u/(w*w),b=y/(h*h),l=hypot(a,b);m.setXYZ(i,-a/l,-b/l,0)}}}
   k.wallM.a(g,st.wall)}
  // ribs of cut stone, one after another along the way
  {const m=max(2,Math.round(len/1.55));for(let j=1;j<m;j++){const z=len*j/m,y=wayY(q,z);for(let i=0;i<9;i++){const f=t=>[-cos(t)*(w-.03),y+s+sin(t)*(h-.03),z],a=f(i/9*PI),b=f((i+1)/9*PI),c=[(a[0]+b[0])/2,(a[1]+b[1])/2,z],l=hypot(a[0]-b[0],a[1]-b[1]);k.trim.a(B(l*1.05,.13,.26),st.rib[(i+j)%2],c,[0,0,Math.atan2(b[1]-a[1],b[0]-a[0])])}
     for(const e of[-1,1])k.trim.a(B(.10,s+.05,.24),st.rib[1],[e*(w-.03),y+s/2,z]).a(B(.17,.12,.32),st.rib[0],[e*(w-.05),y+s-.03,z])}}
  // the steps, or a floor of slabs where the way is level; a runner of cloth with two golden edges
  {const D=q.a-q.b,dz=D/q.n,up=(q.n0-q.y0)/q.n,put=(z0,z1,y,i)=>{const L=z1-z0,z=(z0+z1)/2;k.wallM.a(B(2*w+.1,.5,L),i%2?st.step[0]:st.step[1],[0,y-.25,z]);k.cloth.a(B(w*1.25,.02,L+.01),st.cloth,[0,y+.011,z]);for(const e of[-1,1])k.gold.a(B(.035,.024,L+.01),0xc8a04a,[e*w*.6,y+.012,z])};
   put(-.10,q.b,q.y0,0);if(q.a<len-.05)put(q.a,len+.12,q.n0,1);const lo=up<0;for(let i=0;i<q.n;i++){const y=q.y0+up*(i+(lo?0:1)),z=q.b+i*dz;put(z,z+dz,y,i);const f=lo?z+dz:z,t=lo?1:-1;k.wallM.a(B(2*w+.1,.045,.05),st.edge,[0,y-.02,f+t*.012]);k.cloth.a(B(w*1.25,abs(up),.016),st.cloth,[0,y-abs(up)/2,f+t*.034])}}
  // light: candles in the niches between the ribs
  {const m=max(2,Math.round(len/1.55));for(let j=0;j<m;j++)for(const e of(j%2?[1]:[-1])){const z=len*(j+.5)/m,y=wayY(q,z)+1.42,u=e*(w-.09);k.metal.a(B(.10,.30,.10),0x2a2d35,[e*(w-.03),y-.12,z]).a(C(.075,.03,.05,9),0x7a8292,[u,y,z]);k.gold.a(T(.078,.010,5,16),0xe0a83c,[u,y+.02,z],[H,0,0]);candle(k,u,y+.02,z,.15);const [X,Z_]=world(q,u,z);flame(X,q.y+y+.28,Z_,.24)}}
  for(const i in k)for(let j=mark[i];j<k[i].l.length;j++)k[i].l[j].applyMatrix4(M4)}
