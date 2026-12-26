// ===== stones for the arenas: every slab of a floor and every block of a wall is a body of its own, cut from a flat outline,
// with worn edges, chips and a slight tilt. One generator lays them flat, round a wall or over an arch: `map` says where a point goes.
import * as THREE from 'three';
const {sin,cos,atan2,hypot,PI,min,max,abs,floor,round,sqrt}=Math;
export const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const seeded=s=>{let q=(s*7919+13)%2147483647;return()=>(q=q*16807%2147483647)/2147483647};
const hs=(x,y)=>{const q=sin(x*127.1+y*311.7)*43758.5453;return q-floor(q)};
export const vn=(x,y)=>{const i=floor(x),j=floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return (hs(i,j)*(1-a)+hs(i+1,j)*a)*(1-b)+(hs(i,j+1)*(1-a)+hs(i+1,j+1)*a)*b};
export const fbm=(x,y)=>vn(x,y)*.55+vn(x*2.1+7,y*2.1+3)*.3+vn(x*4.3+1,y*4.3+9)*.15;

export class Stones{constructor(seg=.16,rich=1){this.seg=seg;this.rich=rich;this.P=[];this.U=[];this.C=[];this.E=[];this.I=[];this.S=[];this.n=0}
 // L: the outline [[u,v]..]. o: map(u,v,h) → [x,y,z], h grows out of the stone; dep: how deep the side goes, bev: worn edge, gap, rough, chip, tilt, lift, col, dome
 add(L,o,rn){const seg=o.seg||this.seg,gap=o.gap??.03,bev=o.bev??.035,dep=o.dep??.14,rough=o.rough??.014,lift=o.lift||0,ta=o.tilt?(rn()-.5)*o.tilt:0,tb=o.tilt?(rn()-.5)*o.tilt:0,map=o.map;
  let A=0,cx=0,cy=0;for(let i=0;i<L.length;i++){const p=L[i],q=L[(i+1)%L.length],w=p[0]*q[1]-q[0]*p[1];A+=w;cx+=(p[0]+q[0])*w;cy+=(p[1]+q[1])*w}if(abs(A)<.004)return;cx/=3*A;cy/=3*A;if(A<0)L=L.slice().reverse();
  // the outline in even steps, its corners worn off
  const cr=o.round??.06,K=L.length,R=[],tan=(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l,l]};
  for(let i=0;i<K;i++){const o_=L[(i+K-1)%K],p=L[i],q=L[(i+1)%K],e=L[(i+2)%K],t0=tan(o_,p),t=tan(p,q),t1=tan(q,e);if(t[2]<1e-3)continue;const s0=t0[0]*t[0]+t0[1]*t[1]<.86,s1=t[0]*t1[0]+t[1]*t1[1]<.86,c0=s0?min(cr*(.6+rn()*.9),t[2]*.3):0,c1=s1?min(cr*(.6+rn()*.9),t[2]*.3):0,len=t[2]-c0-c1,n=max(1,round(len/seg));
   if(s0&&this.rich&&c0>.04)R.push([p[0]+(t[0]-t0[0])*c0*.24,p[1]+(t[1]-t0[1])*c0*.24]);for(let j=0;j<(s1?n+1:n);j++){const d=c0+len*j/n;R.push([p[0]+t[0]*d,p[1]+t[1]*d])}}const N=R.length;if(N<3)return;
  const nr=R.map((p,i)=>{const a=R[(i+N-1)%N],b=R[(i+1)%N],x=b[1]-a[1],y=a[0]-b[0],l=hypot(x,y)||1;return[x/l,y/l]});
  let near=9;for(const p of R)near=min(near,hypot(p[0]-cx,p[1]-cy));const sz=o.id??rn()*97,chips=[];if(o.chip)for(let i=0;i<3;i++)if(rn()<o.chip)chips.push([rn()*N,rn()*.06+.03,(rn()*.16+.09)/seg]);
  const cut=R.map((p,i)=>{let d=gap/2+rough*(vn(p[0]*5+sz,p[1]*5)*2-.7);for(const [c,h,w] of chips){let q=abs(i-c);q=min(q,N-q);d+=h*Math.exp(-q*q/w/w)}return min(d,near*.4)});
  const col=o.col||[1,1,1],tone=o.tone??.16,k0=1+(rn()-.5)*2*tone,wm=(rn()-.5)*.06,cc=[col[0]*k0*(1+wm),col[1]*k0,col[2]*k0*(1-wm)],ua=rn()*6.28,uo=rn()*9,up=rn()*9,us=o.uv||.62,ca=cos(ua),sa=sin(ua);
  const top=(u,v)=>lift+(u-cx)*ta+(v-cy)*tb+(o.dome||0)*(1-min(1,hypot(u-cx,v-cy)/near)**2)+(o.wave??.006)*(vn(u*3.1+sz,v*3.1)-.5)*2;
  const b0=this.n;this.S.push([b0,this.I.length]);const put=(u,v,h,ao,e,nx=0,ny=0)=>{const p=map(u,v,h);this.P.push(p[0],p[1],p[2]);const s=u-nx*h,t=v-ny*h;this.U.push((s*ca-t*sa)*us+uo,(s*sa+t*ca)*us+up);this.C.push(cc[0]*ao,cc[1]*ao,cc[2]*ao);this.E.push(e);this.n++};
  // rings: foot of the side, its top, the worn edge in two steps, the face, a ring half way in
  const RG=[[0,-dep,.10,1,1],[0,-bev*1.15,.42,.8,1],[.32,-.36,.72,.45,2],[1,-.05,.94,.12,2]];if(this.rich)RG.push([2.7,0,1,0,3]);const G=RG.length;
  for(const [inn,h,ao,e,m] of RG)for(let i=0;i<N;i++){/* the joint goes straight in, the worn edge towards the middle: so no two points can change places at a corner */const p=R[i],n=nr[i],d=cut[i],k=1-min(.72,inn*bev/near),u=cx+(p[0]-n[0]*d-cx)*k,v=cy+(p[1]-n[1]*d-cy)*k,y=top(u,v);put(u,v,m===1?h+(h>-bev*1.2?y:0):m===2?y+h*bev:y,o.open&&m===1?.62+.2*(h>-bev*1.2):ao,o.open&&m===1?.3:e,m===1?n[0]:0,m===1?n[1]:0)}
  for(let i=0;i<N;i++){const p=R[i],u=cx+(p[0]-cx)*.5,v=cy+(p[1]-cy)*.5;put(u,v,top(u,v),1,0)}put(cx,cy,top(cx,cy),1,0);
  const ix=[];for(let k=0;k<G;k++)for(let i=0;i<N;i++){const a=b0+k*N+i,b=b0+k*N+(i+1)%N;ix.push(a,b,a+N,b,b+N,a+N)}const c=b0+(G+1)*N;for(let i=0;i<N;i++)ix.push(b0+G*N+i,b0+G*N+(i+1)%N,c);
  // which way is out? asked once for each stone, so a map may turn the plane over
  const q=i=>[this.P[i*3],this.P[i*3+1],this.P[i*3+2]],a=q(b0+G*N),b=q(b0+G*N+floor(N/3)),d=q(b0+G*N+floor(2*N/3)),o0=map(cx,cy,0),o1=map(cx,cy,.1),x1=b[0]-a[0],y1=b[1]-a[1],z1=b[2]-a[2],x2=d[0]-a[0],y2=d[1]-a[1],z2=d[2]-a[2],s=(y1*z2-z1*y2)*(o1[0]-o0[0])+(z1*x2-x1*z2)*(o1[1]-o0[1])+(x1*y2-y1*x2)*(o1[2]-o0[2]);
  for(let i=0;i<ix.length;i+=3)s>0?this.I.push(ix[i],ix[i+1],ix[i+2]):this.I.push(ix[i],ix[i+2],ix[i+1])}
 // a block with six sides seen: a box of stone. c: middle of its foot
 geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(this.C,3));g.setAttribute('aE',new THREE.Float32BufferAttribute(this.E,1));g.setIndex(this.I);g.computeVertexNormals();this.P=this.U=this.C=this.E=null;return g}
 // the same points as two bodies: the stones that f(first point, last point) picks, and the rest
 split(g,f){const A=[],B=[],S=this.S;for(let i=0;i<S.length;i++){const [v,k]=S[i],[v1,k1]=S[i+1]||[this.n,this.I.length],L=f(v,v1)?A:B;for(let j=k;j<k1;j++)L.push(this.I[j])}return[A,B].map(l=>{const q=new THREE.BufferGeometry();for(const n in g.attributes)q.setAttribute(n,g.attributes[n]);q.setIndex(l);return q})}}

// ---- outlines
export const flat=(u,v,h)=>[u,h,v];
export const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
// a part of a ring, from the angle a to b
export const wedge=(r0,r1,a,b,step=.35)=>{const L=[],n=max(1,Math.ceil((b-a)*r1/step)),m=max(1,Math.ceil((b-a)*r0/step));for(let i=0;i<=n;i++){const t=a+(b-a)*i/n;L.push([sin(t)*r1,cos(t)*r1])}if(r0<.01)L.push([0,0]);else for(let i=m;i>=0;i--){const t=a+(b-a)*i/m;L.push([sin(t)*r0,cos(t)*r0])}return L};
// cut a convex outline by a line: what is left has n·p < d
const clip=(L,nx,ny,d)=>{const O=[];for(let i=0;i<L.length;i++){const p=L[i],q=L[(i+1)%L.length],a=p[0]*nx+p[1]*ny-d,b=q[0]*nx+q[1]*ny-d;if(a<=0)O.push(p);if(a*b<0){const t=a/(a-b);O.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}return O};
// broken flags between two circles: each point of a shaken grid takes the land that is nearest to it
export function flags(r0,r1,size,rn,shake=.8){const S=[],h=size*.866;for(let j=-Math.ceil(r1/h)-1;j<=r1/h+1;j++)for(let i=-Math.ceil(r1/size)-1;i<=r1/size+1;i++){const x=(i+(j&1)*.5+(rn()-.5)*shake)*size,z=(j+(rn()-.5)*shake)*h,l=hypot(x,z);if(l<r1+size*1.2&&l>r0-size*.2)S.push([x,z])}
 const out=[];for(const p of S){const l=hypot(p[0],p[1]);if(l>r1)continue;let L=rect(p[0]-size*1.5,p[1]-size*1.5,size*3,size*3);for(const q of S){const dx=q[0]-p[0],dz=q[1]-p[1],d=hypot(dx,dz);if(q===p||d>size*2.6||d<.01)continue;L=clip(L,dx/d,dz/d,(q[0]*q[0]+q[1]*q[1]-p[0]*p[0]-p[1]*p[1])/2/d);if(L.length<3)break}
  if(L.length>2&&r0>0&&l>.01)L=clip(L,-p[0]/l,-p[1]/l,-r0);if(L.length>2)out.push(L)}return out}
// six-sided columns
export function hexes(r1,size){const O=[],w=size*1.732,h=size*1.5;for(let j=-Math.ceil(r1/h)-1;j<=r1/h+1;j++)for(let i=-Math.ceil(r1/w)-1;i<=r1/w+1;i++){const x=(i+(j&1)*.5)*w,z=j*h;if(hypot(x,z)<r1)O.push([0,1,2,3,4,5].map(k=>[x+sin(k*PI/3)*size,z+cos(k*PI/3)*size]))}return O}
// rows of blocks over a stretch of wall. hole(v0,v1): what is left out, [from,to] or null
export function courses(u0,u1,v0,v1,rn,o={}){const O=[];let v=v0,j=0;while(v<v1-.12){let h=(o.h||.52)*(.85+.4*rn());if(v+h>v1-.2)h=v1-v;const cuts=[[u0,u1]];const q=o.hole&&o.hole(v,v+h);if(q){cuts.length=0;if(q[0]>u0+.05)cuts.push([u0,q[0]]);if(q[1]<u1-.05)cuts.push([q[1],u1])}
  for(const [a,b] of cuts){let u=a,first=true;while(u<b-.02){let w=(o.w||1.05)*(.7+.65*rn());if(first&&j&1)w*=.55;first=false;if(u+w>b-(o.w||1.05)*.38)w=b-u;O.push({L:rect(u,v,w,h),u:u+w/2,v:v+h/2,w,h,j});u+=w}}v+=h;j++}return O}
