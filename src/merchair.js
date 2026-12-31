// ===== the hair of the hired women: ribbons of single hairs (the picture and the light on them are those of ladyhair.js) that grow from the head or from under the helmet
// and fall down the back; two locks may lie before the shoulders. The head carries the roots; below the neck the hair hangs on a chain that has weight: it stays behind when she
// starts, swings on when she stops or turns, flies in a leap and lies on her back and shoulders without going into them
import * as THREE from 'three';
import {hairStuff,CARD} from './ladyhair.js';
import {BONE} from './foes.js';
const {sin,cos,abs,min,max,hypot,PI,exp,sqrt,floor}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const dice=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// colours: at the root, at the end, a lighter lock. end: how far down the back it goes, wide: how broad it lies there, helm: it starts under a helmet, fr: locks before the shoulders, wave
const KIND={
 m_shield:{c:[[.190,.108,.046],[.500,.320,.145],[.720,.500,.260]],end:1.00,wide:.150,helm:1,fr:.13,wave:.011,n:400,fly:120},
 m_axe:{c:[[.085,.018,.007],[.270,.062,.018],[.430,.130,.042]],end:1.10,wide:.140,helm:0,fr:.30,wave:.017,n:420,fly:110},
 m_spear:{c:[[.016,.009,.007],[.052,.028,.018],[.090,.046,.027]],end:1.16,wide:.125,helm:1,fr:.24,wave:.013,n:400,fly:120}};
// the joints of the chain, measured on her standing: the back, the left lock, the right lock. All in the measures of the model
const Y0=[1.575,1.450,1.325,1.200],BACK=Y0.map((y,i)=>V(0,y,[-.098,-.128,-.146,-.156][i])),LOCK=s=>[V(s*.078,1.560,.022),V(s*.096,1.450,.072),V(s*.092,1.330,.126)];
const JO=[...BACK,...LOCK(-1),...LOCK(1)],CH=[[1,2,3,4],[5,6,7],[8,9,10]],ENDS=[V(0,1.06,-.158),V(-.086,1.21,.132),V(.086,1.21,.132)],UP=.08,up=v=>V(v.x,v.y+UP,v.z)/* the hair was measured on a shorter body: it is laid in those measures and goes up with her */,SEG=CARD/6;
const GEO={};
function build(n,k){if(GEO[n])return GEO[n];const K=KIND[n],R=dice(n.length*131+n.charCodeAt(2)),J=k.J[4],C=V(0,J[1]-UP+.115,J[2]+.003),E=[.0715,.0785,.0940],L=[];
  // a point of the skull: a the way round (0 the brow, PI the nape), h the height (-1..1)
  const skull=(a,y,o=0)=>{const h=cl((y-C.y)/E[1],-.98,.98),r=sqrt(1-h*h);return V(C.x+sin(a)*(E[0]*r+o),y,C.z+cos(a)*(E[2]*r+o))};
  // the hair falls in locks: five ribbons go together, spread at the root and drawn to one another at the end; each lock has its own place, depth, wave and length
  let k_=null;const near_=(q,d)=>cl(q+(R()-.5)*d);
  for(let i=0;i<K.n;i++){const thin=i%5===4;if(i%5===0)k_={s:R()<.5?-1:1,fr:R()<K.fr,a:R(),x:R(),o:R(),off:R()-.5,p:R()*6.3,wv:R(),f:R(),end:R(),lift:R(),inn:K.helm&&R()<.24};const s=k_.s,front=k_.fr,inn=k_.inn&&!front;let a=front?1.0+.42*near_(k_.a,.3):1.25+(PI-1.25)*Math.pow(near_(k_.a,.09),.85);const brow=!K.helm&&i%6===0;if(brow)a=1.05+.35*R();if(K.helm&&!front)a=inn?1.40+1.1*near_(k_.a,.12):1.45+(PI-1.45)*near_(k_.a,.09);a*=s;const q=[],ab=abs(a),bk=sm((ab-1.3)/1.5),lift=inn?.001+.003*R():.004+.010*k_.lift+.004*R()+(thin?.006:0),end=(front?1.17+.09*k_.end:K.end+.13*k_.end*k_.end+(1-bk)*.05)+.03*R()*R(),u=sin(a),off=k_.off+(R()-.5)*.22;
   if(!K.helm){// from the parting: a little to the side, over the crown, then down round the ear
    const z=brow?.70+.12*R():mix(.74,-.62,sm((ab-.8)/2.2)*.75+.25*R()),px=.010,o_=.004,top=V(px-s*.0035,C.y+E[1]*sqrt(max(.05,1-z*z))+o_*.8,C.z+E[2]*z+o_*z);q.push(top);for(const t of[.30,.62]){const y=mix(top.y,C.y-.012,t*t*.55+t*.45),w=skull(a,y,lift);const e=skull(a*(brow?mix(.38,1,t*1.25):mix(.62,1,t)),y,lift+(brow?.002*(1-t):0));q.push(V(mix(e.x,w.x,t),y,mix(mix(top.z,e.z,.5+t*.4),w.z,t)))}}
   else q.push(skull(a,C.y+.006,lift*.6));
   q.push(skull(a,C.y-.040,lift+.002));
   if(front){const y1=C.y-.095;q.push(V(s*(.074+.010*off),y1,C.z+.038+.02*R()));q.push(V(s*(.084+.020*off),1.500,.034+.012*R()));q.push(V(s*(.094+.030*off),1.420,.090+.008*R()));q.push(V(s*(.090+.034*off),1.325,.128+.010*R()));q.push(V(s*(.086+.030*off),end,.136+.008*R()))}
   else{const tight=(R()-.5)*.10,x=u*(.6+.4*k_.x)+off*.35+tight,w=t=>mix(.072,K.wide,t)*(x-tight*.8*t),o=inn?.001:.003+.024*k_.o*k_.o+.007*R(),z0=K.helm?mix(-.026,-.092,bk):-.070-.022*bk,z1=K.helm?mix(-.078,-.116,bk):-.108-.008*bk;/* close behind the ear and along the neck: nothing to look through */q.push(V(K.helm?mix(s*.062,w(0),.35+.65*bk):w(0),C.y-.105,z0-o));q.push(V(w(.25),1.505,z1-o));q.push(V(w(.62),1.385,-.133-o));q.push(V(w(.92),1.240,-.150-o));q.push(V(w(1)*(.92+.1*R()),end,-.150-o))}
   L.push({c:new THREE.CatmullRomCurve3(q,false,'centripetal'),ch:front?(s<0?1:2):0,thin,w:(thin?.0060:.0098+.0052*R())*(K.helm?1.12:1),r:R(),out:lift/.013,col:thin?3:floor(R()*3),roll:(R()*2-1)*(thin?.9:.4),p:k_.p+(R()-.5)*.7,f:6+5*k_.f,wv:K.wave*(.45+.9*k_.wv)*(thin?1.35:1)})}
  // single hairs that have come loose: at the edge of the helmet, over the ear, on the nape, along the length
  for(let i=0;i<(K.fly||0);i++){const s=R()<.5?-1:1,low=i%3===0,a=s*(K.helm?1.15+(PI-1.15)*R():.9+(PI-.9)*R()),y0=low?C.y-.05-.05*R():K.helm?C.y+.002:C.y+.03*R(),o=.006+.010*R(),P0=low?V(sin(a)*.060,y0,-.02+cos(a)*.062-.01):skull(a,y0,o),L_=.05+.11*R(),out=V(sin(a),0,cos(a)),q=[P0];for(const t of[.35,.7,1])q.push(V(P0.x+out.x*(.018*t*t*(1+R())+(R()-.5)*.012),P0.y-L_*t+.012*t*t,P0.z+out.z*(.018*t*t*(1+R()))-.018*t+(R()-.5)*.012));L.push({c:new THREE.CatmullRomCurve3(q,false,'centripetal'),ch:0,thin:1,w:.0008+.0007*R(),r:R(),out:1.2,col:3,roll:(R()*2-1)*1.2,p:R()*6.3,f:9+6*R(),wv:.006*R()})}
  for(let i=L.length;i-->1;){const j=floor(R()*(i+1));[L[i],L[j]]=[L[j],L[i]]}
  const N=L.length*(SEG+1)*2,p=new Float32Array(N*3),nn=new Float32Array(N*3),tn=new Float32Array(N*3),uv=new Float32Array(N*2),hs=new Float32Array(N*3),si=new Uint8Array(N*4),sw=new Float32Array(N*4),fl=new Float32Array(N),ix=new Uint16Array(L.length*CARD),P=V(),T=V(),O=V(),S=V(),X=V(),Y=V();let v=0,m=0;
  for(const c of L){const v0=v;for(let i=0;i<=SEG;i++){const t=K.helm?i/SEG:Math.pow(i/SEG,1.55);/* more joints over the crown, where it bends */c.c.getPointAt(t,P);c.c.getTangentAt(t,T);const sk=sm((P.y-1.60)/.06),free=1-sm((P.y-1.585)/.07);if(c.ch&&sk<.5)O.set(P.x*2,0,P.z);else O.set(P.x*mix(.7,1,sk),(P.y-C.y)*sk,mix(P.z*1.4,P.z-C.z,sk));O.normalize();O.addScaledVector(T,-O.dot(T)).normalize();S.crossVectors(T,O).normalize();
     const w_=c.wv*free*sin((1.6-P.y)*c.f*2.6+c.p*.35);P.addScaledVector(S,w_).addScaledVector(O,c.wv*.6*free*cos((1.6-P.y)*c.f*2.2+c.p));const ro=c.roll*mix(.12,1,free);X.copy(S).multiplyScalar(cos(ro)).addScaledVector(O,sin(ro));Y.crossVectors(X,T).normalize();if(Y.dot(O)<0)Y.negate();const w=c.w*(.75+.25*sm(t*4))*(1-.42*t*t);
     // on which joints of the chain it hangs
     const B=CH[c.ch],y=P.y;let a0=0,a1=0,g=0;if(y>=JO[B[0]-1].y){const top=JO[B[0]-1].y+.055;g=sm((top-y)/.055);a0=0;a1=B[0]}else{let j=0;while(j<B.length-1&&y<JO[B[j+1]-1].y)j++;const yb=j<B.length-1?JO[B[j+1]-1].y:-9;a0=B[j];a1=j<B.length-1?B[j+1]:B[j];g=yb<0?0:sm((JO[a0-1].y-y)/(JO[a0-1].y-yb))*.5;/* half way over at the next joint: the bend is spread */if(j>0&&g<.5){const y2=JO[a0-1].y,k_=cl((y2-y)/((y2-yb<9?y2-yb:.13)));/* the joint above still holds it */const h=.5*(1-sm(k_));if(h>g){a1=B[j-1];g=h}}}
     for(let e=0;e<2;e++,v++){const s=e?1:-1;p[v*3]=P.x+X.x*w*s;p[v*3+1]=P.y+X.y*w*s+UP;p[v*3+2]=P.z+X.z*w*s;const nx=s*mix(.12,.45,free),ny=mix(.03,.25,free);nn[v*3]=O.x*(1-ny)+Y.x*ny+X.x*nx;nn[v*3+1]=O.y*(1-ny)+Y.y*ny+X.y*nx;nn[v*3+2]=O.z*(1-ny)+Y.z*ny+X.z*nx;tn[v*3]=T.x;tn[v*3+1]=T.y;tn[v*3+2]=T.z;uv[v*2]=(c.col+(e?.985:.015))/4;uv[v*2+1]=t*.985+.005;hs[v*3]=t;hs[v*3+1]=c.r;hs[v*3+2]=min(1.9,c.out);fl[v]=free;si[v*4]=a0;si[v*4+1]=a1;sw[v*4]=1-g;sw[v*4+1]=g}
     if(i){const o=v0+(i-1)*2;ix.set([o,o+1,o+2,o+1,o+3,o+2],m);m+=6}}}
  const g=new THREE.BufferGeometry(),A=(q,a,z)=>g.setAttribute(q,new THREE.BufferAttribute(a,z));A('position',p,3);A('normal',nn,3);A('tn',tn,3);A('uv',uv,2);A('hs',hs,3);A('skinIndex',si,4);A('skinWeight',sw,4);A('fl',fl,1);g.setIndex(new THREE.BufferAttribute(ix,1));g.boundingSphere=new THREE.Sphere(V(0,1.4,0),3);g.cards=L.length;return GEO[n]=g}
// ---- the material is one for each kind of hair
const STUFF={},M0=new THREE.Matrix4(),MC=new THREE.Matrix4(),IM=new THREE.Matrix4(),a=V(),b=V(),c=V(),d=V(),q0=new THREE.Quaternion(),q1=new THREE.Quaternion(),qH=new THREE.Quaternion(),one=V(1,1,1),sc=V();
const read=(B,i,o)=>{const M=B.M,k=i*12;return o.set(M[k],M[k+1],M[k+2],M[k+3],M[k+4],M[k+5],M[k+6],M[k+7],M[k+8],M[k+9],M[k+10],M[k+11],0,0,0,1)};
// z: the body of foes.js that wears it
export function mercHair(scene,z,low){const n=z.b.k.n;if(!KIND[n])return null;const g=build(n,z.b.k),m=STUFF[n]||(STUFF[n]=hairStuff(low,KIND[n].c)),bones=[0,...JO].map(()=>{const o=new THREE.Bone();o.matrixAutoUpdate=o.matrixWorldAutoUpdate=false;return o}),inv=[new THREE.Matrix4(),...JO.map(j=>new THREE.Matrix4().makeTranslation(-j.x,-j.y-UP,-j.z))],o=new THREE.SkinnedMesh(g.clone?Object.assign(new THREE.BufferGeometry(),{attributes:g.attributes,index:g.index,boundingSphere:g.boundingSphere}):g,m);
  o.bind(new THREE.Skeleton(bones,inv),new THREE.Matrix4());o.frustumCulled=false;o.castShadow=!low;o.receiveShadow=false;o.matrixAutoUpdate=false;o.userData.cards=g.cards;scene.add(o);
  // a joint: where it is and where it was; the last of each chain is the end of the hair
  const T=CH.map((L,i)=>({L,p:[...L.map(j=>JO[j-1]),ENDS[i]].map(up).map(r=>({r,w:V(),o:V(),ok:0})),on:i===0||KIND[n].fr>0})),t0=performance.now()/1000;let first=true;
  return{o,step(dt,B,far){const Z=z.b;if(!Z.M)return;read(Z,BONE.HEA,M0);read(Z,BONE.CHE,MC);const s=z.g.scale.x||1,t=performance.now()/1000-t0,w=Z.sway||[0,0,0,0],h=min(dt,.04),nst=h>.02?2:1,e=h/nst;m.U&&(m.U.uT.value=t);bones[0].matrixWorld.copy(M0);IM.copy(MC).invert();qH.setFromRotationMatrix(M0);q1.setFromRotationMatrix(MC);
   for(const C of T){if(!C.on)continue;const P=C.p,front=C!==T[0];
    for(let i=0;i<P.length;i++){const q=P[i];/* where it would lie by itself: near the neck it goes with the head, lower with the back */q.t=q.t||V();a.copy(q.r).applyMatrix4(M0);b.copy(q.r).applyMatrix4(MC);const k=[.0,.62,.86,.95,1][i+(front?0:0)]??1;q.t.copy(a).lerp(b,k);if(first||q.w.distanceToSquared(q.t)>1.2*s*s){q.w.copy(q.t);q.o.copy(q.t)}}
    for(let it=0;it<nst;it++){for(let i=0;i<P.length;i++){const q=P[i];if(!i){q.w.copy(q.t);q.o.copy(q.t);continue}
      // it falls, the air holds it, and it wants to lie the way it was combed; the farther from the head the freer
      const u=i/(P.length-1),K=mix(170,46,u),D=exp(-e*mix(7,3.4,u));a.copy(q.w).sub(q.o).multiplyScalar(D);q.o.copy(q.w);q.w.add(a);b.copy(q.t).sub(q.w).multiplyScalar(K);b.y-=2.2;b.x+=sin(t*1.3+i*.7)*.35*u+w[0]*3*u;b.z+=cos(t*1.05+i)*.3*u;q.w.addScaledVector(b,e*e)}
     for(let r=0;r<3;r++)for(let i=1;i<P.length;i++){const q=P[i],pr=P[i-1],L0=q.r.distanceTo(pr.r)*s;a.copy(q.w).sub(pr.w);const l=a.length()||1e-4,f=(l-L0)/l;if(i===1)q.w.addScaledVector(a,-f);else{q.w.addScaledVector(a,-f*.7);pr.w.addScaledVector(a,f*.3)}
       // it does not go into the back or the breast: told in the measures of the chest
       b.copy(q.w).applyMatrix4(IM);const y=b.y-UP,rz=front?(y>1.40?.050:.112):y>1.42?.108:y>1.18?.128:.140,rx=.150,hh=hypot(b.x/rx,b.z/rz);if(front?b.z<rz:b.z>-rz&&hh<1.25){b.z=front?mix(b.z,rz,.8):mix(b.z,-rz,.8);b.applyMatrix4(MC);q.w.copy(b)}}}
    for(let i=0;i<C.L.length;i++){const q=P[i],nx=P[i+1],B_=bones[C.L[i]];const k=min(1,.25+.35*i);q0.copy(qH).slerp(q1,k);c.copy(nx.r).sub(q.r).normalize().applyQuaternion(q0);d.copy(nx.w).sub(q.w).normalize();B_.quaternion.setFromUnitVectors(c,d).multiply(q0);B_.matrixWorld.compose(q.w,B_.quaternion,sc.set(s,s,s))}}
   first=false;const f=far>22?.34:far>12?.6:1;o.geometry.setDrawRange(0,floor(g.cards*f*(low?far<6.5?.45:.32:1))*CARD);o.visible=far<60},
   gone(){scene.remove(o);o.skeleton.dispose()}}}
