// the golden trail on the ground, the pillar of light over the goal and the arrow at the edge of the screen
import * as THREE from 'three';import {scene,cam,basic} from './world.js';import {bends} from './gps.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),N=44,GAP=1.15,H=Math.PI/2;
const g=new THREE.Group();g.visible=false;scene.add(g);
const shape=new THREE.Shape([[0,.42],[.4,-.02],[.4,-.3],[0,.12],[-.4,-.3],[-.4,-.02]].map(p=>new THREE.Vector2(...p))),chev=new THREE.ShapeGeometry(shape);chev.rotateX(-H);chev.rotateY(Math.PI);
const gold=basic(new THREE.Color(1.9,1.25,.34),{transparent:true,opacity:.92,depthWrite:false,side:THREE.DoubleSide,fog:false}),trail=new THREE.InstancedMesh(chev,gold,N);trail.frustumCulled=false;trail.renderOrder=2;g.add(trail);
const cv=document.createElement('canvas');cv.width=4;cv.height=64;{const c=cv.getContext('2d'),q=c.createLinearGradient(0,0,0,64);q.addColorStop(0,'#fff0');q.addColorStop(.55,'#ffffff50');q.addColorStop(1,'#ffffffe0');c.fillStyle=q;c.fillRect(0,0,4,64)}
const beamM=basic(new THREE.Color(1.6,1,.3),{map:new THREE.CanvasTexture(cv),transparent:true,opacity:.75,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false}),goal=new THREE.Group();g.add(goal);
const beam=new THREE.Mesh(new THREE.CylinderGeometry(.55,.75,6,20,1,true),beamM);beam.position.y=3;goal.add(beam);
const rings=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.9,1,40),basic(new THREE.Color(1.9,1.25,.34),{transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.rotation.x=-H;m.position.y=.12;m.renderOrder=2;goal.add(m);return m});
const tip=new THREE.Mesh(new THREE.ConeGeometry(.3,.6,4),basic(new THREE.Color(2,1.3,.35),{fog:false}));tip.rotation.x=Math.PI;goal.add(tip);
// the way round walls and the castle: A* on a grid, then straightened
// any: with no way through, the way to the nearest place he can reach
export function way(a,b,free,c=.8,any=0){const k=(i,j)=>i*4096+j,I=x=>Math.round(x/c)+2048,X=i=>(i-2048)*c,s=[I(a.x),I(a.z)],e=[I(b.x),I(b.z)],G=new Map(),from=new Map(),ok=new Map(),near=2.4/c;
  const F=(i,j)=>{const q=k(i,j);if(!ok.has(q))ok.set(q,free(X(i),X(j)));return ok.get(q)},est=(i,j)=>Math.hypot(i-e[0],j-e[1]);
  const heap=[[est(...s),s[0],s[1]]],push=n=>{let i=heap.push(n)-1;while(i){const p=i-1>>1;if(heap[p][0]<=n[0])break;heap[i]=heap[p];i=p}heap[i]=n},pop=()=>{const t=heap[0],n=heap.pop();if(heap.length){let i=0;for(;;){let m=2*i+1;if(m>=heap.length)break;if(m+1<heap.length&&heap[m+1][0]<heap[m][0])m++;if(heap[m][0]>=n[0])break;heap[i]=heap[m];i=m}heap[i]=n}return t};
  G.set(k(...s),0);let best=[est(...s),...s],n=0;while(heap.length&&n++<9000){const [,i,j]=pop(),d=est(i,j),g0=G.get(k(i,j));if(d<best[0])best=[d,i,j];if(d<=1)break;for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)if(x||y){const u=i+x,v=j+y;if(!F(u,v)||x&&y&&(!F(i+x,j)||!F(i,j+y)))continue;const w=g0+Math.hypot(x,y),q=k(u,v);if(w<(G.get(q)??1e9)-1e-6){G.set(q,w);from.set(q,[i,j]);push([w+est(u,v),u,v])}}}
  const cut=best[0]>near+4;if(cut&&!any)return null;const P=[];let q=[best[1],best[2]];while(q){P.push([X(q[0]),X(q[1])]);q=from.get(k(...q))}P.reverse();P[0]=[a.x,a.z];if(!cut)P.push([b.x,b.z]);
  const see=(p,r)=>{const l=Math.hypot(r[0]-p[0],r[1]-p[1]),m=Math.ceil(l/.4);for(let i=1;i<m;i++)if(!free(p[0]+(r[0]-p[0])*i/m,p[1]+(r[1]-p[1])*i/m))return false;return true};
  const O=[P[0]];let i=0;while(i<P.length-1){let j=Math.min(P.length-1,i+60);while(j>i+1&&!see(P[i],P[j]))j--;O.push(P[j]);i=j}return O}
let path=null,last=V(1e9,0,0),aim='',t=0;const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),e3=new THREE.Euler(),p3=V(),s3=V();
// soft: the trail is only a breath on the ground and the small pillar is left out (the sky beam of the island stands over the goal)
// On the island it also keeps out of the way: it shows itself for a few breaths when the goal is new, when he stands and looks about, and when he has strayed; while he goes right it fades
let soft=false,al=1,hold=0,still=0,best=1e9,bm=0,gx=1e9,gz=0,hx0=0,hz0=0;
export function guideSoft(on){soft=on;goal.visible=!on;if(!on){al=1;gold.opacity=.74}}
export const guideShow=(s=7)=>{hold=Math.max(hold,s)};
function needed(dt,h,to,L,ready){if(Math.hypot(to.x-gx,to.z-gz)>6){hold=7;best=1e9}gx=to.x;gz=to.z;const v=Math.hypot(h.x-hx0,h.z-hz0)/Math.max(dt,1e-3);hx0=h.x;hz0=h.z;still=v<.5?still+dt:Math.max(0,still-dt*3);if(still>2.2)hold=Math.max(hold,3);
  if(ready){const far=L>34,m=far?Math.hypot(to.x-h.x,to.z-h.z):L;if(far!==!!bm){bm=far?1:0;best=m}if(m<best)best=m;else if(m>best+(far?9:6)){best=m;hold=Math.max(hold,5)}hold-=dt}
  const w=hold>0&&L>3?1:0;al+=Math.max(-dt*.9,Math.min(dt*2.2,w-al));return al}
export function guideOff(el){g.visible=false;aim='';if(soft)al=Math.min(al,.01);if(el&&el.style.display!=='none')el.style.display='none'}
// a line as places at even steps: put(i,d) walks along it. up: the ground under the arrow, so that it lies on a slope and does not sink into it
const spot=(P,o)=>d=>{while(o.i<P.length&&d>o.l+(o.m=Math.hypot(P[o.i][0]-P[o.i-1][0],P[o.i][1]-P[o.i-1][1])))o.l+=o.m,o.i++;if(o.i>=P.length)return null;const [ax,az]=P[o.i-1],[bx,bz]=P[o.i],k=o.m?(d-o.l)/o.m:0;return[ax+(bx-ax)*k,az+(bz-az)*k,Math.atan2(bx-ax,bz-az)]},along=P=>spot(P,{i:1,l:0,m:0}),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// to: {x,z,y,h} the goal; free: can the king stand there; floor: height of the ground; way_: a line that is ready (gps.js), null: not yet
export function guide(dt,h,to,free,floor,el,way_){if(!to){guideOff(el);return 0}t+=dt;g.visible=true;const key=to.x.toFixed(1)+','+to.z.toFixed(1);let P,old=null,mix=1,trav=0;
  if(way_!==undefined){aim='';if(way_)({P,old,mix,trav}=way_);else P=[[h.x,h.z]]}
  else{if(key!==aim||Math.hypot(last.x-h.x,last.z-h.z)>1.6){aim=key;last.copy(h);const w={x:to.wx??to.x,z:to.wz??to.z};path=bends(way(h,w,free,.8,1),free,1.4)}P=[[h.x,h.z],...path.slice(1)]}
  let L=0;for(let i=1;i<P.length;i++)L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);
  if(soft){const a=needed(dt,h,to,L,way_!==null);gold.opacity=.19*a;if(a<.02){trail.count=0;if(el.style.display!=='none')el.style.display='none';return L}}
  const A=along(P),B=old&&along(old),ph=(((t*1.5-trav)%GAP)+GAP)%GAP;let n=0;for(let d=1.1+ph;n<N&&d<L-.7;d+=GAP){const q=A(d);if(!q)break;let [x,z,a]=q;const b=B&&B(d);if(b){const k=1-mix*mix*(3-2*mix);x+=(b[0]-x)*k;z+=(b[1]-z)*k;a+=wrap(b[2]-a)*k}
    const s=Math.min(1,(d-1)*1.2,(L-.6-d)*1.2)*(1-.35*n/N),y=floor(x,z),sx=Math.sin(a)*.4,sz=Math.cos(a)*.4,tilt=Math.max(-.9,Math.min(.9,Math.atan2(floor(x-sx,z-sz)-floor(x+sx,z+sz),.8)));
    m4.compose(p3.set(x,y+.13,z),q4.setFromEuler(e3.set(tilt,a,0,'YXZ')),s3.setScalar(Math.max(.01,s)));trail.setMatrixAt(n++,m4)}
  trail.count=n;trail.instanceMatrix.needsUpdate=true;
  const y=to.y??floor(to.x,to.z);goal.position.set(to.x,y,to.z);beamM.opacity=(.55+.2*Math.sin(t*3))*Math.min(1,Math.max(.12,(L-1)/4));tip.position.y=(to.h||2.6)+.18*Math.sin(t*4);tip.rotation.y=t*2;rings.forEach((r,j)=>{const k=(t*.7+j*.5)%1;r.scale.setScalar(.5+k*1.1);r.material.opacity=.9*(1-k)});
  // the arrow at the edge when the goal is out of sight
  p3.set(to.x,y+(to.h||2.6)+.7,to.z);const v=p3.clone().applyMatrix4(cam.matrixWorldInverse),W=innerWidth,Hh=innerHeight,back=v.z>-.2;p3.project(cam);let sx=p3.x,sy=p3.y;const out=back||Math.abs(sx)>.93||Math.abs(sy)>.86;
  if(L<(to.wx===undefined?2.6:.5)){if(el.style.display!=='none')el.style.display='none';return L}
  let px,py,rot=0;if(out){let dx=v.x,dy=v.y;if(back){dy=-Math.abs(v.z)*.4}const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const rx=W/2-52,ry=Hh/2-(W<Hh?Hh*.375:Math.min(150,Hh*.27));px=W/2+dx*rx;py=Hh/2-dy*ry;rot=Math.atan2(dx,dy)}else{px=(sx+1)/2*W;py=(1-sy)/2*Hh}
  if(el.style.display!=='block')el.style.display='block';{const o=soft?(al*.7).toFixed(2):'';if(el.style.opacity!==o)el.style.opacity=o}el.className=out?'out':'';el.style.transform=`translate(${px.toFixed(1)}px,${py.toFixed(1)}px) translate(-50%,-50%)`;const a=el.firstChild,b=el.lastChild;a.style.transform=`rotate(${rot.toFixed(2)}rad)`;const s=Math.round(L)+' м';if(b.textContent!==s)b.textContent=s;return L}
