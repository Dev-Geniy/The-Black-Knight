// ===== the defence of the castle on the island: a place for the yard, far gates of the dead and a field of ways between them.
// The battle keeps its own numbers with the castle at 0,0; the island lies under it, moved by [x,y,z] of the place
import * as ISL from './isle.js';
export const C=2,M=164,W=M*2/C+1,NN=W*W;const cl=(x,a,b)=>x<a?a:x>b?b:x,ix=(x,z)=>cl(Math.round((z+M)/C),0,W-1)*W+cl(Math.round((x+M)/C),0,W-1),cx=k=>(k%W)*C-M,cz=k=>Math.floor(k/W)*C-M;
const N8=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
// a small heap of [distance, cell]
class Heap{constructor(){this.k=new Float32Array(70000);this.v=new Int32Array(70000);this.n=0}push(k,v){if(this.n>=this.k.length)return;let i=this.n++;const K=this.k,V=this.v;while(i>0){const p=(i-1)>>1;if(K[p]<=k)break;K[i]=K[p];V[i]=V[p];i=p}K[i]=k;V[i]=v}pop(){const K=this.k,V=this.v,r=V[0];this.top=K[0];const k=K[--this.n],v=V[this.n];let i=0;for(;;){let c=i*2+1;if(c>=this.n)break;if(c+1<this.n&&K[c+1]<K[c])c++;if(K[c]>=k)break;K[i]=K[c];V[i]=V[c];i=c}K[i]=k;V[i]=v;return r}}
const heap=new Heap();
export function makeSiege({YD,YO,toW,fl,pl}){const R0=YD+1.3;let P=null;const base=new Float32Array(NN),/* what trees add for those who walk round them */wood=new Float32Array(NN),add=new Float32Array(NN),hh=new Float32Array(NN),dng=new Float32Array(NN),dist=Array(12).fill(null),jobs=[];
 const h=(x,z)=>ISL.H(x+P.x,z+P.z)-P.y,Y=(x,z)=>{const m=Math.max(Math.abs(x),Math.abs(z));return m<R0?0:h(x,z)};
 // ---- what the land itself allows: slopes, water, houses and rocks
 function survey(){for(let k=0;k<NN;k++)hh[k]=ISL.Hq(cx(k)+P.x,cz(k)+P.z)-P.y;const q={x:0,y:0,z:0};
  for(let k=0;k<NN;k++){const x=cx(k),z=cz(k),X=x+P.x,Z=z+P.z,i=k%W,j=(k/W)|0;let c=1;wood[k]=0;const m=Math.max(Math.abs(x),Math.abs(z));if(m<YD+1){base[k]=1e6;continue}if(!i||!j||i===W-1||j===W-1){base[k]=1e6;continue}
   const s=Math.max(Math.abs(hh[k+1]-hh[k-1]),Math.abs(hh[k+W]-hh[k-W]))/(2*C),dep=ISL.water(X,Z)-hh[k]-P.y;if(s>1.05||dep>1.1){base[k]=1e6;continue}c+=s*s*7+(dep>0?2.5*dep+1:0)-.25*ISL.pathAt(X,Z);
   if(m>YD+4&&pl){q.x=X;q.z=Z;q.y=hh[k]+P.y;if(pl.push(q,.55)){base[k]=1e6;continue}q.x=X;q.z=Z;if(fl){const a=fl.reach(q,.9,()=>true);for(const e of a)if(e.tree)wood[k]+=1.4;else c+=e.s0>1.4?1e6:1.4}}base[k]=c+wood[k]}}
 // ---- what people have built: every fence costs the time it takes to break it, a gun is walked round
 const HARD=[14,0,0,0,0,9,30,16];
 function builds(traps,pads){add.fill(0);for(const t of traps){const w=HARD[t.k];if(!w)continue;const c=Math.cos(t.rot),s=Math.sin(t.rot),L=t.L||2.1;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const k=ix(t.x+i*C,t.z+j*C),dx=cx(k)-t.x,dz=cz(k)-t.z,u=dx*c-dz*s,v=dx*s+dz*c,D=Math.hypot(Math.max(0,Math.abs(u)-L),v);if(D<1.25)add[k]=Math.max(add[k],w)}}
  for(const p of pads){if(p.slot)continue;const k0=ix(p.x,p.z);for(const [i,j]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const k=k0+i+j*W;if(k>=0&&k<NN&&Math.hypot(cx(k)-p.x,cz(k)-p.z)<1.5)add[k]=Math.max(add[k],55)}}}
 const goal=s=>toW(s,0,15+YO);
 // role 0 goes the short way, 1 keeps away from guns and traps, 2 is big and breaks through what stands in front of him, trees too
 function flow(s,role=0){const KA=role===2?.3:1,KD=WD[role],D=dist[s+role*4]||(dist[s+role*4]=new Float32Array(NN));D.fill(1e9);const [gx,gz]=goal(s),g=ix(gx,gz);D[g]=0;heap.n=0;heap.push(0,g);while(heap.n){const k=heap.pop(),d=heap.top;if(d>D[k]+1e-3)continue;const i=k%W,j=(k/W)|0;for(const [a,b,l]of N8){const x=i+a,z=j+b;if(x<1||z<1||x>=W-1||z>=W-1)continue;const q=z*W+x;if(base[q]>=1e5)continue;let w=add[q]<50?add[q]*KA:add[q];if(l>1){const u=j*W+x,v=z*W+i;if(base[u]>=1e5||base[v]>=1e5)continue;w=Math.max(w,add[u]<50?add[u]*KA:add[u],add[v]<50?add[v]*KA:add[v])}w+=dng[q]*KD*l;if(Math.abs(hh[q]-hh[k])>1.25*C*l)continue;const n=d+l*C*(base[q]+base[k]-(role===2?wood[q]+wood[k]:0))*.5+w;if(n<D[q]-1e-3){D[q]=n;heap.push(n,q)}}}return D}
 const at=(s,x,z,r=0)=>{const D=dist[s+r*4]||dist[s];return D?D[ix(x,z)]:1e9};
 // where to go from here: a point a few steps down the field
 function next(s,x,z,n,out,r=0){const D=dist[s+r*4]||dist[s];let k=ix(x,z);for(let t=0;t<n;t++){let b=k,bd=D[k];const i=k%W,j=(k/W)|0;for(const [a,c]of N8){const X=i+a,Z=j+c;if(X<0||Z<0||X>=W||Z>=W)continue;const q=Z*W+X;if(D[q]<bd){bd=D[q];b=q}}if(b===k)break;k=b}out[0]=cx(k);out[1]=cz(k);return D[k]}
 function trail(s,x,z){const o=[[x,z]],q=[0,0];let X=x,Z=z;for(let i=0;i<120;i++){const d=next(s,X,Z,3,q);if(q[0]===X&&q[1]===Z)break;X=q[0];Z=q[1];o.push([X,Z]);if(d<=0)break}
  // smooth it a little
  for(let r=0;r<2;r++)for(let i=1;i<o.length-1;i++)o[i]=[(o[i-1][0]+o[i][0]*2+o[i+1][0])/4,(o[i-1][1]+o[i][1]*2+o[i+1][1])/4];const g=goal(s);o[o.length-1]=g;o.push(toW(s,0,3));return o}
 // ---- the gate of the dead: far away, on even ground, with a way to the castle
 function portal(s,far){let b=null,bs=1e9;for(let v=112;v<=146;v+=4)for(let u=-52;u<=52;u+=4){const [x,z]=toW(s,u,v);if(Math.max(Math.abs(x),Math.abs(z))>M-10)continue;const k=ix(x,z),d=dist[s][k];if(d>1e8)continue;let lo=1e9,hi=-1e9,bad=0;for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const q=k+i+j*W;lo=Math.min(lo,hh[q]);hi=Math.max(hi,hh[q]);if(base[q]>1e5)bad++}const L=Math.hypot(x,z),sc=Math.abs(d-far)*.5+Math.abs(u)*.12+(hi-lo)*3+bad*2+(ISL.water(x+P.x,z+P.z)>hh[k]+P.y?60:0)+Math.max(0,118-L);if(sc<bs){bs=sc;b=[x,z]}}return b?{p:b,sc:bs}:null}
 const rnd=n=>{const q=Math.sin(n*127.1+P.x*.37+P.z*.71)*43758.5453;return q-Math.floor(q)};
 // the whole place at once; false when it cannot be used
 function open(place,dry){P=place;survey();add.fill(0);const portals=[];let score=0;for(let s=0;s<4;s++){flow(s);const q=portal(s,150);if(!q)return dry?1e9:false;portals.push(q.p);score+=q.sc}return dry?score:{portals}}
 // the land has been made even round the gates: measure it once more and lay out kegs and crystals
 function settle(portals){survey();add.fill(0);for(let s=0;s<4;s++)flow(s);
  const routes=portals.map((p,s)=>trail(s,p[0],p[1])),free=(x,z)=>{const k=ix(x,z);return base[k]<4&&base[k+1]<1e5&&base[k-1]<1e5&&base[k+W]<1e5&&base[k-W]<1e5};
  const barrels=routes.map((w,s)=>[.35,.55,.75].map((f,i)=>{const q=w[Math.floor(w.length*f)],a=rnd(s*9+i)*6.28;for(const r of[1.6,3,0]){const x=Math.round(q[0]+Math.sin(a)*r),z=Math.round(q[1]+Math.cos(a)*r);if(free(x,z))return[x,z]}return q.map(Math.round)})),crystals=[];
  for(let i=0;i<900&&crystals.length<9;i++){const a=rnd(i+50)*6.283,r=26+rnd(i+951)*52,x=Math.round(Math.sin(a)*r),z=Math.round(Math.cos(a)*r);if(free(x,z)&&crystals.every(c=>Math.hypot(c[0]-x,c[1]-z)>17)&&barrels.flat().every(c=>Math.hypot(c[0]-x,c[1]-z)>4))crystals.push([x,z])}
  return{portals,routes,barrels,crystals}}
 // something was built or broken: the ways change
 // guns: [x,z,reach,weight]; how much each role fears them. The straight ways are counted at once, the others one a frame
 let WD=[0,0,0];function rebuild(traps,pads,sides,guns=[],fear=[0,0,0]){builds(traps,pads);WD=fear;dng.fill(0);if(fear[1])for(const [gx,gz,r,w] of guns){const n=Math.ceil(r/C),i0=Math.round((gx+M)/C),j0=Math.round((gz+M)/C);for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const a=i0+i,b=j0+j;if(a<0||b<0||a>=W||b>=W)continue;const d=Math.hypot(i,j)*C;if(d<=r)dng[b*W+a]+=w*(1.25-.6*d/r)}}
  jobs.length=0;for(const s of sides)flow(s);if(fear[1])for(const s of sides)jobs.push([s,1],[s,2]);else dist.fill(null,4)}
 const work=()=>{const j=jobs.shift();if(j)flow(...j)},danger=(x,z)=>dng[ix(x,z)];
 // how far from the goal the first gun reaches the straight way
 function edge(s,x,z){const q=[x,z];let e=0;for(let i=0;i<90;i++){const d=next(s,q[0],q[1],2,q);if(dng[ix(q[0],q[1])]>0){e=d;break}if(d<2)break}return e}
 const blocked=(x,z)=>base[ix(x,z)]>=1e5;
 return{open,settle,rebuild,work,edge,danger,next,at,trail,Y,h,blocked,flow,goal,get P(){return P},cost:(x,z)=>base[ix(x,z)]}}
