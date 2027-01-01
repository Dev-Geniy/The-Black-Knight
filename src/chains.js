// ===== real chains: every link is a body of its own, hung by both ends, with weight; it lies on the armour and never goes through it
import * as THREE from 'three';
import {MENV,onQuality,part} from './world.js';
const lite=matchMedia('(pointer:coarse)').matches,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),STEEL=new THREE.MeshStandardMaterial({color:0x5b606b,metalness:.96,roughness:.34,envMapIntensity:1.25}),LINK={};
const PLAINLINK={},plain=()=>lite||part('hero')<1;
const link=t=>{const p=plain(),L=p?PLAINLINK:LINK;return L[t]||(L[t]=(()=>{const g=new THREE.TorusGeometry(1,t,p?4:7,p?9:18);g.scale(1.3,1,1);return g})())};
// L: {p: points of rest, r: size of a link, t: its thickness, space: 0 breast, 1 hips, round: lies round the body}
export function makeChains(o,defs,rings,bar){const T=.31,ropes=[],up=V(),n=V(),d=V(),w=V(),c=V(),M=new THREE.Matrix4(),G=[V(),V()],A=[V(),V()],iq=new THREE.Quaternion();let N=0;
  for(const D of defs){// points one link apart
    const pitch=D.r*1.3*2-D.t*2.1,p=D.p,len=[0];for(let i=1;i<p.length;i++)len.push(len[i-1]+Math.hypot(...[0,1,2].map(k=>p[i][k]-p[i-1][k])));const all=len[len.length-1],m=Math.max(2,Math.round(all/pitch)),rest=[],nr=[];
    for(let i=0;i<=m;i++){const u=all*i/m;let j=1;while(j<len.length-1&&len[j]<u)j++;const f=(u-len[j-1])/Math.max(1e-6,len[j]-len[j-1]),q=[0,1,2].map(k=>p[j-1][k]+(p[j][k]-p[j-1][k])*f);rest.push(V(...q));nr.push(D.round?V(q[0],0,q[2]).normalize():V(q[0]*1.2,.12,.35).normalize())}
    ropes.push({...D,m,rest,nr,P:rest.map(q=>q.clone()),Q:rest.map(q=>q.clone()),L:rest.slice(1).map((q,i)=>q.distanceTo(rest[i])),at:N});N+=m}
  const all=N+rings.length,im=new THREE.InstancedMesh(link(T),STEEL,all);im.frustumCulled=false;im.castShadow=!lite;im.receiveShadow=true;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);o.g.add(im);onQuality(()=>{im.geometry=link(T)});
  const put=(i,p,x,y,s)=>{// x: along, y: the axis of the ring
    w.crossVectors(x,y);const e=M.elements;e[0]=x.x*s;e[1]=x.y*s;e[2]=x.z*s;e[4]=w.x*s;e[5]=w.y*s;e[6]=w.z*s;e[8]=y.x*s;e[9]=y.y*s;e[10]=y.z*s;e[12]=p.x;e[13]=p.y;e[14]=p.z;im.setMatrixAt(i,M)};
  const b=V(),a=V();
  return{mesh:im,step(dt,acc){STEEL.envMap=MENV.v;const sp=[o.body,o.hips];if(dt>0){for(let k=0;k<2;k++){iq.copy(sp[k].quaternion).invert();G[k].set(-acc.x*.8,-9.8-acc.y*.6,-acc.z*.8).applyQuaternion(iq)}
    const S=Math.max(1,Math.min(4,Math.ceil(dt/.0095))),h=Math.min(dt,.04)/S,h2=h*h,dm=Math.pow(.10,h);
    for(const R of ropes){const g=G[R.space],{P,Q,rest,nr,L,m}=R,tight=R.round?.35:1;for(let s=0;s<S;s++){for(let i=1;i<m;i++){const p=P[i],q=Q[i],vx=(p.x-q.x)*dm,vy=(p.y-q.y)*dm,vz=(p.z-q.z)*dm;q.copy(p);p.x+=vx+g.x*h2*tight;p.y+=vy+g.y*h2;p.z+=vz+g.z*h2*tight}
      for(let r=0;r<(plain()?6:14);r++){for(let i=0;i<m;i++){const p=P[i],q=P[i+1];d.subVectors(q,p);const l=d.length()||1e-6,k=(l-L[i])/l,ka=i?.5:0,kb=i<m-1?.5:0,z=ka+kb;if(!z)continue;p.addScaledVector(d,k*ka/z);q.addScaledVector(d,-k*kb/z)}}
      for(let i=1;i<m;i++){d.subVectors(P[i],rest[i]);const k=d.dot(nr[i]);if(k<0){P[i].addScaledVector(nr[i],-k);Q[i].addScaledVector(nr[i],-k*.9)}const f=d.subVectors(P[i],rest[i]).length();const F=R.round?.010:.09;if(f>F)P[i].copy(rest[i]).addScaledVector(d,F/f)}}}}
    for(const R of ropes){const s=sp[R.space];for(let i=0;i<R.m;i++){a.copy(R.P[i]);b.copy(R.P[i+1]);d.subVectors(b,a).normalize();n.copy(R.nr[i]).addScaledVector(d,-R.nr[i].dot(d)).normalize();if(i&1)n.crossVectors(d,n).normalize();c.addVectors(a,b).multiplyScalar(.5).applyQuaternion(s.quaternion).add(s.position);put(R.at+i,c,d.applyQuaternion(s.quaternion),n.applyQuaternion(s.quaternion),R.r)}}
    // rings that hold the bar of the front cloth: from the chain down round the bar
    const F=ropes[ropes.length-1];rings.forEach((x,i)=>{let j=0,bd=9;F.P.forEach((p,k)=>{const e=Math.abs(p.x-x);if(e<bd){bd=e;j=k}});const u=(x/bar[bar.length-1][0]+1)/2*(bar.length-1),k=Math.min(bar.length-2,Math.floor(u)),f=u-k;b.set(x,bar[k][1]+(bar[k+1][1]-bar[k][1])*f,bar[k][2]+(bar[k+1][2]-bar[k][2])*f).add(o.rodV);a.copy(F.P[j]);a.x=x;d.subVectors(a,b);const l=d.length();d.normalize();n.set(1,0,0).addScaledVector(d,-d.x).normalize();c.addVectors(a,b).multiplyScalar(.5);put(N+i,c.applyQuaternion(o.hips.quaternion).add(o.hips.position),d.applyQuaternion(o.hips.quaternion),n.applyQuaternion(o.hips.quaternion),(l/2+.0075)/1.3)});
    im.instanceMatrix.needsUpdate=true},
   reset(){for(const R of ropes)R.rest.forEach((q,i)=>{R.P[i].copy(q);R.Q[i].copy(q)})}}}
